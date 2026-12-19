import express from 'express';
import cors from 'cors';
import { programs } from './data/programs.js';

const app = express();
const workouts = [];
let nextWorkoutId = 1;

// Не журналируем путь или query: в них могут оказаться персональные данные.
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method}`);
  next();
});
app.use(cors());
app.use(express.json());

app.use('/api/programs', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/programs', (req, res) => {
  const { level } = req.query;
  if (level !== undefined && level !== 'beginner' && level !== 'intermediate') {
    return res.status(400).json({ error: 'Уровень должен быть beginner или intermediate' });
  }
  return res.json(
    level === undefined ? programs : programs.filter((program) => program.level === level),
  );
});

app.get('/api/programs/:id', (req, res) => {
  const id = req.params.id;
  const program = /^[1-9]\d*$/.test(id)
    ? programs.find((item) => item.id === Number(id))
    : undefined;
  if (!program) return res.status(404).json({ error: 'Программа не найдена' });
  return res.json(program);
});

function normalizeUserKey(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

app.post('/api/workouts', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Тело запроса должно быть JSON-объектом' });
  }
  if (Object.keys(body).some((key) => !['programId', 'durationSeconds', 'userKey'].includes(key))) {
    return res.status(400).json({ error: 'Тело запроса содержит неизвестные поля' });
  }
  if (!Number.isSafeInteger(body.programId) || body.programId < 1) {
    return res.status(400).json({ error: 'programId должен быть положительным целым числом' });
  }
  const program = programs.find((item) => item.id === body.programId);
  if (!program) return res.status(400).json({ error: 'Программа не существует' });
  if (
    !Number.isInteger(body.durationSeconds) ||
    body.durationSeconds < 1 ||
    body.durationSeconds > 86400
  ) {
    return res
      .status(400)
      .json({ error: 'durationSeconds должен быть целым числом от 1 до 86400' });
  }
  const userKey = normalizeUserKey(body.userKey);
  if (!userKey || userKey.length > 254) {
    return res
      .status(400)
      .json({ error: 'userKey должен быть непустой строкой длиной до 254 символов' });
  }
  const workout = {
    id: nextWorkoutId++,
    programId: program.id,
    programTitle: program.title,
    durationSeconds: body.durationSeconds,
    calories: Math.round((body.durationSeconds / 60) * program.caloriesPerMinute),
    userKey,
    createdAt: new Date().toISOString(),
  };
  workouts.unshift(workout);
  return res.status(201).json(workout);
});

app.get('/api/workouts', (req, res) => {
  const { userKey } = req.query;
  if (userKey === undefined) return res.json(workouts);
  const normalized = normalizeUserKey(userKey);
  if (!normalized || normalized.length > 254) {
    return res
      .status(400)
      .json({ error: 'userKey должен быть непустой строкой длиной до 254 символов' });
  }
  return res.json(workouts.filter((workout) => workout.userKey === normalized));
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
