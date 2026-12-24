# StatVille 109 · Dari rumus selang kepercayaan ke bootstrap: uang jajan sekampus (mahasiswanya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(109)

# %% 1 Tanya 30 mahasiswa
kampus = np.round(np.exp(rng.normal(np.log(35), .6, 12000))).clip(5, 400)      # ribu rupiah per hari
data = np.sort(rng.choice(kampus, 30, replace=False)).astype(int); print("jawaban (ribu rupiah):", *data); print(f"rata-rata {data.mean():.1f} | median {np.median(data):.0f}")

# %% 2 Metode dasar: selang kepercayaan dengan rumus
s = data.std(ddof=1); g = s / np.sqrt(30)
print(f"\nsimpangan baku {s:.1f} | galat baku {s:.1f} / akar 30 = {g:.1f}"); print(f"selang 95% untuk rata-rata: {data.mean():.1f} +- 2,05 x {g:.1f} = {data.mean() - 2.045 * g:.0f} sampai {data.mean() + 2.045 * g:.0f}")

# %% 3 Masalahnya: yang dicari median, dan datanya timpang
print(f"\ndi bawah rata-rata: {(data < data.mean()).sum()} dari 30 orang | paling besar {data.max()}, paling kecil {data.min()}"); print("rumus s / akar n berlaku untuk rata-rata, bukan untuk median")

# %% 4 Metode pengembangan: bootstrap
kecil = np.array([20, 25, 30, 40, 85]); print("\ncontoh lima orang:", *kecil, "| median", int(np.median(kecil)))
for i in range(4): u = np.sort(rng.choice(kecil, 5)); print(f"undian {i + 1}: {' '.join(map(str, u)):15s} | median {int(np.median(u))}")
B = np.median(rng.choice(data, (10000, 30)), axis=1); lo, hi = np.quantile(B, [.025, .975])
print(f"\n10.000 undian dari 30 jawaban: 95% median ada di {lo:.0f} sampai {hi:.0f} ribu"); print(f"median sekampus yang sebenarnya: {np.median(kampus):.0f} ribu")

# %% 5 Uji: ulangi surveinya 1.000 kali
def cakup(n, ulang=1000):
    k = 0
    for _ in range(ulang): x = rng.choice(kampus, n); q = np.quantile(np.median(rng.choice(x, (1000, n)), axis=1), [.025, .975]); k += q[0] <= np.median(kampus) <= q[1]
    return k / ulang
print("\nyang ditanya | selangnya memuat median sekampus")
for n in (5, 10, 30, 100): print(f"{n:12d} | {cakup(n):.0%}")

# %% 6 Batasnya: bootstrap tidak memperbaiki sampel yang pilih-pilih
geng = kampus[kampus >= 40]; x = rng.choice(geng, 30); q = np.quantile(np.median(rng.choice(x, (10000, 30)), axis=1), [.025, .975]); print(f"\nkalau yang ditanya cuma teman nongkrong di kafe: {q[0]:.0f} sampai {q[1]:.0f} ribu, padahal yang benar {np.median(kampus):.0f}")

plt.figure(figsize=(6.8, 3.6)); v, c = np.unique(B, return_counts=True); plt.bar(v, c, width=.5, color="#8DA9C4"); plt.axvspan(lo, hi, color="#2563EB", alpha=.12, label="selang 95%"); plt.axvline(np.median(kampus), color="#0F766E", lw=2.4, label="median sekampus"); plt.xlabel("median setiap undian (ribu rupiah)"); plt.ylabel("banyak undian"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_109.png", dpi=110)
