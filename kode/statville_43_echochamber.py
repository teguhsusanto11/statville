# StatVille 43 · Terkotak-kotak di media sosial: model opini berbasis agen
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(43)

# %% 1 Beri 500 orang opini awal yang tersebar merata
awal = rng.random(500)                            # 0 = sangat tidak setuju, 1 = sangat setuju
print("Opini 6 orang pertama:", awal[:6].round(2).tolist())
print(f"Sebaran awal: paling kecil {awal.min():.2f}, tengah {np.median(awal):.2f}, paling besar {awal.max():.2f}")

# %% 2 Aturannya: setiap orang hanya mendengarkan yang mirip, lalu bergeser ke rata-ratanya
def jalan(x, toleransi, feed=None, hari=60):
    jejak = [x]
    for _ in range(hari):
        beda = np.abs(x[:, None] - x[None])
        dengar = beda <= toleransi
        if feed:                                  # feed hanya menampilkan beberapa opini yang paling mirip
            batas = np.partition(beda, feed, axis=1)[:, feed][:, None]
            dengar &= beda <= batas
        x = (dengar * x[None]).sum(1) / dengar.sum(1); jejak.append(x)
    return np.array(jejak)
def kubu(x, min_orang=10):
    x = np.sort(x); potong = np.split(x, np.where(np.diff(x) > .02)[0] + 1)
    return [(round(float(k.mean()), 2), len(k)) for k in potong if len(k) >= min_orang]

# %% 3 Bandingkan masyarakat yang toleran dan yang tidak
print("\nToleransi | jumlah kubu | (letak opini, jumlah orang)")
for t in [.30, .20, .10, .05]:
    k = kubu(jalan(awal, t)[-1]); print(f"{t:9.2f} | {len(k):11d} | {k[:5]}{' ...' if len(k) > 5 else ''}")

# %% 4 Sekarang orangnya toleran, tapi feed-nya disaring
print("\nToleransi 0.30, feed menampilkan | jumlah kubu")
for f in [None, 200, 100, 50, 25]:
    k = kubu(jalan(awal, .30, f)[-1]); print(f"{'semua orang' if f is None else str(f) + ' opini termirip':>32s} | {len(k)}")

fig, ax = plt.subplots(1, 2, figsize=(8, 3.4), sharey=True)
for a, (n, f) in zip(ax, [("tanpa saringan", None), ("feed: 50 opini termirip", 50)]):
    a.plot(jalan(awal, .30, f, 15)[:, ::4], color="#2563EB", lw=.6, alpha=.5); a.set_title(n, fontsize=10); a.set_xlabel("hari")
ax[0].set_ylabel("opini"); plt.tight_layout(); plt.savefig("grafik_43.png", dpi=110)
