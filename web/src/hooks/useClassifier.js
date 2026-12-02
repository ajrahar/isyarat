/**
 * useClassifier.js
 * -----------------
 * Custom hook untuk memuat model TensorFlow.js dan melakukan inferensi.
 *
 * Alur:
 *  1. Muat model dari public/model/model.json (hasil 04_export_tfjs.py).
 *  2. Muat labels.json dan scaler_params.json.
 *  3. Fungsi predict(landmarks) menerima array 21 landmark MediaPipe,
 *     mengubahnya menjadi vektor 63 angka (sama persis dengan Python),
 *     menerapkan StandardScaler, lalu mengembalikan { label, confidence }.
 */

import { useEffect, useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";

export function useClassifier() {
  const modelRef  = useRef(null);
  const labelsRef = useRef([]);
  const scalerRef = useRef(null);   // { mean: [], std: [] }

  const [ready,  setReady]  = useState(false);
  const [error,  setError]  = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        console.log("🤖 [Classifier] Memulai load model...");
        
        // Muat ketiganya secara paralel
        const [model, labelsRes, scalerRes] = await Promise.all([
          tf.loadGraphModel("/model/model.json").then(m => {
            console.log("✅ [Classifier] Model loaded:", m);
            return m;
          }),
          fetch("/labels.json").then((r) => r.json()).then(l => {
            console.log("✅ [Classifier] Labels loaded:", l.length, "labels");
            return l;
          }),
          fetch("/scaler_params.json").then((r) => r.json()).then(s => {
            console.log("✅ [Classifier] Scaler loaded");
            return s;
          }),
        ]);

        if (!cancelled) {
          modelRef.current  = model;
          labelsRef.current = labelsRes;
          scalerRef.current = scalerRes;
          setReady(true);
          console.log("✅ [Classifier] Semua asset berhasil dimuat! Ready:", true);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("❌ [Classifier] Error loading model:", err);
          console.error("Error details:", err.message);
          setError(err.message);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  /**
   * extractFeatures(landmarks)
   * ---------------------------
   * Sama persis dengan extract_features() di 02_extract_landmarks.py:
   *   1. Geser ke pergelangan (titik 0).
   *   2. Normalisasi skala dengan nilai absolut maksimum.
   *
   * @param {Array} landmarks  — array 21 objek {x, y, z} dari MediaPipe
   * @returns Float32Array (63,)
   */
  function extractFeatures(landmarks) {
    // Konversi ke array flat [x0,y0,z0, x1,y1,z1, ...]
    const pts = landmarks.map((lm) => [lm.x, lm.y, lm.z]);

    // Geser ke pergelangan
    const [wx, wy, wz] = pts[0];
    const shifted = pts.map(([x, y, z]) => [x - wx, y - wy, z - wz]);

    // Normalisasi skala
    const absMax = Math.max(...shifted.flat().map(Math.abs));
    const scale  = absMax > 1e-6 ? absMax : 1;
    const normed = shifted.flat().map((v) => v / scale);

    return new Float32Array(normed);   // (63,)
  }

  /**
   * applyScaler(features)
   * ----------------------
   * Terapkan StandardScaler dengan parameter dari scaler_params.json.
   * z = (x - mean) / std
   */
  function applyScaler(features) {
    const { mean, std } = scalerRef.current;
    return features.map((v, i) => (v - mean[i]) / (std[i] || 1));
  }

  /**
   * predict(landmarks)
   * -------------------
   * @param {Array} landmarks  — array 21 titik dari MediaPipe (satu tangan)
   * @returns {{ label: string, confidence: number } | null}
   */
  function predict(landmarks) {
    if (!modelRef.current || !ready) {
      console.warn("⚠️ [Classifier] Model belum ready. Ready:", ready, "Model:", !!modelRef.current);
      return null;
    }

    const raw     = extractFeatures(landmarks);
    const scaled  = applyScaler(raw);

    // Jalankan inferensi TF.js (sinkron via tidy)
    const result = tf.tidy(() => {
      const input  = tf.tensor2d([Array.from(scaled)], [1, 63]);
      const output = modelRef.current.execute(input);   // shape [1, 26]
      const probs  = output.dataSync();                 // Float32Array
      return probs;
    });

    // Cari kelas dengan probabilitas tertinggi
    let maxIdx = 0;
    let maxVal = result[0];
    for (let i = 1; i < result.length; i++) {
      if (result[i] > maxVal) { maxVal = result[i]; maxIdx = i; }
    }

    const prediction = {
      label:      labelsRef.current[maxIdx] ?? "?",
      confidence: maxVal,
    };
    
    // Hanya return jika confidence > 0.6 (60%) untuk ditampilkan
    // Auto-add akan filter lagi di level 80%
    if (prediction.confidence < 0.6) {
      return null;
    }
    
    console.log("🔮 [Classifier] Prediksi:", prediction.label, `${Math.round(prediction.confidence * 100)}%`);

    return prediction;
  }

  return { ready, error, predict };
}
