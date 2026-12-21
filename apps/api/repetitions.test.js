import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { URL } from 'node:url';
import { createAuthHandlers } from './auth.js';
import { openDatabase } from './database/database.js';
import { createRepetitionHandlers } from './repetitions.js';

function request(handler, req) {
  const result = {};
  handler(req, {
    status(status) {
      result.status = status;
      return this;
    },
    json(body) {
      result.body = body;
    },
    end() {},
  });
  return result;
}

test('repetitions default to the catalog and persist per account and program after migration and reopen', () => {
  const directory = mkdtempSync(join(tmpdir(), 'fitflow-repetitions-'));
  const path = join(directory, 'repetitions.sqlite');
  let db = new DatabaseSync(path);
  const first = 'first@example.test';
  const second = 'second@example.test';
  const credentials = (email) => ({ email, password: 'example-password' });
  const defaults = [
    { exerciseId: 1, repetitions: 12 },
    { exerciseId: 2, repetitions: 10 },
    { exerciseId: 3, repetitions: 12 },
  ];

  try {
    for (const migration of ['001-catalog.sql', '002-workout-history.sql', '003-favorites.sql']) {
      db.exec(readFileSync(new URL('./data/' + migration, import.meta.url), 'utf8'));
    }
    const { register } = createAuthHandlers(db);
    for (const email of [first, second]) {
      assert.equal(
        request(register, { body: { name: 'Test User', ...credentials(email) } }).status,
        201,
      );
    }
    db.close();
    db = undefined;
    db = openDatabase(path);
    let handlers = createRepetitionHandlers(db);
    const read = (userKey, id = '1') =>
      request(handlers.read, { params: { id }, query: { userKey } });
    const write = (exercises, userKey = first, id = '1') =>
      request(handlers.write, { params: { id }, body: { userKey, exercises } });

    assert.deepEqual(read(first), { status: 200, body: { exercises: defaults } });
    const otherProgram = read(first, '2');
    assert.equal(otherProgram.status, 200);
    const update = [{ exerciseId: 1, repetitions: 25 }];
    assert.deepEqual(write(update, ' FIRST@EXAMPLE.TEST '), { status: 204 });
    const expected = [...update, ...defaults.slice(1)];
    assert.deepEqual(read(first).body.exercises, expected);
    assert.deepEqual(read(second).body.exercises, defaults);
    assert.deepEqual(read(first, '2'), otherProgram);

    assert.equal(
      write([
        { exerciseId: 1, repetitions: 30 },
        { exerciseId: 999, repetitions: 20 },
      ]).status,
      400,
    );
    assert.deepEqual(read(first).body.exercises, expected);
    assert.equal(
      write([
        { exerciseId: 1, repetitions: 30 },
        { exerciseId: 2, repetitions: 1000 },
      ]).status,
      400,
    );
    assert.equal(write([...update, ...update]).status, 400);
    assert.equal(write([]).status, 400);
    assert.deepEqual(read(first).body.exercises, expected);
    assert.equal(read(undefined).status, 400);
    assert.equal(write(update, first, '0').status, 400);
    assert.equal(write([], 'missing@example.test', '999').status, 400);
    assert.deepEqual(write(update, 'missing@example.test', '999'), {
      status: 404,
      body: { error: 'Пользователь не найден' },
    });
    assert.equal(write(update, first, '999').status, 404);
    assert.equal(read(first, '999').status, 404);

    const batch = [
      { exerciseId: 2, repetitions: 22 },
      { exerciseId: 3, repetitions: 33 },
    ];
    assert.deepEqual(write(batch), { status: 204 });
    assert.deepEqual(write(batch), { status: 204 });
    assert.deepEqual(read(first).body.exercises, [...update, ...batch]);

    db.close();
    db = undefined;
    db = openDatabase(path);
    assert.equal(request(createAuthHandlers(db).login, { body: credentials(first) }).status, 200);
    handlers = createRepetitionHandlers(db);
    assert.deepEqual(read(first).body.exercises, [...update, ...batch]);
  } finally {
    db?.close();
    rmSync(path, { force: true });
    rmdirSync(directory);
  }
});
