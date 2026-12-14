# StatVille 24 · Kuis kepribadian: 15 jawaban diringkas jadi 3 sifat dengan PCA
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
rng = np.random.default_rng(24)

# --- Langkah 1: Tiga sifat tersembunyi, 5 pertanyaan per sifat (ada yang dibalik, tanda -) ---
soal = {"Suka jadi pusat perhatian": (0, 1), "Mudah ngobrol dengan orang baru": (0, 1),
        "Lebih suka di rumah saat akhir pekan": (0, -1), "Energi naik saat ramai": (0, 1),
        "Diam di grup chat": (0, -1),
        "Tugas selesai sebelum tenggat": (1, 1), "Kamar selalu rapi": (1, 1),
        "Sering lupa janji": (1, -1), "Membuat daftar rencana": (1, 1), "Menunda pekerjaan": (1, -1),
        "Mudah cemas": (2, 1), "Overthinking sebelum tidur": (2, 1), "Tetap tenang saat ditekan": (2, -1),
        "Mood cepat berubah": (2, 1), "Jarang khawatir": (2, -1)}
n = 800
sifat = rng.normal(0, 1, (n, 3))

# --- Langkah 2: Jawaban skala 1-5 = sifat + noise, dibulatkan ---
jawab = pd.DataFrame({s: np.clip(np.round(3 + 1.0 * arah * sifat[:, k] + rng.normal(0, .8, n)), 1, 5)
                      for s, (k, arah) in soal.items()})
print("Contoh jawaban 1 orang:", jawab.iloc[0, :5].astype(int).tolist(), "...")

# --- Langkah 3: PCA: berapa komponen yang menjelaskan sebagian besar variasi? ---
Z = StandardScaler().fit_transform(jawab)
pca = PCA().fit(Z)
print("Variansi terjelaskan:", (pca.explained_variance_ratio_[:5] * 100).round(1), "%")
print(f"3 komponen pertama = {pca.explained_variance_ratio_[:3].sum():.0%} dari seluruh variasi")

# --- Langkah 4: Lihat soal mana yang membentuk tiap komponen (loading terbesar) ---
pca3 = PCA(3, random_state=0).fit(Z)
load = pd.DataFrame(pca3.components_.T, index=jawab.columns, columns=["K1", "K2", "K3"])
for k in load:
    top = load[k].abs().sort_values(ascending=False).index[:3]
    print(f"{k}: " + "; ".join(f"{s} ({load.loc[s, k]:+.2f})" for s in top))
print("(Tanda + atau - hanya arah: K2 negatif = makin teliti.)")
skor = pca3.transform(Z[:1])[0]
print("\nSkor orang pertama pada 3 komponen:", skor.round(2), "| sifat aslinya:", sifat[0].round(2))

plt.figure(figsize=(5, 3.5))
plt.bar(range(1, 16), pca.explained_variance_ratio_ * 100); plt.xlabel("komponen ke-")
plt.ylabel("% variasi dijelaskan"); plt.title("Scree plot"); plt.tight_layout(); plt.savefig("grafik_24.png", dpi=110)
