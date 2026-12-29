// Garde sur le téléphone le son des mots appris et des prochains.
import { inedits } from "./rituel.js";

const CACHE = "angloword-audio";
export const adresseSon = (f, type) => `audio/${f.id}-${type}.mp3?s=${f.son}`;

export function sonsAGarder(etat, fiches, prochains = 100) {
  const suivants = new Set(inedits(etat, fiches).slice(0, prochains));
  return fiches.filter(f => f.id in etat.cartes || suivants.has(f.id)).flatMap(f => [adresseSon(f, "mot"), adresseSon(f, "phrase")]);
}

let enCours = false;
export async function synchroniser(etat, fiches) {
  if (enCours || !globalThis.caches || !navigator.onLine || navigator.connection?.saveData) return;
  enCours = true;
  try {
    const cache = await caches.open(CACHE);
    const voulus = new Set(sonsAGarder(etat, fiches).map(u => new URL(u, document.baseURI).href));
    for (const r of await cache.keys()) if (!voulus.delete(r.url)) await cache.delete(r);
    const file = [...voulus];
    const tirer = async () => { for (let u; (u = file.shift());) { const r = await fetch(u); if (r.status === 200) await cache.put(u, r); } };
    await Promise.all([tirer(), tirer(), tirer(), tirer()]);
  } catch (e) {
    console.warn("sons hors connexion", e);        // reprise au prochain lancement
  } finally { enCours = false; }
}
