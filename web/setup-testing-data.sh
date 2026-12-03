#!/bin/bash
#
# setup-testing-data.sh
# ---------------------
# Salin gambar referensi dari data/Testing data ke public/testing-data
# agar bisa diakses sebagai static assets di production build.
#
# Script ini OPTIONAL - hanya dijalankan lokal untuk update gambar.
# Untuk deployment, gambar sudah di-commit di public/testing-data/

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SOURCE_DIR="$PROJECT_ROOT/data/Testing data"
TARGET_DIR="$SCRIPT_DIR/public/testing-data"

echo "🖼️  Menyalin gambar testing ke public/testing-data..."

# Cek apakah gambar sudah ada (untuk deployment)
if [ -d "$TARGET_DIR" ] && [ "$(ls -1 "$TARGET_DIR"/*.png 2>/dev/null | wc -l)" -ge 52 ]; then
  echo "✅ Gambar sudah tersedia di $TARGET_DIR ($(ls -1 "$TARGET_DIR"/*.png 2>/dev/null | wc -l) files)"
  exit 0
fi

# Jika source tidak ada (misal di Vercel), skip dengan warning
if [ ! -d "$SOURCE_DIR" ]; then
  echo "⚠️  Folder $SOURCE_DIR tidak ditemukan!"
  echo "   Jika ini di CI/CD, pastikan gambar sudah di-commit di public/testing-data/"
  echo "   Jika lokal, download dataset dulu: cd .. && ./setup_dataset.sh"
  
  # Cek apakah ada gambar yang sudah di-commit
  if [ -d "$TARGET_DIR" ] && [ "$(ls -1 "$TARGET_DIR"/*.png 2>/dev/null | wc -l)" -gt 0 ]; then
    COUNT=$(ls -1 "$TARGET_DIR"/*.png 2>/dev/null | wc -l | tr -d ' ')
    echo "✅ Menggunakan gambar yang sudah ada: $COUNT files"
    exit 0
  fi
  
  exit 1
fi

# Buat folder target
mkdir -p "$TARGET_DIR"

# Salin semua file PNG
cp -f "$SOURCE_DIR"/*.png "$TARGET_DIR/" 2>/dev/null || {
  echo "⚠️  Tidak ada file PNG di $SOURCE_DIR"
  exit 1
}

COUNT=$(ls -1 "$TARGET_DIR"/*.png 2>/dev/null | wc -l | tr -d ' ')
echo "✅ Berhasil menyalin $COUNT gambar ke $TARGET_DIR"
