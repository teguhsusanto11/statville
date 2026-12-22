# StatVille 68 · Kenapa tagar tiba-tiba meledak: model ambang Granovetter
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(68)

# %% 1 Seratus orang, ambangnya 0, 1, 2, ... sampai 99
def ikut(ambang):                                 # ambang: berapa orang harus ikut dulu sebelum aku ikut
    jumlah, jejak = 0, [0]
    while True:
        baru = int((ambang <= jumlah).sum()); jejak.append(baru)
        if baru == jumlah: return jejak
        jumlah = baru
kota_a = np.arange(100); kota_b = kota_a.copy(); kota_b[1] = 2
print("Kota A:", ikut(kota_a)[-1], "orang ikut, urutannya", ikut(kota_a)[:6], "...")
print("Kota B:", ikut(kota_b)[-1], "orang ikut, urutannya", ikut(kota_b))
print(f"Rata-rata ambang: kota A {kota_a.mean():.2f}, kota B {kota_b.mean():.2f}")

# %% 2 Seribu orang dengan ambang yang menyebar di sekitar 25%
def ambang_normal(rata, sebar, n=1000): return np.sort(rng.normal(rata, sebar, n)) * n / 100
print("\nSebaran ambang | yang akhirnya ikut (5 kali percobaan)")
for s in [8, 10, 12, 14, 16]: print(f"{s:14d} | " + "  ".join(f"{ikut(ambang_normal(25, s))[-1] / 10:4.0f}%" for _ in range(5)))

# %% 3 Cari titik kritisnya dengan 200 percobaan di setiap sebaran
S = np.arange(8, 17, .5); besar = [np.mean([ikut(ambang_normal(25, s))[-1] > 500 for _ in range(200)]) for s in S]
print("\nPeluang meledak (lebih dari separuh ikut):"); print("  ".join(f"{s:g}: {b:.0%}" for s, b in zip(S, besar) if 10.5 <= s <= 14))

# %% 4 Kenapa terlihat tiba-tiba: ikuti satu ledakan langkah demi langkah
a = ambang_normal(25, 13); j = next(x for x in (ikut(ambang_normal(25, 13)) for _ in range(500)) if x[-1] > 500)
pilih = np.unique(np.linspace(0, len(j) - 1, 9).astype(int)); print(f"\nLedakan ini butuh {len(j) - 2} langkah"); print("langkah:", pilih.tolist()); print("ikut   :", [j[i] for i in pilih])

fig, ax = plt.subplots(1, 2, figsize=(8.5, 3.3)); ax[0].plot(S, np.array(besar) * 100, "o-", ms=4, color="#2563EB"); ax[0].set_xlabel("sebaran ambang (poin persen)"); ax[0].set_ylabel("peluang meledak (%)")
ax[1].plot(j, color="#F59E0B", lw=2); ax[1].set_xlabel("langkah"); ax[1].set_ylabel("orang yang ikut"); plt.tight_layout(); plt.savefig("grafik_68.png", dpi=110)
