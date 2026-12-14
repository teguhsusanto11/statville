# StatVille 19 · Zona merah di peta banjir: kernel density estimation
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.stats import gaussian_kde
rng = np.random.default_rng(19)

# --- Langkah 1: Simulasi 600 laporan banjir warga (koordinat km di sebuah kota 20x20 km) ---
pusat = {"bantaran sungai": (5, 14), "dekat pantai": (15, 17), "underpass": (12, 6)}
lap = np.vstack([rng.normal(p, s, (n, 2)) for p, s, n in
                 [((5, 14), 1.2, 250), ((15, 17), 1.8, 180), ((12, 6), .6, 90)]]
                + [rng.uniform(0, 20, (80, 2))])          # laporan tersebar acak
print("Jumlah laporan:", len(lap))

# --- Langkah 2: Ubah titik-titik jadi permukaan kepadatan dengan KDE ---
kde = gaussian_kde(lap.T)
gx, gy = np.mgrid[0:20:100j, 0:20:100j]
dens = kde(np.vstack([gx.ravel(), gy.ravel()])).reshape(gx.shape)

# --- Langkah 3: Zona merah = 10% wilayah paling padat, kuning = 10-30% ---
batas_merah, batas_kuning = np.quantile(dens, [.9, .7])
def zona(x, y):
    d = kde([[x], [y]])[0]
    return "MERAH" if d >= batas_merah else "KUNING" if d >= batas_kuning else "hijau"
for nama, (x, y) in {**pusat, "pusat kota": (10, 10), "perbukitan": (2, 3)}.items():
    print(f"{nama:16s} -> zona {zona(x, y)}")

def jumlah_puncak(d):                               # titik yang lebih tinggi dari 4 tetangganya
    t = d[1:-1, 1:-1]
    return int(((t > d[:-2, 1:-1]) & (t > d[2:, 1:-1]) & (t > d[1:-1, :-2]) & (t > d[1:-1, 2:])).sum())

# --- Langkah 4: Pengaruh bandwidth: terlalu kecil = berbintik, terlalu besar = kabur ---
for bw, ket in [(.05, "terlalu kecil"), (kde.factor, "otomatis (Scott)"), (.8, "terlalu besar")]:
    k = gaussian_kde(lap.T, bw_method=bw)
    d = k(np.vstack([gx.ravel(), gy.ravel()]))
    print(f"bandwidth {bw:.2f} {ket:17s}: kepadatan underpass {k([[12], [6]])[0] / d.mean():4.1f}x rata-rata kota,"
          f" jumlah puncak = {jumlah_puncak(d.reshape(gx.shape))}")

plt.figure(figsize=(5, 4.5))
plt.contourf(gx, gy, dens, levels=[0, batas_kuning, batas_merah, dens.max()],
             colors=["#e8f5e9", "#fde68a", "#f87171"])
plt.plot(*lap.T, "k.", ms=1.5); plt.title("Laporan banjir dan zona KDE")
plt.xlabel("km"); plt.ylabel("km"); plt.tight_layout(); plt.savefig("grafik_19.png", dpi=110)
