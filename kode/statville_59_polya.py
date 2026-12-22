# StatVille 59 · Like pertama dan nasib postingan: guci Pólya di banyak dunia
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(59)

# %% 1 Satu dunia: 8 lagu sama bagus, 1.000 pendengar datang satu per satu
def dunia(banyak, ikut=1.0, bonus=0, pendengar=1000):
    like = np.ones((banyak, 8)); like[:, 0] += bonus              # semua mulai dari 1 like
    baris = np.arange(banyak)
    for _ in range(pendengar):
        peluang = ikut * like / like.sum(1, keepdims=True) + (1 - ikut) / 8
        pilih = (peluang.cumsum(1) < rng.random((banyak, 1))).sum(1).clip(0, 7)
        like[baris, pilih] += 1
    return like / like.sum(1, keepdims=True)                      # porsi like tiap lagu
satu = dunia(3)
print("Porsi like lagu A-H (%), semua orang ikut yang ramai")
for i, b in enumerate(satu): print(f"  dunia {i + 1}:", " ".join(f"{x:4.0f}" for x in b * 100), "-> pemenang", "ABCDEFGH"[b.argmax()])

# %% 2 Ulangi 1.000 dunia: siapa yang menang?
banyak = dunia(1000); menang = np.bincount(banyak.argmax(1), minlength=8)
print("\nJumlah kemenangan lagu A-H:", menang.tolist())
print(f"Porsi rata-rata lagu pemenang: {banyak.max(1).mean():.0%} (kalau merata: 12,5%)")

# %% 3 Kurangi pengaruh keramaian
print("\nIkut yang ramai | porsi pemenang | porsi lagu terbawah")
for s in [0, .5, .9, 1]: d = dunia(1000, s); print(f"{s:15.0%} | {d.max(1).mean():14.0%} | {d.min(1).mean():.1%}")

# %% 4 Beri lagu A sedikit like tambahan sebelum siapa pun datang
print("\nLike tambahan di awal | porsi akhir lagu A | A jadi pemenang | rumus porsi")
for b in [0, 1, 3, 10]: d = dunia(1000, bonus=b); print(f"{b:21d} | {d[:, 0].mean():18.0%} | {(d.argmax(1) == 0).mean():15.0%} | {(1 + b) / (8 + b):.0%}")

fig, ax = plt.subplots(1, 2, figsize=(8, 3.2), sharey=True)
for a, s, j in zip(ax, [0, 1], ["memilih sendiri-sendiri", "ikut yang ramai"]):
    d = dunia(8, s); a.imshow(d * 100, cmap="Blues", vmin=0, vmax=60); a.set_title(j, fontsize=10); a.set_xticks(range(8), "ABCDEFGH"); a.set_yticks(range(8), range(1, 9)); a.set_xlabel("lagu")
    for r in range(8):
        for k in range(8): a.text(k, r, f"{d[r, k] * 100:.0f}", ha="center", va="center", fontsize=7, color="white" if d[r, k] > .35 else "#13315C")
ax[0].set_ylabel("dunia ke-"); plt.tight_layout(); plt.savefig("grafik_59.png", dpi=110)
