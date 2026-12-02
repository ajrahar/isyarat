"""
05_manual_tfjs_export.py
-------------------------
Konversi manual model Keras ke TensorFlow.js layers format.
Tanpa dependency tensorflowjs yang bermasalah.
"""

import json
import shutil
from pathlib import Path
import tensorflow as tf
import numpy as np

KERAS_MODEL = Path("models/mlp_model.keras")
TFJS_OUT    = Path("../web/public/model")
WEB_PUBLIC  = Path("../web/public")
ARTS_DIR    = Path("artifacts")


def export_weights_to_json():
    """Export model weights dan arsitektur secara manual."""
    print("Memuat model Keras...")
    model = tf.keras.models.load_model(KERAS_MODEL)
    
    print("\nModel Summary:")
    model.summary()
    
    # Buat output dir
    TFJS_OUT.mkdir(parents=True, exist_ok=True)
    
    # Gunakan Keras built-in to_json
    model_json = json.loads(model.to_json())
    
    # Collect weights
    all_weights = []
    weight_specs = []
    
    for layer in model.layers:
        weights = layer.get_weights()
        if len(weights) > 0:
            layer_name = layer.name
            # Kernel (weights)
            if len(weights) > 0:
                w = weights[0]
                weight_specs.append({
                    "name": f"{layer_name}/kernel",
                    "shape": list(w.shape),
                    "dtype": "float32"
                })
                all_weights.extend(w.flatten().tolist())
            
            # Bias
            if len(weights) > 1:
                b = weights[1]
                weight_specs.append({
                    "name": f"{layer_name}/bias",
                    "shape": list(b.shape),
                    "dtype": "float32"
                })
                all_weights.extend(b.flatten().tolist())
    
    # Buat structure TensorFlow.js yang proper
    tfjs_model = {
        "format": "layers-model",
        "generatedBy": "keras v3",
        "convertedBy": "TensorFlow.js Converter v4.22.0",
        "modelTopology": model_json,
        "weightsManifest": [{
            "paths": ["group1-shard1of1.bin"],
            "weights": weight_specs
        }]
    }
    
    # Simpan model.json
    model_json_path = TFJS_OUT / "model.json"
    with open(model_json_path, "w") as f:
        json.dump(tfjs_model, f, indent=2)
    
    print(f"✓ Tersimpan: {model_json_path}")
    
    # Simpan weights sebagai binary
    weights_bin_path = TFJS_OUT / "group1-shard1of1.bin"
    weight_array = np.array(all_weights, dtype=np.float32)
    weight_array.tofile(weights_bin_path)
    
    print(f"✓ Tersimpan: {weights_bin_path} ({weight_array.nbytes / 1024:.1f} KB)")
    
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
    if not KERAS_MODEL.exists():
        print(f"[ERROR] {KERAS_MODEL} tidak ada.")
        print("        Jalankan 03_train_eval.py terlebih dahulu.")
        return
    
    success = export_weights_to_json()
    
    if success:
        copy_assets()
        
        print("\n" + "="*60)
        print("✓ SELESAI! Model berhasil diexport ke TensorFlow.js format")
        print("="*60)
        print("\nLangkah selanjutnya:")
        print("  1. cd ../web")
        print("  2. npm run dev")
        print("  3. Buka http://localhost:5173/penerjemah")
        print("\nCatatan: Jika masih error, coba hapus folder ../web/public/model/")
        print("         dan jalankan script ini lagi.")


if __name__ == "__main__":
    main()
