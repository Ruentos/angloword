import test from "node:test";
import assert from "node:assert/strict";
import { accents, valider } from "../outils/construire.js";

const fiche = (plus = {}) => ({
  id: "record-verbe", mot: "record", nature: "verbe", registre: "courant", niveau: "B1",
  ipa: { us: "/rɪˈkɔːrd/", uk: "/rɪˈkɔːd/" }, traduction: "enregistrer", definition: "To store sounds.",
  autresSens: [], exemples: [{ en: "I record it.", fr: "Je l'enregistre." }, { en: "Record this.", fr: "Enregistre ça." }],
  associations: ["record a video"], voisins: [{ mot: "save", nuance: "sauvegarder" }],
  bluffs: ["recorder", "se souvenir"],
  trous: [{ phrase: "Did you ____ it?", options: ["record", "remind", "report"], reponse: "record" }],
  ...plus,
});
const refuse = (plus, champ) => {
  const e = valider([fiche(plus)]);
  assert.equal(e.length, 1, e.join("\n"));
  assert.ok(e[0].includes("record-verbe") && e[0].includes(champ), e[0]);
};

test("la phonétique suit une seule convention d'accent", () => {
  assert.equal(accents("/ˈlaɪ/"), "/laɪ/");                        // une syllabe : pas d'accent
  assert.equal(accents("/ˈfaɪər/"), "/ˈfaɪər/");
  assert.equal(accents("/ˈteɪbəl/"), "/ˈteɪbəl/");
  assert.equal(accents("/ˈhɪt ðə ˈroʊd/"), "/ˌhɪt ðə ˈroʊd/");     // une locution : un seul accent principal, le dernier
  assert.equal(accents("/ˌtɜːrn ˈɑːn/"), "/ˌtɜːrn ˈɑːn/");
});
test("une fiche complète est acceptée", () => assert.deepEqual(valider([fiche()]), []));
test("la phonétique US et UK est obligatoire", () => {
  refuse({ ipa: { us: "/a/" } }, "ipa.uk");
  refuse({ ipa: { uk: "/a/" } }, "ipa.us");
});
test("la traduction est obligatoire", () => refuse({ traduction: "" }, "traduction"));
test("un id en double est refusé", () => assert.match(valider([fiche(), fiche()]).join(), /record-verbe.*id en double/));
test("un id mal formé est refusé", () => assert.match(valider([fiche({ id: "Get rid" })]).join(), /Get rid.*id/));
test("il faut exactement deux bluffs", () => refuse({ bluffs: ["un"] }, "bluffs"));
test("un bluff ne reprend pas la traduction", () => refuse({ bluffs: ["Enregistrer", "x"] }, "bluffs"));
test("il faut deux exemples traduits", () => {
  refuse({ exemples: [{ en: "a", fr: "b" }] }, "exemples");
  refuse({ exemples: [{ en: "a", fr: "b" }, { en: "a" }] }, "exemples");
});
test("la réponse fait partie des options", () =>
  refuse({ trous: [{ phrase: "a ____ b", options: ["x", "y", "z"], reponse: "record" }] }, "trous"));
