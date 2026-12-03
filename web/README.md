# BISINDO Web Application

React web application for real-time Indonesian Sign Language (BISINDO) recognition.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
web/
├── src/
│   ├── pages/           # Page components
│   │   ├── Home.jsx     # Landing page
│   │   ├── Kamus.jsx    # Dictionary of 26 letters
│   │   ├── Latihan.jsx  # Practice mode
│   │   ├── Alur.jsx     # How it works
│   │   └── Penerjemah.jsx  # Real-time translator
│   ├── components/      # Reusable components
│   │   └── HandCamera.jsx  # Camera + hand detection
│   ├── hooks/           # Custom React hooks
│   │   ├── useHandLandmarker.js  # MediaPipe integration
│   │   └── useClassifier.js      # TensorFlow.js model
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
├── public/              # Static assets
│   ├── model_kaggle/    # TensorFlow.js model (71KB)
│   ├── testing-data/    # Reference images (1.3MB)
│   ├── hand_landmarker.task  # MediaPipe model (7.8MB)
│   ├── labels_kaggle.json
│   └── scaler_params_kaggle.json
├── package.json
├── vite.config.js       # Build configuration
└── setup-testing-data.sh  # Copy reference images
```

## 🖼️ Reference Images

The Dictionary (Kamus) and Practice (Latihan) pages display reference images for each letter. These images are:

- **Source:** `../data/Testing data/*.png` (from BISINDO dataset)
- **Destination:** `public/testing-data/*.png`
- **Size:** 1.3MB total (52 images)
- **Auto-copied:** During build via `setup-testing-data.sh`

### Setup Process

The build command runs `setup-testing-data.sh` which:
1. **Checks if images already exist** in `public/testing-data/` (52 files)
2. If yes: Uses existing files ✅ (for CI/CD deployment)
3. If no: Copies from `../data/Testing data/` (for local updates)
4. Reports success with file count

**For Deployment (Vercel/CI):**
- Images are already committed in `public/testing-data/` ✅
- No dataset download needed
- Build will use committed files

**For Local Updates:**
- Download dataset: `cd .. && ./setup_dataset.sh`
- Run script: `./setup-testing-data.sh`
- Commit updated images if needed

## 🛠️ Build Process

```bash
npm run build
```

This command:
1. ✅ Runs `setup-testing-data.sh` - copies reference images
2. ✅ Runs `vite build` - builds React app
3. ✅ Outputs to `dist/` folder

The `dist/` folder will contain:
- All HTML, CSS, JS bundles
- Model files from `public/model_kaggle/`
- Reference images from `public/testing-data/`
- MediaPipe model

## 🌐 Development vs Production

### Development Mode (`npm run dev`)
- **Port:** 5173
- **Hot reload:** ✅
- **Testing data:** Served via Vite plugin from `../data/Testing data/`
- **Camera:** Requires HTTPS or localhost

### Production Mode (`npm run build`)
- **Output:** `dist/` folder
- **Testing data:** Copied to `dist/testing-data/`
- **Optimized:** Minified, tree-shaken
- **Size:** ~2.2MB JS bundle (includes TensorFlow.js)

## 📦 Dependencies

### Core
- **react** 18.3.1 - UI framework
- **react-router-dom** 6.26.2 - Client-side routing

### ML/AI
- **@tensorflow/tfjs** 4.20.0 - Neural network inference (~2MB)
- **@mediapipe/tasks-vision** 0.10.14 - Hand landmark detection

### Build Tools
- **vite** 5.4.8 - Fast build tool
- **@vitejs/plugin-react** 4.3.1 - React support

## 🎯 Features

### Pages
1. **Home** - Landing page with navigation
2. **Kamus** - Dictionary of 26 BISINDO letters with images
3. **Latihan** - Interactive practice mode with scoring
4. **Alur** - How the system works (diagram)
5. **Penerjemah** - Real-time hand gesture recognition

### Components
- **HandCamera** - Manages camera, MediaPipe, and predictions
  - Handles video stream
  - Draws hand landmarks
  - Emits predictions to parent

### Hooks
- **useHandLandmarker** - MediaPipe hand detection
  - Loads hand_landmarker.task (7.8MB)
  - Detects 21 hand landmarks
  - Returns normalized coordinates

- **useClassifier** - TensorFlow.js model
  - Loads model (71KB)
  - Loads labels (26 letters)
  - Loads scaler parameters
  - Predicts letter from landmarks

## 🎨 Styling

CSS files are co-located with components:
- `src/pages/*.css` - Page-specific styles
- Global styles in component files

Design system:
- **Colors:** Blue (#4A90E2) primary, purple accents
- **Layout:** Flexbox, responsive grid
- **Cards:** Rounded corners, subtle shadows
- **Animations:** Smooth transitions

## 🧪 Testing Locally

### Test Production Build
```bash
npm run build
npm run preview
```

Open http://localhost:4173

### Test Camera Access
1. Use HTTPS or localhost
2. Grant camera permission
3. Show hand to camera
4. Check console for model loading logs

### Expected Console Output
```
✅ [Classifier] Model loaded
✅ [Classifier] Labels loaded: 26 labels
✅ [Classifier] Scaler loaded
```

## 🐛 Troubleshooting

### Issue: Images not showing in Kamus/Latihan
**Solution:**
```bash
# Download dataset first
cd ..
./setup_dataset.sh

# Then build
cd web
npm run build
```

### Issue: Camera not working
**Cause:** Browser requires HTTPS for camera access
**Solution:** 
- Use `npm run dev` (localhost is allowed)
- Or deploy to Vercel (auto-HTTPS)

### Issue: Model 404 error
**Cause:** Model files not in public folder
**Solution:** Check these files exist:
- `public/model_kaggle/model.json`
- `public/model_kaggle/group1-shard1of1.bin`
- `public/labels_kaggle.json`
- `public/scaler_params_kaggle.json`

### Issue: Build fails
**Solution:**
1. Delete `node_modules/` and `package-lock.json`
2. Run `npm install`
3. Try build again

## 📊 Bundle Size

After build:
- **JS Bundle:** ~2.2MB (mostly TensorFlow.js)
- **CSS Bundle:** ~18KB
- **Model Files:** 71KB
- **MediaPipe:** 7.8MB
- **Reference Images:** 1.3MB
- **Total:** ~11.5MB

## 🚀 Deployment

See [DEPLOYMENT_GUIDE.md](../DEPLOYMENT_GUIDE.md) for detailed deployment instructions.

Quick steps:
1. Build: `npm run build`
2. Test: `npm run preview`
3. Deploy to Vercel (or any static host)

## 📝 Notes

- All processing happens in browser (no server needed)
- Model is small and fast (90.6% accuracy)
- Works on mobile and desktop
- Reference images are essential for learning pages
- Dataset is NOT included in git (too large)
- Only processed images in `public/testing-data/` are committed

## 🔗 Related Files

- **Main README:** [../README.md](../README.md)
- **Deployment Guide:** [../DEPLOYMENT_GUIDE.md](../DEPLOYMENT_GUIDE.md)
- **Training Summary:** [../TRAINING_SUMMARY.md](../TRAINING_SUMMARY.md)
- **Dataset Info:** [../DATASET.md](../DATASET.md)
