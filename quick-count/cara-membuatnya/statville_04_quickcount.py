# StatVille 04 · Simulasi quick count
import numpy as np
rng = np.random.default_rng(2024)

# --- Langkah 1: Buat populasi TPS (anggap kita "tahu" hasil aslinya) ---
N_TPS = 800_000
pemilih = rng.integers(150, 300, N_TPS)            # pemilih per TPS
dukungan = np.clip(rng.normal(0.52, 0.12, N_TPS), 0, 1)
suara_A = rng.binomial(pemilih, dukungan)
asli = suara_A.sum() / pemilih.sum()
print(f"Hasil asli (hitung semua TPS): {asli:.2%}")

# --- Langkah 2: Ambil sampel acak 2.000 TPS ---
n = 2000
idx = rng.choice(N_TPS, n, replace=False)
p_hat = suara_A[idx].sum() / pemilih[idx].sum()
print(f"Quick count dari {n} TPS: {p_hat:.2%}")

# --- Langkah 3: Hitung margin of error (95%) ---
p_tps = suara_A[idx] / pemilih[idx]
se = p_tps.std(ddof=1) / np.sqrt(n)
moe = 1.96 * se
print(f"Margin of error: ±{moe:.2%}  ->  {p_hat-moe:.2%} s.d. {p_hat+moe:.2%}")

# --- Langkah 4: Ulangi 1.000 kali: seberapa sering rentangnya kena? ---
kena = 0
for _ in range(1000):
    i = rng.choice(N_TPS, n, replace=False)
    ph = suara_A[i].sum() / pemilih[i].sum()
    m = 1.96 * (suara_A[i] / pemilih[i]).std(ddof=1) / np.sqrt(n)
    kena += (ph - m <= asli <= ph + m)
print(f"Rentang memuat hasil asli: {kena/10:.1f}% dari 1.000 percobaan")
