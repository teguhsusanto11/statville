# StatVille 99 · Regresi berganda: mencari pemain murah yang jago (pemainnya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(99); n = 400; fitur = ["gol", "umpan kunci", "rebut bola"]

# %% 1 Buat 400 pemain dan pasar yang salah menilai
serang = rng.normal(0, 1, n); G = np.column_stack([rng.normal(0, 1, n) * .7 + .7 * serang, rng.normal(0, 1, n) * .7 + .7 * serang, rng.normal(0, 1, n)])   # dalam simpangan baku
poin = 10 + G @ [1.0, 1.2, 1.1] + rng.normal(0, 1.5, n)                      # sumbangan poin per musim
harga = np.maximum(2, 20 + G @ [7.0, 2.0, 0.8] + rng.normal(0, 3, n))                     # harga dalam miliar rupiah: pasar terpikat gol
print("Korelasi dengan harga:", ", ".join(f"{f} {np.corrcoef(G[:, i], harga)[0, 1]:.2f}" for i, f in enumerate(fitur)))

# %% 2 Regresi satu per satu menyesatkan, regresi berganda memisahkan
def regresi(X, y): X = np.column_stack([np.ones(len(X)), X]); return np.linalg.solve(X.T @ X, X.T @ y)
b = regresi(G, poin); print("\nSumbangan poin untuk tiap kenaikan 1 simpangan baku\nfitur       | sendiri-sendiri | bersama | yang ditanam")
for i, f in enumerate(fitur): print(f"{f:11s} | {regresi(G[:, [i]], poin)[1]:15.2f} | {b[i + 1]:7.2f} | {[1.0, 1.2, 1.1][i]}")

# %% 3 Apa yang dibayar pasar, dan apa yang memberi poin?
h = regresi(G, harga); print("\nfitur       | dibayar pasar (miliar) | memberi poin | harga per poin")
for i, f in enumerate(fitur): print(f"{f:11s} | {h[i + 1]:22.1f} | {b[i + 1]:12.2f} | {h[i + 1] / b[i + 1]:.1f} miliar")

# %% 4 Belanja 11 pemain dengan uang 200 miliar, lalu mainkan 500 musim berikutnya
def belanja(nilai, uang=200):                    # cari 11 pemain dengan nilai tertinggi; harga makin dihukum sampai uangnya cukup
    for hukuman in np.linspace(0, 5, 2001):
        tim = np.argsort(-(nilai - hukuman * harga))[:11]
        if harga[tim].sum() <= uang: return tim
def musim_depan(tim):                            # kemampuan musim depan mirip, tetapi tidak sama
    G2 = .8 * G[tim] + .6 * rng.normal(0, 1, (500, 11, 3)); return (10 + G2 @ [1.0, 1.2, 1.1]).sum(1).mean()
duga = b[0] + G @ b[1:]; tim = {"mengejar gol": belanja(G[:, 0]), "mengejar dugaan poin": belanja(duga)}
print("\nCara memilih 11 pemain | belanja (miliar) | gol, umpan kunci, rebut bola rata-rata | poin musim depan")
for nama, t in tim.items(): print(f"{nama:22s} | {harga[t].sum():16.0f} | {', '.join(f'{x:+.1f}' for x in G[t].mean(0)):38s} | {musim_depan(t):.0f}")
acak = [rng.choice(n, 11, replace=False) for _ in range(300)]; print(f"{'11 pemain acak':22s} | {np.mean([harga[t].sum() for t in acak]):16.0f} | {'+0.0, +0.0, +0.0':38s} | {np.mean([musim_depan(t) for t in acak]):.0f}")

t = tim["mengejar dugaan poin"]; plt.figure(figsize=(6.8, 3.9)); plt.scatter(harga, duga, s=12, color="#C3CEDB", label="semua pemain"); plt.scatter(harga[t], duga[t], s=46, color="#2563EB", label="yang dibeli"); a = regresi(harga[:, None], duga); q = np.array([harga.min(), harga.max()])
plt.plot(q, a[0] + a[1] * q, "--", color="#F59E0B", label="yang wajar untuk harganya"); plt.xlabel("harga (miliar rupiah)"); plt.ylabel("dugaan sumbangan poin"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_99.png", dpi=110)
