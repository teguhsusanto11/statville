# StatVille 102 · Dari uji t ke uji t berpasangan: program diet (berat badannya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(102)

# %% 1 Catat berat delapan peserta
sebelum = np.array([62, 75, 58, 90, 70, 83, 66, 96]); sesudah = np.array([60, 74, 57, 87, 68, 82, 63, 93])
print(f"rata-rata sebelum {sebelum.mean():.1f} kg, sesudah {sesudah.mean():.1f} kg, turun {sebelum.mean() - sesudah.mean():.1f} kg")

# %% 2 Metode dasar: uji t dua kelompok
def peluang(t, db):                              # luas dua ekor sebaran t: seberapa sering kebetulan menghasilkan t sebesar ini
    x = np.linspace(-200, 200, 2_000_001); f = (1 + x ** 2 / db) ** (-(db + 1) / 2); return f[np.abs(x) >= abs(t)].sum() / f.sum()
def uji_dua(a, b):
    galat = np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b)); return (a.mean() - b.mean()) / galat, galat
t1, g1 = uji_dua(sebelum, sesudah)
print(f"\nsimpangan baku sebelum {sebelum.std(ddof=1):.1f}, sesudah {sesudah.std(ddof=1):.1f}")
print(f"galat baku {g1:.2f} | t = 2,0 / {g1:.2f} = {t1:.2f} | nilai p {peluang(t1, 14):.2f}")

# %% 3 Masalahnya: beda orang menutupi beda program
print(f"\njarak peserta teringan dan terberat: {np.ptp(sebelum)} kg")
print("turun tiap orang:", *(sebelum - sesudah), "kg")

# %% 4 Metode pengembangan: uji t berpasangan
d = sebelum - sesudah; g2 = d.std(ddof=1) / np.sqrt(len(d)); t2 = d.mean() / g2
print(f"\nsimpangan baku selisih {d.std(ddof=1):.2f} | galat baku {d.std(ddof=1):.2f} / akar 8 = {g2:.2f}")
print(f"t = 2,0 / {g2:.2f} = {t2:.1f} | nilai p {peluang(t2, 7):.4f}")
print(f"selang 95%: turun {d.mean() - 2.365 * g2:.1f} sampai {d.mean() + 2.365 * g2:.1f} kg")

# %% 5 Uji pada 4.000 program tiruan
def lomba(turun, n=8, ulang=4000):
    a = rng.normal(75, 13, (ulang, n)); b = a - turun + rng.normal(0, 1.5, (ulang, n)); s = a - b
    dua = np.abs(s.mean(1)) / np.sqrt(a.var(1, ddof=1) / n + b.var(1, ddof=1) / n) > 2.145
    pas = np.abs(s.mean(1)) / (s.std(1, ddof=1) / np.sqrt(n)) > 2.365
    return dua.mean(), pas.mean()
print("\nturun sebenarnya | terdeteksi uji t biasa | terdeteksi uji t berpasangan")
for k in (0, 1, 2, 3): a, b = lomba(k); print(f"{k:13d} kg | {a:22.1%} | {b:28.1%}")

plt.figure(figsize=(6.8, 3.8))
for a, b in zip(sebelum, sesudah): plt.plot([0, 1], [a, b], "o-", color="#2563EB", lw=1.8)
plt.plot([0, 1], [75, 73], "s--", color="#F59E0B", lw=2.4, label="rata-rata"); plt.xticks([0, 1], ["sebelum", "sesudah"]); plt.xlim(-.3, 1.3); plt.ylabel("berat (kg)"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_102.png", dpi=110)
