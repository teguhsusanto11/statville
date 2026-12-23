# StatVille 94 · Ketidakpastian pengukuran: garis offside (posisinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(94)

# %% 1 Berapa jauh penyerang bergeser di antara dua gambar?
print("Selisih kecepatan        | 25 gambar/detik | 50 gambar/detik | 500 cuplikan/detik")
for nama, v in [("berjalan, 1,5 m/detik", 1.5), ("lari biasa, 5 m/detik", 5), ("adu lari, 8 m/detik", 8)]: print(f"{nama:24s} | {v / 25 * 100:12.1f} cm | {v / 50 * 100:12.1f} cm | {v / 500 * 100:.1f} cm")

# %% 2 Gabungkan tiga sumber ragu
def ragu(v, fps, titik=1.5):                     # titik = ragu menandai ujung badan, cm, untuk masing-masing pemain
    waktu = v * 100 / fps / np.sqrt(12)          # saat bola ditendang bisa di mana saja di antara dua gambar
    return waktu, np.sqrt(waktu ** 2 + titik ** 2 + titik ** 2)
print("\nGambar per detik | ragu dari waktu | ragu gabungan | rentang 95%")
for fps in (25, 50, 500): w, s = ragu(8, fps); print(f"{fps:16d} | {w:12.1f} cm | {s:10.1f} cm | ±{1.96 * s:.1f} cm")

# %% 3 Kalau garisnya menunjukkan offside 2 cm, seberapa besar peluang ia benar?
n = 2_000_000; asli = rng.uniform(-40, 40, n)    # jarak sebenarnya, cm; positif = offside
def ukur(fps, v=8): return asli + rng.uniform(-.5, .5, n) * v * 100 / fps + rng.normal(0, 1.5, n) - rng.normal(0, 1.5, n)
U = {fps: ukur(fps) for fps in (50, 500)}; print("\nTerukur offside | benar offside, 50 gambar/detik | 500 cuplikan/detik")
for cm in (1, 2, 5, 10, 20): print(f"{cm:12d} cm | {(asli[abs(U[50] - cm) < .25] > 0).mean():30.0%} | {(asli[abs(U[500] - cm) < .25] > 0).mean():.0%}")

# %% 4 Beri zona ragu: selisih kecil dikembalikan ke keputusan di lapangan
print("\nZona ragu | gol sah yang dibatalkan | offside yang diloloskan")
sah, off = (asli < 0) & (asli > -20), (asli > 0) & (asli < 20)         # laga yang mepet saja, kurang dari 20 cm
for z in (0, 2, 5, 10): print(f"{z:6d} cm | {(U[50][sah] > z).mean():23.1%} | {(U[50][off] <= z).mean():.1%}")

x = np.arange(-15, 15.1, .5); plt.figure(figsize=(6.8, 3.7))
for fps, c, t in [(50, "#F59E0B", "50 gambar per detik"), (500, "#2563EB", "500 cuplikan per detik")]: plt.plot(x, [(asli[abs(U[fps] - a) < .25] > 0).mean() * 100 for a in x], color=c, lw=2.6, label=t)
plt.axvline(0, color="#3A3A3A", lw=1); plt.axhline(50, color="#9CA3AF", ls="--", lw=1); plt.xlabel("jarak yang terukur (cm, positif = offside)"); plt.ylabel("peluang benar-benar offside (%)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_94.png", dpi=110)
