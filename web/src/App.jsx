/**
 * App.jsx — Root komponen
 * Mendefinisikan routing dan layout (navbar + konten).
 */
import { Routes, Route, NavLink } from "react-router-dom";
import Home        from "./pages/Home";
import Kamus       from "./pages/Kamus";
import Penerjemah  from "./pages/Penerjemah";
import Latihan     from "./pages/Latihan";

export default function App() {
  return (
    <>
      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <NavLink to="/" className="navbar-logo">
            Isyarat ID
          </NavLink>

          <div className="navbar-links">
            {[
              { to: "/",           label: "Beranda" },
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
