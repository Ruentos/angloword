import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { travaux } from "../outils/audio.js";
import { lireLots } from "../outils/construire.js";

test("deux sons par fiche, le mot puis la première phrase", () => {
  const t = travaux([{ id: "figure-out", mot: "figure out", exemples: [{ en: "Figure it out." }, { en: "Non." }] }]);
  assert.deepEqual(t.map(x => [x.fichier, x.texte]), [["figure-out-mot.mp3", "figure out"], ["figure-out-phrase.mp3", "Figure it out."]]);
});
test("les phonèmes imposés ne concernent que le mot", () => {
  const [mot, phrase] = travaux([{ id: "record-verbe", mot: "record", phonemes: "ɹɪkˈɔːɹd", exemples: [{ en: "Record." }] }]);
  assert.equal(mot.phonemes, "ɹɪkˈɔːɹd");
  assert.equal(phrase.phonemes, undefined);
});
test("chaque fiche a ses deux fichiers audio", () => {
  for (const { fichier } of travaux(lireLots())) {
    const p = new URL(`../audio/${fichier}`, import.meta.url);
    assert.ok(existsSync(p) && statSync(p).size > 1000, fichier);
  }
});
test("chaque son correspond au texte actuel de sa fiche (sinon : npm run audio)", () => {
  const sources = JSON.parse(readFileSync(new URL("../audio/sources.json", import.meta.url), "utf8"));
  for (const t of travaux(lireLots())) assert.equal(sources[t.fichier], t.phonemes ?? t.texte, t.fichier);
});
