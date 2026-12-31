// Hors connexion. La version est calculée par « npm run construire ».
const VERSION = "angloword-app-92aea69321";
const FICHIERS = [
  "./", "index.html", "manifest.json", "css/app.css", "data/fiches.json",
  "js/app.js", "js/logique/dates.js", "js/logique/dictee.js", "js/logique/hors-ligne.js", "js/logique/questions.js",
  "js/logique/rituel.js", "js/logique/serie.js", "js/logique/son.js", "js/logique/stockage.js",
  "js/ecrans/accueil.js", "js/ecrans/cartes.js", "js/ecrans/commun.js", "js/ecrans/exercice.js", "js/ecrans/fiche.js",
  "js/ecrans/mots.js", "js/ecrans/reglages.js", "js/ecrans/rituel.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", e => e.waitUntil(caches.open(VERSION)
  .then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));

// Glanes vit à la même adresse : ne toucher qu'aux anciennes versions d'Angloword. Les sons sont gérés par l'app.
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(cles => Promise.all(cles.filter(k => k.startsWith("angloword-app-") && k !== VERSION).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

// Les iPhone demandent un son par morceaux et refusent une réponse complète.
async function morceau(demande, reponse) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(demande.headers.get("Range") ?? "");
  if (!m || (!m[1] && !m[2])) return reponse;
  const b = await reponse.arrayBuffer(), total = b.byteLength;
  const debut = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
  const fin = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
  if (debut > fin) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  return new Response(b.slice(debut, fin + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes",
    "Content-Range": `bytes ${debut}-${fin}/${total}`, "Content-Length": String(fin - debut + 1) } });
}

async function son(demande) {
  const garde = await (await caches.open("angloword-audio")).match(demande.url);
  return garde ? morceau(demande, garde) : fetch(demande);
}

async function police(demande) {
  const cache = await caches.open("angloword-polices"), garde = await cache.match(demande.url);
  if (garde) return garde;
  const r = await fetch(demande);
  if (r.ok || r.type === "opaque") await cache.put(demande.url, r.clone());
  return r;
}

async function fichier(demande) {
  const cache = await caches.open(VERSION);
  return await cache.match(demande.mode === "navigate" ? "./" : demande, { ignoreSearch: true }) ?? fetch(demande);
}

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(police(e.request));
  else if (url.origin === location.origin) e.respondWith(url.pathname.includes("/audio/") ? son(e.request) : fichier(e.request));
});
