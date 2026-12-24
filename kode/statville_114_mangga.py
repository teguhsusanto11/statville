# StatVille 114 · Dari SVM linear ke SVM kernel: mangga yang pas matangnya (mangganya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(114)

# %% 1 Ukur 300 mangga
def mangga(n):                                   # kekerasan dan warna kulit, skala 0 sampai 10
    X = np.column_stack([rng.uniform(0, 10, n), rng.uniform(0, 10, n)]); r = ((X[:, 0] - 5) / 2.8) ** 2 + ((X[:, 1] - 5.5) / 3.2) ** 2 + rng.normal(0, .12, n); return X, np.where(r < 1, 1, -1)
X, y = mangga(300); XB, yB = mangga(5000); print(f"pas matang {(y == 1).sum()}, tidak pas {(y == -1).sum()}"); print(f"kekerasan yang pas: {X[y == 1, 0].min():.1f} sampai {X[y == 1, 0].max():.1f}")

# %% 2 Metode dasar: SVM linear
def svm(K, y, C, putaran=200):                   # naikkan bobot satu mangga demi satu, dibatasi 0 sampai C
    a = np.zeros(len(y)); f = np.zeros(len(y)); K = K + 1
    for _ in range(putaran):
        for i in rng.permutation(len(y)): b = np.clip(a[i] + (1 - y[i] * f[i]) / K[i, i], 0, C); f += (b - a[i]) * y[i] * K[:, i]; a[i] = b
    return a
Z = lambda A: (A - 5) / 3; lin = lambda A, B: Z(A) @ Z(B).T; tepat = lambda K, a, X, y0: (np.where((K + 1) @ (a * y) > 0, 1, -1) == y0)
a1 = svm(lin(X, X), y, 1); t = tepat(lin(XB, X), a1, XB, yB); print(f"\nbenar {t.mean():.0%} | mangga pas yang dikenali {t[yB == 1].mean():.0%}")

# %% 3 Hitungan tangan: tujuh mangga di satu garis
k = np.array([1, 2, 4, 5, 6, 8, 9]); print("\nkekerasan      :", *k); print("label          :", *["x" if abs(v - 5) > 2 else "PAS" for v in k]); print("(kekerasan-5)^2:", *(k - 5) ** 2)

# %% 4 Metode pengembangan: kernel
def rbf(A, B, g): return np.exp(-g * ((Z(A)[:, None] - Z(B)[None]) ** 2).sum(2))
print("\nkemiripan dua mangga dengan kernel (gamma 1)")
for p, q in (([5, 5], [5, 6]), ([5, 5], [8, 5]), ([5, 5], [10, 10])): j = ((Z(np.array(p)) - Z(np.array(q))) ** 2).sum(); print(f"{p} dan {q}: jarak kuadrat {j:.2f} | exp(-{j:.2f}) = {np.exp(-j):.2f}")
a2 = svm(rbf(X, X, 1), y, 1); t = tepat(rbf(XB, X, 1), a2, XB, yB)
print(f"\nbenar {t.mean():.0%} | mangga pas yang dikenali {t[yB == 1].mean():.0%} | mangga penentu batas: {(a2 > 1e-6).sum()} dari 300")

# %% 5 Kalau gamma terlalu kecil atau terlalu besar
print("\ngamma | benar di 300 mangga lama | benar di 5.000 mangga baru")
for g in (.01, .1, 1, 10, 100): a = svm(rbf(X, X, g), y, 1, 60); print(f"{g:5g} | {tepat(rbf(X, X, g), a, X, y).mean():24.0%} | {tepat(rbf(XB, X, g), a, XB, yB).mean():.0%}")

s = np.linspace(0, 10, 120); G = np.array([[u, v] for v in s for u in s]); F = ((rbf(G, X, 1) + 1) @ (a2 * y)).reshape(120, 120); plt.figure(figsize=(5.6, 4.4)); plt.contourf(s, s, F, [-99, 0, 99], colors=["#F3F4F6", "#DBEAFE"]); plt.contour(s, s, F, [0], colors="#2563EB")
for v, c, n in ((1, "#2563EB", "pas matang"), (-1, "#F59E0B", "mentah atau kematangan")): plt.plot(*X[y == v].T, "o", ms=4, color=c, label=n)
plt.xlabel("kekerasan"); plt.ylabel("warna kulit"); plt.legend(fontsize=8, loc="lower right"); plt.tight_layout(); plt.savefig("grafik_114.png", dpi=110)
