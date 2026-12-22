# StatVille 45 · Menyusun rute kurir: terdekat dulu vs simulated annealing
import numpy as np, math, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(45)

# %% 1 Sebar 40 alamat di kota 10 x 10 km dan hitung kemungkinan rutenya
kota = rng.uniform(0, 10, (41, 2)); kota[0] = 5, 5                       # nomor 0 = gudang
D = np.linalg.norm(kota[:, None] - kota[None], axis=2)
panjang = lambda r: D[r, np.roll(r, -1)].sum()                            # kembali lagi ke gudang
for n in [5, 10, 40]: print(f"{n:2d} alamat: {math.factorial(n) / 2:.1e} rute berbeda")

# %% 2 Cara pertama: selalu pergi ke alamat terdekat
rute, sisa = [0], set(range(1, 41))
while sisa:
    dekat = min(sisa, key=lambda j: D[rute[-1], j]); rute.append(dekat); sisa.remove(dekat)
terdekat = np.array(rute)
langkah = D[terdekat, np.roll(terdekat, -1)]
print(f"\nTerdekat dulu : {panjang(terdekat):.1f} km")
print(f"  10 perjalanan pertama rata-rata {langkah[:10].mean():.1f} km, 5 terakhir {langkah[-5:].mean():.1f} km")

# %% 3 Cara kedua: ubah sedikit demi sedikit, kadang terima yang lebih buruk
def anil(suhu_awal, putaran=60_000, seed=0):
    g = np.random.default_rng(seed); r = np.r_[0, g.permutation(np.arange(1, 41))]
    p = panjang(r); terbaik, pb = r.copy(), p; catat = [p]
    for t in range(putaran):
        suhu = suhu_awal * (1 - t / putaran) ** 2 + 1e-9
        i, j = sorted(g.integers(1, 41, 2))
        a, b, c, d = r[i - 1], r[i], r[j], r[(j + 1) % 41]
        beda = D[a, c] + D[b, d] - D[a, b] - D[c, d]                     # balik urutan i sampai j
        if beda < 0 or g.random() < math.exp(-beda / suhu):
            r[i:j + 1] = r[i:j + 1][::-1]; p += beda
            if p < pb: terbaik, pb = r.copy(), p
        if t % 200 == 0: catat.append(p)
    return terbaik, pb, catat
print("\nPeluang menerima rute 1 km lebih panjang: suhu 2 ->", f"{math.exp(-1 / 2):.0%},", "suhu 0.2 ->", f"{math.exp(-1 / .2):.1%}")
baik, km, catat = anil(2.0)
print(f"Rute acak awal: {catat[0]:.1f} km -> akhirnya {km:.1f} km")

# %% 4 Apakah "sesekali menerima yang lebih buruk" memang perlu?
print("\n10 kali percobaan  | terbaik | rata-rata | terburuk")
for nama, s in [("tanpa suhu", 0.0), ("dengan suhu", 2.0)]:
    h = [anil(s, 15_000, k)[1] for k in range(10)]; print(f"{nama:18s} | {min(h):7.1f} | {np.mean(h):9.1f} | {max(h):.1f}")
print(f"Hemat dibanding terdekat dulu: {1 - km / panjang(terdekat):.0%}")

fig, ax = plt.subplots(1, 3, figsize=(10, 3.4))
for a, r, n in [(ax[0], terdekat, "terdekat dulu"), (ax[1], baik, "simulated annealing")]:
    q = kota[np.r_[r, r[0]]]; a.plot(*q.T, "o-", color="#2563EB", ms=3, lw=1); a.plot(5, 5, "s", color="#F59E0B"); a.set_title(f"{n}: {panjang(r):.1f} km", fontsize=10); a.axis("off")
ax[2].plot(np.arange(len(catat)) * .2, catat, color="#13315C", lw=.8); ax[2].set_xlabel("putaran (ribu)"); ax[2].set_ylabel("km")
plt.tight_layout(); plt.savefig("grafik_45.png", dpi=110)
