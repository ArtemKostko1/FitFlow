# ЛР № 7 — проект схемы SQLite

Схема каталога, аккаунтов, истории, избранного и повторений реализована в [001-catalog.sql](../../apps/api/data/001-catalog.sql), [002-workout-history.sql](../../apps/api/data/002-workout-history.sql), [003-favorites.sql](../../apps/api/data/003-favorites.sql) и [004-repetitions.sql](../../apps/api/data/004-repetitions.sql). Согласованные требования описаны в [спецификации](../specs/lab-07.md). Сервер включает внешние ключи SQLite для каждого соединения. Дополнительные ограничения дополняют серверную валидацию.

## Таблицы и связи

### `users`

- `id INTEGER PRIMARY KEY`; `name TEXT NOT NULL`; `email TEXT NOT NULL UNIQUE` — нормализованный ключ; `password TEXT NOT NULL` — открытый текст по решению владельца, только учебное использование.
- Уникальность нормализованного email обеспечивает сервер совместно с UNIQUE. Правила регистрации и входа определены в [уточнениях спецификации](../specs/lab-07.md#уточнения-владельца-от-2026-12-21).

### `programs` и `program_exercises`

- `programs`: `id INTEGER PRIMARY KEY`, `title TEXT NOT NULL`, `level TEXT NOT NULL CHECK(level IN ('beginner','intermediate'))`, `description TEXT NOT NULL`, `calories_per_minute INTEGER NOT NULL CHECK(calories_per_minute > 0)`.
- `program_exercises`: `program_id INTEGER NOT NULL` → `programs(id)`, `exercise_id INTEGER NOT NULL`, `position INTEGER NOT NULL CHECK(position >= 0)`, `title TEXT NOT NULL`, `repetitions INTEGER NOT NULL CHECK(repetitions BETWEEN 1 AND 999)`; составной первичный ключ `(program_id, exercise_id)`, UNIQUE `(program_id, position)`.
- ID упражнения сейчас уникален только внутри программы: значения 1–3 повторяются в разных программах. Составной ключ сохраняет этот контракт и порядок.

### `favorites` и `user_exercise_settings`

- `favorites`: `user_id INTEGER NOT NULL` → `users(id)`, `program_id INTEGER NOT NULL` → `programs(id)`; первичный ключ `(user_id, program_id)`.
- `user_exercise_settings`: `user_id INTEGER NOT NULL` → `users(id)`, `program_id INTEGER NOT NULL`, `exercise_id INTEGER NOT NULL`, `repetitions INTEGER NOT NULL CHECK(repetitions BETWEEN 1 AND 999)`; первичный ключ `(user_id, program_id, exercise_id)`; составной внешний ключ `(program_id, exercise_id)` → `program_exercises`. Отсутствие строки означает стандартное значение каталога. PATCH изменяет только переданные строки.

### `workouts` и `workout_exercise_results`

- `workouts`: `id INTEGER PRIMARY KEY`, `user_key TEXT NOT NULL` без внешнего ключа на аккаунт, `program_id INTEGER NOT NULL` → `programs(id) ON DELETE RESTRICT`, `attempt_id TEXT NOT NULL UNIQUE`, `request_snapshot TEXT NOT NULL` для сравнения нормализованного запроса, `status TEXT NOT NULL CHECK(status IN ('completed','interrupted'))`, `created_at TEXT NOT NULL` (UTC), `program_title TEXT NOT NULL`, `duration_seconds INTEGER NOT NULL CHECK(duration_seconds BETWEEN 1 AND 86400)`, `exercise_seconds INTEGER NOT NULL CHECK(exercise_seconds BETWEEN 0 AND duration_seconds)`, `calories INTEGER NOT NULL CHECK(calories >= 0)`.
- `workout_exercise_results`: `workout_id INTEGER NOT NULL` → `workouts(id)`, `position INTEGER NOT NULL CHECK(position >= 0)`, `exercise_id INTEGER NOT NULL`, `exercise_title TEXT NOT NULL`, `repetitions INTEGER NOT NULL CHECK(repetitions BETWEEN 1 AND 999)`, `status TEXT NOT NULL CHECK(status IN ('completed','incomplete','not_started'))`, `duration_seconds INTEGER NOT NULL CHECK(duration_seconds >= 0)`, `rest_seconds INTEGER` с CHECK на NULL или неотрицательное значение; первичный ключ `(workout_id, position)`, UNIQUE `(workout_id, exercise_id)`.
- Названия и результаты хранятся как снимки на момент создания. Результаты связаны с тренировкой, а допустимые состав и порядок проверяются при создании. Существующая история сохраняется при изменении упражнений каталога. Внешний ключ запрещает удаление программы с историей.
- `attempt_id` глобально уникален, как в ЛР № 6. Снимок нормализованного запроса нужен для отличия повтора от конфликта и не должен пересоздаваться из изменяемых настроек. Правила нормализации и сравнения должны соответствовать действующему контракту; запись тренировки, результатов и попытки выполняется атомарно.
- Индекс `workouts_user_history` по `(user_key, id DESC)` поддерживает фильтрацию истории. JOIN упорядочивает тренировки по убыванию ID и упражнения по позиции.

## Чтение и статистика

Недельный интервал — начало понедельника UTC+3 включительно до начала следующего понедельника исключительно. [Обработчик статистики](../../apps/api/weekly-stats.js) фильтрует `workouts` по `user_key` и UTC-границам в формате сохранённого `created_at`. SQLite группирует по `date(created_at, '+3 hours')` и вычисляет количество, общее время и калории для каждого дня. Обработчик складывает агрегаты и заполняет пропуски нулями. Запрос работает со схемой истории без новой миграции.

## Инициализация и открытые детали

Новый файл публикуется после выполнения всех четырёх миграций. Для существующей базы сервер сверяет схему с указанной версией и применяет недостающие миграции внутри одной транзакции. Для отдельного выполнения SQL запустите `001-catalog.sql` с его собственной транзакцией, затем `002-workout-history.sql`, `003-favorites.sql` и `004-repetitions.sql` вместе внутри явной транзакции. При несовпадении версии или схемы сервер завершает запуск с ошибкой. Политики удаления и индексы будущих таблиц требуют согласования.
