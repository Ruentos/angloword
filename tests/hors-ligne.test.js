import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { sonsAGarder, synchroniser } from "../js/logique/hors-ligne.js";
import { avecSon, empreinte, lireLots, valider } from "../outils/construire.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const sw = lire("sw.js");

test("on garde le son des mots appris et des prochains, pas des mots connus", () => {
  const fiches = ["a", "b", "c", "d", "e"].map(id => ({ id, son: `h${id}` }));
  assert.deepEqual(sonsAGarder({ cartes: { e: {} }, connus: ["a"] }, fiches, 2), [
    "audio/b-mot.mp3?s=hb", "audio/b-phrase.mp3?s=hb", "audio/c-mot.mp3?s=hc", "audio/c-phrase.mp3?s=hc",
    "audio/e-mot.mp3?s=he", "audio/e-phrase.mp3?s=he"]);
});
test("tous les fichiers de l'app sont disponibles hors connexion", () => {
  const js = ["js", "js/ecrans", "js/logique"].flatMap(d => readdirSync(new URL(`../${d}`, import.meta.url)).filter(n => n.endsWith(".js")).map(n => `${d}/${n}`));
  for (const f of ["index.html", "manifest.json", "css/app.css", "data/fiches.json", ...js]) assert.ok(sw.includes(`"${f}"`), f);
});
test("la version du cache suit le contenu (sinon : npm run construire)", () => assert.ok(sw.includes(`"angloword-app-${empreinte()}"`)));

test("les fiches publiées correspondent aux lots et aux sons (sinon : npm run construire)", () => {
  const lots = lireLots();
  assert.deepEqual(valider(lots), []);
  assert.ok(lots.every(f => avecSon(f).son));
  assert.ok(lire("data/fiches.json") === JSON.stringify(lots.map(avecSon)), "data/fiches.json périmé");
});

// Faux stockage de caches, rangé par nom puis par adresse.
function faussesCaches(contenu = {}) {
  const open = async nom => {
    const c = contenu[nom] ??= {};
    return { match: async u => c[u.url ?? u], put: async (u, r) => { c[u.url ?? u] = r; }, delete: async r => delete c[r.url], keys: async () => Object.keys(c).map(url => ({ url })) };
  };
  return { contenu, open };
}
test("la synchronisation ajoute les sons voulus, retire les autres et survit aux erreurs", async t => {
  const base = "https://x.io/angloword/", caches = faussesCaches({ "angloword-audio": { [`${base}audio/vieux-mot.mp3?s=1`]: "vieux" }, "glanes-v709": { a: "a" } });
  const avant = { caches: globalThis.caches, document: globalThis.document, fetch: globalThis.fetch, navigator: Object.getOwnPropertyDescriptor(globalThis, "navigator") };
  t.after(() => { Object.assign(globalThis, { caches: avant.caches, document: avant.document, fetch: avant.fetch }); Object.defineProperty(globalThis, "navigator", avant.navigator); });
  Object.assign(globalThis, { caches, document: { baseURI: base }, fetch: async u => ({ status: u.includes("b-mot") ? 404 : 200, u }) });
  Object.defineProperty(globalThis, "navigator", { value: { onLine: true }, configurable: true });
  const fiches = [{ id: "a", son: "1" }, { id: "b", son: "2" }];
  await synchroniser({ cartes: {}, connus: [] }, fiches);
  const garde = () => Object.keys(caches.contenu["angloword-audio"]).map(u => u.replace(base, "")).sort();
  assert.deepEqual(garde(), ["audio/a-mot.mp3?s=1", "audio/a-phrase.mp3?s=1", "audio/b-phrase.mp3?s=2"]);
  assert.deepEqual(caches.contenu["glanes-v709"], { a: "a" });
  t.mock.method(console, "warn", () => {});
  globalThis.fetch = async () => { throw new Error("coupure"); };
  await synchroniser({ cartes: {}, connus: [] }, fiches);
  assert.equal(garde().length, 3);
});

function monter({ caches = {}, cles = [] } = {}) {
  const ecouteurs = {}, supprimes = [];
  const contexte = {
    URL, Response, Request, Headers, Promise,
    self: { addEventListener: (n, f) => { ecouteurs[n] = f; }, clients: { claim: async () => {} }, skipWaiting: async () => {} },
    location: { origin: "https://x.io", href: "https://x.io/angloword/sw.js" },
    fetch: async () => { throw new Error("hors connexion"); },
    caches: { keys: async () => cles, delete: async k => { supprimes.push(k); }, open: faussesCaches(caches).open },
  };
  runInNewContext(sw, contexte);
  return { ecouteurs, supprimes };
}
test("l'activation épargne Glanes et les sons déjà téléchargés", async () => {
  const m = monter({ cles: ["glanes-v709", "angloword-app-vieux", "angloword-audio", "angloword-polices"] });
  let p;
  m.ecouteurs.activate({ waitUntil: x => { p = x; } });
  await p;
  assert.deepEqual(m.supprimes, ["angloword-app-vieux"]);
});
test("hors connexion, un son répond par morceaux, comme l'exigent les iPhone", async () => {
  const m = monter({ caches: { "angloword-audio": { "https://x.io/angloword/audio/a-mot.mp3?s=1": new Response(new Uint8Array([0, 1, 2, 3, 4, 5]), { headers: { "Content-Type": "audio/mpeg" } }) } } });
  let p;
  m.ecouteurs.fetch({ request: new Request("https://x.io/angloword/audio/a-mot.mp3?s=1", { headers: { Range: "bytes=1-3" } }), respondWith: x => { p = x; } });
  const r = await p;
  assert.equal(r.status, 206);
  assert.equal(r.headers.get("Content-Range"), "bytes 1-3/6");
  assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [1, 2, 3]);
});
