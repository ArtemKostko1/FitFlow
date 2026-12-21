const history = `
  SELECT w.id, w.attempt_id AS attemptId, w.program_id AS programId,
         w.program_title AS programTitle, w.duration_seconds AS durationSeconds,
         w.exercise_seconds AS exerciseSeconds, w.status, w.calories,
         w.user_key AS userKey, w.created_at AS createdAt,
         r.exercise_id AS exerciseId, r.exercise_title AS exerciseTitle, r.repetitions,
         r.status AS exerciseStatus, r.duration_seconds AS exerciseDurationSeconds,
         r.rest_seconds AS restSeconds
  FROM workouts w
  JOIN workout_exercise_results r ON r.workout_id = w.id
`;
const historyOrder = 'ORDER BY w.id DESC, r.position';

export function normalizeUserKey(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function collectWorkouts(rows) {
  const workouts = [];
  for (const {
    exerciseId,
    exerciseTitle,
    repetitions,
    exerciseStatus,
    exerciseDurationSeconds,
    restSeconds,
    ...fields
  } of rows) {
    let workout = workouts.at(-1);
    if (workout?.id !== fields.id) {
      workout = { ...fields, exercises: [] };
      workouts.push(workout);
    }
    workout.exercises.push({
      exerciseId,
      title: exerciseTitle,
      repetitions,
      status: exerciseStatus,
      durationSeconds: exerciseDurationSeconds,
      restSeconds,
    });
  }
  return workouts;
}

export function createWorkoutHistory(db) {
  const all = db.prepare(`${history} ${historyOrder}`);
  const byUser = db.prepare(`${history} WHERE w.user_key = ? ${historyOrder}`);
  const byAttempt = db.prepare(`${history} WHERE w.attempt_id = ? ${historyOrder}`);
  const snapshot = db.prepare('SELECT request_snapshot FROM workouts WHERE attempt_id = ?');
  const insertWorkout = db.prepare(`
    INSERT INTO workouts (
      attempt_id, request_snapshot, user_key, program_id, program_title, status,
      created_at, duration_seconds, exercise_seconds, calories
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertExercise = db.prepare(`
    INSERT INTO workout_exercise_results (
      workout_id, position, exercise_id, exercise_title, repetitions, status,
      duration_seconds, rest_seconds
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  return {
    list(userKey) {
      return collectWorkouts(userKey === undefined ? all.all() : byUser.all(userKey));
    },

    replay(attemptId, requestSnapshot) {
      const existing = snapshot.get(attemptId);
      if (existing?.request_snapshot === requestSnapshot) {
        return collectWorkouts(byAttempt.all(attemptId))[0];
      }
    },

    save(workout, requestSnapshot) {
      // Reserve the writer lock before checking the attempt, including across processes.
      db.exec('BEGIN IMMEDIATE');
      try {
        const { attemptId } = workout;
        const existing = snapshot.get(attemptId);
        let result;
        if (existing) {
          result =
            existing.request_snapshot === requestSnapshot
              ? { status: 200, workout: collectWorkouts(byAttempt.all(attemptId))[0] }
              : { status: 409 };
        } else {
          const { lastInsertRowid: id } = insertWorkout.run(
            attemptId,
            requestSnapshot,
            workout.userKey,
            workout.programId,
            workout.programTitle,
            workout.status,
            workout.createdAt,
            workout.durationSeconds,
            workout.exerciseSeconds,
            workout.calories,
          );
          for (const [position, exercise] of workout.exercises.entries()) {
            insertExercise.run(
              id,
              position,
              exercise.exerciseId,
              exercise.title,
              exercise.repetitions,
              exercise.status,
              exercise.durationSeconds,
              exercise.restSeconds,
            );
          }
          result = { status: 201, workout: { ...workout, id } };
        }
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
