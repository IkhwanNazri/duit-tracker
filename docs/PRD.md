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
2. `BankNotificationListenerService` (dalam app ini) tangkap notifikasi dari app yang padan (Maybank/MAE, AEON, TNG) dan simpan ke fail queue — jalan walaupun app ditutup.
3. Bila app dibuka / kembali ke depan / dapat event, JS ambil queue dan simpan teks mentah dalam SQLite.
4. Parser keluarkan: jumlah, arah (masuk/keluar), penerima/pembayar, kaedah, masa.
5. Auto-kategori ikut kata kunci (fasa seterusnya; boleh ubah manual).
6. Skrin utama papar data. Semua data kekal dalam phone.

## Fungsi MVP
1. Listener notifikasi native + skrin minta kebenaran "Notification access".
2. Parser Maybank, AEON, TNG + unit test guna contoh notifikasi sebenar.
3. Senarai transaksi (tapis ikut akaun, kategori, bulan).
4. Edit kategori transaksi secara manual; transaksi tak berjaya dipecahkan ditanda "perlu semak".
5. Tambah transaksi manual (tunai).
6. Dashboard: jumlah masuk/keluar bulan ini, belanja ikut kategori, ikut akaun.
7. Matlamat simpanan: nama, sasaran, tarikh, progress, jumlah perlu simpan sebulan.
8. Tracker langganan: Claude, ChatGPT dll. — jumlah, tarikh renew.
9. Tab "Notifikasi" untuk lihat teks mentah dan kongsi contoh (bantu tulis parser).
10. APK dibina melalui EAS Build, install terus di phone.

## Format notifikasi
Belum dikumpul. Tambah contoh sebenar di `docs/notification-samples.md` (kaburkan nombor akaun) sebelum tulis parser.

## Bukan dalam MVP
- Sambungan terus ke API bank
- iPhone
- Backend / sync ke cloud (data dalam phone sahaja)
- Multi-user / jual sebagai produk
- Import PDF statement
- Kalkulator untung Grab, profit simpanan (fasa 2)

## Kejayaan
- 90%+ notifikasi transaksi dipecahkan dengan betul tanpa edit manual.
- Boleh jawab "bulan ni aku belanja berapa, kat mana" dalam 5 saat.
