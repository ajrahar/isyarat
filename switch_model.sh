#!/bin/bash

# Script untuk beralih antara model original dan Kaggle
# Usage: ./switch_model.sh [original|kaggle]

set -e

MODEL_TYPE="${1:-kaggle}"

echo "=============================================="
echo "Model Switcher for BISINDO Web App"
echo "=============================================="
echo ""

if [[ "$MODEL_TYPE" != "original" && "$MODEL_TYPE" != "kaggle" ]]; then
    echo "❌ Invalid model type: $MODEL_TYPE"
    echo ""
    echo "Usage: ./switch_model.sh [original|kaggle]"
    echo "  original - Use original small dataset model"
    echo "  kaggle   - Use Kaggle large dataset model (recommended)"
    exit 1
fi

WEB_PUBLIC="web/public"

if [ ! -d "$WEB_PUBLIC" ]; then
    echo "❌ Web public folder not found: $WEB_PUBLIC"
    exit 1
fi

if [ "$MODEL_TYPE" = "kaggle" ]; then
    echo "Switching to Kaggle model (91.3% accuracy)..."
    echo ""
    
    # Check if Kaggle model exists
    if [ ! -d "$WEB_PUBLIC/model_kaggle" ]; then
        echo "❌ Kaggle model not found!"
        echo "   Please run training first:"
        echo "   cd ml && source .venv/bin/activate"
        echo "   python 03_train_eval_kaggle.py"
        exit 1
    fi
    
    # Backup original if exists
    if [ -d "$WEB_PUBLIC/model" ] && [ ! -L "$WEB_PUBLIC/model" ]; then
        echo "📦 Backing up original model to model_original/"
        mv "$WEB_PUBLIC/model" "$WEB_PUBLIC/model_original"
    fi
    
    # Remove symlink if exists
    if [ -L "$WEB_PUBLIC/model" ]; then
        rm "$WEB_PUBLIC/model"
    fi
    
    # Create symlink
    cd "$WEB_PUBLIC"
    ln -sf model_kaggle model
    cd ../..
    
    # Copy support files
    if [ -f "$WEB_PUBLIC/labels_kaggle.json" ]; then
        cp "$WEB_PUBLIC/labels_kaggle.json" "$WEB_PUBLIC/labels.json"
        echo "✓ labels.json updated"
    fi
    
    if [ -f "$WEB_PUBLIC/scaler_params_kaggle.json" ]; then
        cp "$WEB_PUBLIC/scaler_params_kaggle.json" "$WEB_PUBLIC/scaler_params.json"
        echo "✓ scaler_params.json updated"
    fi
    
    echo ""
    echo "✅ Switched to Kaggle model!"
    echo "   Accuracy: 91.3%"
    echo "   Dataset: 7,526 samples"
    
elif [ "$MODEL_TYPE" = "original" ]; then
    echo "Switching to original model..."
    echo ""
    
    # Remove symlink
    if [ -L "$WEB_PUBLIC/model" ]; then
        rm "$WEB_PUBLIC/model"
    fi
    
    # Restore original
    if [ -d "$WEB_PUBLIC/model_original" ]; then
        mv "$WEB_PUBLIC/model_original" "$WEB_PUBLIC/model"
        echo "✓ Original model restored"
    else
        echo "⚠️  Original model backup not found"
        echo "   Model folder will need to be created manually"
    fi
    
    echo ""
    echo "✅ Switched to original model!"
fi

echo ""
echo "=============================================="
echo "Current Model Status"
echo "=============================================="
ls -lh "$WEB_PUBLIC/model" 2>/dev/null || echo "⚠️  Model folder not found"
echo ""
echo "To start web server:"
echo "  cd web && npm run dev"
