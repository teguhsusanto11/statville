# StatVille 88 · Kurva ROC: kapan asisten suara boleh menyahut? (skornya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(88)

# %% 1 Sepuluh suara, satu batas
skor = np.array([.95, .90, .82, .74, .66, .61, .48, .35, .22, .10]); panggilan = np.array([1, 1, 0, 1, 1, 0, 0, 1, 0, 0], bool)
print("batas | panggilan yang disahut | suara lain yang ikut disahut")
for b in (.85, .70, .50, .30): print(f"{b:5.2f} | {(skor[panggilan] >= b).sum()} dari 5 = {(skor[panggilan] >= b).mean():4.0%}        | {(skor[~panggilan] >= b).sum()} dari 5 = {(skor[~panggilan] >= b).mean():.0%}")
menang = sum(a > c for a in skor[panggilan] for c in skor[~panggilan]); print(f"AUC = {menang} dari 25 pasangan = {menang / 25:.2f}")

# %% 2 Skor dari banyak suara
asli = rng.normal(3.4, 1, 20_000); lain = rng.normal(0, 1, 400_000)          # makin tinggi makin mirip kata pemanggil
def lolos(b): return (asli >= b).mean(), (lain >= b).mean()
acak = rng.choice(asli, 100_000) > rng.choice(lain, 100_000); print(f"\nAUC = {acak.mean():.3f}: panggilan asli hampir selalu mendapat skor lebih tinggi")

# %% 3 Hitung per hari: 20 panggilan di tengah 5.000 potongan suara lain
print("\nbatas | panggilan disahut | salah tanggap | salah menyahut per hari | sahutan yang benar")
for b in (1.5, 2, 2.5, 3, 3.5):
    s, f = lolos(b); print(f"{b:5.1f} | {s:17.1%} | {f:13.2%} | {5000 * f:23.1f} | {20 * s / (20 * s + 5000 * f):.0%}")

# %% 4 Pemeriksaan kedua: suara yang lolos didengar ulang oleh model yang lebih teliti
asli2 = .5 * (asli - 3.4) + rng.normal(4, .87, len(asli)); lain2 = .5 * lain + rng.normal(0, .87, len(lain))
print("\nCara                        | disahut | salah menyahut per hari")
for nama, a, c in [("satu tahap, batas 3", asli >= 3, lain >= 3), ("dua tahap, batas 2 lalu 2,7", (asli >= 2) & (asli2 >= 2.7), (lain >= 2) & (lain2 >= 2.7))]: print(f"{nama:27s} | {a.mean():7.1%} | {5000 * c.mean():.1f}")

b = np.linspace(-3, 7, 300); R = np.array([lolos(z) for z in b]); f, A = plt.subplots(1, 2, figsize=(8.2, 3.5))
A[0].hist(lain, 80, density=True, color="#C3CEDB", label="suara lain"); A[0].hist(asli, 80, density=True, color="#2563EB", alpha=.7, label="panggilan asli"); A[0].axvline(2.5, color="#F59E0B", lw=2); A[0].set_xlabel("skor kemiripan"); A[0].set_yticks([]); A[0].legend(fontsize=8)
A[1].plot(R[:, 1] * 100, R[:, 0] * 100, color="#2563EB", lw=2.6); A[1].plot([0, 100], [0, 100], "--", color="#9CA3AF")
for z in (1.5, 2.5, 3.5): s, q = lolos(z); A[1].plot(q * 100, s * 100, "o", color="#F59E0B"); A[1].text(q * 100 + 2, s * 100 - 5, f"batas {z}".replace(".", ","), fontsize=8)
A[1].set_xlabel("suara lain yang disahut (%)"); A[1].set_ylabel("panggilan yang disahut (%)"); plt.tight_layout(); plt.savefig("grafik_88.png", dpi=110)
