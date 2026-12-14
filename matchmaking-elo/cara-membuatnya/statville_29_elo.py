# StatVille 29 · Matchmaking game online: rating Elo
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(29)

# --- Langkah 1: Peluang menang menurut Elo ---
def peluang(ra, rb): return 1 / (1 + 10 ** ((rb - ra) / 400))
for beda in [0, 100, 200, 400]:
    print(f"Selisih rating {beda:3d}: peluang pemain kuat menang {peluang(beda, 0):.0%}")

# --- Langkah 2: 200 pemain dengan kemampuan tersembunyi, semua mulai dari rating 1000 ---
n = 200
skill = rng.normal(1000, 200, n)
rating = np.full(n, 1000.0)
K = 32                                             # seberapa cepat rating bergerak

# --- Langkah 3: Main 20.000 pertandingan: lawan dicari yang ratingnya berdekatan ---
korelasi = []
for i in range(20000):
    a = rng.integers(n)
    dekat = np.argsort(np.abs(rating - rating[a]))[1:11]   # 10 lawan terdekat
    b = rng.choice(dekat)
    menang = rng.random() < peluang(skill[a], skill[b])    # hasil ditentukan kemampuan asli
    harap = peluang(rating[a], rating[b])
    rating[a] += K * (menang - harap); rating[b] -= K * (menang - harap)
    if (i + 1) % 2000 == 0: korelasi.append(np.corrcoef(skill, rating)[0, 1])
print("\nKorelasi rating vs kemampuan asli tiap 2.000 laga:", np.round(korelasi, 2))

# --- Langkah 4: Apakah pertandingan jadi seimbang? ---
selisih = []
for _ in range(2000):
    a = rng.integers(n); b = rng.choice(np.argsort(np.abs(rating - rating[a]))[1:11])
    selisih.append(peluang(skill[a], skill[b]))
selisih = np.array(selisih)
print(f"Laga yang peluangnya 35-65% (seimbang): {((selisih > .35) & (selisih < .65)).mean():.0%}")
acak = peluang(skill[rng.integers(n, size=2000)], skill[rng.integers(n, size=2000)])
print(f"Kalau lawan diacak tanpa rating     : {((acak > .35) & (acak < .65)).mean():.0%}")

plt.figure(figsize=(4.5, 4)); plt.scatter(skill, rating, s=6)
plt.xlabel("kemampuan asli"); plt.ylabel("rating Elo setelah 20.000 laga"); plt.tight_layout()
plt.savefig("grafik_29.png", dpi=110)
