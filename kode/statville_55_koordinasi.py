# StatVille 55 · Mendeteksi kampanye terkoordinasi: jaringan co-sharing dan Louvain
import numpy as np, networkx as nx, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from collections import defaultdict
rng = np.random.default_rng(55)

# %% 1 Buat seminggu kiriman dari 1.500 akun, 65 di antaranya bekerja bersama
kelompok_asli = np.zeros(1500, int); kelompok_asli[:40] = 1; kelompok_asli[40:65] = 2
kiriman = []                                      # (tautan, detik, akun)
for a in range(65, 1500):                         # akun biasa: berbagi tautan populer kapan saja
    for t in rng.zipf(1.5, 8): kiriman.append((f"berita{t % 400}", rng.uniform(0, 604800), a))
for g, awal, akhir in [(1, 0, 40), (2, 40, 65)]:  # akun terkoordinasi: tautan sama, hampir bersamaan
    for i in range(12):
        mulai = rng.uniform(0, 604800)
        for a in range(awal, akhir):
            if rng.random() < .7: kiriman.append((f"pesanan{g}-{i}", mulai + rng.exponential(20), a))
print(len(kiriman), "kiriman,", len({k[0] for k in kiriman}), "tautan berbeda")

# %% 2 Sambungkan dua akun kalau sering berbagi tautan yang sama dalam jeda singkat
def jaringan(jeda=60, minimal=3):
    per_tautan = defaultdict(list); sama = defaultdict(set)
    for t, d, a in kiriman: per_tautan[t].append((d, a))
    for t, isi in per_tautan.items():
        isi.sort()
        for i, (d, a) in enumerate(isi):
            for d2, b in isi[i + 1:]:
                if d2 - d > jeda: break
                if a != b: sama[tuple(sorted((a, b)))].add(t)
    G = nx.Graph(); G.add_weighted_edges_from((a, b, len(s)) for (a, b), s in sama.items() if len(s) >= minimal)
    return G
for m in [1, 2, 3]: G = jaringan(minimal=m); print(f"minimal {m} tautan sama: {G.number_of_nodes():4d} akun, {G.number_of_edges():5d} garis")

# %% 3 Cari kelompok yang rapat dengan algoritma Louvain
G = jaringan(); kel = nx.community.louvain_communities(G, seed=55)
print(f"\nModularitas pembagian ini: {nx.community.modularity(G, kel):.2f}")
print("Kelompok | akun | kepadatan | benar terkoordinasi")
for i, k in enumerate(sorted(kel, key=len, reverse=True)[:5], 1):
    print(f"{i:8d} | {len(k):4d} | {nx.density(G.subgraph(k)):9.0%} | {np.mean([kelompok_asli[a] > 0 for a in k]):.0%}")

# %% 4 Uji: bagaimana kalau jeda dan syaratnya diubah?
print("\nJeda (detik) | minimal | akun ditandai | benar | terkoordinasi yang tertangkap")
for jeda, m in [(60, 1), (60, 3), (5, 3), (3600, 3), (60, 6)]:
    G2 = jaringan(jeda, m); a = [x for k in nx.connected_components(G2) if len(k) >= 5 for x in k]; b = sum(kelompok_asli[x] > 0 for x in a)
    print(f"{jeda:12d} | {m:7d} | {len(a):13d} | {b / max(1, len(a)):5.0%} | {b / 65:.0%}")

plt.figure(figsize=(6.5, 3.6)); H = jaringan(60, 2); pos = nx.spring_layout(H, seed=5, k=.35)
nx.draw_networkx_edges(H, pos, alpha=.12, width=.6); nx.draw_networkx_nodes(H, pos, node_size=22, node_color=[["#8DA9C4", "#2563EB", "#F59E0B"][kelompok_asli[x]] for x in H])
plt.axis("off"); plt.tight_layout(); plt.savefig("grafik_55.png", dpi=110)
