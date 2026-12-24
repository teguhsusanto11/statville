# StatVille 121 · Dari regresi linear ke GWR, GTWR, lalu GTWMR: gizi balita di 34 provinsi, 2019-2024
import csv, numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

# %% 1 Baca data panelnya
D = list(csv.DictReader(open("gizi_34_provinsi.csv"))); K = list(D[0]); nama = ["stunting", "wasting", "underweight"]
ambil = lambda k: np.array([[float(d[i]) for i in k] for d in D])
prov = np.array([d["provinsi"] for d in D]); tahun = ambil(["tahun"])[:, 0]; Y = ambil(nama); N, q = Y.shape
X = np.column_stack([np.ones(N), ambil(K[7:])]); san = K.index("sanitasi") - 6      # kolom 0 untuk titik awal, lalu 9 penjelas
print(f"{len(set(prov))} provinsi x {len(set(tahun))} tahun = {N} baris, {q} angka gizi, {X.shape[1] - 1} penjelas")
for t in sorted(set(tahun)): print(f"{t:.0f} | rata-rata provinsi | " + " | ".join(f"{n} {v:4.1f}" for n, v in zip(nama, Y[tahun == t].mean(0))))

# %% 2 Metode dasar: satu regresi untuk seluruh Indonesia
B0 = np.linalg.solve(X.T @ X, X.T @ Y); sisa = Y - X @ B0; total = ((Y - Y.mean(0)) ** 2).sum(0)
print("\nsanitasi naik 1 poin, stunting berubah", f"{B0[san, 0]:+.2f} poin, dianggap sama di semua provinsi")
for n, r in zip(nama, 1 - (sisa ** 2).sum(0) / total): print(f"{n:11s} | perbedaan yang dijelaskan {r:.0%}")

# %% 3 Masalah pertama: heterogenitas
wil = {"Sumatera": (95, 107, -6, 6), "Jawa, Bali, NTB": (106.1, 116.5, -9, -6), "Kalimantan": (109, 117.5, -4, 3), "Sulawesi ke timur": (118, 141, -11, 2)}
lin, buj = ambil(["lintang", "bujur"]).T; print("\nsatu garis per wilayah, stunting dari sanitasi saja")
for w, (a, b, c, d) in wil.items(): m = (buj > a) & (buj < b) & (lin > c) & (lin < d); print(f"{w:18s} | {m.sum():3d} baris | {np.polyfit(X[m, san], Y[m, 0], 1)[0]:+.2f} poin")
u = sisa ** 2; du = u - X @ np.linalg.solve(X.T @ X, X.T @ u); BP = N * (1 - (du ** 2).sum(0) / ((u - u.mean(0)) ** 2).sum(0))
print("uji Breusch-Pagan, batasnya 16,92 |", " | ".join(f"{n} {v:.2f}" for n, v in zip(nama, BP)))

# %% 4 Pengembangan pertama: GWR, tetangga dekat lebih didengar
jarak = np.hypot(lin[:, None] - lin, buj[:, None] - buj); selang = abs(tahun[:, None] - tahun)
def bobot(hS, hT): return np.exp(-0.5 * (jarak / hS) ** 2) * np.exp(-0.5 * (selang / hT) ** 2)
def lokal(W, Y):                                      # satu regresi berbobot untuk setiap baris
    B, S = [], []
    for z in range(N): A = X.T * W[z]; C = np.linalg.solve(A @ X, A); B.append(C @ Y); S.append(X[z] @ C)
    return np.array(B), np.array(S)
def aicc(S, Y):                                       # makin kecil makin baik; tr(S) = banyaknya "angka bebas" yang dipakai
    E = Y - S @ Y; p, k = np.trace(S), Y.shape[1]; return N * np.log(np.linalg.det(E.T @ E / N)) + N * (N + p) / (N - p - k - 1)
ruang, waktu, semua = np.r_[2:8.1:0.5], (1, 2, 3, 4), 1e9      # 1e9 = jendela selebar-lebarnya, semua tahun sama
SS = {(a, b): lokal(bobot(a, b), Y)[1] for a in ruang for b in (*waktu, semua)}
def pilih(Y, T): return min(((a, b) for a in ruang for b in T), key=lambda h: aicc(SS[h], Y))
S0 = X @ np.linalg.solve(X.T @ X, X.T); hg = [pilih(Y[:, [j]], [semua]) for j in range(q)]
print(f"\nstunting saja, AICc: satu regresi {aicc(S0, Y[:, :1]):.0f} | GWR {aicc(SS[hg[0]], Y[:, :1]):.0f} dengan jendela {hg[0][0]} derajat")

