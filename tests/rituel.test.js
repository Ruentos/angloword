import test from "node:test";
import assert from "node:assert/strict";
import { composerRituel, repondre, dejaConnu, validerDefi, repondreBonus, oublierConnus, ouvrirRituel, INTERVALLES } from "../js/logique/rituel.js";
import { etatInitial } from "../js/logique/stockage.js";

const J = "2026-12-29", FICHES = Array.from({ length: 40 }, (_, i) => ({ id: `m${i}` }));
const etat = (rythme = 5) => { const e = etatInitial(); e.reglages.rythme = rythme; return e; };
const demarrer = (e, fiches = FICHES, jour = J) => ({ ...e, rituel: composerRituel(e, fiches, jour) });
const carte = (id, du, plus = {}) => ({ id, niveau: "bronze", etape: 1, du, cueilli: "2026-12-01", vues: 1, reussites: 1, ...plus });
const resume = r => r.etapes.map(x => `${x.type}:${x.id}`);
const jouer = (e, reussi = true) => { while (!e.rituel.fini) e = repondre(e, J, reussi); return e; };

test("premier jour : 5 mots à écouter, un mot juste, une dictée", () => {
  const r = composerRituel(etat(), FICHES, J);
  assert.deepEqual(resume(r), ["ecoute:m0", "ecoute:m1", "ecoute:m2", "ecoute:m3", "ecoute:m4", "motjuste:m0", "dictee:m1"]);
  assert.deepEqual(r.defi, { id: "m0", fait: false });
});
test("à 10 mots par jour, deux mots justes, deux dictées et 10 rappels au plus", () => {
  const e = etat(10);
  for (let i = 20; i < 35; i++) e.cartes[`m${i}`] = carte(`m${i}`, "2026-12-28");
  const r = composerRituel(e, FICHES, J), n = t => r.etapes.filter(x => x.type.startsWith(t)).length;
  assert.deepEqual([n("ecoute"), n("motjuste"), n("dictee"), n("rappel"), r.bonus.length], [10, 2, 2, 10, 5]);
});
test("les rappels alternent les deux sens de traduction", () => {
  const e = etat();
  e.cartes.m0 = carte("m0", J, { vues: 1 });
  e.cartes.m1 = carte("m1", J, { vues: 2 });
  assert.deepEqual(resume(composerRituel(e, [{ id: "m0" }, { id: "m1" }], J)), ["rappel-sens:m0", "rappel-mot:m1"]);
});
test("un mot retiré du contenu n'est pas rappelé", () => {
  const e = etat();
  e.cartes.disparu = carte("disparu", J);
  assert.deepEqual(composerRituel(e, [], J).etapes, []);
});
test("réussir ou rater fixe la date du prochain rappel", () => {
  let e = repondre(demarrer(etat()), J, true);
  e = repondre(e, J, false);
  assert.deepEqual([e.cartes.m0.du, e.cartes.m1.du], ["2027-01-01", "2026-12-30"]);
  assert.deepEqual(INTERVALLES, [1, 3, 7, 14, 30, 60, 120]);
});
test("finir le rituel compte un jour, une seule fois", () => {
  const e = jouer(demarrer(etat()));
  assert.equal(e.serie.compte, 1);
  assert.equal(repondre(e, J, true), e);
});
test("une réponse donnée après minuit est ignorée", () => {
  const e = demarrer(etat());
  assert.equal(repondre(e, "2026-12-30", true), e);
});
test("un rappel réussi passe la carte en argent et l'éloigne ; raté, il revient demain", () => {
  const e = etat();
  e.cartes.m0 = carte("m0", J, { etape: 2 });
  assert.deepEqual(((c) => [c.niveau, c.du])(repondre(demarrer(e, [{ id: "m0" }]), J, true).cartes.m0), ["argent", "2027-01-12"]);
  assert.deepEqual(((c) => [c.niveau, c.du])(repondre(demarrer(e, [{ id: "m0" }]), J, false).cartes.m0), ["bronze", "2026-12-30"]);
});
test("« Je connais déjà » remplace le mot partout, sans carte ni retour", () => {
  let e = dejaConnu(demarrer(etat()), FICHES, J);
  assert.deepEqual(resume(e.rituel), ["ecoute:m5", "ecoute:m1", "ecoute:m2", "ecoute:m3", "ecoute:m4", "motjuste:m5", "dictee:m1"]);
  assert.equal(e.rituel.defi.id, "m5");
  assert.deepEqual(e.connus, ["m0"]);
  e = dejaConnu(e, FICHES, J);
  assert.equal(e.rituel.etapes[0].id, "m6");
  assert.ok(!resume(composerRituel(jouer(e), FICHES, "2026-12-30")).some(x => /:m[05]$/.test(x)));
});
test("« Je connais déjà » sans mot de remplacement raccourcit le rituel, jusqu'au bout", () => {
  const deux = FICHES.slice(0, 2);
  let e = repondre(demarrer(etat(), deux), J, true);
  e = dejaConnu(e, deux, J);
  assert.deepEqual(resume(e.rituel), ["ecoute:m0", "motjuste:m0"]);
  const un = [{ id: "m0" }];
  e = dejaConnu(demarrer(etat(), un), un, J);
  assert.deepEqual([e.rituel.etapes.length, e.rituel.fini, e.rituel.defi.id], [0, false, null]);
});
test("« Je connais déjà » ne s'applique qu'à un mot nouveau", () => {
  const e = etat();
  e.cartes.m0 = carte("m0", J);
  const d = demarrer(e, [{ id: "m0" }]);
  assert.equal(dejaConnu(d, FICHES, J), d);
});
test("les mots connus peuvent être remis dans la liste", () =>
  assert.deepEqual(oublierConnus({ ...etat(), connus: ["m0"] }).connus, []));
test("le défi réussi dore la carte", () => {
  const e = validerDefi(jouer(demarrer(etat())), J, true);
  assert.deepEqual([e.cartes.m0.niveau, e.rituel.defi.fait], ["or", true]);
});
test("le tour bonus vide sa liste et met la carte à jour", () => {
  let e = etat();
  for (let i = 0; i < 6; i++) e.cartes[`m${i}`] = carte(`m${i}`, `2026-12-0${i + 1}`);
  e = demarrer(e, FICHES.slice(0, 6));
  assert.deepEqual(e.rituel.bonus, ["m5"]);
  e = repondreBonus(e, "m5", true, J);
  assert.deepEqual([e.rituel.bonus, e.cartes.m5.vues], [[], 2]);
});
test("une fiche retirée du contenu ne bloque pas un rituel commencé", () => {
  let e = repondre(demarrer(etat()), J, true);
  const o = ouvrirRituel(e, FICHES.filter(f => !["m0", "m1"].includes(f.id)), J);
  assert.deepEqual([resume(o.rituel), o.rituel.index, o.rituel.defi.id], [["ecoute:m2", "ecoute:m3", "ecoute:m4"], 0, null]);
  while (e.rituel.index < 6) e = repondre(e, J, true);
  const fin = ouvrirRituel(e, FICHES.filter(f => f.id !== "m1"), J);
  assert.deepEqual([fin.rituel.fini, fin.serie.compte], [true, 1]);
});
test("un rituel intact est rouvert tel quel", () => {
  const e = repondre(demarrer(etat()), J, true);
  assert.equal(ouvrirRituel(e, FICHES, J), e);
});
test("un rituel vide se recompose dès que des mots sont disponibles", () => {
  const e = demarrer(etat(), []);
  assert.equal(ouvrirRituel(e, FICHES, J).rituel.etapes.length, 7);
});
