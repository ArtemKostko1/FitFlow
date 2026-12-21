import { readAccountEmail } from './auth.js';

function readProgramId(value) {
  const id = Number(value);
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(id) ? id : null;
}

function readChanges(body) {
  if (
    !body ||
    Object.keys(body).some((key) => key !== 'userKey' && key !== 'exercises') ||
    !Array.isArray(body.exercises) ||
    body.exercises.length === 0
  ) {
    return null;
  }

  const ids = new Set();
  for (const item of body.exercises) {
    if (
      !item ||
      Object.keys(item).some((key) => key !== 'exerciseId' && key !== 'repetitions') ||
      !Number.isSafeInteger(item.exerciseId) ||
      item.exerciseId < 1 ||
      ids.has(item.exerciseId) ||
      !Number.isInteger(item.repetitions) ||
      item.repetitions < 1 ||
      item.repetitions > 999
    ) {
      return null;
    }
    ids.add(item.exerciseId);
  }
  return body.exercises;
}

export function createRepetitionHandlers(db) {
  const account = db.prepare('SELECT id FROM users WHERE email = ?');
  const program = db.prepare('SELECT id FROM programs WHERE id = ?');
  const list = db.prepare(`
    SELECT e.exercise_id AS exerciseId, COALESCE(s.repetitions, e.repetitions) AS repetitions
    FROM program_exercises AS e
    LEFT JOIN user_exercise_settings AS s
      ON s.user_id = ? AND s.program_id = e.program_id AND s.exercise_id = e.exercise_id
    WHERE e.program_id = ?
    ORDER BY e.position
  `);
  const upsert = db.prepare(`
    INSERT INTO user_exercise_settings (user_id, program_id, exercise_id, repetitions)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (user_id, program_id, exercise_id)
    DO UPDATE SET repetitions = excluded.repetitions
  `);

  return {
    read(req, res) {
      const email = readAccountEmail(req.query.userKey);
      const programId = readProgramId(req.params.id);
      if (!email || !programId)
        return res.status(400).json({ error: 'Некорректный userKey или идентификатор программы' });

      const user = account.get(email);
      if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
      if (!program.get(programId)) return res.status(404).json({ error: 'Программа не найдена' });

      const exercises = list.all(user.id, programId).map((row) => ({ ...row }));
      return res.status(200).json({ exercises });
    },
    write(req, res) {
      const email = readAccountEmail(req.body?.userKey);
      const programId = readProgramId(req.params.id);
      const changes = readChanges(req.body);
      if (!email || !programId || !changes)
        return res.status(400).json({ error: 'Некорректные данные настроек повторений' });

      db.exec('BEGIN IMMEDIATE');
      try {
        const user = account.get(email);
        const exists = user && program.get(programId);
        const exerciseIds =
          exists && new Set(list.all(user.id, programId).map((row) => row.exerciseId));
        if (
          !user ||
          !exerciseIds ||
          changes.some(({ exerciseId }) => !exerciseIds.has(exerciseId))
        ) {
          db.exec('ROLLBACK');
          if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
          if (!exists) return res.status(404).json({ error: 'Программа не найдена' });
          return res.status(400).json({ error: 'Упражнение не входит в программу' });
        }
        for (const { exerciseId, repetitions } of changes) {
          upsert.run(user.id, programId, exerciseId, repetitions);
        }
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      return res.status(204).end();
    },
  };
}
