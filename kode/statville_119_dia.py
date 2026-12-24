# StatVille 119 · Dari satu ingatan ke attention: siapa yang dimaksud "dia"? (angka katanya contoh)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(119); lunak = lambda s: np.exp(s - s.max(-1, keepdims=True)) / np.exp(s - s.max(-1, keepdims=True)).sum(-1, keepdims=True)

# %% 1 Ubah kata menjadi angka
kata = ["Andi", "menelepon", "Budi", "karena", "dia", "sakit"]
K = np.array([[2, 1], [0, 0], [2, 2], [0, 0], [1, 0], [0, 1.]])                 # dua ciri: "orang" dan "pihak yang sedang dibicarakan"
print("kata      | orang | dibicarakan"); [print(f"{k:9s} | {a:5.0f} | {b:.0f}") for k, (a, b) in zip(kata, K)]

# %% 2 Metode dasar: semua kata diringkas ke satu ingatan
def ringkasan(N, d=32, n=3000):                  # N kata masing-masing membawa 1 dari 8 isi; satu ingatan berisi d angka
    g = np.random.default_rng(N); isi = g.integers(0, 8, (2 * n, N)); E = g.normal(0, 1, (8, d)); W = np.linalg.qr(g.normal(0, 1, (d, d)))[0] * .97; h = np.zeros((2 * n, d))
    for t in range(N): h = np.tanh(h @ W + .5 * E[isi[:, t]])
    Y = np.eye(8)[isi[:n, 0]]; A = np.linalg.solve(h[:n].T @ h[:n] + 1e-3 * np.eye(d), h[:n].T @ (Y - 1 / 8)); return ((h[n:] @ A).argmax(1) == isi[n:, 0]).mean()
print("\npanjang kalimat | isi kata pertama masih terbaca dari satu ingatan"); R = {N: ringkasan(N) for N in (2, 5, 10, 20, 40, 80)}; [print(f"{N:15d} | {v:.0%}") for N, v in R.items()]; print("menebak asal: 12%")

# %% 3 Metode pengembangan: attention, dihitung untuk kata "dia"
q = np.array([1.5, 1.]); s = K @ q; b = lunak(s / np.sqrt(2)); print(f"\npertanyaan dari kata 'dia': {q}"); print("kata      | skor | skor / akar 2 | exp  | bobot")
for k, v, w in zip(kata, s, b): print(f"{k:9s} | {v:4.1f} | {v / np.sqrt(2):13.2f} | {np.exp(v / np.sqrt(2)):4.1f} | {w:.0%}")

# %% 4 Ganti satu kata, bobotnya ikut berubah
q2 = np.array([1.5, -1.]); b2 = lunak(K @ q2 / np.sqrt(2)); print("\nkalimat diganti: Andi menelepon Budi karena dia rindu"); print("  ".join(f"{k} {w:.0%}" for k, w in zip(["Andi", "menelepon", "Budi", "karena", "dia", "rindu"], b2)))

# %% 5 Uji: mencari kata yang tepat di kalimat panjang
def perhatian(N, d=32, n=3000):                  # setiap kata punya tanda pengenal; pertanyaannya tanda yang agak kabur
    g = np.random.default_rng(N); k = g.normal(0, 1, (n, N, d)); isi = g.integers(0, 8, (n, N)); q = k[:, 0] + g.normal(0, .5, (n, d))
    w = lunak(np.einsum("nkd,nd->nk", k, q) / np.sqrt(d)); return (np.einsum("nk,nkv->nv", w, np.eye(8)[isi]).argmax(1) == isi[:, 0]).mean()
print("\npanjang kalimat | satu ingatan | attention"); A = {N: perhatian(N) for N in R}; [print(f"{N:15d} | {R[N]:12.0%} | {A[N]:.0%}") for N in R]

# %% 6 Harganya: setiap kata melihat semua kata
print("\npanjang teks | pasangan kata yang dihitung"); [print(f"{n:12,d} | {n * n:,d}".replace(",", ".")) for n in (6, 100, 1000, 10000)]

fig, ax = plt.subplots(1, 2, figsize=(8, 3.4)); ax[0].barh(kata[::-1], b[::-1], color="#2563EB"); ax[0].set_xlabel("bobot perhatian dari kata 'dia'"); t = list(R); ax[1].plot(t, [R[k] for k in t], "o--", color="#F59E0B", label="satu ingatan"); ax[1].plot(t, [A[k] for k in t], "o-", color="#2563EB", label="attention"); ax[1].set_ylim(0, 1.05); ax[1].set_xlabel("panjang kalimat"); ax[1].set_ylabel("benar"); ax[1].legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_119.png", dpi=110)
