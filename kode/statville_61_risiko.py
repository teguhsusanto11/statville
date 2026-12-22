# StatVille 61 · Takut pesawat, santai naik motor: risiko absolut dan bias ketersediaan
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(61)

# %% 1 Samakan satuannya: kematian per 100 juta kilometer
per_miliar_mil = {"motor": 212, "mobil": 7.3, "kereta": .43, "bus": .11, "pesawat": .07}   # Savage (2013), Amerika Serikat 2000-2009
risiko = {k: v / 1.609344 / 10 for k, v in per_miliar_mil.items()}
print("Kendaraan | kematian per 100 juta km | dibanding pesawat")
for k, r in risiko.items(): print(f"{k:9s} | {r:24.4f} | {r / risiko['pesawat']:7.0f} kali")

# %% 2 Kalikan dengan jarak yang benar-benar kamu tempuh
jarak = {"motor ke kantor, 20 km x 300 hari": ("motor", 6000), "mobil ke kantor, 20 km x 300 hari": ("mobil", 6000),
         "mudik naik motor, 700 km x 2": ("motor", 1400), "mudik naik mobil, 700 km x 2": ("mobil", 1400), "mudik naik pesawat, 700 km x 2": ("pesawat", 1400)}
print("\nPerjalanan dalam setahun             | risiko meninggal | per 10 juta orang")
for n, (k, km) in jarak.items():
    p = risiko[k] * km / 1e8; satu = f"{1 / p:,.0f}".replace(",", "."); print(f"{n:36s} | 1 dari {satu:>10s} | {p * 1e7:8.1f}")

# %% 3 Tiru berita: kecelakaan pesawat hampir selalu diliput, kecelakaan motor jarang
korban = {"motor": 20_000, "mobil": 4_000, "bus": 300, "pesawat": 60}                       # angka karangan untuk simulasi
diliput = {"motor": .002, "mobil": .01, "bus": .10, "pesawat": 1.0}                         # peluang satu korban masuk berita
berita = {k: rng.binomial(korban[k], diliput[k]) * (20 if k == "pesawat" else 1) for k in korban}  # satu korban pesawat diulang 20 kali
print("\nKendaraan | porsi korban | porsi berita")
for k in korban: print(f"{k:9s} | {korban[k] / sum(korban.values()):12.1%} | {berita[k] / sum(berita.values()):.1%}")

# %% 4 Kalau rasa takut mengikuti berita, seberapa jauh melesetnya?
print("\nKendaraan | porsi berita dibagi porsi korban")
for k in korban: print(f"{k:9s} | {berita[k] / sum(berita.values()) / (korban[k] / sum(korban.values())):.2f} kali")

fig, ax = plt.subplots(1, 2, figsize=(8.5, 3.3)); k = list(risiko)[::-1]
b = ax[0].barh(k, [risiko[i] for i in k], color="#2563EB"); ax[0].set_xscale("log"); ax[0].set_xlabel("kematian per 100 juta km (skala kelipatan 10)")
y = np.arange(4); n = list(korban)
ax[1].barh(y - .2, [korban[i] / sum(korban.values()) * 100 for i in n], .4, color="#8DA9C4", label="porsi korban"); ax[1].barh(y + .2, [berita[i] / sum(berita.values()) * 100 for i in n], .4, color="#F59E0B", label="porsi berita")
ax[1].set_yticks(y, n); ax[1].set_xlabel("% (simulasi)"); ax[1].invert_yaxis(); ax[1].legend(fontsize=8, loc="center right"); plt.tight_layout(); plt.savefig("grafik_61.png", dpi=110)
