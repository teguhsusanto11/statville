# StatVille 92 · Difference-in-differences: tuan rumah tanpa penonton (liganya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(92)

# %% 1 Buat 20 liga: 12 bermain tanpa penonton di paruh kedua, 8 tetap dengan penonton
def buat(efek, rng, laga=150):                   # hasil: selisih kartu kuning (tamu dikurangi tuan rumah), liga x periode
    kosong = np.arange(20) < 12; liga = rng.normal(.45, .12, 20); D = np.zeros((20, 6))
    for p in range(6): D[:, p] = liga - .03 * p + efek * (kosong & (p >= 3)) + rng.normal(0, 1.9 / np.sqrt(laga), 20)   # tren umum: turun 0,03 tiap periode
    return D, kosong
D, kosong = buat(-.30, rng); seb, ses = D[:, :3].mean(1), D[:, 3:].mean(1)
print(f"{20 * 6 * 150} laga simulasi | pengaruh penonton yang ditanam: -0,30 kartu")

# %% 2 Empat rata-rata dan dua selisih
a, b, c, d = seb[kosong].mean(), ses[kosong].mean(), seb[~kosong].mean(), ses[~kosong].mean()
print("\nSelisih kartu          | sebelum | sesudah | berubah"); print(f"stadion jadi kosong    | {a:7.2f} | {b:7.2f} | {b - a:+.2f}"); print(f"stadion tetap ramai    | {c:7.2f} | {d:7.2f} | {d - c:+.2f}")
print(f"Selisih dari selisih   : ({b - a:+.2f}) - ({d - c:+.2f}) = {(b - a) - (d - c):+.2f}")

# %% 3 Seberapa yakin? Undi ulang liganya 5.000 kali
ubah = ses - seb; B = [rng.choice(ubah[kosong], 12).mean() - rng.choice(ubah[~kosong], 8).mean() for _ in range(5000)]
print(f"\nRentang 95%: {np.quantile(B, .025):+.2f} sampai {np.quantile(B, .975):+.2f}")
def dua_cara(D, k): u = D[:, 3:].mean(1) - D[:, :3].mean(1); return u[k].mean(), u[k].mean() - u[~k].mean()
C = np.array([dua_cara(*buat(-.30, rng)) for _ in range(1000)])
print(f"Diulang 1.000 musim: sebelum-sesudah saja {C[:, 0].mean():+.2f} | selisih dari selisih {C[:, 1].mean():+.2f}")

# %% 4 Periksa syaratnya: sebelum stadion dikosongkan, apakah kedua kelompok bergerak sejajar?
print("\nPeriode                  | " + " ".join(f"{p:6d}" for p in range(1, 7)))
for n, k in [("stadion jadi kosong", kosong), ("stadion tetap ramai", ~kosong)]: print(f"{n:24s} | " + " ".join(f"{x:6.2f}" for x in D[k].mean(0)))
palsu = (D[:, 2] - D[:, 0]); print(f"Uji palsu (periode 1 ke 3, belum ada yang kosong): {palsu[kosong].mean() - palsu[~kosong].mean():+.2f}, seharusnya dekat 0")

plt.figure(figsize=(6.8, 3.8)); x = np.arange(1, 7); K, R = D[kosong].mean(0), D[~kosong].mean(0)
plt.plot(x, K, "o-", color="#2563EB", lw=2.4, label="stadion jadi kosong"); plt.plot(x, R, "o-", color="#6B7280", lw=2.4, label="stadion tetap ramai"); plt.plot(x[2:], np.r_[K[2], K[:3].mean() + R[3:] - R[:3].mean()], "o--", color="#8DA9C4", label="seandainya tetap ramai")
plt.axvline(3.5, color="#F59E0B", ls="--"); plt.xlabel("periode"); plt.ylabel("kartu tamu dikurangi tuan rumah"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_92.png", dpi=110)
