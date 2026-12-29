import { el, pluriel } from "./commun.js";
import { ouvrirRituel, marquerJourVide } from "../logique/rituel.js";
import { serieAffichee } from "../logique/serie.js";

const contenu = (emoji, titre, texte) => [el("span", { class: "emoji" }, emoji),
  el("div", {}, el("div", { class: "t" }, titre), el("div", { class: "s" }, texte))];
const lien = (href, emoji, titre, texte, classe = "") => el("a", { class: `tuile ${classe}`, href }, contenu(emoji, titre, texte));

export function dessiner(app) {
  for (const [nom, x] of Object.entries(app.exercices)) if (x.fini) delete app.exercices[nom];   // prêt pour une nouvelle partie
  const jour = app.aujourdhui(), ouvert = ouvrirRituel(app.etat, app.fiches, jour), r = ouvert.rituel;
  if (!r.etapes.length || ouvert.serie !== app.etat.serie) app.maj(marquerJourVide(ouvert, jour));
  const { cartes, serie } = app.etat, total = Object.keys(cartes).length;
  const reste = r.etapes.slice(r.index), n = t => reste.filter(e => e.type.startsWith(t)).length;
  const nouveaux = n("ecoute"), rappels = n("rappel"), exercices = reste.length - nouveaux - rappels;
  const detail = [nouveaux && `${pluriel(nouveaux, "mot")} ${nouveaux > 1 ? "nouveaux" : "nouveau"}`,
    exercices && pluriel(exercices, "exercice"), rappels && pluriel(rappels, "rappel")].filter(Boolean).join(" + ");

  return el("div", {},
    el("div", { class: "entete" },
      el("div", { class: "gauche" }, el("span", { class: "puce" }, `🔥 ${pluriel(serieAffichee(serie, jour), "jour")}`), el("span", {}, pluriel(total, "mot"))),
      el("a", { class: "icone", "aria-label": "Réglages", href: "#/reglages" }, "⚙︎")),
    el("h1", { class: "accueil-titre" }, "Angloword"),
    el("p", { class: "accueil-sous" }, "Écoute, comprends, emploie."),
    app.sauvegardeKo ? el("p", { class: "avert" }, "Ce navigateur bloque l'enregistrement : ta progression sera perdue à la fermeture.") : null,
    el("div", { class: "tuiles" },
      r.fini ? el("div", { class: "tuile" }, contenu("✓", "Rituel fait", "Reviens demain pour de nouveaux mots."))
        : !r.etapes.length ? el("div", { class: "tuile" }, contenu("🌙", "Rien de neuf aujourd'hui", "Tous tes mots sont à jour."))
        : lien("#/rituel", "☀️", r.index ? "Reprendre le rituel" : "Rituel du jour", detail, "principale"),
      r.fini && r.defi.id && !r.defi.fait ? lien("#/rituel", "✍️", "Défi d'écriture", "Emploie un mot du jour dans une phrase") : null,
      r.fini && r.bonus.length ? lien("#/bonus", "🎁", "Tour bonus", `${pluriel(r.bonus.length, "rappel")} de plus, si tu as le temps`) : null,
      lien("#/exercice/ecoute", "🎧", "Écoute", "10 mots pour s'entraîner"),
      lien("#/exercice/dictee", "✏️", "Dictée", "10 mots à écrire"),
      lien("#/mots", "📖", "Les mots", `${app.fiches.length} fiches · ${total} dans ton carnet`)));
}
