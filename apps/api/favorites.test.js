import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { URL } from 'node:url';
import { createAuthHandlers } from './auth.js';
import { openDatabase } from './database/database.js';
import { createFavoriteHandlers } from './favorites.js';

function request(handler, req) {
  const result = {};
  const res = {
    status(status) {
      result.status = status;
      return this;
    },
    json(body) {
      result.body = body;
    },
    end() {},
  };
  handler(req, res);
  return result;
}

test('favorites are empty for new accounts, isolated, sorted and persist after reopening v2', () => {
  const directory = mkdtempSync(join(tmpdir(), 'fitflow-favorites-'));
  const path = join(directory, 'favorites.sqlite');
  let db = new DatabaseSync(path);
  const first = 'first@example.test';
  const second = 'second@example.test';
  const credentials = (email) => ({ email, password: 'example-password' });
  const list = (handlers, userKey) => request(handlers.list, { query: { userKey } });
  const write = (handler, programId, userKey) =>
    request(handler, { params: { programId }, body: { userKey } });

  try {
    for (const migration of ['001-catalog.sql', '002-workout-history.sql']) {
      db.exec(readFileSync(new URL(`./data/${migration}`, import.meta.url), 'utf8'));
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
    let favorites = createFavoriteHandlers(db);
    assert.deepEqual(list(favorites, first), { status: 200, body: { programIds: [] } });
    assert.deepEqual(write(favorites.add, '2', ' FIRST@EXAMPLE.TEST '), { status: 204 });
    assert.deepEqual(write(favorites.add, '2', first), { status: 204 });
    assert.deepEqual(write(favorites.add, '1', first), { status: 204 });
    assert.deepEqual(list(favorites, second).body, { programIds: [] });
    assert.equal(list(favorites, undefined).status, 400);
    assert.equal(list(favorites, 'missing@example.test').status, 404);
    assert.equal(write(favorites.add, '0', 'missing@example.test').status, 400);
    assert.deepEqual(write(favorites.add, '999', 'missing@example.test'), {
      status: 404,
      body: { error: 'Пользователь не найден' },
    });
    assert.equal(write(favorites.remove, '999', first).status, 404);
    db.close();
    db = undefined;
    db = openDatabase(path);
    assert.equal(request(createAuthHandlers(db).login, { body: credentials(first) }).status, 200);
    favorites = createFavoriteHandlers(db);
    assert.deepEqual(list(favorites, first).body, { programIds: [1, 2] });
    assert.deepEqual(write(favorites.remove, '2', first), { status: 204 });
    assert.deepEqual(write(favorites.remove, '2', first), { status: 204 });
    assert.deepEqual(list(favorites, first).body, { programIds: [1] });
  } finally {
    db?.close();
    rmSync(path, { force: true });
    rmdirSync(directory);
  }
});
