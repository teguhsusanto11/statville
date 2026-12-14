# StatVille 09 · Mengelompokkan lagu dengan K-means
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
rng = np.random.default_rng(3)

# --- Langkah 1: Siapkan fitur lagu ---
# energy & danceability (0-1), tempo (BPM). Tiga "mood" tersembunyi.
def buat(n, e, d, t):
    return np.c_[rng.normal(e, .07, n), rng.normal(d, .07, n), rng.normal(t, 8, n)]
lagu = pd.DataFrame(np.r_[buat(30, .85, .80, 128),   # pesta
                          buat(30, .25, .30, 75),    # santai
                          buat(30, .55, .45, 100)],  # fokus
                    columns=["energy", "danceability", "tempo"])

# --- Langkah 2: Samakan skala tiap fitur ---
X = StandardScaler().fit_transform(lagu)   # rata-rata 0, sd 1

# --- Langkah 3: Jalankan K-means ---
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
lagu["kelompok"] = km.labels_
print(lagu.groupby("kelompok").mean().round(2))

# --- Langkah 4: Cari K yang pas (metode siku) ---
for k in range(1, 7):
    sse = KMeans(n_clusters=k, n_init=10, random_state=0).fit(X).inertia_
    print(f"K={k}: SSE={sse:6.1f}")
