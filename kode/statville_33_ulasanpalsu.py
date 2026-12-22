# StatVille 33 · Mencium ulasan palsu: kemiripan TF-IDF dan pola waktu
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
rng = np.random.default_rng(33)
ambil = lambda pilihan: pilihan[rng.integers(len(pilihan))]

# %% 1 Buat 440 ulasan asli dan 60 ulasan pesanan
barang = ["tas", "sepatu", "kipas", "lampu", "blender", "jaket", "panci", "charger", "helm", "kemeja", "rak", "botol"]
cerita = ["dipakai kerja tiap hari", "buat kado ibu", "jahitannya agak miring", "warnanya beda dari foto", "sudah dua minggu masih awet",
          "ukurannya kekecilan", "suaranya agak berisik", "datang sehari lebih cepat", "bungkusnya penyok", "anak saya suka",
          "lumayan untuk harganya", "baru dicoba tadi malam", "bahannya tebal", "tombolnya keras", "cocok di kamar kos"]
pujian = ["bagus", "mantap", "oke", "puas", "biasa saja", "lumayan", "kurang sreg", "suka", "recommended"]
naskah = ["barang bagus seller ramah pengiriman cepat mantap", "barang bagus banget seller ramah pengiriman cepat",
          "seller ramah barang bagus mantap pengiriman cepat sekali"]
asli = [f"{ambil(barang)} {ambil(cerita)} {ambil(pujian)} {ambil(cerita)}" for _ in range(400)]
asli += ["barang bagus seller ramah pengiriman cepat"] * 15 + ["barang bagus"] * 25        # pembeli asli yang malas mengetik
palsu = [f"{ambil(naskah)} {ambil(['', 'kak', 'top', 'gan'])}".strip() for _ in range(60)]
d = pd.DataFrame({"teks": asli + palsu, "palsu": [0] * 440 + [1] * 60})
d["jam"] = np.r_[rng.uniform(0, 30 * 24, 440), 400 + rng.uniform(0, 3, 60)]              # 30 hari vs 3 jam saja
print(d.palsu.map({0: "asli", 1: "pesanan"}).value_counts().to_string())

# %% 2 Ubah ulasan jadi angka: kata yang umum diberi bobot kecil
vek = TfidfVectorizer(); X = vek.fit_transform(d.teks)
bobot = pd.Series(vek.idf_, index=vek.get_feature_names_out())
print("\nBobot kelangkaan kata:"); print(bobot[["barang", "seller", "bagus", "kipas", "penyok"]].round(2).to_string())

# %% 3 Cari kembaran: berapa ulasan lain yang kalimatnya hampir sama?
mirip = cosine_similarity(X); np.fill_diagonal(mirip, 0)
d["kembaran"] = (mirip > 0.8).sum(1)
def nilai(tanda, nama):
    benar = (tanda & (d.palsu == 1)).sum()
    print(f"{nama:22s}: {tanda.sum():3d} ditandai, {benar} benar pesanan, {tanda.sum() - benar} pembeli asli ikut tertuduh")
print(); nilai(d.kembaran >= 5, "Hanya kemiripan teks")

# %% 4 Tambahkan petunjuk kedua: apakah kembarannya muncul di jam yang berdekatan?
dekat = np.abs(d.jam.values[:, None] - d.jam.values[None]) < 3
d["kembaran_serentak"] = ((mirip > 0.8) & dekat).sum(1)
nilai(d.kembaran_serentak >= 5, "Teks + waktu")

plt.figure(figsize=(6.5, 3.5))
for p, w, n in [(0, "#8DA9C4", "asli"), (1, "#F59E0B", "pesanan")]:
    s = d[d.palsu == p]; plt.scatter(s.jam / 24, s.kembaran, s=16, color=w, label=n, alpha=.7)
plt.xlabel("hari ke-"); plt.ylabel("jumlah kembaran teks"); plt.legend(); plt.tight_layout()
plt.savefig("grafik_33.png", dpi=110)
