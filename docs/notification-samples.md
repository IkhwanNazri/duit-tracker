# Contoh notifikasi

Teks sebenar dari phone (nama, nombor akaun dan rujukan dikaburkan). Setiap contoh baru → tambah test di `lib/parsers/parsers.test.ts` dan naikkan `PARSER_VERSION` bila parser berubah (app akan proses semula semua notifikasi).

Cara dapat contoh: app → Transaksi → "Notifikasi bank" → tekan lama → kongsi.

## Maybank (MAE)
App label: `MAE`

| Jenis | Title | Text | Status |
|---|---|---|---|
| Transfer keluar | `Maybank2u: Transfer` | `You've transferred RM 1.00 to <NAMA>'s TOUCH N GO eWALLET account ending ****<4 digit>. REF: <ref>` | ✅ |
| Duit masuk | `Maybank2u: Funds Received` | `You’ve just received RM 1.00 in your account ending ***<4 digit>. REF: <ref>` | ✅ |
| Kad / bil / QR | — | belum ada contoh | ❌ |

## AEON Bank
App label: `AEON Bank`

| Jenis | Title | Text | Status |
|---|---|---|---|
| DuitNow masuk | `Anda telah menerima pindahan...` | `Anda telah menerima pindahan secara DuitNow sebanyak RM 150.00 pada 2026...` (terpotong) | ✅ |
| Bayaran / keluar | `Bayaran berjaya` | `Anda telah membuat transaksi sebanyak RM 1.00 pada 06 Dec 2026, 12:07:36 AM.` | ✅ |
| Bukan transaksi | `Savings Pot kahwin sudah sedia` | `Tambahkan dana ke Savings Pot anda dan mula menabung hari ini.` | diabaikan |
| Masuk ke Savings Pot | — | belum ada contoh | ❌ |

## TNG eWallet
App label: `TNG eWallet`

| Jenis | Title | Text | Status |
|---|---|---|---|
| DuitNow keluar | `DuitNow Transfer is successful!` | `You have successfully transferred RM 1.00 to <NAMA TERPOTONG>.` | ✅ |
| Duit masuk | `You’ve received money!` | `<NAMA> has transferred RM 1.00 to you. Tap here to check the transaction details.` | ✅ |
| Bayaran merchant / QR / tol | — | belum ada contoh | ❌ |

## Pindahan sendiri
Pindahan antara akaun sendiri (cth. Maybank → TNG) ditanda `is_internal` dan tidak dikira dalam jumlah masuk/keluar bulanan:
- nama penerima/pembayar sama dengan "Nama penuh anda" (Tetapan di skrin Utama), atau
- keluar dari satu akaun dan masuk ke akaun lain dengan jumlah sama dalam 15 minit.
