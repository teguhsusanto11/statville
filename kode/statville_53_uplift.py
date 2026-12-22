# StatVille 53 · Siapa yang dikirimi iklan: uplift modeling dengan dua model
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.ensemble import GradientBoostingClassifier
rng = np.random.default_rng(53)

# %% 1 Buat 20.000 pengguna dan lakukan eksperimen: separuh melihat iklan, separuh tidak
n = 20_000
condong = rng.random(n)                           # 0 = pasti menolak, 1 = pasti mendukung
minat = rng.random(n)                             # 0 = jarang mengikuti berita politik, 1 = sangat mengikuti
def peluang(c, m, iklan):
    dasar = 1 / (1 + np.exp(-8 * (c - .5)))
    efek = .30 * np.exp(-((c - .5) / .15) ** 2) * (1 - m) - .08 * np.exp(-((c - .1) / .1) ** 2)
    return np.clip(dasar + iklan * efek, 0, 1)
iklan = rng.random(n) < .5                        # ditentukan dengan undian
pilih = rng.random(n) < peluang(condong, minat, iklan)
print(f"Tanpa iklan {pilih[~iklan].mean():.1%} mendukung, dengan iklan {pilih[iklan].mean():.1%}")
print(f"Rata-rata efek iklan: {(pilih[iklan].mean() - pilih[~iklan].mean()) * 100:+.1f} poin")

# %% 2 Latih dua model: satu untuk yang melihat iklan, satu untuk yang tidak
X = np.c_[condong, minat]; latih = np.arange(n) < n // 2; uji = ~latih
model = {t: GradientBoostingClassifier(n_estimators=60, max_depth=3, learning_rate=.08, min_samples_leaf=100, random_state=0)
         .fit(X[latih & (iklan == t)], pilih[latih & (iklan == t)]) for t in [True, False]}
def uplift(X): return model[True].predict_proba(X)[:, 1] - model[False].predict_proba(X)[:, 1]
print("\nPengguna               | tanpa iklan | dengan iklan | selisih")
for nama, c, m in [("pendukung setia", .95, .5), ("ragu, jarang baca", .5, .1), ("ragu, rajin baca", .5, .9), ("penolak keras", .1, .5)]:
    a, b = (model[t].predict_proba([[c, m]])[0, 1] for t in [False, True])
    print(f"{nama:22s} | {a:11.0%} | {b:12.0%} | {(b - a) * 100:+.0f} poin")

# %% 3 Bandingkan tiga cara memilih 20% orang yang dikirimi iklan
Xu, iu, pu = X[uji], iklan[uji], pilih[uji]; k = len(Xu) // 5
skor = {"diundi": rng.random(len(Xu)), "paling mungkin mendukung": model[False].predict_proba(Xu)[:, 1], "uplift tertinggi": uplift(Xu)}
print("\nCara memilih              | tambahan suara per 1.000 iklan (diukur di data uji)")
for nama, s in skor.items():
    i = np.argsort(-s)[:k]
    print(f"{nama:25s} | {(pu[i][iu[i]].mean() - pu[i][~iu[i]].mean()) * 1000:+.0f}")

# %% 4 Lihat siapa yang dipilih, dan apa jadinya kalau semua orang dikirimi
urut = np.argsort(-skor["uplift tertinggi"]); benar = peluang(*Xu.T, 1) - peluang(*Xu.T, 0)
print("\nPorsi dikirimi | tambahan suara per 1.000 pengguna (efek sebenarnya)")
for q in [.1, .2, .4, .6, 1]: print(f"{q:14.0%} | {benar[urut[:int(q * len(Xu))]].sum() / len(Xu) * 1000:.0f}")
i = urut[:k]; print(f"Yang dipilih: rata-rata condong {Xu[i, 0].mean():.2f}, rata-rata minat {Xu[i, 1].mean():.2f}")

g = np.linspace(0, 1, 60); C, M = np.meshgrid(g, g); fig, ax = plt.subplots(1, 2, figsize=(8, 3.4), sharey=True)
for a, z, j in zip(ax, [peluang(C, M, 1) - peluang(C, M, 0), uplift(np.c_[C.ravel(), M.ravel()]).reshape(C.shape)], ["efek sebenarnya", "tebakan model"]):
    im = a.pcolormesh(C, M, z * 100, cmap="RdBu", vmin=-30, vmax=30); a.set_title(j, fontsize=10); a.set_xlabel("menolak ← condong → mendukung")
ax[0].set_ylabel("minat pada politik"); fig.colorbar(im, ax=ax, label="poin"); plt.savefig("grafik_53.png", dpi=110, bbox_inches="tight")
