# Duit Tracker

Android app (React Native + Expo) for one user (Ikhwan). A native `NotificationListenerService` captures notifications from Maybank (MAE), AEON Bank and TNG, the app parses them into transactions, stores everything on-device in SQLite, and shows a monthly summary, transaction list and savings goals (e.g. wedding fund).

Read `docs/PRD.md` for scope and `docs/PROGRESS.md` for where work stopped. **Update `docs/PROGRESS.md` at the end of every session.** Expo changes every SDK — read `docs/EXPO-AGENTS.md` and check versioned docs before touching Expo APIs.

## Stack
- Expo SDK 58, React Native, TypeScript (strict). Android only.
- `expo-sqlite` (on-device, no backend)
- Local native module `modules/notification-listener` (Kotlin, Expo Modules API)
- Build: EAS Build `preview` profile → APK (no Android Studio needed)
- No Expo Router yet (single screen); add it when there are 3+ screens.

## Commands
- `npm test` — vitest (parsers and formatters must have tests)
- `npm run typecheck`
- `npx expo export --platform android --output-dir /tmp/x` — check the JS bundle builds
- `npx eas-cli@latest build -p android --profile preview` — build APK in the cloud
- Install packages with versions from `expo/bundledNativeModules.json` (`npx expo install` may not reach the network here).

## Structure
- `App.tsx` — providers (SafeArea, SQLite)
- `components/` — `HomeScreen.tsx`, `useLedger.ts` (ingest + load)
- `lib/parsers/` — one parser per source (`maybank.ts`, `aeon.ts`, `tng.ts`), tests in `parsers.test.ts`
- `lib/db.ts` — schema, migrations (`PRAGMA user_version`), queries
- `lib/ingest.ts` — drain native queue → `raw_notifications` → parse → `transactions`
- `modules/notification-listener/` — Kotlin service writes matched notifications to a JSONL queue file (works while the app is closed); JS drains it on open/foreground/event
- `docs/notification-samples.md` — real notification texts; every new sample gets a test

## Rules
- No `any`. Validate data crossing the native boundary (see `modules/notification-listener/src/index.ts`).
- Always keep the raw notification; parsers must be re-runnable (`reparseUnmatched`).
- Amounts are integer sen (RM12.30 → 1230), never floats.
- Never edit `android/` (generated, gitignored). Native changes go in the module or config plugins.
- Native (Kotlin) changes can't be compiled in this environment — keep them minimal and say so; JS-only changes can ship via a new build.
- Timezone: Asia/Kuala_Lumpur. UI language: Bahasa Melayu.
- Keep changes small; one feature per commit.
