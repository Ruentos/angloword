// Sert l'app sur le PC et sur le réseau Wi-Fi.  Usage : npm start
// Les iPhone exigent des réponses partielles (Range) pour lire un son : python -m http.server n'en fait pas.
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { pipeline } from "node:stream";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env.PORT) || 8010;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".mp3": "audio/mpeg", ".png": "image/png" };
const PUBLIC = /^(index\.html|manifest\.json|sw\.js|(css|js|data|audio|icons)[\\/].+)$/;   // rien d'autre n'est visible sur le réseau

createServer((req, res) => {
  const finir = (code, entetes = {}) => { res.writeHead(code, entetes); res.end(); };
  let chemin, taille;
  try {
    chemin = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\\/]+/, "") || "index.html";
    if (!PUBLIC.test(chemin)) return finir(404);
    const s = statSync(join(RACINE, chemin));
    if (!s.isFile()) return finir(404);
    taille = s.size;
  } catch { return finir(404); }
  const entetes = { "Content-Type": TYPES[extname(chemin)] ?? "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
  let debut = 0, fin = taille - 1, code = 200;
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (taille && m && (m[1] || m[2])) {
    if (m[1]) { debut = Number(m[1]); if (m[2]) fin = Math.min(Number(m[2]), fin); }
    else debut = Math.max(0, taille - Number(m[2]));
    if (debut > fin) return finir(416, { "Content-Range": `bytes */${taille}` });
    code = 206;
    entetes["Content-Range"] = `bytes ${debut}-${fin}/${taille}`;
  }
  res.writeHead(code, { ...entetes, "Content-Length": fin - debut + 1 });
  if (req.method === "HEAD" || !taille) return res.end();
  pipeline(createReadStream(join(RACINE, chemin), { start: debut, end: fin }), res, () => {});
}).listen(PORT, () => {
  console.log(`Sur ce PC : http://localhost:${PORT}`);
  for (const [nom, l] of Object.entries(networkInterfaces())) {
    for (const a of l) if (a.family === "IPv4" && !a.internal) console.log(`Sur le téléphone (${nom}) : http://${a.address}:${PORT}`);
  }
});
