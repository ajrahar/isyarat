# Panduan Menjalankan Lokal di Mac: Belajar Isyarat ID

**Dokumen pendamping dari "Dokumen Teknis: Belajar Isyarat ID"**

| | |
|---|---|
| Penulis | Miftahul Fazi Raharja (NIM 25.21.1616) |
| Target | macOS (Apple Silicon atau Intel) |
| Versi / tanggal | 1.0 / 2 Desember 2026 |
| Cakupan | Setup, pipeline ML lokal (Python), website React lokal, uji di HP, build, deploy |

> **Catatan jujur:** perintah dan versi di bawah disusun dari pengetahuan umum dan **belum dijalankan di Mac kamu**. Versi TensorFlow, Keras, dan `tensorflowjs` sering berubah dan saling bentrok. Jalankan bagian 10 (checklist) satu per satu, dan jika ada error, cocokkan dengan bagian 9 (troubleshooting) lebih dulu.

---

## 1. Gambaran

Semua bisa berjalan di Mac tanpa Colab dan tanpa server:

- **Folder `ml/` (Python):** audit dataset, ekstraksi landmark, simpan npz, training, evaluasi, ekspor model ke TensorFlow.js.
- **Folder `web/` (React + Vite):** landing page, kamus, penerjemah, latihan. Inferensi berjalan di browser.
- **Penghubung:** hasil ekspor model disalin ke `web/public/model/`.

Kamera di browser membutuhkan HTTPS **kecuali** alamat `localhost`, jadi pengujian di laptop sendiri cukup lewat `http://localhost:5173`. Pengujian dari HP butuh langkah tambahan (bagian 7).

## 2. Struktur Folder

```
belajar-isyarat-id/
├─ data/                      # dataset mentah (jangan di-commit)
│  └─ bisindo/                # hasil unduh dan ekstrak dari Mendeley
├─ ml/
│  ├─ requirements.txt
│  ├─ hand_landmarker.task    # model MediaPipe (diunduh)
│  ├─ 01_audit_dataset.py
│  ├─ 02_extract_landmarks.py
│  ├─ 03_train_eval.py
│  ├─ 04_export_tfjs.py
│  ├─ artifacts/              # landmarks.npz, laporan, grafik
│  └─ models/                 # model hasil training
├─ web/                       # proyek React + Vite
│  └─ public/
│     ├─ model/               # model.json + bobot (hasil ekspor)
│     ├─ labels.json
│     └─ wasm/                # opsional: WASM MediaPipe untuk offline
└─ .gitignore                 # data/, .venv*, node_modules, artifacts/*.npz
```

## 3. Prasyarat di Mac

### 3.1 Alat dasar

```bash
# Xcode Command Line Tools (git, compiler)
xcode-select --install

# Homebrew (ikuti perintah resmi di https://brew.sh bila belum ada)
brew --version

# Python dan Node
brew install python@3.11 node git
python3.11 --version
node --version
```

**Mengapa Python 3.11:** TensorFlow, MediaPipe, dan `tensorflowjs` baru mendukung versi Python tertentu. Python terbaru bawaan Homebrew sering belum didukung, sehingga `pip install` gagal. Cek halaman instalasi TensorFlow untuk versi yang didukung saat ini, lalu sesuaikan nomor versinya.

### 3.2 Cek arsitektur

```bash
uname -m   # arm64 = Apple Silicon, x86_64 = Intel
```

Pada Apple Silicon, pakai Python native arm64 (hasil `brew` di `/opt/homebrew`), bukan Python yang berjalan lewat Rosetta.

### 3.3 Izin kamera

Saat pertama kali membuka halaman yang meminta kamera, macOS dan browser akan menanyakan izin. Jika sebelumnya ditolak:

- **Browser:** ikon kamera di address bar, atau Pengaturan Situs.
- **macOS:** Pengaturan Sistem > Privasi & Keamanan > Kamera, aktifkan untuk browser yang dipakai.

## 4. Menyiapkan Data

