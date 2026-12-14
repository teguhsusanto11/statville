# StatVille 03 · Rating yang adil dengan rata-rata Bayes
import numpy as np
import pandas as pd

# --- Langkah 1: Siapkan data rating produk ---
produk = pd.DataFrame({
    "nama": ["Toko A", "Toko B", "Toko C", "Toko D"],
    "rata_rata": [4.9, 4.6, 5.0, 4.2],
    "n_ulasan": [12, 2300, 3, 850],
    "simpangan": [0.30, 0.70, 0.00, 0.90],
})

# --- Langkah 2: Hitung rentang ketidakpastian (95%) ---
# simpangan minimal 0,5: 3 ulasan bintang 5 belum berarti "pasti 5"
se = produk["simpangan"].clip(lower=0.5) / np.sqrt(produk["n_ulasan"])
produk["bawah"] = (produk["rata_rata"] - 1.96 * se).round(2)
produk["atas"] = (produk["rata_rata"] + 1.96 * se).clip(upper=5).round(2)

# --- Langkah 3: Tambahkan "ulasan bayangan" (rata-rata Bayes) ---
m = 4.3                          # rata-rata seluruh produk di platform
C = 50                           # bobot: 50 ulasan bayangan
n = produk["n_ulasan"]
produk["skor_bayes"] = ((C * m + n * produk["rata_rata"]) / (C + n)).round(2)

# --- Langkah 4: Urutkan ulang ---
print(f"Rata-rata semua produk m = {m:.2f}, C = {C}\n")
print(produk.sort_values("skor_bayes", ascending=False)
      [["nama", "rata_rata", "n_ulasan", "bawah", "atas", "skor_bayes"]]
      .to_string(index=False))
