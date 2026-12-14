# StatVille 17 · Mode malam kamera HP: menumpuk banyak foto berisik
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(17)

# --- Langkah 1: Buat "pemandangan" gelap 120x160: langit, gedung, lampu jendela ---
yy, xx = np.mgrid[:120, :160]
asli = 20 + 15 * yy / 120
for x0, w, h in [(10, 30, 70), (50, 25, 90), (85, 35, 60), (125, 25, 80)]:
    asli[120 - h:, x0:x0 + w] = 35
    asli[120 - h + 5:120:12, x0 + 4:x0 + w - 4:8] = 90     # jendela menyala

# --- Langkah 2: Sensor di tempat gelap: setiap frame berisik (sd 25) ---
def potret():
    return asli + rng.normal(0, 25, asli.shape)
frame = np.array([potret() for _ in range(64)])
frame[10, 40:60, :] = 255                     # 1 frame: lampu motor lewat

# --- Langkah 3: Gabungkan n frame: rata-rata vs median ---
print(" n frame | noise rata-rata | teori 25/akar(n) | noise median")
for n in [1, 4, 16, 64]:
    rata = frame[:n].mean(0); med = np.median(frame[:n], 0)
    print(f"{n:8d} | {np.std(rata - asli):15.1f} | {25 / np.sqrt(n):16.1f} | {np.std(med - asli):12.1f}")

# --- Langkah 4: Ukur kejernihan dengan PSNR (makin tinggi makin jernih) ---
psnr = lambda img: 10 * np.log10(255 ** 2 / np.mean((img - asli) ** 2))
print(f"\nPSNR 1 frame: {psnr(frame[0]):.1f} dB | rata-rata 16: {psnr(frame[:16].mean(0)):.1f} dB"
      f" | median 16: {psnr(np.median(frame[:16], 0)):.1f} dB")
print("Median kebal terhadap lampu motor di frame ke-11, rata-rata tidak.")

fig, ax = plt.subplots(1, 3, figsize=(9, 2.6))
for a, img, j in zip(ax, [frame[0], frame[:16].mean(0), np.median(frame[:16], 0)],
                     ["1 frame", "rata-rata 16", "median 16"]):
    a.imshow(img, cmap="gray", vmin=0, vmax=120); a.set_title(j); a.axis("off")
plt.tight_layout(); plt.savefig("grafik_17.png", dpi=110)
