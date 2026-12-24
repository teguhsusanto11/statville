# StatVille 104 · Dari korelasi Pearson ke Spearman: jam belajar dan nilai (muridnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(104)

# %% 1 Catat jam belajar dan nilai delapan murid
jam = np.array([1, 2, 3, 4, 5, 6, 7, 8]); nilai = np.array([40, 58, 68, 74, 80, 78, 81, 82])
print("jam  :", *[f"{j:3d}" for j in jam]); print("nilai:", *[f"{n:3d}" for n in nilai])

# %% 2 Metode dasar: korelasi Pearson
def pearson(x, y): a, b = x - x.mean(), y - y.mean(); return (a * b).sum() / np.sqrt((a ** 2).sum() * (b ** 2).sum())
a, b = jam - jam.mean(), nilai - nilai.mean()
print(f"\nrata-rata jam {jam.mean():.1f}, rata-rata nilai {nilai.mean():.3f}")
print(f"r = {(a * b).sum():.1f} / akar({(a ** 2).sum():.0f} x {(b ** 2).sum():.1f}) = {pearson(jam, nilai):.2f}")

# %% 3 Masalahnya: kurvanya melandai, dan satu murid bisa mengubah segalanya
naik = np.diff(nilai); print("\ntambahan nilai tiap jam:", *naik)
j2, n2 = np.append(jam, 30), np.append(nilai, 83); print(f"ditambah murid yang belajar 30 jam: r turun dari {pearson(jam, nilai):.2f} menjadi {pearson(j2, n2):.2f}")

# %% 4 Metode pengembangan: korelasi Spearman
def peringkat(x): return np.array([(x < v).sum() + ((x == v).sum() + 1) / 2 for v in x])
def spearman(x, y): return pearson(peringkat(x), peringkat(y))
rj, rn = peringkat(jam), peringkat(nilai); d = rj - rn
print("\nperingkat jam  :", *rj.astype(int)); print("peringkat nilai:", *rn.astype(int)); print("selisih        :", *d.astype(int))
print(f"rho = 1 - 6 x {(d ** 2).sum():.0f} / (8 x 63) = {1 - 6 * (d ** 2).sum() / (8 * 63):.3f}")
print(f"ditambah murid 30 jam: rho = {spearman(j2, n2):.2f}")

# %% 5 Uji pada 300 murid dengan tiga pola
x, lama = rng.uniform(0, 12, 300), np.exp(rng.normal(1, .9, 300)).clip(0, 40)        # "lama": sebagian kecil murid belajar jauh lebih lama
pola = {"lurus": (x, 45 + 4 * x + rng.normal(0, 4, 300)), "melandai": (lama, 90 * lama / (lama + 1.5) + rng.normal(0, 2, 300)), "naik lalu turun": (x, 80 - 1.2 * (x - 6) ** 2 + rng.normal(0, 4, 300))}
print("\npola            | Pearson | Spearman")
for k, (x, y) in pola.items(): print(f"{k:15s} | {pearson(x, y):7.2f} | {spearman(x, y):8.2f}")

fig, ax = plt.subplots(1, 3, figsize=(8.4, 3), sharey=True)
for s, (k, x, y) in zip(ax, [(k, *v) for k, v in pola.items()]): s.plot(x, y, "o", ms=3, color="#2563EB", alpha=.6); s.set_title(f"{k}\nPearson {pearson(x, y):.2f}, Spearman {spearman(x, y):.2f}", fontsize=9); s.set_xlabel("jam belajar")
ax[0].set_ylabel("nilai"); plt.tight_layout(); plt.savefig("grafik_104.png", dpi=110)
