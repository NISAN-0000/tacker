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
}

export function getDatabase() {
  if (!db) return initDatabase();
  return db;
}
