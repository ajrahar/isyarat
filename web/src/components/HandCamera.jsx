/**
 * HandCamera.jsx
 * ===============
 * Komponen inti — kamera live + rangka tangan + prediksi huruf.
 *
 * CARA KERJA (baca dari atas ke bawah):
 *
 *  1. VIDEO ELEMENT
 *     Browser mengakses kamera lewat getUserMedia() dan memutar hasilnya
 *     di <video> yang tersembunyi (tidak langsung ditampilkan ke layar).
 *
 *  2. CANVAS OVERLAY
 *     Di atas <video> kita letakkan <canvas> setransparansi. Setiap frame,
 *     kita gambar:
 *       a. Gambar video (dicerminkan / mirror agar terasa natural)
 *       b. Rangka tangan — 21 titik + 21 koneksi antar sendi
 *       c. Label prediksi huruf di atas pergelangan
 *
 *  3. LOOP ANIMASI (requestAnimationFrame)
 *     Fungsi detectLoop() dipanggil terus menerus ~60x/detik.
 *     Tiap iterasi:
 *       - Kirim frame video ke MediaPipe → dapat landmark (koordinat 21 titik)
 *       - Gambar ulang canvas
 *       - Kalau ada tangan → kirim landmark ke model TF.js → dapat prediksi
 *
 *  4. LANDMARK COORDINATES
 *     MediaPipe mengembalikan koordinat NORMALIZED [0–1] relatif terhadap
 *     ukuran frame. Kita kalikan dengan lebar/tinggi canvas untuk mendapat
 *     piksel aktual. Karena canvas dicerminkan (scaleX = -1), koordinat x
 *     dibalik: x_canvas = width - x_norm * width.
 *
 *  5. SKELETON (RANGKA TANGAN)
 *     MediaPipe mendefinisikan 21 titik bernomor 0–20:
 *       0  = pergelangan
 *       1–4  = ibu jari (dari pangkal ke ujung)
 *       5–8  = telunjuk
 *       9–12 = jari tengah
 *       13–16 = jari manis
 *       17–20 = kelingking
 *     CONNECTIONS adalah daftar pasangan [dari, ke] yang membentuk tulang.
 *
 * Props:
 *   onPrediction(result)  — callback dipanggil tiap ada prediksi baru
 *                           result = { label: "A", confidence: 0.97 }
 *   showSkeleton (bool)   — tampilkan/sembunyikan rangka (default: true)
 *   active (bool)         — mulai/pause deteksi (default: true)
 */

import { useEffect, useRef, useCallback } from "react";
import { useHandLandmarker } from "../hooks/useHandLandmarker";
import { useClassifier }     from "../hooks/useClassifier";
import "./HandCamera.css";

// ── Koneksi antar landmark (sama dengan definisi MediaPipe) ──────────────────
// Setiap pasangan [a, b] = "gambar garis dari titik a ke titik b"
const CONNECTIONS = [
  // Telapak
  [0, 1], [1, 2], [2, 3], [3, 4],       // ibu jari
  [0, 5], [5, 6], [6, 7], [7, 8],       // telunjuk
  [0, 9], [9,10], [10,11],[11,12],       // jari tengah
  [0,13], [13,14],[14,15],[15,16],       // jari manis
  [0,17], [17,18],[18,19],[19,20],       // kelingking
  [5, 9], [9,13], [13,17],              // busur melintang telapak
];

// Warna per ruas jari (urutan: ibu jari, telunjuk, tengah, manis, kelingking, telapak)
const FINGER_COLORS = [
  "#f87171", // merah     — ibu jari
  "#fbbf24", // kuning    — telunjuk
  "#4ade80", // hijau     — tengah
  "#60a5fa", // biru      — manis
  "#c084fc", // ungu      — kelingking
  "#94a3b8", // abu-abu   — telapak
];

// Peta: indeks koneksi → warna
// (koneksi 0–3 ibu jari, 4–7 telunjuk, dst)
function connColor(i) {
  if (i < 4)  return FINGER_COLORS[0];
  if (i < 8)  return FINGER_COLORS[1];
  if (i < 12) return FINGER_COLORS[2];
  if (i < 16) return FINGER_COLORS[3];
  if (i < 20) return FINGER_COLORS[4];
  return FINGER_COLORS[5];
}

