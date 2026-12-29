// Accueil de l'essai : exercices et liste des mots.
import { el, listeMots } from "./commun.js";

const tuile = (href, emoji, titre, texte, principale) => el("a", { class: `tuile${principale ? " principale" : ""}`, href },
  el("span", { class: "emoji" }, emoji), el("div", {}, el("div", { class: "t" }, titre), el("div", { class: "s" }, texte)));

export function dessiner(app) {
  for (const [titre, x] of Object.entries(app.exercices)) if (x.fini) delete app.exercices[titre];   // prêt pour une nouvelle partie
  return el("div", {},
    el("h1", { class: "accueil-titre" }, "Angloword"),
    el("p", { class: "accueil-sous" }, `Essai · ${app.fiches.length} mots à écouter et à comprendre.`),
    el("div", { class: "tuiles" },
      tuile("#/ecoute", "🎧", "Écoute", "Entends le mot, trouve son sens", true),
      tuile("#/dictee", "✏️", "Dictée", "Entends le mot, écris-le")),
    el("h2", { class: "titre-section" }, "Les mots"), listeMots(app, app.fiches));
}
