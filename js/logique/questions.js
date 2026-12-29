// Choix des mauvaises réponses et contrôle souple du défi d'écriture.
export function melanger(tableau, rng = Math.random) {
  const t = [...tableau];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

const decouper = texte => texte.toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;]\s*/).map(s => s.replace(/^(un|une|le|la|les|des|se) |^(l'|s')/, "").trim()).filter(Boolean);
const tousSens = f => [f.traduction, ...(f.autresSens ?? []).map(s => s.traduction)].flatMap(decouper);

export function distracteurs(fiche, fiches, rng = Math.random) {
  const siens = new Set(decouper(fiche.traduction)), voisins = new Set(fiche.voisins.map(v => v.mot));
  const possibles = melanger(fiches.filter(f => f.mot !== fiche.mot && !voisins.has(f.mot)
    && !f.voisins.some(v => v.mot === fiche.mot) && !tousSens(f).some(s => siens.has(s))), rng);
  const rang = [...possibles.filter(f => f.nature === fiche.nature), ...possibles.filter(f => f.nature !== fiche.nature)];
  return [...new Set(rang.map(f => f.mot))].slice(0, 2);
}

const jetons = s => s.toLowerCase().replace(/[’‘]/g, "'").split(/[^a-z'-]+/).filter(Boolean);

export function contientMot(phrase, { mot, formes = "" }) {
  const dits = jetons(phrase), mots = jetons(mot);
  const irreguliers = jetons(formes.replace(/\([^)]*\)/g, "")).filter(f => !mots.includes(f));
  return mots.filter(m => m.length > 2 && m !== "someone's").every(m => {
    const racine = m.slice(0, Math.max(3, m.length - 1));
    return dits.some(d => d.startsWith(racine) || irreguliers.includes(d));
  });
}
