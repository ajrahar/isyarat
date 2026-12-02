/**
 * useHandLandmarker.js
 * ---------------------
 * Custom hook yang menginisialisasi MediaPipe Hand Landmarker satu kali
 * dan memberikan fungsi detectHands() yang bisa dipanggil per frame.
 *
 * Desain:
 *  - Mode "VIDEO" cocok untuk streaming kamera (lebih efisien dari IMAGE mode).
 *  - Singleton: inisialisasi hanya terjadi sekali meski komponen re-render.
 *  - Ref dipakai (bukan state) agar tidak memicu re-render saat detector siap.
 */

import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

// Path ke file WASM MediaPipe — kita pakai CDN saat dev.
// Untuk offline, salin folder wasm ke public/wasm dan ganti URL ini ke "/wasm".
const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";

// File model Hand Landmarker harus ada di public/hand_landmarker.task
const MODEL_PATH = "/hand_landmarker.task";

export function useHandLandmarker() {
  const detectorRef = useRef(null);   // instance HandLandmarker
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        // 1. Muat WASM runtime MediaPipe
        const fileset = await FilesetResolver.forVisionTasks(WASM_URL);

        // 2. Buat detektor
        const landmarker = await HandLandmarker.createFromOptions(fileset, {
          baseOptions: {
            modelAssetPath: MODEL_PATH,
            delegate: "GPU",   // pakai GPU bila tersedia, fallback ke CPU otomatis
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        if (!cancelled) {
          detectorRef.current = landmarker;
          setReady(true);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    init();
    return () => {
      cancelled = true;
      // Bersihkan detector bila komponen di-unmount
      detectorRef.current?.close();
    };
  }, []);

  /**
   * detectHands(videoElement, timestampMs)
   * Deteksi tangan pada satu frame video.
   * Kembalikan array hasil HandLandmarkerResult atau null bila belum siap.
   */
  function detectHands(videoEl, timestampMs) {
    if (!detectorRef.current || !ready) return null;
    return detectorRef.current.detectForVideo(videoEl, timestampMs);
  }

  return { ready, error, detectHands };
}
