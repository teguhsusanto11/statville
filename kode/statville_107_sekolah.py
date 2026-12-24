# StatVille 107 · Dari regresi linear ke model multilevel: nilai murid dan sekolahnya (muridnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(107)

# %% 1 Kumpulkan nilai dari 30 sekolah
J = 30; banyak = np.array([3, 4, 4, 5, 6, 8, 15, 30, 40, 60] * 3); efek = rng.normal(0, 5, J)      # tiap sekolah punya pengaruh sendiri
def murid(n): s = np.repeat(np.arange(J), n); jam = rng.uniform(0, 10, len(s)); return s, jam, 55 + 2 * jam + efek[s] + rng.normal(0, 10, len(s))
sek, jam, nilai = murid(banyak); print(f"{len(sek)} murid di {J} sekolah, {banyak.min()} sampai {banyak.max()} murid per sekolah")

# %% 2 Metode dasar: satu regresi linear untuk semua
X = np.column_stack([np.ones(len(jam)), jam]); b = np.linalg.lstsq(X, nilai, rcond=None)[0]; sisa = nilai - X @ b
print(f"\nnilai = {b[0]:.1f} + {b[1]:.2f} x jam belajar")

# %% 3 Masalahnya: sisa murid satu sekolah bergerak bersama
rs = np.array([sisa[sek == j].mean() for j in range(J)]); urut = np.argsort(-rs)
print("\nsekolah dengan rata-rata sisa tertinggi dan terendah")
for j in (*urut[:3], *urut[-3:]): print(f"sekolah {j + 1:2d} | {banyak[j]:2d} murid | {rs[j]:+5.1f}")

# %% 4 Metode pengembangan: pisahkan ragam murid dan ragam sekolah
N = len(sisa); dalam = ((sisa - rs[sek]) ** 2).sum() / (N - J); antar = (banyak * rs ** 2).sum() / (J - 1); n0 = (N - (banyak ** 2).sum() / N) / (J - 1); tau2 = max(0, (antar - dalam) / n0)
print(f"\nragam antar murid  {dalam:5.1f}\nragam antar sekolah {tau2:4.1f}\nbagian sekolah = {tau2:.1f} / ({tau2:.1f} + {dalam:.1f}) = {tau2 / (tau2 + dalam):.0%}")

# %% 5 Tarik tiap sekolah ke rata-rata sesuai banyak muridnya
bobot = lambda n, s2=100, t2=25: n / (n + s2 / t2)
print("\ncontoh hitungan tangan: rata-rata semua sekolah 70")
for nama, n, r in (("A", 4, 85), ("B", 36, 80)): w = bobot(n); print(f"sekolah {nama}: {n:2d} murid, rata-rata {r} | bobot {w:.2f} | taksiran {70 + w * (r - 70):.1f}")
ws = bobot(banyak, dalam, tau2); taksir = ws * rs
print("\nsekolah | murid | mentah | ditarik | sebenarnya")
for j in (*urut[:3], *urut[-3:]): print(f"{j + 1:7d} | {banyak[j]:5d} | {rs[j]:+6.1f} | {taksir[j]:+7.1f} | {efek[j]:+6.1f}")

# %% 6 Uji pada murid baru
s2, j2, y2 = murid(np.full(J, 300)); dasar = b[0] + b[1] * j2; kecil = banyak[s2] <= 8
print("\ncara menebak            | meleset, semua | meleset, sekolah kecil")
for n, p in (("abaikan sekolah", dasar), ("rata-rata sekolah mentah", dasar + rs[s2]), ("multilevel", dasar + taksir[s2])): e = lambda m: np.sqrt(((y2 - p)[m] ** 2).mean()); print(f"{n:24s} | {e(slice(None)):13.2f} | {e(kecil):.2f}")
E = rng.normal(0, 5, (2000, J)); M = E + rng.normal(0, 1, (2000, J)) * 10 / np.sqrt(banyak); T = bobot(banyak) * M; k = banyak <= 8      # 2.000 kali dengan sekolah lain
for n, p in (("mentah", M), ("multilevel", T)): print(f"2.000 kali, meleset menaksir pengaruh sekolah | {n:10s} | kecil {np.sqrt(((p - E)[:, k] ** 2).mean()):.1f} | besar {np.sqrt(((p - E)[:, ~k] ** 2).mean()):.1f}")

plt.figure(figsize=(6.8, 3.8)); plt.axhline(0, color="#9CA3AF", lw=1)
for j in range(J): plt.plot([banyak[j]] * 2, [rs[j], taksir[j]], color="#C3CEDB")
plt.plot(banyak, rs, "o", color="#F59E0B", label="rata-rata mentah"); plt.plot(banyak, taksir, "o", color="#2563EB", label="multilevel"); plt.xlabel("banyak murid di sekolah"); plt.ylabel("pengaruh sekolah (nilai)"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_107.png", dpi=110)
