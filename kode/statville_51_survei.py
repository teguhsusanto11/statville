# StatVille 51 · Kenapa hasil survei berbeda: pembobotan sampel dan house effect
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(51)

# %% 1 Buat 1 juta pemilih, supaya jawaban yang benar diketahui
usia = ["17-30", "31-50", "51+"]
porsi = np.array([.30, .40, .30])                 # susunan usia seluruh pemilih
suka = np.array([.45, .32, .20])                  # yang memilih Partai Melati (fiktif) di tiap kelompok
kelompok = rng.choice(3, 1_000_000, p=porsi)
pilih = rng.random(1_000_000) < suka[kelompok]
print(f"Dukungan sebenarnya untuk Partai Melati: {pilih.mean():.1%}")
for i, u in enumerate(usia): print(f"  usia {u:>5s}: {pilih[kelompok == i].mean():.1%} (porsi pemilih {porsi[i]:.0%})")

# %% 2 Empat lembaga mengambil sampel dengan cara yang berbeda
lembaga = {"A tatap muka": ([.30, .40, .30], 1200, 0), "B panel daring": ([.60, .30, .10], 1200, 0),
           "C telepon rumah": ([.15, .35, .50], 1200, 0), "D daring, tanya mengarahkan": ([.55, .30, .15], 1200, .04)}
sampel = {}
for nama, (susunan, n, geser) in lembaga.items():
    g = rng.choice(3, n, p=susunan)
    sampel[nama] = g, rng.random(n) < suka[g] + geser   # geser: cara bertanya menambah jawaban "ya"
    print(f"{nama:28s} mentah {sampel[nama][1].mean():.1%}")

# %% 3 Beri bobot supaya susunan usia sampel sama dengan susunan usia pemilih
def berbobot(g, y):
    w = (porsi / np.bincount(g, minlength=3) * len(g))[g]       # porsi seharusnya / porsi di sampel
    p = (w * y).sum() / w.sum(); n_efektif = w.sum() ** 2 / (w ** 2).sum()
    return p, n_efektif, 1.96 * np.sqrt(p * (1 - p) / n_efektif)
hasil = {}
print("\nLembaga                      | mentah | berbobot | setara sampel | margin")
for nama, (g, y) in sampel.items():
    hasil[nama] = p, ne, m = berbobot(g, y)
    print(f"{nama:28s} | {y.mean():6.1%} | {p:8.1%} | {ne:8.0f} org  | ±{m:.1%}")

# %% 4 Ulangi 1.000 kali: apakah lembaga itu cuma sial, atau memang selalu bergeser?
print("\nRata-rata melesetnya dari 1.000 survei ulang (poin persen)")
for nama, (susunan, n, geser) in lembaga.items():
    e = []
    for _ in range(1000):
        g = rng.choice(3, n, p=susunan); y = rng.random(n) < suka[g] + geser
        e.append([y.mean() - pilih.mean(), berbobot(g, y)[0] - pilih.mean()])
    e = np.mean(e, 0) * 100; print(f"{nama:28s} mentah {e[0]:+5.1f} | berbobot {e[1]:+5.1f}")

fig, ax = plt.subplots(figsize=(7.5, 3.2)); k = list(hasil)[::-1]
ax.axvline(pilih.mean() * 100, color="#F59E0B", ls="--", label="sebenarnya")
ax.plot([sampel[n][1].mean() * 100 for n in k], k, "o", color="#8DA9C4", ms=9, label="mentah")
ax.errorbar([hasil[n][0] * 100 for n in k], k, xerr=[hasil[n][2] * 100 for n in k], fmt="o", color="#2563EB", capsize=4, label="berbobot ± margin")
ax.set_xlabel("dukungan Partai Melati (%)"); ax.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_51.png", dpi=110)
