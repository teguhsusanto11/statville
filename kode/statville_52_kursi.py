# StatVille 52 · Dari suara menjadi kursi: Sainte-Laguë, ambang batas, dan indeks Gallagher
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(4)

# %% 1 Tulis aturan pembagian kursi, lalu coba di satu dapil
def bagi_kursi(suara, kursi, pembagi):
    dapat = np.zeros(len(suara), int)
    for _ in range(kursi):                        # satu kursi setiap putaran
        hasil_bagi = suara / pembagi(dapat)       # suara dibagi angka yang naik setiap dapat kursi
        dapat[np.argmax(hasil_bagi)] += 1
    return dapat
sainte_lague = lambda k: 2 * k + 1                # 1, 3, 5, 7, ...
dhondt = lambda k: k + 1                          # 1, 2, 3, 4, ...
contoh = np.array([100_000, 62_000, 28_000, 13_000])
print("Suara        :", contoh.tolist(), "untuk 8 kursi")
print("Sainte-Laguë :", bagi_kursi(contoh, 8, sainte_lague).tolist())
print("D'Hondt      :", bagi_kursi(contoh, 8, dhondt).tolist())

# %% 2 Buat pemilu fiktif: 10 dapil dan 8 partai buah
partai = ["Mangga", "Jambu", "Salak", "Manggis", "Rambutan", "Duku", "Sirsak", "Kelengkeng"]
kekuatan = np.array([.25, .20, .16, .13, .11, .08, .04, .03])
kursi = np.array([10, 9, 8, 8, 7, 8, 10, 6, 7, 7])
suara = np.array([rng.multinomial(rng.integers(800_000, 1_500_000), rng.dirichlet(kekuatan * 40)) for _ in kursi])
v = suara.sum(0) / suara.sum()
print(f"\n{suara.sum():_} suara, {kursi.sum()} kursi".replace("_", "."))
print("Porsi suara (%):", dict(zip(partai, (v * 100).round(1).tolist())))

# %% 3 Bagi kursi di setiap dapil dengan dan tanpa ambang batas 4%
def pemilu(pembagi, ambang):
    lolos = v >= ambang
    return sum(bagi_kursi(s * lolos, k, pembagi) for s, k in zip(suara, kursi))
skenario = {"Sainte-Laguë, tanpa ambang": (sainte_lague, 0), "Sainte-Laguë, ambang 4%": (sainte_lague, .04),
            "D'Hondt, tanpa ambang": (dhondt, 0), "D'Hondt, ambang 4%": (dhondt, .04)}
hasil = {n: pemilu(*a) for n, a in skenario.items()}
print("\n" + " " * 27 + " ".join(f"{p[:7]:>7s}" for p in partai))
for n, h in hasil.items(): print(f"{n:27s}" + " ".join(f"{x:7d}" for x in h))

# %% 4 Ukur seberapa jauh kursi dari suara
print("\nSkenario                    | indeks Gallagher | suara yang tidak jadi kursi")
for n, h in hasil.items():
    s = h / h.sum(); gallagher = np.sqrt(((v - s) ** 2).sum() / 2) * 100
    print(f"{n:27s} | {gallagher:16.1f} | {v[h == 0].sum():.1%}")

x = np.arange(8); plt.figure(figsize=(8, 3.4)); plt.bar(x - .27, v * 100, .27, color="#D1D5DB", label="suara")
for i, (n, c) in enumerate([("Sainte-Laguë, ambang 4%", "#2563EB"), ("D'Hondt, ambang 4%", "#13315C")]):
    plt.bar(x + .27 * i, hasil[n] / kursi.sum() * 100, .27, color=c, label="kursi: " + n)
plt.xticks(x, partai, fontsize=8); plt.ylabel("%"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_52.png", dpi=110)
