CREATE TABLE user_exercise_settings (
  user_id INTEGER NOT NULL REFERENCES users (id),
  program_id INTEGER NOT NULL,
  exercise_id INTEGER NOT NULL,
  repetitions INTEGER NOT NULL CHECK (repetitions BETWEEN 1 AND 999),
  PRIMARY KEY (user_id, program_id, exercise_id),
  FOREIGN KEY (program_id, exercise_id) REFERENCES program_exercises (program_id, exercise_id)
);

PRAGMA user_version = 4;
