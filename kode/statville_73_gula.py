# StatVille 73 · Luas di bawah kurva gula darah dan indeks glikemik (edukasi, seluruh datanya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(73)
menit = np.arange(0, 121, 15)                    # ukur setiap 15 menit selama 2 jam

# %% 1 Satu orang makan nasi putih: gula naik, lalu turun
def kurva(tinggi, puncak, t=menit): return tinggi * (t / puncak) * np.exp(1 - t / puncak)   # kenaikan di atas gula puasa
satu = kurva(42, 45)
print("Menit   :", " ".join(f"{m:5d}" for m in menit)); print("Kenaikan:", " ".join(f"{x:5.1f}" for x in satu))

# %% 2 Hitung luasnya dengan trapesium
def luas(y): return sum((y[i] + y[i + 1]) / 2 * 15 for i in range(len(y) - 1))
for i in range(3): print(f"Menit {menit[i]:2d}-{menit[i + 1]:2d}: ({satu[i]:.1f} + {satu[i + 1]:.1f}) / 2 x 15 = {(satu[i] + satu[i + 1]) / 2 * 15:.0f}")
print(f"Jumlah 8 trapesium = {luas(satu):.0f} mg/dL x menit")

# %% 3 Lima puluh orang mencoba glukosa dan empat makanan
makanan = {"glukosa": (62, 38), "nasi putih": (42, 45), "nasi merah": (39, 48), "roti putih": (44, 42), "nasi + sayur, lauk": (25, 55)}
n = 50; tubuh = np.exp(rng.normal(0, .30, n))     # ada yang lonjakannya memang tinggi, ada yang rendah
A = {m: np.array([luas(kurva(h * tubuh[i] * np.exp(rng.normal(0, .15)), p * np.exp(rng.normal(0, .08)))) for i in range(n)]) for m, (h, p) in makanan.items()}
print("\nMakanan            | luas rata-rata | paling rendah - paling tinggi")
for m, a in A.items(): print(f"{m:18s} | {a.mean():14.0f} | {a.min():.0f} - {a.max():.0f}")

# %% 4 Bandingkan dengan glukosa: itulah indeks glikemik
print("\nMakanan            | indeks glikemik | rentang 50 orang")
GI = {m: A[m] / A["glukosa"] * 100 for m in list(makanan)[1:]}
for m, g in GI.items(): print(f"{m:18s} | {g.mean():15.0f} | {g.min():.0f} - {g.max():.0f}")
beda = (A["nasi putih"] < A["roti putih"]).mean(); print(f"\nLonjakan nasi putih lebih rendah daripada roti: {beda:.0%} orang, lebih tinggi: {1 - beda:.0%}")
print(f"Nasi + sayur dan lauk lebih rendah daripada nasi putih saja: {(A['nasi + sayur, lauk'] < A['nasi putih']).mean():.0%} orang")

fig, ax = plt.subplots(1, 2, figsize=(9, 3.6)); t = np.linspace(0, 120, 200); W = ["#9CA3AF", "#2563EB", "#8DA9C4", "#F59E0B", "#0F766E"]
for (m, (h, p)), w in zip(makanan.items(), W): ax[0].plot(t, 90 + kurva(h, p, t), color=w, label=m, lw=2)
ax[0].axhline(90, color="#D1D5DB", lw=1); ax[0].set_xlabel("menit setelah makan"); ax[0].set_ylabel("gula darah (mg/dL)"); ax[0].legend(fontsize=7)
b = ax[1].boxplot([A[m] for m in list(makanan)[1:]], patch_artist=True, medianprops=dict(color="#13315C")); [x.set_facecolor(w) for x, w in zip(b["boxes"], W[1:])]
ax[1].set_xticks(range(1, 5), ["nasi\nputih", "nasi\nmerah", "roti\nputih", "nasi, sayur,\nlauk"], fontsize=8); ax[1].set_ylabel("luas di bawah kurva"); plt.tight_layout(); plt.savefig("grafik_73.png", dpi=110)
