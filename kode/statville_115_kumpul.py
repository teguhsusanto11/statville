# StatVille 115 · Dari k-means ke k-medoids: titik kumpul (rumahnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from itertools import combinations
rng = np.random.default_rng(115)

# %% 1 Catat letak 36 rumah
pusat = np.array([[2, 2], [8, 2.5], [5, 8]]); rumah = np.vstack([c + rng.normal(0, .9, (11, 2)) for c in pusat] + [[[15.5, 1], [14, 12], [-4, 9]]]).round(1)
print(f"{len(rumah)} rumah, tiga di antaranya jauh:", *[tuple(map(float, r)) for r in rumah[-3:]])

# %% 2 Hitungan tangan: lima rumah di satu jalan
j = np.array([1, 2, 3, 4, 20]); print("\nletak rumah (km):", *j); print(f"titik tengah rata-rata: {j.sum()} / 5 = {j.mean():.0f} | total jarak {np.abs(j - j.mean()).sum():.0f} km")
for r in j: print(f"kumpul di rumah km {r:2d} | total jarak {np.abs(j - r).sum()} km")

# %% 3 Metode dasar: k-means
def kmeans(X, k, benih):
    g = np.random.default_rng(benih); c = X[g.choice(len(X), k, replace=False)]
    for _ in range(100):
        t = ((X[:, None] - c[None]) ** 2).sum(2).argmin(1); b = np.array([X[t == i].mean(0) if (t == i).any() else c[i] for i in range(k)])
        if np.allclose(b, c): break
        c = b
    return c, t, ((X - c[t]) ** 2).sum()
c, t, _ = min((kmeans(rumah, 3, i) for i in range(30)), key=lambda h: h[2]); D = np.sqrt(((rumah[:, None] - rumah[None]) ** 2).sum(2))
print("\ntitik kumpul k-means | anggota | rumah terdekat dari titik itu")
for i in range(3): print(f"({c[i, 0]:4.1f}, {c[i, 1]:4.1f})         | {(t == i).sum():7d} | {np.sqrt(((rumah - c[i]) ** 2).sum(1)).min():.1f} km")
jm = np.sqrt(((rumah - c[t]) ** 2).sum(1)); print(f"total jarak semua orang: {jm.sum():.1f} km")

# %% 4 Metode pengembangan: k-medoids
def kmedoids(D, k, benih):                       # yang boleh jadi titik kumpul hanya rumah yang ada
    m = list(np.random.default_rng(benih).choice(len(D), k, replace=False)); biaya = D[:, m].min(1).sum()
    while True:
        coba = [(D[:, m[:i] + [h] + m[i + 1:]].min(1).sum(), i, h) for i in range(k) for h in range(len(D)) if h not in m]; b, i, h = min(coba)
        if b >= biaya - 1e-9: return m, biaya
        m[i], biaya = h, b
m, biaya = min((kmedoids(D, 3, i) for i in range(10)), key=lambda h: h[1]); tm = D[:, m].argmin(1)
print("\nrumah terpilih | anggota | total jarak anggotanya")
for i in range(3): print(f"({rumah[m[i], 0]:4.1f}, {rumah[m[i], 1]:4.1f})   | {(tm == i).sum():7d} | {D[tm == i, m[i]].sum():.1f} km")
print(f"total jarak semua orang: {biaya:.1f} km"); print(f"semua {len(list(combinations(range(36), 3)))} kemungkinan tiga rumah dicoba, yang terbaik {min(D[:, list(s)].min(1).sum() for s in combinations(range(36), 3)):.1f} km")

# %% 5 Jarak apa pun boleh dipakai: ada sungai di tengah
seberang = rumah[:, 0] > 5; S = D + np.where(seberang[:, None] != seberang[None], 6, 0)        # menyeberang harus memutar lewat jembatan, tambah 6 km
ms, bs = min((kmedoids(S, 3, i) for i in range(10)), key=lambda h: h[1]); print(f"\ndengan sungai, titik lama: {S[:, m].min(1).sum():.1f} km | titik baru: {bs:.1f} km")
print("rumah terpilih:", *[tuple(map(float, rumah[i])) for i in ms])

# %% 6 Uji: geser satu rumah yang jauh
print("\nrumah jauh digeser | titik k-means bergeser | titik k-medoids bergeser")
for d in (5, 15, 40):
    R = rumah.copy(); R[-3, 0] += d; c2 = min((kmeans(R, 3, i) for i in range(30)), key=lambda h: h[2])[0]; D2 = np.sqrt(((R[:, None] - R[None]) ** 2).sum(2)); m2 = min((kmedoids(D2, 3, i) for i in range(10)), key=lambda h: h[1])[0]
    pindah = lambda a, b: max(np.sqrt(((b - p) ** 2).sum(1)).min() for p in a); print(f"{d:15d} km | {pindah(c, c2):19.1f} km | {pindah(rumah[m], R[m2]):.1f} km")

plt.figure(figsize=(6.6, 4.2)); plt.scatter(*rumah.T, c=np.array(["#8DA9C4", "#C3CEDB", "#6B7280"])[tm], s=34); plt.plot(*c.T, "X", ms=12, color="#F59E0B", label="k-means"); plt.plot(*rumah[m].T, "o", ms=14, mfc="none", mec="#2563EB", mew=2.6, label="k-medoids"); plt.xlabel("km ke timur"); plt.ylabel("km ke utara"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_115.png", dpi=110)
