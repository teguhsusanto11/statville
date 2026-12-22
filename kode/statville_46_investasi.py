# StatVille 46 · "Pasti untung 10% per bulan": random walk dan sebaran hasil
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(46)

# %% 1 Hitung dulu apa arti janji 10% per bulan
print("Modal Rp10 juta dengan 10% per bulan, tanpa pernah gagal:")
for th in [1, 2, 5, 10]: print(f"  {th:2d} tahun: Rp{10 * 1.1 ** (12 * th):,.0f} juta".replace(",", " "))

# %% 2 Simulasikan 10.000 masa depan satu saham selama setahun (252 hari bursa)
RATA, GOYANG, HARI = .10 / 252, .30 / np.sqrt(252), 252            # anggapan: rata-rata +10% setahun, volatilitas 30%
def lintasan(n, aset=1, kait=.3):
    bersama = rng.normal(0, 1, (n, HARI, 1)); sendiri = rng.normal(0, 1, (n, HARI, aset))
    acak = np.sqrt(kait) * bersama + np.sqrt(1 - kait) * sendiri    # saham-saham bergerak sebagian bersama
    return np.cumprod(1 + (RATA + GOYANG * acak), axis=1).mean(2)   # modal dibagi rata ke semua aset
satu = lintasan(10_000); akhir = satu[:, -1] - 1
print(f"\nSetelah setahun: rata-rata {akhir.mean():+.0%}, tengah {np.median(akhir):+.0%}")
print(f"95% masa depan ada di antara {np.percentile(akhir, 2.5):+.0%} dan {np.percentile(akhir, 97.5):+.0%}")
print(f"Peluang rugi: {np.mean(akhir < 0):.0%}")

# %% 3 Berapa masa depan yang untung 10% setiap bulan?
bulanan = satu[:, 20::21][:, :12]; naik = bulanan / np.c_[np.ones(10_000), bulanan[:, :-1]] - 1
capai = (naik >= .10).sum(1)
print(f"\nPeluang untung 10% di satu bulan tertentu: {np.mean(naik >= .10):.0%}")
for k in [1, 3, 6, 12]: print(f"  minimal {k:2d} dari 12 bulan: {np.mean(capai >= k):.2%}")

# %% 4 Sebar modal ke 10 saham: apa yang berubah?
sepuluh = np.concatenate([lintasan(1000, 10)[:, -1] for _ in range(10)]) - 1
print("\nModal di  | rata-rata | simpangan | peluang rugi | peluang rugi > 20%")
for n, h in [("1 saham", akhir), ("10 saham", sepuluh)]:
    print(f"{n:9s} | {h.mean():9.0%} | {h.std():9.0%} | {np.mean(h < 0):12.0%} | {np.mean(h < -.2):.0%}")

fig, ax = plt.subplots(1, 2, figsize=(9, 3.5)); ax[0].plot(satu[:60].T * 100, color="#2563EB", lw=.5, alpha=.5)
ax[0].plot(100 * 1.1 ** (np.arange(HARI) / 21), "--", color="#F59E0B", lw=2, label="janji 10% per bulan"); ax[0].legend(); ax[0].set_xlabel("hari bursa"); ax[0].set_ylabel("nilai (awal = 100)")
for h, n, w in [(akhir, "1 saham", "#8DA9C4"), (sepuluh, "10 saham", "#13315C")]: ax[1].hist(h * 100, 60, range=(-80, 160), histtype="step", lw=2, color=w, label=n)
ax[1].legend(); ax[1].set_xlabel("hasil setahun (%)"); ax[1].set_yticks([]); plt.tight_layout(); plt.savefig("grafik_46.png", dpi=110)
