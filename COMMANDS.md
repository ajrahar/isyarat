# Quick Commands Cheat Sheet

## 🎯 Most Common Commands

### Switch to Kaggle Model (Recommended)
```bash
./switch_model.sh kaggle
```

### Start Web App
```bash
cd web
npm run dev
# Open http://localhost:5173
```

### View Training Results
```bash
# Text report
cat ml/artifacts/report_kaggle.txt

# Confusion matrix (macOS)
open ml/artifacts/confusion_matrix_kaggle.png

# Model files
ls -lh web/public/model_kaggle/
```

---

## 📊 Dataset Commands

### Audit Dataset
```bash
cd ml
python3 01_audit_kaggle.py ../data/bisindo/bisindo/images/train
python3 01_audit_kaggle.py ../data/bisindo/bisindo/images/val
```

### Count Images
```bash
find data/bisindo/bisindo/images/train -name "*.jpg" | wc -l
find data/bisindo/bisindo/images/val -name "*.jpg" | wc -l
```

---

## 🤖 ML Pipeline Commands

### Full Training Pipeline
```bash
cd ml

# Activate environment
source .venv/bin/activate

# 1. Audit
python 01_audit_kaggle.py ../data/bisindo/bisindo/images/train

# 2. Extract landmarks (5-10 min)
python 02_extract_landmarks_kaggle.py

# 3. Train model (5-10 min)
python 03_train_eval_kaggle.py

# Deactivate
deactivate
```

### Export to TensorFlow.js
```bash
cd /Users/macbookpro/Projects/Python/isyarat

# Activate export environment
source ml/.venv-export/bin/activate

# Convert model
tensorflowjs_converter \
  --input_format=tf_saved_model \
  ml/models/mlp_kaggle_savedmodel \
  web/public/model_kaggle

# Deactivate
deactivate
```

### Individual Steps

**Extract Landmarks Only:**
```bash
cd ml && source .venv/bin/activate
python 02_extract_landmarks_kaggle.py
deactivate
```

**Train Only (if landmarks exist):**
```bash
cd ml && source .venv/bin/activate
python 03_train_eval_kaggle.py
deactivate
```

---

## 📁 File Locations

### Dataset
```bash
data/bisindo/bisindo/images/train/  # Training images
data/bisindo/bisindo/images/val/    # Validation images
```

### ML Artifacts
```bash
ml/artifacts/landmarks_kaggle.npz          # Extracted landmarks
ml/artifacts/labels.json                   # Class labels
ml/artifacts/scaler_params.json            # Normalization
ml/artifacts/report_kaggle.txt             # Training report
ml/artifacts/confusion_matrix_kaggle.png   # Confusion matrix
```

### Models
```bash
ml/models/mlp_kaggle.keras               # Keras model
ml/models/mlp_kaggle_savedmodel/         # SavedModel
```

### Web Ready
```bash
web/public/model_kaggle/model.json       # TF.js model
web/public/labels_kaggle.json            # Labels
web/public/scaler_params_kaggle.json     # Scaler
```

---

## 🔧 Development Commands

### Web Development
```bash
cd web

# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Python Environment Setup
```bash
cd ml

# Create virtual environments
python3.11 -m venv .venv
python3.11 -m venv .venv-export

# Install dependencies
source .venv/bin/activate
pip install -r requirements.txt
deactivate

source .venv-export/bin/activate
pip install tensorflowjs
deactivate
```

---

## 🔍 Inspection Commands

### Check Model Info
```bash
# TF.js model structure
cat web/public/model_kaggle/model.json | python3 -m json.tool | head -50

