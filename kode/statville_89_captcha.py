# StatVille 89 · Suara mayoritas: dari klik banyak orang menjadi label (penggunanya simulasi)
from math import comb
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(89)

# %% 1 Tiga orang, masing-masing benar 80%
def mayoritas(n, p): return sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
print(f"tepat 2 benar: 3 x 0,8 x 0,8 x 0,2 = {3 * .8 * .8 * .2:.3f} | ketiganya benar: {.8 ** 3:.3f} | jumlah {mayoritas(3, .8):.3f}")

# %% 2 Tambah orangnya, ubah kemampuannya
print("\nBanyak orang  | " + " ".join(f"{n:6d}" for n in (1, 3, 5, 9, 21)))
for p in (.9, .8, .6, .5, .4): print(f"tiap orang {p:.0%} | " + " ".join(f"{mayoritas(n, p):6.1%}" for n in (1, 3, 5, 9, 21)))

# %% 3 Kumpulkan 3.000 gambar, lima pengguna per gambar; seperempatnya mengeklik asal
G, U = 3000, 600; jawab = rng.random(G) < .5; asal = rng.random(U) < .25; pandai = np.where(asal, .5, rng.uniform(.75, .97, U))
siapa = np.array([rng.choice(U, 5, replace=False) for _ in range(G)]); klik = np.where(rng.random((G, 5)) < pandai[siapa], jawab[:, None], ~jawab[:, None])
print(f"\nSatu orang: {(klik[:, 0] == jawab).mean():.1%} benar | mayoritas lima orang: {((klik.sum(1) > 2) == jawab).mean():.1%} benar")

# %% 4 Beri setiap orang 20 gambar yang jawabannya sudah diketahui, lalu timbang suaranya
uji = rng.binomial(20, pandai); nilai = (uji + 1) / 22; bobot = np.log(nilai / (1 - nilai))      # benar terus: berat; setengah-setengah: nol
skor = ((2 * klik - 1) * bobot[siapa]).sum(1); print(f"Bobot kalau benar 20: {np.log(21):.1f} | benar 16: {np.log(17 / 5):.1f} | benar 10: {np.log(11 / 11):.1f}")
print(f"Mayoritas berbobot: {((skor > 0) == jawab).mean():.1%} benar")
yakin = np.abs(skor) > 3; print(f"Hanya yang suaranya kompak ({yakin.mean():.0%} gambar): {((skor > 0) == jawab)[yakin].mean():.1%} benar | sisanya ditanyakan lagi ke orang lain")

plt.figure(figsize=(6.8, 3.8)); n = np.arange(1, 42, 2)
for p, c in [(.9, "#13315C"), (.8, "#2563EB"), (.6, "#8DA9C4"), (.5, "#9CA3AF"), (.4, "#F59E0B")]: plt.plot(n, [mayoritas(int(k), p) * 100 for k in n], "o-", ms=3.5, color=c, label=f"tiap orang benar {p:.0%}")
plt.xlabel("banyak orang yang ditanya"); plt.ylabel("keputusan mayoritas benar (%)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_89.png", dpi=110)
