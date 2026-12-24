# StatVille 108 · Dari ARIMA ke SARIMA: kapan tiket mudik diserbu? (penjualannya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(108)
BULAN = "Muharam Safar RabAwal RabAkhir JumAwal JumAkhir Rajab Syaban Ramadan Syawal Zulkaidah Zulhijah".split()

# %% 1 Kumpulkan penjualan tiket per bulan Hijriah
musim = np.array([0, -4, -2, 0, 2, 3, 5, 30, 75, 25, 0, 8.]); T = 132; g = np.zeros(T)     # ribu tiket; puncaknya menjelang Lebaran
for t in range(1, T): g[t] = .5 * g[t - 1] + rng.normal(0, 3)
y = 60 + .4 * np.arange(T) + np.tile(musim, 11) + g; latih, uji = y[:120], y[120:]
print("tahun ke-10 (ribu tiket)"); print("  ".join(f"{b[:6]} {v:.0f}" for b, v in zip(BULAN, latih[-12:])))

# %% 2 Metode dasar: ARIMA(1,1,0)
def ar(w): X = np.column_stack([np.ones(len(w) - 1), w[:-1]]); return np.linalg.lstsq(X, w[1:], rcond=None)[0]
d = np.diff(latih); c, f = ar(d); lalu, tebak1, dd = latih[-1], [], d[-1]
for _ in range(12): dd = c + f * dd; lalu += dd; tebak1.append(lalu)
print(f"\nperubahan bulan ini = {c:.2f} + {f:.2f} x perubahan bulan lalu"); print("tebakan setahun ke depan:", *[f"{v:.0f}" for v in tebak1])

# %% 3 Masalahnya: polanya berulang tiap 12 bulan
z = latih - np.polyval(np.polyfit(np.arange(120), latih, 1), np.arange(120)); kor = lambda k: (z[k:] * z[:-k]).sum() / (z ** 2).sum()
print("\nkemiripan dengan k bulan sebelumnya"); print("  ".join(f"k={k}: {kor(k):+.2f}" for k in (1, 3, 6, 9, 12, 24)))
print(f"Ramadan: tebakan ARIMA {tebak1[8]:.0f}, kenyataan {uji[8]:.0f} ribu tiket")

# %% 4 Metode pengembangan: SARIMA(1,0,0)(0,1,0) musiman 12
w = latih[12:] - latih[:-12]; cs, fs = ar(w); print(f"\nselisih dari bulan yang sama tahun lalu, rata-rata {w.mean():.1f} ribu"); print(f"selisih bulan ini = {cs:.2f} + {fs:.2f} x selisih bulan lalu")
s, tebak2 = w[-1], []
for k in range(12): s = cs + fs * s; tebak2.append(latih[-12 + k] + s)
print("\nbulan     | tahun lalu | tambahan | tebakan | kenyataan")
for k in (7, 8, 9, 10): print(f"{BULAN[k]:9s} | {latih[-12 + k]:10.0f} | {tebak2[k] - latih[-12 + k]:+8.1f} | {tebak2[k]:7.0f} | {uji[k]:9.0f}")

# %% 5 Uji pada tahun ke-11, lalu ulangi 500 dunia
e = lambda p: np.abs(np.array(p) - uji).mean(); print(f"\nrata-rata meleset tahun ke-11: ARIMA {e(tebak1):.1f}, SARIMA {e(tebak2):.1f} ribu tiket")
def dunia():
    g = np.zeros(T); u = rng.normal(0, 3, T)
    for t in range(1, T): g[t] = .5 * g[t - 1] + u[t]
    y = 60 + .4 * np.arange(T) + np.tile(musim, 11) + g; a, b = y[:120], y[120:]; d = np.diff(a); c, f = ar(d); v, l, p = d[-1], a[-1], []
    for _ in range(12): v = c + f * v; l += v; p.append(l)
    w = a[12:] - a[:-12]; c, f = ar(w); s, q = w[-1], []
    for k in range(12): s = c + f * s; q.append(a[-12 + k] + s)
    return np.abs(p - b).mean(), np.abs(q - b).mean(), np.argmax(q) == 8
R = np.array([dunia() for _ in range(500)]); print(f"500 dunia: ARIMA {R[:, 0].mean():.1f}, SARIMA {R[:, 1].mean():.1f} | puncak ditebak di Ramadan: {R[:, 2].mean():.0%}")

plt.figure(figsize=(7.4, 3.6)); plt.plot(range(84, 120), latih[84:], color="#6B7280", label="catatan"); plt.plot(range(120, 132), uji, "o", color="#3A3A3A", ms=4, label="kenyataan"); plt.plot(range(120, 132), tebak1, "--", color="#F59E0B", lw=2, label="ARIMA"); plt.plot(range(120, 132), tebak2, color="#2563EB", lw=2.4, label="SARIMA")
plt.xlabel("bulan ke-"); plt.ylabel("ribu tiket"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_108.png", dpi=110)
