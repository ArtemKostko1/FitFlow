# FitFlow

FitFlow is a cross-platform fitness training application, developed as a university project and portfolio MVP.

Currently implemented for Lab 3: five Expo screens, editable uncontrolled registration fields, a local demonstration catalog, static exercise and progress views, profile, and typed stack navigation. Business features remain planned for later milestones. The owner reports successful manual testing, including navigation; platforms and individual scenarios were not specified. LR3-11 awaits final owner acceptance; see the [requirements audit](docs/requirements/lab-03.md).

## Stack and structure

Expo, React Native, TypeScript, npm workspaces, Turborepo, ESLint and Prettier.

- `apps/mobile` - Expo application for Android, iOS and web.
- `packages/eslint-config` - shared lint rules.
- `packages/prettier-config` - shared formatting rules.
- `packages/typescript-config` - shared TypeScript settings.

## Getting started

Use Node.js ^22.13.0, ^24.3.0, or ^26.0.0 and npm 11 (the workspace specifies npm 11.20.0). Node.js 26.12.1 is the recommended version in `.nvmrc`. Use an Android emulator or device, or macOS with an iOS simulator, to run native targets.

```sh
npm install
npm run dev
npm run dev:web
```

The Expo development server provides instructions for opening Android and iOS.

## Quality and build

```sh
npm run lint
npm run typecheck
npm run format
npm run format:check
npm run build
npx expo-doctor apps/mobile
```

The build exports the web app to `apps/mobile/dist`.

## Project Documentation

- [Project context](docs/PROJECT.md) and [architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md), [development log](docs/DEVELOPMENT_LOG.md), and [technical debt](docs/TECHNICAL_DEBT.md)
- [Lab 3 requirements](docs/requirements/lab-03.md) and [design system](docs/design/DESIGN_SYSTEM.md)
