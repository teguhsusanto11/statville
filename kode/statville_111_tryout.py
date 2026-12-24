# StatVille 111 · Dari satu kali bagi data ke k-fold: nilai try out dan ujian (nilainya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(111)

# %% 1 Kumpulkan catatan 40 murid
f = lambda x: 45 + 40 * np.sin(x / 4); buat = lambda n: (lambda x: (x, f(x) + rng.normal(0, 7, n)))(rng.uniform(0, 8, n))     # makin lama belajar makin naik, lalu jenuh
jam, nilai = buat(40); jamB, nilaiB = buat(20000)                                 # B = ujian sebenarnya, tidak boleh diintip
print(f"40 murid | jam belajar {jam.min():.1f} sampai {jam.max():.1f} | nilai {nilai.min():.0f} sampai {nilai.max():.0f}")

# %% 2 Yang keliru: menilai model dengan soal yang sudah dipelajari
kol = lambda x, d: np.vander(x / 4 - 1, d + 1); latih = lambda x, y, d: np.linalg.lstsq(kol(x, d), y, rcond=None)[0]
meleset = lambda w, x, y, d: np.sqrt(((kol(x, d) @ w - y) ** 2).mean())
print("\npangkat | meleset di soal latihan | meleset di ujian sebenarnya"); asli = {}
for d in (1, 2, 3, 6, 10, 14): w = latih(jam, nilai, d); asli[d] = meleset(w, jamB, nilaiB, d); print(f"{d:7d} | {meleset(w, jam, nilai, d):23.1f} | {asli[d]:.1f}")

# %% 3 Metode dasar: satu kali bagi data
def sekali(benih, d): u = np.random.default_rng(benih).permutation(40); a, b = u[8:], u[:8]; return meleset(latih(jam[a], nilai[a], d), jam[b], nilai[b], d)
print("\nsisihkan 8 murid untuk menguji pangkat 2"); print("pembagian ke-1 sampai 6:", *[f"{sekali(i, 2):.1f}" for i in range(6)])
S = np.array([sekali(i, 2) for i in range(1000)]); print(f"1.000 pembagian: meleset {np.quantile(S, .025):.1f} sampai {np.quantile(S, .975):.1f}")

# %% 4 Metode pengembangan: 5-fold cross-validation
def kfold(benih, d, k=5):
    bagian = np.array_split(np.random.default_rng(benih).permutation(40), k); e = []
    for b in bagian: a = np.setdiff1d(np.arange(40), b); e.append(meleset(latih(jam[a], nilai[a], d), jam[b], nilai[b], d))
    return np.array(e)
e = kfold(0, 2); print("\nmeleset di tiap bagian:", *[f"{v:.1f}" for v in e], f"| rata-rata {e.mean():.1f}")
K = np.array([kfold(i, 2).mean() for i in range(1000)]); print(f"1.000 pembagian: rata-rata k-fold {np.quantile(K, .025):.1f} sampai {np.quantile(K, .975):.1f}")

# %% 5 Pakai untuk memilih model
print("\npangkat | 5-fold | ujian sebenarnya")
for d in asli: print(f"{d:7d} | {np.mean([kfold(i, d).mean() for i in range(20)]):6.1f} | {asli[d]:.1f}")

# %% 6 Uji: seberapa sering pilihannya bagus?
D = (1, 2, 3, 6, 10); A = np.array([asli[d] for d in D]); p1 = np.array([np.argmin([sekali(i, d) for d in D]) for i in range(500)]); p5 = np.array([np.argmin([kfold(i, d).mean() for d in D]) for i in range(500)])
print("\n500 pembagian    | memilih pangkat 2 atau 3 | rata-rata meleset di ujian")
for n, p in (("satu kali bagi", p1), ("5-fold", p5)): print(f"{n:16s} | {np.isin(p, (1, 2)).mean():24.0%} | {A[p].mean():.1f}")

plt.figure(figsize=(6.8, 3.6)); b = np.linspace(2, 13, 45); plt.hist(S, b, color="#F59E0B", alpha=.55, label="satu kali bagi"); plt.hist(K, b, color="#2563EB", alpha=.55, label="rata-rata 5-fold"); plt.axvline(asli[2], color="#0F766E", lw=2.4, label="ujian sebenarnya"); plt.xlabel("perkiraan meleset (nilai)"); plt.ylabel("banyak pembagian"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_111.png", dpi=110)
