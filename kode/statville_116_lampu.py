# StatVille 116 · Dari perceptron ke jaringan saraf berlapis: lampu tangga dengan dua sakelar
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(116)

# %% 1 Catat empat keadaan lampu tangga
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]]); y = np.array([0, 1, 1, 0])
print("bawah atas | lampu"); [print(f"{a:5d} {b:4d} | {'menyala' if c else 'mati'}") for (a, b), c in zip(X, y)]

# %% 2 Metode dasar: perceptron
def perceptron(y, putaran, cetak=False):
    w, b = np.zeros(2), 0.
    for p in range(putaran):
        salah = 0
        for x, t in zip(X, y):
            o = int(w @ x + b > 0)
            if o != t: w = w + (t - o) * x; b += t - o; salah += 1
        if cetak: print(f"putaran {p + 1}: bobot {w} geser {b:+.0f} | {salah} kali salah")
        if salah == 0: break
    return w, b, p + 1
print("\nlampu yang menyala kalau SALAH SATU sakelar ditekan (ATAU)"); perceptron(np.array([0, 1, 1, 1]), 10, True)

# %% 3 Masalahnya: lampu tangga tidak pernah selesai dipelajari
print("\nlampu tangga"); perceptron(y, 5, True); w, b, p = perceptron(y, 1000); print(f"setelah {p} putaran: benar {sum(int(w @ x + b > 0) == t for x, t in zip(X, y))} dari 4")
s = np.linspace(-2, 2, 41); terbaik = max(((X @ [a, c] + d > 0) == y).sum() for a in s for c in s for d in s); print(f"dari {41 ** 3} garis yang dicoba, yang terbaik benar {terbaik} dari 4")

# %% 4 Metode pengembangan: tambah satu lapis di tengah
langkah = lambda z: (z > 0).astype(int); h1 = langkah(X @ [1, 1] - .5); h2 = langkah(X @ [1, 1] - 1.5); o = langkah(h1 - h2 - .5)
print("\nbawah atas | h1 (ada yang ditekan) | h2 (dua-duanya ditekan) | h1 - h2 | lampu"); [print(f"{a:5d} {c:4d} | {p:21d} | {q:23d} | {p - q:7d} | {r}") for (a, c), p, q, r in zip(X, h1, h2, o)]

# %% 5 Biarkan jaringan mencari bobotnya sendiri (backpropagation)
sig = lambda z: 1 / (1 + np.exp(-z))
def latih(n, benih, putaran=4000, laju=1.):
    g = np.random.default_rng(benih); W, b, v, c = g.normal(0, 1, (2, n)), g.normal(0, 1, n), g.normal(0, 1, n), 0.; rugi = []
    for _ in range(putaran):
        H = sig(X @ W + b); p = sig(H @ v + c); rugi.append(-(y * np.log(p + 1e-12) + (1 - y) * np.log(1 - p + 1e-12)).mean())
        d = (p - y) / 4; dH = np.outer(d, v) * H * (1 - H)                      # kesalahan dikirim mundur ke lapis tengah
        v -= laju * H.T @ d; c -= laju * d.sum(); W -= laju * X.T @ dH; b -= laju * dH.sum(0)
    return p, rugi
p, rugi = latih(4, 1); print("\nputaran | rugi"); [print(f"{i:7d} | {rugi[i - 1]:.3f}") for i in (1, 100, 500, 1000, 4000)]
print("peluang menyala:", *[f"{v:.2f}" for v in p])

# %% 6 Uji 100 titik awal berbeda
def berhasil(n, putaran=3000):                   # 100 jaringan dilatih bersamaan
    W, b, v, c = rng.normal(0, 1, (100, 2, n)), rng.normal(0, 1, (100, 1, n)), rng.normal(0, 1, (100, n, 1)), np.zeros((100, 1, 1)); T = y[None, :, None]
    for _ in range(putaran):
        H = sig(X @ W + b); d = (sig(H @ v + c) - T) / 4; dH = d @ v.transpose(0, 2, 1) * H * (1 - H)
        v = v - H.transpose(0, 2, 1) @ d; c = c - d.sum(1, keepdims=True); W = W - X.T @ dH; b = b - dH.sum(1, keepdims=True)
    return ((sig(sig(X @ W + b) @ v + c) > .5) == T).all((1, 2)).sum()
print("\nneuron tengah | berhasil dari 100 percobaan")
for n in (1, 2, 3, 4, 8): print(f"{n:13d} | {berhasil(n)}")

plt.figure(figsize=(6.8, 3.6)); plt.plot(rugi, color="#2563EB", lw=2.4, label="berlapis (4 neuron tengah)"); plt.axhline(np.log(2), color="#F59E0B", ls="--", label="menebak 50 : 50"); plt.xlabel("putaran belajar"); plt.ylabel("rugi"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_116.png", dpi=110)
