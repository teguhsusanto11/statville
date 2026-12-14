# StatVille 10 · Menebak waktu tiba dengan regresi linear
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
rng = np.random.default_rng(1)

# --- Langkah 1: Siapkan data perjalanan sebelumnya ---
n = 500
jarak = rng.uniform(1, 25, n)                 # km
sibuk = rng.integers(0, 2, n)                 # 1 = jam sibuk
hujan = rng.integers(0, 2, n)                 # 1 = hujan
waktu = 3 + 2.1 * jarak + 9 * sibuk + 5 * hujan + rng.normal(0, 3, n)
df = pd.DataFrame(dict(jarak=jarak, sibuk=sibuk, hujan=hujan, waktu=waktu))

# --- Langkah 2: Pisahkan data latih dan data uji ---
X, y = df[["jarak", "sibuk", "hujan"]], df["waktu"]
X_latih, X_uji, y_latih, y_uji = train_test_split(X, y, test_size=0.2, random_state=0)

# --- Langkah 3: Cari garis terbaik (kuadrat terkecil) ---
model = LinearRegression().fit(X_latih, y_latih)
print("intersep:", round(model.intercept_, 1))
print("koefisien:", dict(zip(X.columns, model.coef_.round(1).tolist())))

# --- Langkah 4: Ukur ketepatan dan tebak perjalananmu ---
mae = mean_absolute_error(y_uji, model.predict(X_uji))
print(f"Rata-rata meleset (MAE): {mae:.1f} menit")
perjalanan = pd.DataFrame([[8.5, 1, 0]], columns=X.columns)
t = model.predict(perjalanan)[0]
print(f"8,5 km, jam sibuk, tidak hujan: {t:.0f} menit (±{1.96*np.std(y_uji - model.predict(X_uji)):.0f})")
