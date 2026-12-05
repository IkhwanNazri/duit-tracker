# PRD — Duit Tracker

## Masalah
Duit masuk dan keluar melalui beberapa akaun (Maybank, AEON Bank, TNG). Tiada satu tempat yang tunjuk semua. Susah nak tahu ke mana duit pergi dan berapa dah simpan untuk matlamat (kahwin 2027).

## Matlamat
- Semua transaksi masuk secara auto dari notifikasi phone.
- Satu dashboard untuk semua akaun.
- Pantau progress simpanan kahwin (sasaran RM15,000).

## Pengguna
Seorang sahaja (pemilik). Tiada multi-user dalam MVP.

## Peranan akaun
| Akaun | Peranan |
|---|---|
| Maybank | Gaji masuk, bil, transaksi utama |
| AEON Bank | Simpanan (Savings Pot, termasuk kahwin) |
| TNG eWallet | Bajet belanja harian/mingguan |
| TNG GO+ | Duit kecemasan |

## Aliran data
1. App bank hantar notifikasi di Android.
2. MacroDroid tangkap notifikasi (app: Maybank/MAE, AEON Bank, TNG) dan POST ke `/api/webhook/notification` dengan `{ app, title, text, postedAt }` + Bearer token.
3. API simpan teks mentah, jalankan parser ikut `app`.
4. Parser keluarkan: jumlah, arah (masuk/keluar), merchant/penerima, akaun, masa.
5. Auto-kategori ikut kata kunci merchant (boleh ubah manual).
6. Dashboard papar data.

## Fungsi MVP
1. Webhook selamat (Bearer token, zod validation).
2. Parser Maybank, AEON, TNG + unit test guna contoh notifikasi sebenar.
3. Senarai transaksi (tapis ikut akaun, kategori, bulan).
4. Edit kategori transaksi secara manual; transaksi tak berjaya dipecahkan ditanda "perlu semak".
5. Tambah transaksi manual (tunai).
6. Dashboard: jumlah masuk/keluar bulan ini, belanja ikut kategori, ikut akaun.
7. Matlamat simpanan: nama, sasaran, tarikh, progress, jumlah perlu simpan sebulan.
8. Tracker langganan: Claude, ChatGPT dll. — jumlah, tarikh renew.
9. Login (Supabase Auth, satu akaun).
10. PWA supaya boleh install di phone.

## Format notifikasi
Belum dikumpul. Tambah contoh sebenar di `docs/notification-samples.md` (kaburkan nombor akaun) sebelum tulis parser.

## Bukan dalam MVP
- Sambungan terus ke API bank
- iPhone
- Multi-user / jual sebagai produk
- Import PDF statement
- Kalkulator untung Grab, profit simpanan (fasa 2)

## Kejayaan
- 90%+ notifikasi transaksi dipecahkan dengan betul tanpa edit manual.
- Boleh jawab "bulan ni aku belanja berapa, kat mana" dalam 5 saat.
