# Quick Start Guide - BISINDO Dataset

## 🚀 Download Dataset dalam 3 Langkah

### 1️⃣ Setup Kaggle API
```bash
# Install kagglehub
pip3 install kagglehub

# Setup credentials
mkdir -p ~/.kaggle
# Download kaggle.json dari https://www.kaggle.com/account
mv ~/Downloads/kaggle.json ~/.kaggle/
chmod 600 ~/.kaggle/kaggle.json
```

### 2️⃣ Download Dataset
```bash
# Metode 1: Script otomatis (rekomendasi)
./setup_dataset.sh

# Metode 2: Python manual
python3 download_bisindo_dataset.py
```

### 3️⃣ Verifikasi
```bash
ls -la data/bisindo/
# Harus ada folder Training data dan Testing data
```

## 📦 Apa yang Akan Diunduh?

- **Ukuran:** ~1 GB
- **Sumber:** Kaggle - agungmrf/indonesian-sign-language-bisindo
- **Format:** Gambar PNG untuk alfabet A-Z BISINDO
- **Lokasi:** `data/bisindo/`

## ⚡ Troubleshooting Cepat

### Error: "Could not find kaggle.json"
```bash
# Pastikan file ada dan permission benar
ls -la ~/.kaggle/kaggle.json
chmod 600 ~/.kaggle/kaggle.json
```

### Error: "403 Forbidden"
1. Login ke kaggle.com
2. Accept dataset terms jika diminta
3. Generate API token baru

### Error: "No module named 'kagglehub'"
```bash
pip3 install kagglehub
```

## 📖 Dokumentasi Lengkap

- **Dataset detail:** [DATASET.md](DATASET.md)
- **Setup Mac lengkap:** [Tech-Doc-Running-Locally-Mac.md](Tech-Doc-Running-Locally-Mac.md)

## 🔄 Update Requirements

Jangan lupa install dependencies di ML environment:

```bash
cd ml
source .venv/bin/activate
pip install kagglehub
# Atau
pip install -r requirements.txt
```

## 🎯 Langkah Selanjutnya

Setelah dataset terunduh:

1. ✅ Audit dataset:
   ```bash
   cd ml
   source .venv/bin/activate
   python 01_audit_dataset.py ../data/bisindo
   ```

2. ✅ Extract landmarks:
   ```bash
   python 02_extract_landmarks.py
   ```

3. ✅ Train model:
   ```bash
   python 03_train_eval.py
   ```

Happy coding! 🎉
