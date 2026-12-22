# StatVille 54 · Menebak sikap dari akun yang diikuti: matriks follow dan SVD
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(54)

# %% 1 Kota fiktif: 2.000 pengguna dan 60 akun, masing-masing punya sikap tersembunyi
# sikap -2 = Kubu Kereta, 0 = netral, +2 = Kubu Jalan Tol
pengguna = rng.normal(0, 1, 2000); akun = np.linspace(-2, 2, 60); tenar = rng.normal(-.5, .7, 60)
peluang = 1 / (1 + np.exp(-(tenar - .6 * (pengguna[:, None] - akun) ** 2)))   # makin jauh, makin jarang diikuti
M = (rng.random(peluang.shape) < peluang).astype(float)
print("Matriks follow:", M.shape, f"| {M.mean():.0%} terisi | rata-rata {M.sum(1).mean():.0f} akun per pengguna")
print("Lima pengguna pertama, 20 akun berselang:"); print("\n".join("".join("■" if z else "·" for z in b[::3]) for b in M[:5]))

# %% 2 Cari satu poros yang paling banyak menjelaskan pola follow
Z = M - M.mean(0)                                 # kurangi ketenaran tiap akun
U, S, V = np.linalg.svd(Z, full_matrices=False)
print("\nPorsi pola yang dijelaskan 5 poros pertama:", (S[:5] ** 2 / (S ** 2).sum()).round(3).tolist())

# %% 3 Letak pengguna di poros itu adalah tebakan sikapnya
tebak = U[:, 0] * S[0]; arah = np.sign(np.corrcoef(V[0], akun)[0, 1]); tebak *= arah   # arah poros bebas, kita samakan
print(f"\nKorelasi tebakan dengan sikap asli: {np.corrcoef(tebak, pengguna)[0, 1]:.2f}")
print(f"Tebakan kubu benar: {(np.sign(tebak) == np.sign(pengguna)).mean():.0%} dari semua pengguna")
yakin = np.abs(pengguna) > 1; print(f"Khusus yang sikapnya kuat: {(np.sign(tebak) == np.sign(pengguna))[yakin].mean():.0%}")

# %% 4 Berapa banyak akun yang perlu terlihat?
print("\nAkun yang terlihat | tebakan kubu benar")
for m in [2, 5, 10, 20, 60]:
    b = []
    for _ in range(20):
        k = rng.choice(60, m, replace=False); z = M[:, k] - M[:, k].mean(0); u, s, v = np.linalg.svd(z, full_matrices=False)
        t = u[:, 0] * s[0]; r = (np.sign(t) == np.sign(pengguna)).mean(); b.append(max(r, 1 - r))
    print(f"{m:18d} | {np.mean(b):.0%}")

plt.figure(figsize=(6.5, 3.6)); plt.scatter(pengguna, tebak, s=6, color="#2563EB", alpha=.4); plt.axhline(0, color="#9CA3AF", lw=.8); plt.axvline(0, color="#9CA3AF", lw=.8)
plt.xlabel("sikap asli (Kereta ← → Jalan Tol)"); plt.ylabel("letak di poros SVD"); plt.tight_layout(); plt.savefig("grafik_54.png", dpi=110)
