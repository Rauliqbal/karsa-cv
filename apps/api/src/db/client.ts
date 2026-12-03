import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import * as schema from './schema'

const databasePath = resolve(process.env.DATABASE_PATH ?? resolve(import.meta.dir, '../data/karsacv.db'))

mkdirSync(dirname(databasePath), { recursive: true })

export const sqlite = new Database(databasePath)
sqlite.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')

export const db = drizzle(sqlite, { schema })

/**
 * Keep a fresh checkout runnable without a manual migration step.
 * `bun run db:push` remains the source of truth for real schema changes.
 */
export function ensureSchema() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      clerk_user_id TEXT PRIMARY KEY,
      email TEXT,
      username TEXT,
      full_name TEXT,
      avatar_url TEXT,
      role TEXT NOT NULL DEFAULT 'guest',
      created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
      updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
    );

    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      full_name TEXT NOT NULL DEFAULT '',
      headline TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      website TEXT NOT NULL DEFAULT '',
      linkedin TEXT NOT NULL DEFAULT '',
      github TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      start_date TEXT NOT NULL DEFAULT '',
      end_date TEXT NOT NULL DEFAULT '',
      current INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS educations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      school TEXT NOT NULL DEFAULT '',
      degree TEXT NOT NULL DEFAULT '',
      field TEXT NOT NULL DEFAULT '',
      start_date TEXT NOT NULL DEFAULT '',
      end_date TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      name TEXT NOT NULL DEFAULT '',
      level TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      link TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS resumes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      title TEXT NOT NULL DEFAULT 'My CV',
      template_id TEXT NOT NULL DEFAULT 'sky-ats',
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
      updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
    );

    CREATE TABLE IF NOT EXISTS custom_templates (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(clerk_user_id) ON DELETE CASCADE,
      name TEXT NOT NULL DEFAULT 'Untitled template',
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'design',
      base_layout TEXT NOT NULL DEFAULT 'classic',
      accent TEXT NOT NULL DEFAULT '#173D32',
      soft TEXT NOT NULL DEFAULT '#E7EFEA',
      canvas TEXT NOT NULL DEFAULT '[]',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
      updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
    );
  `)

  // Additive migrations for databases created before roles existed.
  const userColumns = sqlite.query('PRAGMA table_info(users)').all() as Array<{ name: string }>
  if (!userColumns.some(column => column.name === 'role')) {
    sqlite.exec(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'guest'`)
  }
}
