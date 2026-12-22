# StatVille 57 · Kenapa susah berhenti scroll: hadiah acak dan distribusi geometrik
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(57)

# %% 1 Buat dua aplikasi: video bagus teratur (setiap ke-10) dan acak (peluang 10%)
p = .10
teratur = np.arange(1, 100_001) % 10 == 0
acak = rng.random(100_000) < p
gambar = lambda a: "".join("★" if x else "·" for x in a[:60])
print("teratur:", gambar(teratur)); print("acak   :", gambar(acak))
print(f"Porsi video bagus: teratur {teratur.mean():.1%}, acak {acak.mean():.1%}")

# %% 2 Hitung berapa video yang ditonton sampai bertemu yang bagus
jarak = {n: np.diff(np.r_[-1, np.where(a)[0]]) for n, a in [("teratur", teratur), ("acak", acak)]}
print("\n        | rata-rata | tengah | 5% terlama lebih dari")
for n, j in jarak.items(): print(f"{n:7s} | {j.mean():9.1f} | {np.median(j):6.0f} | {np.percentile(j, 95):.0f}")

# %% 3 Sudah lama tidak bertemu yang bagus: apakah sebentar lagi muncul?
j = jarak["acak"]; print("\nSudah menonton tanpa hasil | peluang video berikutnya bagus")
for k in [0, 5, 10, 20]: print(f"{k:26d} | {(j == k + 1).sum() / (j > k).sum():.1%}  (rumus: {p:.0%})")

# %% 4 Video bagusnya habis. Setelah berapa video kita sadar?
print("\nPeluang | sadar kalau teratur | sadar kalau acak (kekeringan yang peluangnya < 5%)")
for q in [.05, .10, .20, .50]:
    print(f"{q:7.0%} | {int(round(1 / q)):13d} video | {int(np.ceil(np.log(.05) / np.log(1 - q))):10d} video")

plt.figure(figsize=(7, 3.3)); plt.hist(j, bins=np.arange(.5, 51), density=True, color="#8DA9C4", label="simulasi acak")
n = np.arange(1, 51); plt.plot(n, p * (1 - p) ** (n - 1), color="#2563EB", lw=2, label="rumus geometrik"); plt.axvline(10, color="#F59E0B", ls="--", label="rata-rata 10 video")
plt.xlabel("video sampai bertemu yang bagus"); plt.ylabel("peluang"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_57.png", dpi=110)
