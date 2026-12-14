# StatVille 22 · Jam pintar mengenali aktivitas: sinyal gerak -> fitur -> pohon keputusan
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, export_text, plot_tree
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix
rng = np.random.default_rng(22)
hz = 50                                         # sensor membaca 50 kali per detik

# --- Langkah 1: Simulasikan potongan sinyal akselerometer 4 detik untuk 4 aktivitas ---
profil = {"duduk": (0.0, 0.05, 70), "jalan": (1.8, 0.35, 95),
          "lari": (2.8, 1.10, 150), "sepeda": (1.3, 0.25, 125)}  # (langkah/detik, kuat ayunan, detak)
def potongan(akt):
    f, amp, bpm = profil[akt]
    t = np.arange(4 * hz) / hz
    f_ = f * rng.uniform(.85, 1.15)
    sinyal = 1 + amp * rng.uniform(.7, 1.3) * np.sin(2 * np.pi * f_ * t) + rng.normal(0, .08, t.size)
    return sinyal, bpm + rng.normal(0, 10)

# --- Langkah 2: Ubah sinyal mentah jadi 4 fitur yang bisa dibaca model ---
def fitur(sinyal, bpm):
    spek = np.abs(np.fft.rfft(sinyal - sinyal.mean()))
    frek = np.fft.rfftfreq(sinyal.size, 1 / hz)
    return {"rata2": sinyal.mean(), "variasi": sinyal.std(),
            "frek_dominan": frek[spek.argmax()], "detak": bpm}
baris = []
for akt in profil:
    for _ in range(300):
        baris.append({**fitur(*potongan(akt)), "aktivitas": akt})
data = pd.DataFrame(baris)
print(data.groupby("aktivitas").mean().round(2).to_string())

# --- Langkah 3: Latih pohon keputusan (kedalaman 3 agar mudah dibaca) ---
X, y = data.drop(columns="aktivitas"), data.aktivitas
Xl, Xu, yl, yu = train_test_split(X, y, test_size=.3, random_state=0, stratify=y)
pohon = DecisionTreeClassifier(max_depth=3, random_state=0).fit(Xl, yl)
print("\nAturan yang dipelajari:\n" + export_text(pohon, feature_names=list(X.columns), decimals=2))

# --- Langkah 4: Uji pada data baru ---
print(f"Akurasi data uji: {pohon.score(Xu, yu):.1%}")
print(pd.DataFrame(confusion_matrix(yu, pohon.predict(Xu), labels=list(profil)),
                   index=list(profil), columns=list(profil)).to_string())

plt.figure(figsize=(10, 5))
plot_tree(pohon, feature_names=list(X.columns), class_names=pohon.classes_, filled=True, fontsize=7)
plt.tight_layout(); plt.savefig("grafik_22.png", dpi=110)
