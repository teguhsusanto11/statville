# StatVille 93 · Uji runtun: pemain basket "lagi panas" (tembakannya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(93)

# %% 1 Hitung runtun dari 20 tembakan
def runtun(s): return 1 + sum(a != b for a, b in zip(s, s[1:]))
tembak = "MMMMGGMMMGGGMMMMMGGG"; m, g = tembak.count("M"), tembak.count("G"); n = m + g    # M = masuk, G = gagal
harap = 2 * m * g / n + 1; sd = np.sqrt(2 * m * g * (2 * m * g - n) / (n ** 2 * (n - 1))); z = (runtun(tembak) - harap) / sd
print(tembak, f"| masuk {m}, gagal {g}\nruntun {runtun(tembak)}, kalau acak rata-rata {harap:.1f}, simpangan {sd:.2f}, z = {z:.2f}")

# %% 2 Periksa dengan mengocok urutannya 20.000 kali
K = np.array([runtun(rng.permutation(list(tembak))) for _ in range(20_000)])
print(f"\nDari 20.000 kocokan, runtunnya {runtun(tembak)} atau kurang: {(K <= runtun(tembak)).mean():.1%}")

# %% 3 Seberapa sering koin biasa terlihat panas?
def terpanjang(s): return max(len(r) for r in "".join(s).split("G"))
P = [terpanjang(rng.choice(["M", "G"], 20)) for _ in range(20_000)]; print(f"\nPemain 50% tanpa tangan panas, 20 tembakan: masuk 4 kali berturut-turut atau lebih di {np.mean(np.array(P) >= 4):.0%} pertandingan")
def setelah_tiga(s):                             # dari satu deret: porsi masuk tepat setelah tiga kali masuk berturut-turut
    k = [s[i] for i in range(3, len(s)) if s[i-3] and s[i-2] and s[i-1]]; return np.mean(k) if k else np.nan
R = np.array([setelah_tiga(rng.random(100) < .5) for _ in range(20_000)]); print(f"Jebakan: di 100 tembakan acak, rata-rata porsi masuk setelah tiga kali masuk = {np.nanmean(R):.0%}, bukan 50%")

# %% 4 Kalau tangan panas memang ada, apakah uji runtun menemukannya?
def musim(n, naik):                              # sedang panas atau dingin berganti-ganti; rata-ratanya tetap 50%
    s = np.empty(n, bool); h = 1
    for i in range(n): h = -h if rng.random() < .1 else h; s[i] = rng.random() < .5 + h * naik
    return s
def nilai_z(s): m = s.sum(); g = len(s) - m; h = 2 * m * g / len(s) + 1; return (1 + (s[1:] != s[:-1]).sum() - h) / np.sqrt((h - 1) * (h - 2) / (len(s) - 1))
print("\nPeluang masuk saat dingin / panas | terdeteksi di 20 | 100 | 1.000 tembakan"); T = {}
for naik in (0, .1, .2): T[naik] = [np.mean([nilai_z(musim(n, naik)) < -1.645 for _ in range(1000 if n < 1000 else 400)]) for n in (20, 100, 1000)]; print(f"{.5 - naik:12.0%} / {.5 + naik:.0%}{'':14s} | {T[naik][0]:16.0%} | {T[naik][1]:3.0%} | {T[naik][2]:.0%}")

f, A = plt.subplots(1, 2, figsize=(8.4, 3.4)); A[0].bar(*np.unique(K, return_counts=True), color="#C3CEDB"); A[0].axvline(runtun(tembak), color="#F59E0B", lw=3); A[0].set_xlabel("banyak runtun kalau urutannya dikocok"); A[0].set_yticks([])
for (k, v), c in zip(T.items(), ["#9CA3AF", "#8DA9C4", "#2563EB"]): A[1].plot([20, 100, 1000], np.array(v) * 100, "o-", color=c, lw=2.2, label=f"{.5 - k:.0%} / {.5 + k:.0%}")
A[1].set_xscale("log"); A[1].set_xticks([20, 100, 1000], ["20", "100", "1.000"]); A[1].set_xlabel("banyak tembakan"); A[1].set_ylabel("tangan panas terdeteksi (%)"); A[1].legend(fontsize=8, title="dingin / panas"); plt.tight_layout(); plt.savefig("grafik_93.png", dpi=110)
