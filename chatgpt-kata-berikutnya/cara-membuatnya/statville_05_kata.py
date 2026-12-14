# StatVille 05 · Model bahasa mini: tebak kata berikutnya
import numpy as np
from collections import Counter, defaultdict
rng = np.random.default_rng(9)

# --- Langkah 1: Siapkan korpus dan pecah jadi token ---
korpus = """saya suka kopi pagi . saya suka teh manis .
saya minum kopi pagi . dia suka kopi hitam .
saya suka belajar statistika . dia minum teh pagi ."""
token = korpus.split()
print("Jumlah token:", len(token))

# --- Langkah 2: Hitung pasangan kata (bigram) ---
hitung = defaultdict(Counter)
for a, b in zip(token, token[1:]):
    hitung[a][b] += 1
print("Setelah 'suka':", dict(hitung["suka"]))

# --- Langkah 3: Ubah hitungan jadi peluang (dengan suhu) ---
def peluang(kata, suhu=1.0):
    kandidat = list(hitung[kata])
    skor = np.log(np.array([hitung[kata][k] for k in kandidat], float))
    e = np.exp(skor / suhu)
    return kandidat, e / e.sum()          # softmax

for s in [0.3, 1.0, 2.0]:
    k, p = peluang("suka", s)
    print(f"suhu {s}: P(kata | 'suka') =", {a: round(float(b), 2) for a, b in zip(k, p)})

# --- Langkah 4: Susun kalimat, satu kata setiap kali ---
def tulis(awal, n=6, suhu=1.0):
    kalimat = [awal]
    for _ in range(n):
        k, p = peluang(kalimat[-1], suhu)
        kalimat.append(rng.choice(k, p=p))
        if kalimat[-1] == ".": break
    return " ".join(kalimat)

for s in [0.3, 1.0, 2.0]:
    print(f"suhu {s}:", tulis("saya", suhu=s))
