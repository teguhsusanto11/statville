# StatVille 48 · Menghitung penonton unik dengan HyperLogLog
import numpy as np, hashlib, sys, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt

# %% 1 Ubah setiap penonton menjadi angka acak yang tetap (hash)
def acak(nama): return int.from_bytes(hashlib.blake2b(nama.encode(), digest_size=8).digest(), "big")
print("penonton   | 16 bit pertama   | nol di depan")
for n in ["andi", "budi", "citra", "andi"]:
    h = acak(n); print(f"{n:10s} | {h >> 48:016b} | {64 - h.bit_length()}")

# %% 2 Buat 2.048 keranjang yang hanya mengingat satu angka
B = 11; M = 2 ** B
def catat(keranjang, nama):
    h = acak(nama); k = h >> (64 - B)                         # 11 bit pertama memilih keranjang
    sisa = h & ((1 << (64 - B)) - 1)
    nol = (64 - B) - sisa.bit_length() + 1                    # posisi angka 1 pertama
    if nol > keranjang[k]: keranjang[k] = nol
def taksir(keranjang):
    e = .7213 / (1 + 1.079 / M) * M ** 2 / np.sum(0.5 ** keranjang)
    kosong = np.sum(keranjang == 0)
    return M * np.log(M / kosong) if e < 2.5 * M and kosong else e      # koreksi untuk jumlah kecil

# %% 3 Putar video untuk 1 juta penonton, banyak yang menonton berulang
rng = np.random.default_rng(48); K = np.zeros(M, np.uint8); jejak = []
cek = {100, 1_000, 10_000, 100_000, 1_000_000}
print("\nPenonton unik | taksiran  | meleset")
for i in range(1, 1_000_001):
    catat(K, f"user{i}")
    if i % 10 == 0: catat(K, f"user{rng.integers(1, i + 1)}")     # penonton lama memutar lagi
    if i in cek: e = taksir(K); print(f"{i:13d} | {e:9.0f} | {e / i - 1:+.1%}")
    if i % 5000 == 0: jejak.append((i, taksir(K) / i - 1))

# %% 4 Bandingkan memorinya dengan mencatat semua nama
semua = {f"user{i}" for i in range(1, 1_000_001)}
byte = sys.getsizeof(semua) + sum(map(sys.getsizeof, semua))
print(f"\nDaftar nama lengkap : {byte / 1e6:.0f} MB, hitungan pasti {len(semua)}")
print(f"HyperLogLog         : {K.nbytes / 1024:.0f} KB, meleset sekitar {1.04 / np.sqrt(M):.1%} menurut teori")

t, g = np.array(jejak).T
plt.figure(figsize=(6.5, 3.5)); plt.plot(t / 1e6, g * 100, color="#2563EB")
for s in (-1, 1): plt.axhline(s * 104 / np.sqrt(M), ls="--", color="#F59E0B")
plt.xlabel("penonton unik (juta)"); plt.ylabel("meleset (%)"); plt.ylim(-8, 8); plt.tight_layout(); plt.savefig("grafik_48.png", dpi=110)
