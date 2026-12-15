# Архитектура FitFlow

## Сейчас

Один Git-репозиторий организован как Turborepo Monorepo с npm Workspaces (`apps/*`, `packages/*`) и единым корневым `package-lock.json`. `apps/mobile` содержит Expo, React Native и TypeScript; `index.ts` регистрирует корневой `App.tsx`. Пакеты `packages/eslint-config`, `packages/prettier-config` и `packages/typescript-config` предоставляют общие настройки. TypeScript использует Strict Mode и Expo base. Зависимости подбираются с учётом совместимости с Expo.

В зафиксированном lockfile: Expo 58.1.3, React Native 0.88.2, React 19.3.0, TypeScript 6.0.3 и Turbo 2.11.14. Источники актуальных ограничений и команд — `package.json`, `apps/mobile/package.json` и `package-lock.json`; Node.js допускается в диапазонах `^22.13.0 || ^24.3.0 || ^26.0.0`, рекомендуется 26.12.1, npm — 11 (в `packageManager` указан 11.20.0).

Корневые команды проверок: `npm run lint`, `npm run typecheck`, `npm run format:check`; `npm run dev` запускает среду разработки, `npm run build` — сборку. Запуск приложения и серверов выполняет владелец, как определено в [AGENTS.md](../AGENTS.md).

## Навигация

В `apps/mobile` реализован один типизированный React Navigation Native Stack с маршрутами Registration, Programs, Exercise, Progress и Profile без параметров. Начальный экран — Registration с редактируемыми неуправляемыми полями; Programs показывает локальный каталог, Exercise показывает статичное упражнение, Progress и Profile — демонстрационные статистику, историю и профиль. `App` объединяет SafeAreaProvider, NavigationContainer и RootNavigator. Заголовки и возврат предоставляет Native Stack; на Registration и Exercise заголовок скрыт, а верхнюю безопасную область обрабатывает ScreenContainer; Exercise предоставляет собственный возврат назад. На остальных экранах верхнюю область обрабатывает заголовок; ScreenContainer учитывает боковые и нижнюю безопасные области.

На Programs, Progress и Profile общий NavigationBar передаёт выбранный раздел экрану; переход на другой раздел добавляет экран в стек, сохраняя историю для возврата, а нажатие активного пункта не выполняет переход. Выход из Profile сбрасывает стек до Registration. Навигация не зависит от бизнес-состояния.

## Локальные программы

`apps/mobile/types/program.ts` задаёт модель Program и уровни beginner / intermediate. `apps/mobile/data/programs.ts` содержит шесть демонстрационных программ и соответствие уровней русским подписям. ProgramsScreen передаёт данные в общий ProgramCard; фильтры и избранное пока отображаются статично, без бизнес-состояния.

## Демонстрационные статистика и профиль

Типы статистики и истории находятся в `apps/mobile/types/progress.ts`, тип профиля — в `apps/mobile/types/profile.ts`. Статичные данные вынесены в `apps/mobile/data/progress.ts` и `apps/mobile/data/profile.ts`; они не связаны с тренировками и регистрацией. Для уровня профиля используется общий тип уровня программы и существующее соответствие подписей.

## Направление развития

Начиная с ЛР № 6 планируется `apps/api` на Node.js и Express, с ЛР № 7 — SQLite. Это планы, а не существующие компоненты. Архитектура backend, схема базы данных, API-контракты и дополнительные workspace-пакеты пока не определены.

Принципы: минимально необходимая архитектура; композиция и переиспользование компонентов; разделение ответственности; отсутствие преждевременных абстракций; постепенное расширение; нативные средства React Native. Основные интерфейсы строятся адаптивно, без фиксированных экранных координат X/Y.
