#!/usr/bin/env python3
"""
Script to download Indonesian Sign Language (BISINDO) dataset from Kaggle.
Dataset: agungmrf/indonesian-sign-language-bisindo
Size: ~1 GB

Prerequisites:
1. Install kagglehub: pip install kagglehub
2. Kaggle API credentials must be configured:
   - Create account on kaggle.com
   - Go to Account > Create New API Token
   - Save kaggle.json to ~/.kaggle/kaggle.json
   - Set permissions: chmod 600 ~/.kaggle/kaggle.json

Usage:
    python download_bisindo_dataset.py
"""

import os
import shutil
import kagglehub
from pathlib import Path


def download_bisindo_dataset(target_dir="./data/bisindo"):
    """
    Download BISINDO dataset from Kaggle and organize it.
    
    Args:
        target_dir: Directory where dataset should be saved
    """
    print("=" * 60)
    print("BISINDO Dataset Downloader")
    print("=" * 60)
    print(f"Target directory: {target_dir}")
    print("Dataset size: ~1 GB")
    print("This may take several minutes depending on your connection...")
    print()
    
    try:
        # Download latest version
        print("Downloading dataset from Kaggle...")
        path = kagglehub.dataset_download("agungmrf/indonesian-sign-language-bisindo")
        print(f"✓ Dataset downloaded to: {path}")
        print()
        
        # Create target directory
        target_path = Path(target_dir)
        target_path.mkdir(parents=True, exist_ok=True)
        
        # Copy or move files to target directory
        print(f"Organizing dataset to: {target_path.absolute()}")
        
        source_path = Path(path)
        
        # List contents
        files = list(source_path.rglob("*"))
        print(f"Found {len(files)} files/directories")
        
        # Copy files
        for item in source_path.iterdir():
            dest = target_path / item.name
            if item.is_file():
                shutil.copy2(item, dest)
                print(f"  Copied: {item.name}")
            elif item.is_dir():
                shutil.copytree(item, dest, dirs_exist_ok=True)
                print(f"  Copied directory: {item.name}/")
        
        print()
        print("=" * 60)
        print("✓ Dataset successfully downloaded and organized!")
        print("=" * 60)
        print(f"Location: {target_path.absolute()}")
        print()
        print("Next steps:")
        print("1. Explore the dataset structure")
        print("2. Update your data processing scripts to use this path")
        print("3. Add the dataset to .gitignore if not already included")
        
        return str(target_path.absolute())
        
    except Exception as e:
        print(f"✗ Error downloading dataset: {e}")
        print()
        print("Common issues:")
        print("1. Kaggle API not configured - see prerequisites above")
        print("2. Network connection issues")
        print("3. Insufficient disk space (need ~1 GB)")
        raise


if __name__ == "__main__":
    # Download to data/bisindo directory
    download_bisindo_dataset()