### 4.1 Opsi A: Download Otomatis dari Kaggle (Rekomendasi)

Dataset BISINDO juga tersedia di Kaggle dengan ukuran ~1 GB. Gunakan script otomatis:

```bash
# Install kagglehub
pip3 install kagglehub

# Setup Kaggle API (jika belum)
# 1. Buat akun di kaggle.com
# 2. Account > Create New API Token
# 3. Download kaggle.json
mkdir -p ~/.kaggle
mv ~/Downloads/kaggle.json ~/.kaggle/
chmod 600 ~/.kaggle/kaggle.json

# Jalankan setup script
./setup_dataset.sh
```

Script ini akan mengunduh dan mengorganisir dataset ke `data/bisindo/`.

**Atau manual dengan Python:**

```bash
python3 download_bisindo_dataset.py
```

Lihat [DATASET.md](DATASET.md) untuk detail lengkap.

### 4.2 Opsi B: Download Manual dari Mendeley

1. Buka https://data.mendeley.com/datasets/m8y229yvrm/1 lalu unduh dengan **Download All**.
2. Ekstrak ke `data/bisindo/`.
3. Dataset ini berlisensi **CC BY 4.0**; atribusi tetap wajib (lihat dokumen teknis utama).

### 4.3 Audit Dataset

Jalankan audit sebelum apa pun (inti dari 01_audit_dataset.py):

```python
import sys
from pathlib import Path
from collections import Counter

root = Path(sys.argv[1])
exts = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
files = [p for p in root.rglob("*") if p.suffix.lower() in exts]
print("Total gambar:", len(files))

per_folder = Counter(p.parent.name for p in files)
for name, n in sorted(per_folder.items()):
    print(f"{name:20s} {n}")
```

```bash
python 01_audit_dataset.py ../data/bisindo
```

Hasil audit menentukan langkah berikutnya: struktur folder sebenarnya, jumlah per huruf, dan apakah target minimal 1000 sampel tercapai.

## 5. Pipeline ML Lokal (folder `ml/`)

### 5.1 Environment Python

Pakai **dua environment terpisah** karena `tensorflowjs` sering membawa dependensi yang bentrok dengan TensorFlow versi terbaru:

```bash
cd ml

# Environment utama: ekstraksi, training, evaluasi
python3.11 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
deactivate

# Environment khusus ekspor TF.js
python3.11 -m venv .venv-export
source .venv-export/bin/activate
pip install --upgrade pip
pip install tensorflowjs
deactivate
```

Isi `requirements.txt` (versi biarkan pip memilih dulu, lalu bekukan setelah berhasil dengan `pip freeze > requirements.lock.txt`):

```
numpy
opencv-python
mediapipe
scikit-learn
tensorflow
matplotlib
pandas
jupyter
```

Untuk menjalankan notebook alih-alih skrip, aktifkan `.venv` lalu jalankan `jupyter lab`.

### 5.2 Model MediaPipe untuk Python

Unduh `hand_landmarker.task` ke folder `ml/` (cek tautan resmi di dokumentasi MediaPipe Hand Landmarker bila URL berubah):

```bash
curl -L -o hand_landmarker.task \
  https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
```

**Pakai API yang sama di Python dan web (Tasks API)** agar landmark konsisten:

```python
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

options = vision.HandLandmarkerOptions(
    base_options=mp_python.BaseOptions(model_asset_path="hand_landmarker.task"),
    running_mode=vision.RunningMode.IMAGE,
    num_hands=2,
)
detector = vision.HandLandmarker.create_from_options(options)

image = mp.Image.create_from_file("contoh.jpg")
result = detector.detect(image)
# result.hand_landmarks: daftar tangan, tiap tangan berisi 21 titik (x, y, z)
```

### 5.3 Ekstraksi dan penyimpanan

Alur 02_extract_landmarks.py:

