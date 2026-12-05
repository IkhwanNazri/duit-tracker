# Progress

Kemas kini fail ini di akhir setiap sesi: apa siap, apa seterusnya, isu terbuka.

## Siap
- [x] CLAUDE.md, PRD, PROGRESS
- [x] Tukar dari Next.js ke Expo (SDK 58) — app Android sahaja, data dalam SQLite
- [x] Modul native `modules/notification-listener`: service tangkap notifikasi bank → queue fail → JS ambil
- [x] Parser: Maybank transfer keluar, AEON DuitNow masuk (+ test). TNG belum ada contoh.
- [x] Skrin utama: ringkasan bulan ini, tab Transaksi, tab Notifikasi (mentah, tekan lama untuk kongsi, "Proses semula")
- [x] `eas.json` profil `preview` → APK
- [x] Disahkan di sini: test, typecheck, bundle JS, prebuild + autolink modul. **Kod Kotlin belum dicompile** (tiada Android SDK di sini) — build EAS pertama akan sahkan.

## Seterusnya
- [ ] Build APK pertama dengan EAS, install, beri "Notification access", uji dengan transaksi sebenar
- [ ] Baiki apa-apa ralat compile Kotlin dari log EAS
- [ ] Kumpul teks penuh notifikasi (tab Notifikasi → kongsi) → `docs/notification-samples.md` → laras parser
- [ ] Lebih contoh: Maybank (duit masuk, kad, bil), AEON (keluar, kad), TNG (semua)
- [ ] Padankan pindahan dalaman (Maybank → AEON jumlah sama, < 10 min) supaya tak dikira belanja
- [ ] Kategori auto + edit manual
- [ ] Tambah transaksi manual (tunai)
- [ ] Matlamat simpanan (Kahwin RM15k)
- [ ] Tracker langganan

## Isu terbuka
- Perlu sahkan setiap app bank hantar notifikasi untuk semua transaksi.
- Sesetengah phone (Xiaomi/Oppo/Vivo) matikan app di latar — mungkin perlu benarkan "Autostart" / buang had bateri untuk Duit Tracker.
- Kata kunci padanan app (`NotificationStore.DEFAULT_KEYWORDS`) mungkin perlu dilaras bila tahu nama pakej sebenar AEON.
