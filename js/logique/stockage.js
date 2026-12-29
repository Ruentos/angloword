export const CLE = "angloword.v1";
const objet = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});

export const etatInitial = () => ({
  version: 1, cartes: {}, connus: [], rituel: null,
  serie: { compte: 0, dernierJour: null, jokerSemaine: null },
  reglages: { theme: "encre", rythme: 5 },
});

const stockage = () => globalThis.localStorage;

// Ne lève jamais : un état absent, abîmé ou d'une autre version donne un état neuf.
export function charger(store) {
  const neuf = etatInitial();
  let s, brut;
  try {
    s = store ?? stockage();
    brut = s.getItem(CLE);
    if (!brut) return neuf;
    const e = JSON.parse(brut);
    if (e?.version !== 1) throw new Error("version");
    return { ...neuf, cartes: objet(e.cartes), connus: Array.isArray(e.connus) ? e.connus : [],
      rituel: Array.isArray(e.rituel?.etapes) ? e.rituel : null,
      serie: { ...neuf.serie, ...objet(e.serie) }, reglages: { ...neuf.reglages, ...objet(e.reglages) } };
  } catch {
    try { if (brut) s.setItem(`${CLE}.secours`, brut); } catch { /* stockage bloqué */ }
    return neuf;
  }
}

export function sauver(etat, store) {
  try { (store ?? stockage()).setItem(CLE, JSON.stringify(etat)); return true; } catch { return false; }
}
