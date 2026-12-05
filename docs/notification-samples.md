# Contoh notifikasi

Teks sebenar dari phone (nama dan nombor akaun dikaburkan). Setiap contoh baru → tambah test di `lib/parsers/parsers.test.ts`.

Nota: contoh di bawah diambil dari skrin dan **terpotong** (`...`). App simpan teks penuh (big text). Bila app dah jalan, buka tab "Notifikasi", tekan lama dan kongsi teks penuh untuk ditambah di sini.

## Maybank (MAE)
App label: `MAE`

| Jenis | Title | Text |
|---|---|---|
| Transfer keluar | `Maybank2u: Transfer` | `You've transferred RM 150.00 to <NAMA PENERIMA>...` |

## AEON Bank
App label: `AEON Bank`

| Jenis | Title | Text |
|---|---|---|
| DuitNow masuk | `Anda telah menerima pindahan...` | `Anda telah menerima pindahan secara DuitNow sebanyak RM 150.00 pada 2026...` |
| Bukan transaksi | `Savings Pot kahwin sudah sedia` | `Tambahkan dana ke Savings Pot anda dan mula menabung hari ini.` |

## TNG
Belum ada contoh.

## Pindahan sendiri
Contoh di atas ialah satu transaksi: Maybank → AEON (RM150). Kedua-dua notifikasi mesti dipadankan sebagai **pindahan dalaman** (bukan belanja + pendapatan): jumlah sama, akaun sendiri, masa berdekatan (< 10 minit).
