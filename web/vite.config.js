import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import fs from "fs";

/**
 * Plugin kustom: serve folder data/Testing data di URL /testing-data/
 *
 * Cara kerjanya:
 *  - Vite punya hook configureServer yang memberi akses ke Express-like middleware.
 *  - Tiap request ke /testing-data/<file> kita tangani langsung dengan membaca
 *    file dari ../data/Testing data/<file> dan mengirim isinya.
 *  - Ini hanya aktif di mode dev (npm run dev).
 *    Untuk production build, gambar harus disalin ke public/testing-data/ dulu.
 */
function serveTestingData() {
  return {
    name: "serve-testing-data",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url.startsWith("/testing-data/")) return next();

        const fileName  = decodeURIComponent(req.url.replace("/testing-data/", ""));
        const filePath  = path.resolve(__dirname, "../data/Testing data", fileName);

        if (fs.existsSync(filePath)) {
          const ext     = path.extname(filePath).toLowerCase();
          const mime    = ext === ".png" ? "image/png"
                        : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg"
                        : "application/octet-stream";
          res.setHeader("Content-Type", mime);
          fs.createReadStream(filePath).pipe(res);
        } else {
          res.statusCode = 404;
          res.end("Not found");
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveTestingData()],
  server: {
    // host: true,   // aktifkan untuk uji dari HP (tambahkan basicSsl juga)
    port: 5173,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
