# StatVille 49 · Menebak polusi besok: model autoregresi
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from statsmodels.tsa.ar_model import AutoReg
rng = np.random.default_rng(49)

# %% 1 Buat data PM2.5 harian selama setahun
hari = np.arange(365); akhir_pekan = (hari % 7 >= 5).astype(float); hujan = (rng.random(365) < .3).astype(float)
pm = np.zeros(365); pm[0] = 40
for t in range(1, 365):                                       # hari ini = sebagian kemarin + tambahan baru
    pm[t] = 13 + .7 * pm[t - 1] - 6 * akhir_pekan[t] - 8 * hujan[t] + rng.normal(0, 5)
pm = np.clip(pm, 3, None)
print("PM2.5 tujuh hari pertama:", pm[:7].round(0).astype(int).tolist())
print(f"Rata-rata {pm.mean():.0f}, terendah {pm.min():.0f}, tertinggi {pm.max():.0f} mikrogram/m3")

# %% 2 Seberapa mirip hari ini dengan hari-hari sebelumnya?
print("\nJarak hari | korelasi")
for k in [1, 2, 3, 7, 14]: print(f"{k:10d} | {np.corrcoef(pm[k:], pm[:-k])[0, 1]:.2f}")

# %% 3 Latih model dengan 300 hari pertama
X = np.c_[akhir_pekan, hujan]; L = 300
m = AutoReg(pm[:L], lags=1, exog=X[:L]).fit()
for n, v in zip(["dasar", "pengaruh kemarin", "akhir pekan", "hujan"], m.params): print(f"{n:17s}: {v:+.2f}")

# %% 4 Uji di 65 hari berikutnya, lalu ramal 7 hari ke depan
tebak = m.params[0] + m.params[1] * pm[L - 1:-1] + X[L:] @ m.params[2:]
galat = lambda t: np.abs(t - pm[L:]).mean()
print(f"\nRata-rata meleset: model {galat(tebak):.1f}, 'besok sama dengan hari ini' {galat(pm[L - 1:-1]):.1f}, 'selalu rata-rata' {galat(pm[:L].mean()):.1f}")
r = m.get_prediction(L, L + 6, exog_oos=X[L:L + 7]); tengah, batas = r.predicted_mean, r.conf_int(alpha=.05)
print("\nHari ke | ramalan | rentang 95% | sebenarnya")
for i in range(7): print(f"{i + 1:7d} | {tengah[i]:7.0f} | {batas[i, 0]:4.0f} - {batas[i, 1]:4.0f} | {pm[L + i]:.0f}")

plt.figure(figsize=(7, 3.5)); plt.plot(np.arange(-30, 0), pm[L - 30:L], color="#13315C", label="data"); d = np.arange(7)
plt.plot(d, tengah, "o-", color="#2563EB", label="ramalan"); plt.fill_between(d, *batas.T, color="#2563EB", alpha=.15, label="rentang 95%")
plt.plot(d, pm[L:L + 7], "x", color="#F59E0B", label="sebenarnya"); plt.xlabel("hari (0 = hari pertama yang diramal)"); plt.ylabel("PM2.5"); plt.legend(fontsize=8)
plt.tight_layout(); plt.savefig("grafik_49.png", dpi=110)
