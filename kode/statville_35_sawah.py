# StatVille 35 · Membaca sawah dari satelit: NDVI dan k tetangga terdekat
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import cross_val_score
rng = np.random.default_rng(35)
FASE = ["baru tanam", "tumbuh", "hijau penuh", "siap panen"]

# %% 1 Buat citra 100 x 100 piksel: 100 petak sawah, difoto dua kali (sebulan lalu dan hari ini)
petak = rng.integers(0, 4, (10, 10)); label = np.kron(petak, np.ones((10, 10), int))
#          merah, inframerah
SEKARANG = np.array([[.16, .28], [.09, .32], [.04, .45], [.16, .30]])
LALU     = np.array([[.18, .22], [.16, .28], [.07, .38], [.05, .44]])
foto = lambda tabel: np.clip(tabel[label] + rng.normal(0, .025, (100, 100, 2)), .01, 1)
kini, dulu = foto(SEKARANG), foto(LALU)
print("Piksel per fase:", dict(zip(FASE, np.bincount(label.ravel()).tolist())))

# %% 2 Hitung NDVI setiap piksel
ndvi = lambda f: (f[..., 1] - f[..., 0]) / (f[..., 1] + f[..., 0])
N1, N0 = ndvi(kini), ndvi(dulu)
print("\nFase         | NDVI sebulan lalu | NDVI hari ini")
for i, f in enumerate(FASE): print(f"{f:12s} | {N0[label == i].mean():17.2f} | {N1[label == i].mean():13.2f}")

# %% 3 Petugas mengecek 400 piksel, sisanya ditebak dari tetangga terdekat
contoh = rng.choice(10_000, 400, replace=False); y = label.ravel()
uji = np.setdiff1d(np.arange(10_000), contoh)
satu = N1.reshape(-1, 1); dua = np.c_[N1.ravel(), N0.ravel()]
print("\n  k | ketepatan (validasi silang)")
nilai = {k: cross_val_score(KNeighborsClassifier(k), dua[contoh], y[contoh], cv=5).mean() for k in [1, 5, 15, 45, 151]}
for k, v in nilai.items(): print(f"{k:3d} | {v:.1%}")
k = max(nilai, key=nilai.get); print("k terbaik:", k)

# %% 4 Gambar peta seluruh sawah
for nama, X in [("NDVI hari ini saja", satu), ("NDVI hari ini + bulan lalu", dua)]:
    m = KNeighborsClassifier(k).fit(X[contoh], y[contoh]); t = m.predict(X)
    print(f"{nama:27s}: {(t[uji] == y[uji]).mean():.1%} piksel benar")
    if X is satu: print("   piksel siap panen yang ditebak baru tanam:", f"{(t[uji][y[uji] == 3] == 0).mean():.0%}")

fig, ax = plt.subplots(1, 3, figsize=(9, 3.2)); cm = plt.matplotlib.colors.ListedColormap(["#C9B79C", "#8DA9C4", "#2563EB", "#F59E0B"])
ax[0].imshow(N1, cmap="Greys"); ax[0].set_title("NDVI hari ini"); ax[1].imshow(t.reshape(100, 100), cmap=cm, vmin=0, vmax=3); ax[1].set_title("peta tebakan")
im = ax[2].imshow(label, cmap=cm, vmin=-.5, vmax=3.5); ax[2].set_title("keadaan asli")
for a in ax: a.axis("off")
cb = fig.colorbar(im, ax=ax, ticks=range(4), shrink=.8); cb.ax.set_yticklabels(FASE, fontsize=8)
plt.savefig("grafik_35.png", dpi=110, bbox_inches="tight")
