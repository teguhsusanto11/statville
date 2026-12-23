# StatVille 98 · Uji chi-square: bulan lahir atlet muda (data 158 pemain junior Polandia, Rubajczyk & Rokita, 2018)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(98); nama = ["Jan-Mar", "Apr-Jun", "Jul-Sep", "Okt-Des"]

# %% 1 Bandingkan yang ada dengan yang diharapkan
ada = np.array([64, 43, 34, 17]); harap = np.full(4, ada.sum() / 4); suku = (ada - harap) ** 2 / harap; chi = suku.sum()
print("Lahir   | ada | harapan | (ada - harapan)^2 / harapan"); [print(f"{n:7s} | {a:3d} | {h:7.1f} | {s:.2f}") for n, a, h, s in zip(nama, ada, harap, suku)]; print(f"chi-square = {chi:.1f}")

# %% 2 Mungkinkah ini kebetulan? Undi 200.000 tim yang lahirnya acak
acak = rng.multinomial(158, [.25] * 4, 200_000); C = ((acak - 39.5) ** 2 / 39.5).sum(1)
print(f"\nDi undian acak: rata-rata {C.mean():.1f}, 95% di bawah {np.quantile(C, .95):.1f}, tertinggi {C.max():.1f}\nYang mencapai {chi:.1f}: {(C >= chi).sum()} dari 200.000")

# %% 3 Buat 40.000 anak dengan bakat yang sama rata, lalu seleksi
def seleksi(umur_penting, lolos=.02, n=40_000):
    lahir = rng.uniform(0, 12, n); bakat = rng.normal(0, 1, n); tampak = bakat + umur_penting * (12 - lahir) / 12     # yang lahir Januari hampir setahun lebih tua
    pilih = np.argsort(-tampak)[:int(n * lolos)]; return np.bincount((lahir[pilih] // 3).astype(int), minlength=4) / len(pilih), bakat[pilih], lahir[pilih]
print("\nUntung setahun lebih tua | " + " ".join(nama))
for u in (0, .3, .6, 1): print(f"{u:24.1f} | " + " ".join(f"{x:7.0%}" for x in seleksi(u)[0]))

# %% 4 Siapa yang sebenarnya lebih berbakat di antara yang lolos?
_, b, l = seleksi(.6); print("\nRata-rata bakat yang lolos (0 = anak biasa):", ", ".join(f"{n} {b[(l // 3) == i].mean():.2f}" for i, n in enumerate(nama)))
n = 40_000; lahir = rng.uniform(0, 12, n); bakat = rng.normal(0, 1, n); tampak = bakat + .6 * (12 - lahir) / 12
per = np.concatenate([np.where(lahir // 3 == i)[0][np.argsort(-tampak[lahir // 3 == i])[:200]] for i in range(4)]); campur = np.argsort(-tampak)[:800]
print(f"Bakat rata-rata: seleksi biasa {bakat[campur].mean():.3f} | 200 terbaik dari tiap kelompok lahir {bakat[per].mean():.3f}")

f, A = plt.subplots(1, 2, figsize=(8.4, 3.4)); A[0].bar(nama, ada, color=["#2563EB", "#8DA9C4", "#8DA9C4", "#F59E0B"]); A[0].axhline(39.5, color="#3A3A3A", ls="--", lw=1.3); A[0].text(3.45, 41, "harapan 39,5", ha="right", fontsize=8); A[0].set_ylabel("pemain")
A[1].hist(C, 60, color="#C3CEDB"); A[1].axvline(chi, color="#F59E0B", lw=3); A[1].text(chi - .5, A[1].get_ylim()[1] * .8, "data pemain", ha="right", color="#B45309"); A[1].set_xlabel("chi-square"); A[1].set_yticks([]); plt.tight_layout(); plt.savefig("grafik_98.png", dpi=110)
