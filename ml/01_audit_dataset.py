"""
01_audit_dataset.py
-------------------
Audit dataset gambar tangan BISINDO.

Cara pakai:
    python 01_audit_dataset.py ../data/Training\ data
    python 01_audit_dataset.py ../data/Testing\ data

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

    # Kumpulkan semua file gambar secara rekursif
    files = [p for p in root.rglob("*") if p.suffix.lower() in IMAGE_EXTS]

    if not files:
        print(f"[WARN] Tidak ada gambar di {root}")
        return

    print(f"\n{'='*50}")
    print(f"Dataset  : {root.resolve()}")
    print(f"Total    : {len(files)} gambar")
    print(f"{'='*50}")

    # Hitung per huruf (nama file diawali huruf, misal A-01.png → kelas A)
    # Strategi: ambil huruf pertama dari nama file (uppercase)
    per_class: Counter = Counter()
    for p in files:
        label = p.stem.split("-")[0].upper()   # "A-01" → "A"
        per_class[label] += 1

    print(f"\n{'Huruf':<10} {'Jumlah':>8}")
    print("-" * 20)
    for label in sorted(per_class):
        bar = "█" * per_class[label]
        print(f"{label:<10} {per_class[label]:>8}  {bar}")

    print(f"\nTotal kelas : {len(per_class)}")
    print(f"Rata-rata   : {len(files)/len(per_class):.1f} gambar/kelas")

    # Peringatan jika ada kelas dengan sampel sangat sedikit
    min_label = min(per_class, key=per_class.get)
    max_label = max(per_class, key=per_class.get)
    print(f"Minimum     : {per_class[min_label]} ({min_label})")
    print(f"Maksimum    : {per_class[max_label]} ({max_label})")

    if per_class[min_label] < 2:
        print("\n[WARN] Ada kelas dengan < 2 sampel. Pertimbangkan menambah data.")


if __name__ == "__main__":
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("../data/Training data")
    audit(folder)
