# StatVille 58 · Bias konfirmasi: memperbarui keyakinan dengan adil dan dengan selera
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(58)

# %% 1 Siapkan 100 berita: separuh mendukung, separuh menentang
berita = rng.permutation(np.r_[np.ones(50), -np.ones(50)])
kekuatan = 1.5                                    # berita pendukung 1,5 kali lebih mungkin muncul kalau klaimnya benar
print("Urutan 30 berita pertama:", "".join("+" if b > 0 else "-" for b in berita[:30]))
print("Mendukung:", int((berita > 0).sum()), "| menentang:", int((berita < 0).sum()))

# %% 2 Tulis aturan Bayes, dengan bobot untuk berita yang tidak disukai
def baca(awal, berita, bobot):
    log_odds = np.log(awal / (1 - awal)); jejak = [awal]
    for b in berita:
        berlawanan = b * log_odds < 0             # berita ini melawan keyakinan saat ini
        log_odds += (bobot if berlawanan else 1) * b * np.log(kekuatan)
        jejak.append(1 / (1 + np.exp(-log_odds)))
    return np.array(jejak)
print("\nSatu berita menentang, keyakinan awal 80%:")
for w in [1, .5, .25]: print(f"  bobot {w:<4} -> {baca(.8, [-1], w)[-1]:.1%}")

# %% 3 Dua orang membaca 100 berita yang sama
print("\nBobot berita berlawanan | Rani (awal 80%) | Bayu (awal 20%) | jarak")
for w in [1, .9, .8, .5]:
    a, b = baca(.8, berita, w)[-1], baca(.2, berita, w)[-1]; print(f"{w:23.1f} | {a:15.1%} | {b:15.1%} | {(a - b) * 100:.0f} poin")

# %% 4 Bagaimana kalau klaimnya memang salah, dan 60% berita menentangnya?
print("\n60% berita menentang. Berapa orang (dari 1.000 urutan berita) tetap yakin klaimnya benar?")
for w in [1, .8, .5, .25]:
    akhir = [baca(.8, np.where(rng.random(100) < .6, -1, 1), w)[-1] for _ in range(1000)]; print(f"  bobot {w:<4} -> {np.mean(np.array(akhir) > .5):.0%}")

fig, ax = plt.subplots(1, 2, figsize=(8, 3.3), sharey=True)
for a, w, j in zip(ax, [1, .5], ["menimbang adil", "berita berlawanan ditimbang separuh"]):
    a.plot(baca(.8, berita, w) * 100, color="#2563EB", label="Rani"); a.plot(baca(.2, berita, w) * 100, color="#F59E0B", label="Bayu"); a.set_title(j, fontsize=10); a.set_xlabel("berita ke-")
ax[0].set_ylabel("yakin klaimnya benar (%)"); ax[0].legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_58.png", dpi=110)
