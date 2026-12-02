"""
06_simple_model_export.py
--------------------------
Export model dengan cara paling sederhana - rebuild model dari weights.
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


def rebuild_and_export():
    """Rebuild model dan export ke format yang lebih kompatibel."""
    print("Memuat model Keras...")
    original_model = tf.keras.models.load_model(KERAS_MODEL)
    
    print("\nModel asli:")
    original_model.summary()
    
    # Rebuild model dengan Sequential API yang lebih sederhana
    print("\nRebuild model untuk kompatibilitas...")
    new_model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(63,)),
        tf.keras.layers.Dense(128, activation='relu', name='dense'),
        tf.keras.layers.Dropout(0.3, name='dropout'),
        tf.keras.layers.Dense(64, activation='relu', name='dense_1'),
        tf.keras.layers.Dropout(0.3, name='dropout_1'),
        tf.keras.layers.Dense(26, activation='softmax', name='dense_2')
    ], name='bisindo_mlp')
    
    # Copy weights dari model asli
    print("Copy weights...")
    for new_layer, old_layer in zip(new_model.layers, original_model.layers):
        if len(old_layer.get_weights()) > 0:
            new_layer.set_weights(old_layer.get_weights())
            print(f"  ✓ {new_layer.name}")
    
    # Test prediction
    print("\nTest prediction...")
    test_input = np.random.randn(1, 63).astype(np.float32)
    pred_original = original_model.predict(test_input, verbose=0)
    pred_new = new_model.predict(test_input, verbose=0)
    
    diff = np.abs(pred_original - pred_new).max()
    print(f"Max difference: {diff:.8f}")
    
    if diff > 1e-5:
        print("⚠️ Warning: Predictions berbeda!")
    else:
        print("✅ Predictions match!")
    
    return new_model


def manual_export_tfjs(model):
    """Export manual ke TensorFlow.js layers format."""
    print("\nManual export ke TensorFlow.js format...")
    
    TFJS_OUT.mkdir(parents=True, exist_ok=True)
    
    # Get model config (JSON serializable)
    config_str = model.to_json()
    config = json.loads(config_str)
    
    # Fix InputLayer config - add inputShape explicitly
    for i, layer_config in enumerate(config['config']['layers']):
        if layer_config['class_name'] == 'InputLayer':
            # Ensure inputShape is set
            if 'batch_shape' in layer_config['config']:
                batch_shape = layer_config['config']['batch_shape']
                # Convert batch_shape to inputShape (remove batch dimension)
                input_shape = [d for d in batch_shape[1:] if d is not None]
                layer_config['config']['inputShape'] = input_shape
                print(f"  Fixed InputLayer: inputShape = {input_shape}")
    
    # Collect all weights
    weight_list = []
    weight_specs = []
    
    for layer in model.layers:
        weights = layer.get_weights()
        if len(weights) > 0:
            # Kernel/weights
            if len(weights) > 0:
                w = weights[0]
                weight_specs.append({
                    "name": f"{layer.name}/kernel",
                    "shape": list(w.shape),
                    "dtype": "float32"
                })
                weight_list.append(w.flatten())
            
            # Bias
            if len(weights) > 1:
                b = weights[1]
                weight_specs.append({
                    "name": f"{layer.name}/bias",
                    "shape": list(b.shape),
                    "dtype": "float32"
                })
                weight_list.append(b.flatten())
    
    # Concatenate all weights
    all_weights = np.concatenate(weight_list).astype(np.float32)
    
    # Create model.json
    model_json = {
        "format": "layers-model",
        "generatedBy": "keras v3",
        "convertedBy": "manual_export_v3",
        "modelTopology": config,
        "weightsManifest": [{
            "paths": ["group1-shard1of1.bin"],
            "weights": weight_specs
        }]
    }
    
    # Save model.json
    model_json_path = TFJS_OUT / "model.json"
    with open(model_json_path, "w") as f:
        json.dump(model_json, f, indent=2)
    
    print(f"✓ {model_json_path} ({model_json_path.stat().st_size / 1024:.1f} KB)")
    
    # Save weights binary
    weights_path = TFJS_OUT / "group1-shard1of1.bin"
    all_weights.tofile(weights_path)
    
    print(f"✓ {weights_path} ({weights_path.stat().st_size / 1024:.1f} KB)")
    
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
    
    # Rebuild model
    new_model = rebuild_and_export()
    
    # Manual export ke TFJS
    success = manual_export_tfjs(new_model)
    
    if success:
        copy_assets()
        
        print("\n" + "="*60)
        print("✅ SELESAI! Model berhasil diexport")
        print("="*60)
        print("\nLangkah selanjutnya:")
        print("  1. Hard refresh browser (Cmd+Shift+R atau Ctrl+Shift+R)")
        print("  2. Cek console untuk log '[Classifier]'")
        print("  3. Tunjukkan tangan ke kamera")
        print("\nExpected console output:")
        print("  🤖 [Classifier] Memulai load model...")
        print("  ✅ [Classifier] Model loaded")
        print("  ✅ [Classifier] Semua asset berhasil dimuat!")
    else:
        print("\n❌ Export gagal")


if __name__ == "__main__":
    main()