# %% 5 Pengembangan kedua: GTWR, tahun yang dekat lebih didengar
eg = Y[:, 0] - SS[hg[0]] @ Y[:, 0]; print("\nrata-rata sisa stunting tiap tahun"); 
for t in sorted(set(tahun)): print(f"{t:.0f} | satu regresi {sisa[tahun == t, 0].mean():+.1f} | GWR {eg[tahun == t].mean():+.1f}")
ht = [pilih(Y[:, [j]], waktu) for j in range(q)]
for n, h, g, j in zip(nama, ht, hg, range(3)): print(f"{n:11s} | jendela {h[0]} derajat, {h[1]} tahun | AICc GWR {aicc(SS[g], Y[:, [j]]):.0f} | GTWR {aicc(SS[h], Y[:, [j]]):.0f}")

# %% 6 Pengembangan ketiga: GTWMR, tiga angka gizi sekaligus
r = np.corrcoef(Y.T); print(f"\nkorelasi: stunting-wasting {r[0, 1]:.2f} | stunting-underweight {r[0, 2]:.2f} | wasting-underweight {r[1, 2]:.2f}")
h = pilih(Y, waktu); W = bobot(*h); B, S = lokal(W, Y); E = Y - S @ Y; M = np.eye(N) - S; MM = M.T @ M
db = np.trace(MM) ** 2 / (MM ** 2).sum(); Sigma = E.T @ E / db; sd = np.sqrt(np.diag(Sigma))
print(f"jendela bersama: {h[0]} derajat dan {h[1]} tahun | AICc: regresi multivariat {aicc(S0, Y):.0f}, GWMR {aicc(SS[pilih(Y, [semua])], Y):.0f}, GTWMR {aicc(S, Y):.0f}")
print(f"{B.size} koefisien, setara {np.trace(S):.0f} angka bebas | dijelaskan:", ", ".join(f"{n} {v:.0%}" for n, v in zip(nama, 1 - (E ** 2).sum(0) / total)))
rs = Sigma / np.outer(sd, sd); print(f"korelasi sisanya: {rs[0, 1]:.2f}, {rs[0, 2]:.2f}, {rs[1, 2]:.2f}")

# %% 7 Baca hasilnya, lalu uji pada baris yang disembunyikan
se = np.array([np.sqrt(((np.linalg.solve((X.T * w) @ X, X.T * w)) ** 2).sum(1)) for w in W]); t = B[:, san, 0] / (se[:, san] * sd[0]); nyata = abs(t) > 2
print(f"\nsanitasi ke stunting: berarti di {nyata.mean():.0%} titik, negatif {(nyata & (t < 0)).sum()}, positif {(nyata & (t > 0)).sum()}")
for p in ("Bali", "Jawa Timur", "DI Yogyakarta", "Lampung", "Sumatera Utara"): i = (prov == p) & (tahun == 2024); print(f"{p:14s} 2024 | {B[i, san, 0][0]:+.2f} | t = {t[i][0]:+.1f}")
def sembunyi(h, k): return np.sqrt((((Y - lokal(bobot(*h) * (1 - np.eye(N)), Y)[1] @ Y)[:, k]) ** 2).mean())
print("\nmeleset pada baris yang disembunyikan (poin)\nmodel                 | " + " | ".join(nama))
for m, H in (("satu regresi", [(semua, semua)] * 3), ("GWR, tiga terpisah", hg), ("GTWR, tiga terpisah", ht), ("GTWMR, satu model", [h] * 3)): print(f"{m:21s} | " + " | ".join(f"{sembunyi(a, k):{len(n)}.2f}" for k, (a, n) in enumerate(zip(H, nama))))

i = tahun == 2024; plt.figure(figsize=(7.6, 3.6)); g = plt.scatter(buj[i], lin[i], c=B[i, san, 0], cmap="Blues_r", s=np.where(nyata[i], 130, 40), edgecolors="#13315C", vmin=-1, vmax=0)
plt.colorbar(g, label="perubahan stunting per 1 poin sanitasi"); plt.xlabel("bujur"); plt.ylabel("lintang"); plt.title("Koefisien sanitasi 2024 (titik besar: berarti)", fontsize=10); plt.tight_layout(); plt.savefig("grafik_121.png", dpi=110)