# Model size
du -sh web/public/model_kaggle/
ls -lh web/public/model_kaggle/*

# Labels
cat web/public/labels_kaggle.json
```

### Check Dataset Stats
```bash
# Per-letter count
for letter in {A..Z}; do
  count=$(find data/bisindo/bisindo/images/train/$letter -name "*.jpg" | wc -l)
  echo "$letter: $count"
done
```

### Check Landmarks
```bash
cd ml
python3 -c "
import numpy as np
data = np.load('artifacts/landmarks_kaggle.npz', allow_pickle=True)
print(f'X shape: {data[\"X\"].shape}')
print(f'y shape: {data[\"y\"].shape}')
print(f'Labels: {list(data[\"labels\"])}')
"
```

---

## 🧹 Cleanup Commands

### Remove Generated Files (Use with Caution!)
```bash
# Remove landmarks (can regenerate)
rm ml/artifacts/landmarks_kaggle.npz

# Remove models (can retrain)
rm -rf ml/models/mlp_kaggle*

# Remove web model (can re-export)
rm -rf web/public/model_kaggle/

# Remove reports
rm ml/artifacts/report_kaggle.txt
rm ml/artifacts/confusion_matrix_kaggle.png
```

### Clean Build Artifacts
```bash
# Python cache
find . -type d -name "__pycache__" -exec rm -rf {} +
find . -name "*.pyc" -delete

# Node modules (can reinstall)
rm -rf web/node_modules/
rm -rf web/dist/
```

---

## 🚀 Deployment Commands

### Build for Production
```bash
cd web
npm run build

# Test production build locally
npm run preview
```

### Deploy to Vercel (if connected)
```bash
cd web
vercel --prod
```

---

## 📊 Performance Analysis

### View Detailed Report
```bash
cat ml/artifacts/report_kaggle.txt | grep -A 30 "Per-Class Report"
```

### Check Top/Bottom Performers
```bash
# Top 5 accuracy
cat ml/artifacts/report_kaggle.txt | grep -E "^\s+[A-Z]" | sort -k3 -nr | head -5

# Bottom 5 accuracy  
cat ml/artifacts/report_kaggle.txt | grep -E "^\s+[A-Z]" | sort -k3 -nr | tail -5
```

---

## 🔄 Switch Between Models

### Use Kaggle Model (New)
```bash
./switch_model.sh kaggle
```

### Use Original Model (Old)
```bash
./switch_model.sh original
```

### Check Current Model
```bash
ls -lh web/public/model/
readlink web/public/model/  # If symlink
```

---

## 🆘 Troubleshooting Commands

### Check Python Packages
```bash
cd ml
source .venv/bin/activate
pip list | grep -E "(tensorflow|mediapipe|numpy|opencv)"
deactivate
```

### Verify MediaPipe Model
```bash
ls -lh ml/hand_landmarker.task
# Should be ~7.8 MB
```

### Test Model Loading (Python)
```bash
cd ml && source .venv/bin/activate
python3 -c "
import tensorflow as tf
model = tf.keras.models.load_model('models/mlp_kaggle.keras')
print('Model loaded successfully!')
model.summary()
"
deactivate
```

### Test Model Loading (TF.js - in browser console)
```javascript
const model = await tf.loadLayersModel('/model_kaggle/model.json');
console.log('Model loaded!', model);
```

---

## 📝 Git Commands (If Using Git)

### Stage Training Results
```bash
git add ml/artifacts/report_kaggle.txt
git add ml/artifacts/confusion_matrix_kaggle.png
git add web/public/model_kaggle/
git add web/public/labels_kaggle.json
git add web/public/scaler_params_kaggle.json
```

### Commit
```bash
git commit -m "Add Kaggle model with 91.3% accuracy"
```

### Check What's Ignored
```bash
cat .gitignore | grep -v "^#" | grep -v "^$"
```

---

## 🎓 Learning Commands

### Open Documentation
```bash
# macOS
open TRAINING_SUMMARY.md
open MODEL_COMPARISON.md
open DATASET.md

# View in terminal
cat TRAINING_SUMMARY.md | less
```

### Interactive Python (Jupyter)
```bash
cd ml
source .venv/bin/activate
jupyter lab
# Then open notebooks in browser
```

---

## 💾 Backup Commands

### Backup Important Files
```bash
# Create backup directory
mkdir -p backups/$(date +%Y%m%d)

# Backup models
cp -r ml/models/mlp_kaggle* backups/$(date +%Y%m%d)/

# Backup artifacts
cp ml/artifacts/landmarks_kaggle.npz backups/$(date +%Y%m%d)/
cp ml/artifacts/report_kaggle.txt backups/$(date +%Y%m%d)/
```

### Restore from Backup
```bash
# List backups
ls -lh backups/

# Restore specific backup
cp -r backups/YYYYMMDD/mlp_kaggle* ml/models/
```

---

**Save this file for quick reference! 📌**
