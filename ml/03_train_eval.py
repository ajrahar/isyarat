"""
03_train_eval.py
-----------------
Training dan evaluasi model klasifikasi BISINDO dari landmark tangan.

Input  : artifacts/landmarks.npz
Output : models/mlp_model.keras        — model MLP terbaik
         models/mlp_savedmodel/        — format SavedModel untuk ekspor TF.js
         artifacts/labels.json         — daftar kelas
         artifacts/scaler_params.json  — parameter normalisasi (mean, std)
         artifacts/report.txt          — laporan akurasi per huruf
         artifacts/confusion_matrix.png

Model yang dibandingkan:
  - K-Nearest Neighbors (KNN)
  - Random Forest
  - MLP (Neural Network kecil via Keras/TensorFlow) ← disimpan untuk web

Cara pakai:
    python 03_train_eval.py
"""

import json
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")          # render tanpa GUI (aman di semua OS)
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, classification_report, confusion_matrix
)

import tensorflow as tf
from tensorflow import keras

# ── Path ─────────────────────────────────────────────────────────────────────
NPZ_PATH    = Path("artifacts/landmarks.npz")
MODELS_DIR  = Path("models")
ARTS_DIR    = Path("artifacts")
MODELS_DIR.mkdir(exist_ok=True)
ARTS_DIR.mkdir(exist_ok=True)

RANDOM_STATE = 42


# ─────────────────────────────────────────────────────────────────────────────
# 1. Muat data
# ─────────────────────────────────────────────────────────────────────────────
def load_data():
    if not NPZ_PATH.exists():
        raise FileNotFoundError(
            f"{NPZ_PATH} tidak ada. Jalankan 02_extract_landmarks.py terlebih dahulu."
        )
    data   = np.load(str(NPZ_PATH), allow_pickle=True)
    X      = data["X"].astype("float32")
    y      = data["y"].astype("int64")
    labels = list(data["labels"])
    print(f"Data dimuat  : X{X.shape}, y{y.shape}, {len(labels)} kelas")
    return X, y, labels


# ─────────────────────────────────────────────────────────────────────────────
# 2. Normalisasi (StandardScaler)
# ─────────────────────────────────────────────────────────────────────────────
def fit_scaler(X_train: np.ndarray) -> tuple[StandardScaler, dict]:
    scaler = StandardScaler()
    scaler.fit(X_train)
    params = {
        "mean": scaler.mean_.tolist(),
        "std":  scaler.scale_.tolist(),
    }
    return scaler, params


# ─────────────────────────────────────────────────────────────────────────────
# 3. Model sklearn (KNN, RF)
# ─────────────────────────────────────────────────────────────────────────────
def eval_sklearn(X_tr, y_tr, X_te, y_te, labels):
    results = {}

    # KNN
    knn = KNeighborsClassifier(n_neighbors=3)
    knn.fit(X_tr, y_tr)
    acc_knn = accuracy_score(y_te, knn.predict(X_te))
    results["KNN (k=3)"] = acc_knn
    print(f"  KNN k=3 accuracy : {acc_knn:.4f}")

    # Random Forest
    rf = RandomForestClassifier(n_estimators=200, random_state=RANDOM_STATE)
    rf.fit(X_tr, y_tr)
    acc_rf = accuracy_score(y_te, rf.predict(X_te))
    results["Random Forest"] = acc_rf
    print(f"  RF accuracy      : {acc_rf:.4f}")

    return results


