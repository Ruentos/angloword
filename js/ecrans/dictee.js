// Dictée : entendre le mot, l'écrire.
import { el, exercice, boutonsEcoute } from "./commun.js";
import { corriger } from "../logique/dictee.js";

export const dessiner = app => exercice(app, {
  titre: "Dictée",
  carte(f, resultat) {
    // Corrections et suggestions du clavier coupées : elles donneraient la réponse.
    const champ = el("input", { class: "saisie", type: "text", lang: "en", "aria-label": "Ta réponse", placeholder: "Écris ce que tu entends",
      autocomplete: "off", autocorrect: "off", autocapitalize: "none", spellcheck: "false", enterkeyhint: "done" });
    const valider = el("button", { class: "bouton", disabled: true }, "Valider");
    const passer = el("button", { class: "lien", type: "button", onclick: () => finir(false) }, "Je ne sais pas");
    const boutons = el("div", { class: "actions" }, valider, passer);
    let fini = false;
    function finir(reussi) {
      if (fini) return;
      fini = true;
      champ.readOnly = true;
      champ.blur();                      // referme le clavier pour laisser voir la réponse
      boutons.remove();
      resultat(reussi);
    }
    champ.addEventListener("input", () => { valider.disabled = !champ.value.trim(); });
    return el("form", { onsubmit: e => { e.preventDefault(); if (champ.value.trim()) finir(corriger(champ.value, f.mot)); } },
      el("div", { class: "libelle centre" }, "Écris le mot en anglais"), boutonsEcoute(app, f), champ, boutons);
  },
});
