# StatVille 103 · Dari uji t ke ANOVA: tiga rute ke kantor (waktu tempuhnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(103)

# %% 1 Coba tiap rute lima hari
rute = {"tol": np.array([40, 42, 44, 41, 43]), "jalan utama": np.array([45, 47, 44, 46, 48]), "lewat gang": np.array([43, 45, 42, 44, 46])}
for nama, x in rute.items(): print(f"{nama:12s} {x} rata-rata {x.mean():.0f} menit")

# %% 2 Metode dasar: uji t untuk setiap pasangan
def t_dua(a, b): return (a.mean() - b.mean()) / np.sqrt((a.var(ddof=1) + b.var(ddof=1)) / 2 * 2 / len(a))
nama = list(rute); print("\npasangan                  |  selisih |    t  | batas 2,31")
for i in range(3):
    for j in range(i + 1, 3):
        a, b = rute[nama[i]], rute[nama[j]]; t = t_dua(a, b); print(f"{nama[i] + ' - ' + nama[j]:25s} | {a.mean() - b.mean():+4.0f} mnt | {t:5.2f} | {'beda' if abs(t) > 2.306 else 'belum tentu'}")

# %% 3 Masalahnya: makin sering menguji, makin sering tertipu
print("\nrute | pasangan | ada yang tampak beda padahal semua sama")
for k in (2, 3, 5, 8):
    X = rng.normal(44, 3, (20000, k, 5)); m, v = X.mean(2), X.var(2, ddof=1); salah = np.zeros(20000, bool)
    for i in range(k):
        for j in range(i + 1, k): salah |= np.abs(m[:, i] - m[:, j]) / np.sqrt((v[:, i] + v[:, j]) / 5) > 2.306
    print(f"{k:4d} | {k * (k - 1) // 2:8d} | {salah.mean():.0%}")

# %% 4 Metode pengembangan: ANOVA
D = np.array(list(rute.values())); k, n = D.shape; besar = D.mean()
antar = n * ((D.mean(1) - besar) ** 2).sum(); dalam = ((D - D.mean(1, keepdims=True)) ** 2).sum()
F = (antar / (k - 1)) / (dalam / (k * n - k))
print(f"\nrata-rata semua {besar:.0f} | antar rute {antar:.0f} | di dalam rute {dalam:.0f}")
print(f"F = ({antar:.0f} / {k - 1}) / ({dalam:.0f} / {k * n - k}) = {F:.1f}")
acak = np.array([(lambda P: (n * ((P.mean(1) - besar) ** 2).sum() / 2) / (((P - P.mean(1, keepdims=True)) ** 2).sum() / 12))(rng.permutation(D.ravel()).reshape(k, n)) for _ in range(20000)])
print(f"label rute dikocok 20.000 kali: F sebesar itu muncul {(acak >= F - 1e-9).mean():.1%} | rumus F: {(1 + 2 * F / 12) ** -6:.1%}")

# %% 5 Lanjutkan: rute mana yang beda?
Z = rng.normal(0, 1, (40000, 3, 5)); q = np.quantile(np.ptp(Z.mean(2), 1) / np.sqrt(Z.var(2, ddof=1).mean(1) / 5), .95); batas = q * np.sqrt(dalam / 12 / n)
print(f"\nbatas beda yang adil untuk tiga pasangan (Tukey): {batas:.1f} menit")
for i in range(3):
    for j in range(i + 1, 3): s = abs(D[i].mean() - D[j].mean()); print(f"{nama[i] + ' - ' + nama[j]:25s} | {s:.0f} menit | {'beda' if s > batas else 'belum cukup bukti'}")

# %% 6 Uji: seberapa sering ANOVA tertipu?
print("\nrute | uji t berulang | ANOVA")
for k in (3, 5, 8):
    X = rng.normal(44, 3, (20000, k, 5)); m, v = X.mean(2), X.var(2, ddof=1); f = 5 * m.var(1, ddof=1) / v.mean(1)
    Y = rng.normal(0, 1, (60000, k, 5)); kritis = np.quantile(5 * Y.mean(2).var(1, ddof=1) / Y.var(2, ddof=1).mean(1), .95)
    s = np.zeros(20000, bool)
    for i in range(k):
        for j in range(i + 1, k): s |= np.abs(m[:, i] - m[:, j]) / np.sqrt((v[:, i] + v[:, j]) / 5) > 2.306
    print(f"{k:4d} | {s.mean():14.0%} | {(f > kritis).mean():.0%}")

plt.figure(figsize=(6.8, 3.6)); plt.hist(acak, 60, color="#C3CEDB"); plt.axvline(F, color="#2563EB", lw=2.6, label=f"F dari catatanmu = {F:.0f}"); plt.xlabel("F kalau rute sebenarnya sama"); plt.ylabel("banyak kocokan"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_103.png", dpi=110)
