# StatVille 40 · Expected goals: nilai harapan dari setiap tembakan
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(40)

# %% 1 Kumpulkan 5.000 tembakan: jarak dan lebar sudut ke gawang
def ciri(x, y):                                   # x = jarak dari garis gawang, y = geser ke samping (meter)
    jarak = np.hypot(x, y)
    sudut = np.degrees(np.arctan2(7.32 * x, x**2 + y**2 - 3.66**2)) % 180
    return np.c_[jarak, sudut]
x, y = rng.gamma(4, 3.6, 5000) + 2, rng.normal(0, 7, 5000)
X = ciri(x, y)
peluang_asli = 1 / (1 + np.exp(-(-1.6 - .09 * X[:, 0] + .035 * X[:, 1])))
gol = rng.random(5000) < peluang_asli
print(f"{gol.sum()} gol dari 5.000 tembakan ({gol.mean():.1%})")
for a, b in [(0, 8), (8, 16), (16, 25), (25, 60)]:
    z = (X[:, 0] >= a) & (X[:, 0] < b); print(f"  jarak {a:2d}-{b:2d} m: {gol[z].mean():5.1%} jadi gol")

# %% 2 Ajari model menebak peluang gol
m = LogisticRegression(max_iter=1000).fit(X, gol)
xg = lambda x, y: m.predict_proba(ciri(np.array(x, float), np.array(y, float)))[:, 1]
print("\nPeluang gol menurut model:")
for nama, a, b in [("depan gawang, 6 m", 6, 0), ("titik penalti, 11 m", 11, 0), ("samping, 11 m", 6, 9.2), ("luar kotak, 25 m", 25, 0)]:
    print(f"  {nama:20s}: {xg([a], [b])[0]:.2f}")

# %% 3 Jumlahkan peluang dalam satu pertandingan yang berakhir 1-2
A = xg([7, 9, 11, 12, 10, 14, 16, 8, 13, 18, 15, 12], [1, 4, 2, 5, 6, 0, 3, 7, 1, 2, 5, 8])     # tim A: banyak, dari dekat
B = xg([24, 28, 11, 30, 13], [3, 6, 2, 0, 5])                                              # tim B: sedikit, dari jauh
print(f"\nTim A: {len(A)} tembakan, xG {A.sum():.2f}, gol 1"); print(f"Tim B: {len(B)} tembakan, xG {B.sum():.2f}, gol 2")

# %% 4 Mainkan ulang pertandingan itu 10.000 kali
ga = (rng.random((10_000, len(A))) < A).sum(1); gb = (rng.random((10_000, len(B))) < B).sum(1)
print(f"\nTim A menang {np.mean(ga > gb):.0%}, seri {np.mean(ga == gb):.0%}, Tim B menang {np.mean(ga < gb):.0%}")
print(f"Skor tepat 1-2 terjadi di {np.mean((ga == 1) & (gb == 2)):.1%} ulangan")

gx, gy = np.meshgrid(np.linspace(-20, 20, 120), np.linspace(1, 32, 100))
plt.figure(figsize=(5.5, 4.2)); plt.contourf(gx, gy, xg(gy.ravel(), gx.ravel()).reshape(gx.shape), levels=[0, .03, .06, .1, .2, .3, .5, 1], cmap="Blues")
plt.colorbar(label="peluang gol"); plt.plot([-3.66, 3.66], [1, 1], color="#F59E0B", lw=5); plt.gca().invert_yaxis()
plt.xlabel("geser ke samping (m)"); plt.ylabel("jarak dari gawang (m)"); plt.tight_layout(); plt.savefig("grafik_40.png", dpi=110)
