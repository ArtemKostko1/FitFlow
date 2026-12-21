CREATE TABLE workouts (
  id INTEGER PRIMARY KEY,
  user_key TEXT NOT NULL,
  program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
  attempt_id TEXT NOT NULL UNIQUE,
  request_snapshot TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'interrupted')),
  created_at TEXT NOT NULL,
  program_title TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds BETWEEN 1 AND 86400),
  exercise_seconds INTEGER NOT NULL CHECK (exercise_seconds BETWEEN 0 AND duration_seconds),
  calories INTEGER NOT NULL CHECK (calories >= 0)
);

CREATE TABLE workout_exercise_results (
  workout_id INTEGER NOT NULL REFERENCES workouts(id),
  position INTEGER NOT NULL CHECK (position >= 0),
  exercise_id INTEGER NOT NULL,
  exercise_title TEXT NOT NULL,
  repetitions INTEGER NOT NULL CHECK (repetitions BETWEEN 1 AND 999),
  status TEXT NOT NULL CHECK (status IN ('completed', 'incomplete', 'not_started')),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0),
  rest_seconds INTEGER CHECK (rest_seconds >= 0),
  PRIMARY KEY (workout_id, position),
  UNIQUE (workout_id, exercise_id)
);

CREATE INDEX workouts_user_history ON workouts (user_key, id DESC);

PRAGMA user_version = 2;
