# StatVille 27 · Pengenal lagu: spektrogram -> sidik jari puncak -> pencocokan
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.signal import spectrogram
from collections import Counter
rng = np.random.default_rng(27); sr = 8000

# --- Langkah 1: Buat 5 "lagu" 20 detik dari deretan nada acak (pengganti file mp3) ---
def buat_lagu(seed):
    r = np.random.default_rng(seed); nada = 220 * 2 ** (r.integers(0, 24, 80) / 12)
    t = np.arange(sr // 4) / sr
    return np.concatenate([np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*2*f*t) for f in nada])
lagu = {f"Lagu {i}": buat_lagu(i) for i in range(1, 6)}

# --- Langkah 2: Sidik jari: puncak terkuat tiap potongan waktu, lalu pasangan (f1, f2, selisih waktu) ---
def sidik_jari(x):
    f, t, S = spectrogram(x, sr, nperseg=512, noverlap=256)
    puncak = [(i, S[:, i].argmax()) for i in range(S.shape[1])]
    return [((f1, f2, t2 - t1), t1) for k, (t1, f1) in enumerate(puncak)
            for t2, f2 in puncak[k + 1:k + 4]]
database = {nama: sidik_jari(x) for nama, x in lagu.items()}
indeks = {}
for nama, hashes in database.items():
    for h, t in hashes: indeks.setdefault(h, []).append((nama, t))
print("Jumlah sidik jari di database:", sum(len(v) for v in database.values()))

# --- Langkah 3: Rekaman 5 detik dari Lagu 3 detik ke-8, dengan bising kafe ---
klip = lagu["Lagu 3"][8 * sr:13 * sr]
klip = klip + rng.normal(0, 1.0, klip.size)
print(f"Rasio sinyal/bising: {10*np.log10(np.var(lagu['Lagu 3'])/1.0):.1f} dB (bising lebih keras dari lagunya)")

# --- Langkah 4: Cocokkan: hitung sidik jari yang cocok DENGAN selisih waktu yang konsisten ---
suara = Counter()
for h, t in sidik_jari(klip):
    for nama, t_db in indeks.get(h, []): suara[(nama, t_db - t)] += 1
skor = Counter()
for (nama, geser), n in suara.items(): skor[nama] = max(skor[nama], n)
for nama, s in skor.most_common(): print(f"{nama}: {s} sidik jari cocok")
(terbaik, geser), _ = suara.most_common(1)[0]
print(f"Hasil: {terbaik}, mulai sekitar detik ke-{geser * 256 / sr:.1f}")

f, t, S = spectrogram(klip, sr, nperseg=512, noverlap=256)
plt.figure(figsize=(6, 3.5)); plt.pcolormesh(t, f, 10 * np.log10(S + 1e-9), shading="auto")
plt.ylim(0, 2000); plt.xlabel("detik"); plt.ylabel("frekuensi (Hz)"); plt.title("Spektrogram klip 5 detik")
plt.tight_layout(); plt.savefig("grafik_27.png", dpi=110)
