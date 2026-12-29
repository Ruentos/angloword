// Petits outils partagés par les écrans.
import { adresseSon } from "../logique/hors-ligne.js";

export function el(tag, attrs = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k === "class") n.className = v;
    else if (k === "style") n.style.cssText = v;
    else if (v === true) n.setAttribute(k, "");
    else n.setAttribute(k, v);
  }
  for (const e of enfants.flat(Infinity)) if (e != null && e !== false) n.append(e instanceof Node ? e : String(e));
  return n;
}

export const en = (balise, texte, attrs = {}) => el(balise, { lang: "en", ...attrs }, texte);
export const bouton = (texte, onclick, classe = "bouton") => el("button", { type: "button", class: classe, onclick }, texte);
export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
export const NIVEAUX = { bronze: "Bronze", argent: "Argent", or: "Or" };
export const pastille = c => el("span", { class: `pastille ${c.niveau}` }, NIVEAUX[c.niveau]);

// L'accueil est toujours la première page de l'historique : y revenir n'empile rien pour le bouton Retour du téléphone.
export function accueil() {
  const p = history.state?.p ?? 0;
  if (p) history.go(-p); else location.replace("#/");
}
export const haut = titre => el("div", { class: "entete" }, bouton("← Accueil", accueil, "icone retour"), el("span", { class: "doux" }, titre));
export const centre = (emoji, titre, ...suite) => el("div", { class: "centre" }, el("div", { class: "grand" }, emoji), el("h2", {}, titre), suite);

export const ipa = f => el("div", { class: "ipa" },
  el("span", {}, el("b", {}, "US"), f.ipa.us), el("span", {}, el("b", {}, "UK"), f.ipa.uk));
export const paire = x => el("div", { class: "paire" }, en("p", x.en, { class: "exemple" }), el("p", { class: "doux" }, x.fr));

export const jouerMot = (app, f, vitesse) => app.lecteur.jouer(adresseSon(f, "mot"), f.mot, vitesse);
const jouerPhrase = (app, f) => app.lecteur.jouer(adresseSon(f, "phrase"), f.exemples[0].en);
const rond = (label, onclick) => el("button", { type: "button", class: "rond", "aria-label": label, onclick }, "🔊");
export const exemplePrincipal = (app, f) => el("div", { class: "ligne" }, paire(f.exemples[0]), rond("Écouter la phrase", () => jouerPhrase(app, f)));

export const listeMots = (app, fiches) => el("ul", { class: "liste" }, fiches.map(f => el("li", {},
  el("a", { href: `#/fiche/${f.id}` }, en("span", f.mot, { class: "m" }), el("span", { class: "d" }, f.traduction)),
  app.etat.cartes[f.id] ? el("span", { class: `pastille ${app.etat.cartes[f.id].niveau}`, role: "img", "aria-label": NIVEAUX[app.etat.cartes[f.id].niveau] }) : null,
  rond(`Écouter ${f.mot}`, () => jouerMot(app, f)))));

const COULEURS = { encre: "#1B2340", ocean: "#0F3A3D" };
export function appliquerTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = COULEURS[theme] ?? COULEURS.encre;
}
