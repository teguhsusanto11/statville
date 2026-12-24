# StatVille

Situs edukasi statistika dan AI bergaya coretan pensil. Setiap topik membongkar satu fenomena sehari-hari lewat satu konsep statistika atau machine learning.

## Menjalankan
Situs statis tanpa build. Buka `index.html` di browser, atau lewat GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

## Struktur: satu template untuk semua topik
Semua topik memakai **dua halaman yang sama**. Isinya diganti sesuai topik yang dipilih lewat parameter `?t=<slug>`:

- `topik/index.html?t=<slug>` · bagian "cara kerjanya"
- `buat/index.html?t=<slug>` · bagian "cara membuatnya" (Python)

Kedua halaman memuat `assets/sv-render.js`, yang:
1. membaca `data/topik/<slug>.json`,
2. menyusun halaman dengan template di `TEMPLATES` (bawaan: `standar`, bisa diganti lewat kolom `"template"` di file data),
3. memuat demo interaktif `demo/<slug>.js` (bagian cara kerjanya) atau skrip `kode/<file>.py` (bagian cara membuatnya).

### Susunan halaman cara kerjanya (template `standar`)
01 Hook · 02 Konteks · 03 Intuisi (tanpa rumus) · 04 Bahasa statistika (istilah, ilustrasi, rumus, asumsi) · 05 Eksperimen (coba, tebak, jawaban, refleksi) · 06 Kesimpulan & aplikasi · 07 Cara membuatnya (tautan ke halaman Python).

### Folder
- `index.html` · beranda; kartu topik dibuat dari `data/topik.json`
- `topik/`, `buat/` · dua halaman template
- `data/topik.json` · daftar topik untuk kartu beranda
- `data/topik/<slug>.json` · seluruh isi satu topik (bagian `kerja` dan `buat`)
- `demo/<slug>.js` · demo interaktif per topik
- `kode/statville_*.py` · skrip Python lengkap; penanda `# %% n Judul` membagi skrip menjadi langkah di halaman
- `grafik/` · grafik hasil skrip
- `assets/` · `style.css`, `sv-render.js` (template), `sv-common.js` (utilitas demo), `sv-build.js`, logo, favicon
- `<slug>/` dan `<slug>/cara-membuatnya/` · halaman pengalih dari alamat lama ke alamat baru, supaya tautan lama tetap berfungsi

### Menambah topik baru
1. Tulis `data/topik/<slug>.json` (contoh: salin salah satu file yang ada).
2. Tambahkan `demo/<slug>.js` dan skrip di `kode/`.
3. Tambahkan satu entri di `data/topik.json`, termasuk `"tema"` (boleh lebih dari satu). Tema baru otomatis muncul di menu dropdown "Topik" di beranda, dan tautan `./?tema=<nama-tema>` langsung menampilkan tema itu. Kartu di beranda dan kedua halaman langsung tersedia, tanpa file HTML baru.
4. Jika topik butuh susunan halaman lain, tambahkan fungsi baru di `TEMPLATES.kerja` / `TEMPLATES.buat` di `assets/sv-render.js`, lalu isi `"template": "<nama>"` di file datanya.

