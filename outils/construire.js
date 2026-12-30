// Contrôle les lots et les réunit dans data/fiches.json.  Usage : npm run construire
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const plein = v => typeof v === "string" && v.trim() !== "";
const bilingue = x => plein(x?.en) && plein(x?.fr);

export function valider(fiches) {
  const erreurs = [], vus = new Set();
  for (const f of fiches) {
    const err = m => erreurs.push(`${f.id ?? f.mot ?? "?"} : ${m}`);
    if (!/^[a-z]+(-[a-z]+)*$/.test(f.id ?? "")) err("id mal formé");
    if (vus.has(f.id)) err("id en double");
    vus.add(f.id);
    for (const c of ["mot", "nature", "registre", "niveau", "traduction", "definition"]) if (!plein(f[c])) err(`${c} manque`);
    for (const a of ["us", "uk"]) if (!/^\/.+\/$/.test(f.ipa?.[a] ?? "")) err(`ipa.${a} manque ou n'est pas entre barres`);
    if (!Array.isArray(f.exemples) || f.exemples.length < 2 || !f.exemples.every(bilingue)) err("exemples : au moins 2, traduits");
    if (!Array.isArray(f.autresSens) || !f.autresSens.every(s => plein(s.traduction) && bilingue(s.exemple))) err("autresSens incomplets");
    if (!f.associations?.length || !f.associations.every(plein)) err("associations manquent");
    if (!f.voisins?.length || !f.voisins.every(v => plein(v.mot) && plein(v.nuance))) err("voisins manquent");
    const b = (f.bluffs ?? []).map(x => String(x).trim().toLowerCase());
    if (new Set(b).size !== 2 || b.length !== 2 || b.includes("") || b.includes(f.traduction?.trim().toLowerCase())) {
      err("bluffs : 2, distincts et différents de la traduction");
    }
    const trouOk = t => t.phrase?.split("____").length === 2 && new Set(t.options).size === t.options?.length
      && t.options.length >= 3 && t.options.includes(t.reponse);
    if (!f.trous?.length || !f.trous.every(trouOk)) err("trous : un seul ____, 3 options distinctes, réponse parmi elles");
  }
  return erreurs;
}

// Une seule convention : rien sur un mot d'une syllabe, un seul accent principal (le dernier) dans une locution.
export function accents(ipa) {
  const noyaux = ipa.match(/aɪ|aʊ|ɔɪ|eɪ|oʊ|əʊ|ɪə|eə|ʊə|[aæɑɒɔəɛeɜiɪoʊuʌ]ː?/g) ?? [];
  if (noyaux.length < 2) return ipa.replace(/[ˈˌ]/g, "");
  return ipa.includes(" ") ? ipa.replace(/ˈ(?=.*ˈ)/g, "ˌ") : ipa;
}

// Seuls les lots relus partent en ligne : contenu/dernier-lot.txt porte le numéro du dernier.
export function lireLots(jusqua = Number(readFileSync(join(RACINE, "contenu", "dernier-lot.txt"), "utf8"))) {
  const dossier = join(RACINE, "contenu");
  return readdirSync(dossier).filter(n => /^lot-\d+\.json$/.test(n) && parseInt(n.slice(4)) <= jusqua).sort()
    .flatMap(n => JSON.parse(readFileSync(join(dossier, n), "utf8")))
    .map(f => ({ ...f, ipa: { us: accents(f.ipa?.us ?? ""), uk: accents(f.ipa?.uk ?? "") } }));
}

const sha = (morceaux, n) => { const h = createHash("sha1"); morceaux.forEach(m => h.update(m)); return h.digest("hex").slice(0, n); };

// Change dès qu'un fichier de l'app change ; les fins de ligne de Windows sont ignorées.
export function empreinte() {
  const fichiers = [...readFileSync(join(RACINE, "sw.js"), "utf8").match(/FICHIERS = \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
  return sha(fichiers.filter(f => f !== "./").map(f => {
    const b = readFileSync(join(RACINE, f));
    return f.endsWith(".png") ? b : b.toString("utf8").replace(/\r\n/g, "\n");
  }), 10);
}

// Empreinte des deux sons, pour que le téléphone remplace un son refait.
export function avecSon(f) {
  const p = ["mot", "phrase"].map(t => join(RACINE, "audio", `${f.id}-${t}.mp3`));
  return p.every(existsSync) ? { ...f, son: sha(p.map(x => readFileSync(x)), 8) } : f;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--lot");
  if (i > 0) {                                 // contrôle d'un seul lot en cours de rédaction, sans rien écrire
    const n = process.argv[i + 1], lire = f => readFileSync(join(RACINE, "contenu", f), "utf8");
    const lot = JSON.parse(lire(`lot-${n}.json`)), attendus = lire(`a-rediger/lot-${n}.txt`).trim().split(/\r?\n/);
    const erreurs = valider(lot);
    attendus.forEach((m, k) => { if (lot[k]?.mot !== m) erreurs.push(`position ${k + 1} : « ${m} » attendu, « ${lot[k]?.mot} » trouvé`); });
    if (lot.length !== attendus.length) erreurs.push(`${lot.length} fiches au lieu de ${attendus.length}`);
    console.log(erreurs.length ? erreurs.join("\n") : `lot ${n} : ${lot.length} fiches, aucune erreur`);
    process.exit(erreurs.length ? 1 : 0);
  }
  const fiches = lireLots(), erreurs = valider(fiches);
  if (erreurs.length) { console.error(erreurs.join("\n")); process.exit(1); }
  writeFileSync(join(RACINE, "data", "fiches.json"), JSON.stringify(fiches.map(avecSon)));
  const sw = join(RACINE, "sw.js");
  writeFileSync(sw, readFileSync(sw, "utf8").replace(/angloword-app-\w*/, `angloword-app-${empreinte()}`));
  console.log(`${fiches.length} fiches`);
}
