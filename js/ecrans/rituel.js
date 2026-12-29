// Rituel du jour, tour bonus, bilan et défi d'écriture.
import { el, en, haut, centre, bouton, accueil, pastille, pluriel } from "./commun.js";
import { question } from "./cartes.js";
import { ouvrirRituel, repondre, dejaConnu, repondreBonus, validerDefi, rappel } from "../logique/rituel.js";
import { serieAffichee } from "../logique/serie.js";
import { contientMot } from "../logique/questions.js";

const ficheDe = (app, id) => app.fiches.find(f => f.id === id);
const page = (titre, ...contenu) => el("div", { class: "page" }, haut(titre), contenu);

// Enregistre l'état ; faux si le jour a changé entre-temps (la réponse ne compte pas).
function noter(app, etat) {
  if (etat === app.etat) { accueil(); return false; }
  app.maj(etat);
  return true;
}

function ouvrir(app) {
  const jour = app.aujourdhui(), etat = ouvrirRituel(app.etat, app.fiches, jour);
  if (etat !== app.etat) app.maj(etat);
  return { jour, r: etat.rituel };
}

export function dessiner(app, param, { sonner = false } = {}) {
  const { jour, r } = ouvrir(app);
  if (!r.etapes.length) return page("", centre("🌙", "Rien de neuf aujourd'hui", el("p", { class: "doux" }, "Tous tes mots sont à jour."),
    el("div", { class: "actions" }, bouton("Accueil", accueil))));
  if (r.fini) return fin(app, r, jour);
  const { type, id } = r.etapes[r.index], suivant = () => app.redessiner({ sonner: true });
  return page("", question(app, {
    type, fiche: ficheDe(app, id), sonner, suivant,
    progression: { index: r.index, total: r.etapes.length, titre: "Rituel du jour" },
    resultat: reussi => noter(app, repondre(app.etat, app.aujourdhui(), reussi)),
    extra: type === "ecoute" ? bouton("Je connais déjà ce mot", () => { if (noter(app, dejaConnu(app.etat, app.fiches, app.aujourdhui()))) suivant(); }, "lien") : null,
  }));
}

function fin(app, r, jour) {
  const fiches = [...new Set(r.etapes.map(e => e.id))].map(id => ficheDe(app, id)).filter(Boolean);
  const defi = r.defi.id && !r.defi.fait && ficheDe(app, r.defi.id);
  return page("", centre("🎉", "Rituel terminé",
    el("p", {}, `Bonnes réponses · ${r.etapes.filter(e => e.reussi).length} / ${r.etapes.length}`),
    el("p", { class: "doux" }, `🔥 ${pluriel(serieAffichee(app.etat.serie, jour), "jour")} d'affilée`)),
    el("ul", { class: "resume" }, fiches.map(f => el("li", {}, en("a", f.mot, { class: "m", href: `#/fiche/${f.id}` }),
      app.etat.cartes[f.id] ? pastille(app.etat.cartes[f.id]) : null))),
    el("p", { class: "doux" }, "Bronze à la découverte, argent après un exercice ou un rappel réussi, or après un défi d'écriture."),
    defi ? ecrire(app, defi) : r.defi.fait ? el("p", { class: "doux centre" }, "✍️ Défi d'écriture relevé.") : null,
    el("div", { class: "actions" },
      r.bonus.length ? el("a", { class: "bouton secondaire", href: "#/bonus" }, "🎁 Tour bonus") : null,
      bouton(defi ? "Plus tard" : "Retour à l'accueil", accueil, defi ? "lien" : "bouton")));
}

function ecrire(app, f) {
  const texte = el("textarea", { lang: "en", placeholder: "Écris une phrase en anglais…", "aria-label": "Ta phrase" });
  const avert = el("div"), zone = el("div");
  let averti = false;
  const juger = juste => { if (noter(app, validerDefi(app.etat, app.aujourdhui(), juste))) app.redessiner(); };
  const valider = bouton("Valider ma phrase", () => {
    if (!averti && !contientMot(texte.value, f)) {
      averti = true;
      avert.replaceChildren(el("p", { class: "avert" }, `Je ne retrouve pas « ${f.mot} » dans ta phrase.`));
      valider.textContent = "Valider quand même";
      return;
    }
    texte.readOnly = true;
    valider.remove();
    avert.replaceChildren();
    zone.replaceChildren(el("p", { class: "titre" }, "Compare avec ces exemples"),
      el("ul", {}, f.exemples.map(x => en("li", x.en, { class: "exemple" }))),
      el("p", { class: "doux" }, "Ta phrase emploie-t-elle bien le mot ?"),
      el("div", { class: "actions rangee" }, bouton("Oui ✓", () => juger(true)), bouton("À revoir", () => juger(false), "bouton secondaire")));
  });
  valider.disabled = true;
  texte.addEventListener("input", () => { valider.disabled = !texte.value.trim(); });
  return el("div", { class: "panneau" }, el("div", { class: "libelle", style: "margin-top:0" }, "Défi d'écriture · facultatif"),
    en("div", f.mot, { class: "mot", style: "font-size:30px" }), el("p", { class: "doux" }, f.traduction), texte, avert,
    el("div", { class: "actions" }, valider), zone);
}

export function dessinerBonus(app, param, { sonner = false } = {}) {
  const { r } = ouvrir(app);
  const f = r.fini && r.bonus.map(id => ficheDe(app, id)).find(f => f && app.etat.cartes[f.id]);
  if (!f) return page("Tour bonus", centre("✨", "Tout est à jour", el("div", { class: "actions" }, bouton("Retour à l'accueil", accueil))));
  return page("Tour bonus", question(app, {
    type: rappel(app.etat.cartes[f.id]), fiche: f, sonner, suivant: () => app.redessiner({ sonner: true }),
    texteSuivant: r.bonus.length > 1 ? "Encore un" : "Terminer",
    resultat: reussi => noter(app, repondreBonus(app.etat, f.id, reussi, app.aujourdhui())),
  }));
}