1. Telusuri gambar per folder huruf.
2. Deteksi, lalu susun fitur 2 slot tangan (126 angka) + jumlah tangan, mengikuti aturan di dokumen teknis bagian 6.2 (urutan slot berdasarkan posisi x pergelangan, bukan label kiri/kanan).
3. Lewati gambar tanpa tangan dan **catat jumlahnya**.
4. Simpan landmark mentah:

```python
import numpy as np
np.savez_compressed(
    "artifacts/landmarks.npz",
    X=X.astype("float32"),     # (N, fitur)
    y=y.astype("int64"),       # (N,)
    labels=np.array(kelas),    # nama kelas, urutan = indeks y
)
```

### 5.4 Training dan evaluasi

03_train_eval.py: muat npz, normalisasi, split stratified, latih KNN, Random Forest/SVM, dan MLP, lalu simpan akurasi, laporan per huruf, dan confusion matrix ke `artifacts/`. Simpan juga `labels.json` dan parameter normalisasi (jika ada). Lihat dokumen teknis bagian 6.3 dan 6.4.

Tips di Mac: training MLP kecil seperti ini cukup cepat di CPU. Dukungan GPU Apple (paket `tensorflow-metal`) bersifat opsional, dan sering menimbulkan masalah versi, jadi **tidak disarankan** untuk model sekecil ini.

### 5.5 Ekspor ke TensorFlow.js

Jalur yang paling kecil risikonya adalah menyimpan model sebagai SavedModel dari environment utama, lalu mengonversinya dari environment ekspor:

```bash
# Environment utama: simpan SavedModel (di dalam skrip training)
#   model.export("models/mlp_savedmodel")

# Environment ekspor:
source .venv-export/bin/activate
tensorflowjs_converter \
  --input_format=tf_saved_model \
  models/mlp_savedmodel \
  ../web/public/model
deactivate
```

Salin juga `labels.json` ke `../web/public/`. Jika konversi gagal karena format Keras baru (`.keras`), lihat bagian 9.

## 6. Website React Lokal (folder `web/`)

### 6.1 Inisialisasi

```bash
cd belajar-isyarat-id
npm create vite@latest web -- --template react
cd web
npm install
npm install react-router-dom @mediapipe/tasks-vision @tensorflow/tfjs
```

### 6.2 File yang perlu ada di `public/`

- `model/` (model.json + shard bobot) dan `labels.json` dari langkah 5.5.
- `hand_landmarker.task` (salin dari `ml/`).
- WASM MediaPipe: bisa dimuat dari CDN saat pengembangan. Untuk bekerja **tanpa internet**, salin folder `node_modules/@mediapipe/tasks-vision/wasm` ke `public/wasm`, lalu arahkan loader ke `/wasm`.

### 6.3 Inisialisasi HandLandmarker (ringkas)

```js
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

const fileset = await FilesetResolver.forVisionTasks("/wasm");
const landmarker = await HandLandmarker.createFromOptions(fileset, {
  baseOptions: { modelAssetPath: "/hand_landmarker.task" },
  runningMode: "VIDEO",
  numHands: 2,
});
```

Pengaturan ini (dua tangan, urutan slot, normalisasi) harus **identik** dengan Python.

### 6.4 Menjalankan

```bash
cd web
npm run dev
```

Buka `http://localhost:5173` dan izinkan kamera. Hentikan server dengan Ctrl+C.

## 7. Menguji dari HP (satu Wi-Fi)

`http://IP-Mac:5173` **tidak** boleh memakai kamera karena bukan HTTPS dan bukan localhost. Pakai sertifikat lokal sementara:

```bash
cd web
npm install -D @vitejs/plugin-basic-ssl
```

Di `vite.config.js`:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  plugins: [react(), basicSsl()],
  server: { host: true },
});
```

```bash
ipconfig getifaddr en0     # IP Mac (bila Wi-Fi memakai en0)
npm run dev
```

Di HP, buka `https://IP-Mac:5173`, lalu terima peringatan sertifikat (hanya untuk pengujian). Pastikan firewall Mac tidak memblokir koneksi masuk untuk Node dan Mac dan HP berada di jaringan yang sama (jaringan kampus kadang mengisolasi perangkat).

