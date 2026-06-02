-- User profile and global state
CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  name TEXT DEFAULT 'Hacker',
  total_xp INTEGER DEFAULT 0,
  current_level TEXT DEFAULT 'beginner',
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_active_date TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  theme TEXT DEFAULT 'dark',
  last_digest_date TEXT DEFAULT ''
);

-- All roadmap stages
CREATE TABLE IF NOT EXISTS stages (
  id TEXT PRIMARY KEY,        -- e.g. 'stage_1'
  title TEXT NOT NULL,
  level TEXT NOT NULL,        -- beginner | intermediate | advanced | master
  description TEXT,
  estimated_weeks INTEGER,
  order_index INTEGER,
  is_unlocked INTEGER DEFAULT 0,
  is_completed INTEGER DEFAULT 0,
  unlocked_at TEXT,
  completed_at TEXT
);

-- Topics within each stage
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  xp_reward INTEGER DEFAULT 50,
  order_index INTEGER,
  is_completed INTEGER DEFAULT 0,
  completed_at TEXT,
  notes TEXT DEFAULT '',
  FOREIGN KEY (stage_id) REFERENCES stages(id)
);

-- Individual tasks within each topic
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  stage_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  task_type TEXT DEFAULT 'read',   -- read | lab | quiz | project | research
  difficulty INTEGER DEFAULT 1,    -- 1-5
  xp_reward INTEGER DEFAULT 10,
  estimated_minutes INTEGER DEFAULT 30,
  resource_url TEXT,
  is_completed INTEGER DEFAULT 0,
  completed_at TEXT,
  is_daily_goal INTEGER DEFAULT 0,
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

-- Daily activity log (for contribution grid)
CREATE TABLE IF NOT EXISTS daily_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  log_date TEXT NOT NULL,          -- YYYY-MM-DD
  tasks_completed INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  minutes_studied INTEGER DEFAULT 0,
  notes TEXT
);

-- Milestones / achievements
CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,                       -- emoji or icon name
  condition_type TEXT,             -- xp_threshold | stage_complete | streak | tasks_count
  condition_value INTEGER,
  is_hidden INTEGER DEFAULT 0,
  is_unlocked INTEGER DEFAULT 0,
  unlocked_at TEXT
);

CREATE TABLE IF NOT EXISTS typing_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_date TEXT NOT NULL,
  snippet_id TEXT NOT NULL,
  snippet_category TEXT NOT NULL,
  wpm INTEGER NOT NULL,
  raw_wpm INTEGER NOT NULL,
  accuracy REAL NOT NULL,
  errors INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL,
  chars_typed INTEGER NOT NULL,
  is_personal_best INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS typing_daily_stats (
  log_date TEXT PRIMARY KEY,
  sessions_count INTEGER DEFAULT 0,
  best_wpm INTEGER DEFAULT 0,
  avg_wpm REAL DEFAULT 0,
  avg_accuracy REAL DEFAULT 0,
  total_chars INTEGER DEFAULT 0
);

-- Daily task schedule (which tasks are scheduled for today)
CREATE TABLE IF NOT EXISTS daily_schedule (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  schedule_date TEXT NOT NULL,
  task_id TEXT NOT NULL,
  is_completed INTEGER DEFAULT 0,
  FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entry_date TEXT NOT NULL UNIQUE,
  title TEXT DEFAULT '',
  mood INTEGER DEFAULT 3,
  energy INTEGER DEFAULT 3,
  what_i_learned TEXT DEFAULT '',
  what_was_hard TEXT DEFAULT '',
  what_i_will_do_tomorrow TEXT DEFAULT '',
  free_write TEXT DEFAULT '',
  tags TEXT DEFAULT '',
  word_count INTEGER DEFAULT 0,
  is_starred INTEGER DEFAULT 0,
  is_locked INTEGER DEFAULT 0,
  lock_hint TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS journal_streaks (
  id INTEGER PRIMARY KEY DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_entry_date TEXT DEFAULT '',
  streak_freezes INTEGER DEFAULT 2,
  last_freeze_reset TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT DEFAULT ''
);
