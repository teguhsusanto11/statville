# StatVille 47 · Jumlah benar sama, skor berbeda: Item Response Theory
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(47)

# %% 1 Simulasikan 1.000 peserta mengerjakan 30 soal
mampu = rng.normal(0, 1, 1000)                               # kemampuan: 0 = rata-rata
sulit = np.sort(rng.normal(0, 1, 30))                        # soal 1 paling mudah, soal 30 paling sulit
tajam = rng.uniform(.4, 2.2, 30)                             # seberapa baik soal membedakan peserta
P = lambda t, a, b: 1 / (1 + np.exp(-a * (np.asarray(t)[..., None] - b)))
jawab = (rng.random((1000, 30)) < P(mampu, tajam, sulit)).astype(int)
print("Porsi peserta yang benar:", ", ".join(f"soal {s + 1} {jawab[:, s].mean():.0%}" for s in [0, 14, 29]))

# %% 2 Taksir ciri setiap soal dari jawaban semua peserta
z = jawab.sum(1); z = (z - z.mean()) / z.std()                # skor mentah sebagai tebakan awal kemampuan
a, b = np.zeros(30), np.zeros(30)
for s in range(30):
    m = LogisticRegression(max_iter=500).fit(z[:, None], jawab[:, s]); a[s] = m.coef_[0, 0]; b[s] = -m.intercept_[0] / a[s]
print(f"\nKecocokan taksiran dengan aslinya: kesulitan {np.corrcoef(b, sulit)[0, 1]:.2f}, daya beda {np.corrcoef(a, tajam)[0, 1]:.2f}")

# %% 3 Taksir kemampuan: nilai mana yang paling cocok dengan pola jawabannya?
kisi = np.linspace(-4, 4, 161); awal = np.exp(-kisi ** 2 / 2)
def taksir(j, a, b):
    p = P(kisi, a, b); w = awal * np.prod(np.where(j == 1, p, 1 - p), axis=1)
    return (w * kisi).sum() / w.sum()
skor = np.array([taksir(j, a, b) for j in jawab])
print(f"Korelasi dengan kemampuan asli: jumlah benar {np.corrcoef(jawab.sum(1), mampu)[0, 1]:.3f}, IRT {np.corrcoef(skor, mampu)[0, 1]:.3f}")

# %% 4 Bandingkan peserta yang sama-sama benar 18 soal
sama = np.where(jawab.sum(1) == 18)[0]; urut = sama[np.argsort(skor[sama])]
print(f"\n{len(sama)} peserta sama-sama benar 18. Skala 500 + 100 x kemampuan:")
top = np.argsort(-a)[:10]                                    # 10 soal dengan daya beda tertinggi
for n, i in [("terendah", urut[0]), ("tertinggi", urut[-1])]:
    print(f"  {n:9s}: skor {500 + 100 * skor[i]:.0f}, benar {jawab[i, top].sum()} dari 10 soal berdaya beda tinggi")
rata = np.full(30, a.mean())
print("Kalau semua soal dianggap sama tajam:", " dan ".join(f"{500 + 100 * taksir(jawab[i], rata, b):.0f}" for i in [urut[0], urut[-1]]))

fig, ax = plt.subplots(1, 2, figsize=(9, 3.5))
for s, w in [(top[0], "#2563EB"), (np.argmin(a), "#F59E0B")]: ax[0].plot(kisi, P(kisi, a[s], b[s]) * 100, color=w, label=f"soal {s + 1}: daya beda {a[s]:.1f}")
ax[0].legend(fontsize=8); ax[0].set_xlabel("kemampuan"); ax[0].set_ylabel("peluang benar (%)")
ax[1].scatter(jawab.sum(1), 500 + 100 * skor, s=6, color="#8DA9C4"); ax[1].scatter([18] * len(sama), 500 + 100 * skor[sama], s=12, color="#2563EB")
ax[1].set_xlabel("jumlah benar"); ax[1].set_ylabel("skor IRT"); plt.tight_layout(); plt.savefig("grafik_47.png", dpi=110)
