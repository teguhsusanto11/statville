# StatVille 75 · Air limbah sebagai peringatan dini: korelasi dengan jeda waktu (simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(75)

# %% 1 Buat 150 hari: dua gelombang penularan di sebuah kota
hari = np.arange(150)
def gelombang(t): return 20 + 260 * np.exp(-((t - 48) / 13) ** 2) + 420 * np.exp(-((t - 112) / 15) ** 2)
air = gelombang(hari) * np.exp(rng.normal(0, .16, 150))                  # kadar virus di saluran, bergoyang karena hujan dan pengenceran
rs = rng.poisson(.12 * gelombang(hari - 7))                              # pasien masuk rumah sakit, menyusul 7 hari kemudian
print("Hari          :", " ".join(f"{h:4d}" for h in range(30, 61, 5))); print("Kadar di air  :", " ".join(f"{air[h]:4.0f}" for h in range(30, 61, 5))); print("Pasien masuk  :", " ".join(f"{rs[h]:4d}" for h in range(30, 61, 5)))

# %% 2 Geser, hitung korelasi, ulangi
def korelasi(x, y): a, b = x - x.mean(), y - y.mean(); return (a * b).sum() / np.sqrt((a ** 2).sum() * (b ** 2).sum())
r = np.array([korelasi(air[:150 - k], rs[k:]) for k in range(15)])
print("\nJeda (hari) :", " ".join(f"{k:4d}" for k in range(15))); print("Korelasi    :", " ".join(f"{x:.2f}" for x in r)); jeda = int(r.argmax()); print(f"Korelasi tertinggi di jeda {jeda} hari")

# %% 3 Ramal pasien 7 hari ke depan, belajar dari gelombang pertama
latih = np.arange(jeda, 80); uji = np.arange(80, 150)
b, a = np.polyfit(air[latih - jeda], rs[latih], 1); ramal = a + b * air[uji - jeda]
print(f"\nPasien(t) = {a:.1f} + {b:.3f} x kadar(t - {jeda})")
print(f"Meleset rata-rata, memakai air limbah        : {np.abs(ramal - rs[uji]).mean():.1f} pasien")
print(f"Meleset rata-rata, 'sama seperti hari ini'   : {np.abs(rs[uji - jeda] - rs[uji]).mean():.1f} pasien")

# %% 4 Kapan alarmnya berbunyi? Rata-rata 3 hari melewati dua kali kondisi tenang
def alarm(x, mulai=80):
    tenang = np.median(x[78:88]); h = np.convolve(x, np.ones(3) / 3)[:150]
    return next(t for t in range(mulai, 150) if h[t] > 2 * tenang and h[t - 1] > 2 * tenang)
A, R = alarm(air), alarm(rs); print(f"\nAlarm gelombang kedua: air limbah hari {A}, rumah sakit hari {R}, selisih {R - A} hari")

fig, ax = plt.subplots(1, 2, figsize=(9, 3.5), gridspec_kw=dict(width_ratios=[1.7, 1]))
ax[0].plot(hari, air / air.max() * 100, color="#2563EB", lw=1.6, label="kadar virus di air limbah"); ax[0].plot(hari, rs / rs.max() * 100, color="#F59E0B", lw=1.6, label="pasien masuk rumah sakit"); ax[0].set_xlabel("hari"); ax[0].set_ylabel("% dari nilai tertingginya"); ax[0].legend(fontsize=8, loc="upper left")
ax[1].bar(range(15), r, color=["#2563EB" if k == jeda else "#C9D3DF" for k in range(15)]); ax[1].set_ylim(.5, 1); ax[1].set_xlabel("jeda (hari)"); ax[1].set_ylabel("korelasi"); plt.tight_layout(); plt.savefig("grafik_75.png", dpi=110)
