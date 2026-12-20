---
version: "isyarat-id-v1"
name: "Belajar Isyarat ID"
description: "Platform belajar alfabet Bahasa Isyarat Indonesia (BISINDO) berbasis AI — 26 huruf terdeteksi langsung di browser, tanpa kirim data ke server, 60fps real-time, 91.3% akurasi model."
colors:
  primary: "#0ea5e9"
  secondary: "#06b6d4"
  accent: "#38bdf8"
  background: "#0f172a"
  surface: "rgba(14, 165, 233, 0.15)"
  text-primary: "#f0f9ff"
  text-secondary: "#bae6fd"
  border: "rgba(56, 189, 248, 0.3)"
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: "clamp(2.5rem, 5vw, 3.5rem)"
    fontWeight: 900
    lineHeight: "1.15"
    letterSpacing: "-0.02em"
  body-md:
    fontFamily: "Inter"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "1.6"
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: "1.2"
spacing:
  base: "8px"
  gap: "16px"
  card-padding: "24px"
  section-padding: "80px"
rounded:
  card: "1rem"
  control: "0.6rem"
  pill: "9999px"
components:
  card:
    background: "Ocean blue liquid glass — linear-gradient(135deg, rgba(14,165,233,0.2), rgba(6,182,212,0.15)) dengan backdrop-filter blur(20px)"
    radius: "Gunakan card radius token (1rem)"
  button:
    background: "Primary: gradient cyan→sky (#06b6d4→#0ea5e9). Secondary: glass surface dengan border biru"
    radius: "Gunakan control radius (0.6rem) untuk tombol, pill untuk badge"
---

# Belajar Isyarat ID — Design System

Proyek: Aplikasi pengenalan alfabet BISINDO (Bahasa Isyarat Indonesia) berbasis AI.
Stack: React + Vite, TensorFlow.js, MediaPipe Hand Landmarker.
Model: MLP Neural Network, 91.3% akurasi, 7.526 sampel pelatihan.

## Statistik Utama
- 26 huruf alfabet BISINDO
- 21 hand landmark per tangan
- 60fps deteksi real-time
- 0 KB data ke server
- 91.3% akurasi model

## Komposisi Halaman

Hirarki halaman:
1. **Home** — Hero + feature cards (Kamus, Penerjemah, Latihan) + info strip statistik
2. **Kamus** — Grid 26 kartu huruf dengan gambar referensi dan label
3. **Penerjemah** — Kamera live + overlay landmark tangan + prediksi huruf real-time
4. **Latihan** — Tantangan acak: tampilkan huruf target, ukur akurasi pengguna
5. **Alur** — Diagram alur cara kerja sistem (landmark → model → prediksi)

Judul utama hero: **"Belajar Isyarat ID"**

## Warna

Palet bertumpu pada primary `#0ea5e9` (Sky 500) dan secondary `#06b6d4` (Cyan 500) di atas background gelap `#0f172a` (Slate 900). Surface menggunakan glass transparan biru. Pertahankan kontras antara background, surface, teks, dan border.

### Token Peran
- **Background:** `#0f172a` → `#1e293b` (gradient gelap)
- **Surface / Glass:** `rgba(14, 165, 233, 0.15)` — transparan biru 15%
- **Text Primary:** `#f0f9ff` — putih ice blue (untuk heading)
- **Text Secondary:** `#bae6fd` — light blue 200 (untuk body)
- **Border:** `rgba(56, 189, 248, 0.3)` — sky blue 30%
- **Accent Glow:** `rgba(14, 165, 233, 0.5)`

## Tipografi

Gunakan **Inter** untuk semua teks display dan body. Label teknis (landmark count, akurasi, ukuran model) gunakan **JetBrains Mono** atau monospace fallback. Heading utama memakai gradient `#f0f9ff → #38bdf8` dengan `drop-shadow` glow biru.

## Layout

Grid responsif `repeat(auto-fit, minmax(280px, 1fr))` untuk feature cards dan kamus. Max-width 1100px dengan padding horizontal 1.25rem. Info strip (statistik) menggunakan flexbox terpusat dengan divider vertikal. Jangan ganti struktur ini dengan generic grid datar.

## Komponen

