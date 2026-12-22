# StatVille 66 · Kenapa AI bisa tidak adil: bias data dan ukuran keadilan
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(66)

# %% 1 Buat 20.000 pelamar dari dua kota fiktif dengan kemampuan yang sama
n = 20_000; selatan = rng.random(n) < .4
mampu = rng.normal(0, 1, n)                       # sebaran kemampuan kedua kota sama persis
layak = mampu > .5                                # yang sebenarnya pantas diterima
tes = mampu + rng.normal(0, .5, n)                # nilai tes, sedikit berisik
kampus_utara = rng.random(n) < np.where(selatan, .1, .8)            # petunjuk tidak langsung tentang asal kota
diterima_dulu = mampu + rng.normal(0, .3, n) > np.where(selatan, 1.2, .5)   # manajer lama menuntut lebih dari orang Selatan
print("          | layak | diterima dulu")
for nama, g in [("Utara", ~selatan), ("Selatan", selatan)]: print(f"{nama:9s} | {layak[g].mean():5.0%} | {diterima_dulu[g].mean():.0%}")

# %% 2 Latih AI dengan keputusan lama
latih = np.arange(n) < n // 2; uji = ~latih
def ai(X): m = LogisticRegression().fit(X[latih], diterima_dulu[latih]); return m, m.predict_proba(X)[:, 1]
m, skor = ai(np.c_[tes, selatan]); print(f"\nAkurasi meniru keputusan lama: {((skor > .5) == diterima_dulu)[uji].mean():.0%}")
print(f"Berasal dari Selatan setara dengan nilai tes turun {-m.coef_[0, 1] / m.coef_[0, 0]:.2f}")

# %% 3 Ukur keadilannya per kota
def ukur(nama, terima):
    r = [(terima[uji & g].mean(), (~terima[uji & g & layak]).mean()) for g in (~selatan, selatan)]
    print(f"{nama:30s} | {r[0][0]:5.0%} vs {r[1][0]:3.0%} | {r[0][1]:7.0%} vs {r[1][1]:3.0%}")
print("\nUtara vs Selatan               | tingkat diterima | layak tapi ditolak")
ukur("AI tahu asal kota", skor > .5)
_, s2 = ai(tes[:, None]); ukur("kolom kota dihapus", s2 > .5)
_, s3 = ai(np.c_[tes, kampus_utara]); ukur("kota dihapus, kampus tetap ada", s3 > .5)

# %% 4 Koreksi: pilih ambang per kota supaya yang layak punya peluang yang sama
sasaran = (~(skor[latih & ~selatan & layak] > .5)).mean()     # porsi "layak tapi ditolak" di Utara
ambang = np.quantile(skor[latih & selatan & layak], sasaran)
ukur("ambang Selatan disesuaikan", skor > np.where(selatan, ambang, .5)); print(f"Ambang Utara 0.50, ambang Selatan {ambang:.2f}")

plt.figure(figsize=(7, 3.3)); b = np.linspace(-6, 6, 60); logit = lambda p: np.log(p / (1 - p))
plt.hist(logit(skor[~selatan & layak]), b, density=True, alpha=.6, color="#2563EB", label="Utara, layak"); plt.hist(logit(skor[selatan & layak]), b, density=True, alpha=.6, color="#F59E0B", label="Selatan, layak")
plt.axvline(0, color="#13315C", ls="--"); plt.text(.1, plt.ylim()[1] * .93, "ambang: diterima →", fontsize=8); plt.xlabel("skor AI (log-odds)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_66.png", dpi=110)
