# StatVille 83 · Kompresi gambar: DCT dan kuantisasi seperti di JPEG (fotonya gambar buatan)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(83)
k, x = np.mgrid[0:8, 0:8]; C = np.cos(np.pi * (2 * x + 1) * k / 16) / 2; C[0] /= np.sqrt(2)   # tabel gelombang: baris 0 rata, baris 7 paling rapat

# %% 1 Delapan piksel diubah menjadi delapan gelombang
baris = np.array([100, 102, 105, 110, 118, 125, 128, 130.]); g = C @ (baris - 128); langkah = 20
bulat = np.round(g / langkah); balik = C.T @ (bulat * langkah) + 128
print("piksel    ", *[f"{v:5.0f}" for v in baris]); print("gelombang ", *[f"{v:5.1f}" for v in g])
print("dibulatkan", *[f"{v + 0:5.0f}" for v in bulat]); print("kembali   ", *[f"{v:5.0f}" for v in balik])

# %% 2 Buat foto 256 x 256: langit, bukit, bulan, dan tulisan halus
y, x = np.mgrid[0:256, 0:256]; foto = 170 + 50 * y / 256 + 0.
foto[y > 170 + 18 * np.sin(x / 26)] = 90; foto[(x - 190) ** 2 + (y - 60) ** 2 < 28 ** 2] = 245
foto[120:150, 24:140] = 235; huruf = rng.random((5, 29)) < .5; foto[125:145, 24:140][np.kron(huruf, np.ones((4, 4))) > 0] = 30
foto = np.clip(foto + rng.normal(0, 2, foto.shape), 0, 255)

# %% 3 Potong 8 x 8, bulatkan, dan hitung angka yang tersisa
Q50 = np.array([[16,11,10,16,24,40,51,61],[12,12,14,19,26,58,60,55],[14,13,16,24,40,57,69,56],[14,17,22,29,51,87,80,62],[18,22,37,56,68,109,103,77],[24,35,55,64,81,104,113,92],[49,64,78,87,103,121,120,101],[72,92,95,98,112,100,103,99]])
def simpan(f, mutu):                             # tabel pembulatan standar JPEG, diperbesar atau diperkecil menurut mutu
    s = 5000 / mutu if mutu < 50 else 200 - 2 * mutu; Q = np.clip(np.floor((Q50 * s + 50) / 100), 1, 255)
    h, w = f.shape; B = f.reshape(h // 8, 8, w // 8, 8).swapaxes(1, 2) - 128
    G = np.round(C @ B @ C.T / Q); R = C.T @ (G * Q) @ C + 128
    return np.clip(np.round(R), 0, 255).swapaxes(1, 2).reshape(h, w), G
def meleset(a, b, s=np.s_[:]): return np.sqrt(np.mean((a[s] - b[s]) ** 2))
teks = np.s_[120:150, 24:140]; langit = np.s_[8:104, 8:152]; H = {}
print("\nMutu | angka yang bukan nol | meleset di langit | meleset di tulisan")
for m in (90, 50, 20, 5): H[m], G = simpan(foto, m); print(f"{m:4d} | {np.mean(G != 0):20.1%} | {meleset(foto, H[m], langit):17.1f} | {meleset(foto, H[m], teks):.1f}")

# %% 4 Diteruskan sepuluh kali: disimpan ulang saja, atau diperkecil dulu?
def kecilkan(f): return f.reshape(128, 2, 128, 2).mean((1, 3))
def besarkan(f): return np.kron(f, np.ones((2, 2)))
def terus(f, kali, geser):                       # geser = dipotong satu piksel dulu, seperti tangkapan layar
    for _ in range(kali):
        if geser: f = np.roll(f, (1, 1), (0, 1))
        f = simpan(f, 50)[0]
    return np.roll(f, (-kali, -kali), (0, 1)) if geser else f
print("\nPerlakuan                       | meleset di tulisan")
P = {"dikirim 1 kali": terus(foto, 1, False), "diteruskan 10 kali": terus(foto, 10, False), "10 kali tangkapan layar": terus(foto, 10, True), "diperkecil separuh, 1 kali": besarkan(simpan(kecilkan(foto), 50)[0])}
for n, f in P.items(): print(f"{n:31s} | {meleset(foto, f, teks):.1f}")

f, A = plt.subplots(1, 4, figsize=(9, 2.7))
for ax, (n, g) in zip(A, [("asli", foto), ("mutu 50", H[50]), ("mutu 5", H[5]), ("diperkecil lalu mutu 50", P["diperkecil separuh, 1 kali"])]): ax.imshow(g[80:180, 10:150], cmap="gray", vmin=0, vmax=255); ax.set_title(n, fontsize=9); ax.axis("off")
plt.tight_layout(); plt.savefig("grafik_83.png", dpi=110)
