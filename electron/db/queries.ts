import type Database from 'better-sqlite3';
import { differenceInCalendarDays, format, parseISO, subDays } from 'date-fns';
import { roadmapData, milestonesSeed } from '../../src/data/roadmapData';
import type {
  CompleteTaskResult,
  DailyLog,
  DailyScheduleItem,
  JournalEntry,
  JournalStats,
  JournalStreak,
  Milestone,
  SaveTypingSessionResult,
  Stage,
  Task,
  Topic,
  TypingDailyStats,
  TypingOverallStats,
  TypingPersonalBest,
  TypingSession,
  TypingSessionInput,
  UserProfile
} from '../../src/types';
import { levelIdFromXP } from '../../src/utils/xpUtils';
import { nextStreak } from '../../src/utils/streakUtils';

type Db = Database.Database;

const nowSql = () => format(new Date(), 'yyyy-MM-dd HH:mm:ss');
const todaySql = () => format(new Date(), 'yyyy-MM-dd');

function getRow<T>(statement: Database.Statement, ...params: unknown[]): T {
  return statement.get(...params) as T;
}

function allRows<T>(statement: Database.Statement, ...params: unknown[]): T[] {
  return statement.all(...params) as T[];
}

const entryTextFields: Array<keyof Pick<JournalEntry, 'title' | 'what_i_learned' | 'what_was_hard' | 'what_i_will_do_tomorrow' | 'free_write' | 'tags'>> = [
  'title',
  'what_i_learned',
  'what_was_hard',
  'what_i_will_do_tomorrow',
  'free_write',
  'tags'
];

