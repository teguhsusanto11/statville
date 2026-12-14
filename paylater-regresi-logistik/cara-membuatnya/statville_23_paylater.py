# StatVille 23 · Limit paylater: regresi logistik memperkirakan peluang gagal bayar
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score
rng = np.random.default_rng(23)

# --- Langkah 1: Riwayat 5.000 peminjam lama (gaji juta Rp/bulan, dll.) ---
n = 5000
d = pd.DataFrame({"gaji": rng.lognormal(1.6, .45, n).round(1),
                  "umur_akun_bln": rng.integers(1, 60, n),
                  "telat_12bln": rng.poisson(.8, n),
                  "rasio_cicilan": rng.uniform(0, .7, n).round(2)})
logit = -2.2 - .25 * d.gaji - .03 * d.umur_akun_bln + .7 * d.telat_12bln + 3.5 * d.rasio_cicilan
d["gagal_bayar"] = rng.random(n) < 1 / (1 + np.exp(-logit))
print(f"Porsi gagal bayar di data: {d.gagal_bayar.mean():.1%}")

# --- Langkah 2: Latih regresi logistik ---
X, y = d.drop(columns="gagal_bayar"), d.gagal_bayar
Xl, Xu, yl, yu = train_test_split(X, y, test_size=.3, random_state=0, stratify=y)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(Xl, yl)
print(f"AUC data uji: {roc_auc_score(yu, model.predict_proba(Xu)[:, 1]):.2f} (0,5 = tebak koin, 1 = sempurna)")

# --- Langkah 3: Baca koefisien sebagai rasio odds (per 1 simpangan baku) ---
koef = pd.Series(model[-1].coef_[0], index=X.columns)
print("\nRasio odds gagal bayar (per kenaikan 1 sd):")
print(np.exp(koef).round(2).sort_values().to_string())

# --- Langkah 4: Dua pemohon bergaji sama, limit berbeda ---
pemohon = pd.DataFrame({"gaji": [6, 6], "umur_akun_bln": [36, 3],
                        "telat_12bln": [0, 3], "rasio_cicilan": [.1, .5]}, index=["Rina", "Dodi"])
pemohon["P_gagal"] = model.predict_proba(pemohon[X.columns])[:, 1]
pemohon["limit_juta"] = np.select([pemohon.P_gagal < .05, pemohon.P_gagal < .15, pemohon.P_gagal < .3],
                                  [pemohon.gaji * 2, pemohon.gaji * 1, pemohon.gaji * .3], 0).round(1)
print("\n", pemohon.round(3).to_string())

x = np.linspace(-6, 6, 200)
plt.figure(figsize=(5, 3.5)); plt.plot(x, 1 / (1 + np.exp(-x)))
plt.xlabel("skor risiko (gabungan variabel)"); plt.ylabel("peluang gagal bayar"); plt.title("Fungsi sigmoid")
plt.tight_layout(); plt.savefig("grafik_23.png", dpi=110)
