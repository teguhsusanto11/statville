# StatVille 82 · Koreksi galat: QR sobek yang masih terbaca (QR sungguhan, berisi alamat situs ini)
from itertools import combinations
from fractions import Fraction
import numpy as np, segno, zxingcpp, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

# %% 1 Dua angka pesan, empat angka cadangan, satu angka rusak
pesan = (3, 5); b = pesan[1] - pesan[0]; a = pesan[0] - b       # garis y = a + b x
kirim = [a + b * x for x in range(1, 7)]; terima = kirim.copy(); terima[3] = 4
print("dikirim ", kirim, "\nditerima", terima)
suara = {}
for i, j in combinations(range(6), 2):                          # coba semua garis yang melewati dua titik
    m = Fraction(terima[j] - terima[i], j - i); c = terima[i] - m * (i + 1)
    suara[(c, m)] = sum(c + m * (x + 1) == terima[x] for x in range(6))
urut = sorted(suara.items(), key=lambda s: -s[1])
for (c, m), s in urut[:2]: print(f"garis y = {c} + {m}x cocok dengan {s} dari 6 titik")
print("titik ke-4 seharusnya", urut[0][0][0] + 4 * urut[0][0][1], "| batas kesalahan (6 - 2) / 2 =", (6 - 2) // 2)

# %% 2 Buat QR sungguhan dan baca dengan program pembaca
ISI = "https://teguhsusanto11.github.io/statville/"; n, k = 50, 32   # tiap kelompok: 50 potongan, 32 di antaranya pesan
M = np.array([list(r) for r in segno.make(ISI, version=4, error="m", boost_error=False, micro=False).matrix], dtype=np.uint8)
N, P = len(M), 8; L = N * P; q = 8 * P                           # P = piksel per kotak; q = sisi pojok yang disobek
utuh = np.full((L + 8 * P,) * 2, 255, np.uint8); utuh[4*P:-4*P, 4*P:-4*P] = np.kron(1 - M, np.ones((P, P), np.uint8)) * 255
def baca(g): return any(h.text == ISI for h in zxingcpp.read_barcodes(g, formats=zxingcpp.BarcodeFormat.QRCode))
print(f"\nQR {N} x {N} kotak | 2 kelompok, batas tiap kelompok ({n} - {k}) / 2 = {(n - k) // 2} potongan | utuh terbaca: {baca(utuh)}")

# %% 3 Sobek satu pojok, satu per satu
def sobek(bawah, kanan):
    g = utuh.copy(); y, x = 4*P + bawah * (L - q), 4*P + kanan * (L - q); g[y:y+q, x:x+q] = 255; return g
print(f"\nPojok yang hilang ({64 / N / N:.1%} luas) | terbaca?")
for nama, by, kn in [("kiri atas", 0, 0), ("kanan atas", 0, 1), ("kiri bawah", 1, 0), ("kanan bawah", 1, 1)]: print(f"{nama:30s} | {'ya' if baca(sobek(by, kn)) else 'tidak'}")

# %% 4 Noda di tempat acak, 1.000 kali per ukuran
yy, xx = np.mgrid[0:L, 0:L] + .5; pojok = np.zeros((L, L), bool); pojok[:q, :q] = pojok[:q, -q:] = pojok[-q:, :q] = True
def noda(rng, luas):                                             # bulat, utuh di dalam QR, tidak mengenai tiga kotak besar
    r = np.sqrt(luas * L * L / np.pi)
    while True:
        cx, cy = rng.uniform(r, L - r, 2); m = (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r
        if not (m & pojok).any(): return m
def kotori(rng, luas): g = utuh.copy(); g[4*P:-4*P, 4*P:-4*P][noda(rng, luas)] = 255; return g
print("\nLuas noda | terbaca dari 1.000"); luas = [.02, .04, .06, .08, .10, .12, .15]; H = []
for l in luas: rng = np.random.default_rng(82); H.append(sum(baca(kotori(rng, l)) for _ in range(1000))); print(f"{l:9.0%} | {H[-1]:5d}")

f, A = plt.subplots(1, 3, figsize=(8.4, 3), width_ratios=[1, 1, 1.5])
A[0].imshow(sobek(1, 1), cmap="gray"); A[0].set_title("pojok sobek: terbaca", fontsize=9); A[1].imshow(kotori(np.random.default_rng(82), .15), cmap="gray"); A[1].set_title("noda 15%: gagal", fontsize=9)
for x in A[:2]: x.set_xticks([]); x.set_yticks([])
A[2].plot([l * 100 for l in luas], [h / 10 for h in H], "o-", color="#2563EB", lw=2.4); A[2].set_xlabel("luas noda (% dari QR)"); A[2].set_ylabel("terbaca (%)"); plt.tight_layout(); plt.savefig("grafik_82.png", dpi=110)
