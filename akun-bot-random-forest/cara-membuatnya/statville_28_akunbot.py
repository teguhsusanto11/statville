# StatVille 28 · Mengenali akun bot dan buzzer: satu pohon vs random forest
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
rng = np.random.default_rng(28)

# --- Langkah 1: Simulasikan 4.000 akun: 85% asli, 15% bot (buzzer yang menyamar, jadi ciri saling tumpang tindih) ---
def akun(n, bot):
    return pd.DataFrame({
        "umur_akun_hari": rng.gamma(2, 150 if bot else 400, n),
        "post_per_hari": rng.lognormal(1.4 if bot else 0.6, .8, n),
        "rasio_follower": rng.lognormal(-.6 if bot else 0, .9, n),      # follower / following
        "jam_aktif_malam": rng.beta(3 if bot else 2, 5, n),               # porsi posting 00-05
        "kemiripan_teks": rng.beta(4 if bot else 2, 4 if bot else 6, n),  # mirip dengan akun lain
        "ada_foto_profil": rng.random(n) < (.8 if bot else .95),
        "bot": bot})
data = pd.concat([akun(3400, 0), akun(600, 1)], ignore_index=True)
print(data.groupby("bot").median().round(2).T.rename(columns={0: "asli", 1: "bot"}).to_string())

# --- Langkah 2: Bagi data latih dan uji ---
X, y = data.drop(columns="bot"), data.bot
Xl, Xu, yl, yu = train_test_split(X, y, test_size=.3, random_state=0, stratify=y)

# --- Langkah 3: Bandingkan satu pohon dalam vs 300 pohon yang memilih bersama ---
pohon = DecisionTreeClassifier(random_state=0).fit(Xl, yl)
hutan = RandomForestClassifier(300, random_state=0, n_jobs=-1).fit(Xl, yl)
print(f"\nAkurasi 1 pohon : {pohon.score(Xu, yu):.1%}")
print(f"Akurasi 300 pohon: {hutan.score(Xu, yu):.1%}")
print(classification_report(yu, hutan.predict(Xu), target_names=["asli", "bot"], digits=2))

# --- Langkah 4: Fitur mana yang paling membantu? ---
pent = pd.Series(hutan.feature_importances_, index=X.columns).sort_values(ascending=False)
print("Pentingnya fitur:\n" + (pent * 100).round(1).astype(str).add(" %").to_string())

plt.figure(figsize=(5, 3.5)); pent[::-1].plot.barh(); plt.xlabel("kepentingan")
plt.tight_layout(); plt.savefig("grafik_28.png", dpi=110)
