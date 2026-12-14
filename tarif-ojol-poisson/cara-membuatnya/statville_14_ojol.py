# StatVille 14 · Kenapa tarif ojol naik saat hujan: distribusi Poisson
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.stats import poisson
rng = np.random.default_rng(14)

# --- Langkah 1: Pola rata-rata order per 15 menit sepanjang hari (lambda) ---
jam = np.arange(6, 23)
lam_dasar = np.array([20, 45, 60, 35, 25, 40, 50, 35, 30, 35, 55, 75, 60, 45, 35, 30, 20])
driver = np.full_like(jam, 60)                   # driver aktif di satu kawasan

# --- Langkah 2: Simulasikan 30 hari order, cerah vs hujan (hujan: order x1,3, driver x0,85) ---
def simulasi(kali_order, kali_driver):
    order = rng.poisson(lam_dasar * kali_order, size=(30, len(jam)))
    return order, (driver * kali_driver).astype(int)
order_c, drv_c = simulasi(1.0, 1.0)
order_h, drv_h = simulasi(1.3, 0.85)
print("Rata-rata order simulasi jam 17 cerah:", order_c[:, 11].mean().round(1), "(lambda = 75)")
print("Variansinya:", order_c[:, 11].var().round(1), "-> mendekati rata-rata, ciri khas Poisson")

# --- Langkah 3: Peluang order melebihi driver: P(X > driver) dengan rumus Poisson ---
def p_kurang(lam, d): return 1 - poisson.cdf(d, lam)
hasil = pd.DataFrame({"jam": jam,
    "P kurang driver (cerah)": p_kurang(lam_dasar, drv_c),
    "P kurang driver (hujan)": p_kurang(lam_dasar * 1.3, drv_h)})

# --- Langkah 4: Aturan tarif dinamis: naik bertahap sesuai peluang kekurangan driver ---
def pengali(p): return np.select([p > .9, p > .5, p > .2], [1.5, 1.3, 1.1], 1.0)
hasil["tarif cerah"] = pengali(hasil.iloc[:, 1]); hasil["tarif hujan"] = pengali(hasil.iloc[:, 2])
print("\n", hasil.iloc[[1, 5, 11, 12, 16]].round(2).to_string(index=False))
print("\nJam dengan tarif naik: cerah", (hasil["tarif cerah"] > 1).sum(), "jam, hujan",
      (hasil["tarif hujan"] > 1).sum(), "jam")

x = np.arange(30, 140)
plt.figure(figsize=(6, 4))
plt.bar(x, poisson.pmf(x, 75), alpha=.6, label="cerah (lambda 75)")
plt.bar(x, poisson.pmf(x, 97.5), alpha=.6, label="hujan (lambda 97,5)")
plt.axvline(60, c="k", ls="--", label="driver cerah"); plt.axvline(51, c="r", ls="--", label="driver hujan")
plt.xlabel("order per 15 menit, jam 17"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_14.png", dpi=110)
