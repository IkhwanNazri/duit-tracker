# Duit Tracker

Android app (React Native + Expo) for one user (Ikhwan). A native `NotificationListenerService` captures notifications from Maybank (MAE), AEON Bank and TNG, the app parses them into transactions, stores everything on-device in SQLite, and shows a monthly summary, transaction list and savings goals (e.g. wedding fund).

Read `docs/PRD.md` for scope and `docs/PROGRESS.md` for where work stopped. **Update `docs/PROGRESS.md` at the end of every session.** Expo changes every SDK — read `docs/EXPO-AGENTS.md` and check versioned docs before touching Expo APIs.

## Stack
- Expo SDK 58, React Native, TypeScript (strict). Android only.
- `expo-sqlite` (on-device, no backend)
- Local native module `modules/notification-listener` (Kotlin, Expo Modules API)
- Build: EAS Build `preview` profile → APK (no Android Studio needed)
- No Expo Router: 4 screens switched by a custom bottom `TabBar` (fewer native deps). Revisit if screens need deep links or stacks.
- Fonts embedded by the `expo-font` plugin from `assets/fonts` (Bricolage Grotesque + Manrope). Always set `fontFamily` from `lib/theme.ts` — never `fontWeight` (Oppo/ColorOS truncates bold system text).

## Commands
- `npm test` — vitest (parsers and formatters must have tests)
- `npm run typecheck`
- `npx expo export --platform android --output-dir /tmp/x` — check the JS bundle builds
- `npx eas-cli@latest build -p android --profile preview` — build APK in the cloud
- Install packages with versions from `expo/bundledNativeModules.json` (`npx expo install` may not reach the network here).

## Structure
- `App.tsx` — providers (SafeArea, SQLite, Ledger) + tab switch
- `screens/` — `DashboardScreen` (Utama), `TransactionsScreen` (transaksi + notifikasi mentah), `SavingsScreen` (sasaran simpanan/hutang), `CalculatorScreen` (USD → RM)
- `components/` — `LedgerContext` (all data + actions), `ui.tsx` (Txt, Card, Button, Field…), `TabBar`, `TransactionItem`
- `lib/theme.ts` — colours (navy + yellow), fonts, account brand colours
- `lib/parsers/` — one parser per source, tests in `parsers.test.ts`; bump `PARSER_VERSION` on any change (app rebuilds transactions)
- `lib/db.ts` — schema v2 (transactions, raw_notifications, goals, goal_entries, settings), queries
- `lib/ingest.ts` — drain native queue → raw → parse → transactions → own-transfer detection → goal auto-link
- `lib/internal.ts` — own-account transfer detection; `lib/goals.ts` — goal maths; `lib/fx.ts` — USD/MYR rate
- `modules/notification-listener/` — Kotlin service writes matched notifications to a JSONL queue file (works while the app is closed)
- `docs/notification-samples.md` — real notification texts (redacted); every new sample gets a test

## Rules
- No `any`. Validate data crossing the native boundary (see `modules/notification-listener/src/index.ts`).
- Always keep the raw notification; parsers must be re-runnable (`rebuildTransactions`).
- Never commit real names, account numbers or references — redact samples and tests.
- Amounts are integer sen (RM12.30 → 1230), never floats.
- Never edit `android/` (generated, gitignored). Native changes go in the module or config plugins.
- Native (Kotlin) changes can't be compiled in this environment — keep them minimal and say so; JS-only changes can ship via a new build.
- Timezone: Asia/Kuala_Lumpur. UI language: Bahasa Melayu.
- Keep changes small; one feature per commit.
