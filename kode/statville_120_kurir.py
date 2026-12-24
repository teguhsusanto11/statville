# StatVille 120 · Dari multi-armed bandit ke Q-learning: jalan tikus kurir (petanya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
import heapq
rng = np.random.default_rng(120)

# %% 1 Peta kecil: dua belokan pertama
jalan = {"gudang": {"jalan besar": 2, "gang": 5}, "jalan besar": {"rumah": 10}, "gang": {"rumah": 2}, "rumah": {}}      # menit rata-rata
for a in jalan:
    for b, m in jalan[a].items(): print(f"{a:11s} -> {b:11s} {m:2d} menit")

# %% 2 Metode dasar: bandit yang menilai belokan pertama saja
tahu, coba = {"jalan besar": 0., "gang": 0.}, {"jalan besar": 0, "gang": 0}
for hari in range(200):
    p = rng.choice(list(tahu)) if hari < 2 or rng.random() < .1 else min(tahu, key=tahu.get); p = list(tahu)[hari] if hari < 2 else p; m = jalan["gudang"][p] + rng.normal(0, .5); coba[p] += 1; tahu[p] += (m - tahu[p]) / coba[p]
print("\nbelokan pertama | dicoba | rata-rata menit di ruas itu"); [print(f"{k:15s} | {coba[k]:6d} | {tahu[k]:.1f}") for k in tahu]

# %% 3 Masalahnya: yang cepat di depan, macet di belakang
print("\nlewat jalan besar: 2 + 10 = 12 menit | lewat gang: 5 + 2 = 7 menit")

# %% 4 Metode pengembangan: Q-learning di peta kecil
Q = {a: {b: 0. for b in jalan[a]} for a in jalan}; sisa = lambda s: min(Q[s].values(), default=0)
print("\nantaran | Q(gudang, jalan besar) | Q(jalan besar, rumah) | Q(gudang, gang) | Q(gang, rumah)")
for n in range(1, 9):
    for jalur in (("gudang", "jalan besar", "rumah"), ("gudang", "gang", "rumah")):
        for a, b in zip(jalur, jalur[1:]): Q[a][b] += .5 * (jalan[a][b] + sisa(b) - Q[a][b])
    if n in (1, 2, 3, 8): print(f"{n:7d} | {Q['gudang']['jalan besar']:22.2f} | {Q['jalan besar']['rumah']:21.2f} | {Q['gudang']['gang']:15.2f} | {Q['gang']['rumah']:.2f}")

# %% 5 Kota 6 x 6: 36 persimpangan
N = 6; arah = [(0, 1), (0, -1), (1, 0), (-1, 0)]; menit = rng.integers(2, 10, (N, N, 4)).astype(float); menit[0, :, :2] = 2; menit[:, N - 1, 2:] = 14       # jalan besar di utara lancar, lalu macet panjang di timur
ke = lambda s, a: (s[0] + arah[a][0], s[1] + arah[a][1]); boleh = lambda s: [a for a in range(4) if 0 <= ke(s, a)[0] < N and 0 <= ke(s, a)[1] < N]; tujuan = (N - 1, N - 1)
def dijkstra():
    J, t = {(0, 0): 0}, [(0, (0, 0))]
    while t:
        d, s = heapq.heappop(t)
        if s == tujuan: return d
        for a in boleh(s):
            z = d + menit[s][a]
            if z < J.get(ke(s, a), 1e9): J[ke(s, a)] = z; heapq.heappush(t, (z, ke(s, a)))
def antar(Q, eps, laju, belajar=True):
    s, total, jejak = (0, 0), 0, [(0, 0)]
    while s != tujuan and len(jejak) < 200:
        B = boleh(s); a = B[rng.integers(len(B))] if rng.random() < eps else min(B, key=lambda a: Q[s][a]); m = menit[s][a] + (rng.normal(0, .5) if belajar else 0); z = ke(s, a)
        if belajar: Q[s][a] += laju * (m + (0 if z == tujuan else min(Q[z][b] for b in boleh(z))) - Q[s][a])
        total += m; s = z; jejak.append(z)
    return total, jejak
G = np.zeros((N, N, 4))
for s in np.ndindex(N, N): G[s] = menit[s]                                       # kurir rabun: hanya melihat menit di ruas berikutnya
def rabun():
    s, total = (0, 0), 0
    while s != tujuan: a = min([a for a in boleh(s) if a in (0, 2)], key=lambda a: menit[s][a]); total += menit[s][a]; s = ke(s, a)      # hanya ke timur atau selatan
    return total
Q = np.zeros((N, N, 4)); print(f"\nmemilih ruas tercepat di setiap simpang: {rabun():.0f} menit"); catat = []
print("antaran | rute terbaik menurut Q")
for n in range(1, 3001):
    catat.append(antar(Q, .1, .3)[0])
    if n in (1, 10, 100, 300, 1000, 3000): t, j = antar(Q, 0, 0, False); print(f"{n:7d} | " + (f"{t:.0f} menit" if j[-1] == tujuan else "masih berputar-putar"))
print(f"rute tercepat yang mungkin (Dijkstra, tahu seluruh peta): {dijkstra():.0f} menit")

# %% 6 Uji: ada jalan yang ditutup
t, j = antar(Q, 0, 0, False); s, z = j[len(j) // 2 - 1], j[len(j) // 2]; a = [k for k in boleh(s) if ke(s, k) == z][0]; menit[s][a] = 40; lama = antar(Q, 0, 0, False)[0]
for _ in range(500): antar(Q, .1, .3)
print(f"\nsatu ruas di rute itu ditutup: rute lama {lama:.0f} menit | setelah 500 antaran lagi {antar(Q, 0, 0, False)[0]:.0f} menit | terbaik {dijkstra():.0f} menit")

plt.figure(figsize=(6.8, 3.6)); h = np.convolve(catat, np.ones(25) / 25, "valid"); plt.plot(h, color="#2563EB", label="Q-learning (rata-rata 25 antaran)"); plt.axhline(t, color="#0F766E", ls="--", label="rute terbaik"); plt.ylim(0, min(300, h.max() * 1.05)); plt.xlabel("antaran ke-"); plt.ylabel("menit"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_120.png", dpi=110)
