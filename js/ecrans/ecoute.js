// Écoute : entendre le mot, choisir son sens.
import { el, exercice, melanger, boutonsEcoute } from "./commun.js";

export const dessiner = app => exercice(app, {
  titre: "Écoute",
  carte(f, resultat) {
    const textes = melanger([f.traduction, ...f.bluffs]);
    const boutons = textes.map(t => el("button", { class: "option", onclick: () => {
      boutons.forEach((b, j) => {
        b.disabled = true;
        b.classList.add(textes[j] === f.traduction ? "juste" : textes[j] === t ? "faux" : "eteinte");
      });
      resultat(t === f.traduction);
    } }, t));
    return el("div", {}, el("div", { class: "libelle centre" }, "Que veut dire ce mot ?"), boutonsEcoute(app, f),
      el("div", { class: "options" }, boutons));
  },
});
