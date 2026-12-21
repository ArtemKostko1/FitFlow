# ЛР № 7 — проект схемы SQLite

Статус: проект для обсуждения и утверждения, не реализованная схема. Согласованные требования — в [спецификации](../requirements/lab-07.md); имена столбцов и детали ограничений ниже являются предложением. Внешние ключи SQLite включаются для каждого соединения. Типы — SQLite storage classes; дополнительные ограничения не заменяют серверную валидацию.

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

- `workouts`: `id INTEGER PRIMARY KEY`, `user_id INTEGER NOT NULL` → `users(id)`, `program_id INTEGER NOT NULL` → `programs(id)`, `attempt_id TEXT NOT NULL UNIQUE`, `request_snapshot TEXT NOT NULL` для сравнения нормализованного исходного запроса, `status TEXT NOT NULL CHECK(status IN ('completed','interrupted'))`, `created_at TEXT NOT NULL` (UTC), `program_title TEXT NOT NULL`, `duration_seconds INTEGER NOT NULL CHECK(duration_seconds BETWEEN 1 AND 86400)`, `exercise_seconds INTEGER NOT NULL CHECK(exercise_seconds >= 0)`, `calories INTEGER NOT NULL CHECK(calories >= 0)`.
- `workout_exercise_results`: `workout_id INTEGER NOT NULL` → `workouts(id)`, `position INTEGER NOT NULL CHECK(position >= 0)`, `exercise_id INTEGER NOT NULL`, `exercise_title TEXT NOT NULL`, `repetitions INTEGER NOT NULL CHECK(repetitions BETWEEN 1 AND 999)`, `status TEXT NOT NULL CHECK(status IN ('completed','incomplete','not_started'))`, `duration_seconds INTEGER NOT NULL CHECK(duration_seconds >= 0)`, `rest_seconds INTEGER` с CHECK на NULL или неотрицательное значение; первичный ключ `(workout_id, position)`, UNIQUE `(workout_id, exercise_id)`.
- Названия и результаты — снимки на момент создания, поэтому настройка пользователя или изменение каталога не переписывает прошлое. Составной FK результата на текущие упражнения намеренно не предполагается: история должна пережить изменение каталога; допустимые состав и порядок проверяются при создании. Внешний ключ тренировки на программу предполагает запрет удаления используемой программы; политика удаления требует уточнения.
- `attempt_id` глобально уникален, как в ЛР № 6. Снимок нормализованного запроса нужен для отличия повтора от конфликта и не должен пересоздаваться из изменяемых настроек. Правила нормализации и сравнения должны соответствовать действующему контракту; запись тренировки, результатов и попытки выполняется атомарно.
- Обязательная ссылка на `users` пока не согласована с текущим POST, который принимает любой корректный `userKey` без регистрации. До утверждения схемы нужно выбрать решение, сохраняющее контракт, либо явно согласовать его изменение.

## Чтение и статистика

Историю собирать JOIN тренировки и результатов с устойчивым порядком тренировок и упражнений, сохраняя поля API ЛР № 6 и снимки названий. Индекс по владельцу и дате предлагается для истории и статистики. Недельный интервал — начало понедельника UTC+3 включительно до начала следующего понедельника исключительно. Для группировки в дни использовать фиксированное смещение +03:00 и SQL SUM/GROUP BY; отсутствующие дни дополняются нулями. Точная форма запроса и ответа ещё не согласована.

## Инициализация и открытые детали

Схема и данные нового файла создаются атомарно. Начальная миграция и отдельный SQL-скрипт загружают шесть программ с упражнениями и оставляют таблицу пользователей пустой. Строки в таблице пользователей появляются при регистрации. Повторный запуск сохраняет существующие данные. Неверная существующая схема приводит к ошибке. Путь файла, механизм публикации и проверка версии описаны в [записи задачи 01](../DEVELOPMENT_LOG.md#лр--7-задача-01--каталог-программ-из-sqlite-и-первичное-заполнение). Политики удаления и индексы будущих таблиц требуют согласования.
