import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { URL } from 'node:url';
import { createAuthHandlers } from './auth.js';
import { openDatabase } from './database/database.js';

function request(handler, body) {
  const result = {};
  const response = {
    status(status) {
      result.status = status;
      return this;
    },
    json(payload) {
      result.body = payload;
      return result;
    },
  };
  return handler({ body }, response);
}

function withNewDatabase(run) {
  const directory = mkdtempSync(join(tmpdir(), 'fitflow-auth-'));
  const path = join(directory, 'accounts.sqlite');
  try {
    const db = new DatabaseSync(path);
    try {
      db.exec(readFileSync(new URL('./data/001-catalog.sql', import.meta.url), 'utf8'));
    } finally {
      db.close();
    }
    run(path);
  } finally {
    rmSync(path, { force: true });
    rmdirSync(directory);
  }
}

test('registration returns the normalized profile', () => {
  withNewDatabase((path) => {
    const db = openDatabase(path);
    try {
      const { register } = createAuthHandlers(db);
      assert.deepEqual(
        request(register, {
          name: ' Demo User ',
          email: ' DEMO@example.test ',
          password: ' example ',
        }),
        { status: 201, body: { name: 'Demo User', email: 'demo@example.test' } },
      );
      assert.equal(
        request(register, {
          name: 'Other User',
          email: ' Demo@EXAMPLE.test',
          password: 'replacement',
        }).status,
        409,
      );
      assert.equal(
        request(register, { name: 'x', email: 'x@example.test', password: 'short' }).status,
        400,
      );
      assert.equal(request(register, null).status, 400);
    } finally {
      db.close();
    }
  });
});

test('login reads the account after SQLite is reopened and rejects invalid credentials', () => {
  withNewDatabase((path) => {
    const db = openDatabase(path);
    try {
      const { register, login } = createAuthHandlers(db);
      assert.equal(
        request(login, { email: 'demo@example.test', password: ' example ' }).status,
        401,
      );
      assert.equal(
        request(register, { name: 'Demo User', email: 'demo@example.test', password: ' example ' })
          .status,
        201,
      );
    } finally {
      db.close();
    }

    const reopened = openDatabase(path);
    try {
      const { login } = createAuthHandlers(reopened);
      assert.deepEqual(request(login, { email: ' DEMO@example.test ', password: ' example ' }), {
        status: 200,
        body: { name: 'Demo User', email: 'demo@example.test' },
      });
      const wrongPassword = request(login, { email: 'demo@example.test', password: 'example' });
      assert.equal(wrongPassword.status, 401);
      assert.deepEqual(
        request(login, { email: 'unknown@example.test', password: 'example' }),
        wrongPassword,
      );
      assert.equal(request(login, { email: 'invalid', password: 'example' }).status, 400);
    } finally {
      reopened.close();
    }
  });
});
