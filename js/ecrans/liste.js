// Accueil de l'essai : exercices, comparaison des voix, liste des mots.
import { el, en, listeMots } from "./commun.js";

const tuile = (href, emoji, titre, texte, principale) => el("a", { class: `tuile${principale ? " principale" : ""}`, href },
  el("span", { class: "emoji" }, emoji), el("div", {}, el("div", { class: "t" }, titre), el("div", { class: "s" }, texte)));

const COMPARER = [["thorough", "thorough"], ["record-verbe", "record"], ["schedule", "schedule"]];
const VOIX = [["af_heart", "Femme"], ["am_michael", "Homme"]];

function voix(app) {
  const ecouter = (cle, nom, id, mot, type) => el("button", { class: "rond", "aria-label": `${mot}, ${type}, voix ${nom}`,
    onclick: () => {
      const f = app.fiches.find(x => x.id === id);
      app.lecteur.jouer(`audio/comparaison/${cle}-${id}-${type}.mp3`, type === "mot" ? f.mot : f.exemples[0].en);
    } }, "🔊");
  return el("div", { class: "panneau" }, el("div", { class: "voix" },
    el("span"), VOIX.map(([, nom]) => el("span", { class: "tete" }, nom)),
    COMPARER.flatMap(([id, mot]) => ["mot", "phrase"].flatMap(type => [
      type === "mot" ? en("strong", mot) : el("span", { class: "doux" }, "dans une phrase"),
      ...VOIX.map(([cle, nom]) => ecouter(cle, nom, id, mot, type))]))));
}

export function dessiner(app) {
  for (const [titre, x] of Object.entries(app.exercices)) if (x.fini) delete app.exercices[titre];   // prêt pour une nouvelle partie
  return el("div", {},
    el("h1", { class: "accueil-titre" }, "Angloword"),
    el("p", { class: "accueil-sous" }, `Essai · ${app.fiches.length} mots à écouter et à comprendre.`),
    el("div", { class: "tuiles" },
      tuile("#/ecoute", "🎧", "Écoute", "Entends le mot, trouve son sens", true),
      tuile("#/dictee", "✏️", "Dictée", "Entends le mot, écris-le")),
    el("h2", { class: "titre-section" }, "Compare les voix"), voix(app),
    el("h2", { class: "titre-section" }, "Les mots"), listeMots(app, app.fiches));
}
