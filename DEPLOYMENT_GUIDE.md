# 🚀 Deployment Guide - GitHub + Vercel

## ✅ Pre-Deployment Checklist

### 1. Files to Include (Already in Git)
- ✅ `web/` folder (React app)
- ✅ `web/public/model_kaggle/` (71KB model)
- ✅ `web/public/labels_kaggle.json`
- ✅ `web/public/scaler_params_kaggle.json`
- ✅ `web/public/hand_landmarker.task` (7.8MB MediaPipe)
- ✅ `web/public/testing-data/` (reference images for Dictionary & Practice)
- ✅ Documentation files (*.md)

**Note:** Reference images in `testing-data/` are automatically copied from `data/Testing data/` during build. Make sure to download the dataset first.

### 2. Files to Exclude (.gitignore)
- ✅ `data/` (1GB dataset - too large)
- ✅ `ml/.venv/` (Python virtual environments)
- ✅ `ml/.venv-export/`
- ✅ `ml/artifacts/*.npz` (landmark files)
- ✅ `web/node_modules/` (will be installed by Vercel)
- ✅ `web/dist/` (build output)

### 3. Important Files for Vercel
- ✅ `web/package.json` (dependencies)
- ✅ `web/vite.config.js` (build config)
- ✅ All source files in `web/src/`
- ✅ All public assets in `web/public/`

---

## 📋 Step-by-Step Deployment

### Step 1: Prepare Git Repository

```bash
cd /Users/macbookpro/Projects/Python/isyarat

# Download dataset if not already (required for reference images)
./setup_dataset.sh

# Build web app (this will copy reference images automatically)
cd web
npm run build
cd ..

# Initialize git if not already
git init

# Add all files
git add .

# Check what will be committed (should NOT see data/ or .venv/)
# but SHOULD see web/public/testing-data/*.png
git status

# Commit
git commit -m "Initial commit: BISINDO Sign Language Recognition App"
```

### Step 2: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `bisindo-sign-language` (or your choice)
3. Description: `Indonesian Sign Language (BISINDO) Recognition using MediaPipe and TensorFlow.js`
4. Choose: **Public** or **Private**
5. **DON'T** initialize with README (we already have one)
6. Click "Create repository"

### Step 3: Push to GitHub

```bash
# Add remote (replace USERNAME with your GitHub username)
git remote add origin https://github.com/USERNAME/bisindo-sign-language.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 4: Deploy to Vercel

#### Option A: Via Vercel Dashboard (Recommended)

1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New" → "Project"
4. Import your repository
5. Configure:
   ```
   Framework Preset: Vite
   Root Directory: web
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```
6. Click "Deploy"

#### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy from web folder
cd web
vercel --prod
```

---

## ⚙️ Vercel Configuration

Create `vercel.json` in **root** folder (optional, for custom config):

```json
{
  "buildCommand": "cd web && npm run build",
  "outputDirectory": "web/dist",
  "installCommand": "cd web && npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 🔍 Important Notes

### Model Files Size Check

```bash
# Check model sizes (must be < 100MB for GitHub)
ls -lh web/public/model_kaggle/
ls -lh web/public/hand_landmarker.task
```

Your files:
- `model.json`: 4.6KB ✅
- `group1-shard1of1.bin`: 71KB ✅
- `hand_landmarker.task`: 7.8MB ✅

**All under 100MB limit! Safe to commit!**

### Camera Permissions on Vercel

- Vercel provides HTTPS by default ✅
- Camera will work automatically on deployment
- No additional configuration needed

### Environment Variables

Not needed for this project! All files are static.

---

## 🧪 Testing After Deployment

### 1. Check Deployment URL
Vercel will give you a URL like: `https://bisindo-sign-language.vercel.app`

### 2. Test Features
- ✅ Landing page loads
- ✅ Kamus page shows all letters
- ✅ Latihan page works
- ✅ Penerjemah page:
  - Camera access works
  - Hand detection works
  - Model loads (check console)
  - Predictions work
  - Auto-add works

### 3. Check Browser Console
Press F12 and look for:
```
✅ [Classifier] Model loaded
✅ [Classifier] Labels loaded: 26 labels
✅ [Classifier] Scaler loaded
```

---

## 🐛 Troubleshooting

### Issue: Model 404 Error
**Solution:** Make sure these files exist in `web/public/`:
```bash
web/public/model_kaggle/model.json
web/public/model_kaggle/group1-shard1of1.bin
web/public/labels_kaggle.json
web/public/scaler_params_kaggle.json
```

### Issue: Camera Not Working
**Solution:** 
- Vercel automatically provides HTTPS ✅
- Check browser permissions
- Try different browser

### Issue: Build Failed on Vercel
**Solution:**
1. Check build logs
2. Verify `package.json` dependencies
3. Test local build: `cd web && npm run build`
4. If works locally, should work on Vercel

### Issue: Large File Error (>100MB)
**Solution:**
- Our model files are small (71KB) ✅
- MediaPipe model is 7.8MB ✅
- Both safe for GitHub/Vercel

---

## 📊 Deployment Checklist

### Before Pushing to GitHub:
- [ ] Check `.gitignore` includes `data/`, `.venv/`, `node_modules/`
- [ ] Verify model files are in `web/public/`
- [ ] Test local build: `cd web && npm run build`
- [ ] Test preview: `npm run preview`
- [ ] Commit all changes

### After Pushing to GitHub:
- [ ] Repository created
- [ ] All files pushed
- [ ] Check GitHub - no `data/` folder visible
- [ ] Check GitHub - model files visible in `web/public/`

### On Vercel:
- [ ] Import repository
- [ ] Set Root Directory: `web`
- [ ] Deploy
- [ ] Test live URL
- [ ] Camera works
- [ ] Predictions work

---

## 🎯 Quick Commands

### Local Testing
```bash
cd web
npm run build      # Build for production
npm run preview    # Test production build locally
```

### Git Commands
```bash
git status         # Check what will be committed
git add .          # Add all files
git commit -m "Update"
git push           # Push to GitHub
```

### Vercel Commands
```bash
vercel             # Deploy preview
vercel --prod      # Deploy to production
vercel logs        # View deployment logs
```

---

## 📝 Project URLs (After Deployment)

- **GitHub:** `https://github.com/USERNAME/bisindo-sign-language`
- **Vercel:** `https://bisindo-sign-language.vercel.app`
- **Vercel Dashboard:** `https://vercel.com/USERNAME/bisindo-sign-language`

---

## ✅ Success Criteria

After deployment, you should be able to:
1. ✅ Access website via Vercel URL
2. ✅ Use camera on mobile and desktop
3. ✅ See hand skeleton overlay
4. ✅ Get predictions with 80%+ confidence
5. ✅ Auto-add letters to sentence
6. ✅ No console errors

---

## 🎉 You're Ready!

Your app is production-ready with:
- ✅ 90.6% accuracy model
- ✅ Fast instant auto-add
- ✅ Duplicate prevention
- ✅ Mobile-friendly
- ✅ HTTPS ready
- ✅ All assets < 100MB

**Let's deploy! 🚀**
