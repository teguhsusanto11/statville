# StatVille 72 · "Menurunkan risiko 50%": risiko relatif, risiko absolut, dan NNT (edukasi, obatnya fiktif)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(72)

# %% 1 Tiga ukuran dari empat angka yang sama
def ukur(sakit_tanpa, n_tanpa, sakit_dengan, n_dengan):
    r0, r1 = sakit_tanpa / n_tanpa, sakit_dengan / n_dengan
    return r0, r1, 1 - r1 / r0, r0 - r1, (1 / (r0 - r1) if r0 > r1 else np.inf)
print("Tanpa -> dengan   | turun relatif | turun absolut | NNT")
for a, b in [(20, 10), (2, 1), (.2, .1)]:
    _, _, rel, ab, nnt = ukur(a, 100, b, 100); print(f"{a:4}% -> {b:4}%    | {rel:13.0%} | {ab * 100:8.1f} poin | {nnt:.0f} orang")

# %% 2 Jalankan uji klinis: 5.000 orang minum pil kosong, 5.000 minum obatnya
def uji(r0, n=5000, khasiat=.5): return rng.binomial(n, r0), rng.binomial(n, r0 * (1 - khasiat))
hasil = {nama: uji(r0) for nama, r0 in [("sering sakit (20%)", .20), ("jarang sakit (2%)", .02), ("sangat jarang (0,2%)", .002)]}
print("\nKelompok             | sakit tanpa | sakit dengan | relatif | absolut | NNT")
for nama, (a, b) in hasil.items():
    r0, r1, rel, ab, nnt = ukur(a, 5000, b, 5000); print(f"{nama:20s} | {a:11d} | {b:12d} | {rel:7.0%} | {ab * 100:5.2f}% | {nnt:.0f}")

# %% 3 Seberapa pasti? Hitung rentang 95% untuk penurunan absolutnya
print()
for nama, (a, b) in hasil.items():
    r0, r1 = a / 5000, b / 5000; se = np.sqrt(r0 * (1 - r0) / 5000 + r1 * (1 - r1) / 5000); d = r0 - r1
    print(f"{nama:20s} | turun {d * 100:.2f} poin, rentang 95%: {(d - 1.96 * se) * 100:.2f} sampai {(d + 1.96 * se) * 100:.2f}")

# %% 4 Masukkan efek samping: 1 dari 200 orang (0,5%) mengalaminya
print("\nDari 10.000 orang yang minum | terbantu | kena efek samping")
for nama, r0 in [("sering sakit (20%)", .20), ("jarang sakit (2%)", .02), ("sangat jarang (0,2%)", .002)]:
    print(f"{nama:28s} | {10000 * r0 * .5:8.0f} | {10000 * .005:.0f}")

fig, ax = plt.subplots(1, 3, figsize=(9, 3.5))
for x, (a, b, t) in zip(ax, [(20, 10, "20% jadi 10%"), (2, 1, "2% jadi 1%"), (0, 0, "0,2% jadi 0,1%")]):
    X, Y = np.meshgrid(range(10), range(10)); k = np.arange(100)
    w = np.where(k < b, "#F59E0B", np.where(k < a, "#2563EB", "#E1E6EC")); x.scatter(X.ravel(), 9 - Y.ravel(), c=w, s=62); x.set_title(t, fontsize=10); x.axis("off"); x.set_aspect("equal")
fig.text(.5, .03, "per 100 orang: biru = terbantu obat, oranye = tetap sakit, abu-abu = memang tidak akan sakit", ha="center", fontsize=8.5); plt.tight_layout(rect=(0, .06, 1, 1)); plt.savefig("grafik_72.png", dpi=110)
