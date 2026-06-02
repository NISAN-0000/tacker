import { subDays } from 'date-fns';
import { milestonesSeed, roadmapData } from '../data/roadmapData';
import type {
  CompleteTaskResult,
  DailyLog,
  DailyScheduleItem,
  ElectronAPI,
  JournalEntry,
  JournalSettings,
  JournalStats,
  JournalStreak,
  Milestone,
  Stage,
  Task,
  Topic,
  TypingDailyStats,
  TypingOverallStats,
  TypingPersonalBest,
  TypingSession,
  UserProfile
} from '../types';
import { todayKey } from '../utils/dateUtils';
import { nextStreak } from '../utils/streakUtils';
import { levelIdFromXP } from '../utils/xpUtils';

const STORAGE_KEY = 'cloud-security-tracker-browser-state';

interface BrowserState {
  profile: UserProfile;
  completedTaskIds: string[];
  dailySchedules: Record<string, string[]>;
  dailyLogs: Record<string, DailyLog>;
  milestoneUnlocks: Record<string, string>;
  typingSessions: TypingSession[];
  topicNotes: Record<string, string>;
  journalEntries: JournalEntry[];
  journalStreak: JournalStreak;
  journalSettings: JournalSettings & { pinHash: string };
}

const nowSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const dateSql = () => todayKey();

function initialProfile(): UserProfile {
  const createdAt = nowSql();
  return {
    id: 1,
    name: 'Hacker',
    total_xp: 0,
    current_level: 'beginner',
    current_streak: 0,
    longest_streak: 0,
    last_active_date: null,
    created_at: createdAt,
    theme: 'dark',
    last_digest_date: ''
  };
}

function initialState(): BrowserState {
  return {
    profile: initialProfile(),
    completedTaskIds: [],
    dailySchedules: {},
    dailyLogs: {},
    milestoneUnlocks: {},
    typingSessions: [],
    topicNotes: {},
    journalEntries: [],
    journalStreak: { current_streak: 0, longest_streak: 0, last_entry_date: '', streak_freezes: 2, last_freeze_reset: dateSql().slice(0, 7) },
    journalSettings: { hasPin: false, requirePin: false, pinHash: '' }
  };
}

function readState(): BrowserState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? { ...initialState(), ...JSON.parse(stored) } : initialState();
  } catch {
    return initialState();
  }
}

