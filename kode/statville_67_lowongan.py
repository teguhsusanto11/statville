# StatVille 67 · Info lowongan dari kenalan jauh: ikatan lemah dan betweenness
import numpy as np, networkx as nx, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(67)

# %% 1 Buat 6 lingkaran pertemanan berisi 25 orang, dihubungkan 15 kenalan jauh
G = nx.Graph(); G.add_nodes_from(range(150)); lingkaran = np.arange(150) // 25
for a in range(150):
    for b in range(a + 1, 150):
        if lingkaran[a] == lingkaran[b] and rng.random() < .35: G.add_edge(a, b, ikatan="kuat")
for i in range(15):                               # jembatan antarlingkaran, disebar merata
    a = rng.integers(25) + 25 * (i % 6); b = rng.integers(25) + 25 * ((i + 1 + i // 6) % 6); G.add_edge(a, b, ikatan="lemah")
kuat = [e for e in G.edges if G.edges[e]["ikatan"] == "kuat"]; lemah = [e for e in G.edges if G.edges[e]["ikatan"] == "lemah"]
print(f"{len(kuat)} ikatan kuat, {len(lemah)} ikatan lemah")
sama = lambda L: np.mean([len(list(nx.common_neighbors(G, *e))) for e in L])
print(f"Teman bersama: sahabat {sama(kuat):.1f} orang, kenalan jauh {sama(lemah):.1f} orang")

# %% 2 Hitung betweenness: seberapa sering sebuah ikatan dilewati jalur terpendek
B = nx.edge_betweenness_centrality(G); rata = lambda L: np.mean([B[e] for e in L])
print(f"\nBetweenness rata-rata: kuat {rata(kuat):.4f}, lemah {rata(lemah):.4f} ({rata(lemah) / rata(kuat):.0f} kali)")
print("10 ikatan yang paling sering dilewati:", [G.edges[e]["ikatan"] for e in sorted(B, key=B.get, reverse=True)[:10]])

# %% 3 Sebar info lowongan: siapa yang mendengar dalam 4 langkah?
def jangkauan(G, langkah=4): return np.mean([len(nx.single_source_shortest_path_length(G, s, langkah)) for s in G]) / 150
tanpa_lemah = G.copy(); tanpa_lemah.remove_edges_from(lemah)
acak = [kuat[i] for i in rng.choice(len(kuat), 15, replace=False)]; tanpa_kuat = G.copy(); tanpa_kuat.remove_edges_from(acak)
print("\nJaringan                      | orang yang mendengar info")
for n, g in [("lengkap", G), ("15 ikatan kuat dihapus", tanpa_kuat), ("15 ikatan lemah dihapus", tanpa_lemah)]: print(f"{n:29s} | {jangkauan(g):.0%}")

# %% 4 Dari 1.000 lowongan di lingkaran lain, berapa yang bisa sampai kepadamu?
dengar = {"sahabat saja": 0, "sahabat dan kenalan": 0}
for _ in range(1000):
    kamu = rng.integers(150); asal = rng.choice(np.where(lingkaran != lingkaran[kamu])[0])
    for n, g in [("sahabat saja", tanpa_lemah), ("sahabat dan kenalan", G)]:
        dengar[n] += nx.has_path(g, asal, kamu) and nx.shortest_path_length(g, asal, kamu) <= 4
print("\nLowongan dari lingkaran lain yang sampai kepadamu"); [print(f"  {n:20s}: {v / 10:.0f}%") for n, v in dengar.items()]

plt.figure(figsize=(6.5, 4)); pos = nx.spring_layout(G, seed=3, k=.12, iterations=80); nx.draw_networkx_edges(G, pos, kuat, alpha=.15, width=.6); nx.draw_networkx_edges(G, pos, lemah, edge_color="#F59E0B", width=2)
nx.draw_networkx_nodes(G, pos, node_size=18, node_color="#2563EB"); plt.axis("off"); plt.tight_layout(); plt.savefig("grafik_67.png", dpi=110)
