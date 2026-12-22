# StatVille 78 · Studi kasus-kontrol, odds ratio, dan perancu (populasinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(78)

# %% 1 Rasio odds dari penelitian sungguhan: Doll dan Hill, 1950
def rasio(a, b, c, d): return a * d / (b * c)     # a, b = kasus terpapar dan tidak; c, d = kontrol terpapar dan tidak
def rentang(a, b, c, d): s = np.sqrt(1 / a + 1 / b + 1 / c + 1 / d); return rasio(a, b, c, d) * np.exp(-1.96 * s), rasio(a, b, c, d) * np.exp(1.96 * s)
print(f"Kanker paru: 647 perokok, 2 bukan | pembanding: 622 perokok, 27 bukan\nOR = (647 x 27) / (2 x 622) = {rasio(647, 2, 622, 27):.1f}")

# %% 2 Buat kota berisi 300.000 orang; kita tahu pengaruh yang sebenarnya
n = 300_000; rokok = rng.random(n) < .30; vape = rng.random(n) < np.where(rokok, .40, .08)   # perokok jauh lebih sering juga memakai vape
odds = .004 * np.where(rokok, 6, 1) * np.where(vape, 1.4, 1); sakit = rng.random(n) < odds / (1 + odds)
print(f"\nSakit: {sakit.sum()} dari {n} | pengaruh vape yang ditanam: OR 1,4 | pengaruh rokok: OR 6")
print(f"Pemakai vape yang juga merokok: {rokok[vape].mean():.0%} | bukan pemakai vape yang merokok: {rokok[~vape].mean():.0%}")

# %% 3 Ambil 3.000 yang sakit dan 3.000 pembanding, lalu tengok kebiasaannya
kasus = rng.choice(np.where(sakit)[0], 3000, replace=False); kontrol = rng.choice(np.where(~sakit)[0], 3000, replace=False)
def tabel(K, L): return vape[K].sum(), (~vape[K]).sum(), vape[L].sum(), (~vape[L]).sum()
T = tabel(kasus, kontrol); print("\n         | vape | tidak"); print(f"Sakit    | {T[0]:4d} | {T[1]}\nTidak    | {T[2]:4d} | {T[3]}")
print("OR kasar = {:.2f}, rentang 95% {:.2f} sampai {:.2f}".format(rasio(*T), *rentang(*T)))

# %% 4 Pisahkan perokok dan bukan perokok, lalu gabungkan (Mantel-Haenszel)
atas = bawah = 0; B = [("semua dicampur", T)]; print()
for nama, g in [("bukan perokok", ~rokok), ("perokok", rokok)]:
    a, b, c, d = S = tabel(kasus[g[kasus]], kontrol[g[kontrol]]); m = a + b + c + d; atas += a * d / m; bawah += b * c / m; B.append((nama, S))
    print("{:14s} | {} | OR {:.2f}, rentang 95% {:.2f} sampai {:.2f}".format(nama, " ".join(f"{x:4d}" for x in S), rasio(*S), *rentang(*S)))
print(f"OR setelah rokok dikendalikan = {atas / bawah:.2f} (yang ditanam 1.40)")

plt.figure(figsize=(6.8, 3))
for i, (nama, S) in enumerate(B):
    lo, hi = rentang(*S); plt.plot([lo, hi], [i, i], color="#F59E0B" if i == 0 else "#2563EB", lw=2.5); plt.plot(rasio(*S), i, "s", color="#F59E0B" if i == 0 else "#2563EB", ms=9)
plt.axvline(1, color="#3A3A3A", lw=1); plt.axvline(1.4, color="#0F766E", ls="--", label="pengaruh yang ditanam (1,4)"); plt.xscale("log"); plt.xticks([1, 1.4, 2, 3], ["1", "1,4", "2", "3"]); plt.minorticks_off(); plt.yticks(range(3), [b[0] for b in B]); plt.ylim(-.5, 2.5); plt.gca().invert_yaxis(); plt.xlabel("rasio odds vape"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_78.png", dpi=110)
