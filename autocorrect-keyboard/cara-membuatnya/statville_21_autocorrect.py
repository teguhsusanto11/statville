# StatVille 21 · Autocorrect keyboard: jarak edit + peluang kata + letak tombol
import re, numpy as np
from collections import Counter

# --- Langkah 1: Kamus dan frekuensi kata dari kumpulan teks (di dunia nyata: jutaan pesan) ---
teks = """besok aku ke kampus pagi. kamu besok ada kelas? besok kita makan bareng ya.
aku sudah sampai rumah. rumah kamu dekat pasar kan. jangan lupa bawa buku.
nanti malam aku telepon. sudah makan belum? aku lagi di jalan, bentar lagi sampai.
terima kasih ya sudah bantu. sama sama. kapan kita main lagi? minggu depan bisa.
aku suka banget lagu itu. besok pagi hujan katanya. bawa payung kalau keluar.
kamu lagi apa? aku lagi baca buku. buku apa? buku tentang statistika dan data.
besok jangan telat. sampai ketemu besok. bosok itu nama desa di peta."""
kata = re.findall(r"[a-z]+", teks.lower())
frek = Counter(kata); total = sum(frek.values())
P = lambda w: frek[w] / total
print("Ukuran kamus:", len(frek), "kata | 5 terbanyak:", frek.most_common(5))

# --- Langkah 2: Semua kandidat dengan jarak edit 1 (hapus, tukar, ganti, sisip) ---
huruf = "abcdefghijklmnopqrstuvwxyz"
def edit1(w):
    pot = [(w[:i], w[i:]) for i in range(len(w) + 1)]
    return set([a + b[1:] for a, b in pot if b] +
               [a + b[1] + b[0] + b[2:] for a, b in pot if len(b) > 1] +
               [a + c + b[1:] for a, b in pot if b for c in huruf] +
               [a + c + b for a, b in pot for c in huruf])
def edit2(w): return {e2 for e1 in edit1(w) for e2 in edit1(e1)}

# --- Langkah 3: Bobot letak tombol: salah tekan tombol tetangga lebih mungkin ---
baris = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]
pos = {c: (r, i) for r, b in enumerate(baris) for i, c in enumerate(b)}
def dekat(a, b): return abs(pos[a][0] - pos[b][0]) <= 1 and abs(pos[a][1] - pos[b][1]) <= 1
def bobot_ketik(salah, benar):
    if len(salah) != len(benar): return 1.0
    beda = [(x, y) for x, y in zip(salah, benar) if x != y]
    return 3.0 if len(beda) == 1 and dekat(*beda[0]) else 1.0

# --- Langkah 4: Pilih kandidat dengan skor = P(kata) x peluang salah ketik ---
def betulkan(w, tampil=False):
    if w in frek: return w
    calon = [c for c in edit1(w) if c in frek] or [c for c in edit2(w) if c in frek] or [w]
    skor = {c: P(c) * bobot_ketik(w, c) for c in calon}
    if tampil: print(f"  kandidat '{w}':", {c: round(s * 1000, 1) for c, s in sorted(skor.items(), key=lambda x: -x[1])[:3]})
    return max(skor, key=skor.get)
betulkan("bsok", True); betulkan("makn", True)
uji = {"bsok": "besok", "kamy": "kamu", "rumsh": "rumah", "makn": "makan", "bkuu": "buku",
       "sampau": "sampai", "lgi": "lagi", "kampuss": "kampus", "jngan": "jangan", "trima": "terima"}
benar = sum(betulkan(s) == b for s, b in uji.items())
print("\nHasil:", {s: betulkan(s) for s in uji})
print(f"Ketepatan: {benar}/{len(uji)}")
