# Duit Tracker

Android app (React Native + Expo) for one user (Ikhwan). A native `NotificationListenerService` captures notifications from Maybank (MAE), AEON Bank and TNG, the app parses them into transactions, stores everything on-device in SQLite, and shows a monthly summary, transaction list and savings goals (e.g. wedding fund).

Read `docs/PRD.md` for scope and `docs/PROGRESS.md` for where work stopped. **Update `docs/PROGRESS.md` at the end of every session.** Expo changes every SDK — read `docs/EXPO-AGENTS.md` and check versioned docs before touching Expo APIs.

## Stack
- Expo SDK 58, React Native, TypeScript (strict). Android only.
- `expo-sqlite` (on-device, no backend)
- Local native module `modules/notification-listener` (Kotlin, Expo Modules API)
- Build: EAS Build `preview` profile → APK (no Android Studio needed), triggered from expo.dev "Build from GitHub"
- OTA: `expo-updates` (runtime `fingerprint`, channel `preview`). `.eas/workflows/update-preview.yml` publishes an update on every push to `main`; JS-only changes reach the phone on next app launch. Native changes (new native package, Kotlin, app.json plugins) need a new APK — say so to the user.
- No Expo Router: 5 screens switched by a floating `TabBar` with a raised centre button (USD → RM). Revisit if screens need deep links or stacks.
- Look: blue gradient header + glossy gradient cards, modelled on the user's Sistem Pegawai Bertugas app. Icons everywhere (`@expo/vector-icons` Ionicons via `Icon`/`IconCircle`), little text. `expo-linear-gradient` for gradients; goal pictures are emoji on tinted tiles (like AEON Savings Pots).
- Fonts embedded by the `expo-font` plugin from `assets/fonts` (Plus Jakarta Sans). Always set `fontFamily` from `lib/theme.ts` — never `fontWeight` (Oppo/ColorOS truncates bold system text).

## Commands
- `npm test` — vitest (parsers and formatters must have tests)
- `npm run typecheck`
- `npx expo export --platform android --output-dir /tmp/x` — check the JS bundle builds
- `npx eas-cli@latest build -p android --profile preview` — build APK in the cloud
- Install packages with versions from `expo/bundledNativeModules.json` (`npx expo install` may not reach the network here).

## Structure
- `App.tsx` — providers (SafeArea, SQLite, Ledger) + tab switch
- `screens/` — `DashboardScreen` (Utama: balance carousel, tiles, recent), `TransactionsScreen` (transaksi + notifikasi mentah), `SavingsScreen` (pots simpanan/hutang), `CalculatorScreen` (USD → RM), `SettingsScreen`
- `components/` — `LedgerContext` (all data + actions), `ui.tsx` (Txt, Icon, Card, GradientCard, Sheet, Button, Field…), `TabBar` (+ `TAB_BAR_SPACE` bottom padding), `BalanceCarousel`, `ScreenBackground`, `TransactionItem`
- `lib/theme.ts` — colours (navy + yellow), fonts, account brand colours
- `lib/parsers/` — one parser per source, tests in `parsers.test.ts`; bump `PARSER_VERSION` on any change (app rebuilds transactions)
- `lib/db.ts` — schema v4 (transactions, raw_notifications, goals (+icon), goal_entries, settings, balances, subscriptions), queries. Balance = user-entered amount + transactions on that account since it was set.
- `lib/ingest.ts` — drain native queue → raw → parse → transactions → own-transfer detection → goal auto-link
- `lib/internal.ts` — own-account transfer detection; `lib/goals.ts` — goal maths; `lib/fx.ts` — USD/MYR rate
- `lib/subscriptions.ts` — renewal dates/costs; `lib/reminders.ts` — local notifications (expo-notifications) 1 day before + on renewal day; UI in `components/SubscriptionsSection.tsx` (Simpanan → Langganan)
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
