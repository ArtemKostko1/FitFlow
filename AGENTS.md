# Repository Guidelines

## Structure

FitFlow is an npm workspaces monorepo orchestrated by Turborepo. Applications live in `apps/*`; shared tooling packages live in `packages/*`. Follow the additional `AGENTS.md` in an application directory when working there.

Shared ESLint, Prettier, and TypeScript configurations live in `packages/eslint-config`, `packages/prettier-config`, and `packages/typescript-config`. Keep shared tooling changes in the corresponding package.

## Commands

Run commands from the repository root with Node.js 22.13 or newer and npm 11 (the repository specifies npm 11.20.0):

- `npm install` installs workspace dependencies.
- `npm run dev` runs available development tasks.
- `npm run lint`, `npm run typecheck`, and `npm run format:check` check configured workspace tasks and formatting.
- `npm run format` formats files; `npm run build` runs workspace build tasks.

Run checks relevant to the change and report any that could not be completed. There is currently no root test script; add or run tests when appropriate for the behavior being changed.

## Conventions

Use the existing shared ESLint, Prettier, and TypeScript configurations. Do not commit generated output, secrets, or local environment files.
