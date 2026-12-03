# 🔧 Troubleshooting Guide

## Gambar Referensi Tidak Muncul di Kamus/Latihan

### Gejala
- Halaman Kamus menampilkan huruf tapi tidak ada gambar
- Halaman Latihan tidak menampilkan referensi gambar
- Browser console menampilkan error 404 untuk `/testing-data/*.png`

### Penyebab
Gambar referensi tidak ada di `public/testing-data/` atau tidak ter-commit ke Git.

### Solusi (Deployment/Production)

#### 1. Verifikasi Gambar Sudah Di-Commit

```bash
# Cek apakah gambar sudah ada di public
ls web/public/testing-data/*.png | wc -l
# Harus ada 52 files
```

Jika file tidak ada (sangat jarang terjadi), download dataset dan copy:
```bash
cd ..
./setup_dataset.sh
cd web
./setup-testing-data.sh
```

#### 2. Run Setup Script

```bash
# Dari folder web/
./setup-testing-data.sh
```

Output yang diharapkan:
```
🖼️  Menyalin gambar testing ke public/testing-data...
✅ Berhasil menyalin 52 gambar ke /path/to/web/public/testing-data
```

#### 3. Verifikasi File Tersalin

```bash
# Cek file di public
ls public/testing-data/*.png | wc -l
# Harus ada 52 files

# Cek ukuran
du -sh public/testing-data/
# Harus sekitar 1.3M
```

#### 4. Rebuild Aplikasi

```bash
npm run build
```

Build command otomatis menjalankan setup-testing-data.sh

#### 5. Verifikasi di Dist

```bash
ls dist/testing-data/*.png | wc -l
# Harus ada 52 files
```

#### 6. Test Lokal

```bash
npm run preview
```

Buka http://localhost:4173 dan cek:
- Halaman Kamus - harus ada gambar untuk setiap huruf
- Halaman Latihan - harus ada referensi gambar

---

## Masalah Lain

### Vercel Build Error: Dataset Folder Not Found

**Gejala:** Build di Vercel gagal dengan error:
```
❌ Folder /vercel/path0/data/Testing data tidak ditemukan!
```

**Penyebab:** Old version of setup script mencari dataset yang tidak ada di Vercel.

**Solusi:**
1. Pastikan menggunakan versi script terbaru (sudah check gambar yang ada dulu)
2. Verifikasi gambar sudah di-commit:
   ```bash
   ls web/public/testing-data/*.png | wc -l  # Harus 52
   ```
3. Jika belum, commit gambar:
   ```bash
   git add web/public/testing-data/
   git commit -m "Add reference images for deployment"
   git push
   ```
4. Re-deploy di Vercel

---

### Camera Tidak Berfungsi

**Gejala:** Video tidak muncul, error "Camera access denied"

**Solusi:**
1. Pastikan menggunakan HTTPS atau localhost
2. Grant camera permission di browser
3. Coba browser lain (Chrome recommended)
4. Cek browser console untuk error

### Model Loading Error

**Gejala:** Console error: "Failed to load model"

**Solusi:**
1. Cek file model ada:
   ```bash
   ls public/model_kaggle/
   # Harus ada: model.json dan group1-shard1of1.bin
   ```
2. Clear browser cache
3. Hard refresh (Cmd+Shift+R)

### Build Error

**Gejala:** `npm run build` gagal

**Solusi:**
```bash
# Hapus node_modules dan rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Dev Server Tidak Bisa Diakses

**Gejala:** `npm run dev` jalan tapi tidak bisa dibuka

**Solusi:**
1. Cek port 5173 tidak dipakai:
   ```bash
   lsof -i :5173
   ```
2. Kill process jika ada:
   ```bash
   kill -9 <PID>
   ```
3. Restart dev server

---

## Debug Checklist

Gunakan checklist ini untuk debug sistematis:

### Pre-Build
- [ ] Dataset downloaded: `ls ../data/"Testing data"`
- [ ] Setup script exists: `ls setup-testing-data.sh`
- [ ] Script executable: `ls -l setup-testing-data.sh` (harus ada 'x')

### Build Time
- [ ] Setup script runs: `./setup-testing-data.sh`
- [ ] 52 files copied to `public/testing-data/`
- [ ] Build succeeds: `npm run build`
- [ ] 52 files in `dist/testing-data/`

### Runtime
- [ ] Dev server starts: `npm run dev`
- [ ] Can access http://localhost:5173
- [ ] Camera permission granted
- [ ] Model loads (check console)
- [ ] Images show in Kamus page
- [ ] Images show in Latihan page

---

## Quick Commands

### Reset Everything
```bash
# Clean build
rm -rf dist node_modules package-lock.json

# Fresh install
npm install

# Setup images and build
./setup-testing-data.sh
npm run build

# Test
npm run preview
```

### Check File Counts
```bash
# Should be 52 each
ls public/testing-data/*.png | wc -l
ls dist/testing-data/*.png | wc -l
```

### View Setup Script
```bash
cat setup-testing-data.sh
```

---

## Still Having Issues?

1. **Check browser console** - Look for specific error messages
2. **Check network tab** - See which files are 404
3. **Verify paths** - Make sure paths in code match actual files
4. **Test with simple HTTP server**:
   ```bash
   python3 -m http.server 8000 --directory dist
   ```
5. **Compare with working build** - Check if another machine works

---

## Contact

Jika masih ada masalah, buka issue di GitHub atau contact maintainer.
