# Bubble Sort — Versi UAS Learning Analytics

Lanjutan dari prototype UTS. Fitur pembelajaran lama dipertahankan dan ditambahkan pencatatan Learning Analytics serta rekomendasi belajar berbasis hasil kuis.

## File penting

- `index.html` — tampilan multimedia interaktif.
- `script.js` — logika navigasi, simulasi, kuis, dan rekomendasi.
- `analytics.js` — pencatatan event dan pengiriman ke Google Apps Script.
- `config.js` — URL endpoint Google Apps Script.
- `GoogleAppsScript_Code.gs` — kode backend untuk menerima event dan membuat dashboard Google Sheets.
- `PANDUAN_INTEGRASI_LEARNING_ANALYTICS.md` — langkah konfigurasi dan pengujian.

## Menjalankan lokal

```bash
npm install
npm run dev
```

## Build untuk hosting statis

```bash
npm run build
```

Unggah isi folder `dist` ke hosting statis mengikuti alur hosting sebelumnya. Jika menggunakan GitHub Pages dengan Vite, pastikan proses build dijalankan dan folder hasil build yang dipublikasikan adalah `dist`.

Sebelum digunakan untuk pengumpulan data peserta, konfigurasi URL Web App pada `config.js` dan lakukan pengujian penerimaan data seperti dijelaskan pada panduan integrasi.
