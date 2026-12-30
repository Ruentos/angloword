// Vue compacte d'un lot pour la relecture, et application des corrections.
// Lire :     node outils/relire.js 009
// Corriger : node outils/relire.js 009 corrections.json     → [{ "id": "carry-on", "champ": "bluffs.0", "valeur": "…" }]
import { readFileSync, writeFileSync } from "node:fs";
const [lot, corrections] = process.argv.slice(2), chemin = new URL(`../contenu/lot-${lot}.json`, import.meta.url);
const fiches = JSON.parse(readFileSync(chemin, "utf8"));
if (corrections) {
  const liste = JSON.parse(readFileSync(corrections, "utf8"));
  for (const { id, champ, valeur } of liste) {
    let o = fiches.find(f => f.id === id);
    if (!o) throw new Error(`fiche inconnue : ${id}`);
    const pas = champ.split("."), cle = pas.pop();
    for (const p of pas) { o = o[p]; if (o === undefined || o === null) throw new Error(`champ inconnu : ${id} ${champ}`); }
    if (["id", "mot"].includes(champ)) throw new Error(`champ interdit : ${id} ${champ}`);
    if (valeur === null) Array.isArray(o) ? o.splice(Number(cle), 1) : delete o[cle]; else o[cle] = valeur;
  }
  writeFileSync(chemin, JSON.stringify(fiches, null, 2) + "\n");
  console.log(`lot ${lot} : ${liste.length} corrections appliquées`);
} else for (const f of fiches) {
  const e = x => `${x.en} = ${x.fr}`;
  console.log([`## ${f.id} [${f.mot}] ${f.nature}, ${f.registre}, ${f.niveau} ${f.ipa.us} ${f.ipa.uk}${["formes", "phonemes", "phonemesPhrase"].map(c => (f[c] ? ` | ${c}: ${f[c]}` : "")).join("")}`,
    `traduction: ${f.traduction} | definition: ${f.definition}`,
    ...f.autresSens.map((s, i) => `autresSens.${i}: ${s.traduction} : ${s.exemple ? e(s.exemple) : ""}`),
    ...f.exemples.map((x, i) => `exemples.${i}: ${e(x)}`),
    `associations: ${f.associations.join(" ; ")}`, `voisins: ${f.voisins.map(v => `${v.mot} (${v.nuance})`).join(" ; ")}`,
    f.piege ? `piege: ${f.piege}` : "", `bluffs: ${f.bluffs.join(" ; ")}`,
    ...f.trous.map((t, i) => `trous.${i}: ${t.phrase} [${t.options.join(" / ")}] = ${t.reponse}`)].filter(Boolean).join("\n"));
}
