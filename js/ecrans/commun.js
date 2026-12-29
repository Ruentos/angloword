// Petits outils partagés par les écrans.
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
export const haut = titre => el("div", { class: "entete" },
  el("a", { class: "icone retour", href: "#/",
    onclick: e => { e.preventDefault(); location.replace("#/"); } }, "← Accueil"), el("span", { class: "doux" }, titre));
export const ipa = f => el("div", { class: "ipa" },
  el("span", {}, el("b", {}, "US"), f.ipa.us), el("span", {}, el("b", {}, "UK"), f.ipa.uk));

export const jouerMot = (app, f, vitesse) => app.lecteur.jouer(`audio/${f.id}-mot.mp3`, f.mot, vitesse);
export const jouerPhrase = (app, f) => app.lecteur.jouer(`audio/${f.id}-phrase.mp3`, f.exemples[0].en);

export function melanger(tableau) {
  const t = [...tableau];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

export const paire = x => el("div", { class: "paire" }, en("p", x.en, { class: "exemple" }), el("p", { class: "doux" }, x.fr));

// Résultat commun à l'écoute et à la dictée.
export function reponse(app, f, reussi) {
  return el("div", { class: "panneau", role: "status" },
    el("div", { class: `verdict ${reussi ? "ok" : "ko"}` }, reussi ? "Bien vu !" : "Raté, mais tu le sais maintenant."),
    en("h1", f.mot, { class: "mot" }), ipa(f),
    el("p", { class: "traduction", style: "margin-top:12px" }, f.traduction),
    el("div", { class: "ligne" }, paire(f.exemples[0]),
      el("button", { class: "rond", "aria-label": "Écouter la phrase", onclick: () => jouerPhrase(app, f) }, "🔊")));
}

// Enchaîne les mots dans le désordre ; carte(f, resultat) dessine une question.
// L'exercice reste en mémoire : ouvrir une fiche puis revenir ne le relance pas.
export function exercice(app, { titre, carte }) {
  if (app.exercices[titre]) return app.exercices[titre].noeud;
  const exo = app.exercices[titre] = { fini: false };
  const mots = melanger(app.fiches), rates = [];
  let i = 0;
  const zone = el("div", { class: "exercice", style: "display:flex;flex-direction:column;flex:1" });
  function suivant() {
    window.scrollTo(0, 0);
    if (i === mots.length) return zone.replaceChildren(bilan());
    const f = mots[i];
    const suite = el("div");
    const question = carte(f, reussi => {
      if (!reussi) rates.push(f);
      suite.replaceChildren(reponse(app, f, reussi), el("div", { class: "actions" },
        el("button", { class: "bouton", onclick: () => { i++; suivant(); } }, i + 1 < mots.length ? "Suivant" : "Voir le bilan")));
      suite.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    zone.replaceChildren(question, suite, el("div", { class: "bas" },
      el("div", { class: "barre" }, el("i", { style: `width:${(i / mots.length) * 100}%` })),
      el("div", { class: "pied" }, el("span", {}, `Mot ${i + 1} / ${mots.length}`), el("span", {}, titre))));
    if (i > 0) jouerMot(app, f);           // le premier son attend un appui, exigé par les téléphones
  }
  function bilan() {
    exo.fini = true;
    return el("div", {}, el("div", { class: "centre" }, el("div", { class: "grand" }, "🎉"), el("h2", {}, "Terminé"),
      el("p", {}, `Bonnes réponses · ${mots.length - rates.length} / ${mots.length}`)),
      rates.length ? el("div", {}, el("h2", { class: "titre-section" }, "À revoir"), listeMots(app, rates)) : null,
      el("div", { class: "actions" }, el("a", { class: "bouton", href: "#/" }, "Retour à l'accueil")));
  }
  suivant();
  return exo.noeud = el("div", { style: "display:flex;flex-direction:column;flex:1" }, haut(titre), zone);
}

export const listeMots = (app, fiches) => el("ul", { class: "liste" }, fiches.map(f => el("li", {},
  el("a", { href: `#/fiche/${f.id}` }, en("span", f.mot, { class: "m" }), el("span", { class: "d" }, f.traduction)),
  el("button", { class: "rond", "aria-label": `Écouter ${f.mot}`, onclick: () => jouerMot(app, f) }, "🔊"))));

export const boutonsEcoute = (app, f) => [
  el("button", { type: "button", class: "ecouter", "aria-label": "Écouter le mot", onclick: () => jouerMot(app, f) }, "🔊"),
  el("button", { type: "button", class: "lien lent", onclick: () => jouerMot(app, f, 0.7) }, "🐢 Plus lentement")];
