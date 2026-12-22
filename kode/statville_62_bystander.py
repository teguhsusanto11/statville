# StatVille 62 · Minta tolong di grup besar: efek penonton sebagai model peluang
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(62)

# %% 1 Peluang satu orang membalas, kalau tanggung jawab terasa terbagi
sendiri = .60                                     # peluang membalas kalau pesannya hanya untuk dia
def per_orang(N, a): return sendiri / N ** a      # a = 0: tidak terpengaruh, a = 1: dibagi rata ke semua orang
print("Anggota | a = 0 | a = 0,5 | a = 1 | a = 1,3")
for N in [1, 2, 5, 20, 200]: print(f"{N:7d} | " + " | ".join(f"{per_orang(N, a):{w}.1%}" for a, w in [(0, 5), (.5, 7), (1, 5), (1.3, 7)]))

# %% 2 Peluang minimal ada satu orang yang membalas
def minimal_satu(N, a): return 1 - (1 - per_orang(N, a)) ** N
print("\nMinimal satu orang membalas")
for N in [1, 2, 5, 20, 200]: print(f"{N:7d} | " + " | ".join(f"{minimal_satu(N, a):{w}.0%}" for a, w in [(0, 5), (.5, 7), (1, 5), (1.3, 7)]))

# %% 3 Periksa dengan simulasi: 20.000 pesan minta tolong di grup 200 orang
print("\nGrup 200 orang, a = 1,3")
balas = rng.random((20_000, 200)) < per_orang(200, 1.3); jumlah = balas.sum(1)
print(f"Tidak ada yang membalas: {(jumlah == 0).mean():.0%} (rumus {1 - minimal_satu(200, 1.3):.0%})")
print(f"Rata-rata yang membalas: {jumlah.mean():.2f} orang")

# %% 4 Bandingkan cara meminta tolong, dengan sifat orang yang sama (a = 1,3)
p200 = minimal_satu(200, 1.3)
print("\nCara meminta                              | peluang dapat bantuan")
print(f"\"ada yang bisa bantu?\" ke 200 orang       | {p200:.0%}")
print(f"menyebut 1 nama                           | {sendiri:.0%}")
print(f"menyebut 3 nama, masing-masing merasa 1/3 | {minimal_satu(3, 1):.0%}")
print(f"mengirim pribadi ke 3 orang               | {1 - (1 - sendiri) ** 3:.0%}")

N = np.arange(1, 201); plt.figure(figsize=(7, 3.3))
for a, c in [(0, "#D1D5DB"), (.5, "#8DA9C4"), (1, "#2563EB"), (1.3, "#F59E0B")]: plt.plot(N, minimal_satu(N, a) * 100, color=c, lw=2, label=f"a = {a}".replace(".", ","))
plt.xscale("log"); plt.xticks([1, 2, 5, 20, 50, 200], [1, 2, 5, 20, 50, 200]); plt.xlabel("anggota grup"); plt.ylabel("minimal satu membalas (%)"); plt.ylim(0, 103); plt.legend(fontsize=8)
plt.tight_layout(); plt.savefig("grafik_62.png", dpi=110)
