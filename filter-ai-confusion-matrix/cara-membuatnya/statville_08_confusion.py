# StatVille 08 · Mengukur filter AI: confusion matrix, precision, recall
import numpy as np
from sklearn.metrics import confusion_matrix, precision_score, recall_score
rng = np.random.default_rng(5)

# --- Langkah 1: Siapkan skor model dan label asli ---
# 1 = melanggar, 0 = aman. Skor = keyakinan model bahwa postingan melanggar.
n_aman, n_langgar = 900, 100
label = np.r_[np.zeros(n_aman), np.ones(n_langgar)].astype(int)
skor = np.r_[rng.beta(2, 6, n_aman), rng.beta(6, 2, n_langgar)]

# --- Langkah 2: Pilih ambang, ubah skor jadi keputusan ---
AMBANG = 0.5
hapus = (skor >= AMBANG).astype(int)

# --- Langkah 3: Hitung confusion matrix ---
tn, fp, fn, tp = confusion_matrix(label, hapus).ravel()
print(f"TP={tp}  FP={fp}  FN={fn}  TN={tn}")

# --- Langkah 4: Precision, recall, dan tarik-ulurnya ---
for a in [0.3, 0.5, 0.7]:
    h = (skor >= a).astype(int)
    print(f"ambang {a}: precision {precision_score(label, h):.2f}, "
          f"recall {recall_score(label, h):.2f}")
