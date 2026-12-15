# Mobile Application Guidelines

## Structure and scope

`apps/mobile` is an Expo and React Native application targeting Android, iOS, and web. It contains the five Lab 3 screens with typed stack navigation and demonstration data; do not assume planned training business features already exist. `index.ts` registers `App.tsx` as the root component, `app.json` holds Expo configuration, and `assets/` contains application images.

Use TypeScript and the shared Expo ESLint, Prettier, and React Native TypeScript configurations. Keep changes compatible with the intended Android, iOS, and web targets, accounting for platform differences where needed.

## Development and validation

The project owner runs the following commands from the repository root when runtime or build validation is needed:

- `npm run dev` starts the Expo development server; `npm run dev:web` starts the web target.
- `npm run android --workspace @fitflow/mobile` and `npm run ios --workspace @fitflow/mobile` start the corresponding native target. Native development requires an appropriate device or emulator; the iOS simulator requires macOS.
- `npm run lint --workspace @fitflow/mobile`, `npm run typecheck --workspace @fitflow/mobile`, and `npm run format:check --workspace @fitflow/mobile` check the app.
- `npm run build --workspace @fitflow/mobile` exports the web app to `apps/mobile/dist`; `npx expo-doctor apps/mobile` checks Expo configuration and dependencies.

Agents may run the lint, typecheck, and format:check commands above after verifying their scripts. The app has no test script at present; propose appropriate tests for the behavior being changed. Follow the root dependency policy when changing Expo packages.
