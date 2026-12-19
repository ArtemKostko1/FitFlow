# FitFlow

FitFlow is a cross-platform fitness training application, developed as a university project and portfolio MVP.

The mobile catalog and exercise details use the Lab 6 API. Exercise controls and progress remain demonstrations until LR6-04; LR6-02 and LR6-03 await owner testing and acceptance. See the [Lab 6 requirements](docs/requirements/lab-06.md).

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

## Local API and iPhone

The API address is stored in `.env`, which is ignored by Git. On Windows, run the following from the repository root to update it from the active Ethernet adapter and start the processes:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File ./update-api-ip.ps1
npm run dev --workspace @fitflow/api
# In a second terminal:
npm run dev --workspace @fitflow/mobile
```

Run the script again if the computer's IP changes, then restart Expo and reload the app. If multiple Ethernet adapters have gateways, select the adapter explicitly with `-InterfaceAlias "Ethernet"`. The script preserves other `.env` entries. A variable already set in the PowerShell session takes precedence over `.env`; remove an old value with `Remove-Item Env:EXPO_PUBLIC_API_URL`. The template is `.env.example`. The mobile npm scripts load the root `.env`; a direct `npx expo start` from `apps/mobile` does not load it.

The phone's Wi-Fi and the computer's Ethernet must be able to reach each other even when connected through different network equipment. Allow inbound TCP port 3000 on the appropriate Windows firewall profile.

Open the Expo project on the iPhone using the LAN QR code. Without an explicit API URL, native development builds try the IPv4 address of the Metro bundle on port 3000. Use the explicit LAN URL if Metro is reached through a tunnel or runs on another computer. First open the same LAN URL with /api/programs appended in Safari on the iPhone. If Safari cannot load the JSON, verify that the phone can reach the PC and that TCP port 3000 is allowed on the active firewall profile. If Safari works, check the API URL in the terminal where Expo was started and allow local network access for Expo Go or the development build in iOS settings. `localhost` on the phone refers to the phone itself, so the default `http://localhost:3000` is intended for a browser on the server computer. Restart Expo after changing the variable and reload the app so the value is embedded in the bundle. This public URL is not a secret. If the device cannot connect, check local network permissions, firewall and iOS HTTP restrictions for the chosen Expo/client build; do not expose the server to the internet. The API listens on port 3000 and stores workouts only in server memory.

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
