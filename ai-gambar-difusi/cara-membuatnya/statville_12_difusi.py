# StatVille 12 · Model difusi mini: dari noise ke "gambar"
# "Gambar" di sini = 2.000 titik yang membentuk lingkaran (versi 2D yang mudah dilihat).
import numpy as np
from sklearn.neural_network import MLPRegressor
rng = np.random.default_rng(0)

# --- Langkah 1: Siapkan data asli ---
sudut = rng.uniform(0, 2 * np.pi, 2000)
x0 = np.c_[np.cos(sudut), np.sin(sudut)]          # titik di lingkaran jari-jari 1

# --- Langkah 2: Rusak dengan noise, sedikit demi sedikit ---
T = 50
beta = np.linspace(1e-3, 0.2, T)                  # jadwal noise
abar = np.cumprod(1 - beta)                       # sisa sinyal di langkah t
def rusak(x0, t, eps):
    return np.sqrt(abar[t])[:, None] * x0 + np.sqrt(1 - abar[t])[:, None] * eps

# --- Langkah 3: Latih model untuk menebak noise-nya ---
X, Y = [], []
for _ in range(25):
    t = rng.integers(0, T, len(x0))
    eps = rng.normal(size=x0.shape)
    X.append(np.c_[rusak(x0, t, eps), t / T])
    Y.append(eps)
model = MLPRegressor(hidden_layer_sizes=(128, 128), max_iter=60,
                     random_state=0).fit(np.vstack(X), np.vstack(Y))

# --- Langkah 4: Mulai dari noise murni, hapus sedikit demi sedikit ---
x = rng.normal(size=(1000, 2))
jari = lambda p: np.linalg.norm(p, axis=1)
cincin = lambda p: np.mean((jari(p) > .8) & (jari(p) < 1.2))
print(f"awal (noise): jari-jari rata-rata {jari(x).mean():.2f}, sd {jari(x).std():.2f}, di cincin {cincin(x):.0%}")
for t in reversed(range(T)):
    eps_tebak = model.predict(np.c_[x, np.full(len(x), t / T)])
    x = (x - beta[t] / np.sqrt(1 - abar[t]) * eps_tebak) / np.sqrt(1 - beta[t])
    if t > 0:
        x += np.sqrt(beta[t]) * rng.normal(size=x.shape)
print(f"akhir (hasil): jari-jari rata-rata {jari(x).mean():.2f}, sd {jari(x).std():.2f}, di cincin {cincin(x):.0%}")
