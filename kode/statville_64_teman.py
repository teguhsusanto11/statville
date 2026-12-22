# StatVille 64 · Kenapa temanmu lebih populer: paradoks pertemanan
import numpy as np, networkx as nx, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(64)

# %% 1 Mulai dari lima orang, hitung dengan tangan
kecil = nx.Graph([("Ani", "Budi"), ("Ani", "Citra"), ("Ani", "Dodi"), ("Ani", "Eka"), ("Budi", "Citra")])
for o in kecil: print(f"{o:6s} punya {kecil.degree(o)} teman, temannya rata-rata punya {np.mean([kecil.degree(t) for t in kecil[o]]):.1f}")
print(f"Rata-rata teman: {np.mean([d for _, d in kecil.degree]):.1f}")

# %% 2 Buat jejaring 5.000 akun; akun baru lebih suka berteman dengan yang sudah populer
G = nx.barabasi_albert_graph(5000, 5, seed=64); k = np.array([G.degree(i) for i in range(5000)])
print(f"\nRata-rata teman {k.mean():.1f} | nilai tengah {np.median(k):.0f} | terbanyak {k.max()}")

# %% 3 Bandingkan tiap akun dengan rata-rata temannya
teman = np.array([k[list(G[i])].mean() for i in range(5000)])
print(f"Akun yang kalah dari rata-rata temannya: {(k < teman).mean():.0%}")
print(f"Akun yang kalah dari nilai tengah temannya: {np.mean([k[i] < np.median(k[list(G[i])]) for i in range(5000)]):.0%}")
ujung = np.concatenate([k[list(e)] for e in G.edges])         # setiap pertemanan menyumbang dua ujung
print(f"Rata-rata teman dari seorang teman: {ujung.mean():.1f} | rumus rata + variansi/rata: {k.mean() + k.var() / k.mean():.1f}")

# %% 4 Hal yang sama terjadi pada isi feed
senang = rng.random(5000) < .5                                # separuh akun sedang senang
posting = np.where(senang, rng.poisson(3, 5000), rng.poisson(1, 5000))   # yang senang lebih sering memposting
feed = [np.repeat(senang[list(G[i])], posting[list(G[i])]).mean() for i in range(5000) if posting[list(G[i])].sum()]
print(f"\nAkun yang sedang senang: {senang.mean():.0%} | postingan senang di feed: {np.mean(feed):.0%}")

plt.figure(figsize=(6.5, 3.8)); plt.loglog(k, teman, ".", ms=3, alpha=.35, color="#2563EB"); g = np.array([5, 300]); plt.plot(g, g, color="#F59E0B", ls="--")
plt.text(9, 230, "di atas garis: kalah dari temannya", fontsize=8, ha="left"); plt.xlabel("banyak temanku"); plt.ylabel("rata-rata teman dari temanku"); plt.tight_layout(); plt.savefig("grafik_64.png", dpi=110)
