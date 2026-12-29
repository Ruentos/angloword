import { el, haut, bouton, accueil, appliquerTheme, pluriel } from "./commun.js";
import { etatInitial } from "../logique/stockage.js";
import { oublierConnus } from "../logique/rituel.js";

const THEMES = [
  { cle: "encre", nom: "Encre & Or", fond: "#1B2340", texte: "#F3EEE3", couleurs: ["#1B2340", "#E3B85C", "#F3EEE3"] },
  { cle: "ocean", nom: "Océan & Corail", fond: "#0F3A3D", texte: "#EAF6F3", couleurs: ["#0F3A3D", "#66D9C6", "#FF7E66"] }];
const section = (titre, ...contenu) => el("div", { class: "section" }, el("h2", {}, titre), contenu);

export function dessiner(app) {
  const { reglages, rituel, connus } = app.etat;
  const regler = (cle, v, plus = {}) => { app.maj({ ...app.etat, ...plus, reglages: { ...reglages, [cle]: v } }); app.redessiner(); };
  return el("div", {}, haut(""), el("h1", { class: "accueil-titre", style: "margin-top:10px" }, "Réglages"),
    section("Mots nouveaux par jour",
      el("div", { class: "tris" }, [5, 10, 15].map(n => el("button", { class: "tri", "aria-pressed": String(n === reglages.rythme),
        onclick: () => regler("rythme", n, rituel?.index === 0 ? { rituel: null } : {}) }, n))),
      el("p", { class: "doux" }, "Le nombre de rappels suit le même réglage. Si le rituel du jour est commencé, le changement vaut pour demain.")),
    section("Couleurs", el("div", { class: "themes" }, THEMES.map(t => el("button", { class: `theme${t.cle === reglages.theme ? " actif" : ""}`,
      style: `background:${t.fond};color:${t.texte}`, "aria-pressed": String(t.cle === reglages.theme),
      onclick: () => { appliquerTheme(t.cle); regler("theme", t.cle); } },
      el("div", { style: "font-weight:700" }, t.nom), el("div", { class: "sw" }, t.couleurs.map(c => el("span", { style: `background:${c}` }))))))),
    connus.length ? section("Mots déjà connus", el("p", { class: "doux" }, `Tu as écarté ${pluriel(connus.length, "mot")} avec « Je connais déjà ».`),
      bouton("Les remettre dans la liste", () => { app.maj(oublierConnus(app.etat)); app.redessiner(); }, "bouton secondaire")) : null,
    section("Progression", el("p", { class: "doux" }, "Ta progression est enregistrée sur ce téléphone seulement. Les sons des mots appris et des 100 prochains y sont gardés pour marcher hors connexion."),
      bouton("Réinitialiser ma progression", () => {
        if (!confirm("Effacer toute ta progression ? Cette action est définitive.")) return;
        app.maj({ ...etatInitial(), reglages });
        app.exercices = {};
        accueil();
      }, "bouton secondaire")),
    section("À propos", el("p", { class: "doux" }, "Fiches rédigées pour Angloword, sens et phonétique contrôlés avec le Wiktionnaire. Voix de synthèse : Kokoro.")));
}
