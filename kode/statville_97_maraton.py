# StatVille 97 · Regresi titik patah: kapan pelari maraton menabrak tembok? (pelarinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(97); km = np.arange(1, 43)

# %% 1 Catatan satu pelari: menit per kilometer
pace = 5.6 + .005 * km + .22 * np.maximum(km - 30, 0) + rng.normal(0, .12, 42)          # titik patah yang ditanam: km 30
menit = lambda p: f"{int(p)}:{int(round(p % 1 * 60)) % 60:02d}"
print("km     | menit per km"); [print(f"{a:2d}-{a + 5:2d}  | {menit(pace[a - 1:a + 5].mean())}") for a in range(1, 42, 6)]

# %% 2 Satu garis lurus lawan garis yang boleh patah
def garis(X, y): b = np.linalg.lstsq(X, y, rcond=None)[0]; return b, ((y - X @ b) ** 2).sum()
satu = np.column_stack([np.ones(42), km]); patah = lambda c: np.column_stack([np.ones(42), km, np.maximum(km - c, 0)])
print(f"\nsatu garis        : jumlah kuadrat sisa {garis(satu, pace)[1]:.2f}")
for c in (20, 25, 28, 30, 32, 35): print(f"patah di km {c}    : jumlah kuadrat sisa {garis(patah(c), pace)[1]:.2f}")

# %% 3 Coba semua titik patah, ambil yang sisanya paling kecil
calon = np.arange(5, 40.1, .5); X = [patah(c) for c in calon]; proyeksi = [x @ np.linalg.pinv(x) for x in X]
def cari(y): return min(range(len(calon)), key=lambda i: ((y - proyeksi[i] @ y) ** 2).sum())
i = cari(pace); b, _ = garis(X[i], pace); print(f"\ntitik patah km {calon[i]:.1f} | sebelum: tambah {b[1] * 60:.1f} detik tiap km | sesudah: tambah {(b[1] + b[2]) * 60:.1f} detik tiap km")
duga = X[i] @ b; U = [calon[cari(duga + rng.choice(pace - duga, 42))] for _ in range(1000)]; print(f"rentang 95%: km {np.quantile(U, .025):.1f} sampai {np.quantile(U, .975):.1f}")

# %% 4 Seribu pelari: siapa yang menabrak tembok?
def lomba(nafsu, n=1000):                        # nafsu = seberapa cepat start dibanding kemampuan (0,05 = 5% lebih cepat)
    tembok = 0
    for _ in range(n):
        tangki = rng.normal(42, 6); boros = (1 + nafsu) ** 4; habis = tangki / boros                              # makin cepat, bahan bakar makin boros
        p = 5.6 * (1 + rng.normal(0, .02, 42)) / (1 + nafsu); p = np.where(km > habis, p * 1.35, p); dasar = p[5:20].mean(); lambat = p[20:] > 1.25 * dasar
        tembok += np.any(np.convolve(lambat, np.ones(5), "valid") >= 5)                                           # melambat 25% selama 5 km, seperti definisi Smyth
    return tembok / n
print("\nStart dibanding kemampuan | menabrak tembok")
for s in (-.03, 0, .03, .06, .10): print(f"{s:+24.0%}  | {lomba(s):.0%}")

plt.figure(figsize=(6.8, 3.8)); plt.plot(km, pace, "o", color="#9CA3AF", ms=5, label="catatan tiap km"); b1, _ = garis(satu, pace); plt.plot(km, satu @ b1, "--", color="#6B7280", label="satu garis lurus"); g = np.linspace(1, 42, 300)
plt.plot(g, b[0] + b[1] * g + b[2] * np.maximum(g - calon[i], 0), color="#2563EB", lw=2.6, label="garis yang boleh patah"); plt.axvline(calon[i], color="#F59E0B", ls="--"); plt.xlabel("kilometer"); plt.ylabel("menit per km (makin tinggi makin lambat)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_97.png", dpi=110)
