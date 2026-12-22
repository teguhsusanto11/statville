# StatVille 69 · Kisah drop out jadi miliarder: survivorship bias
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(69)

# %% 1 Buat 100.000 orang yang memilih jalan nekat, dan 100.000 yang memilih jalan biasa
n = 100_000
nekat = np.where(rng.random(n) < .01, 200, 4)     # 1% sukses besar: 200 juta per bulan, sisanya 4 juta
biasa = np.where(rng.random(n) < .90, 8, 5)       # 90% mendapat 8 juta, sisanya 5 juta
for nama, x in [("nekat", nekat), ("biasa", biasa)]: print(f"Jalan {nama}: rata-rata {x.mean():.1f} juta, nilai tengah {np.median(x):.0f} juta")

# %% 2 Tentukan siapa yang kisahnya muncul di feed
peluang_tampil = np.where(nekat == 200, .50, .002)            # sukses besar sering diceritakan, yang gagal jarang
tampil = rng.random(n) < peluang_tampil
print(f"\nKisah jalan nekat yang tampil: {tampil.sum()} dari {n:,} orang".replace(",", "."))
print("Sepuluh kisah pertama di feed (juta):", nekat[tampil][:10].tolist())

# %% 3 Bandingkan yang terlihat dengan kenyataan
rumus = .01 * .5 / (.01 * .5 + .99 * .002)
print(f"\n                    | semua orang | yang tampil di feed")
print(f"porsi yang sukses   | {(nekat == 200).mean():11.1%} | {(nekat[tampil] == 200).mean():.0%} (rumus {rumus:.0%})")
print(f"rata-rata penghasilan | {nekat.mean():7.1f} jt | {nekat[tampil].mean():.0f} jt")

# %% 4 Koreksi: beri bobot setiap kisah menurut seberapa jarang ia tampil
w = 1 / peluang_tampil[tampil]
print(f"\nSetelah dikoreksi: porsi sukses {((nekat[tampil] == 200) * w).sum() / w.sum():.1%}, rata-rata {(nekat[tampil] * w).sum() / w.sum():.1f} juta")
print("\nPeluang yang gagal ikut bercerita | porsi sukses di feed")
for b in [.0002, .002, .02, .5]: print(f"{b:33.2%} | {.005 / (.005 + .99 * b):.0%}")

plt.figure(figsize=(7, 2.8)); y = ["semua yang nekat", "yang tampil di feed"][::-1]; v = np.array([(nekat[tampil] == 200).mean(), (nekat == 200).mean()]) * 100
plt.barh(y, v, color="#2563EB", label="sukses besar"); plt.barh(y, 100 - v, left=v, color="#D1D5DB", label="penghasilan 4 juta"); plt.xlabel("%"); plt.legend(fontsize=8, loc="lower right"); plt.tight_layout(); plt.savefig("grafik_69.png", dpi=110)
