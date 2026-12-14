# StatVille

Situs edukasi statistika dan AI bergaya coretan pensil. Setiap topik membongkar satu fenomena sehari-hari lewat satu konsep statistika atau machine learning.

## Menjalankan
Situs statis tanpa build. Buka `index.html` di browser, atau lewat GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

## Struktur
- `index.html` · beranda dengan 12 kartu topik dan filter
- `assets/` · `style.css`, `sv-common.js` (utilitas bersama), `sv-build.js` (tombol salin kode), logo, favicon
- Satu folder per topik, dengan dua bagian yang saling bertaut:
  - Bagian 1, cara kerjanya: `index.html` (Hook → Konteks → Isi → Demo → Kesimpulan → Aplikasi) dan `app.js` (demo interaktif)
  - Bagian 2, cara membuatnya: `cara-membuatnya/index.html` (Hook → Rencana → Persiapan → Langkah → Hasil → Asumsi → Kode lengkap) dan skrip Python yang bisa diunduh. Kode sudah dijalankan; keluaran di halaman adalah hasil aslinya.
- Topik:
  1. `feed-media-sosial/` · collaborative filtering
  2. `spam-naive-bayes/` · Naive Bayes
  3. `rating-bayes/` · ukuran sampel dan rata-rata Bayes
  4. `quick-count/` · sampling dan margin of error
  5. `chatgpt-kata-berikutnya/` · model bahasa
  6. `pengenalan-wajah/` · CNN dan embedding
  7. `transaksi-mencurigakan/` · z-score dan deteksi anomali
  8. `filter-ai-confusion-matrix/` · confusion matrix, precision, recall
  9. `spotify-kmeans/` · clustering K-means
  10. `maps-regresi/` · regresi linear
  11. `uji-ab-tiktok/` · uji A/B dan p-value
  12. `ai-gambar-difusi/` · model difusi
