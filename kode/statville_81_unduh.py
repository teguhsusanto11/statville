# StatVille 81 · Rata-rata harmonik dan sisa waktu download (koneksinya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(81)

# %% 1 Separuh berkas cepat, separuh lambat: berapa kecepatan rata-ratanya?
def harmonik(v): return len(v) / sum(1 / x for x in v)
separuh, cepat, lambat = 300, 10, 2              # 300 MB per bagian; 10 dan 2 MB per detik
lama = separuh / cepat + separuh / lambat
print(f"Waktu: {separuh / cepat:.0f} + {separuh / lambat:.0f} = {lama:.0f} detik untuk 600 MB")
print(f"Kecepatan sebenarnya : {600 / lama:.2f} MB/detik")
print(f"Rata-rata biasa      : {(cepat + lambat) / 2:.2f} | rata-rata harmonik: {harmonik([cepat, lambat]):.2f}")

# %% 2 Buat koneksi rumah yang naik turun, lalu unduh 1.200 MB
def koneksi(rng, n=2000):                        # kecepatan tiap detik; kadang tersendat karena dipakai orang serumah
    v = np.empty(n); x = 0; sendat = 0
    for t in range(n):
        x = .9 * x + .18 * rng.normal(); sendat = sendat - 1 if sendat else rng.integers(8, 25) * (rng.random() < .015)
        v[t] = 8 * np.exp(x) * (.12 if sendat else 1)
    return v
ukuran = 1200; v = koneksi(rng); habis = np.cumsum(v); T = int(np.argmax(habis >= ukuran)) + 1
print(f"\nSelesai dalam {T} detik | kecepatan terendah {v[:T].min():.1f}, tertinggi {v[:T].max():.1f} MB/detik")

# %% 3 Tiga cara menebak sisa waktu, dihitung ulang setiap detik
def potongan(v, besar=10):                       # kecepatan setiap potongan 10 MB, dan detik selesainya
    c = np.concatenate([[0], np.cumsum(v)]); s = np.interp(np.arange(0, c[-1], besar), c, np.arange(len(c))); return besar / np.diff(s), s[1:]
def tebak(v, T):
    c = np.cumsum(v)[:T]; sisa = ukuran - c; p, s = potongan(v); h = []
    for t in range(1, T + 1): k = p[:max(1, np.searchsorted(s, t, side="right"))][-20:]; h.append(harmonik(k))
    return {"kecepatan detik ini": sisa / v[:T], "rata-rata harmonik 20 potongan": sisa / np.array(h), "rata-rata sejak awal": sisa / (c / np.arange(1, T + 1))}
E = tebak(v, T); benar = T - np.arange(1, T + 1)
print("\nCara menebak                   | tebakan di detik 40, 60, 80, 100 | lompatan antardetik")
print(f"{'yang sebenarnya':30s} | " + " ".join(f"{benar[t - 1]:7.0f}" for t in (40, 60, 80, 100)))
for n, e in E.items(): print(f"{n:30s} | " + " ".join(f"{e[t - 1]:7.0f}" for t in (40, 60, 80, 100)) + f"  | {np.abs(np.diff(e[10:-10])).mean():.1f} detik")

# %% 4 Ulangi 300 kali, di koneksi yang stabil dan yang tiba-tiba melambat
def sisa_meleset(w, cara):                       # tebakan dikurangi kenyataan (detik), dari detik ke-20 sampai 80% perjalanan
    c = np.cumsum(w); H = int(np.argmax(c >= ukuran)) + 1; p, s = potongan(w); hasil = []
    for a in range(20, int(H * .8)):
        k = p[:max(1, np.searchsorted(s, a, side="right"))]; k = k[-20:] if "20" in cara else k
        hasil.append((ukuran - c[a - 1]) / (np.mean(k) if "biasa" in cara else harmonik(k)) - (H - a))
    return np.mean(hasil), np.mean(np.abs(hasil))
def lambatkan(w): w = w.copy(); w[int(np.argmax(np.cumsum(w) >= 400)):] *= .4; return w      # setelah 400 MB, orang serumah menonton film
W = [koneksi(rng) for _ in range(300)]; print("\nTebakan dikurangi kenyataan     | koneksi stabil | melambat di tengah")
for n in ["biasa, 20 potongan", "harmonik, 20 potongan", "harmonik, semua potongan"]:
    A, L = np.mean([sisa_meleset(w, n) for w in W], 0), np.mean([sisa_meleset(lambatkan(w), n) for w in W], 0); print(f"{n:31s} | {A[0]:+4.0f} (±{A[1]:.0f}) detik | {L[0]:+4.0f} (±{L[1]:.0f}) detik")

plt.figure(figsize=(6.8, 3.8)); t = np.arange(1, T + 1)
for (n, e), c in zip(E.items(), ["#C3CEDB", "#2563EB", "#F59E0B"]): plt.plot(t, np.minimum(e, 600), color=c, lw=2, label=n)
plt.plot(t, benar, "--", color="#3A3A3A", label="yang sebenarnya"); plt.ylim(0, 600); plt.xlabel("detik sejak mulai"); plt.ylabel("tebakan sisa waktu (detik)"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_81.png", dpi=110)
