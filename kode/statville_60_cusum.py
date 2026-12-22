# StatVille 60 · Menemukan titik perubahan pola harian dengan CUSUM (bukan alat diagnosis)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(60)

# %% 1 Buat 120 hari catatan lama tidur; mulai hari ke-70 polanya bergeser
def catatan(turun=1.0, hari=120, ubah=70): return rng.normal(7, .8, hari) - turun * (np.arange(1, hari + 1) >= ubah)
tidur = catatan()
print("Hari 60-79:", " ".join(f"{x:.1f}" for x in tidur[59:79]))
print(f"Rata-rata sebelum hari 70: {tidur[:69].mean():.2f} jam | sesudahnya: {tidur[69:].mean():.2f} jam")

# %% 2 Kenali kebiasaan orang ini sendiri dari 30 hari pertama
rata, simpangan = tidur[:30].mean(), tidur[:30].std(ddof=1)
print(f"\nKebiasaan: {rata:.2f} jam, naik turun {simpangan:.2f} jam")
z = (rata - tidur) / simpangan                    # berapa simpangan di BAWAH kebiasaan
print(f"Hari dengan tidur 2 simpangan lebih pendek: {[int(i) + 1 for i in np.where(z > 2)[0]]}")

# %% 3 Jumlahkan kekurangan kecil yang terus berulang
def cusum(z, k=.5, h=5):
    s, S = 0, []
    for x in z: s = max(0, s + x - k); S.append(s)
    lewat = np.where(np.array(S) > h)[0]
    return np.array(S), (int(lewat[0]) + 1 if len(lewat) else None)
S, alarm = cusum(z)
print("\nTabungan hari 68-80:", " ".join(f"{x:.1f}" for x in S[67:80])); print("Melewati batas 5 pada hari ke-", alarm, sep="")

# %% 4 Ulangi pada 2.000 orang: seberapa cepat, seberapa sering salah?
print("\nBatas h | alarm palsu sebelum hari 70 | tertangkap | keterlambatan (hari, nilai tengah)")
for h in [3, 5, 8]:
    A = [cusum((7 - catatan()) / .8, h=h)[1] for _ in range(2000)]
    palsu = np.mean([a is not None and a < 70 for a in A]); kena = [a - 70 for a in A if a and a >= 70]
    print(f"{h:7d} | {palsu:27.0%} | {len(kena) / 2000:10.0%} | {np.median(kena):.0f}")

fig, ax = plt.subplots(2, 1, figsize=(7.5, 4), sharex=True); t = np.arange(1, 121)
ax[0].plot(t, tidur, "o-", ms=3, lw=.7, color="#8DA9C4"); ax[0].axhline(rata, color="#13315C", lw=1); ax[0].set_ylabel("tidur (jam)")
ax[1].plot(t, S, color="#2563EB"); ax[1].axhline(5, color="#F59E0B", ls="--"); ax[1].set_ylabel("CUSUM"); ax[1].set_xlabel("hari")
for a in ax: a.axvline(70, color="#9CA3AF", ls=":")
plt.tight_layout(); plt.savefig("grafik_60.png", dpi=110)
