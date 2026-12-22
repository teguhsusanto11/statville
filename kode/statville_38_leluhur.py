# StatVille 38 · Menebak porsi leluhur dari DNA: model campuran dan EM
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(38)
NAMA = ["Rujukan A", "Rujukan B", "Rujukan C"]

# %% 1 Buat tiga populasi rujukan: seberapa sering tiap varian muncul
def rujukan(m):
    dasar = rng.uniform(.1, .9, m)                                         # sebagian besar varian dimiliki semua populasi
    return np.clip(dasar + rng.normal(0, .2, (3, m)), .02, .98)
F = rujukan(2000)
print("Frekuensi varian di 5 penanda pertama:")
for n, f in zip(NAMA, F): print(f"  {n}: ", f[:5].round(2).tolist())

# %% 2 Buat satu orang dengan leluhur campuran 60 / 30 / 10
ASLI = np.array([.6, .3, .1])
def orang(F, porsi):
    m = F.shape[1]; asal = rng.choice(3, (2, m), p=porsi)                   # dua salinan, dari ayah dan ibu
    return (rng.random((2, m)) < F[asal, np.arange(m)]).astype(int)
g = orang(F, ASLI)
print("\nSalinan dari ayah:", g[0, :10].tolist()); print("Salinan dari ibu :", g[1, :10].tolist())

# %% 3 Tebak porsinya dengan EM: tebak asal tiap penanda, lalu perbarui porsi
def em(g, F, putaran=300, cetak=()):
    q = np.ones(3) / 3
    cocok = np.where(g[:, None, :] == 1, F, 1 - F)                          # seberapa cocok tiap penanda dengan tiap rujukan
    for i in range(1, putaran + 1):
        r = q[:, None] * cocok; r /= r.sum(1, keepdims=True)                # langkah E: peluang asal
        q = r.mean(axis=(0, 2))                                             # langkah M: rata-rata = porsi baru
        if i in cetak: print(f"  putaran {i:3d}:", (q * 100).round(0).astype(int).tolist())
    return q
print("\nPorsi A / B / C (%), mulai dari 33 / 33 / 33"); q = em(g, F, cetak=(1, 5, 20, 100, 300))
print("  sebenarnya :", (ASLI * 100).astype(int).tolist())

# %% 4 Seberapa bisa dipercaya? Ulangi untuk 200 orang dengan jumlah penanda berbeda
print("\nPenanda | tebakan porsi A pada 95% orang (sebenarnya 60%)")
sebar = {}
for m in [50, 200, 1000, 5000]:
    Fm = rujukan(m); sebar[m] = [em(orang(Fm, ASLI), Fm, 100)[0] * 100 for _ in range(200)]
    a, b = np.percentile(sebar[m], [2.5, 97.5]); print(f"{m:7d} | {a:.0f}% sampai {b:.0f}%")

plt.figure(figsize=(6, 3.5)); plt.boxplot(list(sebar.values()), tick_labels=list(sebar), whis=(2.5, 97.5), showfliers=False)
plt.axhline(60, ls="--", color="#F59E0B"); plt.xlabel("jumlah penanda DNA"); plt.ylabel("tebakan porsi A (%)")
plt.tight_layout(); plt.savefig("grafik_38.png", dpi=110)
