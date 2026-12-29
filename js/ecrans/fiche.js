// Fiche complète d'un mot.
import { el, en, haut, ipa, paire, jouerMot, jouerPhrase } from "./commun.js";

const panneau = (titre, ...contenu) => el("div", { class: "panneau" }, el("p", { class: "titre" }, titre), contenu);

export function dessiner(app, id) {
  const f = app.fiches.find(x => x.id === id);
  if (!f) return el("div", {}, haut(""), el("p", { class: "vide" }, "Ce mot n'existe pas."));
  return el("div", {}, haut(""),
    en("h1", f.mot, { class: "mot", style: "margin-top:14px" }), ipa(f),
    el("div", { class: "nature", style: "margin-bottom:0" }, `${f.nature} · ${f.registre} · ${f.niveau}`),
    el("div", { class: "sons" },
      el("button", { class: "son fort", onclick: () => jouerMot(app, f) }, "🔊 Écouter"),
      el("button", { class: "son", onclick: () => jouerMot(app, f, 0.7) }, "🐢 Lent")),
    el("div", { class: "panneau" }, el("p", { class: "traduction" }, f.traduction), en("p", f.definition, { class: "doux" })),
    panneau("Exemples", el("div", { class: "ligne" }, paire(f.exemples[0]),
      el("button", { class: "rond", "aria-label": "Écouter la phrase", onclick: () => jouerPhrase(app, f) }, "🔊")),
      f.exemples.slice(1).map(paire)),
    f.piege ? panneau("⚠️ Piège", el("p", {}, f.piege)) : null,
    f.autresSens.length ? panneau(f.autresSens.length > 1 ? "Autres sens" : "Autre sens",
      f.autresSens.map(s => el("div", {}, el("p", {}, s.traduction), paire(s.exemple)))) : null,
    panneau("Se dit souvent", el("div", { class: "associations" }, f.associations.map(a => en("span", a)))),
    panneau("À comparer", el("ul", {}, f.voisins.map(v => el("li", {}, en("strong", v.mot), " : ", v.nuance)))),
    f.formes ? panneau("Formes", en("p", f.formes)) : null);
}
