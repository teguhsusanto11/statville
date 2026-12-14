# StatVille 20 · Detektor teks AI: burstiness, keragaman kata, dan regresi logistik
import re, numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix
rng = np.random.default_rng(20)

# --- Langkah 1: Ukur dua ciri dari teks asli ---
def ciri(teks):
    kal = [k.split() for k in re.split(r"[.!?]+", teks) if k.strip()]
    pj = np.array([len(k) for k in kal]); kata = teks.lower().split()
    return {"burstiness": float(pj.std() / pj.mean()),             # variasi panjang kalimat
            "keragaman": len(set(kata)) / len(kata)}        # kata unik / total kata
manusia = ("Aku telat. Lagi. Bus pagi ini mogok di tengah jalan dan sopirnya malah turun beli kopi, "
           "padahal kami semua sudah gelisah melihat jam. Kesal sekali. Tapi ya sudahlah.")
mesin = ("Keterlambatan transportasi umum merupakan masalah yang sering terjadi. Hal ini dapat "
         "disebabkan oleh berbagai faktor teknis. Masalah ini dapat memengaruhi produktivitas "
         "masyarakat. Oleh karena itu diperlukan solusi yang tepat.")
print("Teks manusia:", {k: round(v, 2) for k, v in ciri(manusia).items()})
print("Teks mesin  :", {k: round(v, 2) for k, v in ciri(mesin).items()})

# --- Langkah 2: Data latih simulasi: 1.000 esai manusia, 1.000 esai AI ---
n = 1000
data = pd.DataFrame({
    "burstiness": np.r_[rng.normal(.65, .18, n), rng.normal(.35, .12, n)],
    "keragaman":  np.r_[rng.normal(.72, .07, n), rng.normal(.62, .06, n)],
    "AI": np.r_[np.zeros(n), np.ones(n)]})

# --- Langkah 3: Latih regresi logistik dan uji pada data baru ---
Xl, Xu, yl, yu = train_test_split(data[["burstiness", "keragaman"]], data.AI, test_size=.3, random_state=0)
model = LogisticRegression().fit(Xl, yl)
tebak = model.predict(Xu)
tn, fp, fn, tp = confusion_matrix(yu, tebak).ravel()
print(f"\nAkurasi: {(tebak == yu).mean():.1%}")
print(f"Esai manusia yang dituduh AI: {fp} dari {tn + fp} ({fp / (tn + fp):.1%})")
print(f"Esai AI yang lolos          : {fn} dari {fn + tp} ({fn / (fn + tp):.1%})")

# --- Langkah 4: Peluang "dibuat AI" untuk dua contoh tadi ---
for nama, t in [("manusia", manusia), ("mesin", mesin)]:
    p = model.predict_proba(pd.DataFrame([ciri(t)]))[0, 1]
    print(f"P(AI) teks {nama}: {p:.0%}")

plt.figure(figsize=(5, 4))
for lab, c in [(0, "tab:blue"), (1, "tab:red")]:
    d = data[data.AI == lab]; plt.scatter(d.burstiness, d.keragaman, s=4, c=c, alpha=.4,
                                          label="manusia" if lab == 0 else "AI")
plt.xlabel("burstiness"); plt.ylabel("keragaman kata"); plt.legend(); plt.tight_layout()
plt.savefig("grafik_20.png", dpi=110)
