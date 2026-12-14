# StatVille 16 · Kenapa titik GPS loncat-loncat: filter Kalman
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(16)

# --- Langkah 1: Jalur asli: berjalan 1,4 m/detik, berbelok di tengah (200 detik) ---
t = np.arange(200)
vx = np.where(t < 100, 1.4, 0.3); vy = np.where(t < 100, 0.2, 1.3)
asli = np.c_[np.cumsum(vx), np.cumsum(vy)]

# --- Langkah 2: Pengukuran GPS: error +-6 m, kadang meloncat 30 m (pantulan gedung) ---
ukur = asli + rng.normal(0, 6, asli.shape)
loncat = rng.random(200) < .05
ukur[loncat] += rng.normal(0, 30, (loncat.sum(), 2))
print("Jumlah titik yang meloncat:", loncat.sum())

# --- Langkah 3: Filter Kalman: keadaan = [x, y, vx, vy], model kecepatan konstan ---
F = np.eye(4); F[0, 2] = F[1, 3] = 1          # posisi baru = posisi + kecepatan
H = np.eye(2, 4)                              # GPS hanya mengukur posisi
Q = np.diag([.1, .1, .3, .3])                 # ketidakpastian gerak
R = np.eye(2) * 6 ** 2                        # ketidakpastian GPS
x = np.r_[ukur[0], 0, 0]; P = np.eye(4) * 100
hasil = []
for z in ukur:
    x = F @ x; P = F @ P @ F.T + Q                       # 1) tebak
    S = H @ P @ H.T + R; K = P @ H.T @ np.linalg.inv(S)  # 2) Kalman gain
    sisa = z - H @ x
    if sisa @ np.linalg.inv(S) @ sisa > 13.8:            # 3) tolak loncatan (uji chi-kuadrat 99,9%)
        hasil.append(x[:2]); continue
    x = x + K @ sisa; P = (np.eye(4) - K @ H) @ P        # 4) perbarui
    hasil.append(x[:2])
hasil = np.array(hasil)

# --- Langkah 4: Bandingkan error rata-rata ---
rmse = lambda a: np.sqrt(((a - asli) ** 2).sum(1).mean())
print(f"Error GPS mentah   : {rmse(ukur):5.1f} m")
print(f"Error setelah Kalman: {rmse(hasil):5.1f} m")
print(f"Error terbesar mentah {np.sqrt(((ukur-asli)**2).sum(1)).max():.0f} m vs Kalman {np.sqrt(((hasil-asli)**2).sum(1)).max():.0f} m")
print("Kalman gain posisi akhir:", K[0, 0].round(2), "-> porsi kepercayaan pada GPS baru")

plt.figure(figsize=(5, 5))
plt.plot(*ukur.T, ".", c="gray", ms=4, label="GPS mentah")
plt.plot(*asli.T, "k-", label="jalur asli"); plt.plot(*hasil.T, "b-", label="Kalman")
plt.axis("equal"); plt.legend(); plt.xlabel("meter"); plt.tight_layout(); plt.savefig("grafik_16.png", dpi=110)
