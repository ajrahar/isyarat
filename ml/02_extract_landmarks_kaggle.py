"""
02_extract_landmarks_kaggle.py
-------------------------------
Ekstraksi landmark tangan dari dataset Kaggle BISINDO.

Dataset Kaggle punya struktur: images/train/{A,B,C,...}/{image files}

Output : artifacts/landmarks_kaggle.npz
         - X  : (N, 63)  float32  — koordinat xyz 21 titik SATU tangan terkuat
         - y  : (N,)     int64    — indeks kelas
         - labels: (26,) str     — nama kelas (A-Z, urutan = indeks y)

Cara pakai:
    python 02_extract_landmarks_kaggle.py
    python 02_extract_landmarks_kaggle.py ../data/bisindo/bisindo/images/train
"""

import sys
import json
from pathlib import Path

import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

# ── Konfigurasi default ──────────────────────────────────────────────────────
DATA_DIR   = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("../data/bisindo/bisindo/images/train")
OUTPUT_NPZ = Path("artifacts/landmarks_kaggle.npz")
MODEL_PATH = Path("hand_landmarker.task")
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

# 21 landmark × 3 (x, y, z)
NUM_FEATURES = 63


def build_detector() -> vision.HandLandmarker:
    """Buat detektor MediaPipe Hand Landmarker (mode gambar statis)."""
    if not MODEL_PATH.exists():
        print(f"[ERROR] File model tidak ada: {MODEL_PATH.resolve()}")
        print("        Unduh dengan perintah:")
        print("        curl -L -o hand_landmarker.task \\")
        print("          https://storage.googleapis.com/mediapipe-models/hand_landmarker"
              "/hand_landmarker/float16/1/hand_landmarker.task")
        sys.exit(1)

    opts = vision.HandLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(MODEL_PATH)),
        running_mode=vision.RunningMode.IMAGE,
        num_hands=1,          # cukup 1 tangan per gambar
        min_hand_detection_confidence=0.3,
        min_hand_presence_confidence=0.3,
        min_tracking_confidence=0.3,
    )
    return vision.HandLandmarker.create_from_options(opts)


def extract_features(landmarks) -> np.ndarray:
    """
    Ubah 21 landmark menjadi vektor 63 angka yang dinormalisasi.

    Normalisasi:
      1. Geser: kurangi koordinat titik 0 (pergelangan) agar tangan selalu
         berasal dari (0,0,0).
      2. Skala: bagi semua koordinat dengan jarak maksimum dari pergelangan
         sehingga nilai berada dalam rentang [-1, 1].
    """
    pts = np.array([[lm.x, lm.y, lm.z] for lm in landmarks], dtype="float32")

    # Langkah 1: geser ke pergelangan
    pts -= pts[0]

    # Langkah 2: normalisasi skala
    scale = np.max(np.abs(pts))
    if scale > 1e-6:
        pts /= scale

    return pts.flatten()   # (63,)


def run():
    OUTPUT_NPZ.parent.mkdir(parents=True, exist_ok=True)

    if not DATA_DIR.exists():
        print(f"[ERROR] Folder tidak ada: {DATA_DIR}")
        sys.exit(1)

    # ── Kumpulkan folder huruf ───────────────────────────────────────────────
    letter_folders = sorted([d for d in DATA_DIR.iterdir() if d.is_dir()])
    
    if not letter_folders:
        print(f"[ERROR] Tidak ada subfolder huruf di {DATA_DIR}")
        sys.exit(1)

    # ── Tentukan kelas unik ──────────────────────────────────────────────────
    label_names = [f.name.upper() for f in letter_folders]
    label_to_idx = {l: i for i, l in enumerate(label_names)}
    print(f"Kelas ditemukan ({len(label_names)}): {label_names}")

    # ── Kumpulkan semua file gambar ──────────────────────────────────────────
    all_files = []
    for folder in letter_folders:
        label = folder.name.upper()
        files = [(f, label) for f in folder.iterdir() 
                if f.is_file() and f.suffix.lower() in IMAGE_EXTS]
        all_files.extend(files)
    
    print(f"Total file: {len(all_files)}")

    detector = build_detector()

    X, y = [], []
    n_skip = 0

    for idx, (path, label) in enumerate(all_files):
        # Baca gambar dengan OpenCV lalu konversi ke format MediaPipe
        bgr = cv2.imread(str(path))
        if bgr is None:
            print(f"  [skip] Gagal baca: {path.name}")
            n_skip += 1
            continue

        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        result = detector.detect(mp_img)

        if not result.hand_landmarks:
            # Tidak ada tangan terdeteksi — gambar ini dilewati
            if idx < 20 or n_skip < 50:  # Limit logging
                print(f"  [skip] Tidak ada tangan: {path.name}")
            n_skip += 1
            continue

        # Ambil tangan pertama (confidence tertinggi)
        features = extract_features(result.hand_landmarks[0])
        X.append(features)
        y.append(label_to_idx[label])

        if (idx + 1) % 500 == 0 or (idx + 1) == len(all_files):
            print(f"  [{idx+1}/{len(all_files)}] diproses, {n_skip} dilewati sejauh ini")

    detector.close()

    if not X:
        print("[ERROR] Tidak ada fitur yang berhasil diekstraksi.")
        sys.exit(1)

    X_arr = np.array(X, dtype="float32")
    y_arr = np.array(y, dtype="int64")

    np.savez_compressed(
        str(OUTPUT_NPZ),
        X=X_arr,
        y=y_arr,
        labels=np.array(label_names),
    )

    # Simpan labels.json untuk web
    labels_json = Path("artifacts/labels.json")
    with open(labels_json, "w") as f:
        json.dump(label_names, f)

    print(f"\n{'='*60}")
    print(f"Tersimpan : {OUTPUT_NPZ}")
    print(f"X.shape   : {X_arr.shape}  (sampel × fitur)")
    print(f"y.shape   : {y_arr.shape}")
    print(f"Dilewati  : {n_skip} gambar ({n_skip/len(all_files)*100:.1f}%)")
    print(f"Berhasil  : {len(X)} gambar ({len(X)/len(all_files)*100:.1f}%)")
    print(f"labels.json → {labels_json}")
    print(f"{'='*60}")


if __name__ == "__main__":
    run()
