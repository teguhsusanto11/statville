# StatVille 06 · Face ID sederhana dengan Python
import glob
import numpy as np
import face_recognition as fr

# --- Langkah 1: Deteksi wajah dan ubah jadi 128 angka (embedding) ---
emb = []
for f in glob.glob("wajah_saya/*.jpg"):
    img = fr.load_image_file(f)
    kotak = fr.face_locations(img)        # deteksi: di mana wajahnya?
    e = fr.face_encodings(img, kotak)[0]  # CNN: wajah -> 128 angka
    emb.append(e)

# --- Langkah 2: Daftarkan wajahmu: rata-rata beberapa foto ---
pusat = np.mean(emb, axis=0)
print("foto terdaftar:", len(emb), "| panjang embedding:", len(pusat))

# --- Langkah 3: Uji foto baru: hitung jarak, bandingkan ambang ---
AMBANG = 0.6
for f in sorted(glob.glob("uji/*.jpg")):
    e = fr.face_encodings(fr.load_image_file(f))[0]
    d = np.linalg.norm(e - pusat)         # jarak Euclidean
    hasil = "COCOK, buka kunci" if d < AMBANG else "DITOLAK"
    print(f"{f}: d = {d:.2f} -> {hasil}")
