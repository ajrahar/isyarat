#!/bin/bash

# Setup script for downloading BISINDO dataset
# This script will guide you through the setup process

set -e

echo "=============================================="
echo "BISINDO Dataset Setup"
echo "=============================================="
echo ""

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✓ Python3 found: $(python3 --version)"
echo ""

# Check if kagglehub is installed
echo "Checking for kagglehub package..."
if ! python3 -c "import kagglehub" 2>/dev/null; then
    echo "⚠️  kagglehub not found. Installing..."
    pip3 install kagglehub
    echo "✓ kagglehub installed"
else
    echo "✓ kagglehub already installed"
fi
echo ""

# Check for Kaggle credentials
KAGGLE_CONFIG="$HOME/.kaggle/kaggle.json"
if [ ! -f "$KAGGLE_CONFIG" ]; then
    echo "❌ Kaggle API credentials not found!"
    echo ""
    echo "Please follow these steps:"
    echo "1. Go to https://www.kaggle.com/account"
    echo "2. Click 'Create New API Token'"
    echo "3. Download kaggle.json"
    echo "4. Run these commands:"
    echo "   mkdir -p ~/.kaggle"
    echo "   mv ~/Downloads/kaggle.json ~/.kaggle/"
    echo "   chmod 600 ~/.kaggle/kaggle.json"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo "✓ Kaggle credentials found"
echo ""

# Check permissions
if [ "$(stat -f '%A' "$KAGGLE_CONFIG" 2>/dev/null || stat -c '%a' "$KAGGLE_CONFIG")" != "600" ]; then
    echo "⚠️  Fixing kaggle.json permissions..."
    chmod 600 "$KAGGLE_CONFIG"
    echo "✓ Permissions fixed"
fi

echo ""
echo "=============================================="
echo "Ready to download dataset (~1 GB)"
echo "=============================================="
echo ""
read -p "Press Enter to start download (or Ctrl+C to cancel)..."
echo ""

# Run the download script
python3 download_bisindo_dataset.py

echo ""
echo "=============================================="
echo "Setup complete!"
echo "=============================================="
echo ""
echo "Next steps:"
echo "1. Check DATASET.md for dataset information"
echo "2. Update your ML scripts to use the new dataset path"
echo "3. Start training your model!"
