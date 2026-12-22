# StatVille 80 · Meta-analisis dan forest plot: menggabungkan 25 penelitian (simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(803)

# %% 1 Buat 25 penelitian tentang hal yang sama; kebanyakan kecil
k, efek, beda = 25, np.log(.90), .13             # risiko peminum kopi 0,90 kali; antarnegara sedikit berbeda
kasus = np.round(10 ** rng.uniform(1.4, 3.3, k)).astype(int); se = np.sqrt(4 / kasus)     # makin banyak kasus, makin kecil galatnya
y = rng.normal(efek, np.sqrt(se ** 2 + beda ** 2))
print("Studi | kasus | risiko relatif | rentang 95%")
for i in range(6): print(f"{i + 1:5d} | {kasus[i]:5d} | {np.exp(y[i]):14.2f} | {np.exp(y[i] - 1.96 * se[i]):.2f} sampai {np.exp(y[i] + 1.96 * se[i]):.2f}")

# %% 2 Judul berita dari tiap penelitian
print(f"\nTerlihat menurunkan risiko: {(y < 0).sum()} | terlihat menaikkan: {(y > 0).sum()}")
print(f"'Kopi menyehatkan' (seluruh rentang di bawah 1): {(y + 1.96 * se < 0).sum()} | 'kopi berbahaya' (di atas 1): {(y - 1.96 * se > 0).sum()} | tidak jelas: {(abs(y) <= 1.96 * se).sum()}")

# %% 3 Gabungkan dengan bobot: yang teliti lebih didengar
def gabung(y, se, tau2=0): w = 1 / (se ** 2 + tau2); m = (w * y).sum() / w.sum(); return m, 1 / np.sqrt(w.sum()), w / w.sum()
m, s, w = gabung(y, se); Q = (((y - m) / se) ** 2).sum(); W = 1 / se ** 2
tau2 = max(0, (Q - (k - 1)) / (W.sum() - (W ** 2).sum() / W.sum())); I2 = max(0, (Q - (k - 1)) / Q); m2, s2, w2 = gabung(y, se, tau2)
print(f"\nRata-rata biasa tanpa bobot : {np.exp(y.mean()):.3f}")
for nama, a, b in [("Efek tetap (fixed)", m, s), ("Efek acak (random)", m2, s2)]: print(f"{nama:28s}: {np.exp(a):.3f}, rentang 95% {np.exp(a - 1.96 * b):.3f} sampai {np.exp(a + 1.96 * b):.3f}")
print(f"Perbedaan antarstudi (I2): {I2:.0%} | bobot studi terbesar {w2.max():.0%}, terkecil {w2.min():.1%}")

# %% 4 Baca satu per satu menurut waktu terbit: kapan jawabannya berhenti bergoyang?
print("\nSetelah studi ke- | risiko gabungan | rentang 95%")
for j in [1, 2, 3, 5, 10, 15, 25]: a, b, _ = gabung(y[:j], se[:j], tau2); print(f"{j:17d} | {np.exp(a):15.2f} | {np.exp(a - 1.96 * b):.2f} sampai {np.exp(a + 1.96 * b):.2f}")

u = np.argsort(se)[::-1]; plt.figure(figsize=(6.4, 6))
for r, i in enumerate(u): c = "#2563EB" if y[i] + 1.96 * se[i] < 0 else "#F59E0B" if y[i] - 1.96 * se[i] > 0 else "#9CA3AF"; plt.plot(np.exp([y[i] - 1.96 * se[i], y[i] + 1.96 * se[i]]), [r, r], color=c, lw=1.6); plt.plot(np.exp(y[i]), r, "s", color=c, ms=3 + 28 * np.sqrt(w2[i]))
a, b = np.exp(m2 - 1.96 * s2), np.exp(m2 + 1.96 * s2); plt.fill([a, np.exp(m2), b, np.exp(m2)], [k + 1, k + .5, k + 1, k + 1.5], color="#13315C"); plt.axvline(1, color="#3A3A3A", lw=1); plt.xscale("log"); plt.xticks([.5, .7, 1, 1.5, 2], ["0,5", "0,7", "1", "1,5", "2"]); plt.minorticks_off(); plt.xlim(.3, 2.6); plt.gca().invert_yaxis()
plt.yticks([0, k - 1, k + 1], ["studi terkecil", "studi terbesar", "GABUNGAN"], fontsize=8); plt.xlabel("risiko relatif (di kiri 1 = risiko lebih rendah)"); plt.tight_layout(); plt.savefig("grafik_80.png", dpi=110)
