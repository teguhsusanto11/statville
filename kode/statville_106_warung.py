# StatVille 106 · Dari regresi linear ke Poisson ke binomial negatif: porsi warung (penjualannya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from math import lgamma
rng = np.random.default_rng(106)

# %% 1 Catat hujan dan porsi yang laku
hujan = np.round(rng.gamma(1.2, 2.2, 400).clip(0, 12), 1)                       # skala 0 (cerah) sampai 12 (hujan deras seharian)
porsi = rng.poisson(40 * np.exp(-.3 * hujan) * rng.gamma(5, 1 / 5, 400))         # ada hari ramai dan hari sepi yang tidak bisa dijelaskan hujan
for a, b, n in ((0, 1, "cerah"), (1, 4, "gerimis"), (4, 13, "hujan deras")):
    p = porsi[(hujan >= a) & (hujan < b)]; print(f"{n:12s} | {len(p):3d} hari | rata-rata {p.mean():4.1f} porsi | paling sedikit {p.min()}, paling banyak {p.max()}")

# %% 2 Metode dasar: regresi linear
X = np.column_stack([np.ones(400), hujan]); b = np.linalg.lstsq(X, porsi, rcond=None)[0]
print(f"\ntebakan = {b[0]:.1f} - {-b[1]:.1f} x hujan")
for h in (0, 5, 10): print(f"hujan {h:2d}: {b[0] + b[1] * h:5.1f} porsi")

# %% 3 Pengembangan pertama: regresi Poisson
c = np.array([np.log(porsi.mean()), 0.])
for _ in range(30): mu = np.exp(X @ c); c = c + np.linalg.solve(X.T @ (mu[:, None] * X), X.T @ (porsi - mu))
print(f"\ntebakan = exp({c[0]:.2f} - {-c[1]:.2f} x hujan)")
for h in (0, 5, 10): print(f"hujan {h:2d}: {np.exp(c[0] + c[1] * h):5.1f} porsi")

# %% 4 Masalah berikutnya: hari ramai terlalu ramai
mu = np.exp(X @ c); print("\ntebakan porsi | ragam menurut Poisson | ragam sebenarnya")
for a, d in ((0, 15), (15, 30), (30, 99)): p = (mu >= a) & (mu < d); print(f"{a:3d} - {d:2d}      | {mu[p].mean():21.0f} | {((porsi[p] - mu[p]) ** 2).mean():.0f}")

# %% 5 Pengembangan kedua: binomial negatif
def log_nb(y, m, r): return np.array([lgamma(v + r) - lgamma(r) - lgamma(v + 1) for v in y]) + r * np.log(r / (r + m)) + y * np.log(m / (r + m))
calon = np.arange(1, 30.1, .1); r = calon[np.argmax([log_nb(porsi, mu, k).sum() for k in calon])]; alfa = 1 / r
print(f"\nalfa = {alfa:.2f} | hari cerah: ragam = {np.exp(c[0]):.0f} + {alfa:.2f} x {np.exp(c[0]):.0f}^2 = {np.exp(c[0]) + alfa * np.exp(2 * c[0]):.0f}")
def siap(m, r=None, aman=.9):                    # porsi terkecil yang cukup untuk 90% hari
    y = np.arange(0, 400); p = np.exp(log_nb(y, m, r)) if r else np.exp(y * np.log(m) - m - np.array([lgamma(v + 1) for v in y])); return int(np.argmax(np.cumsum(p) >= aman))
print("besok     | tebakan | siapkan (Poisson) | siapkan (binomial negatif)")
for h, n in ((0, "cerah"), (3, "gerimis"), (8, "deras")): m = np.exp(c[0] + c[1] * h); print(f"{n:9s} | {m:7.0f} | {siap(m):17d} | {siap(m, r):10d}")

# %% 6 Uji pada 5.000 hari baru
h2 = rng.gamma(1.2, 2.2, 5000).clip(0, 12).round(1); y2 = rng.poisson(40 * np.exp(-.3 * h2) * rng.gamma(5, 1 / 5, 5000)); m2 = np.exp(c[0] + c[1] * h2)
tp, tn = {v: siap(v) for v in np.unique(m2)}, {v: siap(v, r) for v in np.unique(m2)}
print("\ncara menyiapkan   | hari yang kehabisan | sisa per hari")
for n, s in (("tebakan rata-rata", np.round(m2)), ("Poisson 90%", np.array([tp[v] for v in m2])), ("binomial neg. 90%", np.array([tn[v] for v in m2]))): print(f"{n:17s} | {(y2 > s).mean():19.0%} | {np.maximum(s - y2, 0).mean():.1f} porsi")

g = np.linspace(0, 12, 100); m = np.exp(c[0] + c[1] * g); plt.figure(figsize=(6.8, 3.8)); plt.plot(hujan, porsi, "o", ms=4, color="#9CA3AF"); plt.plot(g, b[0] + b[1] * g, "--", color="#13315C", label="regresi linear"); plt.plot(g, m, color="#2563EB", lw=2.6, label="rata-rata Poisson")
plt.plot(g, [siap(v) for v in m], ":", color="#F59E0B", lw=2, label="siapkan, Poisson 90%"); plt.plot(g, [siap(v, r) for v in m], color="#0F766E", lw=2, label="siapkan, binomial negatif 90%"); plt.axhline(0, color="#3A3A3A", lw=.8); plt.xlabel("hujan"); plt.ylabel("porsi laku"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_106.png", dpi=110)
