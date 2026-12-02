/**
 * Kamus.jsx
 * ----------
 * Galeri 26 huruf alfabet BISINDO.
 * Tiap kartu menampilkan huruf besar + gambar referensi dari dataset testing.
 *
 * Gambar diambil dari /data/Testing data/ yang di-serve sebagai aset statis.
 * Karena nama file mengandung spasi dan karakter khusus, kita encode URL-nya.
 */
import { useState } from "react";
import "./Kamus.css";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// Gambar referensi — pakai gambar -09 dari Testing data sebagai preview
// File ada di data/Testing data/A-09.png, dsb.
// Kita serve folder data sebagai static asset via Vite (lihat vite.config.js)
function imgSrc(letter) {
  // encodeURIComponent menangani spasi jadi %20
  return `/testing-data/${letter}-09.png`;
}

export default function Kamus() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="container">
      <div className="page-header">
        <h1>Kamus Alfabet BISINDO</h1>
        <p>26 huruf alfabet bahasa isyarat Indonesia. Klik huruf untuk memperbesar.</p>
      </div>

      <div className="kamus-grid">
        {ALPHABET.map((letter) => (
          <button
            key={letter}
            className={`kamus-card card ${selected === letter ? "kamus-card--active" : ""}`}
            onClick={() => setSelected(selected === letter ? null : letter)}
            aria-label={`Huruf ${letter}`}
          >
            <span className="kamus-letter">{letter}</span>
            <img
              src={imgSrc(letter)}
              alt={`Isyarat huruf ${letter}`}
              className="kamus-img"
              loading="lazy"
              onError={(e) => { e.target.style.display = "none"; }}
            />
          </button>
        ))}
      </div>

      {/* Detail panel saat kartu diklik */}
      {selected && (
        <div className="kamus-detail card">
          <button
            className="kamus-detail__close btn btn-secondary"
            onClick={() => setSelected(null)}
          >
            ✕ Tutup
          </button>
          <span className="kamus-detail__letter">{selected}</span>
          <img
            src={imgSrc(selected)}
            alt={`Isyarat huruf ${selected}`}
            className="kamus-detail__img"
            onError={(e) => { e.target.style.display = "none"; }}
          />
          <p className="kamus-detail__hint">
            Tunjukkan huruf ini ke kamera di halaman <strong>Penerjemah</strong> untuk mencobanya.
          </p>
        </div>
      )}
    </div>
  );
}
