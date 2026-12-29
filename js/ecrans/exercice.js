// Entraînement libre : 10 mots du carnet, sans effet sur les rappels.
import { el, haut, centre, bouton, accueil, listeMots } from "./commun.js";
import { question } from "./cartes.js";
import { melanger } from "../logique/questions.js";
import { inedits } from "../logique/rituel.js";

const TITRES = { ecoute: "Écoute", dictee: "Dictée" };

export function dessiner(app, type) {
  if (!TITRES[type]) type = "ecoute";
  if (app.exercices[type]) return app.exercices[type].noeud;      // ouvrir une fiche puis revenir ne relance pas l'exercice
  const exo = app.exercices[type] = { fini: false };
  const appris = melanger(app.fiches.filter(f => f.id in app.etat.cartes)), nouveaux = new Set(inedits(app.etat, app.fiches));
  const autres = app.fiches.filter(f => nouveaux.has(f.id));
  const mots = melanger([...appris, ...autres].slice(0, 10)), rates = [];
  const zone = el("div", { class: "page" });
  function montrer(i) {
    window.scrollTo(0, 0);
    if (i === mots.length) {
      exo.fini = true;
      return zone.replaceChildren(centre("🎉", "Terminé", el("p", {}, `Bonnes réponses · ${mots.length - rates.length} / ${mots.length}`)),
        rates.length ? el("div", {}, el("h2", { class: "titre-section" }, "À revoir"), listeMots(app, rates)) : "",
        el("div", { class: "actions" }, bouton("Retour à l'accueil", accueil)));
    }
    zone.replaceChildren(question(app, { type, fiche: mots[i], sonner: i > 0,
      progression: { index: i, total: mots.length, titre: TITRES[type] },
      resultat: reussi => { if (!reussi) rates.push(mots[i]); },
      suivant: () => montrer(i + 1), texteSuivant: i + 1 < mots.length ? "Suivant" : "Voir le bilan" }));
  }
  montrer(0);
  return exo.noeud = el("div", { class: "page" }, haut(TITRES[type]), zone);
}
