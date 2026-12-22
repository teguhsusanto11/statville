# StatVille 65 · Mengukur ketimpangan: kurva Lorenz dan rasio Gini
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(65)

# %% 1 Tulis rumusnya, lalu coba pada lima keluarga
def lorenz(x): x = np.sort(x); return np.r_[0, x.cumsum() / x.sum()]          # porsi kumulatif, dari yang termiskin
def gini(x): L = lorenz(x); return 1 - (L[1:] + L[:-1]).sum() / len(x)
lima = np.array([1, 2, 3, 4, 10])                 # juta rupiah per bulan
print("Kurva Lorenz lima keluarga:", lorenz(lima).round(2).tolist()); print(f"Gini: {gini(lima):.2f}")
print(f"Semua sama: {gini(np.full(5, 4)):.2f} | satu keluarga punya semuanya: {gini(np.array([0, 0, 0, 0, 20])):.2f}")

# %% 2 Buat 10.000 rumah tangga
x = rng.lognormal(np.log(4), .68, 10_000)         # nilai tengah sekitar 4 juta rupiah per bulan
u = np.sort(x)
print(f"\nNilai tengah {np.median(x):.1f} juta | rata-rata {x.mean():.1f} juta | Gini {gini(x):.3f}")
print(f"40% terbawah menerima {u[:4000].sum() / u.sum():.0%}, 10% teratas menerima {u[9000:].sum() / u.sum():.0%}")

# %% 3 Coba dua kebijakan dengan anggaran yang sama
miskin = x <= np.quantile(x, .2)
bansos = x + .6 * miskin                          # 600 ribu untuk 20% termiskin
rata = x + .6 * miskin.mean()                     # uang yang sama, dibagi ke semua orang
pajak = x - np.clip(x - 15, 0, None) * .2         # pajak tambahan 20% untuk bagian di atas 15 juta
print("\nKebijakan                        | Gini  | porsi 40% terbawah")
for n, y in [("tanpa kebijakan", x), ("dibagi rata ke semua", rata), ("hanya untuk 20% termiskin", bansos), ("pajak di atas 15 juta", pajak), ("bansos terarah + pajak", pajak + .6 * miskin)]:
    s = np.sort(y); print(f"{n:32s} | {gini(y):.3f} | {s[:4000].sum() / s.sum():.1%}")

# %% 4 Dua daerah bisa punya Gini sama dengan cerita yang berbeda
a = np.r_[np.full(50, 1.), np.full(50, 3.)]; b = np.r_[np.full(75, 1.), np.full(25, 3.)]
print("\nDaerah A: separuh warga berpenghasilan 1 juta, separuh 3 juta      -> Gini", gini(a).round(2))
print("Daerah B: tiga perempat berpenghasilan 1 juta, seperempat 3 juta   -> Gini", gini(b).round(2))

plt.figure(figsize=(5, 4.2)); L = lorenz(x); g = np.linspace(0, 1, len(L)); plt.plot([0, 1], [0, 1], color="#9CA3AF", ls="--", label="merata sempurna")
plt.fill_between(g, L, g, color="#2563EB", alpha=.12); plt.plot(g, L, color="#2563EB", lw=2, label=f"tanpa kebijakan ({gini(x):.2f})".replace("0.", "0,"))
y = pajak + .6 * miskin; plt.plot(g, lorenz(y), color="#F59E0B", label=f"bansos + pajak ({gini(y):.2f})".replace("0.", "0,"))
plt.xlabel("porsi rumah tangga, dari yang termiskin"); plt.ylabel("porsi pendapatan"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_65.png", dpi=110)
