# StatVille 86 · Peta peluang Bayes: robot vacuum menggambar denah (rumahnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(86)

# %% 1 Satu kotak lantai: dari ragu menjadi yakin
benar, salah = .7, .2                            # sensor bilang "isi": 70% kalau memang isi, 20% kalau sebenarnya kosong
odds = 1.; print("laporan | odds isi | peluang isi")
for lapor in ["isi", "isi", "kosong", "isi", "isi"]: odds *= benar / salah if lapor == "isi" else (1 - benar) / (1 - salah); print(f"{lapor:7s} | {odds:8.2f} | {odds / (1 + odds):.0%}")

# %% 2 Buat rumah 40 x 30 kotak, satu kotak 15 cm
rumah = np.zeros((30, 40), bool); rumah[[0, -1]] = True; rumah[:, [0, -1]] = True
rumah[1:18, 22] = True; rumah[9:13, 22] = False; rumah[18, 22:32] = True     # tembok dalam dan pintunya
rumah[4:8, 5:12] = True; rumah[21:25, 8:10] = True; rumah[22:26, 28:34] = True   # sofa, rak, meja
jalan = [(26, 4), (26, 14), (15, 14), (11, 18), (11, 27), (5, 33), (15, 33), (20, 36), (20, 24), (27, 24)]
jejak = np.concatenate([np.linspace(a, b, 12) for a, b in zip(jalan, jalan[1:])]); print(f"\nIsi: {rumah.sum()} kotak dari {rumah.size} | robot berhenti di {len(jejak)} titik")

# %% 3 Setiap titik: tembak 60 sinar, perbarui kotak yang dilewati
L_isi, L_kosong = np.log(benar / salah), np.log((1 - benar) / (1 - salah))
def sinar(pos, sudut, jauh=25):                  # daftar kotak yang dilewati, berhenti di kotak isi pertama
    kotak = []; r, c = pos
    for d in np.arange(.5, jauh, .5):
        k = (int(round(r + d * np.sin(sudut))), int(round(c + d * np.cos(sudut))))
        if not kotak or k != kotak[-1]: kotak.append(k)
        if rumah[k]: return kotak, True
    return kotak, False
def pindai(peta, pos):
    for s in np.linspace(0, 2 * np.pi, 60, endpoint=False) + rng.uniform(0, .1):
        K, kena = sinar(pos, s)
        for j, k in enumerate(K): isi = j == len(K) - 1 and kena; lapor = rng.random() < (benar if isi else salah if rng.random() < .3 else .02); peta[k] += L_isi if lapor else L_kosong
peta = np.zeros(rumah.shape); foto = {}; print("\nTitik | sudah pernah dilihat | tebakan benar")
for i, p in enumerate(jejak, 1):
    pindai(peta, p)
    if i in (1, 12, 36, 72, 108): lihat = peta != 0; foto[i] = 1 / (1 + np.exp(-peta)); print(f"{i:5d} | {lihat.mean():19.0%}  | {((peta > 0) == rumah)[lihat].mean():.1%}")

# %% 4 Kursi dipindah: berapa pindaian sampai peta mengalah?
print("\nBatas keyakinan | pindaian \"kosong\" sampai peluang isi di bawah 50%")
for batas in (99.99, 6, 3): l = min(batas, 40 * L_isi); print(f"{'tanpa batas' if batas > 50 else f'odds e^{batas}':15s} | {int(np.ceil(l / -L_kosong + 1e-9))}")

f, A = plt.subplots(1, 4, figsize=(9.4, 2.4))
for ax, (n, g) in zip(A, [("rumah sebenarnya", rumah), ("setelah 1 titik", foto[1]), ("setelah 36 titik", foto[36]), ("setelah 108 titik", foto[108])]): ax.imshow(g, cmap="Blues", vmin=0, vmax=1); ax.set_title(n, fontsize=9); ax.axis("off")
plt.tight_layout(); plt.savefig("grafik_86.png", dpi=110)