function wordCount(data: Partial<JournalEntry>) {
  return entryTextFields
    .map((field) => data[field] ?? '')
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function countProfiles(db: Db) {
  return getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM user_profile')).count;
}

export function seedDatabase(db: Db) {
  const tx = db.transaction(() => {
    db.prepare('INSERT OR IGNORE INTO user_profile (id, name, total_xp, current_level, current_streak, longest_streak, theme) VALUES (1, ?, 0, ?, 0, 0, ?)').run(
      'Hacker',
      'beginner',
      'dark'
    );

    const insertStage = db.prepare(
      'INSERT OR IGNORE INTO stages (id, title, level, description, estimated_weeks, order_index, is_unlocked, unlocked_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const insertTopic = db.prepare(
      'INSERT OR IGNORE INTO topics (id, stage_id, title, description, xp_reward, order_index) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const insertTask = db.prepare(
      'INSERT OR IGNORE INTO tasks (id, topic_id, stage_id, title, description, task_type, difficulty, xp_reward, estimated_minutes, resource_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );

    roadmapData.forEach((stage, stageIndex) => {
      insertStage.run(
        stage.id,
        stage.title,
        stage.level,
        stage.description,
        stage.estimatedWeeks,
        stageIndex + 1,
        stageIndex === 0 ? 1 : 0,
        stageIndex === 0 ? nowSql() : null
      );
      stage.topics.forEach((topic, topicIndex) => {
        insertTopic.run(topic.id, stage.id, topic.title, topic.description, topic.xpReward, topicIndex + 1);
        topic.tasks.forEach((task, taskIndex) => {
          const taskId = `task_${stageIndex + 1}_${topicIndex + 1}_${taskIndex + 1}`;
          const difficulty = Math.min(5, Math.max(1, Math.ceil(task.xp / 20)));
          insertTask.run(taskId, topic.id, stage.id, task.title, task.description ?? null, task.type, difficulty, task.xp, task.minutes, null);
        });
      });
    });

    const insertMilestone = db.prepare(
      `INSERT INTO milestones (id, title, description, icon, condition_type, condition_value, is_hidden)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         description = excluded.description,
         icon = excluded.icon,
         condition_type = excluded.condition_type,
         condition_value = excluded.condition_value,
         is_hidden = excluded.is_hidden`
    );
    milestonesSeed.forEach((milestone) => {
      insertMilestone.run(milestone.id, milestone.title, milestone.description, milestone.icon, milestone.condition_type, milestone.condition_value, milestone.is_hidden ?? 0);
    });
  });
  tx();
}

export function getProfile(db: Db) {
  return getRow<UserProfile>(db.prepare('SELECT * FROM user_profile WHERE id = 1'));
}

export function updateProfile(db: Db, data: Partial<Pick<UserProfile, 'name' | 'theme'>>) {
  const current = getProfile(db);
  db.prepare('UPDATE user_profile SET name = ?, theme = ? WHERE id = 1').run(data.name ?? current.name, data.theme ?? current.theme);
  return getProfile(db);
}

export function setLastDigestDate(db: Db, date: string) {
  db.prepare('UPDATE user_profile SET last_digest_date = ? WHERE id = 1').run(date);
  return getProfile(db);
}

export function getStages(db: Db) {
  return allRows<Stage>(db.prepare('SELECT * FROM stages ORDER BY order_index ASC'));
}

export function updateStage(db: Db, id: string, data: Partial<Stage>) {
  const current = getRow<Stage>(db.prepare('SELECT * FROM stages WHERE id = ?'), id);
  db.prepare(
    'UPDATE stages SET title = ?, level = ?, description = ?, estimated_weeks = ?, order_index = ?, is_unlocked = ?, is_completed = ?, unlocked_at = ?, completed_at = ? WHERE id = ?'
  ).run(
    data.title ?? current.title,
    data.level ?? current.level,
    data.description ?? current.description,
    data.estimated_weeks ?? current.estimated_weeks,
    data.order_index ?? current.order_index,
    data.is_unlocked ?? current.is_unlocked,
    data.is_completed ?? current.is_completed,
    data.unlocked_at ?? current.unlocked_at,
    data.completed_at ?? current.completed_at,
    id
  );
  return getRow<Stage>(db.prepare('SELECT * FROM stages WHERE id = ?'), id);
}

export function getTopics(db: Db, stageId?: string) {
  if (stageId) return allRows<Topic>(db.prepare('SELECT * FROM topics WHERE stage_id = ? ORDER BY order_index ASC'), stageId);
  return allRows<Topic>(db.prepare('SELECT * FROM topics ORDER BY stage_id ASC, order_index ASC'));
}

export function getTasks(db: Db, topicId?: string) {
  if (topicId) return allRows<Task>(db.prepare('SELECT * FROM tasks WHERE topic_id = ? ORDER BY id ASC'), topicId);
  return allRows<Task>(db.prepare('SELECT * FROM tasks ORDER BY stage_id ASC, topic_id ASC, id ASC'));
}

function upsertDailyLogIncrement(db: Db, date: string, tasksCompleted: number, xpEarned: number, minutesStudied: number) {
  const existing = getRow<DailyLog | undefined>(db.prepare('SELECT * FROM daily_log WHERE log_date = ? ORDER BY id DESC LIMIT 1'), date);
  if (!existing) {
    db.prepare('INSERT INTO daily_log (log_date, tasks_completed, xp_earned, minutes_studied) VALUES (?, ?, ?, ?)').run(
      date,
      Math.max(0, tasksCompleted),
      Math.max(0, xpEarned),
      Math.max(0, minutesStudied)
    );
    return;
  }
  db.prepare('UPDATE daily_log SET tasks_completed = ?, xp_earned = ?, minutes_studied = ? WHERE id = ?').run(
    Math.max(0, existing.tasks_completed + tasksCompleted),
    Math.max(0, existing.xp_earned + xpEarned),
    Math.max(0, existing.minutes_studied + minutesStudied),
    existing.id
  );
}

function refreshCompletionState(db: Db, topicId: string, stageId: string) {
  const topicRemaining = getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM tasks WHERE topic_id = ? AND is_completed = 0'), topicId).count;
  db.prepare('UPDATE topics SET is_completed = ?, completed_at = CASE WHEN ? = 1 THEN COALESCE(completed_at, ?) ELSE NULL END WHERE id = ?').run(
    topicRemaining === 0 ? 1 : 0,
    topicRemaining === 0 ? 1 : 0,
    nowSql(),
    topicId
  );

  const stageRemaining = getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM topics WHERE stage_id = ? AND is_completed = 0'), stageId).count;
  let stageUnlocked: Stage | undefined;
  if (stageRemaining === 0) {
    const stage = getRow<Stage>(db.prepare('SELECT * FROM stages WHERE id = ?'), stageId);
    db.prepare('UPDATE stages SET is_completed = 1, completed_at = COALESCE(completed_at, ?) WHERE id = ?').run(nowSql(), stageId);
    const nextStage = getRow<Stage | undefined>(db.prepare('SELECT * FROM stages WHERE order_index = ?'), stage.order_index + 1);
    if (nextStage && nextStage.is_unlocked === 0) {
      db.prepare('UPDATE stages SET is_unlocked = 1, unlocked_at = ? WHERE id = ?').run(nowSql(), nextStage.id);
      stageUnlocked = getRow<Stage>(db.prepare('SELECT * FROM stages WHERE id = ?'), nextStage.id);
    }
  } else {
    db.prepare('UPDATE stages SET is_completed = 0, completed_at = NULL WHERE id = ?').run(stageId);
  }
  return stageUnlocked;
}

export function completeTask(db: Db, taskId: string): CompleteTaskResult {
  const tx = db.transaction(() => {
    const task = getRow<Task>(db.prepare('SELECT * FROM tasks WHERE id = ?'), taskId);
    if (task.is_completed) {
      return { xpGained: 0, newTotalXP: getProfile(db).total_xp, streakUpdated: false, milestonesUnlocked: [] };
    }

    const today = todaySql();
    db.prepare('UPDATE tasks SET is_completed = 1, completed_at = ?, is_daily_goal = CASE WHEN is_daily_goal = 1 THEN 1 ELSE is_daily_goal END WHERE id = ?').run(
      nowSql(),
      taskId
    );
    db.prepare('UPDATE daily_schedule SET is_completed = 1 WHERE task_id = ? AND schedule_date = ?').run(taskId, today);
    upsertDailyLogIncrement(db, today, 1, task.xp_reward, task.estimated_minutes);

    const profile = getProfile(db);
    const newTotalXP = profile.total_xp + task.xp_reward;
    const streak = nextStreak(profile.last_active_date, profile.current_streak, today);
    const longestStreak = Math.max(profile.longest_streak, streak.streak);
    db.prepare(
      'UPDATE user_profile SET total_xp = ?, current_level = ?, current_streak = ?, longest_streak = ?, last_active_date = ? WHERE id = 1'
    ).run(newTotalXP, levelIdFromXP(newTotalXP), streak.streak, longestStreak, today);

    const stageUnlocked = refreshCompletionState(db, task.topic_id, task.stage_id);
    const milestonesUnlocked = checkMilestones(db, { previousLastActiveDate: profile.last_active_date, taskCompleted: true });
    const allComplete = getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM stages WHERE is_completed = 0')).count === 0;
    return { xpGained: task.xp_reward, newTotalXP, streakUpdated: streak.updated, milestonesUnlocked, stageUnlocked, allComplete };
  });
  return tx();
}

export function uncompleteTask(db: Db, taskId: string) {
  const tx = db.transaction(() => {
    const task = getRow<Task>(db.prepare('SELECT * FROM tasks WHERE id = ?'), taskId);
    if (!task.is_completed) return { success: true };
    const today = todaySql();
    const profile = getProfile(db);
    const newTotalXP = Math.max(0, profile.total_xp - task.xp_reward);
    db.prepare('UPDATE tasks SET is_completed = 0, completed_at = NULL WHERE id = ?').run(taskId);
    db.prepare('UPDATE daily_schedule SET is_completed = 0 WHERE task_id = ? AND schedule_date = ?').run(taskId, today);
    db.prepare('UPDATE user_profile SET total_xp = ?, current_level = ? WHERE id = 1').run(newTotalXP, levelIdFromXP(newTotalXP));
    upsertDailyLogIncrement(db, today, -1, -task.xp_reward, -task.estimated_minutes);
    refreshCompletionState(db, task.topic_id, task.stage_id);
    return { success: true };
  });
  return tx();
}

function mapScheduleRows(rows: Array<Record<string, unknown>>): DailyScheduleItem[] {
  return rows.map((row) => ({
    id: Number(row.schedule_id),
    schedule_date: String(row.schedule_date),
    task_id: String(row.task_id),
    is_completed: Number(row.schedule_completed),
    task: {
      id: String(row.task_id),
      topic_id: String(row.topic_id),
      stage_id: String(row.stage_id),
      title: String(row.title),
      description: row.description === null ? null : String(row.description),
      task_type: row.task_type as Task['task_type'],
      difficulty: Number(row.difficulty),
      xp_reward: Number(row.xp_reward),
      estimated_minutes: Number(row.estimated_minutes),
      resource_url: row.resource_url === null ? null : String(row.resource_url),
      is_completed: Number(row.task_completed),
      completed_at: row.completed_at === null ? null : String(row.completed_at),
      is_daily_goal: Number(row.is_daily_goal)
    }
  }));
}

export function getDailySchedule(db: Db, date: string) {
  const rows = allRows<Record<string, unknown>>(
    db.prepare(
      `SELECT ds.id AS schedule_id, ds.schedule_date, ds.task_id, ds.is_completed AS schedule_completed,
       t.topic_id, t.stage_id, t.title, t.description, t.task_type, t.difficulty, t.xp_reward,
       t.estimated_minutes, t.resource_url, t.is_completed AS task_completed, t.completed_at, t.is_daily_goal
       FROM daily_schedule ds
       JOIN tasks t ON t.id = ds.task_id
       WHERE ds.schedule_date = ?
       ORDER BY ds.id ASC`
    ),
    date
  );
  return mapScheduleRows(rows);
}

export function generateDailySchedule(db: Db, date: string) {
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM daily_schedule WHERE schedule_date = ?').run(date);
    db.prepare('UPDATE tasks SET is_daily_goal = 0 WHERE is_completed = 0').run();
    const activeStage = getRow<Stage | undefined>(
      db.prepare('SELECT * FROM stages WHERE is_unlocked = 1 AND is_completed = 0 ORDER BY order_index ASC LIMIT 1')
    );
    const stageId = activeStage?.id ?? 'stage_1';
    const candidates = allRows<Task>(
      db.prepare(
        `SELECT t.* FROM tasks t
         JOIN topics tp ON tp.id = t.topic_id
         WHERE t.stage_id = ? AND t.is_completed = 0
         ORDER BY tp.order_index ASC, t.id ASC
         LIMIT 5`
      ),
      stageId
    );
    const insert = db.prepare('INSERT INTO daily_schedule (schedule_date, task_id, is_completed) VALUES (?, ?, 0)');
    const mark = db.prepare('UPDATE tasks SET is_daily_goal = 1 WHERE id = ?');
    candidates.forEach((task) => {
      insert.run(date, task.id);
      mark.run(task.id);
    });
    return getDailySchedule(db, date);
  });
  return tx();
}

