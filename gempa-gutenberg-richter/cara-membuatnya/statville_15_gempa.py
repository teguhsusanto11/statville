# StatVille 15 · Kenapa gempa kecil sering, gempa besar jarang: hukum Gutenberg-Richter
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(15)

# --- Langkah 1: Katalog gempa simulasi: 10 tahun, magnitudo >= 3 ---
b_asli = 1.0
n = 60000
mag = 3 + rng.exponential(1 / (b_asli * np.log(10)), n)   # GR = sebaran eksponensial
katalog = pd.DataFrame({"tahun": rng.integers(2016, 2026, n), "magnitudo": mag.round(1)})
print("Jumlah gempa per kelas magnitudo:")
print(pd.cut(katalog.magnitudo, [3, 4, 5, 6, 7, 9], right=False).value_counts().sort_index().to_string())

# --- Langkah 2: Hitung N(>= M) per tahun lalu ambil log10 ---
M = np.arange(3, 7.1, .1)
N = np.array([(katalog.magnitudo >= m).sum() / 10 for m in M])
ada = N > 0

# --- Langkah 3: Garis lurus di skala log: log10 N = a - b M ---
b, a = np.polyfit(M[ada & (M <= 6)], np.log10(N[ada & (M <= 6)]), 1)
print(f"\nHasil pencocokan: log10 N = {a:.2f} - {-b:.2f} M  (b asli = {b_asli})")
print("Artinya tiap naik 1 magnitudo, gempa jadi", f"{10 ** -b:.1f}", "kali lebih jarang")

# --- Langkah 4: Prakiraan: berapa gempa M>=7 per tahun, peluang minimal satu dalam 1 tahun ---
for m in [6, 7, 8]:
    lam = 10 ** (a + b * m)
    print(f"M>={m}: rata-rata {lam:7.3f} per tahun -> P(minimal 1 dalam setahun) = {1 - np.exp(-lam):.1%}")

plt.figure(figsize=(6, 4))
plt.semilogy(M[ada], N[ada], "o", ms=3, label="data simulasi")
plt.semilogy(M, 10 ** (a + b * M), "r-", label="garis Gutenberg-Richter")
plt.xlabel("magnitudo M"); plt.ylabel("gempa >= M per tahun (skala log)"); plt.legend()
plt.tight_layout(); plt.savefig("grafik_15.png", dpi=110)
