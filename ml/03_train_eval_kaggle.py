"""
03_train_eval_kaggle.py
-----------------------
Training dan evaluasi model klasifikasi BISINDO dari dataset Kaggle.

Input  : artifacts/landmarks_kaggle.npz
Output : models/mlp_kaggle.keras        — model MLP terbaik
         models/mlp_kaggle_savedmodel/  — format SavedModel untuk ekspor TF.js
         artifacts/labels.json          — daftar kelas
         artifacts/scaler_params.json   — parameter normalisasi (mean, std)
         artifacts/report_kaggle.txt    — laporan akurasi per huruf
         artifacts/confusion_matrix_kaggle.png

Cara pakai:
    python 03_train_eval_kaggle.py
"""

import json
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, classification_report, confusion_matrix
)

import tensorflow as tf
from tensorflow import keras

# ── Path ─────────────────────────────────────────────────────────────────────
NPZ_PATH    = Path("artifacts/landmarks_kaggle.npz")
MODELS_DIR  = Path("models")
ARTS_DIR    = Path("artifacts")
MODELS_DIR.mkdir(exist_ok=True)
ARTS_DIR.mkdir(exist_ok=True)

RANDOM_STATE = 42


def load_data():
    if not NPZ_PATH.exists():
        raise FileNotFoundError(
            f"{NPZ_PATH} tidak ada. Jalankan 02_extract_landmarks_kaggle.py terlebih dahulu."
        )
    data   = np.load(str(NPZ_PATH), allow_pickle=True)
    X      = data["X"].astype("float32")
    y      = data["y"].astype("int64")
    labels = list(data["labels"])
    print(f"Data dimuat  : X{X.shape}, y{y.shape}, {len(labels)} kelas")
    return X, y, labels


def fit_scaler(X_train: np.ndarray) -> tuple[StandardScaler, dict]:
    scaler = StandardScaler()
    scaler.fit(X_train)
    params = {
        "mean": scaler.mean_.tolist(),
        "std":  scaler.scale_.tolist(),
    }
    return scaler, params


def eval_sklearn(X_tr, y_tr, X_te, y_te, labels):
    """Evaluate KNN and Random Forest models."""
    results = {}
    
    print("\n" + "="*60)
    print("Evaluasi Model Sklearn")
    print("="*60)
    
    # KNN
    print("\n1. K-Nearest Neighbors (k=5)")
    knn = KNeighborsClassifier(n_neighbors=5)
    knn.fit(X_tr, y_tr)
    y_pred = knn.predict(X_te)
    acc = accuracy_score(y_te, y_pred)
    print(f"   Akurasi: {acc:.4f}")
    results["KNN"] = acc
    
    # Random Forest
    print("\n2. Random Forest (100 trees)")
    rf = RandomForestClassifier(n_estimators=100, random_state=RANDOM_STATE, n_jobs=-1)
    rf.fit(X_tr, y_tr)
    y_pred = knn.predict(X_te)
    acc = accuracy_score(y_te, y_pred)
    print(f"   Akurasi: {acc:.4f}")
    results["RandomForest"] = acc
    
    return results


def build_mlp(input_dim: int, num_classes: int) -> keras.Model:
    """Build a simple MLP model."""
    model = keras.Sequential([
        keras.layers.Input(shape=(input_dim,)),
        keras.layers.Dense(128, activation="relu", name="hidden1"),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(64, activation="relu", name="hidden2"),
        keras.layers.Dropout(0.2),
        keras.layers.Dense(num_classes, activation="softmax", name="output")
    ])
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )
    
    return model


def train_mlp(X_tr, y_tr, X_te, y_te, labels):
    """Train MLP model."""
    print("\n" + "="*60)
    print("Training MLP (Neural Network)")
    print("="*60)
    
    num_classes = len(labels)
    input_dim = X_tr.shape[1]
    
    model = build_mlp(input_dim, num_classes)
    model.summary()
    
    # Callbacks
    early_stop = keras.callbacks.EarlyStopping(
        monitor="val_loss",
        patience=15,
        restore_best_weights=True,
        verbose=1
    )
    
    reduce_lr = keras.callbacks.ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.5,
        patience=5,
        min_lr=1e-6,
        verbose=1
    )
    
    # Training
    print("\nTraining dimulai...")
    history = model.fit(
        X_tr, y_tr,
        validation_data=(X_te, y_te),
        epochs=100,
        batch_size=32,
        callbacks=[early_stop, reduce_lr],
        verbose=2
    )
    
    # Evaluate
    loss, acc = model.evaluate(X_te, y_te, verbose=0)
    print(f"\nFinal Test Accuracy: {acc:.4f}")
    print(f"Final Test Loss: {loss:.4f}")
    
    # Save model
    keras_path = MODELS_DIR / "mlp_kaggle.keras"
    savedmodel_path = MODELS_DIR / "mlp_kaggle_savedmodel"
    h5_path = MODELS_DIR / "mlp_kaggle.h5"
    
    model.save(str(keras_path))
    print(f"\n✓ Model saved: {keras_path}")
    
    # Save as H5 for compatibility with TensorFlow.js
    model.save(str(h5_path), save_format='h5')
    print(f"✓ H5 model saved: {h5_path}")
    
    # Also save as SavedModel (but use tf.saved_model.save for better compatibility)
    import tensorflow as tf
    tf.saved_model.save(model, str(savedmodel_path))
    print(f"✓ SavedModel exported: {savedmodel_path}")
    
    return model, history, acc


