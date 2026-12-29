// Contrôle les lots et les réunit dans data/fiches.json.  Usage : npm run construire
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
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

export function lireLots() {
  const dossier = join(RACINE, "contenu");
  return readdirSync(dossier).filter(n => /^lot-\d+\.json$/.test(n)).sort()
    .flatMap(n => JSON.parse(readFileSync(join(dossier, n), "utf8")));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fiches = lireLots(), erreurs = valider(fiches);
  if (erreurs.length) { console.error(erreurs.join("\n")); process.exit(1); }
  writeFileSync(join(RACINE, "data", "fiches.json"), JSON.stringify(fiches));
  console.log(`${fiches.length} fiches`);
}
