import { readAccountEmail } from './auth.js';

export function createFavoriteHandlers(db) {
  const account = db.prepare('SELECT id FROM users WHERE email = ?');
  const program = db.prepare('SELECT id FROM programs WHERE id = ?');
  const list = db.prepare('SELECT program_id FROM favorites WHERE user_id = ? ORDER BY program_id');
  const add = db.prepare(
    'INSERT INTO favorites (user_id, program_id) VALUES (?, ?) ON CONFLICT DO NOTHING',
  );
  const remove = db.prepare('DELETE FROM favorites WHERE user_id = ? AND program_id = ?');

  function write(statement) {
    return (req, res) => {
      const email = readAccountEmail(req.body?.userKey);
      const rawId = req.params.programId;
      const programId = Number(rawId);
      if (!email || !/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(programId)) {
        return res.status(400).json({ error: 'Некорректный userKey или идентификатор программы' });
      }

      const user = account.get(email);
      if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
      if (!program.get(programId)) return res.status(404).json({ error: 'Программа не найдена' });

      statement.run(user.id, programId);
      return res.status(204).end();
    };
  }

  return {
    list(req, res) {
      const email = readAccountEmail(req.query.userKey);
      if (!email) return res.status(400).json({ error: 'Некорректный userKey' });

      const user = account.get(email);
      if (!user) return res.status(404).json({ error: 'Пользователь не найден' });

      return res.status(200).json({ programIds: list.all(user.id).map((row) => row.program_id) });
    },
    add: write(add),
    remove: write(remove),
  };
}
