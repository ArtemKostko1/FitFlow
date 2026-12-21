import { normalizeUserKey } from './database/workouts.js';

const dayMs = 24 * 60 * 60 * 1000;
const offsetMs = 3 * 60 * 60 * 1000;

export function createWeeklyStatsHandler(db, now = () => new Date()) {
  const dailyTotals = db.prepare(`
    SELECT date(created_at, '+3 hours') AS date,
           COUNT(*) AS workoutCount, SUM(duration_seconds) AS durationSeconds,
           SUM(calories) AS calories
    FROM workouts
    WHERE user_key = ? AND created_at >= ? AND created_at < ?
    GROUP BY date
  `);

  return (req, res) => {
    const userKey = normalizeUserKey(req.query.userKey);
    if (!userKey || userKey.length > 254) {
      return res
        .status(400)
        .json({ error: 'userKey должен быть непустой строкой длиной до 254 символов' });
    }

    const monday = new Date(now().getTime() + offsetMs);
    monday.setUTCHours(0, 0, 0, 0);
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
    const start = monday.getTime() - offsetMs;
    const rows = dailyTotals.all(
      userKey,
      new Date(start).toISOString(),
      new Date(start + 7 * dayMs).toISOString(),
    );
    const totals = { workoutCount: 0, durationSeconds: 0, calories: 0 };
    const caloriesByDate = new Map();
    for (const row of rows) {
      totals.workoutCount += row.workoutCount;
      totals.durationSeconds += row.durationSeconds;
      totals.calories += row.calories;
      caloriesByDate.set(row.date, row.calories);
    }
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday.getTime() + index * dayMs).toISOString().slice(0, 10);
      return { date, calories: caloriesByDate.get(date) ?? 0 };
    });

    return res.status(200).json({ ...totals, days });
  };
}
