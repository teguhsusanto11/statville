# StatVille 02 · Penyaring spam dengan Naive Bayes
import numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

# --- Langkah 1: Siapkan email berlabel ---
email = [
    ("selamat anda menang hadiah undian klik link ini", "spam"),
    ("hadiah gratis transfer biaya admin sekarang", "spam"),
    ("klik link untuk klaim hadiah pulsa gratis", "spam"),
    ("promo menang jutaan rupiah segera transfer", "spam"),
    ("rapat tim dipindah ke jam dua siang", "bukan"),
    ("tolong kirim laporan keuangan bulan ini", "bukan"),
    ("jadwal kuliah statistika minggu depan", "bukan"),
    ("terima kasih sudah datang ke rapat kemarin", "bukan"),
]
teks = [t for t, _ in email]
label = [l for _, l in email]

# --- Langkah 2: Ubah teks jadi hitungan kata ---
vec = CountVectorizer()
X = vec.fit_transform(teks)
print("Jumlah kata unik:", len(vec.vocabulary_))

# --- Langkah 3: Latih Naive Bayes ---
model = MultinomialNB(alpha=1.0)   # alpha = Laplace smoothing
model.fit(X, label)
prior = np.exp(model.class_log_prior_)
print("Peluang awal (prior):", dict(zip(model.classes_.tolist(), prior.round(2).tolist())))
kata = vec.get_feature_names_out()
log_rasio = model.feature_log_prob_[1] - model.feature_log_prob_[0]  # spam vs bukan
print("Kata paling 'spam':", list(kata[np.argsort(log_rasio)[-4:][::-1]]))

# --- Langkah 4: Uji email baru ---
baru = ["anda menang hadiah klik link sekarang",
        "laporan rapat minggu depan"]
p = model.predict_proba(vec.transform(baru))
for t, pr in zip(baru, p):
    ps = pr[list(model.classes_).index("spam")]
    print(f"{t!r}: P(spam) = {ps:.2f} ->", "SPAM" if ps > 0.5 else "inbox")
