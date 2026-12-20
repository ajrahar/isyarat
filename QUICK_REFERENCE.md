# ⚡ Quick Reference - Isyarat ID

## 🎨 Liquid Glass Design - CSS Variables

```css
:root {
  /* Background */
  --bg-start:    #0f172a;  /* Slate 900 */
  --bg-end:      #1e293b;  /* Slate 800 */
  
  /* Glass Effects */
  --glass:       rgba(255, 255, 255, 0.07);
  --glass-hover: rgba(255, 255, 255, 0.12);
  --border:      rgba(255, 255, 255, 0.18);
  
  /* Accents */
  --accent:      #3b82f6;  /* Blue 500 */
  --accent2:     #06b6d4;  /* Cyan 500 */
  --accent-glow: rgba(59, 130, 246, 0.4);
  
  /* Text */
  --text:        #f1f5f9;  /* Slate 100 */
  --muted:       #94a3b8;  /* Slate 400 */
  
  /* Status */
  --success:     #10b981;  /* Green 500 */
  --danger:      #ef4444;  /* Red 500 */
  
  /* Effects */
  --radius:      1rem;
  --shadow:      0 8px 32px rgba(0, 0, 0, 0.3);
  --glow:        0 0 20px rgba(59, 130, 246, 0.3);
}
```

## 📊 Key Metrics - Quick Stats

```
Model Performance:
├─ Accuracy:        90.6%
├─ Dataset:         7,526 samples
├─ Model Size:      71KB (compressed)
├─ Inference Time:  ~15ms per frame
└─ Classes:         26 (A-Z)

Perfect Recognition (100%):
├─ J ✓
├─ O ✓
├─ V ✓
└─ Z ✓

Tech Stack:
├─ Frontend:    React 18.3.1 + Vite 5.4.11
├─ ML:          TensorFlow.js 4.22.0
├─ Detection:   MediaPipe 0.10.14
└─ Deployment:  Vercel (Serverless)
```

## 🚀 Commands Cheat Sheet

```bash
# Development
cd web
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Build for production
npm run preview      # Preview production build

# Training
cd ml
./setup_dataset.sh                      # Download dataset
python 02_extract_landmarks_kaggle.py   # Extract features
python 03_train_eval_kaggle.py          # Train model

# Git
git add .
git commit -m "feat: add liquid glass design"
git push origin main

# Deployment
vercel                # Deploy to Vercel
vercel --prod         # Deploy to production
```

## 📁 Project Structure

```
isyarat/
├── web/                          # Frontend app
│   ├── src/
│   │   ├── pages/               # 5 pages (Home, Alur, Kamus, etc)
│   │   ├── components/          # Reusable components
│   │   ├── hooks/               # Custom hooks
│   │   ├── index.css           # ✨ Liquid glass styles
│   │   ├── App.jsx             # Root component
│   │   └── main.jsx            # Entry point
│   ├── public/
│   │   ├── model_kaggle/       # TensorFlow.js model
│   │   ├── testing-data/       # 52 reference images
│   │   └── hand_landmarker.task # MediaPipe model
│   └── package.json
│
├── ml/                          # Training pipeline
│   ├── 01_audit_kaggle.py
│   ├── 02_extract_landmarks_kaggle.py
│   ├── 03_train_eval_kaggle.py
│   └── models/                 # Trained models
│
├── README.md                   # ✨ Enhanced documentation
├── PRESENTATION_NOTES.md       # ✨ Presentation guide
├── CHANGES_SUMMARY.md          # ✨ This changes summary
├── QUICK_REFERENCE.md          # ⚡ This file
│
└── Other docs:
    ├── DEPLOYMENT_GUIDE.md
    ├── TRAINING_SUMMARY.md
    ├── MODEL_COMPARISON.md
    ├── QUICK_START.md
    ├── DATASET.md
    └── COMMANDS.md
```

## 🎯 Demo Script (2 minutes)

```
[0:00-0:15] Introduction
"Isyarat ID adalah platform untuk belajar BISINDO 
dengan bantuan AI real-time recognition"

[0:15-0:30] Problem Statement
"15 juta orang Indonesia mengalami gangguan pendengaran,
kesulitan komunikasi dengan masyarakat umum"

[0:30-1:00] Live Demo
1. Buka halaman Penerjemah
2. Izinkan akses kamera
3. Show gesture "A" → 95% confidence
4. Auto-add ke sentence
5. Continue with "H", "A", "I"
6. Result: "AHAI" (hello)

[1:00-1:30] Technology
"Menggunakan MediaPipe untuk deteksi 21 landmark tangan,
TensorFlow.js untuk klasifikasi dengan akurasi 90.6%,
semua proses di browser tanpa server"

[1:30-2:00] Impact & Future
"Membantu pembelajaran BISINDO, roadmap: support kata lengkap,
mobile app, real-time conversation. Open source MIT License."
```

## 💡 Presentation Key Points