## Topik
1. `feed-media-sosial` · collaborative filtering
2. `spam-naive-bayes` · Naive Bayes
3. `rating-bayes` · ukuran sampel dan rata-rata Bayes
4. `quick-count` · sampling dan margin of error
5. `chatgpt-kata-berikutnya` · model bahasa
6. `pengenalan-wajah` · CNN dan embedding
7. `transaksi-mencurigakan` · z-score dan deteksi anomali
8. `filter-ai-confusion-matrix` · confusion matrix, precision, recall
9. `spotify-kmeans` · clustering K-means
10. `maps-regresi` · regresi linear
11. `uji-ab-tiktok` · uji A/B dan p-value
12. `ai-gambar-difusi` · model difusi
13. `keranjang-belanja-asosiasi` · Aturan asosiasi: support, confidence, lift (ilmu pemasaran)
14. `tarif-ojol-poisson` · Distribusi Poisson dan peluang kekurangan driver (riset operasi)
15. `gempa-gutenberg-richter` · Hukum Gutenberg-Richter: log₁₀N = a − bM (geofisika)
16. `gps-filter-kalman` · Filter Kalman: tebak, timbang (Kalman gain), perbarui (fisika dan geodesi)
17. `mode-malam-kamera` · Rata-rata banyak pengukuran: noise turun σ/√n, median tahan pencilan (optik dan fotografi)
18. `aplikasi-tidur-hmm` · Hidden Markov Model + algoritma Viterbi (neurosains (ilmu tidur))
19. `peta-banjir-kde` · Kernel density estimation (KDE) dan bandwidth (geografi)
20. `detektor-teks-ai` · Stilometri, regresi logistik, false positive rate (ilmu sastra (stilometri))
21. `autocorrect-keyboard` · Jarak edit (Levenshtein) + frekuensi kata + letak tombol (linguistik)
22. `jam-pintar-pohon-keputusan` · Ekstraksi fitur + decision tree (indeks Gini) (kesehatan dan fisiologi olahraga)
23. `paylater-regresi-logistik` · Regresi logistik, fungsi sigmoid, rasio odds, AUC (ekonomi dan keuangan)
24. `kuis-kepribadian-pca` · Analisis komponen utama (PCA) dan variansi terjelaskan (psikologi (psikometri))
25. `hoaks-model-sir` · Model SIR dan angka reproduksi R0 (epidemiologi)
26. `saran-teman-graf` · Graf sosial, teman bersama, kemiripan Jaccard (sosiologi (analisis jaringan sosial))
27. `pengenal-lagu-fourier` · Transformasi Fourier, spektrogram, sidik jari pasangan puncak (fisika (gelombang dan bunyi))
28. `akun-bot-random-forest` · Random forest: banyak pohon, suara terbanyak (ilmu komunikasi dan politik)
29. `matchmaking-elo` · Rating Elo: peluang menang dan pembaruan skor (teori permainan dan olahraga (catur))
30. `kurva-lupa` · Kurva lupa R = e^(−t/S) dan pengulangan berjarak (pendidikan dan psikologi kognitif)
31. `tes-antigen-bayes` · Teorema Bayes dan prevalensi (kedokteran (epidemiologi klinis))
32. `makna-kata-embedding` · Word embedding: makna dari kata tetangga (linguistik (semantik))
33. `ulasan-palsu-tfidf` · Kemiripan teks TF-IDF dan pola waktu (hukum perlindungan konsumen)
34. `inflasi-indeks-harga` · Angka indeks tertimbang (Laspeyres) (ekonomi makro)
35. `sawah-ndvi-knn` · Indeks vegetasi NDVI dan k-nearest neighbors (pertanian (penginderaan jauh))
36. `baterai-exponential-smoothing` · Exponential smoothing: rata-rata yang pelan-pelan melupakan masa lalu (kimia (elektrokimia baterai))
37. `bus-bergerombol` · Paradoks waktu tunggu (inspection paradox) dan variansi (teknik transportasi)
38. `dna-leluhur-em` · Model campuran (mixture) dan algoritma EM (genetika)
39. `flu-overfitting` · Overfitting dan validasi silang (kesehatan masyarakat digital)
40. `xg-expected-goals` · Expected goals: peluang tiap tembakan dan nilai harapan (analitik olahraga)
41. `password-entropi` · Entropi: mengukur seberapa sulit sesuatu ditebak (kriptografi)
42. `hukum-benford` · Hukum Benford dan uji chi-kuadrat (akuntansi forensik)
43. `echo-chamber-opini` · Model opini berbasis agen (bounded confidence) (psikologi sosial)
44. `auto-enhance-histogram` · Histogram dan distribusi kumulatif (fotografi digital)
45. `rute-kurir-annealing` · Simulated annealing: mencari rute baik tanpa mencoba semua (logistik)
46. `investasi-random-walk` · Random walk, volatilitas, dan diversifikasi (ekonomi keuangan)
47. `utbk-irt` · Item Response Theory (IRT) (evaluasi pendidikan)
48. `youtube-hyperloglog` · HyperLogLog: menaksir dari kejadian yang langka (ilmu komputer)
49. `kualitas-udara-ar` · Autoregresi: hari ini mewarisi kemarin (ilmu lingkungan)
50. `jalan-lubang-dbscan` · DBSCAN: mengelompokkan titik yang berdesakan (teknik sipil)
51. `survei-pembobotan` · Pembobotan sampel dan house effect (ilmu politik (metode survei))
52. `kursi-sainte-lague` · Metode Sainte-Laguë, ambang batas, dan indeks Gallagher (kepemiluan)
53. `iklan-uplift` · Uplift modeling: mencari orang yang berubah karena iklan (komunikasi politik)
54. `sikap-dari-follow-svd` · Matriks follow dan SVD: menemukan satu poros tersembunyi (ilmu politik (pengukuran ideologi))
55. `kampanye-terkoordinasi` · Jaringan co-sharing dan deteksi komunitas (Louvain) (ilmu komunikasi (analisis jaringan))
56. `sentimen-leksikon` · Analisis sentimen berbasis leksikon dan bias representasi (ilmu politik (opini publik))
57. `scroll-hadiah-acak` · Hadiah acak (variable ratio) dan distribusi geometrik (psikologi perilaku)
58. `bias-konfirmasi` · Bias konfirmasi dalam pembaruan keyakinan Bayes (psikologi kognitif)
59. `like-pertama-polya` · Efek ikut-ikutan dan model guci Pólya (psikologi sosial)
60. `pola-hp-cusum` · Deteksi titik perubahan dengan CUSUM (psikologi klinis)
61. `takut-pesawat-risiko` · Risiko absolut, satuan pembanding, dan bias ketersediaan (psikologi risiko)
62. `grup-bystander` · Peluang minimal satu dan efek penonton (psikologi sosial)
63. `krisis-replikasi` · P-hacking, bias publikasi, dan replikasi (metodologi psikologi)
64. `paradoks-pertemanan` · Paradoks pertemanan dan pengambilan sampel yang berat sebelah (sosiologi (jaringan sosial))
65. `rasio-gini` · Kurva Lorenz dan rasio Gini (ekonomi pembangunan)
66. `ai-tidak-adil` · Bias data latih dan ukuran keadilan model (etika AI)
67. `ikatan-lemah-lowongan` · Ikatan lemah dan betweenness di jaringan (sosiologi (kekuatan ikatan lemah))
68. `tagar-model-ambang` · Model ambang Granovetter dan titik kritis (sosiologi gerakan sosial)
69. `survivorship-bias` · Survivorship bias dan pembobotan balik (sosiologi dan statistika)
70. `viral-regresi-rata-rata` · Regresi ke rata-rata (sosiologi (mobilitas dan keberuntungan))
71. `bmi-lemak-tubuh` · Indeks sebagai ukuran pengganti (proxy), korelasi, dan salah golongan (gizi klinis)
72. `risiko-relatif-nnt` · Risiko relatif, risiko absolut, dan number needed to treat (NNT) (farmasi dan uji klinis)
73. `gula-darah-auc` · Luas di bawah kurva (AUC), indeks glikemik, dan variasi antarindividu (endokrinologi (diabetes))
74. `harapan-hidup-kaplan-meier` · Analisis kesintasan (kurva Kaplan-Meier) dan data tersensor (onkologi)
75. `air-limbah-lag` · Korelasi silang dengan jeda waktu (lag) pada deret waktu (kesehatan lingkungan)
76. `antibiotik-seleksi` · Seleksi alam sebagai simulasi populasi stokastik (mikrobiologi)
77. `jadwal-obat-waktu-paruh` · Farmakokinetik: peluruhan eksponensial, waktu paruh, dan kadar tunak (farmakologi)
78. `vape-kasus-kontrol` · Studi kasus-kontrol, odds ratio, dan variabel perancu (epidemiologi)
79. `sepuluh-ribu-langkah` · Kurva dosis-respons: manfaat yang naik lalu mendatar (kedokteran olahraga)
80. `kopi-meta-analisis` · Meta-analisis dan forest plot (kedokteran berbasis bukti)
81. `sisa-waktu-download` · Rata-rata harmonik dan pendugaan dari data terbaru (jaringan komputer)
82. `qr-koreksi-galat` · Koreksi galat dan kode Reed-Solomon (teori informasi)
83. `foto-buram-jpeg` · Kompresi gambar: transformasi kosinus (DCT) dan kuantisasi (pengolahan citra)
84. `war-tiket-antrean` · Teori antrean: tingkat kesibukan dan hukum Little (riset operasi)
85. `earphone-filter-adaptif` · Filter adaptif dan algoritma LMS (akustik)
86. `robot-vacuum-peta` · Peta peluang (occupancy grid) dan pembaruan Bayes (robotika)
87. `mobil-otonom-cnn` · Jaringan saraf konvolusi (CNN) (visi komputer)
88. `asisten-suara-roc` · Kurva ROC dan pemilihan batas keputusan (teori deteksi sinyal)
89. `captcha-suara-mayoritas` · Suara mayoritas dan teorema juri Condorcet (komputasi manusia)
90. `sampul-film-bandit` · Multi-armed bandit dan Thompson sampling (teori keputusan)
91. `adu-penalti-teori-permainan` · Strategi campuran dan keseimbangan Nash (teori permainan)
92. `tuan-rumah-tanpa-penonton` · Difference-in-differences (ekonometrika)
93. `basket-lagi-panas` · Uji runtun (runs test) (psikologi olahraga)
94. `offside-var-ketidakpastian` · Ketidakpastian pengukuran (metrologi)
95. `juara-liga-monte-carlo` · Simulasi Monte Carlo (analitik olahraga)
96. `batas-lari-100-meter` · Teori nilai ekstrem (biomekanika)
97. `maraton-km-30` · Regresi titik patah (fisiologi olahraga)
98. `bulan-lahir-atlet` · Uji chi-square (pendidikan olahraga)
99. `pemain-murah-regresi` · Regresi berganda (ekonomi olahraga)
100. `kok-jatuh-di-garis` · Kuadrat terkecil (least squares) (fotogrametri)

