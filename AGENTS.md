# Repository Guidelines

## Structure

FitFlow is an npm workspaces monorepo orchestrated by Turborepo. Applications live in `apps/*`; shared tooling packages live in `packages/*`. Follow the additional `AGENTS.md` in an application directory when working there.

Shared ESLint, Prettier, and TypeScript configurations live in `packages/eslint-config`, `packages/prettier-config`, and `packages/typescript-config`. Keep shared tooling changes in the corresponding package.

## Project Governance and Scope

The project owner approves tasks, architectural decisions, and technology stack changes. Do not start implementation before task approval; obtain separate approval for significant scope changes. FitFlow progresses through laboratory assignments 3–7. Implement only the current assignment's requirements; do not implement later features prematurely or introduce unjustified abstractions or architectural complexity.

## Agent Workflow

The roles are Orchestrator (requirements and planning), Implementer (approved implementation), Tester (checks and results), and Reviewer (independent review). The workflow is requirements analysis, planning, owner approval, implementation, static checks, testing, code review, owner acceptance, and Git recording by the owner. Prepare manual test scenarios and commands for the owner when needed.

## Git and Runtime Policy

Only the project owner runs Git commands, including status, diff, add, commit, push, and pull. Agents may suggest commands but must not execute any Git command. Only the owner runs the mobile app, Metro, backend, and other servers. Agents must not start applications or servers.

## Branches and Review

Use short, functional English branch names in kebab-case with one of the prefixes `feat/`, `fix/`, `ref/`, `docs/`, `chore/`, or `test/`; omit laboratory numbers and task IDs. Only the owner performs Git operations. Create new feature branches locally; the owner performs the first push only after implementation, owner acceptance, and commit. Merge feature branches through Pull Requests. The independent LR3-09 review has been completed and accepted by the owner; its findings and remaining limitations are recorded in the project documentation.

## Commands and Validation

Use Node.js ^22.13.0, ^24.3.0, or ^26.0.0 and npm 11 (the repository specifies npm 11.20.0). Node.js 26.12.1 is recommended in `.nvmrc`. Run commands from the repository root.

- `npm install` installs workspace dependencies.
- `npm run dev` runs available development tasks; the owner starts it.
- `npm run lint`, `npm run typecheck`, and `npm run format:check` check configured workspace tasks and formatting.
- `npm run format` formats files; `npm run build` runs workspace build tasks.

Agents may run ESLint, TypeScript typecheck, and Prettier check. Before running npm scripts, verify that they do not start applications or servers or execute Git commands. Run checks relevant to the change, report checks that could not be completed, and never claim an unexecuted check passed. There is currently no root test script; propose or run appropriate tests within the approved scope and runtime policy.

## Dependency Policy

Add dependencies only within an approved task. Significant dependency updates require owner approval. Check Expo compatibility, do not run `npm audit fix --force`, and do not add unjustified overrides for transitive dependencies.

## Documentation and Security

Keep persistent engineering instructions in `AGENTS.md`. Store laboratory requirements, architectural decisions, the roadmap, and development history separately in `docs/`, without duplicating extensive documentation here. Use the existing shared configurations. Do not commit generated output, secrets, tokens, passwords, personal data, or local environment files. Do not change security settings without approval or publish confidential information.

## Definition of Done

A task is done when approved requirements and architectural constraints are met; applicable static checks have passed; manual test scenarios are prepared when needed; no out-of-scope changes were made; findings and limitations are documented; and the result is ready for independent review and owner acceptance.

## Project Documentation

Use [project context](docs/PROJECT.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [development log](docs/DEVELOPMENT_LOG.md), [technical debt](docs/TECHNICAL_DEBT.md), [lab 3 requirements](docs/requirements/lab-03.md), and [design system](docs/design/DESIGN_SYSTEM.md) as task context. Apply only approved requirements for the current stage, distinguish plans from implemented behavior, and update the log after each task without treating implementation as owner acceptance.
