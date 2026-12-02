/**
 * Alur.jsx — Halaman informasi alur kerja sistem
 * Menjelaskan bagaimana sistem pengenalan bahasa isyarat bekerja
 */
import "./Alur.css";

export default function Alur() {
  return (
    <div className="alur-page">
      <div className="container">
        <div className="page-header">
          <h1>🔄 Alur Kerja Sistem</h1>
          <p>Memahami bagaimana sistem pengenalan BISINDO bekerja</p>
        </div>

        {/* Overview Section */}
        <section className="alur-section overview-section">
          <div className="card">
            <h2>📋 Ringkasan Sistem</h2>
            <p className="lead-text">
              Sistem ini menggunakan <strong>Machine Learning</strong> untuk mengenali 
              bahasa isyarat Indonesia (BISINDO) secara real-time langsung di browser Anda. 
              Semua proses dilakukan secara lokal, tanpa mengirim data ke server.
            </p>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-value">90.6%</div>
                <div className="stat-label">Akurasi Model</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🔤</div>
                <div className="stat-value">26</div>
                <div className="stat-label">Huruf (A-Z)</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-value">7,526</div>
                <div className="stat-label">Data Training</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚡</div>
                <div className="stat-value">&lt;100ms</div>
                <div className="stat-label">Waktu Deteksi</div>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Steps */}
        <section className="alur-section">
          <h2 className="section-title">🚀 Alur Kerja Sistem</h2>
          
          <div className="workflow-steps">
            {/* Step 1 */}
            <div className="step-card">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>📹 Capture Video</h3>
                <p>
                  Sistem mengakses kamera perangkat Anda melalui WebRTC. 
                  Video stream ditampilkan secara real-time di halaman Penerjemah.
                </p>
                <div className="tech-badge-group">
                  <span className="tech-badge">WebRTC</span>
                  <span className="tech-badge">getUserMedia API</span>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="step-card">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>✋ Deteksi Tangan</h3>
                <p>
                  <strong>MediaPipe Hand Landmarker</strong> mendeteksi posisi tangan 
                  dan mengekstrak 21 titik landmark dari setiap frame video. 
                  Model ini berjalan secara efisien di browser menggunakan WebAssembly.
                </p>
                <div className="tech-badge-group">
                  <span className="tech-badge">MediaPipe</span>
                  <span className="tech-badge">WebAssembly</span>
                  <span className="tech-badge">21 Landmarks</span>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="step-card">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>🔢 Ekstraksi Fitur</h3>
                <p>
                  Koordinat 21 landmark (x, y, z) dinormalisasi menjadi 63 fitur numerik. 
                  Proses normalisasi memastikan prediksi tetap akurat terlepas dari 
                  jarak tangan ke kamera atau posisi di frame.
                </p>
                <div className="feature-info">
                  <code>21 landmarks × 3 koordinat = 63 fitur</code>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="step-card">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>🧠 Klasifikasi Neural Network</h3>
                <p>
                  Model <strong>MLP (Multi-Layer Perceptron)</strong> memproses 63 fitur 
                  melalui jaringan neural untuk memprediksi huruf BISINDO. 
                  Arsitektur: 63 → 128 → 64 → 26 neuron.
                </p>
                <div className="tech-badge-group">
                  <span className="tech-badge">TensorFlow.js</span>
                  <span className="tech-badge">MLP</span>
                  <span className="tech-badge">71KB Model</span>
                </div>
              </div>
            </div>

            {/* Step 5 */}
            <div className="step-card">
              <div className="step-number">5</div>
              <div className="step-content">
                <h3>✅ Output & Auto-Add</h3>
                <p>
                  Sistem menampilkan prediksi huruf dengan confidence score. 
                  Jika confidence ≥ 80%, huruf otomatis ditambahkan ke kalimat. 
                  Pengguna dapat mengedit hasil atau menghapus huruf yang salah.
                </p>
                <div className="confidence-info">
                  <span className="confidence-high">≥ 80% = Auto-add</span>
                  <span className="confidence-low">&lt; 80% = Preview saja</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dataset Section */}
        <section className="alur-section">
          <div className="card dataset-card">
            <h2>📊 Dataset</h2>
            <p className="dataset-desc">
              Model ini dilatih menggunakan dataset <strong>Indonesian Sign Language BISINDO</strong> 
              dari Kaggle yang berisi 7,526 gambar untuk 26 huruf alphabet BISINDO.
            </p>
            
            <div className="dataset-info">
              <div className="dataset-detail">
                <span className="detail-label">📦 Total Samples:</span>
                <span className="detail-value">7,526 gambar</span>
              </div>
              <div className="dataset-detail">
                <span className="detail-label">🔤 Classes:</span>
                <span className="detail-value">26 huruf (A-Z)</span>
              </div>
              <div className="dataset-detail">
                <span className="detail-label">👤 Author:</span>
                <span className="detail-value">Agung Maulana Rahman Fadhillah</span>
              </div>
              <div className="dataset-detail">
                <span className="detail-label">📝 License:</span>
                <span className="detail-value">Public Domain</span>
              </div>
            </div>

            <a 
              href="https://www.kaggle.com/datasets/agungmrf/indonesian-sign-language-bisindo" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-primary dataset-btn"
            >
              🔗 Lihat Dataset di Kaggle
            </a>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="alur-section">
          <h2 className="section-title">🛠️ Teknologi yang Digunakan</h2>
          
          <div className="tech-grid">
            <div className="card tech-card">
              <h3>🎨 Frontend</h3>
              <ul className="tech-list">
                <li><strong>React 18</strong> - UI framework</li>
                <li><strong>Vite</strong> - Build tool & dev server</li>
                <li><strong>React Router</strong> - Client-side routing</li>
              </ul>
            </div>

            <div className="card tech-card">
              <h3>🤖 Machine Learning</h3>
              <ul className="tech-list">
                <li><strong>TensorFlow.js</strong> - Neural network inference</li>
                <li><strong>MediaPipe</strong> - Hand landmark detection</li>
                <li><strong>scikit-learn</strong> - Model training (Python)</li>
              </ul>
            </div>

            <div className="card tech-card">
              <h3>📊 Model Details</h3>
              <ul className="tech-list">
                <li><strong>Arsitektur:</strong> MLP 4 layer</li>
                <li><strong>Input:</strong> 63 fitur (landmark)</li>
                <li><strong>Output:</strong> 26 kelas (A-Z)</li>
                <li><strong>Ukuran:</strong> 71KB (compressed)</li>
              </ul>
            </div>

            <div className="card tech-card">
              <h3>🔒 Privacy & Security</h3>
              <ul className="tech-list">
                <li><strong>No Server Upload</strong> - Semua di browser</li>
                <li><strong>No Data Storage</strong> - Tidak menyimpan video</li>
                <li><strong>HTTPS</strong> - Required untuk camera access</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Architecture Diagram */}
        <section className="alur-section">
          <div className="card architecture-card">
            <h2>🏗️ Arsitektur Sistem</h2>
            
            <div className="architecture-diagram">
              <div className="arch-layer">
                <div className="arch-box user-layer">
                  <strong>👤 User</strong>
                  <span>Webcam + Browser</span>
                </div>
              </div>
              
              <div className="arch-arrow">↓</div>
              
              <div className="arch-layer">
                <div className="arch-box frontend-layer">
                  <strong>🎨 Frontend</strong>
                  <span>React + Vite</span>
                </div>
              </div>
              
              <div className="arch-arrow">↓</div>
              
              <div className="arch-layer layer-split">
                <div className="arch-box ml-layer">
                  <strong>✋ MediaPipe</strong>
                  <span>Hand Detection</span>
                </div>
                <div className="arch-box ml-layer">
                  <strong>🧠 TensorFlow.js</strong>
                  <span>Classification</span>
                </div>
              </div>
              
              <div className="arch-arrow">↓</div>
              
              <div className="arch-layer">
                <div className="arch-box output-layer">
                  <strong>✅ Output</strong>
                  <span>Predicted Letter</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Model Performance */}
        <section className="alur-section">
          <div className="card">
            <h2>📈 Performa Model</h2>
            
            <div className="performance-grid">
              <div className="perf-category">
                <h4 className="perf-title perf-perfect">🌟 Perfect (100%)</h4>
                <div className="letter-badges">
                  {["J", "O", "V", "Z"].map(l => (
                    <span key={l} className="letter-badge perfect">{l}</span>
                  ))}
                </div>
              </div>

              <div className="perf-category">
                <h4 className="perf-title perf-excellent">✨ Excellent (95%+)</h4>
                <div className="letter-badges">
                  {["F", "G", "I", "R", "U", "W", "X"].map(l => (
                    <span key={l} className="letter-badge excellent">{l}</span>
                  ))}
                </div>
              </div>

              <div className="perf-category">
                <h4 className="perf-title perf-good">👍 Very Good (90%+)</h4>
                <div className="letter-badges">
                  {["A", "C", "L", "P", "Q", "Y"].map(l => (
                    <span key={l} className="letter-badge good">{l}</span>
                  ))}
                </div>
              </div>
            </div>

            <p className="note-text">
              💡 <strong>Catatan:</strong> Beberapa huruf seperti M, N, S, dan T memiliki 
              gerakan dinamis yang sulit dideteksi dari frame statis. 
              Update mendatang akan menambahkan deteksi temporal untuk meningkatkan akurasi.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="alur-section cta-section">
          <div className="card cta-card">
            <h2>🚀 Siap Mencoba?</h2>
            <p>Mulai menerjemahkan bahasa isyarat BISINDO secara real-time</p>
            <div className="cta-buttons">
              <a href="/penerjemah" className="btn btn-primary">
                Mulai Terjemahkan
              </a>
              <a href="/latihan" className="btn btn-secondary">
                Latihan Dulu
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
