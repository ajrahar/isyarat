/**
 * Latihan.jsx
 * ------------
 * Mode latihan: tampilkan huruf acak, user harus menunjukkan isyarat yang benar.
 *
 * Alur:
 *  1. Pilih huruf target secara acak.
 *  2. User menunjukkan isyarat ke kamera.
 *  3. Jika prediksi cocok dengan target selama CONFIRM_FRAMES frame berturut-turut
 *     → tandai benar, tambah skor, pilih huruf baru.
 *  4. Tombol "Lewati" untuk melewati huruf sulit.
 */
import { useState, useRef, useCallback } from "react";
import HandCamera from "../components/HandCamera";
import "./Latihan.css";

const ALPHABET       = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const CONFIRM_FRAMES = 15;   // frame berturut-turut yang harus cocok

function randomLetter(exclude = null) {
  const pool = exclude ? ALPHABET.filter((l) => l !== exclude) : ALPHABET;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function Latihan() {
  const [target,  setTarget]  = useState(() => randomLetter());
  const [status,  setStatus]  = useState("idle");   // idle | correct | wrong
  const [score,   setScore]   = useState({ correct: 0, skipped: 0 });
  const [streak,  setStreak]  = useState(0);        // streak huruf benar berturut

  const confirmRef = useRef(0);   // counter frame cocok

  const handlePrediction = useCallback((pred) => {
    if (status === "correct") return;   // sudah benar, tunggu huruf berikutnya

    if (pred.label === target && pred.confidence > 0.65) {
      confirmRef.current += 1;
      if (confirmRef.current >= CONFIRM_FRAMES) {
        // Benar!
        setStatus("correct");
        setScore((s) => ({ ...s, correct: s.correct + 1 }));
        setStreak((s) => s + 1);
        confirmRef.current = 0;

        // Jeda sebentar lalu lanjut ke huruf berikutnya
        setTimeout(() => {
          setTarget(randomLetter(target));
          setStatus("idle");
        }, 1200);
      }
    } else {
      // Reset counter jika prediksi tidak cocok
      confirmRef.current = Math.max(0, confirmRef.current - 1);
    }
  }, [target, status]);

  function skip() {
    confirmRef.current = 0;
    setScore((s) => ({ ...s, skipped: s.skipped + 1 }));
    setStreak(0);
    setTarget(randomLetter(target));
    setStatus("idle");
  }

  // Progress bar: persentase frame cocok menuju konfirmasi
  const progress = Math.min((confirmRef.current / CONFIRM_FRAMES) * 100, 100);

  return (
    <div className="container">
      <div className="page-header">
        <h1>Latihan Isyarat</h1>
        <p>Tunjukkan isyarat huruf yang diminta. Tahan stabil selama beberapa detik.</p>
      </div>

      <div className="latihan-layout">
        {/* Kiri: kamera */}
        <div className="latihan-cam">
          <HandCamera
            onPrediction={handlePrediction}
            active={status !== "correct"}
          />
        </div>

        {/* Kanan: tantangan */}
        <div className="latihan-panel">
          {/* Skor */}
          <div className="score-row">
            <div className="score-item">
              <span className="score-num">{score.correct}</span>
              <span className="score-label">Benar</span>
            </div>
            <div className="score-item">
              <span className="score-num">{score.skipped}</span>
              <span className="score-label">Dilewati</span>
            </div>
            <div className="score-item">
              <span className="score-num">{streak}</span>
              <span className="score-label">Streak 🔥</span>
            </div>
          </div>

          {/* Huruf target */}
          <div className={`target-card card ${status === "correct" ? "target-card--correct" : ""}`}>
            <p className="target-hint">Tunjukkan huruf ini:</p>
            <span className="target-letter">{target}</span>

            {status === "correct" && (
              <div className="target-feedback">✓ Benar!</div>
            )}
          </div>

          {/* Progress bar */}
          <div className="progress-wrap">
            <div
              className="progress-bar"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="progress-hint">
            {confirmRef.current > 0
              ? `Tahan… (${confirmRef.current}/${CONFIRM_FRAMES})`
              : "Belum terdeteksi"}
          </p>

          {/* Tombol lewati */}
          <button
            className="btn btn-secondary skip-btn"
            onClick={skip}
            disabled={status === "correct"}
          >
            Lewati →
          </button>

          {/* Referensi gambar */}
          <div className="ref-section">
            <p className="ref-hint">Referensi:</p>
            <img
              src={`/testing-data/${target}-09.png`}
              alt={`Referensi huruf ${target}`}
              className="ref-img"
              onError={(e) => { e.target.style.display = "none"; }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