### Opening Hook
"Bayangkan jika 15 juta orang di Indonesia kesulitan berkomunikasi..."

### Problem (3 points)
1. 15 juta penyandang disabilitas rungu
2. Kesulitan komunikasi
3. Kurang akses pembelajaran interaktif

### Solution (5 features)
1. Real-time recognition (<100ms)
2. 90.6% accuracy
3. Privacy-first (browser-based)
4. Mobile-friendly
5. Free & open-source

### Technology (3 layers)
1. Frontend: React + Vite (modern, fast)
2. ML: TensorFlow.js + MediaPipe (accurate, efficient)
3. Deployment: Vercel (scalable, global CDN)

### Results (4 metrics)
1. 90.6% test accuracy
2. 71KB model size
3. ~15ms inference
4. 100% privacy

### Impact (3 areas)
1. Learning: Interactive BISINDO education
2. Communication: Bridge deaf & hearing communities
3. Accessibility: Technology for all

### Future (3 versions)
1. v1.1: Offline PWA + dark mode
2. v2.0: Dynamic gestures + mobile app
3. v3.0: Real-time conversation + AI assistant

## 📸 Screenshots Needed

```bash
Essential (5):
1. Home page - Overview
2. Alur Kerja - Architecture diagram
3. Kamus - 26 letters grid
4. Penerjemah - Live detection
5. Latihan - Practice mode

Technical (4):
6. Confusion matrix - Training results
7. Training history - Loss/accuracy graph
8. Mobile view - Responsive design
9. Code structure - File tree

Bonus (2):
10. Liquid glass effect - UI showcase
11. Demo video - Real-time recognition
```

## 🎨 Design Highlights

### Glassmorphism
- `backdrop-filter: blur(20px)`
- `background: rgba(255,255,255,0.07)`
- `border: 1px solid rgba(255,255,255,0.18)`

### Animations
- Floating orbs (20s infinite)
- Shimmer effect on cards
- Ripple on buttons
- Smooth transitions (300ms cubic-bezier)

### Color Gradient
- Logo: `linear-gradient(135deg, #06b6d4, #3b82f6)`
- Buttons: `linear-gradient(135deg, #3b82f6, #06b6d4)`
- Background: `linear-gradient(135deg, #0f172a, #1e293b)`

## ❓ Q&A Quick Answers

| Question | Quick Answer |
|----------|--------------|
| Akurasi di cahaya kurang? | 75-85%, bisa ditingkatkan dengan augmentation |
| Kenapa hanya alfabet? | MVP proof-of-concept, v2.0 akan support kata |
| Bisa offline? | Ya, dengan PWA (dalam development) |
| Privacy user? | 100% browser-based, no server upload |
| Training time? | ~15 menit CPU dengan 7,526 samples |
| Kenapa MediaPipe? | Production-ready, optimized, open-source |
| Support 2 tangan? | Belum, roadmap v3.0 |
| Monetization? | Non-profit, focus social impact |

## 🚀 URLs to Update

```bash
# After GitHub push
Repository: https://github.com/YOUR_USERNAME/isyarat-id

# After Vercel deployment
Live Demo: https://isyarat-id.vercel.app
           atau
           https://your-custom-domain.com

# Update in:
1. README.md (line 10, 90)
2. PRESENTATION_NOTES.md (line 150)
3. package.json (homepage field)
4. Slides (demo URL)
```

## ✅ Pre-Demo Checklist

```bash
Technical:
□ Camera tested & working
□ Good lighting setup
□ Clear background
□ Browser console cleared
□ Dev server running (npm run dev)
□ Fallback video prepared

Content:
□ Slides finalized
□ Demo script memorized
□ Screenshots exported
□ Timer set (target: 10-15 min)
□ Q&A answers reviewed

Logistics:
□ Projector/screen tested
□ Internet stable (or hotspot ready)
□ Clicker/remote works
□ Laptop fully charged
□ Backup laptop prepared
```

## 🎯 Success Metrics

### Presentation Goals
- ✅ Clear problem statement
- ✅ Working demo shown
- ✅ Technical depth demonstrated
- ✅ Impact articulated
- ✅ Questions answered

### Audience Takeaways
- 🎓 Understand BISINDO recognition problem
- 💡 See real-time AI application
- 🛠️ Learn about tech stack
- 🌍 Recognize social impact
- ⭐ Motivated to contribute/collaborate

---

## 📞 Quick Contact

**Developer:** Miftahul Fazi Raharja  
**NIM:** 25.21.1616  
**GitHub:** @yourusername  
**Email:** your.email@example.com  

**Project:** Isyarat ID - BISINDO Recognition Platform  
**Tech:** React + TensorFlow.js + MediaPipe  
**Status:** Production Ready ✅  

---

**Last Updated:** December 2024  
**Version:** 1.0.0  
**License:** MIT  

🤟 **Made with ❤️ for Indonesia**
