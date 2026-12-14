# StatVille 25 · Hoaks menyebar seperti virus: model SIR di jaringan pertemanan
import numpy as np, networkx as nx, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.integrate import odeint

# --- Langkah 1: Model SIR: Rentan -> Ikut menyebar -> Berhenti (sudah tahu itu hoaks / bosan) ---
def sir(y, t, beta, gamma):
    S, I, R = y
    return [-beta * S * I, beta * S * I - gamma * I, gamma * I]
t = np.linspace(0, 30, 301)                       # 30 hari
gamma = 1 / 2                                     # rata-rata orang menyebar selama 2 hari

# --- Langkah 2: Tiga skenario: tanpa cek fakta, cek fakta sedang, cek fakta kuat ---
print("Skenario          R0  | puncak hari | % pernah menyebar")
hasil = {}
for nama, R0 in [("tanpa cek fakta", 3.0), ("cek fakta sedang", 1.5), ("cek fakta kuat", 0.8)]:
    S, I, R = odeint(sir, [.999, .001, 0], t, args=(R0 * gamma, gamma)).T
    hasil[nama] = I
    print(f"{nama:17s} {R0:4.1f} | {t[I.argmax()]:11.1f} | {R[-1] + I[-1]:17.1%}")

# --- Langkah 3: Ambang kawanan: berapa persen orang harus "kebal" agar hoaks berhenti? ---
R0 = 3.0
print(f"\nAgar R efektif < 1, minimal {1 - 1 / R0:.0%} orang harus sudah kebal (literasi digital)")

# --- Langkah 4: Versi jaringan: 2.000 akun, tiap akun di beberapa grup (small-world) ---
rng = np.random.default_rng(25)
G = nx.watts_strogatz_graph(2000, 10, .1, seed=25)
def sebar(p_terus, hari=30):
    status = np.zeros(2000, int); status[rng.choice(2000, 3, replace=False)] = 1   # 0 S, 1 I, 2 R
    for _ in range(hari):
        baru = status.copy()
        for v in np.where(status == 1)[0]:
            for u in G[v]:
                if status[u] == 0 and rng.random() < p_terus: baru[u] = 1
            if rng.random() < gamma: baru[v] = 2
        status = baru
    return (status > 0).mean()
for p in [.30, .10, .04]:
    print(f"Peluang diteruskan per teman {p:.0%}: {sebar(p):.0%} akun terpapar")

plt.figure(figsize=(6, 3.5))
for nama, I in hasil.items(): plt.plot(t, I * 100, label=nama)
plt.xlabel("hari"); plt.ylabel("% orang sedang menyebar"); plt.legend(); plt.tight_layout()
plt.savefig("grafik_25.png", dpi=110)
