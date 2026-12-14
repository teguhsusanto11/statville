# StatVille 11 · Uji A/B: apakah tombol baru lebih disukai?
import numpy as np
from scipy.stats import norm
rng = np.random.default_rng(42)

# --- Langkah 1: Bagi pengguna secara acak ---
n = 20_000
grup = rng.choice(["A", "B"], n)          # A = lama, B = baru
p_asli = {"A": 0.100, "B": 0.108}         # tidak diketahui platform
klik = rng.random(n) < np.where(grup == "A", p_asli["A"], p_asli["B"])

# --- Langkah 2: Hitung angka tiap kelompok ---
nA, nB = (grup == "A").sum(), (grup == "B").sum()
pA, pB = klik[grup == "A"].mean(), klik[grup == "B"].mean()
print(f"A: {pA:.2%} dari {nA}  |  B: {pB:.2%} dari {nB}")

# --- Langkah 3: Uji z dua proporsi ---
p_gab = klik.mean()                       # anggap A = B (H0)
se = np.sqrt(p_gab * (1 - p_gab) * (1/nA + 1/nB))
z = (pB - pA) / se
p_value = 2 * (1 - norm.cdf(abs(z)))
print(f"z = {z:.2f}, p-value = {p_value:.4f}")

# --- Langkah 4: Ambil keputusan ---
print("Rilis B" if p_value < 0.05 else "Belum terbukti, jangan rilis dulu")
