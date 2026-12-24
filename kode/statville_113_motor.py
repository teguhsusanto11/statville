# StatVille 113 · Dari pohon keputusan ke gradient boosting: harga motor bekas (motornya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(113)

# %% 1 Kumpulkan data 600 motor bekas
def motor(n):
    umur = rng.uniform(0, 12, n); km = (umur * rng.uniform(3, 12, n)).clip(1); mesin = rng.choice([110, 125, 150], n); servis = rng.integers(0, 2, n)
    return np.column_stack([umur, km, mesin, servis]), (8 + .08 * (mesin - 110) + 12 * np.exp(-umur / 5) - .03 * km + 1.2 * servis + rng.normal(0, .8, n))
X, y = motor(600); XB, yB = motor(4000); fitur = ["umur", "km (ribu)", "mesin", "servis rutin"]
for a, b in ((0, 3), (3, 7), (7, 12)): p = (X[:, 0] >= a) & (X[:, 0] < b); print(f"umur {a}-{b:2d} tahun | {p.sum()} motor | rata-rata {y[p].mean():.1f} juta")

# %% 2 Metode dasar: satu pohon keputusan
def pohon(X, y, dalam):                          # belah di tempat yang paling mengecilkan selisih kuadrat
    if dalam == 0 or len(y) < 10: return y.mean()
    terbaik = (np.inf, 0, 0)
    for j in range(X.shape[1]):
        for c in np.unique(np.quantile(X[:, j], np.linspace(.05, .95, 19))):
            k = X[:, j] <= c; n = k.sum()
            if 5 <= n <= len(y) - 5: e = y[k].var() * n + y[~k].var() * (len(y) - n); terbaik = min(terbaik, (e, j, c))
    if terbaik[0] == np.inf: return y.mean()
    _, j, c = terbaik; k = X[:, j] <= c; return j, c, pohon(X[k], y[k], dalam - 1), pohon(X[~k], y[~k], dalam - 1)
def tebak(p, X):
    if not isinstance(p, tuple): return np.full(len(X), p)
    j, c, a, b = p; k = X[:, j] <= c; h = np.empty(len(X)); h[k] = tebak(a, X[k]); h[~k] = tebak(b, X[~k]); return h
rmse = lambda a, b: np.sqrt(((a - b) ** 2).mean()); P2 = pohon(X, y, 2)
print(f"\npertanyaan pertama: {fitur[P2[0]]} <= {P2[1]:.1f}?"); print("harga yang mungkin keluar:", *[f"{v:.1f}" for v in np.unique(tebak(P2, X))], "juta")
print("\nkedalaman | macam tebakan | meleset di data lama | meleset di motor baru")
for d in (1, 2, 4, 8): P = pohon(X, y, d); print(f"{d:9d} | {len(np.unique(tebak(P, X))):13d} | {rmse(tebak(P, X), y):20.2f} | {rmse(tebak(P, XB), yB):.2f}")

# %% 3 Hitungan tangan: empat motor
u, h = np.array([1, 3, 6, 9]), np.array([16., 13, 9, 6]); f = np.full(4, h.mean()); print(f"\nharga {h} | tebakan awal {f[0]:.0f}")
for t in (1, 2, 3):
    s = h - f; c = min((2, 4.5, 7.5), key=lambda c: round(s[u <= c].var() * (u <= c).sum() + s[u > c].var() * (u > c).sum(), 9)); ki, ka = s[u <= c].mean(), s[u > c].mean()
    f = f + .5 * np.where(u <= c, ki, ka); print(f"putaran {t}: sisa {s.round(2)} | umur <= {c}: {ki:+.2f}, lebih tua: {ka:+.2f} | tebakan baru {f.round(2)} | jumlah kuadrat sisa {((h - f) ** 2).sum():.1f}")

# %% 4 Metode pengembangan: gradient boosting
def dorong(X, y, XB, banyak=300, laju=.1, dalam=2):
    f, fB, jejak = np.full(len(y), y.mean()), np.full(len(XB), y.mean()), []
    for _ in range(banyak): p = pohon(X, y - f, dalam); f += laju * tebak(p, X); fB += laju * tebak(p, XB); jejak.append((rmse(f, y), rmse(fB, yB)))
    return fB, np.array(jejak)
fB, J = dorong(X, y, XB); print("\npohon ke- | meleset di data lama | meleset di motor baru")
for i in (1, 5, 20, 50, 100, 300): print(f"{i:9d} | {J[i - 1, 0]:20.2f} | {J[i - 1, 1]:.2f}")

# %% 5 Kalau langkahnya terlalu besar
print("\nlaju | meleset di motor baru setelah 20, 100, 300 pohon")
for l in (.02, .1, 1.): _, j = dorong(X, y, XB, laju=l); print(f"{l:4.2f} | {j[19, 1]:.2f}  {j[99, 1]:.2f}  {j[299, 1]:.2f}")

# %% 6 Tebak harga motormu
saya = np.array([[4, 30, 125, 1.]]); a = tebak(P2, saya)[0]
def harga(saya):
    f, g = np.full(len(y), y.mean()), y.mean()
    for _ in range(300): p = pohon(X, y - f, 2); f += .1 * tebak(p, X); g += .1 * tebak(p, saya)[0]
    return g
benar = 8 + .08 * 15 + 12 * np.exp(-4 / 5) - .03 * 30 + 1.2
print(f"\nmotor 4 tahun, 30 ribu km, 125 cc, servis rutin\nsatu pohon {a:.1f} juta | gradient boosting {harga(saya):.1f} juta | harga wajar yang ditanam {benar:.1f} juta")

plt.figure(figsize=(6.8, 3.6)); plt.plot(J[:, 0], color="#8DA9C4", label="data lama"); plt.plot(J[:, 1], color="#2563EB", lw=2.4, label="motor baru"); plt.axhline(min(rmse(tebak(pohon(X, y, d), XB), yB) for d in (2, 4, 8)), color="#F59E0B", ls="--", label="satu pohon terbaik"); plt.xlabel("banyak pohon"); plt.ylabel("meleset (juta)"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_113.png", dpi=110)
