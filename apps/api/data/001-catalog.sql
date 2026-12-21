PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
) STRICT;

CREATE TABLE programs (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate')),
  description TEXT NOT NULL,
  calories_per_minute INTEGER NOT NULL CHECK (calories_per_minute > 0)
) STRICT;

CREATE TABLE program_exercises (
  program_id INTEGER NOT NULL REFERENCES programs(id),
  exercise_id INTEGER NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 0),
  title TEXT NOT NULL,
  repetitions INTEGER NOT NULL CHECK (repetitions BETWEEN 1 AND 999),
  PRIMARY KEY (program_id, exercise_id),
  UNIQUE (program_id, position)
) STRICT;

INSERT INTO programs (id, title, level, description, calories_per_minute) VALUES
  (1, 'Всё тело', 'beginner', 'Тренировка всего тела.', 5),
  (2, 'Сильный корпус', 'intermediate', 'Тренировка мышц корпуса.', 6),
  (3, 'Утренняя разминка', 'beginner', 'Лёгкая утренняя разминка.', 3),
  (4, 'Кардиотренировка', 'intermediate', 'Тренировка выносливости.', 8),
  (5, 'Растяжка', 'beginner', 'Упражнения на гибкость.', 3),
  (6, 'Силовая тренировка', 'intermediate', 'Тренировка силы.', 7);

INSERT INTO program_exercises (program_id, exercise_id, position, title, repetitions) VALUES
  (1, 1, 0, 'Приседания', 12),
  (1, 2, 1, 'Отжимания', 10),
  (1, 3, 2, 'Планка с касанием плеч', 12),
  (2, 1, 0, 'Скручивания', 15),
  (2, 2, 1, 'Велосипед', 16),
  (2, 3, 2, 'Подъём ног', 12),
  (3, 1, 0, 'Повороты корпуса', 10),
  (3, 2, 1, 'Шаги на месте', 20),
  (3, 3, 2, 'Наклоны', 10),
  (4, 1, 0, 'Шаги на месте', 20),
  (4, 2, 1, 'Выпады', 12),
  (4, 3, 2, 'Прыжки на месте', 20),
  (5, 1, 0, 'Наклоны', 10),
  (5, 2, 1, 'Выпады с растяжкой', 10),
  (5, 3, 2, 'Повороты корпуса', 10),
  (6, 1, 0, 'Приседания', 15),
  (6, 2, 1, 'Отжимания', 12),
  (6, 3, 2, 'Выпады', 12);

PRAGMA user_version = 1;
COMMIT;
