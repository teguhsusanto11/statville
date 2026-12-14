# StatVille 07 · Deteksi transaksi mencurigakan dengan z-score
import numpy as np
import pandas as pd
rng = np.random.default_rng(11)
rp = lambda x: "Rp" + f"{x:,.0f}".replace(",", ".")

# --- Langkah 1: Siapkan riwayat transaksimu (60 transaksi) ---
riwayat = pd.Series(rng.lognormal(mean=np.log(150_000), sigma=0.45, size=60))
print("Contoh 5 transaksi:", [rp(x) for x in riwayat.head().round(-3)])

# --- Langkah 2: Hitung pusat dan sebaran ---
rata = riwayat.mean()
sd = riwayat.std(ddof=1)
print(f"Rata-rata {rp(rata)}, simpangan baku {rp(sd)}")

# --- Langkah 3: Hitung z-score transaksi baru ---
baru = pd.DataFrame({
    "keterangan": ["Kopi", "Belanja bulanan", "Elektronik jam 02.00"],
    "nominal": [45_000, 320_000, 9_000_000],
})
baru["z"] = ((baru["nominal"] - rata) / sd).round(1)

# --- Langkah 4: Tandai yang melewati batas ---
BATAS = 3
baru["status"] = np.where(baru["z"].abs() > BATAS, "CURIGA, minta verifikasi", "normal")
print(baru.to_string(index=False))
