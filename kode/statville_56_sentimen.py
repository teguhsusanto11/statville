# StatVille 56 · Sentimen warganet: leksikon kata dan bias siapa yang bersuara
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(56)

# %% 1 Buat kamus kata dan cara memberi skor satu cuitan
positif = {"bagus", "setuju", "membantu", "tepat", "adil", "mendukung", "lega"}
negatif = {"mahal", "berat", "kecewa", "menolak", "susah", "marah", "rugi"}
pembalik = {"tidak", "bukan", "belum", "nggak"}
def skor(cuitan):
    kata = cuitan.lower().replace(",", " ").split(); plus = minus = 0
    for i, k in enumerate(kata):
        nilai = (k in positif) - (k in negatif)
        if i and kata[i - 1] in pembalik: nilai = -nilai        # "tidak setuju" menjadi negatif
        plus += nilai > 0; minus += nilai < 0
    return (plus - minus) / max(1, plus + minus)
for c in ["Kebijakan ini tepat dan membantu", "Tidak setuju, harga makin mahal", "Bagus tapi berat", "Wah bagus sekali, dompet langsung kosong"]:
    print(f"{skor(c):+.1f}  {c}")

# %% 2 Buat 300 akun: sebagian kecil sangat rajin mencuit dan lebih sering marah
aktif = np.arange(300) < 30                       # 10% akun hiperaktif
setuju = np.where(aktif, rng.random(300) < .15, rng.random(300) < .55)
jumlah = np.where(aktif, rng.poisson(27, 300), 1 + (rng.random(300) < .1))
kalimat = {True: ["Kebijakan ini tepat dan membantu", "Saya setuju, ini adil", "Lega, akhirnya ada yang bagus", "Tidak susah kok, saya mendukung"],
           False: ["Tidak setuju, harga makin mahal", "Kecewa, makin berat buat warga", "Saya menolak, ini tidak adil", "Marah, kita semua rugi"]}
akun = np.repeat(np.arange(300), jumlah); cuitan = [rng.choice(kalimat[bool(setuju[a])]) for a in akun]
print(f"\n{len(cuitan)} cuitan dari 300 akun; 10% akun teraktif menulis {np.isin(akun, np.where(aktif)[0]).mean():.0%} cuitan")

# %% 3 Bandingkan: rata-rata semua cuitan, lalu rata-rata per akun
s = np.array([skor(c) for c in cuitan])
per_akun = np.array([s[akun == a].mean() for a in range(300)])
print(f"Cuitan bernada positif : {(s > 0).mean():.0%}")
print(f"Akun bernada positif   : {(per_akun > 0).mean():.0%}")
print(f"Akun yang benar setuju : {setuju.mean():.0%}")

# %% 4 Akun di media sosial juga bukan seluruh warga: koreksi menurut usia
usia_warga = np.array([.30, .40, .30]); usia_akun = np.array([.60, .30, .10]); setuju_usia = np.array([.40, .60, .75])
print(f"\nRata-rata pengguna media sosial : {usia_akun @ setuju_usia:.0%} setuju")
print(f"Setelah dibobot menurut usia    : {usia_warga @ setuju_usia:.0%} setuju")

plt.figure(figsize=(6.5, 3)); nilai = [(s > 0).mean() * 100, (per_akun > 0).mean() * 100, setuju.mean() * 100]
b = plt.barh(["dihitung per cuitan", "dihitung per akun", "sebenarnya di 300 akun"][::-1], nilai[::-1], color=["#8DA9C4", "#2563EB", "#F59E0B"]); plt.bar_label(b, fmt="%.0f%%", padding=4)
plt.xlim(0, 70); plt.xlabel("bernada positif (%)"); plt.tight_layout(); plt.savefig("grafik_56.png", dpi=110)
