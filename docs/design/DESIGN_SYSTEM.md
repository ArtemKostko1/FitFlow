# Дизайн-система FitFlow

Источник — предоставленные параметры дизайна ЛР № 2. Светлая минималистичная тема с зелёным акцентом. Figma-фрейм 360 × 800 px — визуальный ориентир, а не фиксированный размер интерфейса React Native.

## Цвета

| Токен          | Значение  |
| -------------- | --------- |
| Primary        | `#15803D` |
| Background     | `#F8FAFC` |
| Surface        | `#FFFFFF` |
| Text           | `#1F2937` |
| Secondary text | `#64748B` |
| Error          | `#DC2626` |

## Типографика

| Стиль    | Семейство | Размер | Вес | Line-height |
| -------- | --------- | ------ | --- | ----------- |
| Heading  | Inter     | 24 px  | 700 | 32 px       |
| Subtitle | Inter     | 18 px  | 600 | 24 px       |
| Body     | Inter     | 16 px  | 400 | 24 px       |
| Caption  | Inter     | 12 px  | 400 | 16 px       |

Inter указан в макете; шрифт и зависимости ещё не установлены.

## Размеры и отступы

Боковые отступы 24 px, межколоночный интервал 16 px, модуль отступов 8 px и 4 px для мелких элементов. Основные кнопки и поля — высота 48 px, радиус 8 px; внутренний отступ карточки 16 px, базовый gap 8 px. Нижняя навигация в макете — 72 px. При ширине 360 px ширина контента составляет 312 px; в React Native применяется адаптивная ширина и Flexbox, а не фиксированная ширина 312 px.

## Компоненты и экраны

Целевые варианты Figma: Button — Primary, Secondary, Disabled; Input — Default, Error; TimerButton — Start, Pause, Resume, Completed; CompleteWorkoutButton — Default, Loading; ProgramCard — Default, Favorite; WorkoutControls — Idle, Running, Paused, Processing. Эти варианты не означают, что все они реализуются на ЛР № 3.

Экраны: Registration, Programs, Exercise, Progress и Profile. Подробные визуальные параметры, не указанные выше, требуют уточнения по Figma; ссылка и доступ к макету в текущем задании не предоставлены. Спецификация этапа — [ЛР № 3](../requirements/lab-03.md).