def save_report(model, X_te, y_te, labels, sklearn_results):
    """Generate and save evaluation report."""
    print("\n" + "="*60)
    print("Generating Report")
    print("="*60)
    
    # Predictions
    y_pred = model.predict(X_te, verbose=0)
    y_pred_classes = np.argmax(y_pred, axis=1)
    
    # Classification report
    report = classification_report(y_te, y_pred_classes, target_names=labels, digits=4)
    
    # Confusion matrix
    cm = confusion_matrix(y_te, y_pred_classes)
    
    # Save text report
    report_path = ARTS_DIR / "report_kaggle.txt"
    with open(report_path, "w") as f:
        f.write("="*60 + "\n")
        f.write("BISINDO Classification Report (Kaggle Dataset)\n")
        f.write("="*60 + "\n\n")
        
        f.write("Sklearn Models:\n")
        for name, acc in sklearn_results.items():
            f.write(f"  {name:20s}: {acc:.4f}\n")
        
        f.write("\n" + "="*60 + "\n")
        f.write("MLP Neural Network - Per-Class Report:\n")
        f.write("="*60 + "\n\n")
        f.write(report)
    
    print(f"✓ Text report saved: {report_path}")
    
    # Plot confusion matrix
    fig, ax = plt.subplots(figsize=(12, 10))
    im = ax.imshow(cm, cmap="Blues")
    
    ax.set_xticks(np.arange(len(labels)))
    ax.set_yticks(np.arange(len(labels)))
    ax.set_xticklabels(labels)
    ax.set_yticklabels(labels)
    
    plt.setp(ax.get_xticklabels(), rotation=45, ha="right")
    
    # Add text annotations
    thresh = cm.max() / 2.
    for i in range(len(labels)):
        for j in range(len(labels)):
            text = ax.text(j, i, cm[i, j],
                          ha="center", va="center",
                          color="white" if cm[i, j] > thresh else "black",
                          fontsize=8)
    
    ax.set_title("Confusion Matrix - BISINDO Kaggle Dataset", pad=20)
    ax.set_xlabel("Predicted")
    ax.set_ylabel("Actual")
    fig.colorbar(im, ax=ax)
    
    plt.tight_layout()
    cm_path = ARTS_DIR / "confusion_matrix_kaggle.png"
    plt.savefig(str(cm_path), dpi=150)
    plt.close()
    
    print(f"✓ Confusion matrix saved: {cm_path}")
    
    # Print some stats
    print("\nTop 5 Most Confused Pairs:")
    errors = []
    for i in range(len(labels)):
        for j in range(len(labels)):
            if i != j and cm[i, j] > 0:
                errors.append((labels[i], labels[j], cm[i, j]))
    
    errors.sort(key=lambda x: x[2], reverse=True)
    for actual, pred, count in errors[:5]:
        print(f"  {actual} → {pred}: {count} times")


def main():
    print("="*60)
    print("BISINDO Classification Training (Kaggle Dataset)")
    print("="*60)
    
    # Load data
    X, y, labels = load_data()
    
    # Split data (80/20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )
    
    print(f"Train set: {X_train.shape[0]} samples")
    print(f"Test set:  {X_test.shape[0]} samples")
    
    # Normalize
    print("\nNormalizing features...")
    scaler, scaler_params = fit_scaler(X_train)
    X_train_scaled = scaler.transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Save scaler params
    scaler_path = ARTS_DIR / "scaler_params.json"
    with open(scaler_path, "w") as f:
        json.dump(scaler_params, f, indent=2)
    print(f"✓ Scaler params saved: {scaler_path}")
    
    # Evaluate sklearn models
    sklearn_results = eval_sklearn(X_train_scaled, y_train, X_test_scaled, y_test, labels)
    
    # Train MLP
    model, history, mlp_acc = train_mlp(X_train_scaled, y_train, X_test_scaled, y_test, labels)
    sklearn_results["MLP"] = mlp_acc
    
    # Generate report
    save_report(model, X_test_scaled, y_test, labels, sklearn_results)
    
    print("\n" + "="*60)
    print("Training Complete!")
    print("="*60)
    print(f"\nModel files:")
    print(f"  - models/mlp_kaggle.keras")
    print(f"  - models/mlp_kaggle_savedmodel/")
    print(f"\nArtifacts:")
    print(f"  - artifacts/labels.json")
    print(f"  - artifacts/scaler_params.json")
    print(f"  - artifacts/report_kaggle.txt")
    print(f"  - artifacts/confusion_matrix_kaggle.png")
    print(f"\nNext step: Export to TensorFlow.js")
    print(f"  cd .. && source .venv-export/bin/activate")
    print(f"  tensorflowjs_converter --input_format=tf_saved_model \\")
    print(f"    ml/models/mlp_kaggle_savedmodel \\")
    print(f"    web/public/model")


if __name__ == "__main__":
    main()
