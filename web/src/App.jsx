/**
 * App.jsx — Root komponen
 * Mendefinisikan routing dan layout (navbar + konten).
 */
import { useState } from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import Home        from "./pages/Home";
import Kamus       from "./pages/Kamus";
import Penerjemah  from "./pages/Penerjemah";
import Latihan     from "./pages/Latihan";
import Alur        from "./pages/Alur";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
            Isyarat ID
          </NavLink>

          <button 
            className="navbar-toggle" 
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
            {[
              { to: "/",           label: "Beranda" },
              { to: "/alur",       label: "Alur Kerja" },
              { to: "/kamus",      label: "Kamus"   },
              { to: "/penerjemah", label: "Terjemahkan" },
              { to: "/latihan",    label: "Latihan" },
            ].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
                onClick={closeMenu}
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Konten halaman ── */}
      <main>
        <Routes>
          <Route path="/"           element={<Home />}       />
          <Route path="/alur"       element={<Alur />}       />
          <Route path="/kamus"      element={<Kamus />}      />
          <Route path="/penerjemah" element={<Penerjemah />} />
          <Route path="/latihan"    element={<Latihan />}    />
        </Routes>
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        Dataset: Indra, D. (2026). <em>Dataset of BISINDO</em>. Mendeley Data, V1.&nbsp;
        <a
          href="https://data.mendeley.com/datasets/m8y229yvrm/1"
          target="_blank"
          rel="noopener noreferrer"
        >
          DOI: 10.17632/m8y229yvrm.1
        </a>
        &nbsp;— CC BY 4.0
      </footer>
    </>
  );
}
