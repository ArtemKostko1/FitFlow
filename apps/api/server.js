import express from 'express';
import cors from 'cors';
import { createAuthHandlers } from './auth.js';
import { openDatabase } from './database/database.js';
import { createProgramCatalog } from './database/programs.js';
import { createWorkoutHistory, normalizeUserKey } from './database/workouts.js';
import { createFavoriteHandlers } from './favorites.js';
import { createRepetitionHandlers } from './repetitions.js';
import { createWeeklyStatsHandler } from './weekly-stats.js';

const app = express();
const db = openDatabase();
const catalog = createProgramCatalog(db);
const auth = createAuthHandlers(db);
const favorites = createFavoriteHandlers(db);
const repetitions = createRepetitionHandlers(db);
const workouts = createWorkoutHistory(db);

// Не журналируем путь или query: в них могут оказаться персональные данные.
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method}`);
  next();
});
app.use(cors());
app.use(express.json());

app.use(['/api/programs', '/api/auth', '/api/favorites', '/api/stats'], (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.post('/api/auth/register', auth.register);
app.post('/api/auth/login', auth.login);
app.get('/api/favorites', favorites.list);
app.put('/api/favorites/:programId', favorites.add);
app.delete('/api/favorites/:programId', favorites.remove);
app.get('/api/stats/weekly', createWeeklyStatsHandler(db));

app.get('/api/programs', (req, res) => {
  const { level } = req.query;
  if (level !== undefined && level !== 'beginner' && level !== 'intermediate') {
    return res.status(400).json({ error: 'Уровень должен быть beginner или intermediate' });
  }
  return res.json(catalog.list(level));
});

app.get('/api/programs/:id/settings', repetitions.read);
app.patch('/api/programs/:id/settings', repetitions.write);

app.get('/api/programs/:id', (req, res) => {
  const id = req.params.id;
  const program =
    /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) ? catalog.get(Number(id)) : undefined;
  if (!program) return res.status(404).json({ error: 'Программа не найдена' });
  return res.json(program);
});

function hasExerciseFields(item) {
  return (
    item &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    Object.keys(item).every((key) =>
      ['exerciseId', 'repetitions', 'status', 'durationSeconds', 'restSeconds'].includes(key),
    )
  );
}

function snapshotRequest({ programId, status, exercises }, userKey) {
  if (
    !Number.isSafeInteger(programId) ||
    !Array.isArray(exercises) ||
    !exercises.every(
      (item) =>
        hasExerciseFields(item) && (item.restSeconds === null || Number.isFinite(item.restSeconds)),
    )
  )
    return;

  return JSON.stringify({
    programId,
    userKey,
    status,
    exercises: exercises.map(
      ({ exerciseId, repetitions, status, durationSeconds, restSeconds }) => ({
        exerciseId,
        repetitions,
        status,
        durationSeconds,
        restSeconds,
      }),
    ),
  });
}

app.post('/api/workouts', (req, res) => {
  const body = req.body;
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some(
      (key) => !['programId', 'userKey', 'attemptId', 'status', 'exercises'].includes(key),
    )
  ) {
    return res.status(400).json({ error: 'Некорректное тело запроса' });
  }
  const userKey = normalizeUserKey(body.userKey);
  const validAttemptId =
    typeof body.attemptId === 'string' && /^[a-zA-Z0-9-]{16,100}$/.test(body.attemptId);
  const requestSnapshot = snapshotRequest(body, userKey);
  if (validAttemptId && requestSnapshot !== undefined) {
    const saved = workouts.replay(body.attemptId, requestSnapshot);
    if (saved) return res.status(200).json(saved);
  }

  const program = Number.isSafeInteger(body.programId) ? catalog.get(body.programId) : undefined;
  if (!program) return res.status(400).json({ error: 'Программа не существует' });
  if (!userKey || userKey.length > 254)
    return res.status(400).json({ error: 'Некорректный userKey' });
  if (!validAttemptId) return res.status(400).json({ error: 'Некорректный attemptId' });
  if (
    !['completed', 'interrupted'].includes(body.status) ||
    !Array.isArray(body.exercises) ||
    body.exercises.length !== program.exercises.length
  )
    return res.status(400).json({ error: 'Некорректный состав тренировки' });
  let phase = 'completed';
  let total = 0;
  let exerciseSeconds = 0;
  const exercises = [];
  for (let i = 0; i < body.exercises.length; i++) {
    const item = body.exercises[i];
    const source = program.exercises[i];
    if (
      !hasExerciseFields(item) ||
      item.exerciseId !== source.id ||
      !Number.isInteger(item.repetitions) ||
      item.repetitions < 1 ||
      item.repetitions > 999 ||
      !['completed', 'incomplete', 'not_started'].includes(item.status) ||
      !Number.isInteger(item.durationSeconds) ||
      item.durationSeconds < 0 ||
      (item.restSeconds !== null && (!Number.isInteger(item.restSeconds) || item.restSeconds < 0))
    )
      return res.status(400).json({ error: 'Некорректный результат упражнения' });
    if (
      (phase !== 'completed' && item.status !== 'not_started') ||
      (item.status === 'not_started' &&
        (item.durationSeconds !== 0 || item.restSeconds !== null)) ||
      (item.status !== 'completed' && item.restSeconds !== null) ||
      (item.status === 'completed' &&
        (i === body.exercises.length - 1 ? item.restSeconds !== null : item.restSeconds === null))
    )
      return res.status(400).json({ error: 'Некорректный порядок упражнений или отдыха' });
    if (item.status !== 'completed') phase = item.status;
    total += item.durationSeconds + (item.restSeconds ?? 0);
    exerciseSeconds += item.durationSeconds;
    exercises.push({
      exerciseId: source.id,
      title: source.title,
      repetitions: item.repetitions,
      status: item.status,
      durationSeconds: item.durationSeconds,
      restSeconds: item.restSeconds,
    });
  }
  if (
    total < 1 ||
    total > 86400 ||
    body.exercises[0].status === 'not_started' ||
    (body.status === 'completed') !== (phase === 'completed')
  )
    return res.status(400).json({ error: 'Некорректная длительность или статус тренировки' });
  const workout = {
    attemptId: body.attemptId,
    programId: program.id,
    programTitle: program.title,
    durationSeconds: total,
    exerciseSeconds,
    status: body.status,
    exercises,
    calories: Math.round((exerciseSeconds / 60) * program.caloriesPerMinute),
    userKey,
    createdAt: new Date().toISOString(),
  };
  const result = workouts.save(workout, requestSnapshot);
  if (result.status === 409)
    return res.status(409).json({ error: 'attemptId уже использован для другой тренировки' });
  return res.status(result.status).json(result.workout);
});

app.get('/api/workouts', (req, res) => {
  const { userKey } = req.query;
  if (userKey === undefined) return res.json(workouts.list());
  const normalized = normalizeUserKey(userKey);
  if (!normalized || normalized.length > 254) {
    return res
      .status(400)
      .json({ error: 'userKey должен быть непустой строкой длиной до 254 символов' });
  }
  return res.json(workouts.list(normalized));
});

app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));
// Express распознаёт обработчик ошибок по четырём аргументам.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ error: 'Некорректный JSON' });
  if (err.type === 'entity.too.large')
    return res.status(413).json({ error: 'Тело запроса слишком велико' });
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

const port = 3000;
app.listen(port, () => console.log(`API запущен на порту ${port}`));
