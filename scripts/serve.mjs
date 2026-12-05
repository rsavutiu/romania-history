// Serves dist/ on http://127.0.0.1:8767/ to try the built page locally: the page fetches its pictures, sounds and terrain
// from dist/files, which needs a web server. Run from the project folder:  npm run serve   (PORT=... to change the port)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist"), PORT = +process.env.PORT || 8767;
const TYPES = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".mp3": "audio/mpeg",
  ".geojson": "application/geo+json", ".json": "application/json", ".woff2": "font/woff2" };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(DIST, p);
  const stat = file.startsWith(DIST + path.sep) && fs.existsSync(file) && fs.statSync(file);
  if (!stat || !stat.isFile()) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("not found"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "content-length": stat.size, "cache-control": "no-cache" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.log(`serving dist/ on http://127.0.0.1:${PORT}/`));
