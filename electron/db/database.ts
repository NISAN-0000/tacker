import { app } from 'electron';
import Database from 'better-sqlite3';
import { join } from 'node:path';
import schemaSql from './schema.sql?raw';
import { countProfiles, generateDailySchedule, seedDatabase } from './queries';

let db: Database.Database | null = null;

export function initDatabase() {
  if (db) return db;
  const dbPath = join(app.getPath('userData'), 'cloud-security-roadmap.sqlite');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(schemaSql);
  migrateDatabase(db);

  const firstLaunch = countProfiles(db) === 0;
  seedDatabase(db);
  if (firstLaunch) {
    generateDailySchedule(db, new Date().toISOString().slice(0, 10));
  }
  return db;
}

function migrateDatabase(database: Database.Database) {
  const milestoneColumns = database.prepare("PRAGMA table_info('milestones')").all() as Array<{ name: string }>;
  if (!milestoneColumns.some((column) => column.name === 'is_hidden')) {
    database.prepare('ALTER TABLE milestones ADD COLUMN is_hidden INTEGER DEFAULT 0').run();
  }

  const topicColumns = database.prepare("PRAGMA table_info('topics')").all() as Array<{ name: string }>;
  if (!topicColumns.some((column) => column.name === 'notes')) {
    database.prepare("ALTER TABLE topics ADD COLUMN notes TEXT DEFAULT ''").run();
  }

  const profileColumns = database.prepare("PRAGMA table_info('user_profile')").all() as Array<{ name: string }>;
  if (!profileColumns.some((column) => column.name === 'last_digest_date')) {
    database.prepare("ALTER TABLE user_profile ADD COLUMN last_digest_date TEXT DEFAULT ''").run();
  }

  const dailyLogColumns = database.prepare("PRAGMA table_info('daily_log')").all() as Array<{ name: string }>;
  if (!dailyLogColumns.some((column) => column.name === 'minutes_studied')) {
    database.prepare('ALTER TABLE daily_log ADD COLUMN minutes_studied INTEGER DEFAULT 0').run();
  }

  database.exec(`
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
  `);

  const journalColumns = database.prepare("PRAGMA table_info('journal_entries')").all() as Array<{ name: string }>;
  if (!journalColumns.some((column) => column.name === 'is_locked')) {
    database.prepare('ALTER TABLE journal_entries ADD COLUMN is_locked INTEGER DEFAULT 0').run();
  }
  if (!journalColumns.some((column) => column.name === 'lock_hint')) {
    database.prepare("ALTER TABLE journal_entries ADD COLUMN lock_hint TEXT DEFAULT ''").run();
  }

  const streakColumns = database.prepare("PRAGMA table_info('journal_streaks')").all() as Array<{ name: string }>;
  if (!streakColumns.some((column) => column.name === 'streak_freezes')) {
    database.prepare('ALTER TABLE journal_streaks ADD COLUMN streak_freezes INTEGER DEFAULT 2').run();
  }
  if (!streakColumns.some((column) => column.name === 'last_freeze_reset')) {
    database.prepare("ALTER TABLE journal_streaks ADD COLUMN last_freeze_reset TEXT DEFAULT ''").run();
  }
  database.prepare('INSERT OR IGNORE INTO journal_streaks (id, streak_freezes, last_freeze_reset) VALUES (1, 2, ?)').run(new Date().toISOString().slice(0, 7));
}

export function getDatabase() {
  if (!db) return initDatabase();
  return db;
}
