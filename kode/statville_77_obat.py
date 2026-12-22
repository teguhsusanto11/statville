# StatVille 77 · Kadar obat dalam darah: waktu paruh dan jadwal minum (edukasi, obatnya fiktif)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

# %% 1 Satu butir: naik 10 mg/L, lalu tinggal separuh setiap 6 jam
NAIK, PARUH, BAWAH, ATAS = 10, 6, 5, 20          # batas efektif 5 mg/L dan batas aman 20 mg/L
k = np.log(2) / PARUH
print(f"k = ln 2 / {PARUH} = {k:.4f} per jam")
print("Jam  :", " ".join(f"{t:5d}" for t in range(0, 25, 4))); print("Kadar:", " ".join(f"{NAIK * np.exp(-k * t):5.2f}" for t in range(0, 25, 4)))

# %% 2 Jumlahkan sisa dari semua butir yang pernah diminum
t = np.arange(0, 96, .05)
def kadar(jadwal): return sum(n * NAIK * np.exp(-k * (t - j)) * (t >= j - 1e-9) for j, n in jadwal)
tiap8 = [(j, 1) for j in range(0, 96, 8)]; sekaligus = [(j, 3) for j in range(0, 96, 24)]
sisa = np.exp(-k * 8); print(f"\nSisa setelah 8 jam: {sisa:.3f}\nButir ke | puncak | terendah sebelum butir berikutnya"); p = 0
for i in range(1, 7): p = p * sisa + NAIK; print(f"{i:8d} | {p:6.2f} | {p * sisa:.2f}")
print(f"Rumus kadar tunak: puncak {NAIK / (1 - sisa):.2f}, terendah {NAIK * sisa / (1 - sisa):.2f}")

# %% 3 Bandingkan jadwalnya di hari ketiga dan keempat
lupa = [x for x in tiap8 if x[0] != 56]; ganda = [(j, 2 if j == 64 else 1) for j, _ in lupa]
print("\nJadwal                      | tertinggi | terendah | di dalam batas | di bawah | di atas"); m = t >= 48
for nama, J in [("1 butir tiap 8 jam", tiap8), ("3 butir sekaligus, sehari sekali", sekaligus), ("lupa satu butir", lupa), ("lupa, lalu digandakan", ganda)]:
    C = kadar(J)[m]; print(f"{nama:32s} | {C.max():5.1f} | {C.min():5.1f} | {((C >= BAWAH) & (C <= ATAS)).mean():6.0%} | {(C < BAWAH).mean():5.0%} | {(C > ATAS).mean():.0%}")

# %% 4 Obat dengan waktu paruh lain butuh jadwal lain
print("\nWaktu paruh | sisa setelah 8 jam | sisa setelah 24 jam | waktu sampai kadar tunak (5 x paruh)")
for h in [1, 3, 6, 12, 36]: print(f"{h:7d} jam | {.5 ** (8 / h):18.1%} | {.5 ** (24 / h):19.1%} | {5 * h} jam")

fig, ax = plt.subplots(2, 1, figsize=(7.4, 4.8), sharex=True)
for x, isi in zip(ax, [[("1 butir tiap 8 jam", tiap8, "#2563EB"), ("3 butir sekaligus", sekaligus, "#F59E0B")], [("lupa satu butir di jam 56", lupa, "#2563EB"), ("lalu digandakan di jam 64", ganda, "#F59E0B")]]):
    x.axhspan(BAWAH, ATAS, color="#2563EB", alpha=.08); [x.plot(t, kadar(J), color=c, lw=1.9, label=n) for n, J, c in isi[::-1]]; x.set_ylabel("kadar (mg/L)"); x.legend(fontsize=8, loc="upper left"); x.set_ylim(0, 41)
ax[1].set_xlabel("jam"); plt.tight_layout(); plt.savefig("grafik_77.png", dpi=110)
