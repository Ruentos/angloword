// Toutes les fiches, avec recherche dans les deux langues et filtre « mon carnet ».
import { el, haut, bouton, listeMots, pluriel } from "./commun.js";

const PAGE = 100;                                    // 10 000 lignes d'un coup bloqueraient le téléphone
const vue = { recherche: "", carnet: false, nombre: PAGE };
const simple = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function dessiner(app) {
  const zone = el("div"), compte = el("p", { class: "doux" });
  const chercher = () => { vue.nombre = PAGE; remplir(); };
  function remplir() {
    const q = simple(vue.recherche.trim());
    const l = app.fiches.filter(f => (!vue.carnet || f.id in app.etat.cartes) && (!q || simple(`${f.mot} ${f.traduction}`).includes(q)));
    compte.textContent = pluriel(l.length, "mot");
    zone.replaceChildren(l.length ? el("div", {}, listeMots(app, l.slice(0, vue.nombre)),
      l.length > vue.nombre ? el("div", { class: "actions" }, bouton("Voir plus", () => { vue.nombre += PAGE; remplir(); }, "bouton secondaire")) : null) : el("p", { class: "vide" },
      q ? "Aucun mot ne correspond." : "Ton carnet est vide. Lance le rituel du jour pour apprendre tes premiers mots."));
  }
  const filtres = [["Tous", false], ["Mon carnet", true]].map(([nom, v]) => el("button", { class: "tri", "aria-pressed": String(vue.carnet === v),
    onclick: () => { vue.carnet = v; filtres.forEach((b, i) => b.setAttribute("aria-pressed", String(!!i === v))); chercher(); } }, nom));
  remplir();
  return el("div", {}, haut(""), el("h1", { class: "accueil-titre", style: "margin:10px 0 14px" }, "Les mots"),
    el("input", { class: "recherche", type: "search", placeholder: "Chercher en anglais ou en français", "aria-label": "Chercher un mot", value: vue.recherche,
      autocapitalize: "none", autocorrect: "off", oninput: e => { vue.recherche = e.target.value; chercher(); } }),
    el("div", { class: "tris" }, filtres), compte, zone);
}
