import { linkSync, lstatSync, mkdtempSync, readFileSync, rmdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { env } from 'node:process';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, URL } from 'node:url';

const catalogMigration = readFileSync(new URL('../data/001-catalog.sql', import.meta.url), 'utf8');
const workoutMigration = readFileSync(
  new URL('../data/002-workout-history.sql', import.meta.url),
  'utf8',
);
const favoritesMigration = readFileSync(
  new URL('../data/003-favorites.sql', import.meta.url),
  'utf8',
);
const repetitionsMigration = readFileSync(
  new URL('../data/004-repetitions.sql', import.meta.url),
  'utf8',
);
const migrations = [workoutMigration, favoritesMigration, repetitionsMigration];
const defaultPath = fileURLToPath(new URL('../data/fitflow.sqlite', import.meta.url));

function readSchema(db) {
  return db
    .prepare(
      "SELECT name, type, tbl_name, sql FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*' ORDER BY name",
    )
    .all();
}

function initialize(path) {
  const directory = mkdtempSync(join(dirname(path), '.fitflow-init-'));
  const temporaryPath = join(directory, 'database.sqlite');
  try {
    const temporaryDb = new DatabaseSync(temporaryPath);
    try {
      temporaryDb.exec(catalogMigration);
      temporaryDb.exec(`BEGIN; ${migrations.join('\n')} COMMIT;`);
    } finally {
      temporaryDb.close();
    }

    try {
      // Publish without replacing an existing database if another process won the race.
      linkSync(temporaryPath, path);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  } finally {
    rmSync(temporaryPath, { force: true });
    rmdirSync(directory);
  }
}

export function openDatabase(path = env.FITFLOW_DB_PATH || defaultPath) {
  const databasePath = resolve(path);
  try {
    lstatSync(databasePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    initialize(databasePath);
  }

  const db = new DatabaseSync(databasePath, { enableForeignKeyConstraints: true });
  const expected = new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA busy_timeout = 5000');
    expected.exec(catalogMigration);
    db.exec('BEGIN IMMEDIATE');
    try {
      const { user_version: version } = db.prepare('PRAGMA user_version').get();
      if (version < 1 || version > migrations.length + 1) {
        throw new Error('Неверная версия или схема базы данных');
      }
      for (const [index, migration] of migrations.entries()) {
        if (index + 1 >= version) {
          assertSchema(db, expected);
          db.exec(migration);
        }
        expected.exec(migration);
      }
      assertSchema(db, expected);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    return db;
  } catch (error) {
    db.close();
    throw new Error(`Не удалось открыть базу FitFlow: ${databasePath}`, { cause: error });
  } finally {
    expected.close();
  }
}

function assertSchema(db, expected) {
  if (JSON.stringify(readSchema(db)) !== JSON.stringify(readSchema(expected))) {
    throw new Error('Неверная версия или схема базы данных');
  }
}
