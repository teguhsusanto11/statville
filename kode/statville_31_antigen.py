# StatVille 31 · Hasil tes positif belum tentu sakit: Teorema Bayes dan prevalensi
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(31)

# %% 1 Tentukan kemampuan tes, lalu tes 100.000 orang
SENS, SPES = 0.80, 0.97          # yang sakit terdeteksi 80%, yang sehat dinyatakan negatif 97%
def tes(sakit):
    peluang_positif = np.where(sakit, SENS, 1 - SPES)
    return rng.random(len(sakit)) < peluang_positif
sakit = rng.random(100_000) < 0.01          # 1 dari 100 orang benar-benar sakit
positif = tes(sakit)
print(f"Benar-benar sakit        : {sakit.sum():6d} orang")
print(f"Positif dan memang sakit : {(positif & sakit).sum():6d} orang")
print(f"Positif padahal sehat    : {(positif & ~sakit).sum():6d} orang")

# %% 2 Ulangi untuk tiga keadaan: jarang, cukup banyak, sedang mewabah
print("\nYang sakit | hasil positif | benar sakit bila positif (simulasi)")
hasil = {}
for prev in [0.01, 0.10, 0.30]:
    s = rng.random(100_000) < prev; p = tes(s)
    hasil[prev] = s[p].mean()
    print(f"{prev:10.0%} | {p.sum():13d} | {hasil[prev]:.1%}")

# %% 3 Cocokkan dengan rumus Bayes
def bayes(prev):
    return SENS * prev / (SENS * prev + (1 - SPES) * (1 - prev))
print("\nYang sakit | simulasi | rumus Bayes")
for prev in hasil:
    print(f"{prev:10.0%} | {hasil[prev]:8.1%} | {bayes(prev):.1%}")

# %% 4 Kalau yang positif dites sekali lagi?
awal = 0.01
setelah1 = bayes(awal)
setelah2 = bayes(setelah1)       # hasil tes pertama menjadi titik awal tes kedua
print(f"\nSebelum tes            : {awal:.1%}")
print(f"Setelah 1 kali positif : {setelah1:.1%}")
print(f"Setelah 2 kali positif : {setelah2:.1%}")

x = np.linspace(0.001, 0.5, 300)
plt.figure(figsize=(6, 3.5)); plt.plot(x * 100, bayes(x) * 100, color="#2563EB")
plt.scatter([p * 100 for p in hasil], [v * 100 for v in hasil.values()], color="#F59E0B", zorder=3, label="simulasi")
plt.xlabel("% orang yang benar-benar sakit"); plt.ylabel("% benar sakit bila positif"); plt.legend(); plt.tight_layout()
plt.savefig("grafik_31.png", dpi=110)
