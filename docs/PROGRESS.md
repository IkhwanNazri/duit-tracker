# Progress

Kemas kini fail ini di akhir setiap sesi: apa siap, apa seterusnya, isu terbuka.

## Siap
- [x] CLAUDE.md, PRD, PROGRESS
- [x] Scaffold Next.js 16 + TypeScript + Tailwind 4 + zod + vitest
- [x] Webhook `POST /api/webhook/notification` (Bearer `WEBHOOK_SECRET`, zod) — belum simpan ke DB
- [x] Parser: Maybank transfer keluar, AEON DuitNow masuk (+ test). TNG belum ada contoh.
- [x] `docs/notification-samples.md` dengan contoh pertama (terpotong)

## Seterusnya
- [ ] Deploy Vercel, set env `WEBHOOK_SECRET`
- [ ] Setup MacroDroid → POST `{ app, title, text, postedAt }` ke webhook; salin teks **penuh** ke samples
- [ ] Kumpul lebih contoh: Maybank (duit masuk, kad, bil), AEON (keluar, kad), TNG (semua)
- [ ] Setup Supabase (schema: accounts, transactions, categories, goals, subscriptions, raw_notifications)
- [ ] Simpan notifikasi mentah + transaksi ke Supabase
- [ ] Padankan pindahan dalaman (Maybank → AEON jumlah sama, < 10 min)
- [ ] Senarai transaksi
- [ ] Dashboard
- [ ] Matlamat simpanan (Kahwin RM15k)
- [ ] Tracker langganan

## Isu terbuka
- Perlu sahkan setiap app bank hantar notifikasi untuk semua transaksi.
- Contoh notifikasi sekarang terpotong; regex mungkin perlu dilaras bila dapat teks penuh.
