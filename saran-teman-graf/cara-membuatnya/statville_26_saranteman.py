# StatVille 26 · "Orang yang mungkin kamu kenal": prediksi tautan di graf sosial
import numpy as np, networkx as nx, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(26)

# --- Langkah 1: Graf 90 akun dalam 3 lingkaran (SD, kampus, kantor) + sedikit lintas lingkaran ---
# di dunia nyata teman dari teman cenderung berteman (segitiga), jadi tiap lingkaran dibuat "small-world"
G = nx.disjoint_union_all([nx.watts_strogatz_graph(30, 8, .15, seed=s) for s in (1, 2, 3)])
for _ in range(25):                               # pertemanan lintas lingkaran
    u, v = rng.choice(90, 2, replace=False); G.add_edge(int(u), int(v))
lingkar = {v: ["SD", "kampus", "kantor"][v // 30] for v in G}
print(f"{G.number_of_nodes()} akun, {G.number_of_edges()} pertemanan, clustering {nx.average_clustering(G):.2f}")

# --- Langkah 2: Sembunyikan 15% pertemanan: bisakah algoritma menemukannya lagi? ---
sisi = list(G.edges()); rng.shuffle(sisi)
tersembunyi = set(map(frozenset, sisi[:len(sisi) * 15 // 100]))
H = G.copy(); H.remove_edges_from([tuple(e) for e in tersembunyi])
bukan_teman = list(nx.non_edges(H))

# --- Langkah 3: Tiga cara memberi skor pasangan yang belum berteman ---
metode = {"teman bersama": lambda: ((u, v, len(list(nx.common_neighbors(H, u, v)))) for u, v in bukan_teman),
          "Jaccard": lambda: nx.jaccard_coefficient(H, bukan_teman),
          "Adamic-Adar": lambda: nx.adamic_adar_index(H, bukan_teman)}
print("\nDari 50 saran teratas, berapa yang ternyata memang berteman?")
for nama, f in metode.items():
    top = sorted(f(), key=lambda x: -x[2])[:50]
    benar = sum(frozenset((u, v)) in tersembunyi for u, v, _ in top)
    print(f"{nama:14s}: {benar} tepat  (tebak acak: ~{50 * len(tersembunyi) / len(bukan_teman):.0f})")

# --- Langkah 4: Saran untuk akun #5 (anak SD) ---
saya = 5
cal = [(v, p) for _, v, p in nx.jaccard_coefficient(H, [(saya, v) for v in H if v != saya and not H.has_edge(saya, v)])]
for v, p in sorted(cal, key=lambda x: -x[1])[:3]:
    bersama = len(list(nx.common_neighbors(H, saya, v)))
    print(f"Saran: akun {v:2d} ({lingkar[v]}) - {bersama} teman bersama, Jaccard {p:.2f}")

plt.figure(figsize=(5, 5))
warna = {"SD": "tab:orange", "kampus": "tab:blue", "kantor": "tab:green"}
nx.draw(H, pos=nx.spring_layout(H, seed=1), node_size=30, node_color=[warna[lingkar[v]] for v in H], edge_color="#ccc")
plt.savefig("grafik_26.png", dpi=110)
