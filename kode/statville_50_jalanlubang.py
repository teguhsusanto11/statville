# StatVille 50 · Menemukan jalan berlubang dari getaran HP: DBSCAN
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.cluster import DBSCAN
rng = np.random.default_rng(50)

# %% 1 Simulasikan 300 perjalanan melewati jalan sepanjang 2 km
PANJANG = 2000
lubang = np.array([150, 420, 445, 800, 1100, 1390, 1650, 1900]); polisi_tidur = np.array([600, 1250])
def jalan():
    x = np.arange(0, PANJANG, 5.0)                                         # sensor mencatat tiap 5 meter
    getar = rng.normal(0, .8, len(x))
    for p, kena, kuat in [(lubang, .6, 7), (polisi_tidur, .95, 6)]:        # 6 dari 10 pengendara kena lubang
        for q in p:
            if rng.random() < kena: getar[int(q / 5)] += rng.normal(kuat, 1.2)
    for _ in range(rng.poisson(.8)): getar[rng.integers(len(x))] += rng.normal(6, 1)     # HP jatuh, rem mendadak
    return x, getar
x, g = jalan(); print("Getaran satu perjalanan di sekitar meter 150:", g[27:34].round(1).tolist())

# %% 2 Ambil lonjakan tajam dari setiap perjalanan
titik = []
for i in range(300):
    x, g = jalan(); batas = g.mean() + 4 * np.median(np.abs(g - np.median(g))) * 1.48
    for q in x[g > batas]: titik.append([q + rng.normal(0, 4), rng.normal(0, 4)])        # GPS meleset sekitar 4 m
titik = np.array(titik); print(f"\n{len(titik)} lonjakan terkumpul dari 300 perjalanan")

# %% 3 Cari tempat yang ramai lonjakan dengan DBSCAN
db = DBSCAN(eps=5, min_samples=20).fit(titik); lab = db.labels_
print(f"{lab.max() + 1} kumpulan ditemukan, {np.sum(lab == -1)} lonjakan sendirian diabaikan\n")
print("Letak (m) | lonjakan | yang sebenarnya ada di sana")
pusat = sorted((titik[lab == k, 0].mean(), np.sum(lab == k)) for k in range(lab.max() + 1))
for p, n in pusat:
    apa = "lubang" if np.abs(lubang - p).min() < 10 else "polisi tidur" if np.abs(polisi_tidur - p).min() < 10 else "tidak ada apa-apa"
    print(f"{p:9.0f} | {n:8d} | {apa}")

# %% 4 Bagaimana kalau jarak dan jumlah minimalnya diubah?
print("\nJarak (m) | minimal titik | kumpulan | lubang ketemu (dari 8)")
for e, m in [(1, 20), (5, 20), (5, 2), (20, 20)]:
    l = DBSCAN(eps=e, min_samples=m).fit(titik).labels_; c = [titik[l == k, 0].mean() for k in range(l.max() + 1)]
    ketemu = sum(any(abs(q - v) < 10 for v in c) for q in lubang); print(f"{e:9d} | {m:13d} | {len(c):8d} | {ketemu}")

plt.figure(figsize=(9, 2.8)); s = lab == -1; plt.scatter(*titik[s].T, s=8, color="#CBD5E1", label="sendirian"); plt.scatter(*titik[~s].T, s=8, color="#2563EB", label="kumpulan")
plt.plot(lubang, [18] * 8, "v", color="#F59E0B", label="lubang asli"); plt.plot(polisi_tidur, [18] * 2, "s", color="#6B7280", label="polisi tidur")
plt.ylim(-20, 24); plt.xlabel("meter"); plt.ylabel("geser (m)"); plt.legend(ncol=4, fontsize=8, loc="lower center"); plt.tight_layout(); plt.savefig("grafik_50.png", dpi=110)
