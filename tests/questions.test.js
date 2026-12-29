import test from "node:test";
import assert from "node:assert/strict";
import { distracteurs, contientMot } from "../js/logique/questions.js";

const f = (mot, traduction, nature = "nom", voisins = []) => ({ id: mot, mot, traduction, nature, voisins: voisins.map(m => ({ mot: m })) });

test("deux autres mots, de même nature d'abord, jamais un synonyme", () => {
  const cible = f("chore", "une corvée, une tâche", "nom", ["errand"]);
  const tous = [cible, f("errand", "une course"), f("task", "une tâche"), f("lid", "un couvercle"), f("sink", "un évier"), f("shy", "timide", "adjectif")];
  assert.deepEqual(distracteurs(cible, tous, () => 0.5).sort(), ["lid", "sink"]);
});
test("une autre nature complète si besoin", () => {
  const cible = f("lid", "un couvercle");
  assert.deepEqual(distracteurs(cible, [cible, f("sink", "un évier"), f("shy", "timide", "adjectif")], () => 0.5).sort(), ["shy", "sink"]);
});
test("le défi reconnaît les formes fléchies et les verbes séparés", () => {
  assert.ok(contientMot("I borrowed it.", { mot: "borrow" }));
  assert.ok(contientMot("She put it off again.", { mot: "put off" }));
  assert.ok(contientMot("We hung out.", { mot: "hang out", formes: "hung out, hanging out" }));
  assert.ok(contientMot("He gets on my nerves", { mot: "get on someone's nerves" }));
  assert.ok(!contientMot("I like tea.", { mot: "borrow" }));
});
test("une autre bonne traduction n'est jamais proposée comme erreur", () => {
  const cible = f("take off", "enlever (un vêtement)"), autre = { ...f("get off", "descendre"), autresSens: [{ traduction: "enlever, ôter" }] };
  const tous = [cible, autre, f("lid", "un couvercle"), f("sink", "un évier")];
  assert.deepEqual(distracteurs(cible, tous, () => 0.5).sort(), ["lid", "sink"]);
});
test("jamais deux options identiques", () => {
  const cible = f("lid", "un couvercle"), tous = [cible, f("record", "un disque"), { ...f("record", "enregistrer"), id: "record-verbe" }, f("shy", "timide", "adjectif")];
  assert.deepEqual(distracteurs(cible, tous, () => 0.5).sort(), ["record", "shy"]);
});
