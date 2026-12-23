# StatVille 87 · Jaringan saraf konvolusi: orang atau bukan? (gambarnya buatan, 24 x 16 piksel)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(87)

# %% 1 Satu filter digeser di atas gambar kecil
gambar = np.array([[0, 0, 9, 9, 0], [0, 0, 9, 9, 0], [0, 0, 9, 9, 0]]); tegak = np.array([[-1, 1], [-1, 1], [-1, 1]])
print("hasil filter tepi tegak:", [int((gambar[:, j:j + 2] * tegak).sum()) for j in range(4)])

# %% 2 Buat gambar jalan: orang, tiang, rambu, dan kotak
def contoh(orang, geser=3):
    g = np.zeros((24, 16)); r, c = 3 + rng.integers(0, 3), 8 + rng.integers(-geser, geser + 1); k = lambda a, b, d, e: g.__setitem__((slice(max(a, 0), b), slice(max(d, 0), max(e, 0))), 1)
    if orang: k(r, r+4, c-1, c+2); k(r+4, r+11, c-2, c+3); s = rng.integers(1, 4); k(r+11, r+18, c-s-1, c-s+1); k(r+11, r+18, c+s-1, c+s+1)   # kepala, badan, dua kaki
    else:
        j = rng.integers(3)
        if j == 0: k(r-2, r+18, c-1, c+1)                                    # tiang
        elif j == 1: k(r, r+6, c-3, c+4); k(r+6, r+18, c-1, c+1)             # rambu
        else: k(r+5, r+18, c-3, c+4)                                         # tong atau kotak
    return g * rng.uniform(.5, 1) + rng.normal(0, .25, g.shape)
def kumpulan(n, geser=3): y = rng.random(n) < .5; return np.array([contoh(o, geser) for o in y]), y.astype(float)
X, y = kumpulan(2000); U, yu = kumpulan(1000); print(f"\nlatihan {len(X)} gambar, uji {len(U)} gambar, orang {y.mean():.0%}")

# %% 3 Latih: 8 filter 5 x 5, ambil nilai terkuat per wilayah, lalu timbang
def petak(X): return np.lib.stride_tricks.sliding_window_view(X, (5, 5), (1, 2)).reshape(len(X), 20, 12, 25)
def maju(X, F, W, b):
    A = np.maximum(petak(X) @ F.T, 0); n = len(X)                            # geser filter, buang yang negatif
    B = A.reshape(n, 4, 5, 2, 6, 8).transpose(0, 1, 3, 5, 2, 4).reshape(n, 4, 2, 8, 30); m = B.argmax(-1); V = B.max(-1).reshape(n, -1)
    return A, m, V, 1 / (1 + np.exp(-(V @ W + b)))
F = rng.normal(0, .1, (8, 25)); W = rng.normal(0, .1, 64); b = 0.; print("\nputaran | benar di gambar latihan")
for ep in range(1, 13):
    u = rng.permutation(len(X))
    for s in range(0, len(X), 50):
        i = u[s:s + 50]; P = petak(X[i]); A, m, V, p = maju(X[i], F, W, b); e = (p - y[i]) / len(i)
        dV = (e[:, None] * W).reshape(-1, 4, 2, 8); dF = np.zeros_like(F); a, r, c, f = np.indices(m.shape); br, bk = r * 5 + m // 6, c * 6 + m % 6
        d = dV * (A[a, br, bk, f] > 0); np.add.at(dF, f.ravel(), (d[..., None] * P[a, br, bk]).reshape(-1, 25)); W -= .5 * V.T @ e; b -= .5 * e.sum(); F -= .5 * dF
    if ep in (1, 3, 6, 12): print(f"{ep:7d} | {((maju(X, F, W, b)[3] > .5) == y).mean():.1%}")

# %% 4 Ujian: gambar baru, gambar di pinggir, dan gambar gelap
Z = np.c_[X.reshape(len(X), -1), np.ones(len(X))]; v = np.linalg.solve(Z.T @ Z + 5 * np.eye(Z.shape[1]), Z.T @ (2 * y - 1))   # pembanding: menimbang piksel langsung
U2, y2 = kumpulan(1000, 5); print("\nUjian                | konvolusi | menimbang piksel")
for nama, G, t in [("gambar baru", U, yu), ("orangnya di pinggir", U2, y2), ("malam (redup 65%)", U * .35 + rng.normal(0, .2, U.shape), yu)]:
    pk = maju(G, F, W, b)[3] > .5; pp = np.c_[G.reshape(len(G), -1), np.ones(len(G))] @ v > 0; print(f"{nama:20s} | {(pk == t).mean():9.1%} | {(pp == t).mean():.1%}   (orang terlewat {(~pk[t == 1]).mean():.1%})")

f, A = plt.subplots(2, 8, figsize=(8.6, 4)); i1, i0 = np.where(yu == 1)[0][:4], np.where(yu == 0)[0][:4]
for ax, i in zip(A[0], [*i1, *i0]): ax.imshow(U[i], cmap="gray"); ax.set_title(f"orang {maju(U[i:i+1], F, W, b)[3][0]:.0%}", fontsize=8)
for ax, q in zip(A[1], F): ax.imshow(q.reshape(5, 5), cmap="RdBu", vmin=-abs(F).max(), vmax=abs(F).max())
for ax in A.ravel(): ax.set_xticks([]); ax.set_yticks([])
A[1][0].set_ylabel("filter hasil\nbelajar", fontsize=8); plt.tight_layout(); plt.savefig("grafik_87.png", dpi=110)
