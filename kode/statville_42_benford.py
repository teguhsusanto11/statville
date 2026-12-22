# StatVille 42 · Angka karangan dan Hukum Benford
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.stats import chisquare
rng = np.random.default_rng(42)

# %% 1 Siapkan 5.000 transaksi alami dan 500 angka karangan
alami = rng.lognormal(np.log(250_000), 1.8, 5000).round()          # dari ribuan sampai ratusan juta rupiah
digit_karangan = rng.choice(np.arange(1, 10), 500, p=[.08, .10, .12, .13, .15, .13, .12, .10, .07])   # orang cenderung memilih angka tengah
karangan = digit_karangan * 10.0 ** rng.integers(4, 7, 500) + rng.integers(0, 9999, 500)
print("Contoh alami   :", alami[:5].astype(int).tolist())
print("Contoh karangan:", karangan[:5].astype(int).tolist())

# %% 2 Ambil digit pertamanya dan bandingkan dengan Benford
def digit1(x): return (x // 10 ** np.floor(np.log10(x))).astype(int)
benford = np.log10(1 + 1 / np.arange(1, 10))
porsi = lambda x: np.bincount(digit1(x), minlength=10)[1:] / len(x)
tabel = pd.DataFrame({"Benford": benford, "alami": porsi(alami), "karangan": porsi(karangan)}, index=range(1, 10))
print("\nPorsi digit pertama (%)"); print((tabel * 100).round(1).to_string())

# %% 3 Ukur jaraknya dengan uji chi-kuadrat
def uji(x, nama):
    chi, p = chisquare(np.bincount(digit1(x), minlength=10)[1:], benford * len(x))
    print(f"{nama:28s}: chi-kuadrat {chi:6.1f}, p = {p:.3f}" + ("  -> perlu diperiksa" if p < .01 else "  -> wajar"))
print(); uji(alami, "5000 transaksi alami"); uji(karangan, "500 angka karangan")

# %% 4 Kapan uji ini tidak boleh dipakai, dan seberapa peka?
uji(rng.normal(165, 8, 500), "500 tinggi badan (cm)")
print("\nPorsi karangan yang diselipkan | seberapa sering ketahuan (dari 500 laporan)")
for f in [.05, .10, .20, .40]:
    n = int(500 * f)
    kena = np.mean([chisquare(np.bincount(digit1(np.r_[rng.choice(alami, 500 - n), rng.choice(karangan, n)]), minlength=10)[1:], benford * 500).pvalue < .01 for _ in range(500)])
    print(f"{f:30.0%} | {kena:.0%}")

plt.figure(figsize=(6.5, 3.6)); i = np.arange(1, 10)
plt.bar(i - .2, tabel.alami * 100, .4, color="#8DA9C4", label="alami"); plt.bar(i + .2, tabel.karangan * 100, .4, color="#F59E0B", label="karangan")
plt.plot(i, benford * 100, "o-", color="#13315C", label="Benford"); plt.xticks(i); plt.xlabel("digit pertama"); plt.ylabel("porsi (%)")
plt.legend(); plt.tight_layout(); plt.savefig("grafik_42.png", dpi=110)
