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

Inter указан в макете, но файлы шрифта и его подключение в проекте отсутствуют. До отдельного согласованного подключения используется системный шрифт платформы; начертание и переносы могут отличаться от Figma.

## Размеры и отступы

Боковые отступы 24 px, межколоночный интервал 16 px, модуль отступов 8 px и 4 px для мелких элементов. Основные кнопки и поля — высота 48 px, радиус 8 px; внутренний отступ карточки 16 px, базовый gap 8 px. Нижняя навигация в макете — 72 px. При ширине 360 px ширина контента составляет 312 px; в React Native применяется адаптивная ширина и Flexbox, а не фиксированная ширина 312 px.

## Токены в приложении

Токены находятся в `apps/mobile/theme` и экспортируются через `index.ts`: `colors`, `typography`, `spacing` и `dimensions`. Имена цветов соответствуют таблице выше: `primary`, `background`, `surface`, `text`, `textSecondary`, `error`. Стили типографики содержат указанные размер, вес и высоту строки в единицах React Native; семейство шрифта не задано.

Шкала `spacing`: `xs` — 4, `sm` — 8, `md` — 12, `lg` — 16, `xl` — 24, `xxl` — 32, `xxxl` — 40, `xxxxl` — 48. `dimensions` содержит `buttonHeight` и `inputHeight` — 48, `borderRadius` — 8, `screenPadding` — 24, `cardPadding` — 16 и `navigationHeight` — 72, `navigationIconSize` — 24 и `programClockIconSize` — 16.

Импортируйте общие значения из `theme` и используйте их в стилях вместо повторения параметров. Размеры задаются в логических единицах React Native; ширина экранов и контента остаётся адаптивной, компоновка строится через Flexbox.

## Компоненты и экраны

Целевые варианты Figma: Button — Primary, Secondary, Disabled; Input — Default, Error; TimerButton — Start, Pause, Resume, Completed; CompleteWorkoutButton — Default, Loading; ProgramCard — Default, Favorite; WorkoutControls — Idle, Running, Paused, Processing. Эти варианты не означают, что все они реализуются на ЛР № 3.

Экраны: Registration, Programs, Exercise, Progress и Profile. Подробные визуальные параметры, не указанные выше, требуют уточнения по Figma; ссылка и доступ к макету в текущем задании не предоставлены. Спецификация этапа — [ЛР № 3](../requirements/lab-03.md).

## Реализованные компоненты LR3-03

Компоненты экспортируются из `apps/mobile/components`; текст использует системный шрифт, размеры и цвета — токены темы. Для тонких границ добавлен `colors.border` (`#D1D5DB`) по доступным PNG. Для неактивной кнопки используются фон `background`, граница `border` и вторичный цвет текста.

- `Button`: `label: string`, `variant?: 'primary' | 'secondary' | 'danger'`, `disabled?: boolean`, `onPress?: () => void`. По умолчанию primary; disabled блокирует нажатие, а без onPress отображается неинтерактивное представление.
- `Input`: `label: string` и стандартные `TextInputProps`, включая `value`, `onChangeText` и `style`; редактируемое поле с доступной подписью. На регистрации поля не управляются состоянием React.
- `ProgramCard`: `title: string`, `durationMinutes: number`, `level: string`, `isFavorite: boolean`, `onStart?: () => void`. Сердце только отображает состояние; заполненная и контурная иконки и значок времени используют локальные PNG с tintColor, как и нижняя навигация.
- `NavigationBar`: `activeTab: NavigationTab`, `onTabPress: (tab: NavigationTab) => void`; `NavigationTab` — `Programs | Progress | Profile`. Нажатие активного пункта не вызывает callback. Контурные иконки гантели, графика и пользователя отображаются через React Native Image из локальных прозрачных PNG (1x, 2x, 3x); они выполнены с толщиной линии 2 dp, размером 24 dp и отступом 4 dp до подписи. `tintColor` задаёт тот же активный или неактивный цвет, что и текст.
- `ScreenContainer`: `children: ReactNode`, `footer?: ReactNode`, `includeTopInset?: boolean`; область контента имеет боковые отступы 24 и занимает свободное место, footer расположен отдельно по всей ширине с верхней границей и белым фоном. Без footer нижняя безопасная область относится к контенту; с footer она покрыта его фоном, а элементы находятся внутри безопасной области. По умолчанию верхнюю безопасную область обрабатывает заголовок стека; на экранах без заголовка её можно включить через `includeTopInset`. Встроенной прокрутки нет.

Компоненты используются навигационным каркасом с экранами-заглушками; полная вёрстка экранов остаётся следующим этапом. PNG пяти экранов доступны в `docs/design/screens/`. Отдельные UI Kit и каталог `components/` с дизайн-спецификациями отсутствуют; доступ к Figma не предоставлен. Поэтому детали состояний и точное визуальное соответствие требуют проверки владельцем.

## Компоненты упражнения LR3-07

- `ProgressBar`: `current: number`, `total: number`; значение ограничивается диапазоном, при нулевом total заполнение отсутствует.
- `TimerDisplay`: `seconds: number`; отображает время в формате MM:SS без обратного отсчёта.
- `RepetitionCounter`: `repetitions: number`, `estimatedDurationMinutes: number`, `onIncrement?: () => void`, `onDecrement?: () => void`; без обработчика соответствующий элемент не интерактивен.

Токены: `colors.progressTrack` — `#DDE2E8`, `dimensions.progressHeight` — 8 dp и `typography.timer` — 48 dp, вес 700, line-height 64 dp; цифры таймера табличные. Значения определены по доступному PNG и требуют визуальной проверки владельцем.

## Компоненты прогресса и профиля LR3-08

- `StatCard`: `label: string`, `value: string`, `variant?: 'default' | 'accent'`; акцентный вариант увеличивает значение, показатели передаются извне.
- `WorkoutHistoryCard`: `title: string`, `durationMinutes: number`, `dateLabel: string`; отображает статичный статус завершённой тренировки.
- `ProfileInfoCard`: `label: string`, `value: string`; используется для двух полей внутри общей карточки профиля.

Для аватара используется локальная контурная иконка пользователя, `colors.avatarBackground` (`#E2EFE7`) и `dimensions.avatarSize` (64 dp), определённые по PNG-референсу. Заголовки стека и нижняя панель сохраняют существующие правила Safe Area.
