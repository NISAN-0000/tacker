export type LevelId = 'beginner' | 'intermediate' | 'advanced' | 'master' | 'elite';
export type TaskType = 'read' | 'lab' | 'quiz' | 'project' | 'research' | 'study';

export interface UserProfile {
  id: number;
  name: string;
  total_xp: number;
  current_level: LevelId;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  created_at: string;
  theme: string;
  last_digest_date: string;
}

export interface Stage {
  id: string;
  title: string;
  level: LevelId;
  description: string;
  estimated_weeks: number;
  order_index: number;
  is_unlocked: number;
  is_completed: number;
  unlocked_at: string | null;
  completed_at: string | null;
}

export interface Topic {
  id: string;
  stage_id: string;
  title: string;
  description: string;
  xp_reward: number;
  order_index: number;
  is_completed: number;
  completed_at: string | null;
  notes: string;
}

export interface Task {
  id: string;
  topic_id: string;
  stage_id: string;
  title: string;
  description: string | null;
  task_type: TaskType;
  difficulty: number;
  xp_reward: number;
  estimated_minutes: number;
  resource_url: string | null;
  is_completed: number;
  completed_at: string | null;
  is_daily_goal: number;
}

export interface DailyLog {
  id: number;
  log_date: string;
  tasks_completed: number;
  xp_earned: number;
  minutes_studied: number;
  notes: string | null;
}

export interface JournalEntry {
  id: number;
  entry_date: string;
  title: string;
  mood: number;
  energy: number;
  what_i_learned: string;
  what_was_hard: string;
  what_i_will_do_tomorrow: string;
  free_write: string;
  tags: string;
  word_count: number;
  is_starred: number;
  is_locked: number;
  lock_hint: string;
  created_at: string;
  updated_at: string;
}

export interface JournalStreak {
  current_streak: number;
  longest_streak: number;
  last_entry_date: string;
  streak_freezes: number;
  last_freeze_reset?: string;
}

export interface JournalStats {
  total_entries: number;
  total_words: number;
  current_streak: number;
  longest_streak: number;
  starred_count: number;
  avg_mood: number;
  avg_energy: number;
  most_used_tags: string[];
  streak_freezes: number;
}

export interface JournalSettings {
  hasPin: boolean;
  requirePin: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition_type:
    | 'xp_threshold'
    | 'stage_complete'
    | 'streak'
    | 'tasks_count'
    | 'lab_count'
    | 'labs_count'
    | 'typing_sessions'
    | 'typing_wpm'
    | 'typing_accuracy'
    | 'hidden_time'
    | 'hidden_daily'
    | 'hidden_weekend'
    | 'hidden_comeback'
    | 'hidden_minutes'
    | 'hidden_clouds';
  condition_value: number;
  is_unlocked: number;
  is_hidden: number;
  unlocked_at: string | null;
}

export interface TypingSession {
  id: number;
  session_date: string;
  snippet_id: string;
  snippet_category: 'commands' | 'concepts' | 'config' | 'code' | 'quotes';
  wpm: number;
  raw_wpm: number;
  accuracy: number;
  errors: number;
  duration_seconds: number;
  chars_typed: number;
  is_personal_best: number;
  created_at: string;
}

export interface TypingSessionInput {
  snippet_id: string;
  snippet_category: string;
  wpm: number;
  raw_wpm: number;
  accuracy: number;
  errors: number;
  duration_seconds: number;
  chars_typed: number;
}

export interface TypingPersonalBest {
  snippet_category: string;
  best_wpm: number;
  best_accuracy: number;
}

export interface TypingDailyStats {
  log_date: string;
  sessions_count: number;
  best_wpm: number;
  avg_wpm: number;
  avg_accuracy: number;
  total_chars: number;
}

export interface TypingOverallStats {
  total_sessions: number;
  all_time_best_wpm: number;
  avg_wpm: number;
  avg_accuracy: number;
  total_chars: number;
}

export interface SaveTypingSessionResult {
  xpGained: number;
  isPersonalBest: boolean;
  milestonesUnlocked: Milestone[];
}