export function getDailyLogs(db: Db, days: number) {
  const since = format(subDays(new Date(), Math.max(0, days - 1)), 'yyyy-MM-dd');
  return allRows<DailyLog>(db.prepare('SELECT * FROM daily_log WHERE log_date >= ? ORDER BY log_date ASC'), since);
}

export function upsertDailyLog(db: Db, date: string, data: Partial<DailyLog>) {
  const existing = getRow<DailyLog | undefined>(db.prepare('SELECT * FROM daily_log WHERE log_date = ? ORDER BY id DESC LIMIT 1'), date);
  if (!existing) {
    db.prepare('INSERT INTO daily_log (log_date, tasks_completed, xp_earned, minutes_studied, notes) VALUES (?, ?, ?, ?, ?)').run(
      date,
      data.tasks_completed ?? 0,
      data.xp_earned ?? 0,
      data.minutes_studied ?? 0,
      data.notes ?? null
    );
  } else {
    db.prepare('UPDATE daily_log SET tasks_completed = ?, xp_earned = ?, minutes_studied = ?, notes = ? WHERE id = ?').run(
      data.tasks_completed ?? existing.tasks_completed,
      data.xp_earned ?? existing.xp_earned,
      data.minutes_studied ?? existing.minutes_studied,
      data.notes ?? existing.notes,
      existing.id
    );
  }
  return getRow<DailyLog>(db.prepare('SELECT * FROM daily_log WHERE log_date = ? ORDER BY id DESC LIMIT 1'), date);
}

