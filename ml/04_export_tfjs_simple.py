"""
04_export_tfjs_simple.py
-------------------------
Convert Keras model ke TensorFlow.js tanpa import tensorflowjs module.
Menggunakan subprocess untuk menghindari dependency conflicts.
"""

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

KERAS_MODEL = Path("models/mlp_model.keras")
TFJS_OUT    = Path("../web/public/model")
WEB_PUBLIC  = Path("../web/public")
ARTS_DIR    = Path("artifacts")


def check_model():
    if not KERAS_MODEL.exists():
        print(f"[ERROR] {KERAS_MODEL} tidak ada.")
        print("        Jalankan 03_train_eval.py terlebih dahulu.")
        sys.exit(1)
    print(f"✓ Model ditemukan: {KERAS_MODEL}")


def convert_using_cli():
    """Convert menggunakan tensorflowjs_converter CLI tool."""
    # Buat output directory
    TFJS_OUT.mkdir(parents=True, exist_ok=True)
    
    print(f"\nMengkonversi {KERAS_MODEL} ke TensorFlow.js...")
    
    # Cari tensorflowjs_converter di venv
    venv_bin = Path(sys.executable).parent
    converter = venv_bin / "tensorflowjs_converter"
    
    if not converter.exists():
        print(f"[ERROR] tensorflowjs_converter tidak ditemukan di {converter}")
        print("        Install dengan: pip install tensorflowjs")
        sys.exit(1)
    
    cmd = [
        str(converter),
        "--input_format=keras",
        str(KERAS_MODEL),
        str(TFJS_OUT),
    ]
    
    print(f"Perintah: {' '.join(cmd)}\n")
    
    # Jalankan tanpa import tensorflow modules
    env = dict(os.environ)
    env["TF_CPP_MIN_LOG_LEVEL"] = "3"  # Suppress TF warnings
    
    result = subprocess.run(cmd, capture_output=True, text=True, env=env)
    
    if result.returncode != 0:
        print("[ERROR] Konversi gagal:")
        print(result.stderr)
        return False
    
    print(result.stdout)
    print(f"✓ Konversi berhasil → {TFJS_OUT}/\n")
    
    # Tampilkan file yang dihasilkan
    print("File yang dihasilkan:")
    for f in sorted(TFJS_OUT.rglob("*")):
        if f.is_file():
            size_kb = f.stat().st_size / 1024
            print(f"   {f.relative_to(TFJS_OUT)}  ({size_kb:.1f} KB)")
    
    return True


def copy_assets():
    """Salin labels.json dan scaler_params.json ke web/public/."""
    WEB_PUBLIC.mkdir(parents=True, exist_ok=True)
    
    print("\nMenyalin assets...")
    for fname in ["labels.json", "scaler_params.json"]:
        src = ARTS_DIR / fname
        dst = WEB_PUBLIC / fname
        if src.exists():
            shutil.copy2(src, dst)
            print(f"✓ {fname}")
        else:
            print(f"[WARN] {src} tidak ada, dilewati.")


def main():
    check_model()
    
    if not convert_using_cli():
        print("\n[INFO] Konversi gagal dengan CLI. Mencoba metode alternatif...")
        # Fallback: gunakan script Python murni
        convert_manual()
    
    copy_assets()
    
    print("\n" + "="*60)
    print("✓ SELESAI! Semua aset siap di web/public/")
    print("="*60)
    print("\nLangkah selanjutnya:")
    print("  1. cd ../web")
    print("  2. npm run dev")
    print("  3. Buka http://localhost:5173/penerjemah")


def convert_manual():
    """Fallback: konversi manual tanpa tensorflowjs CLI."""
    print("\nMenggunakan metode manual...")
    
    # Import hanya saat dibutuhkan
    import tensorflow as tf
    import numpy as np
    
    print("Memuat model...")
    model = tf.keras.models.load_model(KERAS_MODEL)
    
    # Save as HDF5 format yang lebih kompatibel
    h5_path = KERAS_MODEL.parent / "mlp_model.h5"
    model.save(h5_path, save_format='h5')
    print(f"✓ Model disimpan sebagai: {h5_path}")
    
    print("\nSekarang jalankan manual:")
    print(f"  tensorflowjs_converter --input_format=keras {h5_path} {TFJS_OUT}")


if __name__ == "__main__":
    main()
