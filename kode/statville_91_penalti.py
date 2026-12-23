# StatVille 91 · Teori permainan: adu penalti, dengan data 286 tendangan (Bar-Eli dkk., 2007)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(91); arah = ["kiri", "tengah", "kanan"]      # dilihat dari kiper

# %% 1 Data aslinya: ke mana ditendang, ke mana kiper bergerak, berapa yang ditahan
kali = np.array([[54, 1, 37], [41, 10, 31], [46, 7, 59]]); tahan = np.array([[16, 0, 0], [4, 6, 1], [0, 0, 15]])   # baris = bola, kolom = kiper
print("Kiper bergerak ke | seberapa sering | tendangan yang ditahan")
for j in range(3): print(f"{arah[j]:17s} | {kali[:, j].sum() / 286:15.1%} | {tahan[:, j].sum()} dari {kali[:, j].sum()} = {tahan[:, j].sum() / kali[:, j].sum():.1%}")
print("Bola diarahkan ke :", ", ".join(f"{a} {k / 286:.0%}" for a, k in zip(arah, kali.sum(1))))

# %% 2 Bagaimana kalau kiper selalu diam, dan penendang tahu?
S = np.diag([.30, .60, .25])                                             # peluang tertahan, dibulatkan: hanya kalau arahnya sama
def balasan(q): return S @ q                                             # q = kebiasaan kiper; hasilnya peluang tertahan untuk tiap arah bola
print("\nKebiasaan kiper (kiri, tengah, kanan) | tertahan kalau bola ke kiri, tengah, kanan | pilihan penendang")
for q in ([0, 1, 0], [.49, .06, .45], [1/3, 1/3, 1/3]): b = balasan(np.array(q)); print(f"{', '.join(f'{x:.0%}' for x in q):37s} | {', '.join(f'{x:.1%}' for x in b):42s} | {arah[b.argmin()]}, tertahan {b.min():.1%}")

# %% 3 Titik seimbang: ketiga arah harus sama sulitnya
q = 1 / np.diag(S); print(f"\n1/0,30 = {q[0]:.2f}, 1/0,60 = {q[1]:.2f}, 1/0,25 = {q[2]:.2f}, jumlah {q.sum():.0f}"); q /= q.sum()
print("Kiper sebaiknya:", ", ".join(f"{a} {x:.1%}" for a, x in zip(arah, q)), "| tertahan ke arah mana pun:", ", ".join(f"{x:.1%}" for x in balasan(q)))

# %% 4 Dua pemain yang belajar dari kebiasaan lawan, tanpa diberi tahu rumusnya
bola, kiper = np.ones(3), np.ones(3); jejak = []; print("\nSetelah tendangan ke- | kiper: kiri, tengah, kanan")
for t in range(1, 20_001):
    a, b = (S @ kiper).argmin(), (bola @ S).argmax(); bola[a] += 1; kiper[b] += 1; jejak.append(kiper / kiper.sum())     # masing-masing membalas kebiasaan lawan sejauh ini
    if t in (10, 100, 1000, 20_000): print(f"{t:21d} | {', '.join(f'{x:.1%}' for x in jejak[-1])}")

f, A = plt.subplots(1, 2, figsize=(8.4, 3.4)); x = np.arange(3)
A[0].bar(x - .2, kali.sum(0) / 2.86, .38, color="#C3CEDB", label="286 tendangan"); A[0].bar(x + .2, q * 100, .38, color="#2563EB", label="titik seimbang"); A[0].set_xticks(x, arah); A[0].set_ylabel("kiper bergerak ke sana (%)"); A[0].legend(fontsize=8)
J = np.array(jejak)[:2000] * 100
for i, c in enumerate(["#8DA9C4", "#F59E0B", "#13315C"]): A[1].plot(J[:, i], color=c, lw=2, label=arah[i]); A[1].axhline(q[i] * 100, color=c, ls=":", lw=1)
A[1].set_xlabel("tendangan ke-"); A[1].set_ylabel("kebiasaan kiper (%)"); A[1].legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_91.png", dpi=110)