# ─────────────────────────────────────────────────────────────────────────────
# 4. MLP (Keras)
# ─────────────────────────────────────────────────────────────────────────────
def build_mlp(input_dim: int, num_classes: int) -> keras.Model:
    """
    Arsitektur MLP ringan:
      Input (63) → Dense(128, ReLU) → Dropout(0.3)
                 → Dense(64,  ReLU) → Dropout(0.3)
                 → Dense(num_classes, Softmax)

    Kecil dengan sengaja: dataset hanya ~100 sampel, model besar akan overfit.
    """
    model = keras.Sequential([
        keras.layers.Input(shape=(input_dim,)),
        keras.layers.Dense(128, activation="relu"),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(64, activation="relu"),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(num_classes, activation="softmax"),
    ], name="bisindo_mlp")
    model.compile(
        optimizer=keras.optimizers.Adam(1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def train_mlp(X_tr, y_tr, X_te, y_te, labels):
    num_classes = len(labels)
    model = build_mlp(X_tr.shape[1], num_classes)
    model.summary()

    # Early stopping supaya tidak overfit dengan data kecil
    cb = keras.callbacks.EarlyStopping(
        monitor="val_accuracy", patience=20, restore_best_weights=True
    )

    history = model.fit(
        X_tr, y_tr,
        validation_data=(X_te, y_te),
        epochs=200,
        batch_size=16,
        callbacks=[cb],
        verbose=1,
    )

    # ── Simpan grafik training ───────────────────────────────────────────────
    fig, axes = plt.subplots(1, 2, figsize=(10, 4))
    axes[0].plot(history.history["accuracy"],     label="train")
    axes[0].plot(history.history["val_accuracy"], label="val")
    axes[0].set_title("Accuracy")
    axes[0].legend()
    axes[1].plot(history.history["loss"],     label="train")
    axes[1].plot(history.history["val_loss"], label="val")
    axes[1].set_title("Loss")
    axes[1].legend()
    fig.tight_layout()
    fig.savefig(str(ARTS_DIR / "training_history.png"), dpi=100)
    plt.close(fig)
    print(f"  Grafik training → artifacts/training_history.png")

    return model


# ─────────────────────────────────────────────────────────────────────────────
# 5. Laporan & confusion matrix
# ─────────────────────────────────────────────────────────────────────────────
def save_report(model, X_te, y_te, labels, sklearn_results):
    y_pred = np.argmax(model.predict(X_te, verbose=0), axis=1)
    acc    = accuracy_score(y_te, y_pred)

    report_lines = [
        "=" * 60,
        "LAPORAN EVALUASI — BISINDO MLP",
        "=" * 60,
        f"\nMLP Test Accuracy : {acc:.4f}",
        "\n--- Perbandingan Model ---",
    ]
    for name, a in sklearn_results.items():
        report_lines.append(f"  {name:<20s}: {a:.4f}")
    report_lines.append(f"  {'MLP':<20s}: {acc:.4f}")

    report_lines += [
        "\n--- Classification Report (MLP) ---",
        classification_report(y_te, y_pred, target_names=labels, zero_division=0),
    ]

    report_text = "\n".join(report_lines)
    print(report_text)
    (ARTS_DIR / "report.txt").write_text(report_text)
    print(f"  Laporan → artifacts/report.txt")

    # Confusion matrix
    cm = confusion_matrix(y_te, y_pred)
    fig, ax = plt.subplots(figsize=(12, 10))
    im = ax.imshow(cm, cmap="Blues")
    ax.set_xticks(range(len(labels))); ax.set_xticklabels(labels, rotation=45, ha="right")
    ax.set_yticks(range(len(labels))); ax.set_yticklabels(labels)
    ax.set_xlabel("Prediksi"); ax.set_ylabel("Aktual")
    ax.set_title("Confusion Matrix — MLP")
    plt.colorbar(im, ax=ax)
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            if cm[i, j] > 0:
                ax.text(j, i, str(cm[i, j]), ha="center", va="center",
                        color="white" if cm[i, j] > cm.max() / 2 else "black",
                        fontsize=8)
    fig.tight_layout()
    fig.savefig(str(ARTS_DIR / "confusion_matrix.png"), dpi=100)
    plt.close(fig)
    print(f"  Confusion matrix → artifacts/confusion_matrix.png")


# ─────────────────────────────────────────────────────────────────────────────
# Main
# ─────────────────────────────────────────────────────────────────────────────
def main():
    X, y, labels = load_data()

    # Jika data terlalu sedikit untuk split 80/20, pakai semua untuk training
    # dan evaluasi di set yang sama (overfitting warning akan muncul)
    n_classes = len(np.unique(y))
    min_per_class = min(np.bincount(y))
    # Stratified split needs at least 1 sample per class in the test set.
    # With 0.2 split, test size = floor(0.2 * n_samples). If that's smaller
    # than n_classes, raise test_size to n_classes (1 per class minimum).
    n_test_needed = max(int(len(X) * 0.2), n_classes)
    if min_per_class < 2:
        print("[WARN] Beberapa kelas hanya 1 sampel — split stratified tidak mungkin.")
        print("       Menggunakan seluruh data sebagai train DAN test.")
        X_tr, X_te, y_tr, y_te = X, X, y, y
    elif n_test_needed >= len(X):
        print("[WARN] Dataset terlalu kecil untuk split yang bermakna.")
        print("       Menggunakan seluruh data sebagai train DAN test.")
        X_tr, X_te, y_tr, y_te = X, X, y, y
    else:
        X_tr, X_te, y_tr, y_te = train_test_split(
            X, y, test_size=n_test_needed, stratify=y, random_state=RANDOM_STATE
        )

    print(f"Train: {len(X_tr)}, Test: {len(X_te)}")

    # Normalisasi (fit hanya di train)
    scaler, scaler_params = fit_scaler(X_tr)
    X_tr_sc = scaler.transform(X_tr).astype("float32")
    X_te_sc = scaler.transform(X_te).astype("float32")

    # Simpan parameter scaler untuk web
    with open(ARTS_DIR / "scaler_params.json", "w") as f:
        json.dump(scaler_params, f, indent=2)
    print(f"  Scaler params → artifacts/scaler_params.json")

    # Simpan labels
    with open(ARTS_DIR / "labels.json", "w") as f:
        json.dump(labels, f)

    print("\n--- Evaluasi sklearn ---")
    sklearn_results = eval_sklearn(X_tr_sc, y_tr, X_te_sc, y_te, labels)

    print("\n--- Training MLP ---")
    model = train_mlp(X_tr_sc, y_tr, X_te_sc, y_te, labels)

    # Simpan model
    model.save(str(MODELS_DIR / "mlp_model.keras"))
    print(f"  Model Keras → models/mlp_model.keras")

    # SavedModel untuk TF.js converter
    model.export(str(MODELS_DIR / "mlp_savedmodel"))
    print(f"  SavedModel  → models/mlp_savedmodel/")

    print("\n--- Laporan ---")
    save_report(model, X_te_sc, y_te, labels, sklearn_results)

    print("\n✓ Selesai. Jalankan 04_export_tfjs.py dengan .venv-export untuk ekspor ke web.")


if __name__ == "__main__":
    main()
