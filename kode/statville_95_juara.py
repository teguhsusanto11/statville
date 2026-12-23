# StatVille 95 · Simulasi Monte Carlo: apa juara liga selalu tim terbaik? (timnya fiktif)
from math import exp, factorial
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(95)

# %% 1 Satu laga: tim kuat rata-rata 1,8 gol, tim biasa 1,1 gol
P = lambda k, r: exp(-r) * r ** k / factorial(k)
menang = sum(P(a, 1.8) * P(b, 1.1) for a in range(12) for b in range(a)); seri = sum(P(a, 1.8) * P(a, 1.1) for a in range(12))
print(f"tim kuat menang {menang:.0%}, seri {seri:.0%}, kalah {1 - menang - seri:.0%} | poin rata-rata {3 * menang + seri:.2f} per laga")

# %% 2 Satu musim: 18 tim, 34 laga
n = 18; kuat = np.linspace(.32, -.32, n)         # tim 1 paling kuat, tim 18 paling lemah
def musim(rng, ulang, kuat, putaran=1):
    G = lambda a, b, r: rng.poisson(r * np.exp(a[None, :, None] - b[None, None, :]), (ulang, n, n)); poin = np.zeros((ulang, n)); selisih = np.zeros((ulang, n)); luar = ~np.eye(n, dtype=bool)
    for _ in range(putaran):
        H, A = G(kuat, kuat, 1.45) * luar, rng.poisson(1.15 * np.exp(kuat[None, None, :] - kuat[None, :, None]), (ulang, n, n)) * luar   # baris = tuan rumah, kolom = tamu
        poin += ((H > A) * 3 + (H == A) * luar).sum(2) + ((A > H) * 3 + (H == A) * luar).sum(1); selisih += (H - A).sum(2) + (A - H).sum(1)
    return poin, poin + selisih / 1000 + rng.random((ulang, n)) / 1e6                                                                  # poin sama: lihat selisih gol
p, u = musim(rng, 1, kuat); print("\nKlasemen satu musim: " + " | ".join(f"tim {i + 1}: {p[0, i]:.0f}" for i in np.argsort(-u[0])[:5]))

# %% 3 Putar ulang musimnya 10.000 kali
p, u = musim(rng, 10_000, kuat); juara = np.bincount(u.argmax(1), minlength=n) / len(u); print("\nTim | juara | poin rata-rata | 90% musim di antara")
for i in (0, 1, 2, 3, 5, 9): print(f"{i + 1:3d} | {juara[i]:5.1%} | {p[:, i].mean():14.1f} | {np.quantile(p[:, i], .05):.0f} sampai {np.quantile(p[:, i], .95):.0f}")
print(f"Juara bukan tim terbaik: {1 - juara[0]:.0%} musim")

# %% 4 Lebih banyak laga, atau sistem gugur?
print("\nCara menentukan juara    | tim terbaik juara"); s = [("liga, 34 laga", juara[0])]
for k in (3, 10): s.append((f"liga, {34 * k} laga", (musim(rng, 1500, kuat, k)[1].argmax(1) == 0).mean()))
def gugur(rng):                                  # 16 tim teratas, satu laga per babak, seri diundi lewat adu penalti
    T = rng.permutation(16)
    while len(T) > 1: a, b = T[::2], T[1::2]; d = kuat[a] - kuat[b]; g = rng.poisson(1.3 * np.exp(d)) - rng.poisson(1.3 * np.exp(-d)); T = np.where(g + (rng.random(len(a)) - .5) > 0, a, b)
    return T[0]
s.append(("piala, sistem gugur", np.mean([gugur(rng) == 0 for _ in range(5000)])))
for nama, x in s: print(f"{nama:24s} | {x:.0%}")

f, A = plt.subplots(1, 2, figsize=(8.4, 3.4)); A[0].bar(range(1, 11), juara[:10] * 100, color=["#2563EB"] + ["#C3CEDB"] * 9); A[0].set_xlabel("urutan kekuatan sebenarnya"); A[0].set_ylabel("juara (% musim)"); A[0].set_xticks(range(1, 11))
for i, c in [(0, "#2563EB"), (3, "#F59E0B")]: A[1].hist(p[:, i], np.arange(30, 95, 2), color=c, alpha=.6, label=f"tim {i + 1}")
A[1].set_xlabel("poin akhir musim"); A[1].set_yticks([]); A[1].legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_95.png", dpi=110)
