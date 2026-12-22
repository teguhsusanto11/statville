# StatVille 79 · Perlukah 10.000 langkah? Kurva dosis-respons (edukasi, orangnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(79)

# %% 1 Hasil meta-analisis sungguhan (Paluch dkk., 2022): 47.471 orang, 15 penelitian
langkah, hr = [3553, 5801, 7842, 10901], [1, .60, .55, .47]
print("Langkah per hari | risiko dibanding kelompok terendah | turun per 1.000 langkah tambahan")
for i in range(4): print(f"{langkah[i]:16d} | {hr[i]:34.2f} | " + ("-" if i == 0 else f"{(hr[i - 1] - hr[i]) / (langkah[i] - langkah[i - 1]) * 1e5:.1f} poin"))

# %% 2 Buat 20.000 orang yang meniru pola itu, muda dan tua
n = 20_000; tua = rng.random(n) < .5; x = np.clip(rng.gamma(5, 1.45, n), 1, 18)            # ribuan langkah per hari
def kurva_asli(x, tua): d = np.where(tua, 7, 9); return .45 + .55 * np.clip((d - x) / (d - 2), 0, 1.3) ** 1.6
mati = rng.random(n) < np.where(tua, .30, .06) * kurva_asli(x, tua)
print(f"\nMeninggal selama pengamatan: usia di bawah 60 {mati[~tua].mean():.1%}, 60 ke atas {mati[tua].mean():.1%}")

# %% 3 Kelompokkan per 2.000 langkah dan bandingkan dengan yang paling sedikit
tepi = [0, 4, 6, 8, 10, 12, 19]; print("\nLangkah (ribu) | di bawah 60 | 60 ke atas")
R = {g: [mati[(tua == g) & (x >= a) & (x < b)].mean() for a, b in zip(tepi, tepi[1:])] for g in (False, True)}
for i, (a, b) in enumerate(zip(tepi, tepi[1:])): print(f"{a:2d} sampai {b:2d}   | {R[False][i] / R[False][0]:11.2f} | {R[True][i] / R[True][0]:.2f}")

# %% 4 Cocokkan kurva mulus (spline) dan cari tempat ia mendatar
simpul = np.array([3, 6, 9, 13.])                # titik sambung, dalam ribuan langkah
def basis(x):                                    # spline kubik alami: melengkung di tengah, lurus di ujung
    d = lambda j: (np.clip(x - simpul[j], 0, None) ** 3 - np.clip(x - simpul[-1], 0, None) ** 3) / (simpul[-1] - simpul[j])
    return np.column_stack([np.ones_like(x), x] + [(d(j) - d(2)) / 100 for j in range(2)])
def cocokkan(x, y):                              # regresi logistik dengan metode Newton
    X, b = basis(x), np.zeros(4)
    for _ in range(25): p = 1 / (1 + np.exp(-X @ b)); b += np.linalg.solve((X * (p * (1 - p))[:, None]).T @ X, X.T @ (y - p))
    return b
def datar(b, g):                                 # langkah pertama yang tambahannya, per 1.000, menurunkan risiko kurang dari 2 poin
    q = 1 / (1 + np.exp(-basis(g) @ b)); q = q / q[0]; turun = q[:-20] - q[20:]; return q, g[np.argmax(turun < .02)]
g = np.arange(2.5, 14.01, .05); H = {}; print()
for t, nama in [(False, "di bawah 60"), (True, "60 ke atas")]: H[t] = datar(cocokkan(x[tua == t], mati[tua == t].astype(float)), g); print(f"Usia {nama:11s}: mulai mendatar sekitar {H[t][1] * 1000:,.0f} langkah".replace(",", "."))

plt.figure(figsize=(6.8, 3.9))
for t, c, nama in [(False, "#2563EB", "di bawah 60"), (True, "#F59E0B", "60 ke atas")]:
    q, m = H[t]; plt.plot(g, q, color=c, lw=2.6, label=f"usia {nama}"); plt.plot(m, q[np.argmin(abs(g - m))], "o", color=c, ms=9)
plt.axvline(10, color="#9CA3AF", ls="--", label="10.000 langkah"); plt.ylim(0, 1.05); plt.xlabel("ribuan langkah per hari"); plt.ylabel("risiko dibanding 2.500 langkah"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_79.png", dpi=110)