function getOrCreateJournalStreak(db: Db) {
  const currentMonth = todaySql().slice(0, 7);
  db.prepare('INSERT OR IGNORE INTO journal_streaks (id, streak_freezes, last_freeze_reset) VALUES (1, 2, ?)').run(currentMonth);
  const streak = getRow<JournalStreak & { streak_freezes: number; last_freeze_reset: string }>(
    db.prepare('SELECT current_streak, longest_streak, last_entry_date, streak_freezes, last_freeze_reset FROM journal_streaks WHERE id = 1')
  );
  if ((streak.last_freeze_reset ?? '').slice(0, 7) !== currentMonth) {
    db.prepare('UPDATE journal_streaks SET streak_freezes = 2, last_freeze_reset = ? WHERE id = 1').run(currentMonth);
    return { ...streak, streak_freezes: 2, last_freeze_reset: currentMonth };
  }
  return streak;
}

function refreshJournalStreak(db: Db, entryDate: string) {
  const streak = getOrCreateJournalStreak(db);
  if (streak.last_entry_date === entryDate) return streak;

  const previous = streak.last_entry_date ? parseISO(streak.last_entry_date) : null;
  const delta = previous ? differenceInCalendarDays(parseISO(entryDate), previous) : 0;
  let current = streak.current_streak;
  let freezes = streak.streak_freezes;
  let usedFreeze = false;

  if (!previous || delta <= 0) {
    current = Math.max(1, current);
  } else if (delta === 1) {
    current += 1;
  } else if (freezes > 0) {
    freezes -= 1;
    current += 1;
    usedFreeze = true;
  } else {
    current = 1;
  }

  const longest = Math.max(streak.longest_streak, current);
  db.prepare('UPDATE journal_streaks SET current_streak = ?, longest_streak = ?, last_entry_date = ?, streak_freezes = ? WHERE id = 1').run(
    current,
    longest,
    entryDate,
    freezes
  );
  return { current_streak: current, longest_streak: longest, last_entry_date: entryDate, streak_freezes: freezes, last_freeze_reset: streak.last_freeze_reset, usedFreeze };
}

