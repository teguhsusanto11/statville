# StatVille 37 · Bus bergerombol dan paradoks waktu tunggu
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(37)

# %% 1 Berangkatkan 200 bus, satu setiap 10 menit, melewati 20 halte
N, HALTE = 200, 20
def jalan(gangguan, naik=.04):
    tiba = np.arange(N) * 10.0; catat = [tiba.copy()]
    for _ in range(HALTE):
        jarak = np.r_[10, np.diff(tiba)]                               # makin lama jedanya, makin banyak yang menunggu
        tiba = tiba + 3 + naik * jarak + rng.normal(0, gangguan, N)    # jalan 3 menit + waktu naik penumpang
        tiba = np.maximum.accumulate(tiba)                             # bus belakang tidak menyalip
        catat.append(tiba.copy())
    return np.array(catat)
rapi, macet = jalan(0), jalan(.8)
print("Jeda 8 bus pertama di halte terakhir (menit):")
print("  rapi       :", np.diff(rapi[-1])[:8].round(1).tolist())
print("  bergerombol:", np.diff(macet[-1])[:8].round(1).tolist())

# %% 2 Bagaimana jeda melebar dari halte ke halte
print("\nHalte | rata-rata jeda | simpangan baku jeda")
for h in [0, 5, 10, 20]:
    j = np.diff(macet[h]); print(f"{h:5d} | {j.mean():14.1f} | {j.std():.1f}")

# %% 3 Datangkan 10.000 penumpang di waktu acak
def tunggu(tiba, n=10_000):
    t = rng.uniform(tiba[0], tiba[-1], n)
    i = np.searchsorted(tiba, t)
    return tiba[i] - t, tiba[i] - tiba[i - 1]
print("\nKeadaan      | rata-rata jeda bus | jeda yang dialami | rata-rata menunggu")
for nama, b in [("rapi", rapi), ("bergerombol", macet)]:
    w, alami = tunggu(b[-1]); print(f"{nama:12s} | {np.diff(b[-1]).mean():18.1f} | {alami.mean():17.1f} | {w.mean():.1f}")

# %% 4 Cocokkan dengan rumus
j = np.diff(macet[-1])
print(f"\nSetengah jeda rata-rata            : {j.mean() / 2:.1f} menit")
print(f"Rumus: setengah jeda x (1 + CV^2)  : {j.mean() / 2 * (1 + (j.std() / j.mean()) ** 2):.1f} menit")

plt.figure(figsize=(6.5, 3.8))
for b in range(12): plt.plot(macet[:, b], range(HALTE + 1), color="#2563EB", lw=1.5)
plt.xlabel("menit"); plt.ylabel("halte ke-"); plt.title("Perjalanan 12 bus pertama: garis merapat = bergerombol", fontsize=10)
plt.tight_layout(); plt.savefig("grafik_37.png", dpi=110)
