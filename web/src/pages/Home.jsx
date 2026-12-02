/**
 * Home.jsx — Landing page
 * Menampilkan pengenalan singkat dan navigasi ke fitur utama.
 */
import { Link } from "react-router-dom";
import "./Home.css";

const FEATURES = [
  {
    to: "/kamus",
    title: "Kamus",
    desc: "Lihat 26 huruf alfabet BISINDO beserta gambar referensi.",
  },
  {
    to: "/penerjemah",
    title: "Penerjemah",
    desc: "Arahkan kamera ke tanganmu — AI mengenali huruf secara real-time.",
  },
  {
    to: "/latihan",
    title: "Latihan",
    desc: "Tantangan acak: tampilkan huruf yang diminta dan ukur akurasimu.",
  },
];

export default function Home() {
  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">BISINDO</div>
        <h1 className="hero-title">
          Belajar <span className="hero-accent">Isyarat ID</span>
        </h1>
        <p className="hero-sub">
          Platform belajar alfabet Bahasa Isyarat Indonesia berbasis AI.
          Rangka tanganmu dikenali langsung di browser — tanpa kirim data ke server.
        </p>
        <div className="hero-cta">
          <Link to="/penerjemah" className="btn btn-primary">
            Mulai Sekarang
          </Link>
          <Link to="/kamus" className="btn btn-secondary">
            Lihat Kamus
          </Link>
        </div>
      </section>

      {/* Feature cards */}
      <section className="features">
        {FEATURES.map((f) => (
          <Link key={f.to} to={f.to} className="feature-card card">
            <h2 className="feature-title">{f.title}</h2>
            <p className="feature-desc">{f.desc}</p>
            <span className="feature-arrow">→</span>
          </Link>
        ))}
      </section>

      {/* Info strip */}
      <section className="info-strip">
        <div className="info-item">
          <span className="info-num">26</span>
          <span className="info-label">Huruf</span>
        </div>
        <div className="info-divider" />
        <div className="info-item">
          <span className="info-num">21</span>
          <span className="info-label">Landmark / tangan</span>
        </div>
        <div className="info-divider" />
        <div className="info-item">
          <span className="info-num">60fps</span>
          <span className="info-label">Deteksi real-time</span>
        </div>
        <div className="info-divider" />
        <div className="info-item">
          <span className="info-num">0 kb</span>
          <span className="info-label">Data ke server</span>
        </div>
      </section>
    </div>
  );
}
