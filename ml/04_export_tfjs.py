"""
04_export_tfjs.py
------------------
Konversi model Keras ke format TensorFlow.js lalu salin ke folder web/.

Jalankan dengan environment yang berisi tensorflowjs:
    source .venv/bin/activate
    python 04_export_tfjs.py
    deactivate

Output :
  ../web/public/model/model.json + weight shards
  ../web/public/labels.json
  ../web/public/scaler_params.json
"""

import json
import shutil
import sys
import subprocess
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


def convert():
    """Convert Keras model ke TensorFlow.js format menggunakan CLI."""
    # Buat output directory
    TFJS_OUT.mkdir(parents=True, exist_ok=True)
    
    # Gunakan tensorflowjs_converter CLI
    print(f"Mengkonversi {KERAS_MODEL} ke TensorFlow.js format...")
    
    cmd = [
        sys.executable, "-m", "tensorflowjs.converters.convert_keras",
        str(KERAS_MODEL),
        str(TFJS_OUT)
    ]
    
    print(f"Menjalankan: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        print("[ERROR] Konversi gagal:")
        print(result.stderr)
        sys.exit(1)
    
    print(f"✓ Konversi berhasil → {TFJS_OUT}/")
    
    # Tampilkan file yang dihasilkan
    for f in sorted(TFJS_OUT.rglob("*")):
        if f.is_file():
            size_kb = f.stat().st_size / 1024
            print(f"   {f.relative_to(TFJS_OUT)}  ({size_kb:.1f} KB)")




def copy_assets():
    """Salin labels.json dan scaler_params.json ke web/public/."""
    WEB_PUBLIC.mkdir(parents=True, exist_ok=True)

    for fname in ["labels.json", "scaler_params.json"]:
        src = ARTS_DIR / fname
        dst = WEB_PUBLIC / fname
        if src.exists():
            shutil.copy2(src, dst)
            print(f"✓ Salin {src} → {dst}")
        else:
            print(f"[WARN] {src} tidak ada, dilewati.")


def main():
    check_model()
    convert()
    copy_assets()
    print("\n✓ Semua aset siap di web/public/.")
    print("  Jalankan: cd ../web && npm run dev")


if __name__ == "__main__":
    main()
