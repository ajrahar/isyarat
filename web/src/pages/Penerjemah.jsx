/**
 * Penerjemah.jsx
 * ---------------
 * Halaman utama: kamera live + deteksi huruf real-time.
 *
 * Fitur:
 *  - Tampilkan HandCamera (rangka tangan + prediksi per frame)
 *  - Kumpulkan prediksi selama N frame untuk "voting" agar lebih stabil
 *  - Tombol "Tambah ke kalimat" untuk merangkai huruf menjadi teks
 *  - Tombol hapus huruf terakhir dan reset kalimat
 */
import { useState, useRef, useCallback } from "react";
import HandCamera from "../components/HandCamera";
import "./Penerjemah.css";

// Ambil prediksi selama BUFFER_SIZE frame, lalu pilih yang paling sering muncul
const BUFFER_SIZE = 5;               // Buffer sangat kecil untuk instant response
const STABLE_THRESHOLD = 4;          // 4 dari 5 frame = 80% stabil (lebih ketat)
const CONFIDENCE_THRESHOLD = 0.8;    // 80% confidence
const COOLDOWN_TIME = 1500;          // Cooldown 1.5 detik untuk prevent duplicate

export default function Penerjemah() {
  const [currentPred, setCurrentPred] = useState(null);   // { label, confidence }
  const [sentence,    setSentence]    = useState([]);      // array huruf
  const [cameraActive, setCameraActive] = useState(true);  // kontrol kamera
  const bufferRef = useRef([]);                            // buffer prediksi
  const lastAddedRef = useRef(null);                       // huruf terakhir yang ditambahkan
  const cooldownActiveRef = useRef(false);                 // status cooldown

  // Callback dari HandCamera — dipanggil tiap frame ada prediksi
  const handlePrediction = useCallback((pred) => {
    // Filter: hanya proses jika confidence >= 80%
    if (pred.confidence < CONFIDENCE_THRESHOLD) {
      setCurrentPred(pred);
      // Clear buffer jika confidence turun
      if (bufferRef.current.length > 0) {
        bufferRef.current = [];
      }
      return;
    }

    bufferRef.current.push(pred.label);

    // Jaga panjang buffer
    if (bufferRef.current.length > BUFFER_SIZE) {
      bufferRef.current.shift();
    }

    // Ambil prediksi yang paling sering muncul dalam buffer (majority vote)
    const count = {};
    for (const lbl of bufferRef.current) count[lbl] = (count[lbl] ?? 0) + 1;
    const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];

    setCurrentPred({ label: best[0], confidence: pred.confidence });

    // INSTANT ADD dengan cooldown protection yang ketat
    if (best[1] >= STABLE_THRESHOLD && pred.confidence >= CONFIDENCE_THRESHOLD) {
      const stableLabel = best[0];
      
      // CRITICAL: Cek apakah dalam cooldown
      if (cooldownActiveRef.current) {
        return; // Masih dalam cooldown, ignore
      }
      
      // Cek apakah huruf berbeda dari yang terakhir ditambahkan
      if (stableLabel === lastAddedRef.current) {
        return; // Huruf sama, ignore untuk prevent duplicate
      }
      
      // ALL CHECKS PASSED - ADD NOW!
      console.log(`⚡ Adding: ${stableLabel} (${Math.round(pred.confidence * 100)}%)`);
      
      setSentence((s) => [...s, stableLabel]);
      lastAddedRef.current = stableLabel;
      cooldownActiveRef.current = true; // Aktifkan cooldown
      bufferRef.current = []; // Clear buffer setelah add
      
      // Reset cooldown setelah delay
      setTimeout(() => {
        console.log(`🔓 Cooldown ended for: ${stableLabel}`);
        cooldownActiveRef.current = false;
        lastAddedRef.current = null; // Reset last added
      }, COOLDOWN_TIME);
    }
  }, []);

  function addToSentence() {
    if (currentPred) {
      setSentence((s) => [...s, currentPred.label]);
      bufferRef.current = [];
    }
  }

  function addSpace() {
    setSentence((s) => [...s, " "]);
  }

  function deleteLastLetter() {
    setSentence((s) => s.slice(0, -1));
  }

  function resetSentence() {
    setSentence([]);
    bufferRef.current = [];
    setCurrentPred(null);
    lastAddedRef.current = null;
    cooldownActiveRef.current = false; // Reset cooldown juga
  }

  function toggleCamera() {
    setCameraActive((prev) => !prev);
  }

  const sentenceText = sentence.join("");

  return (
    <div className="container">
      <div className="page-header">
        <h1>Penerjemah Isyarat</h1>
        <p>Tunjukkan huruf ke kamera. Tekan "Tambah" untuk menyusun kalimat.</p>
      </div>

      <div className="penerjemah-layout">
        {/* Kiri: kamera */}
        <div className="penerjemah-cam">
          <HandCamera 
            onPrediction={handlePrediction} 
            showSkeleton={true}
            active={cameraActive}
          />

          {/* Badge prediksi saat ini */}
          <div className="pred-badge card">
            {currentPred ? (
              <>
                <span className="pred-letter">{currentPred.label}</span>
                <span className="pred-conf">
                  {Math.round(currentPred.confidence * 100)}%
                </span>
              </>
            ) : (
              <span className="pred-waiting">
                {cameraActive 
                  ? "Arahkan tangan ke kamera…" 
                  : "Kamera dimatikan"}
              </span>
            )}
          </div>

          {/* Info auto-add */}
          <div className="auto-add-info">
            <p>⚡ Huruf INSTANT saat ≥ 80% (hijau)!</p>
            <p style={{ fontSize: '0.9em', opacity: 0.8 }}>Cooldown 1.5 detik setelah add</p>
          </div>

          <div className="cam-controls">
            <button
              className="btn btn-secondary"
              onClick={toggleCamera}
            >
              {cameraActive ? "📷 Matikan Kamera" : "📷 Nyalakan Kamera"}
            </button>
          </div>
        </div>

        {/* Kanan: kalimat */}
        <div className="penerjemah-output card">
          <h2 className="output-title">Kalimat</h2>

          {sentenceText ? (
            <p className="output-text">{sentenceText}</p>
          ) : (
            <p className="output-empty">
              Belum ada huruf. Tambahkan huruf dari kamera.
            </p>
          )}

          {/* Huruf-huruf individual */}
          {sentence.length > 0 && (
            <div className="output-letters">
              {sentence.map((l, i) => (
                <span key={i} className="output-chip">
                  {l === " " ? "␣" : l}
                </span>
              ))}
            </div>
          )}

          <div className="output-actions">
            <button
              className="btn btn-secondary"
              onClick={addSpace}
            >
              ␣ Tambah Spasi
            </button>
            <button
              className="btn btn-secondary"
              onClick={deleteLastLetter}
              disabled={sentence.length === 0}
            >
              ← Hapus terakhir
            </button>
            <button
              className="btn btn-secondary"
              onClick={resetSentence}
              disabled={sentence.length === 0}
            >
              🗑 Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
