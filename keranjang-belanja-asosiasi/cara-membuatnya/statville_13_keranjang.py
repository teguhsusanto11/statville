# StatVille 13 · "Sering dibeli bersama": aturan asosiasi di keranjang belanja
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from itertools import combinations
rng = np.random.default_rng(13)

# --- Langkah 1: Simulasikan 3.000 keranjang belanja ---
barang = ["HP", "casing", "anti gores", "charger", "powerbank", "earphone",
          "kaus", "celana", "kaus kaki", "sepatu", "kopi", "gula"]
def satu_keranjang():
    k = set()
    if rng.random() < .25:                       # pembeli HP
        k |= {"HP"}
        if rng.random() < .70: k.add("casing")
        if rng.random() < .60: k.add("anti gores")
        if rng.random() < .30: k.add("powerbank")
    if rng.random() < .20:                       # pembeli pakaian
        k |= {"kaus"}
        if rng.random() < .40: k.add("celana")
        if rng.random() < .25: k.add("kaus kaki")
    if rng.random() < .10: k |= {"sepatu"} | ({"kaus kaki"} if rng.random() < .6 else set())
    if rng.random() < .15: k |= {"kopi"} | ({"gula"} if rng.random() < .5 else set())
    for b in barang:                             # belanja acak lain
        if rng.random() < .04: k.add(b)
    return k or {rng.choice(barang)}
keranjang = [satu_keranjang() for _ in range(3000)]
tabel = pd.DataFrame([[b in k for b in barang] for k in keranjang], columns=barang)
print("Contoh 3 keranjang:", [sorted(k) for k in keranjang[:3]])

# --- Langkah 2: Support: seberapa sering barang muncul ---
support = tabel.mean().sort_values(ascending=False)
print("\nSupport tiap barang (porsi keranjang):\n", support.round(3).head(6).to_string())

# --- Langkah 3: Hitung confidence dan lift untuk setiap pasangan A -> B ---
aturan = []
for a, b in combinations(barang, 2):
    for x, y in [(a, b), (b, a)]:
        s_xy = (tabel[x] & tabel[y]).mean()
        if s_xy < .01: continue
        conf = s_xy / tabel[x].mean()            # P(B | A)
        lift = conf / tabel[y].mean()            # dibanding kebetulan
        aturan.append((f"{x} -> {y}", round(s_xy, 3), round(conf, 2), round(lift, 2)))
aturan = pd.DataFrame(aturan, columns=["aturan", "support", "confidence", "lift"])
print("\n5 aturan dengan lift tertinggi:\n",
      aturan.sort_values("lift", ascending=False).head(5).to_string(index=False))

# --- Langkah 4: Rekomendasi saat pembeli memasukkan HP ke keranjang ---
rek = aturan[aturan.aturan.str.startswith("HP ->")].sort_values("lift", ascending=False)
print("\nAturan untuk pembeli HP:\n", rek.head(4).to_string(index=False))
print("-> tawarkan:", ", ".join(rek[rek.lift > 1.2].aturan.str[6:]))
print("Aturan lift < 1 (jangan ditawarkan bersama):", (aturan.lift < 1).sum(), "aturan")

plt.figure(figsize=(6, 4))
plt.scatter(aturan.confidence, aturan.lift, s=aturan.support * 3000, alpha=.5)
plt.axhline(1, ls="--", c="gray"); plt.xlabel("confidence"); plt.ylabel("lift")
plt.title("Setiap titik = satu aturan A -> B"); plt.tight_layout(); plt.savefig("grafik_13.png", dpi=110)
