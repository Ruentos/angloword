// Rituel du jour : mots nouveaux à l'oreille, mots justes, dictées, puis rappels espacés.
import { ajouterJours } from "./dates.js";
import { enregistrerJour, garderJour } from "./serie.js";

export const INTERVALLES = [1, 3, 7, 14, 30, 60, 120];
const DERNIERE = INTERVALLES.length - 1;
const etape = (type, id) => ({ type, id, fait: false, reussi: null });

function nouvelleCarte(id, reussi, jour) {
  const n = reussi ? 1 : 0;
  return { id, niveau: "bronze", etape: n, du: ajouterJours(jour, INTERVALLES[n]), cueilli: jour, vues: 1, reussites: n };
}

function revoir(carte, reussi, jour) {
  const n = reussi ? Math.min(carte.etape + 1, DERNIERE) : 0;
  return { ...carte, etape: n, niveau: reussi && carte.niveau === "bronze" ? "argent" : carte.niveau,
    du: ajouterJours(jour, INTERVALLES[n]), vues: carte.vues + 1, reussites: carte.reussites + (reussi ? 1 : 0) };
}

export const rappel = carte => (carte.vues % 2 ? "rappel-sens" : "rappel-mot");

export const inedits = (etat, fiches) => {
  const connus = new Set(etat.connus);
  return fiches.filter(f => !(f.id in etat.cartes) && !connus.has(f.id)).map(f => f.id);
};

export function composerRituel(etat, fiches, jour) {
  const n = etat.reglages.rythme;
  const nouveaux = inedits(etat, fiches).slice(0, n);
  const dus = fiches.map(f => etat.cartes[f.id]).filter(c => c && c.du <= jour)
    .sort((a, b) => (a.du < b.du ? -1 : a.du > b.du ? 1 : 0));
  const rappels = dus.slice(0, n);
  const etapes = nouveaux.map(id => etape("ecoute", id));
  for (let i = 0; i < nouveaux.length; i += 5) {      // un mot juste et une dictée pour 5 mots nouveaux
    etapes.push(etape("motjuste", nouveaux[i]), etape("dictee", nouveaux[i + 1] ?? nouveaux[i]));
  }
  etapes.push(...rappels.map(c => etape(rappel(c), c.id)));
  return { jour, etapes, index: 0, fini: false, bonus: dus.slice(n).map(c => c.id),
    defi: { id: nouveaux[0] ?? rappels[0]?.id ?? null, fait: false } };
}

// Rituel du jour, repris ou composé. Une mise à jour peut avoir retiré des fiches : leurs étapes disparaissent.
export function ouvrirRituel(etat, fiches, jour) {
  const r = etat.rituel;
  if (r?.jour !== jour || (!r.etapes.length && !r.fini)) return { ...etat, rituel: composerRituel(etat, fiches, jour) };
  const ids = new Set(fiches.map(f => f.id)), la = x => ids.has(x.id);
  const bonus = r.bonus.filter(id => ids.has(id)), defi = !r.defi.id || la(r.defi) ? r.defi : { id: null, fait: false };
  if (r.etapes.every(la) && bonus.length === r.bonus.length && defi === r.defi) return etat;
  const etapes = r.etapes.filter(la), index = r.etapes.slice(0, r.index).filter(la).length;
  if (!etapes.length && !r.fini) return { ...etat, rituel: composerRituel(etat, fiches, jour) };
  const fini = r.fini || index === etapes.length;
  return { ...etat, rituel: { ...r, etapes, index, bonus, defi, fini }, serie: fini ? enregistrerJour(etat.serie, jour) : etat.serie };
}

export function repondre(etat, jour, reussi) {
  const r = etat.rituel;
  if (!r || r.jour !== jour || r.fini || r.index >= r.etapes.length) return etat;    // réponse d'un autre jour : ignorée
  const { type, id } = r.etapes[r.index], cartes = { ...etat.cartes }, carte = cartes[id];
  if (type === "ecoute") cartes[id] = nouvelleCarte(id, reussi, jour);
  else if (type.startsWith("rappel")) { if (carte) cartes[id] = revoir(carte, reussi, jour); }
  else if (reussi && carte?.niveau === "bronze") cartes[id] = { ...carte, niveau: "argent" };
  const etapes = r.etapes.map((x, i) => (i === r.index ? { ...x, fait: true, reussi } : x));
  const index = r.index + 1, fini = index === etapes.length;
  return { ...etat, cartes, rituel: { ...r, etapes, index, fini }, serie: fini ? enregistrerJour(etat.serie, jour) : etat.serie };
}

// Le mot nouveau affiché est déjà su : un autre prend sa place, ou le rituel raccourcit s'il n'y en a plus.
export function dejaConnu(etat, fiches, jour) {
  const r = etat.rituel, actuelle = r?.etapes[r.index];
  if (r?.jour !== jour || actuelle?.type !== "ecoute") return etat;
  const e2 = { ...etat, connus: [...etat.connus, actuelle.id] };
  const pris = new Set(r.etapes.map(x => x.id));
  const autre = inedits(e2, fiches).find(id => !pris.has(id)) ?? null;
  const etapes = r.etapes.map(x => (x.id === actuelle.id ? { ...x, id: autre } : x)).filter(x => x.id);
  const fini = r.index > 0 && r.index >= etapes.length;
  const defi = r.defi.id === actuelle.id ? { id: autre ?? etapes[0]?.id ?? null, fait: false } : r.defi;
  return { ...e2, rituel: { ...r, etapes, fini, defi }, serie: fini ? enregistrerJour(etat.serie, jour) : etat.serie };
}

export const oublierConnus = etat => ({ ...etat, connus: [] });

export function validerDefi(etat, jour, juste) {
  const r = etat.rituel, id = r?.defi.id;
  if (!id || r.jour !== jour) return etat;
  const carte = etat.cartes[id];
  const cartes = juste && carte ? { ...etat.cartes, [id]: { ...carte, niveau: "or" } } : etat.cartes;
  return { ...etat, cartes, rituel: { ...r, defi: { id, fait: true } } };
}

export function repondreBonus(etat, id, reussi, jour) {
  const r = etat.rituel;
  if (r?.jour !== jour || !r.bonus.includes(id)) return etat;
  const carte = etat.cartes[id];
  return { ...etat, cartes: carte ? { ...etat.cartes, [id]: revoir(carte, reussi, jour) } : etat.cartes,
    rituel: { ...r, bonus: r.bonus.filter(x => x !== id) } };
}

// Rien à jouer aujourd'hui : la série ne doit pas en souffrir.
export function marquerJourVide(etat, jour) {
  const r = etat.rituel;
  if (r?.jour !== jour || r.etapes.length) return etat;
  const serie = garderJour(etat.serie, jour);
  return serie === etat.serie ? etat : { ...etat, serie };
}