Topik menu Metode (`metode/`, susunan: metode dasar, masalahnya, metode pengembangan):

101. `gaji-rata-rata-median` · Rata-rata → median (ekonomi tenaga kerja)
102. `program-diet-uji-t-berpasangan` · Uji t → uji t berpasangan (gizi)
103. `tiga-rute-anova` · Uji t → ANOVA (transportasi)
104. `jam-belajar-spearman` · Korelasi Pearson → Spearman (pendidikan)
105. `paket-telat-regresi-kuantil` · Regresi linear → regresi kuantil (logistik)
106. `warung-porsi-binomial-negatif` · Regresi linear → Poisson → binomial negatif (usaha kuliner)
107. `nilai-sekolah-multilevel` · Regresi → model multilevel (pendidikan)
108. `tiket-mudik-sarima` · ARIMA → SARIMA (transportasi)
109. `uang-jajan-bootstrap` · Rumus selang kepercayaan → bootstrap (survei)
110. `kursus-gaji-propensity` · Banding rata-rata → propensity score matching (ketenagakerjaan)
111. `nilai-tryout-cross-validation` · Satu kali bagi data → k-fold (pendidikan)
112. `harga-kos-ridge-lasso` · Regresi linear → ridge → lasso (properti)
113. `motor-bekas-gradient-boosting` · Pohon keputusan → gradient boosting (otomotif)
114. `mangga-matang-svm-kernel` · SVM linear → SVM kernel (pertanian)
115. `titik-kumpul-k-medoids` · K-means → k-medoids (logistik)
116. `lampu-tangga-jaringan-saraf` · Perceptron → jaringan saraf berlapis (kelistrikan rumah)
117. `turun-gunung-adam` · Gradient descent → momentum → Adam (pendakian)
118. `lupa-awal-cerita-lstm` · RNN → LSTM (bahasa dan ingatan)
119. `siapa-dia-attention` · Satu ingatan → attention (linguistik)
120. `jalan-tikus-q-learning` · Multi-armed bandit → Q-learning (logistik)
121. `gizi-34-provinsi-gtwmr` · Regresi linear → GWR → GTWR → GTWMR (kesehatan masyarakat)
