// Les questions. Chaque carte appelle resultat(reussi) une seule fois.
import { el, en, bouton, ipa, jouerMot, exemplePrincipal } from "./commun.js";
import { corriger } from "../logique/dictee.js";
import { melanger, distracteurs } from "../logique/questions.js";

const libelle = texte => el("div", { class: "libelle centre", tabindex: "-1" }, texte);
const ecouteurs = (app, f) => [
  el("button", { type: "button", class: "ecouter", "aria-label": "Écouter le mot", onclick: () => jouerMot(app, f) }, "🔊"),
  bouton("🐢 Plus lentement", () => jouerMot(app, f, 0.7), "lien lent")];

function choix(textes, bonne, resultat, attrs = {}) {
  const boutons = melanger(textes).map(t => el("button", { type: "button", class: "option", ...attrs, onclick: () => {
    for (const b of boutons) {
      b.disabled = true;
      b.classList.add(b.textContent === bonne ? "juste" : b.textContent === t ? "faux" : "eteinte");
    }
    resultat(t === bonne);
  } }, t));
  return el("div", { class: "options" }, boutons);
}

// Entendre le mot, choisir son sens. « Voir le mot » sert quand on ne peut pas mettre le son.
function ecoute(app, f, resultat, titre = "Que veut dire ce mot ?") {
  const indice = el("div", { class: "centre" }, bouton("👁 Voir le mot", () =>
    indice.replaceChildren(en("div", f.mot, { class: "mot" }), ipa(f)), "lien"));
  return el("div", {}, libelle(titre), ecouteurs(app, f), indice, choix([f.traduction, ...f.bluffs], f.traduction, resultat));
}

// Du français vers l'anglais.
const versAnglais = (app, f, resultat) => el("div", {}, libelle("Rappel · comment dit-on en anglais ?"),
  el("p", { class: "phrase centre" }, f.traduction),
  choix([f.mot, ...distracteurs(f, app.fiches)], f.mot, r => { jouerMot(app, f); resultat(r); }, { lang: "en" }));

function motJuste(app, f, resultat) {
  const t = f.trous[0], [avant, apres] = t.phrase.split("____");
  const trou = el("span", { class: "plat" }, "\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0");
  return el("div", {}, libelle("Le mot juste · complète la phrase"), en("p", [avant, trou, apres], { class: "phrase" }),
    choix(t.options, t.reponse, r => { trou.textContent = t.reponse; jouerMot(app, f); resultat(r); }, { lang: "en" }));
}

function dictee(app, f, resultat) {
  // Corrections et suggestions du clavier coupées : elles donneraient la réponse.
  const champ = el("input", { class: "saisie", type: "text", lang: "en", "aria-label": "Ta réponse", placeholder: "Écris ce que tu entends",
    autocomplete: "off", autocorrect: "off", autocapitalize: "none", spellcheck: "false", enterkeyhint: "done" });
  const valider = el("button", { class: "bouton", disabled: true }, "Valider");
  const boutons = el("div", { class: "actions" }, valider, bouton("Je ne sais pas", () => finir(false), "lien"));
  let fini = false;
  function finir(reussi) {
    if (fini) return;
    fini = true;
    champ.readOnly = true;
    champ.blur();                        // referme le clavier pour laisser voir la réponse
    boutons.remove();
    resultat(reussi);
  }
  champ.addEventListener("input", () => { valider.disabled = !champ.value.trim(); });
  return el("form", { onsubmit: e => { e.preventDefault(); if (champ.value.trim()) finir(corriger(champ.value, f.mot)); } },
    libelle("Dictée · écris le mot en anglais"), ecouteurs(app, f),
    el("p", { class: "doux centre" }, f.traduction), champ, boutons);
}

export const CARTES = {
  ecoute, motjuste: motJuste, dictee, "rappel-mot": versAnglais,
  "rappel-sens": (app, f, r) => ecoute(app, f, r, "Rappel · que veut dire ce mot ?"),
};
// Sons lancés d'office au passage à la carte suivante ; pour les autres, le son donnerait la réponse.
const PARLANTES = new Set(["ecoute", "dictee", "rappel-sens"]);

// Question, puis réponse détaillée et bouton pour continuer. progression : { index, total, titre }.
export function question(app, { type, fiche: f, progression, resultat, suivant, texteSuivant = "Suivant", sonner, extra }) {
  const suite = el("div"), avant = el("div", { class: "actions" }, extra);
  const carte = CARTES[type](app, f, reussi => {
    avant.remove();
    if (resultat(reussi) === false) return;
    suite.replaceChildren(
      el("div", { class: "panneau", tabindex: "-1" },
        el("div", { class: `verdict ${reussi ? "ok" : "ko"}` }, reussi ? "Bien vu !" : "Raté, mais tu le sais maintenant."),
        en("h1", f.mot, { class: "mot" }), ipa(f),
        el("p", { class: "traduction", style: "margin-top:12px" }, f.traduction), exemplePrincipal(app, f),
        f.piege ? el("p", { class: "doux" }, `⚠️ ${f.piege}`) : null,
        el("a", { class: "doux", href: `#/fiche/${f.id}` }, "Voir la fiche complète")),
      el("div", { class: "actions" }, bouton(texteSuivant, suivant)));
    suite.firstChild.focus({ preventScroll: true });      // clavier et lecteur d'écran suivent la réponse
    suite.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  if (sonner) requestAnimationFrame(() => carte.querySelector(".libelle").focus({ preventScroll: true }));
  if (sonner && PARLANTES.has(type)) jouerMot(app, f);
  return el("div", { class: "page" }, carte, extra ? avant : null, suite, progression ? el("div", { class: "bas" },
    el("div", { class: "barre" }, el("i", { style: `width:${(progression.index / progression.total) * 100}%` })),
    el("div", { class: "pied" }, el("span", {}, `${progression.index + 1} / ${progression.total}`), el("span", {}, progression.titre))) : null);
}
