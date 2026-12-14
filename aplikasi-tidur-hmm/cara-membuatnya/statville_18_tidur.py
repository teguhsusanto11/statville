# StatVille 18 · Aplikasi tidur menebak fase tidur: Hidden Markov Model + Viterbi
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(8)
fase = ["Bangun", "Ringan", "Nyenyak"]
gerak = ["diam", "sedikit", "banyak"]

# --- Langkah 1: Model: peluang pindah fase tiap 5 menit dan peluang gerakan di tiap fase ---
A = np.array([[.80, .20, .00],     # dari Bangun
              [.05, .85, .10],     # dari Ringan
              [.00, .15, .85]])    # dari Nyenyak
B = np.array([[.05, .20, .75],     # Bangun: banyak bergerak
              [.25, .65, .10],     # Ringan: gerak kecil
              [.90, .09, .01]])    # Nyenyak: hampir diam
awal = np.array([.9, .1, 0])

# --- Langkah 2: Simulasikan satu malam: 8 jam = 96 potongan 5 menit (fase asli tersembunyi) ---
asli, obs = [], []
s = rng.choice(3, p=awal)
for _ in range(96):
    asli.append(s); obs.append(rng.choice(3, p=B[s])); s = rng.choice(3, p=A[s])
asli, obs = np.array(asli), np.array(obs)
print("10 gerakan pertama dari sensor HP:", [gerak[o] for o in obs[:10]])

# --- Langkah 3: Viterbi: cari urutan fase yang paling mungkin dari gerakan saja ---
logA, logB = np.log(A + 1e-12), np.log(B + 1e-12)
V = np.log(awal + 1e-12) + logB[:, obs[0]]; jejak = []
for o in obs[1:]:
    skor = V[:, None] + logA
    jejak.append(skor.argmax(0)); V = skor.max(0) + logB[:, o]
tebak = [V.argmax()]
for j in reversed(jejak): tebak.append(j[tebak[-1]])
tebak = np.array(tebak[::-1])
print(f"Ketepatan tebakan fase: {(tebak == asli).mean():.0%}")
print(pd.crosstab(pd.Series([fase[i] for i in asli], name="asli"),
                  pd.Series([fase[i] for i in tebak], name="tebakan")).to_string())

# --- Langkah 4: Alarm pintar: bangunkan di fase Ringan pertama dalam jendela 30 menit terakhir ---
jendela = range(90, 96)
pilih = next((i for i in jendela if tebak[i] != 2), 95)   # bukan fase Nyenyak
menit = 22 * 60 + 30 + pilih * 5
print(f"\nAlarm berbunyi pukul {menit // 60 % 24:02d}:{menit % 60:02d} "
      f"(fase tebakan: {fase[tebak[pilih]]}, fase asli: {fase[asli[pilih]]})")
print("Total waktu nyenyak (tebakan):", (tebak == 2).sum() * 5, "menit; asli:", (asli == 2).sum() * 5, "menit")

plt.figure(figsize=(8, 2.8))
jamx = 22.5 + np.arange(96) * 5 / 60
plt.step(jamx, -asli, label="fase asli"); plt.step(jamx, -tebak, "--", label="tebakan Viterbi")
plt.yticks([0, -1, -2], fase); plt.xlabel("jam (22.30 sampai 06.30)"); plt.legend()
plt.tight_layout(); plt.savefig("grafik_18.png", dpi=110)
