# StatVille 44 · Tombol auto enhance: histogram dan distribusi kumulatif
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(44)

# %% 1 Buat foto gelap: orang di depan jendela (nilai piksel 0 hitam sampai 255 putih)
y, x = np.mgrid[0:200, 0:300]
foto = 22 + 10 * np.sin(x / 25) + 8 * (y / 200)                          # dinding gelap
foto[20:120, 190:280] = 215 + .2 * (y[20:120, 190:280])                 # jendela terang
foto[(x - 100) ** 2 + (y - 75) ** 2 < 32 ** 2] = 44                     # wajah
foto[((x - 100) / 60) ** 2 + ((y - 190) / 80) ** 2 < 1] = 34            # badan
foto[(x - 88) ** 2 + (y - 70) ** 2 < 16] = foto[(x - 112) ** 2 + (y - 70) ** 2 < 16] = 30     # mata
foto = np.clip(foto + rng.normal(0, 3, foto.shape), 0, 255).astype(np.uint8)
print(f"Rata-rata kecerahan: {foto.mean():.0f} dari 255")
print(f"Piksel yang lebih gelap dari 64: {(foto < 64).mean():.0%}")

# %% 2 Hitung histogram, lalu jumlahkan pelan-pelan jadi distribusi kumulatif
hist = np.bincount(foto.ravel(), minlength=256)
cdf = hist.cumsum() / foto.size
print("\nNilai piksel | porsi piksel yang nilainya segitu atau lebih gelap")
for v in [16, 32, 48, 64, 200]: print(f"{v:12d} | {cdf[v]:.0%}")

# %% 3 Pakai porsi itu sebagai kecerahan yang baru
peta = (cdf * 255).round().astype(np.uint8)
hasil = peta[foto]
print("\nLama -> baru:", ", ".join(f"{v} -> {peta[v]}" for v in [16, 32, 48, 64, 220]))

# %% 4 Bandingkan dengan sekadar menambah terang
terang = np.clip(foto.astype(int) + 90, 0, 255).astype(np.uint8)
wajah, mata = (x - 100) ** 2 + (y - 90) ** 2 < 100, (x - 88) ** 2 + (y - 70) ** 2 < 16
print("\nVersi          | rata-rata | beda wajah dan mata | piksel jadi putih polos")
for n, f in [("asli", foto), ("ditambah 90", terang), ("equalization", hasil)]:
    print(f"{n:14s} | {f.mean():9.0f} | {f[wajah].mean() - f[mata].mean():19.0f} | {(f == 255).mean():.0%}")

fig, ax = plt.subplots(2, 3, figsize=(9, 4.6), height_ratios=[2, 1])
for i, (n, f) in enumerate([("asli", foto), ("ditambah 90", terang), ("equalization", hasil)]):
    ax[0, i].imshow(f, cmap="gray", vmin=0, vmax=255); ax[0, i].set_title(n, fontsize=10); ax[0, i].axis("off")
    ax[1, i].hist(f.ravel(), 64, range=(0, 256), color="#2563EB"); ax[1, i].set_yticks([])
plt.tight_layout(); plt.savefig("grafik_44.png", dpi=110)
