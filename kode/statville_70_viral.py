# StatVille 70 · Viral sekali, lalu sepi: regresi ke rata-rata
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
rng = np.random.default_rng(70)

# %% 1 Buat 2.000 kreator: penonton ditentukan kemampuan dan keberuntungan
n = 2000; kemampuan = rng.normal(0, np.sqrt(.3), n)           # 30% variansi dari kemampuan, tetap untuk semua video
def video(): return kemampuan + rng.normal(0, np.sqrt(.7), n)  # 70% dari keberuntungan, diundi ulang setiap video
satu, dua = video(), video()
def penonton(skor): return f"{10 ** (4 + .5 * skor):,.0f}".replace(",", ".")   # skor 0 = 10.000 penonton
print(f"Korelasi video 1 dan video 2: {np.corrcoef(satu, dua)[0, 1]:.2f} (rumus 0.30)")

# %% 2 Ambil 50 kreator yang paling viral di video 1
top = np.argsort(-satu)[:50]
print(f"\n50 teratas di video 1: skor {satu[top].mean():.2f}, khas {penonton(satu[top].mean())} penonton")
print(f"Dari skor itu, kemampuan {kemampuan[top].mean():.2f} dan keberuntungan {(satu - kemampuan)[top].mean():.2f}")

# %% 3 Lihat video kedua mereka, dan bandingkan dengan rumus
print(f"\nVideo 2 mereka: skor {dua[top].mean():.2f}, khas {penonton(dua[top].mean())} penonton")
print(f"Tebakan rumus : skor {.3 * satu[top].mean():.2f}")
print(f"Yang turun: {(dua[top] < satu[top]).sum()} dari 50 | masih di atas rata-rata: {(dua[top] > 0).sum()} dari 50 | tetap di 50 besar: {len(set(top) & set(np.argsort(-dua)[:50]))}")

# %% 4 Balik arahnya: 50 terbawah, lalu coba "nasihat" yang tidak berisi apa-apa
bawah = np.argsort(satu)[:50]
print(f"\n50 terbawah di video 1: skor {satu[bawah].mean():.2f} -> video 2: {dua[bawah].mean():.2f}")
dua_atas = np.argsort(-dua)[:50]; print(f"50 teratas di video 2: skor {dua[dua_atas].mean():.2f}, padahal di video 1 hanya {satu[dua_atas].mean():.2f}")
lima = np.mean([video() for _ in range(20)], 0); t20 = np.argsort(-lima)[:50]
print(f"50 teratas menurut rata-rata 20 video: skor {lima[t20].mean():.2f} -> video berikutnya {video()[t20].mean():.2f}")

plt.figure(figsize=(6, 4)); plt.scatter(satu, dua, s=6, color="#D1D5DB"); plt.scatter(satu[top], dua[top], s=16, color="#2563EB", label="50 teratas di video 1"); g = np.array([-3, 3.5])
plt.plot(g, g, color="#9CA3AF", ls=":", label="kalau performanya tetap"); plt.plot(g, .3 * g, color="#F59E0B", lw=2, label="garis regresi"); plt.xlabel("skor video 1"); plt.ylabel("skor video 2"); plt.legend(fontsize=8); plt.tight_layout(); plt.savefig("grafik_70.png", dpi=110)
