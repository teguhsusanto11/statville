# StatVille 76 · Antibiotik sebagai seleksi alam (edukasi; angka hari di sini bukan anjuran pengobatan)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(76)
N = 100_000                                      # bakteri baik di usus yang kita ikuti

# %% 1 Bakteri baik di usus: setiap hari yang peka lebih banyak mati
w, rugi = 2.0, .95                               # saat minum obat, odds bakteri kebal berlipat 2 per hari; tanpa obat menyusut 5%
def usus(hari_obat, total=30, kebal=100):        # mulai dari 100 bakteri kebal di antara 100.000
    jejak = [kebal / N]
    for t in range(total):
        o = jejak[-1] / (1 - jejak[-1]) * (w if t < hari_obat else rugi); jejak.append(rng.binomial(N, o / (1 + o)) / N)
    return np.array(jejak)
j = usus(7); print("Hari minum ke- :", " ".join(f"{h:6d}" for h in range(8))); print("Porsi kebal (%):", " ".join(f"{x * 100:6.2f}" for x in j[:8]))

# %% 2 Bakteri penyebab sakit: obat mengurangi, daya tahan tubuh membereskan sisanya
def sembuh(hari_obat, awal, sanggup=20_000):
    x = awal
    for t in range(30):
        x = x * (.35 if t < hari_obat else 2.0) - sanggup   # dengan obat sisa 35% per hari, tanpa obat berlipat 2; tubuh membunuh 20.000 per hari
        if x <= 0: return True
        if x > 1e9: return False
    return False
awal = 10 ** rng.uniform(5, 7.5, 2000)           # 2.000 pasien simulasi, ringan sampai berat
print("\nLama minum | sembuh | bakteri usus yang kebal di hari terakhir minum")
for h in [1, 2, 3, 5, 7, 10, 14]: print(f"{h:4d} hari  | {np.mean([sembuh(h, a) for a in awal]):6.0%} | {usus(h)[h]:.1%}")

# %% 3 Empat cerita
cerita = {"sesuai resep (7 hari)": (7, True), "berhenti sendiri (2 hari)": (2, True), "diperpanjang sendiri (14 hari)": (14, True), "minum untuk flu (5 hari)": (5, False)}
print("\nCerita                         | sembuh berkat obat | porsi kebal tertinggi | sebulan kemudian")
J = {}
for nama, (h, bakteri) in cerita.items():
    J[nama] = usus(h); s = f"{np.mean([sembuh(h, a) for a in awal]):.0%}" if bakteri else "0% (virus)"; print(f"{nama:30s} | {s:>18s} | {J[nama].max():21.1%} | {J[nama][-1]:.1%}")

# %% 4 Dari satu orang ke satu kota: berapa yang membawa banyak bakteri kebal?
print("\nPorsi resep yang tidak perlu | orang dengan bakteri kebal di atas 5% setelah minum obat")
for sia in [0, .3, .6]:
    perlu = 1000; semua = int(perlu / (1 - sia)); lama = rng.integers(5, 9, semua)      # yang perlu tetap 1.000, sisanya tambahan yang tidak perlu
    print(f"{sia:28.0%} | {sum(usus(int(l), int(l))[-1] > .05 for l in lama)} orang dari {semua} yang minum")

plt.figure(figsize=(6.8, 3.8))
for (nama, y), c in zip(J.items(), ["#2563EB", "#9CA3AF", "#F59E0B", "#0F766E"]): plt.plot(y * 100, color=c, lw=2.4, label=nama)
plt.xlabel("hari"); plt.ylabel("bakteri usus yang kebal (%)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_76.png", dpi=110)
