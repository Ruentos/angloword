import test from "node:test";
import assert from "node:assert/strict";
import { creerLecteur } from "../js/logique/son.js";

function monter(play = async () => {}) {
  const sons = [], dits = [];
  let tu = 0;
  const lecteur = creerLecteur({
    creerAudio: src => { const a = { src, pauses: 0, pause() { a.pauses++; }, play: () => play(src) }; sons.push(a); return a; },
    parler: (...x) => dits.push(x), taire: () => { tu++; },
  });
  return { lecteur, sons, dits, tu: () => tu };
}
const erreur = nom => Object.assign(new Error(nom), { name: nom });

test("un nouveau son arrête le précédent, voix de secours comprise", async () => {
  const m = monter();
  await m.lecteur.jouer("a.mp3", "a");
  await m.lecteur.jouer("b.mp3", "b");
  assert.deepEqual(m.sons.map(s => s.pauses), [1, 0]);
  assert.equal(m.tu(), 2);
});
test("fichier absent : la voix du téléphone lit le texte une fois", async () => {
  const m = monter(async () => { throw erreur("NotSupportedError"); });
  await m.lecteur.jouer("a.mp3", "thorough", 0.7);
  assert.deepEqual(m.dits, [["thorough", 0.7]]);
});
test("un son interrompu par un autre ne déclenche pas la voix de secours", async () => {
  let rejeter;
  const m = monter(src => src === "a.mp3" ? new Promise((_, r) => { rejeter = r; }) : Promise.resolve());
  const premier = m.lecteur.jouer("a.mp3", "a");
  await m.lecteur.jouer("b.mp3", "b");
  rejeter(erreur("NotSupportedError"));
  await premier;
  assert.deepEqual(m.dits, []);
});
test("la vitesse lente est appliquée", async () => {
  const m = monter();
  await m.lecteur.jouer("a.mp3", "a", 0.7);
  assert.equal(m.sons[0].playbackRate, 0.7);
  assert.equal(m.sons[0].defaultPlaybackRate, 0.7);
});
test("lecture bloquée par le navigateur : pas de voix de secours", async () => {
  const m = monter(async () => { throw erreur("NotAllowedError"); });
  await m.lecteur.jouer("a.mp3", "a");
  assert.deepEqual(m.dits, []);
});
