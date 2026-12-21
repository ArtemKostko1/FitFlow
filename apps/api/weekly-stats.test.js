import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { URL } from 'node:url';
import { openDatabase } from './database/database.js';
import { createWorkoutHistory } from './database/workouts.js';
import { createWeeklyStatsHandler } from './weekly-stats.js';

const now = () => new Date('2026-12-20T21:00:00.000Z');
const dates = [
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27',
];

function request(db, userKey) {
  const result = {};
  createWeeklyStatsHandler(db, now)(
    { query: { userKey } },
    {
      status(status) {
        result.status = status;
        return this;
      },
      json(body) {
        result.body = body;
      },
    },
  );
  return result;
}

function withDatabase(run) {
  const directory = mkdtempSync(join(tmpdir(), 'fitflow-weekly-stats-'));
  const path = join(directory, 'stats.sqlite');
  let db;
  try {
    db = new DatabaseSync(path);
    db.exec(readFileSync(new URL('./data/001-catalog.sql', import.meta.url), 'utf8'));
    db.close();
    db = undefined;
    db = openDatabase(path);
    run(db, () => {
      db.close();
      db = undefined;
      db = openDatabase(path);
      return db;
    });
  } finally {
    db?.close();
    rmSync(path, { force: true });
    rmdirSync(directory);
  }
}

test('weekly statistics return seven zero days for a valid key with no workouts', () => {
  withDatabase((db) => {
    assert.deepEqual(request(db, 'guest'), {
      status: 200,
      body: {
        workoutCount: 0,
        durationSeconds: 0,
        calories: 0,
        days: dates.map((date) => ({ date, calories: 0 })),
      },
    });
  });
});

test('weekly statistics reject invalid keys', () => {
  withDatabase((db) => {
    for (const key of [undefined, '  ', ['guest', 'guest'], 'x'.repeat(255)]) {
      assert.deepEqual(request(db, key), {
        status: 400,
        body: { error: 'userKey должен быть непустой строкой длиной до 254 символов' },
      });
    }
  });
});

test('weekly statistics group both outcomes within UTC+3 boundaries and survive reopening', () => {
  withDatabase((db, reopen) => {
    const history = createWorkoutHistory(db);
    const workouts = [
      ['2026-12-20T20:59:59.999Z', 'completed', 100, 11, 'guest'],
      ['2026-12-20T21:00:00.000Z', 'completed', 60, 6, 'guest'],
      ['2026-12-21T20:59:59.999Z', 'interrupted', 20, 2, 'guest'],
      ['2026-12-21T21:00:00.000Z', 'completed', 30, 3, 'guest'],
      ['2026-12-27T20:59:59.999Z', 'interrupted', 10, 1, 'guest'],
      ['2026-12-27T21:00:00.000Z', 'completed', 100, 11, 'guest'],
      ['2026-12-20T21:00:00.000Z', 'completed', 100, 11, 'other'],
    ];
    for (const [
      index,
      [createdAt, status, durationSeconds, calories, userKey],
    ] of workouts.entries()) {
      assert.equal(
        history.save(
          {
            attemptId: `weekly-attempt-${index}`,
            programId: 1,
            programTitle: 'Всё тело',
            createdAt,
            status,
            durationSeconds,
            exerciseSeconds: durationSeconds,
            calories,
            userKey,
            exercises: [],
          },
          '{}',
        ).status,
        201,
      );
    }

    const expected = {
      status: 200,
      body: {
        workoutCount: 4,
        durationSeconds: 120,
        calories: 12,
        days: dates.map((date, index) => ({ date, calories: [8, 3, 0, 0, 0, 0, 1][index] })),
      },
    };
    assert.deepEqual(request(db, ' GUEST '), expected);
    assert.deepEqual(request(reopen(), 'guest'), expected);
  });
});
