# StatVille 84 · Teori antrean: war tiket (pembelinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(84)

# %% 1 Hari biasa: menunggu melonjak saat loket hampir penuh
mu = 10                                          # satu loket melayani rata-rata 10 orang per menit
print("Datang per menit | kesibukan | lama di sistem (menit) | orang di dalam")
for lam in (5, 8, 9, 9.5, 9.9): W = 1 / (mu - lam); print(f"{lam:16} | {lam / mu:9.0%} | {W:22.1f} | {lam * W:.0f}")

# %% 2 Periksa rumusnya dengan 400.000 pembeli simulasi
def lama(lam, n=400_000):
    datang = np.cumsum(rng.exponential(1 / lam, n)); layan = rng.exponential(1 / mu, n); s = np.cumsum(layan)
    selesai = s + np.maximum.accumulate(datang - (s - layan)); return (selesai - datang).mean()   # mulai dilayani setelah yang di depan selesai
print("\nKesibukan | rumus | simulasi")
for lam in (5, 8, 9): print(f"{lam / mu:9.0%} | {1 / (mu - lam):5.2f} | {lama(lam):.2f}")

# %% 3 Hari war: 100.000 orang masuk bersamaan
orang, tiket, layan = 100_000, 40_000, 1_500     # server sanggup menyelesaikan 1.500 pembeli per menit
beli = rng.choice([1, 2, 3, 4], orang, p=[.15, .45, .1, .3]); sisa = tiket - np.cumsum(beli)
dapat = int(np.argmax(sisa < 0)); menit = dapat / layan
print(f"\nRata-rata {beli.mean():.2f} tiket per pembeli | habis setelah {dapat} pembeli, menit ke-{menit:.0f}")
for no in (5_000, 15_000, 40_000, 90_000): print(f"nomor {no:6d}: giliran menit ke-{no / layan:4.0f} | {'dapat' if no <= dapat else 'sudah habis'}")

# %% 4 Apa yang mengubah nasibmu?
def peluang(orang, tiket, maks): return min(1, tiket / np.minimum(beli, maks).mean() / orang)
print("\nPerubahan                 | peluang dapat | tiket habis di menit ke-")
for nama, o, t, m, s in [("setelan awal", orang, tiket, 4, layan), ("server dua kali lebih cepat", orang, tiket, 4, 2 * layan), ("maksimal 2 tiket per orang", orang, tiket, 2, layan), ("tambah satu hari konser", orang, 2 * tiket, 4, layan)]:
    p = peluang(o, t, m); print(f"{nama:27s} | {p:11.0%} | {p * o / s:.0f}")

f, A = plt.subplots(1, 2, figsize=(8.2, 3.4)); r = np.linspace(.05, .985, 200)
A[0].plot(r * 100, 1 / (mu * (1 - r)), color="#2563EB", lw=2.6); A[0].set_xlabel("kesibukan loket (%)"); A[0].set_ylabel("lama di sistem (menit)"); A[0].set_title("hari biasa", fontsize=10)
t = np.arange(0, 70, .5); A[1].plot(t, np.maximum(orang - layan * t, 0) / 1000, color="#3A3A3A", lw=2.4); A[1].axvline(menit, color="#F59E0B", ls="--"); A[1].text(menit + 1, 88, "tiket habis", color="#B45309"); A[1].set_xlabel("menit sejak dibuka"); A[1].set_ylabel("ribu orang masih antre"); A[1].set_title("hari war", fontsize=10); plt.tight_layout(); plt.savefig("grafik_84.png", dpi=110)
