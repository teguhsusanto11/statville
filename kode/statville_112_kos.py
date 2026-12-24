# StatVille 112 · Dari regresi linear ke ridge ke lasso: harga kos (kosnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(112)

# %% 1 Kumpulkan data 50 kos dengan 30 faktor
nama = ["luas kamar", "dekat kampus", "kamar mandi dalam", "AC", "wifi"] + [f"faktor sepele {i}" for i in range(1, 26)]     # warna cat, arah pintu, dan sejenisnya
asli = np.array([200, 150, 180, 160, 60] + [0] * 25)                                    # pengaruh sebenarnya, ribu rupiah per satu simpangan baku
def kos(n): X = rng.normal(0, 1, (n, 30)); X[:, 3] = .6 * X[:, 2] + .8 * X[:, 3]; return X, 1200 + X @ asli + rng.normal(0, 200, n)
X, y = kos(50); XB, yB = kos(5000); m = y.mean(); Xc, yc = X - X.mean(0), y - m
print(f"50 kos, {X.shape[1]} faktor | harga rata-rata {m:.0f} ribu")

# %% 2 Metode dasar: regresi linear
meleset = lambda b, X, y: np.sqrt(((y - m - (X - Xm) @ b) ** 2).mean()); Xm = X.mean(0)
ols = np.linalg.solve(Xc.T @ Xc, Xc.T @ yc)
print(f"\nmeleset di 50 kos yang dipelajari: {meleset(ols, X, y):.0f} ribu\nmeleset di kos baru              : {meleset(ols, XB, yB):.0f} ribu")
u = 5 + np.argsort(-np.abs(ols[5:]))[:3]; print("faktor sepele yang dianggap penting:", ", ".join(f"{nama[i]} ({ols[i]:+.0f})" for i in u))

# %% 3 Hitungan tangan: satu faktor, tiga cara
print("\nfaktor | regresi linear | ridge | lasso      (penalti 10, jumlah x kuadrat 10)")
for n, xy in (("penting", 40), ("sepele", 6)): print(f"{n:7s} | {xy / 10:14.1f} | {xy / 20:5.1f} | {np.sign(xy) * max(abs(xy) - 10, 0) / 10:5.1f}")

# %% 4 Pengembangan pertama: ridge
ridge = lambda X, y, l: np.linalg.solve(X.T @ X + l * np.eye(30), X.T @ y)
print("\npenalti | meleset di kos baru | pengaruh yang tersisa (bukan nol)")
for l in (0, 5, 20, 80, 320): b = ridge(Xc, yc, l); print(f"{l:7d} | {meleset(b, XB, yB):19.0f} | {(np.abs(b) > 1e-6).sum()}")

# %% 5 Pengembangan kedua: lasso
def lasso(X, y, l, ulang=300):
    b = np.zeros(X.shape[1]); s = (X ** 2).sum(0); r = y.copy()
    for _ in range(ulang):
        for j in range(len(b)): r += X[:, j] * b[j]; c = X[:, j] @ r; b[j] = np.sign(c) * max(abs(c) - l, 0) / s[j]; r -= X[:, j] * b[j]
    return b
print("\npenalti | meleset di kos baru | pengaruh yang tersisa (bukan nol)")
for l in (0, 500, 1500, 3000, 6000): b = lasso(Xc, yc, l); print(f"{l:7d} | {meleset(b, XB, yB):19.0f} | {(np.abs(b) > 1e-6).sum()}")

# %% 6 Pilih penalti dengan 5-fold, lalu bandingkan
bag = np.array_split(rng.permutation(50), 5)
def cv(cara, l):
    e = 0
    for g in bag: a = np.setdiff1d(np.arange(50), g); mx, my = X[a].mean(0), y[a].mean(); b = cara(X[a] - mx, y[a] - my, l); e += ((y[g] - my - (X[g] - mx) @ b) ** 2).sum()
    return e
lr = min((2, 5, 10, 20, 40, 80), key=lambda l: cv(ridge, l)); cepat = lambda X, y, l: lasso(X, y, l, 80); ll = min((500, 1000, 1500, 2000, 3000), key=lambda l: cv(cepat, l))
R, L = ridge(Xc, yc, lr), lasso(Xc, yc, ll); print(f"\npenalti terpilih: ridge {lr}, lasso {ll}")
print("faktor            | sebenarnya | linear | ridge | lasso")
for i in range(5): print(f"{nama[i]:17s} | {asli[i]:10d} | {ols[i]:6.0f} | {R[i]:5.0f} | {L[i]:5.0f}")
print(f"faktor sepele yang masih dipakai: linear {(np.abs(ols[5:]) > 1e-6).sum()}, ridge {(np.abs(R[5:]) > 1e-6).sum()}, lasso {(np.abs(L[5:]) > 1e-6).sum()} dari 25"); print(f"meleset di kos baru: linear {meleset(ols, XB, yB):.0f}, ridge {meleset(R, XB, yB):.0f}, lasso {meleset(L, XB, yB):.0f} ribu")

plt.figure(figsize=(7.2, 3.6)); i = np.arange(30)
for g, (b, c, n) in enumerate(((ols, "#F59E0B", "linear"), (R, "#8DA9C4", "ridge"), (L, "#2563EB", "lasso"))): plt.bar(i + (g - 1) * .28, b, .28, color=c, label=n)
plt.axvline(4.5, color="#3A3A3A", ls=":"); plt.xlabel("faktor (5 pertama memang berpengaruh)"); plt.ylabel("pengaruh (ribu rupiah)"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_112.png", dpi=110)
