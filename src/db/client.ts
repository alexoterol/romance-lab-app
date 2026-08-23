/**
 * Database handle and migration runner.
 *
 * A single connection is opened lazily and shared. `getDatabase()` is safe to
 * call concurrently — the in-flight promise is cached so two callers during
 * startup can't race two connections or run migrations twice.
 */

import * as SQLite from 'expo-sqlite';

import { DATABASE_NAME, MIGRATIONS } from './schema';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= MIGRATIONS.length) return;

  for (let version = currentVersion; version < MIGRATIONS.length; version++) {
    const migration = MIGRATIONS[version];
    if (!migration) continue;
    await db.execAsync(migration);
  }

  // PRAGMA doesn't accept bound parameters; the value is a loop counter, not
  // user input, so interpolation is safe here.
  await db.execAsync(`PRAGMA user_version = ${MIGRATIONS.length}`);
}

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  // WAL keeps reads from blocking during a lesson write; foreign_keys is on
  // for future relations.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrate(db);
  return db;
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = open().catch((error) => {
      // Don't cache a failed connection — let the next caller retry.
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

/** Test/reset helper: drops the cached handle so the next call reopens. */
export async function closeDatabase(): Promise<void> {
  if (!databasePromise) return;
  const db = await databasePromise.catch(() => null);
  databasePromise = null;
  await db?.closeAsync();
}