function writeState(state: BrowserState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function baseStages(): Stage[] {
  return roadmapData.map((stage, index) => ({
    id: stage.id,
    title: stage.title,
    level: stage.level,
    description: stage.description,
    estimated_weeks: stage.estimatedWeeks,
    order_index: index + 1,
    is_unlocked: index === 0 ? 1 : 0,
    is_completed: 0,
    unlocked_at: index === 0 ? nowSql() : null,
    completed_at: null
  }));
}

function baseTopics(state: BrowserState): Topic[] {
  return roadmapData.flatMap((stage) =>
    stage.topics.map((topic, index) => ({
      id: topic.id,
      stage_id: stage.id,
      title: topic.title,
      description: topic.description,
      xp_reward: topic.xpReward,
      order_index: index + 1,
      is_completed: 0,
      completed_at: null,
      notes: state.topicNotes[topic.id] ?? ''
    }))
  );
}

function baseTasks(): Task[] {
  return roadmapData.flatMap((stage, stageIndex) =>
    stage.topics.flatMap((topic, topicIndex) =>
      topic.tasks.map((task, taskIndex) => ({
        id: `task_${stageIndex + 1}_${topicIndex + 1}_${taskIndex + 1}`,
        topic_id: topic.id,
        stage_id: stage.id,
        title: task.title,
        description: task.description ?? null,
        task_type: task.type,
        difficulty: Math.min(5, Math.max(1, Math.ceil(task.xp / 20))),
        xp_reward: task.xp,
        estimated_minutes: task.minutes,
        resource_url: null,
        is_completed: 0,
        completed_at: null,
        is_daily_goal: 0
      }))
    )
  );
}

function applyProgress(state: BrowserState) {
  const completed = new Set(state.completedTaskIds);
  const schedules = new Set(Object.values(state.dailySchedules).flat());

  const tasks = baseTasks().map((task) => ({
    ...task,
    is_completed: completed.has(task.id) ? 1 : 0,
    completed_at: completed.has(task.id) ? nowSql() : null,
    is_daily_goal: schedules.has(task.id) ? 1 : 0
  }));

  const topics = baseTopics(state).map((topic) => {
    const topicTasks = tasks.filter((task) => task.topic_id === topic.id);
    const isCompleted = topicTasks.length > 0 && topicTasks.every((task) => task.is_completed === 1);
    return { ...topic, is_completed: isCompleted ? 1 : 0, completed_at: isCompleted ? nowSql() : null };
  });

  const stages = baseStages().map((stage, index) => {
    const stageTopics = topics.filter((topic) => topic.stage_id === stage.id);
    const isCompleted = stageTopics.length > 0 && stageTopics.every((topic) => topic.is_completed === 1);
    const previousComplete = index === 0 || topics.filter((topic) => topic.stage_id === roadmapData[index - 1]?.id).every((topic) => topic.is_completed === 1);
    return {
      ...stage,
      is_unlocked: previousComplete ? 1 : 0,
      is_completed: isCompleted ? 1 : 0,
      unlocked_at: previousComplete ? stage.unlocked_at ?? nowSql() : null,
      completed_at: isCompleted ? nowSql() : null
    };
  });

  return { stages, topics, tasks };
}

function scheduleItems(state: BrowserState, date: string): DailyScheduleItem[] {
  const { tasks } = applyProgress(state);
  const tasksById = new Map(tasks.map((task) => [task.id, task]));
  return (state.dailySchedules[date] ?? [])
    .map((taskId, index) => {
      const task = tasksById.get(taskId);
      if (!task) return null;
      return {
        id: index + 1,
        schedule_date: date,
        task_id: taskId,
        is_completed: task.is_completed,
        task
      };
    })
    .filter((item): item is DailyScheduleItem => item !== null);
}

function incrementDailyLog(state: BrowserState, date: string, tasksCompleted: number, xpEarned: number, minutesStudied: number) {
  const current = state.dailyLogs[date] ?? {
    id: Object.keys(state.dailyLogs).length + 1,
    log_date: date,
    tasks_completed: 0,
    xp_earned: 0,
    minutes_studied: 0,
    notes: null
  };

  state.dailyLogs[date] = {
    ...current,
    tasks_completed: Math.max(0, current.tasks_completed + tasksCompleted),
    xp_earned: Math.max(0, current.xp_earned + xpEarned),
    minutes_studied: Math.max(0, current.minutes_studied + minutesStudied)
  };
}

function checkMilestonesInState(state: BrowserState, previousLastActiveDate?: string | null, taskCompleted = false): Milestone[] {
  const { stages, tasks } = applyProgress(state);
  const completedTasks = tasks.filter((task) => task.is_completed === 1);
  const completedLabs = completedTasks.filter((task) => task.task_type === 'lab').length;
  const completedStageIndexes = new Set(stages.filter((stage) => stage.is_completed === 1).map((stage) => stage.order_index));
  const daily = state.dailyLogs[dateSql()];
  const hour = new Date().getHours();
  const day = new Date().getDay();
  const comebackDays = previousLastActiveDate ? Math.floor((new Date(dateSql()).getTime() - new Date(previousLastActiveDate).getTime()) / 86400000) : 0;
  const completedCloudFamilies = new Set<string>();
  completedTasks.forEach((task) => {
    if (/AWS|S3|EC2|IAM/i.test(task.title)) completedCloudFamilies.add('aws');
    if (/Azure|Entra/i.test(task.title)) completedCloudFamilies.add('azure');
    if (/GCP|Google|gcloud/i.test(task.title)) completedCloudFamilies.add('gcp');
  });
  const unlocked: Milestone[] = [];

  milestonesSeed.forEach((milestone) => {
    if (state.milestoneUnlocks[milestone.id]) return;

    const met =
      (milestone.condition_type === 'xp_threshold' && state.profile.total_xp >= milestone.condition_value) ||
      (milestone.condition_type === 'streak' && state.profile.current_streak >= milestone.condition_value) ||
      (milestone.condition_type === 'tasks_count' && completedTasks.length >= milestone.condition_value) ||
      (milestone.condition_type === 'lab_count' && completedLabs >= milestone.condition_value) ||
      (milestone.condition_type === 'labs_count' && completedLabs >= milestone.condition_value) ||
      (milestone.condition_type === 'stage_complete' && completedStageIndexes.has(milestone.condition_value)) ||
      (milestone.condition_type === 'typing_sessions' && state.typingSessions.length >= milestone.condition_value) ||
      (milestone.condition_type === 'typing_wpm' && state.typingSessions.some((session) => session.wpm >= milestone.condition_value)) ||
      (milestone.condition_type === 'typing_accuracy' && state.typingSessions.some((session) => session.accuracy >= milestone.condition_value)) ||
      (taskCompleted && milestone.condition_type === 'hidden_time' && milestone.id === 'early_bird' && hour < milestone.condition_value) ||
      (taskCompleted && milestone.condition_type === 'hidden_time' && milestone.id === 'night_owl' && hour >= 0 && hour < 4) ||
      (taskCompleted && milestone.condition_type === 'hidden_daily' && (daily?.tasks_completed ?? 0) >= milestone.condition_value) ||
      (taskCompleted && milestone.condition_type === 'hidden_comeback' && comebackDays >= milestone.condition_value) ||
      (taskCompleted && milestone.condition_type === 'hidden_minutes' && (daily?.minutes_studied ?? 0) >= milestone.condition_value) ||
      (taskCompleted && milestone.condition_type === 'hidden_weekend' && (day === 0 || day === 6)) ||
      (taskCompleted && milestone.condition_type === 'hidden_clouds' && completedCloudFamilies.size >= milestone.condition_value);

    if (met) {
      state.milestoneUnlocks[milestone.id] = nowSql();
      unlocked.push({ ...milestone, is_unlocked: 1, unlocked_at: state.milestoneUnlocks[milestone.id] });
    }
  });

  return unlocked;
}

function getMilestonesFromState(state: BrowserState): Milestone[] {
  return milestonesSeed
    .map((milestone) => ({
      ...milestone,
      is_unlocked: state.milestoneUnlocks[milestone.id] ? 1 : 0,
      unlocked_at: state.milestoneUnlocks[milestone.id] ?? null
    }))
    .sort((a, b) => b.is_unlocked - a.is_unlocked || String(b.unlocked_at ?? '').localeCompare(String(a.unlocked_at ?? '')) || a.id.localeCompare(b.id));
}

function getTypingDailyStatsFromState(state: BrowserState, days = 30): TypingDailyStats[] {
  const grouped = new Map<string, TypingSession[]>();
  state.typingSessions.forEach((session) => {
    grouped.set(session.session_date, [...(grouped.get(session.session_date) ?? []), session]);
  });

  return Array.from(grouped.entries())
    .map(([log_date, sessions]) => ({
      log_date,
      sessions_count: sessions.length,
      best_wpm: Math.max(...sessions.map((session) => session.wpm), 0),
      avg_wpm: Number((sessions.reduce((sum, session) => sum + session.wpm, 0) / sessions.length).toFixed(1)),
      avg_accuracy: Number((sessions.reduce((sum, session) => sum + session.accuracy, 0) / sessions.length).toFixed(1)),
      total_chars: sessions.reduce((sum, session) => sum + session.chars_typed, 0)
    }))
    .sort((a, b) => b.log_date.localeCompare(a.log_date))
    .slice(0, days);
}

function journalWordCount(entry: Partial<JournalEntry>) {
  return [entry.title, entry.what_i_learned, entry.what_was_hard, entry.what_i_will_do_tomorrow, entry.free_write, entry.tags]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function refreshJournalStreakInState(state: BrowserState, entryDate: string) {
  const currentMonth = entryDate.slice(0, 7);
  if (state.journalStreak.last_freeze_reset !== currentMonth) {
    state.journalStreak.streak_freezes = 2;
    state.journalStreak.last_freeze_reset = currentMonth;
  }
  if (state.journalStreak.last_entry_date === entryDate) return { ...state.journalStreak, usedFreeze: false };
  const previous = state.journalStreak.last_entry_date;
  const delta = previous ? Math.floor((new Date(entryDate).getTime() - new Date(previous).getTime()) / 86400000) : 0;
  let usedFreeze = false;
  if (!previous || delta <= 0) state.journalStreak.current_streak = Math.max(1, state.journalStreak.current_streak);
  else if (delta === 1) state.journalStreak.current_streak += 1;
  else if (state.journalStreak.streak_freezes > 0) {
    state.journalStreak.streak_freezes -= 1;
    state.journalStreak.current_streak += 1;
    usedFreeze = true;
  } else state.journalStreak.current_streak = 1;
  state.journalStreak.longest_streak = Math.max(state.journalStreak.longest_streak, state.journalStreak.current_streak);
  state.journalStreak.last_entry_date = entryDate;
  return { ...state.journalStreak, usedFreeze };
}

function journalStatsFromState(state: BrowserState): JournalStats {
  const tagCounts = new Map<string, number>();
  state.journalEntries.forEach((entry) =>
    entry.tags
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
      .forEach((tag) => tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1))
  );
  const total = state.journalEntries.length || 1;
  return {
    total_entries: state.journalEntries.length,
    total_words: state.journalEntries.reduce((sum, entry) => sum + entry.word_count, 0),
    current_streak: state.journalStreak.current_streak,
    longest_streak: state.journalStreak.longest_streak,
    starred_count: state.journalEntries.filter((entry) => entry.is_starred === 1).length,
    avg_mood: state.journalEntries.length ? Number((state.journalEntries.reduce((sum, entry) => sum + entry.mood, 0) / total).toFixed(1)) : 0,
    avg_energy: state.journalEntries.length ? Number((state.journalEntries.reduce((sum, entry) => sum + entry.energy, 0) / total).toFixed(1)) : 0,
    most_used_tags: Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([tag]) => tag),
    streak_freezes: state.journalStreak.streak_freezes
  };
}

