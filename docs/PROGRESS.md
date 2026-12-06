# Progress

Kemas kini fail ini di akhir setiap sesi: apa siap, apa seterusnya, isu terbuka.

## Siap
- [x] CLAUDE.md, PRD, PROGRESS
- [x] Expo SDK 58, Android sahaja, data dalam SQLite
- [x] Modul native `modules/notification-listener` (build EAS pertama 5 Dis 2026 OK; diuji di phone — notifikasi Maybank, AEON, TNG ditangkap)
- [x] Parser v2 dari contoh sebenar: Maybank keluar/masuk, AEON DuitNow masuk + "Bayaran berjaya", TNG DuitNow keluar/masuk (+ test)
- [x] Proses semula automatik bila `PARSER_VERSION` naik
- [x] Pindahan sendiri: padanan pasangan (15 min) + nama pemilik (Tetapan); tak dikira dalam jumlah bulanan
- [x] Sasaran simpanan/hutang: kira perlu sebulan, baki, bulan tinggal; tambah manual; auto-link guna kata kunci notifikasi
- [x] Kalkulator USD → RM: kadar terkini (open.er-api.com) + simpan offline + caj bank %
- [x] UI v3 ikut gaya app Sistem Pegawai Bertugas: header gradient biru, kad gradient, ikon, nav terapung + butang tengah, font Plus Jakarta Sans
- [x] Kad baki boleh slide (Maybank / AEON / TNG) dengan butang edit baki; baki dikemas kini auto dari notifikasi
- [x] Sasaran gaya Savings Pot AEON: gambar (emoji), grid kad, sheet butiran

- [x] Tracker langganan (Simpanan → Langganan): USD/RM, bulanan/tahunan, kos sebulan dalam RM, peringatan sehari sebelum & hari renew
- [x] EAS Update (OTA) + workflow publish setiap push ke main; butang "Semak kemas kini" di Tetapan

## Seterusnya
- [ ] Build APK baru sekali (expo-updates + expo-notifications native) — lepas ini perubahan JS sampai melalui OTA
- [ ] Sahkan workflow EAS jalan selepas push (expo.dev → Workflows)
- [ ] Build APK baru (preview) dan uji UI v3 di phone (belum dilihat secara visual — semak susun atur di skrin sebenar)
- [ ] Contoh notifikasi Savings Pot AEON (masuk/keluar pot) → parser + auto-link sasaran
- [ ] Contoh lain: Maybank kad/bil/QR, TNG bayaran merchant/tol
- [ ] Kategori auto + edit manual
- [ ] Tambah transaksi manual (tunai)

## Isu terbuka
- Play Protect sekat APK luar Play Store yang minta akses notifikasi; perlu matikan Play Protect sementara + "Allow restricted settings". Jangka panjang: Play Console internal testing.
- ColorOS: hidupkan "Allow background usage" untuk Duit Tracker.
- Pindahan sendiri berasaskan pasangan boleh tersilap jika orang lain hantar jumlah sama dalam 15 minit (jarang).
