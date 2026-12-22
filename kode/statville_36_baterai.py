# StatVille 36 · Menebak sisa waktu baterai: exponential smoothing
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(36)

# %% 1 Simulasikan pemakaian: chat, video, game, lalu chat lagi
BOROS = {"chat": .20, "video": .35, "game": .75}            # rata-rata % baterai per menit
jadwal = ["chat"] * 60 + ["video"] * 50 + ["game"] * 30 + ["chat"] * 400
pakai = np.array([rng.gamma(3, BOROS[a] / 3) for a in jadwal])      # berisik: tiap menit berbeda
sisa = 100 - np.cumsum(pakai)
habis = int(np.argmax(sisa <= 0)); pakai, sisa = pakai[:habis], sisa[:habis]
print(f"Baterai habis pada menit ke-{habis}")
print("Pemakaian menit 1-8 (%):", pakai[:8].round(2).tolist())

# %% 2 Tulis rata-rata yang pelan-pelan melupakan masa lalu
def haluskan(x, alpha):
    s = [x[0]]
    for v in x[1:]: s.append(alpha * v + (1 - alpha) * s[-1])
    return np.array(s)
print("\nalpha | bobot menit ini, 1, 2, 3 menit lalu")
for a in [1.0, .5, .1]: print(f"{a:5.1f} |", [round(a * (1 - a) ** i, 3) for i in range(4)])

# %% 3 Tebak sisa waktu = sisa baterai / laju pemakaian
menit = np.arange(habis); benar = habis - menit
tebak = {a: sisa / haluskan(pakai, a) for a in [1.0, .5, .1, .02]}
print("\nMenit | sebenarnya | " + " | ".join(f"a={a}" for a in tebak))
for m in [30, 31, 32, 33]: print(f"{m:5d} | {benar[m]:10d} | " + " | ".join(f"{t[m]:5.0f}" for t in tebak.values()))

# %% 4 Ukur dua hal: seberapa meleset dan seberapa melompat-lompat
print("\nalpha | meleset (menit) | lompatan per menit")
for a, t in tebak.items():
    print(f"{a:5.2f} | {np.median(np.abs(t - benar)[10:]):15.0f} | {np.median(np.abs(np.diff(t))[10:]):8.1f}")

plt.figure(figsize=(6.5, 3.6))
for a, w in [(1.0, "#CBD5E1"), (.1, "#2563EB"), (.02, "#13315C")]: plt.plot(menit, tebak[a] / 60, color=w, label=f"alpha = {a}", lw=1 if a == 1 else 2)
plt.plot(menit, benar / 60, "--", color="#F59E0B", label="sebenarnya"); plt.ylim(0, 14)
plt.xlabel("menit pemakaian"); plt.ylabel("tebakan sisa (jam)"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_36.png", dpi=110)
