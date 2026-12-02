# Dataset BISINDO

## Overview
Dataset Indonesian Sign Language (BISINDO) dari Kaggle untuk melatih model pengenalan bahasa isyarat.

**Dataset:** [agungmrf/indonesian-sign-language-bisindo](https://www.kaggle.com/datasets/agungmrf/indonesian-sign-language-bisindo)  
**Ukuran:** ~1 GB  
**Format:** Gambar PNG

## Setup

### 1. Install Dependencies
```bash
pip install kagglehub
```

### 2. Configure Kaggle API
Anda memerlukan API credentials dari Kaggle:

1. Buat akun di [kaggle.com](https://www.kaggle.com) jika belum punya
2. Pergi ke **Account** → **Create New API Token**
3. Download file `kaggle.json`
4. Pindahkan ke folder yang tepat:
   ```bash
   mkdir -p ~/.kaggle
   mv ~/Downloads/kaggle.json ~/.kaggle/
   chmod 600 ~/.kaggle/kaggle.json
   ```

### 3. Download Dataset
Jalankan script download:
```bash
python download_bisindo_dataset.py
```

Script ini akan:
- Mengunduh dataset (~1 GB) dari Kaggle
- Menyimpan ke folder `data/bisindo/`
- Mengorganisir struktur file

**Estimasi waktu:** 5-15 menit tergantung koneksi internet

## Struktur Dataset

Setelah diunduh, dataset akan tersimpan di:
```
data/bisindo/
├── Training data/      # Data training
│   ├── A-01.png
│   ├── A-02.png
│   └── ...
└── Testing data/       # Data testing
    ├── A-09.png
    ├── A-10.png
    └── ...
```

Dataset berisi gambar bahasa isyarat untuk alfabet A-Z dalam BISINDO (Bahasa Isyarat Indonesia).

## Existing Data

Proyek ini sudah memiliki beberapa data di folder `data/`:
- `data/Training data/` - 104 gambar training
- `data/Testing data/` - 52 gambar testing

Dataset Kaggle akan menambah atau mengganti data yang sudah ada tergantung struktur foldernya.

## Usage in Code

Setelah dataset terunduh, update path di script Anda:

```python
# Path ke dataset BISINDO
TRAIN_DIR = "data/bisindo/Training data"
TEST_DIR = "data/bisindo/Testing data"

# Atau jika menggabungkan dengan data existing:
TRAIN_DIR = "data/Training data"
TEST_DIR = "data/Testing data"
```

## Notes

- Dataset sudah masuk `.gitignore` (tidak akan di-commit ke Git)
- Pastikan ada ruang disk minimal 1.5 GB
- Backup data existing jika perlu sebelum mendownload
- Dataset ini untuk penggunaan edukatif/research

## Troubleshooting

**Error: "Could not find kaggle.json"**
- Pastikan file `~/.kaggle/kaggle.json` ada dan memiliki permissions yang benar

**Error: "403 Forbidden"**
- Login ke kaggle.com
- Accept terms and conditions dataset jika diminta
- Generate API token baru

**Error: "Insufficient disk space"**
- Pastikan ada minimal 1.5 GB ruang kosong

## Alternative Manual Download

Jika script tidak bekerja, Anda bisa download manual:
1. Kunjungi: https://www.kaggle.com/datasets/agungmrf/indonesian-sign-language-bisindo
2. Klik "Download" button
3. Extract ke folder `data/bisindo/`
