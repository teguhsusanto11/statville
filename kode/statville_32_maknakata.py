# StatVille 32 · "Bisa" itu racun atau mampu? Makna kata dari tetangganya
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from itertools import product
rng = np.random.default_rng(32)

# %% 1 Kumpulkan kalimat pendek sebagai bahan bacaan
pola = [
    (["ular", "kobra", "viper"], ["menyemburkan", "mengeluarkan", "menyuntikkan"], ["racun"], ["mematikan", "berbahaya", "lewat gigitan", "lewat taring"]),
    (["dokter", "perawat"], ["mengobati", "menangani"], ["korban"], ["racun ular", "gigitan ular", "gigitan kobra", "racun mematikan"]),
    (["adik", "kakak", "ibu", "ayah", "dia"], ["mampu", "dapat"], ["berenang", "memasak", "membaca", "menyetir", "berlari", "datang"], ["cepat", "sendiri", "besok", "sekarang"]),
    (["adik", "kakak", "ibu", "ayah", "dia"], ["belajar", "suka"], ["berenang", "memasak", "membaca", "berlari"], ["sendiri", "sekarang", "cepat"]),
]
kalimat = [" ".join(k).split() for p in pola for k in product(*p)]
rng.shuffle(kalimat)
kata = sorted({w for k in kalimat for w in k}); no = {w: i for i, w in enumerate(kata)}
print(len(kalimat), "kalimat,", len(kata), "kata berbeda. Contoh:")
for k in kalimat[:3]: print("  ", " ".join(k))

# %% 2 Hitung siapa bertetangga dengan siapa
C = np.zeros((len(kata), len(kata)))
for k in kalimat:
    for i, a in enumerate(k):
        for j, b in enumerate(k):
            if i != j and abs(i - j) <= 3: C[no[a], no[b]] += 1
harap = C.sum(1, keepdims=True) * C.sum(0) / C.sum()          # jumlah yang wajar kalau hanya kebetulan
ppmi = np.log(np.maximum(C / harap, 1))                       # hanya simpan yang lebih sering dari kebetulan
print("\nTetangga yang paling khas:")
for w in ["racun", "mampu"]:
    print(f"  {w:6s}:", ", ".join(kata[i] for i in np.argsort(-ppmi[no[w]])[:5]))

# %% 3 Ringkas jadi peta: setiap kata punya 8 angka
U, S, _ = np.linalg.svd(ppmi)
V = U[:, :8] * np.sqrt(S[:8]); V /= np.linalg.norm(V, axis=1, keepdims=True)
print("\nKemiripan arah (1 = searah, 0 = tidak berkaitan):")
for a, b in [("racun", "gigitan"), ("mampu", "dapat"), ("racun", "mampu")]:
    print(f"  {a} dan {b:8s}: {V[no[a]] @ V[no[b]]:.2f}")

# %% 4 Tebak arti "bisa" di enam kalimat baru
def arti(kal):
    v = np.mean([V[no[w]] for w in kal.split() if w in no], axis=0); v /= np.linalg.norm(v)
    return v @ V[no["racun"]], v @ V[no["mampu"]]
print("\nKalimat                                | racun | mampu | tebakan")
for kal in ["dokter mengobati korban bisa kobra", "adik bisa berenang sendiri", "dokter bisa mengobati gigitan ular",
            "ibu bisa datang besok", "kobra menyemburkan bisa lewat taring", "ular bisa berenang cepat"]:
    r, m = arti(kal)
    print(f"{kal:38s} | {r:5.2f} | {m:5.2f} | {'racun' if r > m else 'mampu'}")

pilih = ["racun", "kobra", "gigitan", "korban", "mampu", "dapat", "berenang", "besok"]
W = np.array([V[no[w]] for w in pilih]); mirip = W @ W.T
plt.figure(figsize=(6, 4.6)); plt.imshow(mirip, cmap="Blues", vmin=0, vmax=1); plt.colorbar(label="kemiripan arah")
plt.xticks(range(8), pilih, rotation=40, ha="right"); plt.yticks(range(8), pilih)
for i in range(8):
    for j in range(8): plt.text(j, i, f"{abs(mirip[i, j]):.1f}", ha="center", va="center", fontsize=8, color="white" if mirip[i, j] > .6 else "#374151")
plt.tight_layout(); plt.savefig("grafik_32.png", dpi=110)
