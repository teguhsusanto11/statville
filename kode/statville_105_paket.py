# StatVille 105 · Dari regresi linear ke regresi kuantil: kapan paketnya sampai? (catatan paketnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(105)

# %% 1 Kumpulkan catatan pengiriman
def kirim(n):                                    # makin jauh, makin lama, dan makin sulit ditebak
    km = rng.uniform(50, 1500, n)
    hari = 0.7 + 0.001 * km + (0.05 + 0.0012 * km) * rng.gamma(1.5, 1, n)
    return km, hari
km, hari = kirim(1000)
kelompok = {"dekat (50-500 km)": (50, 500), "sedang (500-1.000 km)": (500, 1000), "jauh (1.000-1.500 km)": (1000, 1501)}
print("jarak                  | paket | rata-rata | 9 dari 10 sampai dalam")
for nama, (a, b) in kelompok.items():
    h = hari[(km >= a) & (km < b)]; print(f"{nama:22s} | {len(h):5d} | {h.mean():4.1f} hari | {np.quantile(h, .9):4.1f} hari")

# %% 2 Metode dasar: regresi linear
b1 = ((km - km.mean()) * (hari - hari.mean())).sum() / ((km - km.mean()) ** 2).sum()
b0 = hari.mean() - b1 * km.mean()
rata = lambda x: b0 + b1 * x
print(f"\ngaris rata-rata : {b0:.2f} + {b1 * 100:.2f} hari tiap 100 km")
print(f"paketmu, 800 km : {rata(800):.1f} hari")
print(f"telat dari tebakan: {(hari > rata(km)).mean():.0%} paket")

# %% 3 Tambalan pertama: semua janji ditambah cadangan yang sama
cadangan = np.quantile(hari - rata(km), .9)
print(f"\ncadangan untuk semua paket: {cadangan:.1f} hari")
for nama, (a, b) in kelompok.items():
    p = (km >= a) & (km < b); print(f"{nama:22s} | telat {(hari[p] > rata(km[p]) + cadangan).mean():.0%}")

# %% 4 Ganti aturan hukumannya: sebelas paket dengan jarak yang sama
sebelas = np.array([2.0, 2.1, 2.2, 2.3, 2.5, 2.7, 2.9, 3.2, 3.6, 4.6, 4.9])
print("\njanji    | total telat | total kecepatan | hukuman 9 : 1")
for janji in (2.7, 3.0, 3.6, 4.6, 4.9, 5.5):
    telat = np.maximum(sebelas - janji, 0).sum(); cepat = np.maximum(janji - sebelas, 0).sum()
    print(f"{janji} hari | {telat:11.1f} | {cepat:15.1f} | {9 * telat + cepat:13.1f}")

# %% 5 Metode pengembangan: regresi kuantil
def hukuman(sisa, tau): return np.where(sisa > 0, tau * sisa, (tau - 1) * sisa).sum()
def garis_kuantil(x, y, tau):
    def pangkal(m):                              # untuk satu kemiringan, pangkal terbaik adalah kuantil dari sisanya
        return np.sort(y - m * x)[int(np.ceil(tau * len(y))) - 1]
    kiri, kanan = -0.01, 0.02                    # persempit rentang kemiringan sampai hukumannya paling kecil
    for _ in range(80):
        p, q = kiri + (kanan - kiri) / 3, kanan - (kanan - kiri) / 3
        if hukuman(y - p * x - pangkal(p), tau) < hukuman(y - q * x - pangkal(q), tau): kanan = q
        else: kiri = p
    return pangkal(kiri), kiri
print("\ngaris     | pangkal | tiap 100 km | paketmu, 800 km")
garis = {t: garis_kuantil(km, hari, t) for t in (.5, .8, .9, .95)}
for t, (a, b) in garis.items(): print(f"kuantil {t:.0%} | {a:.2f}    | {b * 100:.2f} hari   | {a + b * 800:.1f} hari")

# %% 6 Uji pada 20.000 paket baru
a9, b9 = garis[.9]; km2, hari2 = kirim(20000)
print("\npaket yang telat dari janji | semua | dekat | sedang | jauh")
for nama, janji in (("rata-rata", rata(km2)), ("rata-rata + cadangan", rata(km2) + cadangan), ("kuantil 90%", a9 + b9 * km2)):
    t = hari2 > janji; d = [t[(km2 >= a) & (km2 < b)].mean() for a, b in kelompok.values()]
    print(f"{nama:27s} | {t.mean():5.0%} | {d[0]:5.0%} | {d[1]:6.0%} | {d[2]:4.0%}")

x = np.array([50, 1500]); plt.figure(figsize=(6.8, 3.8)); plt.plot(km, hari, "o", color="#9CA3AF", ms=3, alpha=.6, label="paket")
plt.plot(x, rata(x), "--", color="#13315C", lw=2.2, label="garis rata-rata"); plt.plot(x, a9 + b9 * x, color="#2563EB", lw=2.8, label="garis kuantil 90%")
plt.axvline(800, color="#F59E0B", ls=":", label="paketmu"); plt.ylim(0, 14); plt.xlabel("jarak (km)"); plt.ylabel("sampai dalam (hari)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_105.png", dpi=110)