### Card — Ocean Liquid Glass
```css
background: linear-gradient(135deg, rgba(14,165,233,0.2) 0%, rgba(6,182,212,0.15) 100%);
backdrop-filter: blur(20px) saturate(180%);
border: 2px solid rgba(56, 189, 248, 0.3);
border-radius: 1rem;
box-shadow: 0 4px 16px rgba(0,0,0,0.5), 0 0 30px rgba(14,165,233,0.3), inset 0 1px 0 rgba(56,189,248,0.2);
```
Hover: naik `translateY(-2px)`, border lebih terang, glow membesar.

### Button Primary
```css
background: linear-gradient(135deg, #06b6d4 0%, #0ea5e9 100%);
color: #ffffff;
box-shadow: 0 4px 15px rgba(14, 165, 233, 0.5);
```

### Button Secondary
```css
background: rgba(14, 165, 233, 0.15);
color: #bae6fd;
border: 2px solid rgba(56, 189, 248, 0.3);
```

### Badge / Pill
```css
background: rgba(14, 165, 233, 0.2);
color: #38bdf8;
border: 2px solid rgba(56, 189, 248, 0.5);
border-radius: 9999px;
```

### Navbar
```css
background: var(--glass);
backdrop-filter: blur(20px) saturate(180%);
border-bottom: 1px solid var(--border);
height: 64px;
position: sticky; top: 0; z-index: 100;
```
Logo menggunakan gradient cyan → sky blue dengan glow. Nav links: `#bae6fd`, active/hover: `#38bdf8`.

## Motion

- **Shimmer card:** pseudo-element `::before` bergerak kiri → kanan saat hover (`left: -100% → 100%`)
- **Float orbs:** dua orb blur besar di background, animasi `float` 20s infinite
- **Hover lift:** `translateY(-2px)` pada card dan button
- **Nav ripple:** pseudo-element radial expand saat hover
- **Smooth easing:** `cubic-bezier(0.4, 0, 0.2, 1)` untuk semua transisi

## Efek Background

Dua orb blur besar sebagai lapisan ambient:
```css
/* Orb 1 — kiri atas, sky blue */
background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
width: 400px; height: 400px;
filter: blur(100px); opacity: 0.3;

/* Orb 2 — kanan bawah, cyan → purple */
background: linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%);
width: 500px; height: 500px;
filter: blur(100px); opacity: 0.3;
```
Orb hanya backdrop — tidak boleh menghalangi konten.

## Halaman: Penerjemah (Kamera)

Komponen utama adalah feed kamera dengan canvas overlay untuk menggambar 21 hand landmark. Prediksi huruf ditampilkan sebagai badge besar di sudut. Tombol start/stop kamera menggunakan `.btn-primary`. Status confidence ditampilkan dengan progress bar bergaya glass.

## Halaman: Kamus

Grid 26 kartu huruf. Setiap kartu berisi:
- Gambar referensi (background putih solid `#ffffff`, border biru 2px)
- Label huruf (heading gradient)
- Deskripsi singkat gerakan (teks `#bae6fd`)

Gambar menggunakan background putih agar kontras dengan glass card di sekitarnya.

## Responsif

| Breakpoint | Perilaku |
|---|---|
| `>768px` | Full effects, grid multi-kolom, orbs aktif |
| `≤768px` | Navbar collapse → hamburger menu, grid 1 kolom, blur dikurangi |
| `≤480px` | Font sedikit mengecil, padding dikurangi, glow disederhanakan |

## Aksesibilitas

- Kontras `#bae6fd` di atas `#0f172a`: ~12:1 (sangat baik)
- Kontras `#f0f9ff` di atas glass: ~15:1 (sempurna)
- Palet biru aman untuk deuteranopia dan protanopia
- Fallback untuk browser tanpa `backdrop-filter`:
  ```css
  @supports not (backdrop-filter: blur(20px)) {
    .card { background: rgba(14, 165, 233, 0.4); }
  }
  ```

## Guardrails

- Jangan ratakan layout menjadi grid kartu generik.
- Jangan ganti mode warna — tema ini selalu dark background.
- Pertahankan glass effect dan shimmer sebagai identitas visual utama.
- Semua card, badge, dan button harus konsisten dengan radius dan border yang dideklarasikan.
- Gambar referensi BISINDO harus selalu di atas background putih solid agar terlihat jelas.
- Statistik model (akurasi, ukuran, jumlah huruf) adalah konten inti — jangan sembunyikan.