## 8. Build, Preview, dan Deploy

```bash
cd web
npm run build
npm run preview        # uji hasil build di lokal
```

Deploy ke Vercel:

1. Push repositori ke GitHub (tanpa folder `data/`).
2. Impor repositori di Vercel, atur **Root Directory** ke `web`, preset Vite.
3. Pastikan file model di `web/public/model/` ikut ter-commit (cek ukuran; model MLP kecil aman).
4. Setelah deploy, uji kamera di URL `https://...vercel.app`.

## 9. Troubleshooting

| Gejala | Kemungkinan penyebab | Tindakan |
|---|---|---|
| `pip install tensorflow` gagal, "no matching distribution" | Versi Python belum didukung | Pakai Python 3.11 (atau versi yang tertulis di halaman instalasi TensorFlow) |
| `mediapipe` gagal terpasang | Versi Python atau arsitektur tidak cocok | Cek `uname -m` dan versi Python; pakai venv baru |
| `tensorflowjs` merusak TensorFlow atau sebaliknya | Dependensi bentrok | Pakai dua venv terpisah (bagian 5.1) |
| Konversi gagal dari file `.keras` | Format Keras 3 belum didukung konverter | Ekspor sebagai SavedModel (`model.export`) lalu `--input_format=tf_saved_model`; atau pakai paket `tf_keras` dengan `TF_USE_LEGACY_KERAS=1` |
| Kamera tidak menyala di `localhost` | Izin ditolak | Atur izin situs dan Pengaturan Sistem > Kamera |
| Kamera tidak bisa di HP | HTTP di luar localhost | Pakai HTTPS (bagian 7) |
| WASM atau model 404 | Path salah, file belum disalin | Cek `public/` dan path di loader (`/wasm`, `/model/model.json`) |
| Akurasi di web jauh di bawah Colab/Python | Normalisasi atau urutan slot tangan berbeda | Bandingkan vektor fitur Python vs JS untuk gambar yang sama |
| Prediksi huruf sering tertukar kiri/kanan | Label MediaPipe terbalik karena kamera dicerminkan | Urutkan tangan berdasarkan x pergelangan |
| FPS rendah | Resolusi kamera terlalu tinggi | Pakai 640x480, batasi FPS |
| `npm run dev` jalan tapi halaman putih | Error JavaScript | Buka Console browser (Cmd+Option+J) |

## 10. Checklist Verifikasi

Centang berurutan; jangan lanjut jika satu langkah gagal.

- [ ] `python3.11 --version` dan `node --version` menampilkan versi.
- [ ] `.venv` terbentuk dan `pip install -r requirements.txt` sukses.
- [ ] `01_audit_dataset.py` menampilkan total gambar dan jumlah per huruf.
- [ ] `landmarks.npz` terbentuk; `X.shape[0]` dicatat, jumlah gambar gagal dicatat.
- [ ] Akurasi dan confusion matrix tersimpan di `artifacts/`.
- [ ] Ekspor TF.js sukses: `web/public/model/model.json` ada.
- [ ] `npm run dev` jalan dan kamera menyala di `localhost`.
- [ ] Rangka tangan tergambar untuk satu dan dua tangan.
- [ ] Prediksi di web cocok dengan Python untuk beberapa sampel yang sama.
- [ ] `npm run build` dan `npm run preview` berjalan.
- [ ] Deploy Vercel berhasil dan kamera bekerja di URL produksi.

## 11. Referensi

- Dokumen pendamping: *Dokumen Teknis: Belajar Isyarat ID*.
- Indra, D. (2026). *Dataset of BISINDO*. Mendeley Data, V1. DOI: 10.17632/m8y229yvrm.1. CC BY 4.0.
- Dokumentasi: MediaPipe Hand Landmarker, TensorFlow (halaman instalasi), TensorFlow.js converter, Vite, Vercel, Homebrew.
