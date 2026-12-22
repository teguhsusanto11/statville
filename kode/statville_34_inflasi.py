# StatVille 34 · Ribuan harga jadi satu angka: indeks tertimbang Laspeyres
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(34)

# %% 1 Isi keranjang: 20 barang, porsi belanja, dan kenaikan harganya setahun
isi = [("beras", 12, 4), ("cabai", 2, 50), ("bawang", 2, 18), ("telur", 4, 6), ("ayam", 6, 5), ("minyak goreng", 3, 3), ("gula", 1.5, 4),
       ("sayur", 5, 2), ("buah", 4, 3), ("kopi", 1.5, 8), ("sewa rumah", 18, 1), ("listrik", 7, 0), ("bensin", 8, 0), ("ojek", 4, 2),
       ("pulsa", 6, -3), ("sekolah", 7, 3), ("obat", 2.5, 2), ("baju", 3.5, 1), ("sabun", 2, 2), ("hp", 1, -8)]
d = pd.DataFrame(isi, columns=["barang", "porsi", "naik"]).set_index("barang")
d["bobot"] = d.porsi / d.porsi.sum()
print(d.sort_values("naik", ascending=False).head(4)[["porsi", "naik"]].rename(columns={"porsi": "porsi belanja %", "naik": "naik %"}).to_string())

# %% 2 Susun harga 12 bulan (bulan 0 = harga dasar 100)
bulan = np.arange(13)
harga = pd.DataFrame({b: 100 * (1 + r.naik / 100 * bulan / 12) + np.r_[0, rng.normal(0, .6, 11), 0] for b, r in d.iterrows()})
print("\nHarga cabai :", harga.cabai.round(0).astype(int).tolist())
print("Harga beras :", harga.beras.round(0).astype(int).tolist())

# %% 3 Rata-rata biasa vs rata-rata tertimbang
biasa = harga.mean(axis=1)
laspeyres = harga @ d.bobot
print(f"\nRata-rata biasa      : {biasa.iloc[-1]:.2f} -> naik {biasa.iloc[-1] - 100:.1f}%")
print(f"Rata-rata tertimbang : {laspeyres.iloc[-1]:.2f} -> naik {laspeyres.iloc[-1] - 100:.1f}%")
andil = (d.bobot * d.naik).sort_values(ascending=False)
print("\nPenyumbang inflasi terbesar (poin persen):"); print(andil.head(4).round(2).to_string())

# %% 4 Inflasi untuk rumah tangga yang berbeda
def inflasi(ubah):
    w = d.porsi.copy()
    for b, p in ubah.items(): w[b] = p
    return (w / w.sum()) @ d.naik
print(f"\nRumah tangga rata-rata      : {inflasi({}):.1f}%")
print(f"Pemilik warung sambal       : {inflasi({'cabai': 20, 'bawang': 10}):.1f}%")
print(f"Anak kos yang jarang masak  : {inflasi({'cabai': 0, 'bawang': 0, 'beras': 3, 'pulsa': 12, 'sewa rumah': 35}):.1f}%")

plt.figure(figsize=(6, 3.5)); plt.plot(bulan, harga.cabai, color="#F59E0B", label="cabai")
plt.plot(bulan, biasa, "--", color="#8DA9C4", label="rata-rata biasa"); plt.plot(bulan, laspeyres, color="#2563EB", lw=2.5, label="indeks tertimbang")
plt.xlabel("bulan"); plt.ylabel("harga (bulan 0 = 100)"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_34.png", dpi=110)
