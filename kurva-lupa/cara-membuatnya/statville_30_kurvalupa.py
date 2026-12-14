# StatVille 30 · Kapan kamu akan lupa: kurva lupa + pengulangan berjarak
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.optimize import curve_fit
rng = np.random.default_rng(30)

# --- Langkah 1: Data kuis simulasi: 400 pengguna diuji 1 kata setelah t hari (tanpa mengulang) ---
t = rng.choice([0.04, .5, 1, 2, 3, 5, 7, 10, 14], 400)
S_asli = 2.5                                       # "kekuatan ingatan" (hari)
ingat = rng.random(400) < np.exp(-t / S_asli)
kuis = pd.DataFrame({"hari": t, "ingat": ingat})
print(kuis.groupby("hari").ingat.mean().round(2).to_string())

# --- Langkah 2: Cocokkan kurva lupa R(t) = e^(-t/S) untuk menaksir S ---
R = lambda t, S: np.exp(-t / S)
rata = kuis.groupby("hari").ingat.mean()
(S_taksir,), _ = curve_fit(R, rata.index, rata.values, p0=[1])
print(f"\nKekuatan ingatan ditaksir: S = {S_taksir:.2f} hari (asli {S_asli})")
print(f"Peluang masih ingat setelah 7 hari: {R(7, S_taksir):.0%}")

# --- Langkah 3: Simulasikan 30 hari belajar 100 kata, dua strategi ---
def belajar(strategi, kata=100, hari=30, kali_S=2.2):
    S = np.full(kata, S_taksir); terakhir = np.zeros(kata); ulang = 0
    for h in range(1, hari + 1):
        r = R(h - terakhir, S)
        jadwal = (h % 3 == 0) * np.ones(kata, bool) if strategi == "tiap 3 hari" else r < .8
        ulang += jadwal.sum()
        sukses = jadwal & (rng.random(kata) < r)
        S[sukses] *= kali_S                         # berhasil diingat -> makin awet
        terakhir[jadwal] = h
    return ulang, R(hari + 7 - terakhir, S).mean()   # dites seminggu setelah selesai

# --- Langkah 4: Bandingkan jumlah pengulangan dan hasil akhir ---
for s in ["tiap 3 hari", "saat peluang ingat < 80%"]:
    u, ingat_akhir = belajar(s)
    print(f"{s:25s}: {u:5d} kali mengulang, ingat {ingat_akhir:.0%} seminggu kemudian")

x = np.linspace(0, 14, 200)
plt.figure(figsize=(6, 3.5)); plt.plot(rata.index, rata.values, "o", label="data kuis")
plt.plot(x, R(x, S_taksir), label=f"e^(-t/{S_taksir:.1f})"); plt.xlabel("hari"); plt.ylabel("peluang ingat")
plt.legend(); plt.tight_layout(); plt.savefig("grafik_30.png", dpi=110)
