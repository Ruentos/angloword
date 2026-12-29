import test from "node:test";
import assert from "node:assert/strict";
import { charger, sauver, etatInitial, CLE } from "../js/logique/stockage.js";

const magasin = v => ({ v, getItem(k) { return k === CLE ? this.v : null; }, setItem(k, x) { if (k === CLE) this.v = x; } });

test("la clé est propre à Angloword", () => assert.equal(CLE, "angloword.v1"));
test("un état absent ou abîmé donne un état neuf", () => {
  for (const v of [null, "{", "3", '{"version":9}']) assert.deepEqual(charger(magasin(v)), etatInitial());
});
test("un état enregistré est retrouvé, les champs manquants complétés", () => {
  const m = magasin(null), e = etatInitial();
  e.connus = ["errand"];
  sauver(e, m);
  assert.deepEqual(charger(m), e);
  assert.equal(charger(magasin('{"version":1,"reglages":{"theme":"ocean"}}')).reglages.rythme, 5);
  assert.deepEqual(charger(magasin('{"version":1,"connus":"x","cartes":[]}')).connus, []);
});
test("un stockage bloqué ne casse pas l'app", () => {
  const bloque = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.deepEqual(charger(bloque), etatInitial());
  assert.equal(sauver(etatInitial(), bloque), false);
});
test("un état illisible est mis de côté avant de repartir à neuf", () => {
  const cles = { [CLE]: "{abîmé" };
  charger({ getItem: k => cles[k] ?? null, setItem: (k, v) => { cles[k] = v; } });
  assert.equal(cles[`${CLE}.secours`], "{abîmé");
});
