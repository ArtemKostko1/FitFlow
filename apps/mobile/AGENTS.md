# Mobile Application Guidelines

## Structure and scope

`apps/mobile` is an Expo and React Native application targeting Android, iOS, and web. It currently contains a minimal FitFlow placeholder; do not assume planned training features already exist. `index.ts` registers `App.tsx` as the root component, `app.json` holds Expo configuration, and `assets/` contains application images.

Use TypeScript and the shared Expo ESLint, Prettier, and React Native TypeScript configurations. Keep changes compatible with the intended Android, iOS, and web targets, accounting for platform differences where needed.

## Development and validation

From the repository root:

- `npm run dev` starts the Expo development server; `npm run dev:web` starts the web target.
- `npm run android --workspace @fitflow/mobile` and `npm run ios --workspace @fitflow/mobile` start the corresponding native target. Native development requires an appropriate device or emulator; the iOS simulator requires macOS.
- `npm run lint --workspace @fitflow/mobile`, `npm run typecheck --workspace @fitflow/mobile`, and `npm run format:check --workspace @fitflow/mobile` check the app.
- `npm run build --workspace @fitflow/mobile` exports the web app to `apps/mobile/dist`; `npx expo-doctor apps/mobile` checks Expo configuration and dependencies.

Run checks relevant to the change and report any that could not be completed. The app has no test script at present; add or run tests when appropriate for the behavior being changed.
