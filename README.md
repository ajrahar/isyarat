# 🤟 BISINDO - Indonesian Sign Language Recognition

Real-time Indonesian Sign Language (BISINDO) recognition using MediaPipe and TensorFlow.js.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/bisindo-sign-language)

## 🎯 Features

- ✅ **Real-time Recognition** - Instant letter detection from hand gestures
- ✅ **90.6% Accuracy** - Trained on 7,526 samples from Kaggle dataset
- ✅ **26 Letters** - Complete A-Z BISINDO alphabet
- ✅ **Instant Auto-Add** - Letters added when confidence ≥ 80%
- ✅ **Mobile Friendly** - Works on desktop and mobile browsers
- ✅ **Privacy First** - All processing happens in browser (no server)

## 🚀 Live Demo

**[Try it now!](https://your-deployed-url.vercel.app)** (Add your Vercel URL here after deployment)

## 📸 Screenshots

### Penerjemah (Translator)
Real-time hand gesture recognition with instant feedback.

### Kamus (Dictionary)
Visual guide for all 26 BISINDO letters.

### Latihan (Practice)
Interactive practice mode for learning.

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **React Router** - Navigation

### ML/AI
- **TensorFlow.js** - Neural network inference
- **MediaPipe** - Hand landmark detection
- **MLP Neural Network** - 90.6% accuracy classifier

### Model Details
- **Architecture:** 63 → 128 → 64 → 26 (MLP)
- **Training Data:** 7,526 samples
- **Accuracy:** 90.6%
- **Size:** 71KB (compressed)

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Local Development

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/bisindo-sign-language.git
cd bisindo-sign-language

# Install dependencies
cd web
npm install

# Start development server
npm run dev
```

Open http://localhost:5173

## 🏗️ Build

```bash
cd web
npm run build  # Automatically copies testing images
npm run preview  # Preview production build
```

**Note:** The build process automatically copies reference images from `data/Testing data/` to `public/testing-data/` for the Dictionary and Practice pages. Make sure you have downloaded the dataset first (see [DATASET.md](DATASET.md)).

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push to GitHub
2. Import repository in [Vercel Dashboard](https://vercel.com)
3. Configure:
   - Framework: Vite
   - Root Directory: `web`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Deploy!

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for detailed instructions.

## 📊 Model Training

The model was trained using Python with scikit-learn and TensorFlow:

```bash
cd ml

# 1. Download dataset (see DATASET.md)
./setup_dataset.sh

# 2. Extract landmarks
python 02_extract_landmarks_kaggle.py

# 3. Train model
python 03_train_eval_kaggle.py

# 4. Export to TensorFlow.js
# See TRAINING_SUMMARY.md for details
```

## 📁 Project Structure

```
bisindo-sign-language/
├── web/                        # React web app
│   ├── src/                    # Source code
│   │   ├── pages/              # Page components
│   │   ├── components/         # Reusable components
│   │   └── hooks/              # Custom React hooks
│   ├── public/                 # Static assets
│   │   ├── model_kaggle/       # TensorFlow.js model
│   │   ├── hand_landmarker.task # MediaPipe model
│   │   └── labels.json         # Class labels
│   └── package.json
├── ml/                         # Machine learning pipeline
│   ├── 01_audit_kaggle.py      # Dataset audit
│   ├── 02_extract_landmarks_kaggle.py  # Feature extraction
│   ├── 03_train_eval_kaggle.py         # Training & evaluation
│   ├── artifacts/              # Training artifacts
│   └── models/                 # Trained models
├── data/                       # Dataset (not in git)
├── DEPLOYMENT_GUIDE.md         # Deployment instructions
├── TRAINING_SUMMARY.md         # Training details
└── README.md                   # This file
```

## 🎓 How It Works

1. **Hand Detection** - MediaPipe detects 21 hand landmarks
2. **Feature Extraction** - Landmarks normalized to 63 features
3. **Classification** - MLP neural network predicts letter
4. **Auto-Add** - Letters added instantly at 80%+ confidence
5. **Sentence Building** - Build words and sentences

## 📈 Model Performance

| Metric | Value |
|--------|-------|
| **Test Accuracy** | 90.6% |
| **Training Samples** | 6,020 |
| **Test Samples** | 1,506 |
| **Classes** | 26 (A-Z) |
| **Model Size** | 71KB |

### Top Performers
- **Perfect (100%):** J, O, V, Z
- **Excellent (95%+):** F, G, I, R, U, W, X
- **Very Good (90%+):** A, C, L, P, Q, Y

See [MODEL_COMPARISON.md](MODEL_COMPARISON.md) for detailed analysis.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Dataset:** [Indonesian Sign Language BISINDO](https://www.kaggle.com/datasets/agungmrf/indonesian-sign-language-bisindo) by Agung Maulana Rahman Fadhillah
- **MediaPipe:** Google's hand landmark detection
- **TensorFlow.js:** Machine learning in the browser

## 📧 Contact

Miftahul Fazi Raharja - NIM 25.21.1616

**Project Link:** [https://github.com/YOUR_USERNAME/bisindo-sign-language](https://github.com/YOUR_USERNAME/bisindo-sign-language)

---

**Made with ❤️ for the deaf community in Indonesia**