export function upsertJournalEntry(db: Db, entryDate: string, data: Partial<JournalEntry>) {
  const tx = db.transaction(() => {
    const existing = getRow<JournalEntry | undefined>(db.prepare('SELECT * FROM journal_entries WHERE entry_date = ?'), entryDate);
    const merged = { ...(existing ?? {}), ...data, entry_date: entryDate };
    const count = wordCount(merged);
    if (existing) {
      db.prepare(
        `UPDATE journal_entries SET
          title = ?, mood = ?, energy = ?, what_i_learned = ?, what_was_hard = ?,
          what_i_will_do_tomorrow = ?, free_write = ?, tags = ?, word_count = ?,
          is_starred = ?, is_locked = ?, lock_hint = ?, updated_at = datetime('now')
         WHERE entry_date = ?`
      ).run(
        merged.title ?? '',
        merged.mood ?? 3,
        merged.energy ?? 3,
        merged.what_i_learned ?? '',
        merged.what_was_hard ?? '',
        merged.what_i_will_do_tomorrow ?? '',
        merged.free_write ?? '',
        merged.tags ?? '',
        count,
        merged.is_starred ?? 0,
        merged.is_locked ?? 0,
        merged.lock_hint ?? '',
        entryDate
      );
    } else {
      db.prepare(
        `INSERT INTO journal_entries
          (entry_date, title, mood, energy, what_i_learned, what_was_hard, what_i_will_do_tomorrow, free_write, tags, word_count, is_starred, is_locked, lock_hint)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        entryDate,
        data.title ?? '',
        data.mood ?? 3,
        data.energy ?? 3,
        data.what_i_learned ?? '',
        data.what_was_hard ?? '',
        data.what_i_will_do_tomorrow ?? '',
        data.free_write ?? '',
        data.tags ?? '',
        count,
        data.is_starred ?? 0,
        data.is_locked ?? 0,
        data.lock_hint ?? ''
      );
    }
    const streak = refreshJournalStreak(db, entryDate);
    const entry = getJournalEntry(db, entryDate);
    return { ...entry!, streak };
  });
  return tx();
}

export function getJournalEntry(db: Db, entryDate: string) {
  return getRow<JournalEntry | undefined>(db.prepare('SELECT * FROM journal_entries WHERE entry_date = ?'), entryDate) ?? null;
}

export function getJournalEntries(db: Db, limit = 100, offset = 0) {
  return allRows<JournalEntry>(db.prepare('SELECT * FROM journal_entries ORDER BY entry_date DESC LIMIT ? OFFSET ?'), limit, offset);
}

export function getStarredEntries(db: Db) {
  return allRows<JournalEntry>(db.prepare('SELECT * FROM journal_entries WHERE is_starred = 1 ORDER BY entry_date DESC'));
}

export function searchJournalEntries(db: Db, query: string) {
  const term = `%${query}%`;
  return allRows<JournalEntry>(
    db.prepare(
      `SELECT * FROM journal_entries
       WHERE title LIKE ? OR what_i_learned LIKE ? OR what_was_hard LIKE ? OR what_i_will_do_tomorrow LIKE ? OR free_write LIKE ? OR tags LIKE ?
       ORDER BY entry_date DESC`
    ),
    term,
    term,
    term,
    term,
    term,
    term
  );
}

export function getJournalEntriesByTag(db: Db, tag: string) {
  return allRows<JournalEntry>(db.prepare('SELECT * FROM journal_entries WHERE lower(tags) LIKE ? ORDER BY entry_date DESC'), `%${tag.toLowerCase()}%`);
}

export function getJournalStats(db: Db): JournalStats {
  const totals = getRow<{ total_entries: number; total_words: number; avg_mood: number; avg_energy: number; starred_count: number }>(
    db.prepare(
      `SELECT COUNT(*) AS total_entries,
        COALESCE(SUM(word_count), 0) AS total_words,
        COALESCE(ROUND(AVG(mood), 1), 0) AS avg_mood,
        COALESCE(ROUND(AVG(energy), 1), 0) AS avg_energy,
        SUM(CASE WHEN is_starred = 1 THEN 1 ELSE 0 END) AS starred_count
       FROM journal_entries`
    )
  );
  const streak = getOrCreateJournalStreak(db);
  const tagCounts = new Map<string, number>();
  allRows<{ tags: string }>(db.prepare("SELECT tags FROM journal_entries WHERE tags != ''")).forEach((row) => {
    row.tags
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
      .forEach((tag) => tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1));
  });
  const most_used_tags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([tag]) => tag);
  return {
    ...totals,
    current_streak: streak.current_streak,
    longest_streak: streak.longest_streak,
    streak_freezes: streak.streak_freezes,
    most_used_tags
  };
}

export function toggleStarEntry(db: Db, id: number) {
  db.prepare('UPDATE journal_entries SET is_starred = CASE WHEN is_starred = 1 THEN 0 ELSE 1 END, updated_at = datetime(\'now\') WHERE id = ?').run(id);
  return getRow<JournalEntry>(db.prepare('SELECT * FROM journal_entries WHERE id = ?'), id);
}

export function deleteJournalEntry(db: Db, id: number) {
  db.prepare('DELETE FROM journal_entries WHERE id = ?').run(id);
  return { success: true };
}

export function getJournalStreak(db: Db) {
  return getOrCreateJournalStreak(db);
}

export function setJournalPin(db: Db, pinHash: string) {
  db.prepare("INSERT INTO app_settings (key, value) VALUES ('journal_pin_hash', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(pinHash);
  return { success: true };
}

export function getJournalSettings(db: Db) {
  const pin = getRow<{ value: string } | undefined>(db.prepare("SELECT value FROM app_settings WHERE key = 'journal_pin_hash'"));
  const requirePin = getRow<{ value: string } | undefined>(db.prepare("SELECT value FROM app_settings WHERE key = 'journal_require_pin'"));
  return { hasPin: Boolean(pin?.value), requirePin: requirePin?.value === '1' };
}

export function setJournalRequirePin(db: Db, requirePin: boolean) {
  db.prepare("INSERT INTO app_settings (key, value) VALUES ('journal_require_pin', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(requirePin ? '1' : '0');
  return getJournalSettings(db);
}

export function verifyJournalPin(db: Db, pinHash: string) {
  const pin = getRow<{ value: string } | undefined>(db.prepare("SELECT value FROM app_settings WHERE key = 'journal_pin_hash'"));
  return { valid: Boolean(pin?.value && pin.value === pinHash) };
}

export function exportJournalAsMarkdown(db: Db) {
  const mood = ['exhausted', 'tired', 'neutral', 'good', 'energized'];
  const energy = ['scattered', 'distracted', 'focused', 'sharp', 'in the zone'];
  return allRows<JournalEntry>(db.prepare('SELECT * FROM journal_entries ORDER BY entry_date ASC'))
    .map((entry) =>
      [
        `# ${entry.entry_date} - ${entry.title || "Operator's Log"}`,
        `**Mood:** ${mood[Math.max(0, entry.mood - 1)] ?? 'neutral'} | **Energy:** ${energy[Math.max(0, entry.energy - 1)] ?? 'focused'}`,
        `**Tags:** ${entry.tags || 'none'}`,
        '',
        '## What I Learned',
        entry.what_i_learned || '',
        '',
        '## What Was Hard',
        entry.what_was_hard || '',
        '',
        "## Tomorrow's Mission",
        entry.what_i_will_do_tomorrow || '',
        '',
        '## Notes',
        entry.free_write || '',
        '',
        '---'
      ].join('\n')
    )
    .join('\n\n');
}

export function addStudyMinutes(db: Db, date: string, minutes: number) {
  const safeMinutes = Math.max(0, Math.round(minutes));
  upsertDailyLogIncrement(db, date, 0, 0, safeMinutes);
  return getRow<DailyLog>(db.prepare('SELECT * FROM daily_log WHERE log_date = ? ORDER BY id DESC LIMIT 1'), date);
}

export function saveTopicNotes(db: Db, topicId: string, notes: string) {
  db.prepare('UPDATE topics SET notes = ? WHERE id = ?').run(notes, topicId);
  return getRow<Topic>(db.prepare('SELECT * FROM topics WHERE id = ?'), topicId);
}

export function getMilestones(db: Db) {
  return allRows<Milestone>(db.prepare('SELECT * FROM milestones ORDER BY is_unlocked DESC, unlocked_at DESC, id ASC'));
}

export function checkMilestones(db: Db, context: { previousLastActiveDate?: string | null; taskCompleted?: boolean } = {}) {
  const profile = getProfile(db);
  const today = todaySql();
  const completedTasks = getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM tasks WHERE is_completed = 1')).count;
  const completedLabs = getRow<{ count: number }>(db.prepare("SELECT COUNT(*) AS count FROM tasks WHERE is_completed = 1 AND task_type = 'lab'")).count;
  const completedStages = allRows<{ order_index: number }>(db.prepare('SELECT order_index FROM stages WHERE is_completed = 1'));
  const completedStageIndexes = new Set(completedStages.map((stage) => stage.order_index));
  const typingSessions = getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM typing_sessions')).count;
  const daily = getRow<DailyLog | undefined>(db.prepare('SELECT * FROM daily_log WHERE log_date = ? ORDER BY id DESC LIMIT 1'), today);
  const hour = Number(format(new Date(), 'H'));
  const day = Number(format(new Date(), 'i'));
  const previousLastActiveDate = context.previousLastActiveDate;
  const comebackDays = previousLastActiveDate ? differenceInCalendarDays(parseISO(today), parseISO(previousLastActiveDate)) : 0;
  const completedCloudFamiliesSet = new Set<string>();
  allRows<{ title: string }>(db.prepare('SELECT title FROM tasks WHERE is_completed = 1')).forEach((task) => {
    if (/AWS|S3|EC2|IAM/i.test(task.title)) completedCloudFamiliesSet.add('aws');
    if (/Azure|Entra/i.test(task.title)) completedCloudFamiliesSet.add('azure');
    if (/GCP|Google|gcloud/i.test(task.title)) completedCloudFamiliesSet.add('gcp');
  });
  const completedCloudFamilies = completedCloudFamiliesSet.size;
  const locked = allRows<Milestone>(db.prepare('SELECT * FROM milestones WHERE is_unlocked = 0'));
  const unlocked: Milestone[] = [];
  const unlock = db.prepare('UPDATE milestones SET is_unlocked = 1, unlocked_at = ? WHERE id = ?');

  locked.forEach((milestone) => {
    const typingWpmMet =
      milestone.condition_type === 'typing_wpm' &&
      getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM typing_sessions WHERE wpm >= ?'), milestone.condition_value).count > 0;
    const typingAccuracyMet =
      milestone.condition_type === 'typing_accuracy' &&
      getRow<{ count: number }>(db.prepare('SELECT COUNT(*) AS count FROM typing_sessions WHERE accuracy >= ?'), milestone.condition_value).count > 0;
    const met =
      (milestone.condition_type === 'xp_threshold' && profile.total_xp >= milestone.condition_value) ||
      (milestone.condition_type === 'streak' && profile.current_streak >= milestone.condition_value) ||
      (milestone.condition_type === 'tasks_count' && completedTasks >= milestone.condition_value) ||
      (milestone.condition_type === 'lab_count' && completedLabs >= milestone.condition_value) ||
      (milestone.condition_type === 'labs_count' && completedLabs >= milestone.condition_value) ||
      (milestone.condition_type === 'stage_complete' && completedStageIndexes.has(milestone.condition_value)) ||
      (milestone.condition_type === 'typing_sessions' && typingSessions >= milestone.condition_value) ||
      typingWpmMet ||
      typingAccuracyMet ||
      (context.taskCompleted && milestone.condition_type === 'hidden_time' && milestone.id === 'early_bird' && hour < milestone.condition_value) ||
      (context.taskCompleted && milestone.condition_type === 'hidden_time' && milestone.id === 'night_owl' && hour >= 0 && hour < 4) ||
      (context.taskCompleted && milestone.condition_type === 'hidden_daily' && (daily?.tasks_completed ?? 0) >= milestone.condition_value) ||
      (context.taskCompleted && milestone.condition_type === 'hidden_comeback' && comebackDays >= milestone.condition_value) ||
      (context.taskCompleted && milestone.condition_type === 'hidden_minutes' && (daily?.minutes_studied ?? 0) >= milestone.condition_value) ||
      (context.taskCompleted && milestone.condition_type === 'hidden_weekend' && day >= 6) ||
      (context.taskCompleted && milestone.condition_type === 'hidden_clouds' && completedCloudFamilies >= milestone.condition_value);
    if (met) {
      unlock.run(nowSql(), milestone.id);
      unlocked.push(getRow<Milestone>(db.prepare('SELECT * FROM milestones WHERE id = ?'), milestone.id));
    }
  });
  return unlocked;
}

export function saveTypingSession(db: Db, data: TypingSessionInput): SaveTypingSessionResult {
  const tx = db.transaction(() => {
    const today = todaySql();
    const insert = db.prepare(
      `INSERT INTO typing_sessions
       (session_date, snippet_id, snippet_category, wpm, raw_wpm, accuracy, errors, duration_seconds, chars_typed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const result = insert.run(today, data.snippet_id, data.snippet_category, data.wpm, data.raw_wpm, data.accuracy, data.errors, data.duration_seconds, data.chars_typed);
    const sessionId = Number(result.lastInsertRowid);
    const previousBest = getRow<{ best: number | null }>(
      db.prepare('SELECT MAX(wpm) AS best FROM typing_sessions WHERE snippet_category = ? AND id != ?'),
      data.snippet_category,
      sessionId
    ).best;
    const isPersonalBest = previousBest === null || data.wpm > previousBest;

    if (isPersonalBest) {
      db.prepare('UPDATE typing_sessions SET is_personal_best = 0 WHERE snippet_category = ?').run(data.snippet_category);
      db.prepare('UPDATE typing_sessions SET is_personal_best = 1 WHERE id = ?').run(sessionId);
    }

    const stats = getRow<{ sessions_count: number; best_wpm: number; avg_wpm: number; avg_accuracy: number; total_chars: number }>(
      db.prepare(
        `SELECT COUNT(*) AS sessions_count,
          COALESCE(MAX(wpm), 0) AS best_wpm,
          COALESCE(ROUND(AVG(wpm), 1), 0) AS avg_wpm,
          COALESCE(ROUND(AVG(accuracy), 1), 0) AS avg_accuracy,
          COALESCE(SUM(chars_typed), 0) AS total_chars
         FROM typing_sessions
         WHERE session_date = ?`
      ),
      today
    );
    db.prepare(
      `INSERT OR REPLACE INTO typing_daily_stats
       (log_date, sessions_count, best_wpm, avg_wpm, avg_accuracy, total_chars)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(today, stats.sessions_count, stats.best_wpm, stats.avg_wpm, stats.avg_accuracy, stats.total_chars);

    const xpGained = 5 + (data.accuracy >= 95 ? 5 : 0) + (isPersonalBest ? 10 : 0) + (data.wpm >= 80 ? 5 : 0);
    const profile = getProfile(db);
    const newTotalXP = profile.total_xp + xpGained;
    db.prepare('UPDATE user_profile SET total_xp = ?, current_level = ? WHERE id = 1').run(newTotalXP, levelIdFromXP(newTotalXP));
    upsertDailyLogIncrement(db, today, 0, xpGained, 0);

    const milestonesUnlocked = checkMilestones(db);
    return { xpGained, isPersonalBest, milestonesUnlocked };
  });
  return tx();
}

export function getTypingSessions(db: Db, limit = 20) {
  return allRows<TypingSession>(db.prepare('SELECT * FROM typing_sessions ORDER BY created_at DESC, id DESC LIMIT ?'), limit);
}

export function getTypingPersonalBests(db: Db) {
  return allRows<TypingPersonalBest>(
    db.prepare('SELECT snippet_category, MAX(wpm) AS best_wpm, MAX(accuracy) AS best_accuracy FROM typing_sessions GROUP BY snippet_category')
  );
}

export function getTypingDailyStats(db: Db, days = 30) {
  return allRows<TypingDailyStats>(db.prepare('SELECT * FROM typing_daily_stats ORDER BY log_date DESC LIMIT ?'), days);
}

export function getTypingOverallStats(db: Db) {
  return getRow<TypingOverallStats>(
    db.prepare(
      `SELECT
        COUNT(*) AS total_sessions,
        COALESCE(MAX(wpm), 0) AS all_time_best_wpm,
        COALESCE(ROUND(AVG(wpm), 1), 0) AS avg_wpm,
        COALESCE(ROUND(AVG(accuracy), 1), 0) AS avg_accuracy,
        COALESCE(SUM(chars_typed), 0) AS total_chars
       FROM typing_sessions`
    )
  );
}

export function exportAllData(db: Db) {
  return {
    profile: getProfile(db),
    stages: getStages(db),
    topics: getTopics(db),
    tasks: getTasks(db),
    dailyLogs: allRows<DailyLog>(db.prepare('SELECT * FROM daily_log ORDER BY log_date ASC')),
    dailySchedule: allRows<Record<string, unknown>>(db.prepare('SELECT * FROM daily_schedule ORDER BY schedule_date ASC, id ASC')),
    milestones: getMilestones(db),
    typingSessions: getTypingSessions(db, 1000),
    typingDailyStats: getTypingDailyStats(db, 365),
    exportedAt: new Date().toISOString()
  };
}

export function resetProgress(db: Db) {
  const tx = db.transaction(() => {
    db.prepare('DELETE FROM daily_schedule').run();
    db.prepare('DELETE FROM daily_log').run();
    db.prepare('DELETE FROM typing_daily_stats').run();
    db.prepare('DELETE FROM typing_sessions').run();
    db.prepare('DELETE FROM milestones').run();
    db.prepare('DELETE FROM tasks').run();
    db.prepare('DELETE FROM topics').run();
    db.prepare('DELETE FROM stages').run();
    db.prepare('DELETE FROM user_profile').run();
    seedDatabase(db);
    generateDailySchedule(db, todaySql());
  });
  tx();
  return { success: true };
}