// ── Komponen utama ───────────────────────────────────────────────────────────
export default function HandCamera({
  onPrediction = () => {},
  showSkeleton = true,
  active = true,
}) {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);     // ID requestAnimationFrame aktif
  const streamRef = useRef(null);     // MediaStream kamera

  const { ready: mpReady, error: mpError, detectHands } = useHandLandmarker();
  const { ready: tfReady, predict }                      = useClassifier();

  // ── Mulai kamera ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!active) {
      // Matikan kamera jika active = false
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      return;
    }

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Tunggu metadata video siap sebelum play
          videoRef.current.onloadedmetadata = () => videoRef.current.play();
        }
      } catch (err) {
        console.error("Kamera tidak dapat diakses:", err);
      }
    }

    startCamera();

    // Bersihkan saat komponen unmount — matikan kamera
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  // ── Loop deteksi per frame ────────────────────────────────────────────────
  const detectLoop = useCallback(() => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState < 2) {
      // Video belum siap — coba lagi frame berikutnya
      rafRef.current = requestAnimationFrame(detectLoop);
      return;
    }

    const ctx = canvas.getContext("2d");
    const W   = canvas.width  = video.videoWidth  || 640;
    const H   = canvas.height = video.videoHeight || 480;

    // ── Gambar video (dicerminkan) ──────────────────────────────────────────
    // "Dicerminkan" artinya kanan-kiri dibalik supaya terasa seperti cermin.
    // Caranya: geser origin ke ujung kanan (translate W,0) lalu flip sumbu x.
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, W, H);
    ctx.restore();

    // ── Deteksi tangan ─────────────────────────────────────────────────────
    if (mpReady && active) {
      const result = detectHands(video, performance.now());

      if (result?.landmarks?.length > 0) {
        result.landmarks.forEach((hand, handIndex) => {
          // Cek handedness untuk filter deteksi yang kurang yakin
          const handedness = result.handednesses?.[handIndex];
          const confidence = handedness?.[0]?.score || 0;
          
          // Hanya proses tangan dengan confidence > 0.7
          if (confidence < 0.7) {
            return; // Skip tangan ini
          }
          
          // Gambar rangka
          if (showSkeleton) drawSkeleton(ctx, hand, W, H);

          // Prediksi huruf (hanya kalau model TF.js sudah dimuat)
          if (tfReady) {
            const pred = predict(hand);
            if (pred) {
              onPrediction(pred);
              drawLabel(ctx, hand, W, H, pred);
            }
          }
        });
      }
    }

    rafRef.current = requestAnimationFrame(detectLoop);
  }, [mpReady, tfReady, active, showSkeleton, detectHands, predict, onPrediction]);

  // Mulai loop saat detector siap
  useEffect(() => {
    if (mpReady) {
      rafRef.current = requestAnimationFrame(detectLoop);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [mpReady, detectLoop]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="hand-camera">
      {active ? (
        <>
          {/* Video tersembunyi — hanya sebagai sumber piksel untuk canvas */}
          <video ref={videoRef} className="hand-camera__video" playsInline muted />

          {/* Canvas — ini yang dilihat user */}
          <canvas ref={canvasRef} className="hand-camera__canvas" />

          {/* Status overlay */}
          {!mpReady && !mpError && (
            <div className="hand-camera__status">
              <span className="spinner" /> Memuat detektor tangan…
            </div>
          )}
          {mpError && (
            <div className="hand-camera__status hand-camera__status--error">
              ⚠ Gagal memuat MediaPipe: {mpError}
            </div>
          )}
        </>
      ) : (
        <div className="hand-camera__inactive">
          <div className="hand-camera__inactive-content">
            <span className="hand-camera__inactive-icon">📷</span>
            <p>Kamera dimatikan</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Fungsi menggambar rangka tangan
// ─────────────────────────────────────────────────────────────────────────────

/**
 * landmarkToPixel(lm, W, H)
 * --------------------------
 * Konversi koordinat normalized MediaPipe ke piksel canvas.
 * Sumbu x dibalik (1 - lm.x) karena canvas sudah dicerminkan lewat ctx.scale.
 *
 * Sebenarnya ctx.scale(-1,1) sudah membalik gambar video,
 * tapi landmark dikembalikan dalam koordinat ASLI video (belum dicerminkan).
 * Jadi kita balik manual agar titik landmark tepat di atas tangan yang terlihat.
 */
function landmarkToPixel(lm, W, H) {
  return {
    x: (1 - lm.x) * W,   // balik x karena canvas dicerminkan
    y: lm.y * H,
  };
}

/**
 * drawSkeleton(ctx, landmarks, W, H)
 * ------------------------------------
 * 1. Gambar semua garis koneksi (tulang).
 * 2. Gambar semua titik landmark (sendi).
 */
function drawSkeleton(ctx, landmarks, W, H) {
  // Langkah 1: garis koneksi
  CONNECTIONS.forEach(([a, b], i) => {
    const pA = landmarkToPixel(landmarks[a], W, H);
    const pB = landmarkToPixel(landmarks[b], W, H);

    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.strokeStyle = connColor(i);
    ctx.lineWidth   = 2.5;
    ctx.lineCap     = "round";
    ctx.stroke();
  });

  // Langkah 2: titik sendi
  landmarks.forEach((lm, idx) => {
    const { x, y } = landmarkToPixel(lm, W, H);
    const isWrist   = idx === 0;    // pergelangan — titik lebih besar
    const isFingertip = [4,8,12,16,20].includes(idx);

    ctx.beginPath();
    ctx.arc(x, y, isWrist ? 7 : isFingertip ? 5 : 3.5, 0, Math.PI * 2);

    // Warna isi: putih untuk pergelangan dan ujung jari, abu-abu untuk sendi tengah
    ctx.fillStyle = (isWrist || isFingertip) ? "#ffffff" : "#cbd5e1";
    ctx.fill();

    // Lingkar luar tipis
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.lineWidth   = 1;
    ctx.stroke();
  });
}

/**
 * drawLabel(ctx, landmarks, W, H, pred)
 * ----------------------------------------
 * Tampilkan huruf prediksi dan confidence di atas pergelangan tangan.
 */
function drawLabel(ctx, landmarks, W, H, { label, confidence }) {
  const { x, y } = landmarkToPixel(landmarks[0], W, H);  // pergelangan = titik 0

  const pct  = Math.round(confidence * 100);
  const text = `${label}  ${pct}%`;

  ctx.font      = "bold 28px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";

  // Bayangan gelap supaya terbaca di background apa pun
  ctx.shadowColor   = "rgba(0,0,0,0.9)";
  ctx.shadowBlur    = 6;
  ctx.fillStyle     = confidence > 0.75 ? "#4ade80" : "#fbbf24";
  ctx.fillText(text, x, y - 20);

  ctx.shadowBlur = 0;   // reset shadow
}
