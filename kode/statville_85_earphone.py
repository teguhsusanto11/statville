# StatVille 85 · Filter adaptif (LMS): earphone belajar melawan bising (suaranya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(85); fs = 8000; t = np.arange(4 * fs) / fs      # 4 detik, 8.000 cuplikan per detik
dB = lambda sisa, awal: 10 * np.log10(np.mean(sisa ** 2) / np.mean(awal ** 2))

# %% 1 Lawan gelombang dengan kebalikannya
bising = np.sin(2 * np.pi * 100 * t); print("Lawan bising yang ... | sisa bising")
for nama, lawan in [("tepat", -bising), ("kurang keras 10%", -.9 * bising), ("telat 1 milidetik", -np.sin(2 * np.pi * 100 * (t - .001))), ("telat 5 milidetik", -np.sin(2 * np.pi * 100 * (t - .005)))]:
    print(f"{nama:21s} | {np.sqrt(np.mean((bising + lawan) ** 2) / np.mean(bising ** 2)):.0%}")

# %% 2 Belajar satu angka: seberapa keras lawannya?
w, langkah = 0, .5; print("\nputaran | w     | sisa")
for i, (x, d) in enumerate([(1, .8), (-1, -.8), (.5, .4), (1, .8), (-1, -.8)], 1):   # x = bising di luar, d = yang tembus ke telinga
    e = d - w * x; print(f"{i:7d} | {w:.3f} | {e:+.3f}"); w = w + langkah * e * x

# %% 3 Bising kabin sungguhan butuh banyak angka: filter 32 bobot
dengung = np.sin(2 * np.pi * 110 * t) + .6 * np.sin(2 * np.pi * 220 * t + 1); deru = np.convolve(rng.normal(size=len(t)), np.ones(12) / 12, "same")
luar = dengung + 1.2 * deru; jalur = .7 * np.exp(-np.arange(20) / 5) * np.cos(np.arange(20) / 3); dalam = np.convolve(luar, jalur)[:len(t)]
musik = .25 * np.sin(2 * np.pi * 440 * t) * (np.sin(2 * np.pi * 2 * t) > 0)
def lms(x, d, n=32, mu=.02):                     # mu dibagi kekuatan suara supaya langkahnya stabil
    w = np.zeros(n); e = np.empty(len(d)); X = np.concatenate([np.zeros(n - 1), x])
    for i in range(len(d)): u = X[i:i + n][::-1]; e[i] = d[i] - w @ u; w += mu * e[i] * u / (u @ u + 1e-3)
    return e, w
telinga, w = lms(luar, dalam + musik); sisa = telinga - musik
print("\nDetik ke- | bising yang tersisa di telinga")
for a, b in [(0, .05), (.05, .2), (.2, 1), (3, 4)]: s = slice(int(a * fs), int(b * fs)); print(f"{a:4} - {b:<4} | {dB(sisa[s], dalam[s]):6.1f} dB")
print("lima bobot pertama:", np.round(w[:5], 2), "| jalur asli:", np.round(jalur[:5], 2))

# %% 4 Kenapa suara orang mengobrol masih terdengar
telat = 1e-4; print("\nNada (Hz) | sisa kalau lawan telat 0,1 milidetik")
for f in (100, 300, 1000, 1667, 3000): r = 2 * abs(np.sin(np.pi * f * telat)); print(f"{f:9d} | {r:4.0%}{'  (malah lebih keras)' if r > 1.005 else ''}")

f, A = plt.subplots(1, 2, figsize=(8.4, 3.3)); s = slice(0, 2400)
A[0].plot(t[s] * 1000, dalam[s], color="#C3CEDB", lw=1, label="tanpa earphone"); A[0].plot(t[s] * 1000, sisa[s], color="#2563EB", lw=1, label="sisa bising"); A[0].set_xlabel("milidetik"); A[0].legend(fontsize=8)
q = np.linspace(20, 4000, 400); A[1].plot(q, 200 * abs(np.sin(np.pi * q * telat)), color="#F59E0B", lw=2.4); A[1].axhline(100, color="#3A3A3A", ls="--", lw=1); A[1].set_xlabel("nada (Hz)"); A[1].set_ylabel("sisa bising (%)"); plt.tight_layout(); plt.savefig("grafik_85.png", dpi=110)