export interface DailyScheduleItem {
  id: number;
  schedule_date: string;
  task_id: string;
  is_completed: number;
  task: Task;
}

export interface RoadmapTaskSeed {
  title: string;
  minutes: number;
  type: TaskType;
  xp: number;
  description?: string;
}

export interface RoadmapTopicSeed {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  tasks: RoadmapTaskSeed[];
}

export interface RoadmapStageSeed {
  id: string;
  title: string;
  level: Exclude<LevelId, 'elite'>;
  description: string;
  estimatedWeeks: number;
  xpPool: number;
  unlockText: string;
  resources?: Array<{ label: string; url: string }>;
  topics: RoadmapTopicSeed[];
}

export interface CompleteTaskResult {
  xpGained: number;
  newTotalXP: number;
  streakUpdated: boolean;
  milestonesUnlocked: Milestone[];
  stageUnlocked?: Stage;
  allComplete?: boolean;
}

export interface ElectronAPI {
  getProfile: () => Promise<UserProfile>;
  updateProfile: (data: Partial<Pick<UserProfile, 'name' | 'theme'>>) => Promise<UserProfile>;
  getStages: () => Promise<Stage[]>;
  updateStage: (id: string, data: Partial<Stage>) => Promise<Stage>;
  getTopics: (stageId?: string) => Promise<Topic[]>;
  getTasks: (topicId?: string) => Promise<Task[]>;
  completeTask: (taskId: string) => Promise<CompleteTaskResult>;
  uncompleteTask: (taskId: string) => Promise<{ success: boolean }>;
  getDailySchedule: (date: string) => Promise<DailyScheduleItem[]>;
  generateDailySchedule: (date: string) => Promise<DailyScheduleItem[]>;
  getDailyLogs: (days: number) => Promise<DailyLog[]>;
  upsertDailyLog: (date: string, data: Partial<DailyLog>) => Promise<DailyLog>;
  addStudyMinutes: (date: string, minutes: number) => Promise<DailyLog>;
  getMilestones: () => Promise<Milestone[]>;
  checkMilestones: () => Promise<Milestone[]>;
  saveTopicNotes: (topicId: string, notes: string) => Promise<Topic>;
  setLastDigestDate: (date: string) => Promise<UserProfile>;
  openExternal: (url: string) => Promise<void>;
  saveTypingSession: (data: TypingSessionInput) => Promise<SaveTypingSessionResult>;
  getTypingSessions: (limit?: number) => Promise<TypingSession[]>;
  getTypingPersonalBests: () => Promise<TypingPersonalBest[]>;
  getTypingDailyStats: (days?: number) => Promise<TypingDailyStats[]>;
  getTypingOverallStats: () => Promise<TypingOverallStats>;
  exportData: () => Promise<unknown>;
  resetProgress: () => Promise<{ success: boolean }>;
  journal: {
    upsert: (date: string, data: Partial<JournalEntry>) => Promise<JournalEntry & { streak?: JournalStreak & { usedFreeze?: boolean } }>;
    getOne: (date: string) => Promise<JournalEntry | null>;
    getAll: (limit?: number, offset?: number) => Promise<JournalEntry[]>;
    getStarred: () => Promise<JournalEntry[]>;
    search: (query: string) => Promise<JournalEntry[]>;
    getByTag: (tag: string) => Promise<JournalEntry[]>;
    getStats: () => Promise<JournalStats>;
    getStreak: () => Promise<JournalStreak>;
    toggleStar: (id: number) => Promise<JournalEntry>;
    delete: (id: number) => Promise<{ success: boolean }>;
    exportMarkdown: () => Promise<{ saved: boolean }>;
    getSettings: () => Promise<JournalSettings>;
    setPin: (pinHash: string) => Promise<{ success: boolean }>;
    verifyPin: (pinHash: string) => Promise<{ valid: boolean }>;
    setRequirePin: (requirePin: boolean) => Promise<JournalSettings>;
  };
  notify: (title: string, body: string) => Promise<void>;
  windowControl: (action: 'minimize' | 'maximize' | 'close') => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
