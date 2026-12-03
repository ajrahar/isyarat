#!/bin/bash
#
# setup-testing-data.sh
# ---------------------
# Salin gambar referensi dari data/Testing data ke public/testing-data
# agar bisa diakses sebagai static assets di production build.
#
# Run ini sebelum 'npm run build' atau di CI/CD pipeline.

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SOURCE_DIR="$PROJECT_ROOT/data/Testing data"
TARGET_DIR="$SCRIPT_DIR/public/testing-data"

echo "🖼️  Menyalin gambar testing ke public/testing-data..."

if [ ! -d "$SOURCE_DIR" ]; then
  echo "❌ Folder $SOURCE_DIR tidak ditemukan!"
  echo "   Download dataset dulu: npm run download-dataset"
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
