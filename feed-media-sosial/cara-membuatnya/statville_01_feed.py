# StatVille 01 · Rekomendasi feed dengan collaborative filtering
import numpy as np
import pandas as pd

# --- Langkah 1: Siapkan data tontonan ---
# Nilai = berapa bagian video yang ditonton (0 = belum/skip, 1 = tuntas)
data = pd.DataFrame(
    [[1.0, 0.9, 0.0, 0.1, 0.0, 0.8],
     [0.9, 1.0, 0.2, 0.0, 0.1, 0.9],
     [0.0, 0.1, 1.0, 0.9, 0.8, 0.0],
     [0.1, 0.0, 0.9, 1.0, 0.9, 0.2],
     [1.0, 0.0, 0.0, 0.0, 0.0, 0.0]],
    index=["Ani", "Budi", "Citra", "Dodi", "Kamu"],
    columns=["kucing", "anjing", "bola", "otomotif", "game", "hamster"])
print(data, "\n")

# --- Langkah 2: Ukur kemiripan selera (cosine similarity) ---
def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

kamu = data.loc["Kamu"].values
mirip = pd.Series({u: cosine(kamu, data.loc[u].values)
                   for u in data.index if u != "Kamu"})
print("Kemiripan dengan Kamu:\n", mirip.round(2), "\n")

# --- Langkah 3: Tebak skor konten yang belum kamu tonton ---
belum = data.columns[kamu == 0]
lain = data.drop("Kamu")
skor = (lain[belum].T @ mirip) / mirip.sum()   # rata-rata berbobot
print("Tebakan skor:\n", skor.sort_values(ascending=False).round(2), "\n")

# --- Langkah 4: Susun feed ---
feed = skor.sort_values(ascending=False).index[:3]
print("Feed untukmu:", list(feed))