export function createBrowserElectronApi(): ElectronAPI {
  return {
    async getProfile() {
      return readState().profile;
    },
    async updateProfile(data) {
      const state = readState();
      state.profile = { ...state.profile, name: data.name ?? state.profile.name, theme: data.theme ?? state.profile.theme };
      writeState(state);
      return state.profile;
    },
    async setLastDigestDate(date) {
      const state = readState();
      state.profile = { ...state.profile, last_digest_date: date };
      writeState(state);
      return state.profile;
    },
    async getStages() {
      return applyProgress(readState()).stages;
    },
    async updateStage(id, data) {
      const stage = applyProgress(readState()).stages.find((item) => item.id === id);
      return { ...stage!, ...data };
    },
    async getTopics(stageId) {
      const topics = applyProgress(readState()).topics;
      return stageId ? topics.filter((topic) => topic.stage_id === stageId) : topics;
    },
    async getTasks(topicId) {
      const tasks = applyProgress(readState()).tasks;
      return topicId ? tasks.filter((task) => task.topic_id === topicId) : tasks;
    },
    async completeTask(taskId) {
      const state = readState();
      const beforeStages = applyProgress(state).stages;
      const task = applyProgress(state).tasks.find((item) => item.id === taskId);
      if (!task || state.completedTaskIds.includes(taskId)) {
        return { xpGained: 0, newTotalXP: state.profile.total_xp, streakUpdated: false, milestonesUnlocked: [] };
      }

      state.completedTaskIds.push(taskId);
      incrementDailyLog(state, dateSql(), 1, task.xp_reward, task.estimated_minutes);

      const previousLastActiveDate = state.profile.last_active_date;
      const streak = nextStreak(previousLastActiveDate, state.profile.current_streak, dateSql());
      const totalXP = state.profile.total_xp + task.xp_reward;
      state.profile = {
        ...state.profile,
        total_xp: totalXP,
        current_level: levelIdFromXP(totalXP),
        current_streak: streak.streak,
        longest_streak: Math.max(state.profile.longest_streak, streak.streak),
        last_active_date: dateSql()
      };

      const milestonesUnlocked = checkMilestonesInState(state, previousLastActiveDate, true);
      const afterStages = applyProgress(state).stages;
      const stageUnlocked = afterStages.find((stage) => stage.is_unlocked === 1 && beforeStages.find((before) => before.id === stage.id)?.is_unlocked === 0);
      const allComplete = afterStages.every((stage) => stage.is_completed === 1);
      writeState(state);

      return { xpGained: task.xp_reward, newTotalXP: totalXP, streakUpdated: streak.updated, milestonesUnlocked, stageUnlocked, allComplete };
    },
    async uncompleteTask(taskId) {
      const state = readState();
      const task = applyProgress(state).tasks.find((item) => item.id === taskId);
      state.completedTaskIds = state.completedTaskIds.filter((id) => id !== taskId);
      if (task) {
        const totalXP = Math.max(0, state.profile.total_xp - task.xp_reward);
        state.profile = { ...state.profile, total_xp: totalXP, current_level: levelIdFromXP(totalXP) };
        incrementDailyLog(state, dateSql(), -1, -task.xp_reward, -task.estimated_minutes);
      }
      writeState(state);
      return { success: true };
    },
    async getDailySchedule(date) {
      return scheduleItems(readState(), date);
    },
    async generateDailySchedule(date) {
      const state = readState();
      const { stages, tasks } = applyProgress(state);
      const activeStage = stages.find((stage) => stage.is_unlocked === 1 && stage.is_completed === 0) ?? stages[0];
      state.dailySchedules[date] = tasks.filter((task) => task.stage_id === activeStage.id && task.is_completed === 0).slice(0, 5).map((task) => task.id);
      writeState(state);
      return scheduleItems(state, date);
    },
    async getDailyLogs(days) {
      const state = readState();
      const since = subDays(new Date(), Math.max(0, days - 1)).toISOString().slice(0, 10);
      return Object.values(state.dailyLogs).filter((log) => log.log_date >= since).sort((a, b) => a.log_date.localeCompare(b.log_date));
    },
    async upsertDailyLog(date, data) {
      const state = readState();
      const current = state.dailyLogs[date] ?? { id: Object.keys(state.dailyLogs).length + 1, log_date: date, tasks_completed: 0, xp_earned: 0, minutes_studied: 0, notes: null };
      state.dailyLogs[date] = { ...current, ...data };
      writeState(state);
      return state.dailyLogs[date];
    },
    async addStudyMinutes(date, minutes) {
      const state = readState();
      incrementDailyLog(state, date, 0, 0, minutes);
      writeState(state);
      return state.dailyLogs[date];
    },
    async getMilestones() {
      return getMilestonesFromState(readState());
    },
    async checkMilestones() {
      const state = readState();
      const unlocked = checkMilestonesInState(state);
      writeState(state);
      return unlocked;
    },
    async saveTopicNotes(topicId, notes) {
      const state = readState();
      state.topicNotes[topicId] = notes;
      writeState(state);
      const topic = applyProgress(state).topics.find((item) => item.id === topicId);
      return { ...topic!, notes };
    },
    async saveTypingSession(data) {
      const state = readState();
      const currentBest = state.typingSessions
        .filter((session) => session.snippet_category === data.snippet_category)
        .reduce((best, session) => Math.max(best, session.wpm), 0);
      const isPersonalBest = data.wpm > currentBest;
      if (isPersonalBest) {
        state.typingSessions = state.typingSessions.map((session) =>
          session.snippet_category === data.snippet_category ? { ...session, is_personal_best: 0 } : session
        );
      }
      const session: TypingSession = {
        id: state.typingSessions.length + 1,
        session_date: dateSql(),
        snippet_id: data.snippet_id,
        snippet_category: data.snippet_category as TypingSession['snippet_category'],
        wpm: data.wpm,
        raw_wpm: data.raw_wpm,
        accuracy: data.accuracy,
        errors: data.errors,
        duration_seconds: data.duration_seconds,
        chars_typed: data.chars_typed,
        is_personal_best: isPersonalBest ? 1 : 0,
        created_at: nowSql()
      };
      state.typingSessions.unshift(session);
      const xpGained = 5 + (data.accuracy >= 95 ? 5 : 0) + (isPersonalBest ? 10 : 0) + (data.wpm >= 80 ? 5 : 0);
      const totalXP = state.profile.total_xp + xpGained;
      state.profile = { ...state.profile, total_xp: totalXP, current_level: levelIdFromXP(totalXP) };
      incrementDailyLog(state, dateSql(), 0, xpGained, 0);
      const milestonesUnlocked = checkMilestonesInState(state);
      writeState(state);
      return { xpGained, isPersonalBest, milestonesUnlocked };
    },
    async getTypingSessions(limit = 20) {
      return readState().typingSessions.slice(0, limit);
    },
    async getTypingPersonalBests() {
      const state = readState();
      const bests = new Map<string, TypingPersonalBest>();
      state.typingSessions.forEach((session) => {
        const best = bests.get(session.snippet_category);
        if (!best || session.wpm > best.best_wpm) {
          bests.set(session.snippet_category, { snippet_category: session.snippet_category, best_wpm: session.wpm, best_accuracy: session.accuracy });
        }
      });
      return Array.from(bests.values());
    },
    async getTypingDailyStats(days = 30) {
      return getTypingDailyStatsFromState(readState(), days);
    },
    async getTypingOverallStats() {
      const sessions = readState().typingSessions;
      const total = sessions.length || 1;
      return {
        total_sessions: sessions.length,
        all_time_best_wpm: Math.max(...sessions.map((session) => session.wpm), 0),
        avg_wpm: sessions.length ? Number((sessions.reduce((sum, session) => sum + session.wpm, 0) / total).toFixed(1)) : 0,
        avg_accuracy: sessions.length ? Number((sessions.reduce((sum, session) => sum + session.accuracy, 0) / total).toFixed(1)) : 0,
        total_chars: sessions.reduce((sum, session) => sum + session.chars_typed, 0)
      } satisfies TypingOverallStats;
    },
    async exportData() {
      const state = readState();
      const snapshot = applyProgress(state);
      return {
        profile: state.profile,
        ...snapshot,
        dailyLogs: Object.values(state.dailyLogs),
        dailySchedule: state.dailySchedules,
        milestones: getMilestonesFromState(state),
        typingSessions: state.typingSessions,
        typingDailyStats: getTypingDailyStatsFromState(state, 365),
        exportedAt: new Date().toISOString()
      };
    },
    async resetProgress() {
      writeState(initialState());
      return { success: true };
    },
    journal: {
      async upsert(date, data) {
        const state = readState();
        const now = nowSql();
        const existing = state.journalEntries.find((entry) => entry.entry_date === date);
        const entry: JournalEntry = {
          id: existing?.id ?? state.journalEntries.reduce((max, item) => Math.max(max, item.id), 0) + 1,
          entry_date: date,
          title: data.title ?? existing?.title ?? '',
          mood: data.mood ?? existing?.mood ?? 3,
          energy: data.energy ?? existing?.energy ?? 3,
          what_i_learned: data.what_i_learned ?? existing?.what_i_learned ?? '',
          what_was_hard: data.what_was_hard ?? existing?.what_was_hard ?? '',
          what_i_will_do_tomorrow: data.what_i_will_do_tomorrow ?? existing?.what_i_will_do_tomorrow ?? '',
          free_write: data.free_write ?? existing?.free_write ?? '',
          tags: data.tags ?? existing?.tags ?? '',
          word_count: 0,
          is_starred: data.is_starred ?? existing?.is_starred ?? 0,
          is_locked: data.is_locked ?? existing?.is_locked ?? 0,
          lock_hint: data.lock_hint ?? existing?.lock_hint ?? '',
          created_at: existing?.created_at ?? now,
          updated_at: now
        };
        entry.word_count = journalWordCount(entry);
        state.journalEntries = [entry, ...state.journalEntries.filter((item) => item.entry_date !== date)].sort((a, b) => b.entry_date.localeCompare(a.entry_date));
        const streak = refreshJournalStreakInState(state, date);
        writeState(state);
        return { ...entry, streak };
      },
      async getOne(date) {
        return readState().journalEntries.find((entry) => entry.entry_date === date) ?? null;
      },
      async getAll(limit = 100, offset = 0) {
        return readState().journalEntries.sort((a, b) => b.entry_date.localeCompare(a.entry_date)).slice(offset, offset + limit);
      },
      async getStarred() {
        return readState().journalEntries.filter((entry) => entry.is_starred === 1).sort((a, b) => b.entry_date.localeCompare(a.entry_date));
      },
      async search(query) {
        const term = query.toLowerCase();
        return readState().journalEntries.filter((entry) =>
          [entry.title, entry.what_i_learned, entry.what_was_hard, entry.what_i_will_do_tomorrow, entry.free_write, entry.tags].some((value) =>
            value.toLowerCase().includes(term)
          )
        );
      },
      async getByTag(tag) {
        return readState().journalEntries.filter((entry) => entry.tags.toLowerCase().split(',').map((item) => item.trim()).includes(tag.toLowerCase()));
      },
      async getStats() {
        return journalStatsFromState(readState());
      },
      async getStreak() {
        return readState().journalStreak;
      },
      async toggleStar(id) {
        const state = readState();
        state.journalEntries = state.journalEntries.map((entry) => (entry.id === id ? { ...entry, is_starred: entry.is_starred ? 0 : 1 } : entry));
        writeState(state);
        return state.journalEntries.find((entry) => entry.id === id)!;
      },
      async delete(id) {
        const state = readState();
        state.journalEntries = state.journalEntries.filter((entry) => entry.id !== id);
        writeState(state);
        return { success: true };
      },
      async exportMarkdown() {
        const state = readState();
        const content = state.journalEntries
          .slice()
          .sort((a, b) => a.entry_date.localeCompare(b.entry_date))
          .map((entry) => `# ${entry.entry_date} - ${entry.title || "Operator's Log"}\n\n## What I Learned\n${entry.what_i_learned}\n\n## What Was Hard\n${entry.what_was_hard}\n\n## Tomorrow's Mission\n${entry.what_i_will_do_tomorrow}\n\n## Notes\n${entry.free_write}\n\n---`)
          .join('\n\n');
        const anchor = document.createElement('a');
        anchor.href = `data:text/markdown;charset=utf-8,${encodeURIComponent(content)}`;
        anchor.download = `operators-log-${dateSql()}.md`;
        anchor.click();
        return { saved: true };
      },
      async getSettings() {
        const settings = readState().journalSettings;
        return { hasPin: Boolean(settings.pinHash), requirePin: settings.requirePin };
      },
      async setPin(pinHash) {
        const state = readState();
        state.journalSettings = { ...state.journalSettings, pinHash, hasPin: true };
        writeState(state);
        return { success: true };
      },
      async verifyPin(pinHash) {
        return { valid: readState().journalSettings.pinHash === pinHash };
      },
      async setRequirePin(requirePin) {
        const state = readState();
        state.journalSettings = { ...state.journalSettings, requirePin };
        writeState(state);
        return { hasPin: Boolean(state.journalSettings.pinHash), requirePin };
      }
    },
    async notify(title, body) {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    },
    async openExternal(url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    },
    async windowControl() {
      return undefined;
    }
  };
}

export function installBrowserElectronApi() {
  if (!window.electronAPI) {
    window.electronAPI = createBrowserElectronApi();
  }
}
