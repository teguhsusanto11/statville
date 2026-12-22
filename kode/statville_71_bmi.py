# StatVille 71 · BMI sebagai ukuran pengganti lemak tubuh (edukasi, bukan alat diagnosis)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(71)

# %% 1 Hitung dua orang dengan tangan: atlet dan pekerja kantoran
def bmi(berat, tinggi): return berat / tinggi ** 2
for nama, berat, tinggi, lemak in [("Dimas, atlet", 78, 1.70, .12), ("Bagas, kantoran", 66, 1.70, .29)]:
    print(f"{nama:15s} | {berat} / {tinggi}^2 = {bmi(berat, tinggi):.1f} | lemak {lemak:.0%} = {berat * lemak:.1f} kg")

# %% 2 Buat 2.000 orang: berat = lemak + bagian tanpa lemak (otot, tulang, air)
n = 2000; pria = rng.random(n) < .5
tinggi = np.where(pria, rng.normal(1.66, .06, n), rng.normal(1.55, .055, n))
lemak = np.clip(np.where(pria, rng.normal(5.2, 2.2, n), rng.normal(7.8, 2.5, n)), 1.5, None)   # kg lemak per m2
otot = np.where(pria, rng.normal(17.6, 1.6, n), rng.normal(14.7, 1.3, n)) + .15 * (lemak - 6.5) # kg tanpa lemak per m2
berat = (lemak + otot) * tinggi ** 2; B = bmi(berat, tinggi); persen = lemak * tinggi ** 2 / berat * 100
print(f"\nRata-rata BMI {B.mean():.1f} | rata-rata lemak pria {persen[pria].mean():.0f}%, wanita {persen[~pria].mean():.0f}%")
for g, nama in [(pria, "pria"), (~pria, "wanita")]: print(f"Korelasi BMI dan persen lemak, {nama}: {np.corrcoef(B[g], persen[g])[0, 1]:.2f}")

# %% 3 Siapa yang salah golongan pada batas 25 dan 23?
berlebih = persen > np.where(pria, 25, 35)      # patokan lemak berlebih yang dipakai di simulasi ini
def nilai(tanda): return (tanda & berlebih).sum() / berlebih.sum(), (tanda & ~berlebih).sum() / (~berlebih).sum()
print(f"\nLemak berlebih: {berlebih.sum()} dari {n} orang")
print("Batas BMI | lemak berlebih yang tertangkap | lolos | yang tidak berlebih ikut ditandai")
for batas in [30, 27.5, 25, 23]:
    kena, salah = nilai(B >= batas); print(f"{batas:9} | {kena:30.0%} | {(berlebih & (B < batas)).sum():5d} | {salah:.0%}")

# %% 4 Tambahkan pita ukur: lingkar pinggang
pinggang = np.where(pria, 83, 76) + 3.6 * (lemak - np.where(pria, 5.2, 7.8)) + .8 * (otot - np.where(pria, 17.6, 14.7)) + rng.normal(0, 3, n)
buncit = pinggang >= np.where(pria, 90, 80)
for nama, t in [("BMI >= 25 saja", B >= 25), ("BMI >= 25 atau pinggang besar", (B >= 25) | buncit), ("BMI >= 23 saja", B >= 23)]:
    kena, salah = nilai(t); print(f"{nama:30s} | tertangkap {kena:.0%} | salah tandai {salah:.0%}")

plt.figure(figsize=(6.6, 4)); o = pria
plt.scatter(B[o & ~berlebih], persen[o & ~berlebih], s=8, color="#C9D3DF", label="lemak tidak berlebih"); plt.scatter(B[o & berlebih], persen[o & berlebih], s=8, color="#2563EB", label="lemak berlebih")
plt.axvline(25, color="#F59E0B", lw=2, label="batas 25"); plt.axvline(23, color="#F59E0B", lw=2, ls="--", label="batas 23"); plt.plot(27, 12, "k^", ms=9); plt.text(27.4, 11.3, "Dimas"); plt.plot(22.8, 29, "ko", ms=8); plt.text(20.6, 29.6, "Bagas")
plt.xlabel("BMI (pria, simulasi)"); plt.ylabel("persen lemak tubuh"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_71.png", dpi=110)
