# StatVille 74 · Kesintasan 5 tahun dan kurva Kaplan-Meier (edukasi, pasiennya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(74)

# %% 1 Kaplan-Meier dengan tangan untuk 10 pasien
def kaplan(waktu, wafat):
    S, T, K = 1.0, [0.0], [1.0]
    for t in np.unique(waktu[wafat]):
        diamati = (waktu >= t).sum(); d = ((waktu == t) & wafat).sum(); S *= 1 - d / diamati; T.append(t); K.append(S)
    return np.array(T), np.array(K)
w10 = np.array([1, 2, 2.5, 3, 3.5, 4, 5, 6, 6, 6.0]); d10 = np.array([1, 1, 0, 1, 0, 1, 0, 0, 0, 0], bool)
print("Tahun | masih diamati | meninggal | peluang bertahan  | kurva")
S = 1
for t in np.unique(w10[d10]):
    r = (w10 >= t).sum(); S *= 1 - 1 / r; print(f"{t:5.0f} | {r:13d} | {1:9d} | 1 - 1/{r:<2d} = {1 - 1 / r:.3f} | {S:.3f}")

# %% 2 Buat 400 pasien yang masuk pada waktu berbeda-beda
n = 400; baru = np.arange(n) % 2 == 1; laju = np.where(baru, .10, .16)          # laju kematian per tahun: terapi baru dan lama
def studi():
    hidup = rng.exponential(1 / laju)                                         # lama hidup sesungguhnya; di dunia nyata tidak diketahui
    diamati = np.minimum(8 - rng.uniform(0, 6, n), rng.exponential(25, n))    # studi berhenti di tahun ke-8, sebagian pindah kota
    return hidup, np.minimum(hidup, diamati), hidup <= diamati
hidup, waktu, wafat = studi()
print(f"\nMeninggal selama studi: {wafat.sum()} | belum selesai diamati (tersensor): {(~wafat).sum()}")

# %% 3 Tiga cara menghitung kesintasan 5 tahun
def di(T, K, t): return K[np.searchsorted(T, t, side="right") - 1]
def tiga(w, d, g): return (w[g] >= 5).mean(), (w[g & (d | (w >= 5))] >= 5).mean(), di(*kaplan(w[g], d[g]), 5)
ulang = [studi()[1:] for _ in range(300)]
print("\nTerapi               | sebenarnya | anggap tersensor meninggal | buang yang tersensor | Kaplan-Meier")
for nama, g in [("lama", ~baru), ("baru", baru)]:
    asli = np.exp(-5 * laju[g][0]); a, b, c = tiga(waktu, wafat, g); print(f"{nama}, studi ini      | {asli:10.0%} | {a:26.0%} | {b:20.0%} | {c:.0%}")
    a, b, c = np.mean([tiga(w, d, g) for w, d in ulang], 0); print(f"{nama}, rata-rata 300x | {asli:10.0%} | {a:26.0%} | {b:20.0%} | {c:.0%}")

# %% 4 Apakah kedua kurva sungguh berbeda? Uji log-rank
O = E = V = 0
for t in np.unique(waktu[wafat]):
    r, r1 = (waktu >= t).sum(), ((waktu >= t) & baru).sum(); mati = (waktu == t) & wafat; d, d1 = mati.sum(), (mati & baru).sum()
    O += d1; E += d * r1 / r; V += d * (r1 / r) * (1 - r1 / r) * ((r - d) / (r - 1) if r > 1 else 0)
z = (O - E) / np.sqrt(V); print(f"\nMeninggal di terapi baru: {O} orang, padahal kalau tidak ada bedanya {E:.1f} | chi-kuadrat = {z ** 2:.1f} (batas 3.84)")
T, K = kaplan(waktu[~baru], wafat[~baru]); med = T[np.argmax(K <= .5)]; h = hidup[~baru]
print(f"Terapi lama: separuh meninggal sebelum tahun {med:.1f}, tetapi {(h > 10).mean():.0%} hidup lebih dari 10 tahun")

plt.figure(figsize=(6.8, 3.9))
for g, w, nama in [(~baru, "#8DA9C4", "terapi lama"), (baru, "#2563EB", "terapi baru")]:
    T, K = kaplan(waktu[g], wafat[g]); plt.step(np.append(T, 8), np.append(K, K[-1]) * 100, where="post", color=w, lw=2.4, label=nama); c = waktu[g & ~wafat]; plt.plot(c, [di(T, K, t) * 100 for t in c], "|", color=w, ms=7)
plt.axvline(5, color="#F59E0B", ls="--", label="5 tahun"); plt.ylim(0, 102); plt.xlabel("tahun sejak mulai terapi (garis kecil = pasien tersensor)"); plt.ylabel("% masih hidup"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_74.png", dpi=110)
