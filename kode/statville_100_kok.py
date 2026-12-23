# StatVille 100 · Kuadrat terkecil: di mana kok jatuh? (lintasannya simulasi, dengan hambatan udara)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(100); g = 9.81     # akhir = 6,7 m/detik: kecepatan jatuh tertinggi sebuah kok (Cohen dkk., 2015)

# %% 1 Kuadrat terkecil untuk satu garis: empat titik, satu garis terbaik
t = np.array([0, 1, 2, 3.]); y = np.array([10, 7, 5, 2.]); b = ((t - t.mean()) * (y - y.mean())).sum() / ((t - t.mean()) ** 2).sum(); a = y.mean() - b * t.mean()
print(f"garis y = {a:.1f} + ({b:.1f}) t | sisa: {np.round(y - a - b * t, 1)} | jumlah kuadrat {((y - a - b * t) ** 2).sum():.2f}")
print("garis lain, y = 10 - 2,5 t       | jumlah kuadrat", ((y - 10 + 2.5 * t) ** 2).sum())

# %% 2 Terbangkan sebuah kok: smes dari dekat garis belakang
def terbang(awal, akhir=6.7, dt=.01, n=200):     # awal = posisi x, z dan kecepatan x, z; hambatan sebanding kuadrat kecepatan
    s = np.array(awal, float); J = np.empty((n, 2))
    for i in range(n): J[i] = s[:2]; v = s[2:]; tengah = v + dt / 2 * (np.array([0, -g]) - g / akhir ** 2 * np.hypot(*v) * v); s[2:] += dt * (np.array([0, -g]) - g / akhir ** 2 * np.hypot(*tengah) * tengah); s[:2] += dt * tengah
    return J
def jatuh(J): i = np.argmax(J[:, 1] < 0); u = J[i - 1, 1] / (J[i - 1, 1] - J[i, 1]); return J[i - 1, 0] + u * (J[i, 0] - J[i - 1, 0]), i - 1 + u
asli = [0, 2.6, 38, -1.5]; J = terbang(asli); x0, w0 = jatuh(J); print(f"\nKok jatuh {x0:.3f} m dari pemukul setelah {w0 * .01:.2f} detik | melambat dari 38 menjadi {np.hypot(*(J[int(w0)] - J[int(w0) - 1])) / .01:.0f} m/detik")

# %% 3 Kamera melihat titik yang goyang, dan 0,15 detik terakhir tertutup badan pemain
def amati(J, w, rng, goyang=.02): i = np.arange(0, int(w) - 15); return i, J[i] + rng.normal(0, goyang, (len(i), 2))
def lengkung(i, P):                              # tanpa fisika: parabola biasa
    p, q = np.polyfit(i, P[:, 0], 2), np.polyfit(i, P[:, 1], 2); s = np.arange(i[-1], i[-1] + 100); return np.polyval(p, s[np.argmax(np.polyval(q, s) < 0)])
def fisika(i, P, putaran=5):                     # Gauss-Newton: ubah empat angka awal sampai jumlah kuadrat sisanya paling kecil
    s = np.r_[P[0], (P[4] - P[0]) / .04]
    for _ in range(putaran):
        F = terbang(s, n=i[-1] + 1)[i]; X = np.column_stack([((terbang(s + 1e-4 * e, n=i[-1] + 1)[i] - F) / 1e-4).ravel() for e in np.eye(4)]); s = s + np.linalg.lstsq(X, (P - F).ravel(), rcond=None)[0]
    return jatuh(terbang(s))[0]
i, P = amati(J, w0, rng); print(f"\n{len(i)} titik terlihat | parabola: {lengkung(i, P):.3f} m | dengan hambatan udara: {fisika(i, P):.3f} m | sebenarnya {x0:.3f} m")

# %% 4 Dua ratus smes, dengan kok yang tidak persis sama: seberapa jauh melesetnya?
E = []
for _ in range(200): J2 = terbang([0, rng.uniform(2.4, 2.8), rng.uniform(30, 50), rng.uniform(-3, 0)], rng.normal(6.7, .05)); a, w = jatuh(J2); i2, P2 = amati(J2, w, rng); E.append((lengkung(i2, P2) - a, fisika(i2, P2) - a))
E = np.array(E) * 1000; print("\nCara      | rata-rata meleset | 95% di bawah")
for n, e in zip(["parabola", "fisika"], E.T): print(f"{n:9s} | {np.abs(e).mean():14.0f} mm | {np.quantile(np.abs(e), .95):.0f} mm")
s = E[:, 1].std(); print(f"Simpangan cara fisika {s:.0f} mm. Kok yang terukur 5 mm di luar benar-benar di luar: {np.mean(rng.normal(5, s, 100_000) > 0):.0%} | 30 mm: {np.mean(rng.normal(30, s, 100_000) > 0):.0%}")

plt.figure(figsize=(7.2, 3.5)); K = J[:int(w0) + 1]; plt.plot(K[:, 0], K[:, 1], color="#C3CEDB", lw=5, label="lintasan sebenarnya"); plt.plot(P[:, 0], P[:, 1], ".", color="#13315C", ms=4, label="yang dilihat kamera"); e = np.arange(0, int(w0) + 15)
plt.plot(np.polyval(np.polyfit(i, P[:, 0], 2), e), np.polyval(np.polyfit(i, P[:, 1], 2), e), "--", color="#F59E0B", label="parabola"); plt.axhline(0, color="#3A3A3A"); plt.ylim(-.15, 2.9); plt.xlabel("meter dari pemukul"); plt.ylabel("tinggi (meter)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_100.png", dpi=110)
