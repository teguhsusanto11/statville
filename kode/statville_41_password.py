# StatVille 41 · Kekuatan password: entropi dan kombinatorik
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(41)

# %% 1 Hitung jumlah kemungkinan dan entropinya
def bit(pilihan, panjang): return panjang * np.log2(pilihan)
pola = {"6 angka": (10, 6), "8 huruf kecil": (26, 8), "8 karakter campuran": (94, 8), "4 kata acak": (7776, 4), "12 karakter campuran": (94, 12), "6 kata acak": (7776, 6)}
print("Pola (dipilih acak)   | banyak kemungkinan | entropi")
for n, (c, p) in pola.items(): print(f"{n:21s} | {float(c) ** p:18.1e} | {bit(c, p):.0f} bit")

# %% 2 Ubah entropi menjadi waktu tebak
LAJU = 1e10                                       # anggapan: 10 miliar tebakan per detik
def lama(b):
    d = 2 ** b / 2 / LAJU                         # rata-rata ketemu di tengah jalan
    for batas, satuan in [(1, None), (60, "detik"), (3600, "menit"), (86400, "jam"), (3.15e7, "hari")]:
        if d < batas: return "kurang dari 1 detik" if satuan is None else f"{d / pembagi:.0f} {satuan}"
        pembagi = batas
    return f"{d / 3.15e7:,.0f} tahun".replace(",", " ")
print("\nPola                  | rata-rata waktu tebak")
for n, (c, p) in pola.items(): print(f"{n:21s} | {lama(bit(c, p))}")

# %% 3 Manusia tidak memilih acak: simulasikan 100.000 pengguna
populer = ["123456", "password", "qwerty", "sayang", "bismillah", "P@ssw0rd!", "indonesia", "111111"]
peluang = 1 / np.arange(1, 5001) ** 0.9; peluang /= peluang.sum()     # sedikit pilihan dipakai sangat banyak orang
pilih = rng.choice(5000, 100_000, p=peluang)
hitung = np.sort(np.bincount(pilih, minlength=5000))[::-1]
print("\nMencoba password terpopuler lebih dulu:")
for k in [1, 10, 100, 1000]: print(f"  {k:4d} tebakan pertama membuka {hitung[:k].sum() / 1000:.1f}% akun")
H = -(peluang * np.log2(peluang)).sum()
print(f"Entropi pilihan manusia di simulasi: {H:.1f} bit saja")

# %% 4 Nilai password dengan jujur: cek daftar populer dulu, baru hitung entropi
def nilai(pw, acak):
    if pw in populer: return "ada di daftar populer -> langsung tertebak"
    return f"{acak:.0f} bit -> {lama(acak)}"
print()
for pw, b in [("123456", bit(10, 6)), ("P@ssw0rd!", bit(94, 9)), ("kucing-pagar-roket-bubur", bit(7776, 4)), ("kucing-pagar-roket-bubur-lilin-ombak", bit(7776, 6))]:
    print(f"{pw:37s}: {nilai(pw, b)}")

plt.figure(figsize=(6.5, 3.6)); p = np.arange(4, 21)
for c, n, w in [(10, "angka", "#CBD5E1"), (26, "huruf kecil", "#8DA9C4"), (94, "campuran", "#2563EB")]: plt.plot(p, bit(c, p), "o-", ms=4, color=w, label=n)
plt.axhline(bit(7776, 6), ls="--", color="#F59E0B", label="6 kata acak"); plt.xlabel("panjang (karakter)"); plt.ylabel("entropi (bit)")
plt.legend(); plt.tight_layout(); plt.savefig("grafik_41.png", dpi=110)
