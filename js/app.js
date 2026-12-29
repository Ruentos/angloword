// Angloword : état, navigation, sauvegarde. L'adresse porte l'écran, pour que le bouton Retour du téléphone marche.
import { el, appliquerTheme, accueil as retourAccueil } from "./ecrans/commun.js";
import { lecteurNavigateur } from "./logique/son.js";
import { charger, sauver, CLE } from "./logique/stockage.js";
import { jourDe } from "./logique/dates.js";
import { synchroniser } from "./logique/hors-ligne.js";
import * as accueil from "./ecrans/accueil.js";
import * as rituel from "./ecrans/rituel.js";
import * as exercice from "./ecrans/exercice.js";
import * as fiche from "./ecrans/fiche.js";
import * as mots from "./ecrans/mots.js";
import * as reglages from "./ecrans/reglages.js";

const ECRANS = { rituel, bonus: { dessiner: rituel.dessinerBonus }, exercice, fiche, mots, reglages };
const racine = document.getElementById("ecran");
const ecran = () => location.hash.split("/");

const app = {
  etat: charger(), fiches: [], exercices: {}, profondeur: 0, lecteur: lecteurNavigateur(), sauvegardeKo: false,
  aujourdhui() {                                     // ?jour=2026-12-31 simule une autre date pendant les tests
    const q = new URLSearchParams(location.search).get("jour") ?? "";
    return /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : jourDe(new Date());
  },
  maj(etat) { app.etat = etat; app.sauvegardeKo = !sauver(etat); brut = lireBrut(); },
  redessiner(options) {
    const [, nom, param] = ecran();
    app.jourAffiche = app.aujourdhui();
    app.lecteur.arreter();
    racine.replaceChildren((ECRANS[nom] ?? accueil).dessiner(app, param, options));
    window.scrollTo(0, 0);
  },
};

const lireBrut = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
let brut = lireBrut();

// L'app installée et un onglet partagent la même progression : reprendre celle que l'autre vient d'enregistrer.
function reprendre() {
  const b = lireBrut();
  if (app.sauvegardeKo || b === brut || !app.fiches.length) return;
  brut = b;
  app.etat = charger();
  appliquerTheme(app.etat.reglages.theme);
  app.redessiner();
}

function naviguer() {
  if (window.aRecharger && !ecran()[1]) return location.reload();
  if (history.state?.p == null) history.replaceState({ p: app.profondeur + 1 }, "");     // nouvel écran ; sinon, retour en arrière
  app.profondeur = history.state.p;
  app.redessiner();
  if (!ecran()[1]) synchroniser(app.etat, app.fiches);         // de retour à l'accueil : sons des prochains mots
}

async function demarrer() {
  appliquerTheme(app.etat.reglages.theme);
  try {
    const r = await fetch("data/fiches.json");
    if (!r.ok) throw new Error(`fiches ${r.status}`);
    app.fiches = await r.json();
  } catch (e) {
    console.error(e);
    racine.replaceChildren(el("div", { class: "vide" }, el("p", {}, "Impossible de charger les mots. Vérifie ta connexion pour le premier lancement."),
      el("button", { class: "bouton", onclick: () => location.reload() }, "Réessayer")));
    return;
  }
  if (history.state?.p == null) {                              // ouverture directe d'un écran : glisser l'accueil dessous
    const direct = ecran()[1] ? location.hash : "";
    history.replaceState({ p: 0 }, "", "#/");
    if (direct) history.pushState({ p: 1 }, "", direct);
  }
  window.angloword = true;
  window.addEventListener("hashchange", naviguer);
  window.addEventListener("storage", e => { if (e.key === CLE) reprendre(); });
  naviguer();
  navigator.storage?.persist?.().catch(() => {});              // demande au navigateur de ne pas effacer la progression
}

// Le jour a changé pendant que l'app dormait : on repart de l'accueil.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  reprendre();
  navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => {});
  if (!app.fiches.length || app.jourAffiche === app.aujourdhui()) return;
  if (ecran()[1]) retourAccueil(); else app.redessiner();
});

navigator.serviceWorker?.register("sw.js").catch(e => console.warn("service worker", e));

demarrer();
