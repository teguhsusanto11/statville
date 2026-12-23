# StatVille 96 · Nilai ekstrem: batas lari 100 meter (pelarinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(96); detik = lambda v: 360 / v    # 100 meter dalam detik, dari kecepatan km/jam

# %% 1 Rekor membaik kalau yang mencoba makin banyak, tetapi makin pelan
batas, bentuk, lebar = 37.8, .2, .75             # batas yang ditanam: 37,8 km/jam; bentuk dan lebar ekornya
def pelari(n): return batas - lebar / bentuk * rng.random(n) ** bentuk          # kecepatan terbaik, hanya pelari elite
print(f"Batas yang ditanam: {detik(batas):.2f} detik\nBanyak pelari | rekor rata-rata")
for n in (10, 100, 1000, 10_000): print(f"{n:13,d}".replace(",", "."), f"| {detik(np.mean([pelari(n).max() for _ in range(400)])):.2f} detik")

# %% 2 Ambil 5.600 pelari, lihat hanya 280 yang tercepat
v = np.sort(pelari(5600))[::-1]; k = 280; ambang = v[k]; lebih = v[:k] - ambang
print(f"\nTercepat {detik(v[0]):.2f} detik | ambang 5% teratas {detik(ambang):.2f} detik")
for a in (.1, .3, .5, .7): print(f"lebih {a} km/jam dari ambang: {(lebih > a).sum()} pelari")

# %% 3 Cocokkan bentuk ekornya: apakah ia punya ujung?
def cocokkan(x):                                 # Pareto umum: coba banyak bentuk (g) dan ujung, pilih yang paling masuk akal
    ujung = x.max() + np.geomspace(.002, 6, 400); g = np.array([np.mean(np.log(1 - x / u)) for u in ujung])   # g negatif = ada ujung
    s = -g * ujung; L = -np.log(s) - (1 + 1 / g) * g; i = L.argmax(); return g[i], ujung[i]
g, u = cocokkan(lebih); print(f"\nbentuk ekor {g:.2f} (yang ditanam -0.20) | batas {ambang + u:.2f} km/jam = {detik(ambang + u):.2f} detik")

# %% 4 Seberapa yakin? Ulangi dengan 500 generasi pelari
H = []
for _ in range(500): w = np.sort(pelari(5600))[::-1]; H.append((detik(w[0]), detik(w[k] + cocokkan(w[:k] - w[k])[1])))
H = np.array(H); print(f"\nRekor nyata : 90% di antara {np.quantile(H[:, 0], .05):.2f} dan {np.quantile(H[:, 0], .95):.2f} detik")
print(f"Taksiran batas: tengah {np.median(H[:, 1]):.2f}, 90% di antara {np.quantile(H[:, 1], .05):.2f} dan {np.quantile(H[:, 1], .95):.2f} detik")

f, A = plt.subplots(1, 2, figsize=(8.4, 3.4)); A[0].hist(v[:k], 28, color="#C3CEDB", density=True); z = np.linspace(0, u * .999, 200); A[0].plot(ambang + z, (1 - z / u) ** (-1 / g - 1) / (-g * u), color="#2563EB", lw=2.4)
A[0].axvline(ambang + u, color="#F59E0B", lw=2); A[0].text(ambang + u - .03, A[0].get_ylim()[1] * .8, "taksiran\nbatas", color="#B45309", ha="right"); A[0].set_xlabel("kecepatan (km/jam)"); A[0].set_yticks([])
A[1].hist(H[:, 1], np.arange(9.2, 9.82, .02), color="#2563EB", alpha=.7, label="taksiran batas"); A[1].hist(H[:, 0], np.arange(9.2, 9.82, .02), color="#9CA3AF", alpha=.8, label="rekor"); A[1].axvline(detik(batas), color="#F59E0B", lw=2, label="batas yang ditanam"); A[1].set_xlabel("detik"); A[1].set_yticks([]); A[1].legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_96.png", dpi=110)
