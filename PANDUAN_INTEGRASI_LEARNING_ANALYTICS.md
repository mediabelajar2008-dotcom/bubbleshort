# Panduan Integrasi Learning Analytics — Bubble Sort

Versi ini merupakan lanjutan prototype UTS yang sudah ada. Alur 6 layar, animasi, simulasi klik-balok, kuis 5 soal, refleksi, dan modal penyelesaian tetap dipertahankan. Fitur Learning Analytics ditambahkan melalui `analytics.js`, `config.js`, dan Google Apps Script.

## 1. Data yang dicatat

Gunakan kode peserta anonim, misalnya `BS001`, bukan nama lengkap atau nomor identitas pribadi.

| Kelompok data | Event / kolom utama | Kegunaan |
|---|---|---|
| Identitas sesi | `studentId`, `sessionId`, `session_started` | Mengelompokkan aktivitas setiap peserta dan sesi |
| Content Activity | `screen_open`, `screen_duration`, `module` | Melihat halaman yang dibuka dan lama waktu pada halaman |
| Simulation Activity | `simulation_select`, `simulation_compare`, `simulation_invalid_pair`, `simulation_hint_used`, `simulation_completed` | Melihat frekuensi perbandingan, pertukaran, kesalahan pasangan, penggunaan petunjuk, dan penyelesaian simulasi |
| Assessment | `quiz_answer`, `quiz_completed`, `attempt`, `score`, `isCorrect` | Melihat hasil kuis per soal, ketepatan jawaban, durasi, dan percobaan |
| Learning Progress | `screen_open`, `simulation_completed`, `quiz_completed`, `session_page_exit` | Melihat alur aktivitas dan penyelesaian bagian pembelajaran |
| Reflection / Interaction | `reflection_submitted` (hanya jumlah karakter) | Mencatat bahwa refleksi dikirim tanpa menyimpan isi refleksi di log analitik |

Waktu layar dihitung saat peserta berpindah layar, berpindah tab, atau meninggalkan halaman. Durasi merupakan indikator aktivitas pada browser, bukan bukti bahwa peserta selalu memperhatikan layar.

## 2. Siapkan Google Sheets

1. Buat spreadsheet Google Sheets baru, misalnya **Learning Analytics — Bubble Sort**.
2. Buka **Extensions > Apps Script** dari spreadsheet tersebut.
3. Hapus kode contoh, lalu salin seluruh isi file `GoogleAppsScript_Code.gs` ke editor Apps Script. ID spreadsheet sudah diisikan ke kode yang disertakan.
4. Simpan proyek, pilih fungsi `testSpreadsheetConnection`, lalu tekan **Run** dan berikan izin akses yang diminta. Jika berhasil, buka **Execution log** untuk melihat nama spreadsheet.
5. Setelah tes koneksi berhasil, pilih fungsi `setupLearningAnalytics`, lalu tekan **Run**. Fungsi ini membuat struktur sheet dan dashboard awal.
6. Kembali ke spreadsheet. Sheet berikut akan dibuat: `Log Aktivitas`, `Jawaban Kuis`, `Hasil Kuis`, `Dashboard`, `Analisis Soal`, dan `Rekap Peserta`.

## 3. Deploy Apps Script sebagai Web App

1. Di Apps Script, pilih **Deploy > New deployment**.
2. Pilih jenis deployment **Web app**.
3. **Execute as:** Me.
4. **Who has access:** Anyone (agar prototype statis dapat mengirim event tanpa login Google peserta). Pastikan spreadsheet tidak dibagikan publik.
5. Tekan **Deploy**, selesaikan otorisasi, kemudian salin URL Web App yang berakhiran `/exec`.

Catatan: endpoint publik dapat menerima kiriman data dari siapa pun yang mengetahui URL. Karena itu gunakan hanya kode peserta anonim dan data pembelajaran yang tidak sensitif. Jangan menaruh data pribadi siswa dalam payload. Batasi akses spreadsheet/dashboard hanya kepada pengajar yang berwenang.

## 4. Hubungkan prototype ke Apps Script

Buka file `config.js`, lalu isi `appsScriptUrl` dengan URL Web App:

```js
window.LEARNING_ANALYTICS_CONFIG = {
  appsScriptUrl: 'https://script.google.com/macros/s/ID_DEPLOYMENT/exec',
  projectName: 'Media Pembelajaran Bubble Sort',
  storageKey: 'bubbleSortLearningAnalyticsV1'
};
```

Jangan menaruh URL tersebut di bagian `script.js`; cukup ubah `config.js`. Simpan dan deploy ulang prototype sesuai proses hosting yang sebelumnya digunakan.

## 5. Cara membuat / memperbarui Dashboard

Setelah data masuk, buka spreadsheet dan pilih menu **Learning Analytics > Buat / Perbarui Dashboard**. Dashboard akan menghitung:

- jumlah peserta dan sesi yang tercatat;
- jumlah percobaan kuis, rata-rata nilai, dan tingkat kelulusan percobaan;
- jumlah simulasi yang selesai dan pasangan tidak valid;
- akurasi setiap soal;
- rekap percobaan per peserta;
- diagnostic sederhana untuk soal dengan akurasi terendah;
- rekomendasi topik yang perlu ditinjau.

Dashboard tidak otomatis menyatakan penyebab kesulitan. Soal dengan akurasi rendah adalah sinyal untuk memeriksa kembali materi, redaksi soal, jawaban peserta, dan konteks pembelajaran. Pengajar tetap menafsirkan data sebelum mengambil keputusan.

## 6. Pengujian sebelum dipakai peserta

1. Buka prototype melalui hosting/preview.
2. Masukkan kode anonim seperti `BS001`, lalu tekan **Mulai Belajar**.
3. Buka beberapa layar, pelajari konsep, masuk ke simulasi, gunakan petunjuk, lakukan perbandingan dan selesaikan larik.
4. Kerjakan seluruh soal kuis sampai hasil muncul. Coba satu kali pengulangan kuis dengan kode peserta yang sama.
5. Buka Google Sheets dan periksa apakah event masuk ke `Log Aktivitas`, jawaban masuk ke `Jawaban Kuis`, dan nilai masuk ke `Hasil Kuis`.
6. Pilih menu **Learning Analytics > Buat / Perbarui Dashboard**.

Jika `testSpreadsheetConnection` gagal, periksa apakah akun yang menjalankan Apps Script memiliki akses Editor ke spreadsheet. Jika `setupLearningAnalytics` gagal, buka **Executions** di Apps Script dan periksa pesan error lengkap. Jika data tidak masuk setelah deployment, periksa URL `/exec`, izin deployment, dan halaman **Executions**.

## 7. Mode tanpa Google Sheets

Jika `appsScriptUrl` dibiarkan kosong, prototype tetap dapat digunakan. Event hanya disimpan sementara di penyimpanan lokal browser (maksimal 500 event terakhir) dan tidak terkirim ke spreadsheet. Mode ini hanya untuk pengembangan/debugging, bukan pengumpulan data kelas.

## 8. Batas interpretasi

- Nilai progres navigasi menunjukkan aktivitas membuka bagian; bukan ukuran pemahaman 100%.
- Durasi layar bukan bukti peserta membaca atau memperhatikan seluruh waktu tersebut.
- Frekuensi klik atau banyaknya penggunaan petunjuk tidak otomatis berarti belajar lebih baik atau lebih buruk.
- Diagnosis penyebab kesalahan memerlukan peninjauan materi, bentuk soal, dan konteks peserta.
- Data analitik membantu keputusan pengajar, bukan menggantikan pertimbangan profesional pengajar.
