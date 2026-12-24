# StatVille 101 · Dari rata-rata ke median: gaji di kantor (daftar gajinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(101)

# %% 1 Kumpulkan daftar gaji satu kantor
gaji = np.array([5, 5, 6, 6, 7, 7, 8, 9, 55])     # juta rupiah per bulan; yang terakhir gaji bos
print("gaji (juta):", *gaji)

# %% 2 Metode dasar: rata-rata
rata = gaji.sum() / len(gaji)
print(f"\nrata-rata = {gaji.sum()} / {len(gaji)} = {rata:.1f} juta")
print(f"karyawan bergaji di bawah rata-rata: {(gaji < rata).sum()} dari {len(gaji)}")

# %% 3 Masalahnya: satu angka menarik semuanya
print("\ngaji bos | rata-rata | nilai tengah")
for bos in (9, 20, 55, 100, 200):
    g = np.append(gaji[:-1], bos); print(f"{bos:5d} jt | {g.mean():6.1f} jt | {np.sort(g)[len(g) // 2]:6.1f} jt")

# %% 4 Metode pengembangan: median
def median(x):
    x = np.sort(x); n = len(x)
    return x[n // 2] if n % 2 else (x[n // 2 - 1] + x[n // 2]) / 2
print(f"\nmedian = urutan ke-{len(gaji) // 2 + 1} dari {len(gaji)} = {median(gaji)} juta")
print("tebakan | jumlah selisih kuadrat | jumlah selisih biasa")
for t in (6, 7, 8, 12, 15): print(f"{t:4d} jt | {((gaji - t) ** 2).sum():22d} | {np.abs(gaji - t).sum():20d}")

# %% 5 Uji pada 20.000 pekerja satu kota
kota = np.exp(rng.normal(np.log(5), .55, 20000)); kaya = rng.random(20000) < .02; kota[kaya] *= rng.uniform(8, 40, kaya.sum())
print(f"\nsekota: rata-rata {kota.mean():.1f} juta, median {median(kota):.1f} juta, di bawah rata-rata {(kota < kota.mean()).mean():.0%}")
S = rng.choice(kota, (2000, 100)); m, d = S.mean(1), np.median(S, 1)
print(f"survei 100 orang, diulang 2.000 kali: rata-rata berayun {np.quantile(m, .025):.1f} sampai {np.quantile(m, .975):.1f}, median {np.quantile(d, .025):.1f} sampai {np.quantile(d, .975):.1f}")

plt.figure(figsize=(6.8, 3.6)); plt.hist(kota[kota < 30], 60, color="#C3CEDB"); plt.axvline(median(kota), color="#2563EB", lw=2.6, label="median"); plt.axvline(kota.mean(), color="#F59E0B", lw=2.6, ls="--", label="rata-rata")
plt.xlabel("gaji (juta per bulan, dipotong di 30)"); plt.ylabel("banyak pekerja"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_101.png", dpi=110)
