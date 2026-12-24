# StatVille 118 · Dari RNN ke LSTM: mengingat awal cerita (ceritanya simulasi)
import numpy as np, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
# %% 1 Buat cerita: jawabannya ada di kata pertama
def cerita(n, T, rng):                           # kata pertama +1 atau -1 (misalnya nama pelaku A atau B), sisanya cerita lain
    X = rng.normal(0, .5, (T, n, 2)); X[:, :, 1] = 0; X[0, :, 1] = 1; y = rng.integers(0, 2, n); X[0, :, 0] = 2 * y - 1; return X, y
X, y = cerita(3, 6, np.random.default_rng(3)); print("tiga cerita, enam kata (angka = isi kata)")
for i in range(3): print(" ".join(f"{v:+.1f}" for v in X[:, i, 0]), "| jawaban", "A" if y[i] else "B")

# %% 2 Metode dasar: ingatan RNN yang ditimpa sedikit demi sedikit
print("\njarak kata | sisa ingatan RNN (0,8 tiap kata) | sisa ingatan LSTM (gerbang lupa 0,99)")
for T in (1, 5, 10, 20, 40): print(f"{T:10d} | {.8 ** T:32.4f} | {.99 ** T:.2f}")

# %% 3 Latih RNN
sig = lambda z: 1 / (1 + np.exp(-z)); H = 8
def adam(P, G, S, t, laju=.01):
    for k in P: g = np.clip(G[k], -1, 1); S[k][0] = .9 * S[k][0] + .1 * g; S[k][1] = .999 * S[k][1] + .001 * g * g; P[k] = P[k] - laju * S[k][0] / (1 - .9 ** t) / (np.sqrt(S[k][1] / (1 - .999 ** t)) + 1e-8)
def rnn(P, X, y=None):
    h = [np.zeros((X.shape[1], H))]
    for x in X: h.append(np.tanh(x @ P["U"] + h[-1] @ P["W"] + P["b"]))
    p = sig(h[-1] @ P["v"] + P["c"])
    if y is None: return p
    G = {k: np.zeros_like(v) for k, v in P.items()}; d = (p - y) / len(y); G["v"] = h[-1].T @ d; G["c"] = d.sum(); dh = np.outer(d, P["v"])
    for t in range(len(X) - 1, -1, -1): e = dh * (1 - h[t + 1] ** 2); G["U"] += X[t].T @ e; G["W"] += h[t].T @ e; G["b"] += e.sum(0); dh = e @ P["W"].T
    return p, G

# %% 4 Metode pengembangan: LSTM dengan tiga gerbang
def lstm(P, X, y=None):
    n = X.shape[1]; h, c, jejak = np.zeros((n, H)), np.zeros((n, H)), []
    for x in X:
        z = np.hstack([x, h]); a = z @ P["K"] + P["b"]; f, i, o, g = sig(a[:, :H]), sig(a[:, H:2 * H]), sig(a[:, 2 * H:3 * H]), np.tanh(a[:, 3 * H:])
        c2 = f * c + i * g; jejak.append((z, f, i, o, g, c, c2)); c = c2; h = o * np.tanh(c)                        # lupa x ingatan lama + masuk x isi baru
    p = sig(h @ P["v"] + P["c"])
    if y is None: return p, jejak
    G = {k: np.zeros_like(v) for k, v in P.items()}; d = (p - y) / n; G["v"] = h.T @ d; G["c"] = d.sum(); dh, dc = np.outer(d, P["v"]), 0
    for z, f, i, o, g, c, c2 in reversed(jejak):
        dc = dc + dh * o * (1 - np.tanh(c2) ** 2); da = np.hstack([dc * c * f * (1 - f), dc * g * i * (1 - i), dh * np.tanh(c2) * o * (1 - o), dc * i * (1 - g ** 2)])
        G["K"] += z.T @ da; G["b"] += da.sum(0); dh = (da @ P["K"].T)[:, 2:]; dc = dc * f
    return p, G
def latih(jenis, T, benih, putaran=400):
    r = np.random.default_rng(benih)
    if jenis == "RNN": P = dict(U=r.normal(0, .5, (2, H)), W=r.normal(0, .8 / np.sqrt(H), (H, H)), b=np.zeros(H), v=r.normal(0, .5, H), c=0.); jalan = rnn
    else: P = dict(K=r.normal(0, .3, (2 + H, 4 * H)), b=np.r_[np.full(H, 2.), np.zeros(3 * H)], v=r.normal(0, .5, H), c=0.); jalan = lstm
    S = {k: [np.zeros_like(v), np.zeros_like(v)] for k, v in P.items()}
    for t in range(1, putaran + 1): adam(P, jalan(P, *cerita(64, T, r))[1], S, t)
    X, y = cerita(2000, T, r); p = jalan(P, X); return (((p if jenis == "RNN" else p[0]) > .5) == y).mean(), P
_, P = latih("LSTM", 20, 0); _, jj = lstm(P, cerita(500, 20, np.random.default_rng(5))[0]); s = np.argmax([j[1].mean(0) for j in jj][10])
print("\ngerbang lupa salah satu sel LSTM (1 = simpan semua)"); print("kata ke-2, 5, 10, 20:", *[f"{jj[t][1][:, s].mean():.2f}" for t in (1, 4, 9, 19)])

# %% 5 Uji: seberapa jauh masih ingat?
print("\npanjang cerita | RNN  | LSTM      (benar, rata-rata 5 kali latihan)"); hasil = {}
for T in (5, 10, 20, 40): hasil[T] = [np.mean([latih(j, T, i)[0] for i in range(5)]) for j in ("RNN", "LSTM")]; print(f"{T:14d} | {hasil[T][0]:.0%} | {hasil[T][1]:.0%}")

plt.figure(figsize=(6.8, 3.6)); t = list(hasil); plt.plot(t, [hasil[k][0] for k in t], "o--", color="#F59E0B", label="RNN"); plt.plot(t, [hasil[k][1] for k in t], "o-", color="#2563EB", lw=2.4, label="LSTM"); plt.axhline(.5, color="#9CA3AF", ls=":", label="menebak asal"); plt.ylim(.4, 1.03); plt.xlabel("panjang cerita (kata)"); plt.ylabel("jawaban benar"); plt.legend(); plt.tight_layout(); plt.savefig("grafik_118.png", dpi=110)
