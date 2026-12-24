# StatVille 117 · Dari gradient descent ke momentum ke Adam: turun gunung saat berkabut
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(117)

# %% 1 Bentuk lembahnya: panjang ke satu arah, curam ke arah lain
f = lambda p: (p[0] ** 2 + 50 * p[1] ** 2) / 2                                  # ketinggian; dasarnya di (0, 0)
gr = lambda p: np.array([p[0], 50 * p[1]])                                      # kemiringan yang terasa di kaki
awal = np.array([10., 1.]); print(f"mulai di {awal}, ketinggian {f(awal):.0f}"); print(f"kemiringan: ke timur {gr(awal)[0]:.0f}, ke utara {gr(awal)[1]:.0f}")

# %% 2 Metode dasar: gradient descent
def turun(laju, n=20000, batas=.01):
    p = awal.copy(); J = [p]
    while len(J) <= n and f(p) > batas and f(p) < 1e6: p = p - laju * gr(p); J.append(p)
    return np.array(J)
print("\nlangkah pertama dengan laju 0,02"); J = turun(.02); [print(f"langkah {i}: posisi ({J[i][0]:6.3f}, {J[i][1]:6.3f}) | ketinggian {f(J[i]):.2f}") for i in (1, 2, 3, 10)]

# %% 3 Masalahnya: satu laju untuk dua arah
print("\nlaju  | langkah sampai dasar (ketinggian 0,01)")
for l in (.002, .01, .02, .039, .041): J = turun(l); print(f"{l:5.3f} | {len(J) - 1 if f(J[-1]) <= .01 else 'terlempar keluar lembah'}")

# %% 4 Pengembangan pertama: momentum
sampai = lambda J, b=.01: next((i for i in range(len(J)) if max(f(q) for q in J[i:]) <= b), None)      # langkah pertama yang sesudahnya tetap di dasar
def momentum(laju, m, n=400):
    p, v = awal.copy(), np.zeros(2); J = [p]
    while len(J) <= n: v = m * v + gr(p); p = p - laju * v; J.append(p)
    return np.array(J)
print("\nhitungan tangan ke arah timur, laju 0,02, ingatan 0,9"); v = 0; x = 10.
for i in range(1, 4): v = .9 * v + x; x -= .02 * v; print(f"langkah {i}: dorongan {v:.2f} | posisi {x:.2f}")
print("\ningatan | langkah sampai dasar")
for m in (0, .5, .8, .9): print(f"{m:7.1f} | {sampai(momentum(.02, m))}")

# %% 5 Pengembangan kedua: Adam
def adam(gr, awal, laju, n, b1=.9, b2=.999):
    p, m, s = awal.copy(), np.zeros(len(awal)), np.zeros(len(awal)); J = [p]
    for t in range(1, n + 1):
        g = gr(p); m = b1 * m + (1 - b1) * g; s = b2 * s + (1 - b2) * g ** 2
        p = p - laju * (m / (1 - b1 ** t)) / (np.sqrt(s / (1 - b2 ** t)) + 1e-8); J.append(p)
    return np.array(J)
A = adam(gr, awal, .5, 400); print("\nlangkah pertama Adam, laju 0,5: geser", (A[1] - awal).round(2), "| gradient descent laju 0,02: geser", (-.02 * gr(awal)).round(2)); print(f"Adam sampai dasar pada langkah {sampai(A)}")

# %% 6 Uji: lembah yang jauh lebih sempit, laju yang sama untuk semua
print("\ncuram | gradient descent | momentum | Adam      (langkah sampai dasar, laju tidak diubah)")
def hitung(k):
    F = lambda p: (p[0] ** 2 + k * p[1] ** 2) / 2; G = lambda p: np.array([p[0], k * p[1]]); hasil = []
    p = awal.copy(); J1 = [p]
    for _ in range(1500): p = p - .02 * G(p); J1.append(p); 
    p, v = awal.copy(), np.zeros(2); J2 = [p]
    for _ in range(1500): v = .9 * v + G(p); p = p - .02 * v; J2.append(p)
    for J in (J1, J2, adam(G, awal, .5, 1500)):
        t = np.array([F(np.clip(q, -1e6, 1e6)) for q in J]); buruk = np.where(~(t <= .01))[0]; hasil.append("terlempar" if buruk[-1] == len(t) - 1 else str(buruk[-1] + 1))
    return hasil
for k in (5, 50, 500, 5000):
    with np.errstate(all="ignore"): a, b, c = hitung(k)
    print(f"{k:5d} | {a:>16s} | {b:>8s} | {c}")

a, b = np.meshgrid(np.linspace(-6, 11, 200), np.linspace(-1.3, 1.3, 200)); plt.figure(figsize=(7.4, 3.6)); plt.contour(a, b, (a ** 2 + 50 * b ** 2) / 2, [1, 4, 10, 20, 35, 55], colors="#C3CEDB")
for J, c, n in ((turun(.036), "#F59E0B", "gradient descent"), (momentum(.02, .8), "#0F766E", "momentum"), (A, "#2563EB", "Adam")): plt.plot(*J[:80].T, "o-", ms=2.5, lw=1.3, color=c, label=n)
plt.xlabel("timur"); plt.ylabel("utara"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_117.png", dpi=110)
