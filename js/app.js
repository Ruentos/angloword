// Angloword (essai) : chargement et navigation. L'adresse porte l'écran, pour que le bouton Retour du téléphone marche.
import { el } from "./ecrans/commun.js";
import { lecteurNavigateur } from "./logique/son.js";
import * as liste from "./ecrans/liste.js";
import * as fiche from "./ecrans/fiche.js";
import * as ecoute from "./ecrans/ecoute.js";
import * as dictee from "./ecrans/dictee.js";

const ECRANS = { "": liste, fiche, ecoute, dictee };
const racine = document.getElementById("ecran");
const app = { fiches: [], lecteur: lecteurNavigateur(), exercices: {} };

function afficher() {
  app.lecteur.arreter();
  const [, ecran = "", param] = location.hash.split("/");
  racine.replaceChildren((ECRANS[ecran] ?? liste).dessiner(app, param));
  window.scrollTo(0, 0);
}

try {
  const r = await fetch("data/fiches.json");
  if (!r.ok) throw new Error(`fiches ${r.status}`);
  app.fiches = await r.json();
  window.addEventListener("hashchange", afficher);
  afficher();
} catch (e) {
  console.error(e);
  racine.replaceChildren(el("div", { class: "vide" }, el("p", {}, "Impossible de charger les mots. Vérifie ta connexion."),
    el("button", { class: "bouton", onclick: () => location.reload() }, "Réessayer")));
}
