# StatVille 39 · Ramalan flu dari kata pencarian: overfitting dan validasi silang
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.feature_selection import SelectKBest, f_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score, KFold
from sklearn.pipeline import make_pipeline
rng = np.random.default_rng(39)

# %% 1 Buat 3 tahun kasus flu mingguan dan 500 kata pencarian
minggu = np.arange(156)
flu = 50 + 30 * np.cos(2 * np.pi * minggu / 52) + rng.normal(0, 8, 156)
X = rng.normal(0, 1, (156, 500))                                    # 495 kata tidak ada hubungannya dengan flu
for i in range(5): X[:, i] = (flu - 50) / 25 + rng.normal(0, .9, 156)     # hanya 5 kata yang berkaitan
latih, uji = slice(0, 104), slice(104, 156)                         # belajar dari 2 tahun, diuji di tahun ketiga
r = np.array([np.corrcoef(X[latih, i], flu[latih])[0, 1] for i in range(500)])
print("Korelasi 5 kata yang berkaitan  :", np.sort(r[:5])[::-1].round(2).tolist())
print("Korelasi 5 kata kebetulan teratas:", np.sort(r[5:])[::-1][:5].round(2).tolist())

# %% 2 Tambah kata sedikit demi sedikit: apa yang terjadi di data lama dan data baru?
model = lambda k: make_pipeline(SelectKBest(f_regression, k=k), LinearRegression())
galat = lambda m, b: np.sqrt(np.mean((m.predict(X[b]) - flu[b]) ** 2))
K = [1, 2, 5, 10, 20, 40, 60, 80, 95]; L, U = [], []
print("\nJumlah kata | meleset di data lama | meleset di tahun baru")
for k in K:
    m = model(k).fit(X[latih], flu[latih]); L.append(galat(m, latih)); U.append(galat(m, uji))
    print(f"{k:11d} | {L[-1]:20.1f} | {U[-1]:.1f}")

# %% 3 Validasi silang: berlatih ujian memakai data lama saja
cv = [-cross_val_score(model(k), X[latih], flu[latih], cv=KFold(5), scoring="neg_root_mean_squared_error").mean() for k in K]
print("\nJumlah kata | meleset menurut validasi silang")
for k, c in zip(K, cv): print(f"{k:11d} | {c:.1f}")

# %% 4 Pilih jumlah kata, lalu ujikan ke tahun baru
pilih = K[int(np.argmin(cv))]
print(f"\nPilihan validasi silang : {pilih} kata, meleset {U[K.index(pilih)]:.1f} di tahun baru")
print(f"Paling cocok data lama  : {K[int(np.argmin(L))]} kata, meleset {U[int(np.argmin(L))]:.1f} di tahun baru")
print(f"Tebakan 'selalu rata-rata': meleset {np.std(flu[uji] - flu[latih].mean()):.1f}")

plt.figure(figsize=(6, 3.5)); plt.plot(K, L, "o-", color="#8DA9C4", label="data lama"); plt.plot(K, U, "o-", color="#2563EB", label="tahun baru")
plt.plot(K, cv, "--", color="#F59E0B", label="validasi silang"); plt.xlabel("jumlah kata yang dipakai"); plt.ylabel("rata-rata meleset (kasus)")
plt.legend(); plt.tight_layout(); plt.savefig("grafik_39.png", dpi=110)
