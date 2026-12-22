# StatVille 63 · Kenapa temuan viral gagal diulang: p-hacking dan bias publikasi
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(63)

# %% 1 Lakukan 1.000 studi tentang sesuatu yang sebenarnya TIDAK berpengaruh
def studi(banyak, variabel, orang, efek=0):       # dua kelompok, beberapa hal yang diukur sekaligus
    a = rng.normal(efek, 1, (banyak, variabel, orang)); b = rng.normal(0, 1, (banyak, variabel, orang))
    return stats.ttest_ind(a, b, axis=2).pvalue, a.mean(2) - b.mean(2)
p, beda = studi(1000, 20, 20)
print("20 nilai p dari studi pertama:"); print(np.sort(p[0]).round(2).tolist())

# %% 2 Terbitkan hanya yang p < 0,05
satu = (p[:, 0] < .05).mean(); terbit = (p < .05).any(1)
print(f"\nKalau hanya 1 hal yang diukur   : {satu:.0%} studi 'berhasil'")
print(f"Kalau 20 hal diukur, pilih satu : {terbit.mean():.0%} studi 'berhasil' (rumus {1 - .95 ** 20:.0%})")

# %% 3 Ulangi setiap studi yang terbit, hanya untuk hal yang diumumkan
terbaik = p.argmin(1); klaim = np.abs(beda[np.arange(1000), terbaik])[terbit]
p2, beda2 = studi(int(terbit.sum()), 1, 100); arah = np.sign(beda[np.arange(1000), terbaik])[terbit]
ulang = beda2[:, 0] * arah
print(f"\nStudi terbit: {terbit.sum()} | berhasil diulang: {((p2[:, 0] < .05) & (ulang > 0)).mean():.0%}")
print(f"Rata-rata efek yang diumumkan: {klaim.mean():.2f} simpangan baku | saat diulang: {ulang.mean():.2f}")

# %% 4 Obatnya: umumkan rencana sejak awal, atau perketat batasnya
print("\nVariabel dicoba | lolos batas 0,05 | lolos batas 0,05 dibagi banyaknya variabel")
for k in [1, 3, 5, 10, 20]: print(f"{k:15d} | {(p[:, :k] < .05).any(1).mean():16.0%} | {(p[:, :k] < .05 / k).any(1).mean():.0%}")

fig, ax = plt.subplots(1, 2, figsize=(8, 3.2)); k = np.arange(1, 21)
ax[0].plot(k, (1 - .95 ** k) * 100, color="#2563EB", lw=2); ax[0].plot(k, [(p[:, :i] < .05).any(1).mean() * 100 for i in k], "o", ms=4, color="#13315C"); ax[0].set_xlabel("banyak hal yang diukur"); ax[0].set_ylabel("studi 'berhasil' (%)")
ax[1].hist(klaim, 20, color="#F59E0B", alpha=.8, label="yang diumumkan"); ax[1].hist(ulang, 20, color="#8DA9C4", alpha=.8, label="saat diulang"); ax[1].set_xlabel("besar efek (simpangan baku)"); ax[1].legend(fontsize=8)
plt.tight_layout(); plt.savefig("grafik_63.png", dpi=110)
