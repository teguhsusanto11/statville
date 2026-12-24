# StatVille 110 · Dari membandingkan rata-rata ke propensity score matching: kursus dan gaji (orangnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(110)

# %% 1 Kumpulkan data 2.000 pekerja
n = 2000; rajin = rng.normal(5, 2, n).clip(0, 10); kerja = rng.uniform(0, 10, n)                    # nilai kerajinan 0-10, lama kerja 0-10 tahun
ikut = rng.random(n) < 1 / (1 + np.exp(-(-5.2 + .75 * rajin + .05 * kerja)))                         # makin rajin, makin mungkin ikut kursus
gaji = 2.5 + .5 * rajin + .2 * kerja + .5 * ikut + rng.normal(0, .8, n)                              # pengaruh kursus yang ditanam: 0,5 juta
for k, m in (("ikut kursus", ikut), ("tidak ikut", ~ikut)): print(f"{k:12s} | {m.sum():4d} orang | kerajinan {rajin[m].mean():.1f} | lama kerja {kerja[m].mean():.1f} tahun | gaji {gaji[m].mean():.1f} juta")

# %% 2 Metode dasar: bandingkan rata-rata
print(f"\nselisih gaji = {gaji[ikut].mean():.2f} - {gaji[~ikut].mean():.2f} = {gaji[ikut].mean() - gaji[~ikut].mean():.2f} juta")

# %% 3 Masalahnya: pesertanya memang berbeda
print("\nkerajinan | yang ikut kursus | gaji yang TIDAK ikut")
for a, b in ((0, 4), (4, 6), (6, 10.1)): p = (rajin >= a) & (rajin < b); print(f"{a:3.0f} - {b:2.0f}  | {ikut[p].mean():16.0%} | {gaji[p & ~ikut].mean():.1f} juta")

# %% 4 Metode pengembangan: hitung peluang ikut (propensity score)
X = np.column_stack([np.ones(n), rajin, kerja]); w = np.zeros(3)
for _ in range(25): p = 1 / (1 + np.exp(-X @ w)); w += np.linalg.solve(X.T @ ((p * (1 - p))[:, None] * X), X.T @ (ikut - p))
skor = 1 / (1 + np.exp(-X @ w)); print(f"\nskor = sigmoid({w[0]:.2f} + {w[1]:.2f} x kerajinan + {w[2]:.2f} x lama kerja)")

# %% 5 Carikan kembaran untuk setiap peserta
I, K = np.where(ikut)[0], np.where(~ikut)[0]; jarak = np.abs(skor[I][:, None] - skor[K][None]); j = jarak.argmin(1); dekat = jarak.min(1) < .02; I2, K2 = I[dekat], K[j[dekat]]
print("\npeserta (rajin, lama kerja, skor, gaji) | kembaran (rajin, lama kerja, skor, gaji)")
for a, b in list(zip(I2, K2))[:4]: print(f"{rajin[a]:4.1f} {kerja[a]:4.1f} {skor[a]:.2f} {gaji[a]:4.1f}                     | {rajin[b]:4.1f} {kerja[b]:4.1f} {skor[b]:.2f} {gaji[b]:4.1f}")
print(f"dapat kembaran: {len(I2)} dari {len(I)} peserta")
print(f"kerajinan setelah dipasangkan: {rajin[I2].mean():.1f} lawan {rajin[K2].mean():.1f}"); print(f"selisih gaji setelah dipasangkan: {(gaji[I2] - gaji[K2]).mean():.2f} juta (yang ditanam 0,50)")

# %% 6 Uji 200 dunia, dan satu hal yang tidak terukur
def dunia(sembunyi=0.):
    r = rng.normal(5, 2, n).clip(0, 10); k = rng.uniform(0, 10, n); h = rng.normal(0, 1, n); i = rng.random(n) < 1 / (1 + np.exp(-(-5.2 + .75 * r + .05 * k + sembunyi * h))); g = 2.5 + .5 * r + .2 * k + .5 * i + sembunyi * h + rng.normal(0, .8, n)
    X = np.column_stack([np.ones(n), r, k]); w = np.zeros(3)
    for _ in range(12): p = 1 / (1 + np.exp(-X @ w)); w += np.linalg.solve(X.T @ ((p * (1 - p))[:, None] * X), X.T @ (i - p))
    s = 1 / (1 + np.exp(-X @ w)); D = np.abs(s[i][:, None] - s[~i][None]); q = D.argmin(1); d = D.min(1) < .02
    return g[i].mean() - g[~i].mean(), (g[i][d] - g[~i][q[d]]).mean()
A = np.array([dunia() for _ in range(200)]); H = np.array([dunia(.7) for _ in range(200)])
print("\n                              | selisih mentah | setelah dipasangkan"); print(f"semua pembeda tercatat        | {A[:, 0].mean():14.2f} | {A[:, 1].mean():.2f}"); print(f"ada pembeda yang tidak dicatat | {H[:, 0].mean():13.2f} | {H[:, 1].mean():.2f}")

plt.figure(figsize=(6.8, 3.6)); b = np.linspace(0, 1, 30); plt.hist(skor[~ikut], b, color="#C3CEDB", label="tidak ikut"); plt.hist(skor[ikut], b, color="#2563EB", alpha=.55, label="ikut kursus"); plt.hist(skor[K2], b, histtype="step", color="#F59E0B", lw=2.2, label="kembaran terpilih"); plt.xlabel("peluang ikut kursus"); plt.ylabel("banyak orang"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_110.png", dpi=110)
