# Duit Tracker

Personal finance tracker for one user (Ikhwan). Android notifications from Maybank, AEON Bank and TNG are forwarded by MacroDroid to a webhook; the app parses them into transactions and shows a dashboard of balances, categories and savings goals (e.g. wedding fund).

Read `docs/PRD.md` for scope and `docs/PROGRESS.md` for where work stopped. **Update `docs/PROGRESS.md` at the end of every session.**

## Stack
- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS
- Supabase (Postgres + Auth)
- Deploy: Vercel (auto-deploy from `main`)

## Commands
- `npm run dev` — local dev
- `npm run build` — production build
- `npm run lint` — lint
- `npm test` — unit tests (parsers must have tests)

## Structure
- `app/` — routes and pages
- `app/api/webhook/notification/route.ts` — receives notifications from MacroDroid
- `lib/parsers/` — one parser per source (`maybank.ts`, `aeon.ts`, `tng.ts`), each with tests
- `lib/db/` — Supabase client and queries
- `components/` — UI components

## Rules
- No `any`. Validate all webhook input with zod.
- Webhook requires `Authorization: Bearer $WEBHOOK_SECRET`; reject otherwise.
- Never log full notification text or account numbers in production.
- Store raw notification text alongside parsed result so parsers can be re-run.
- Amounts stored as integer sen (RM12.30 → 1230), never floats.
- Timezone: Asia/Kuala_Lumpur.
- UI language: Bahasa Melayu. Mobile-first.
- Keep changes small; one feature per commit.
