"""
01_audit_kaggle.py
------------------
Audit dataset Kaggle BISINDO yang punya struktur folder per huruf.

Cara pakai:
    python 01_audit_kaggle.py ../data/bisindo/bisindo/images/train
    python 01_audit_kaggle.py ../data/bisindo/bisindo/images/val

Skrip ini TIDAK mengubah file apa pun — hanya membaca dan melaporkan.
"""

import sys
from pathlib import Path
from collections import Counter

# ── ekstensi yang dianggap file gambar ──────────────────────────────────────
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def audit(root: Path) -> None:
    if not root.exists():
        print(f"[ERROR] Folder tidak ditemukan: {root}")
        sys.exit(1)

    # Ambil folder-folder huruf (A, B, C, ...)
    letter_folders = [d for d in root.iterdir() if d.is_dir()]
    
    if not letter_folders:
        print(f"[WARN] Tidak ada subfolder di {root}")
        return

    print(f"\n{'='*60}")
    print(f"Dataset  : {root.resolve()}")
    print(f"{'='*60}")

    per_class = Counter()
    total_files = 0
    
    for folder in sorted(letter_folders):
        label = folder.name.upper()
        files = [f for f in folder.iterdir() 
                if f.is_file() and f.suffix.lower() in IMAGE_EXTS]
        count = len(files)
        per_class[label] = count
        total_files += count

    print(f"Total    : {total_files} gambar")
    print(f"Kelas    : {len(per_class)}\n")
    print(f"{'Huruf':<10} {'Jumlah':>8}  {'Bar'}")
    print("-" * 60)
    
    for label in sorted(per_class):
        bar_length = int(per_class[label] / 10)  # Scale down untuk display
        bar = "█" * bar_length
        print(f"{label:<10} {per_class[label]:>8}  {bar}")

    print(f"\nTotal kelas : {len(per_class)}")
    if per_class:
        avg = total_files / len(per_class)
        print(f"Rata-rata   : {avg:.1f} gambar/kelas")

        # Statistik
        min_label = min(per_class, key=per_class.get)
        max_label = max(per_class, key=per_class.get)
        print(f"Minimum     : {per_class[min_label]} ({min_label})")
        print(f"Maksimum    : {per_class[max_label]} ({max_label})")

        if per_class[min_label] < 10:
            print("\n[WARN] Ada kelas dengan < 10 sampel. Pertimbangkan menambah data.")


if __name__ == "__main__":
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("../data/bisindo/bisindo/images/train")
    audit(folder)
