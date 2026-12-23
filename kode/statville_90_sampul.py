# StatVille 90 · Multi-armed bandit: memilih gambar sampul film (penontonnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(90)

# %% 1 Tebakan setelah sedikit penonton
print("sampul | diputar | rata-rata tebakan | rentang 90%")
for nama, putar, lihat in [("A", 2, 20), ("B", 1, 5), ("C", 50, 1000)]:
    u = rng.beta(1 + putar, 1 + lihat - putar, 200_000); lo, hi = np.quantile(u, [.05, .95]); print(f"{nama:6s} | {putar:2d} / {lihat:4d} | {(1 + putar) / (2 + lihat):17.1%} | {lo:.1%} sampai {hi:.1%}")

# %% 2 Tiga cara membagi sampul kepada 20.000 penonton
asli = np.array([.04, .05, .08, .06])            # peluang film diputar untuk tiap sampul; aplikasi tidak tahu
def lomba(cara, n=20_000, ulang=200):            # 200 lomba dijalankan bersamaan
    S = np.zeros((ulang, 4)); L = np.zeros((ulang, 4)); r = np.arange(ulang)
    for t in range(n):
        if cara == "bagi rata 2.000 dulu": a = np.full(ulang, t % 4) if t < 2000 else (S / np.maximum(L, 1)).argmax(1)
        elif cara == "bagi rata terus": a = np.full(ulang, t % 4)
        else: a = rng.beta(1 + S, 1 + L - S).argmax(1)       # Thompson: undi satu tebakan per sampul, pakai yang tertinggi
        S[r, a] += rng.random(ulang) < asli[a]; L[r, a] += 1
    return S.sum(1), L[:, 2] / n
print("\nCara                 | film diputar | 10% lomba tersial | mendapat sampul terbaik"); H = {}
for c in ["bagi rata terus", "bagi rata 2.000 dulu", "bandit (Thompson)"]: s, b = lomba(c); H[c] = s; print(f"{c:20s} | {s.mean():12.0f} | {np.quantile(s, .1):17.0f} | {b.mean():.0%}")
print(f"{'kalau sudah tahu':20s} | {20_000 * .08:12.0f} | {"-":>17s} | 100%")

# %% 3 Ikuti satu lomba dari dekat
S = np.zeros(4); L = np.zeros(4); J = []; print("\nPenonton ke- | porsi A  B  C  D di 500 penonton terakhir")
for t in range(1, 5001):
    a = rng.beta(1 + S, 1 + L - S).argmax(); S[a] += rng.random() < asli[a]; L[a] += 1; J.append(a)
    if t in (500, 1000, 2000, 5000): print(f"{t:12d} | " + " ".join(f"{np.mean(np.array(J[-500:]) == i):4.0%}" for i in range(4)))

# %% 4 Dua kelompok penonton, dua sampul favorit
selera = np.array([[.09, .03, .05, .04], [.02, .04, .05, .10]])              # baris 0 suka komedi, baris 1 suka laga
def jalankan(pisah, n=20_000):
    S = np.zeros((2, 4)); L = np.zeros((2, 4)); jumlah = 0
    for t in range(n): g = rng.integers(2); k = g if pisah else 0; a = rng.beta(1 + S[k], 1 + L[k] - S[k]).argmax(); y = rng.random() < selera[g, a]; S[k, a] += y; L[k, a] += 1; jumlah += y
    return jumlah, L
for nama, p in [("satu sampul untuk semua", False), ("dipisah menurut selera", True)]: j, L2 = jalankan(p); print(("\n" if not p else "") + f"{nama:24s}: {j} kali diputar | sampul terbanyak: " + ", ".join("ABCD"[l.argmax()] for l in L2[:1 + p]))

J = np.array(J); plt.figure(figsize=(6.8, 3.7)); K = np.array([np.convolve(J == i, np.ones(200) / 200, "valid") for i in range(4)]) * 100
plt.stackplot(np.arange(200, 5001), K, colors=["#E5E9EE", "#C3CEDB", "#2563EB", "#8DA9C4"], labels=[f"sampul {n} ({p:.0%})" for n, p in zip("ABCD", asli)]); plt.xlabel("penonton ke-"); plt.ylabel("porsi yang ditampilkan (%)"); plt.legend(fontsize=8, loc="lower right"); plt.tight_layout(); plt.savefig("grafik_90.png", dpi=110)
