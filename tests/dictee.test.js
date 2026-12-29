import test from "node:test";
import assert from "node:assert/strict";
import { corriger } from "../js/logique/dictee.js";

test("majuscules et espaces en trop sont acceptés", () => assert.equal(corriger(" Figure  OUT ", "figure out"), true));
test("l'apostrophe courbe des téléphones est acceptée", () => assert.equal(corriger("don’t", "don't"), true));
test("une faute est refusée", () => assert.equal(corriger("thorogh", "thorough"), false));
test("une réponse vide est refusée", () => assert.equal(corriger("  ", "thorough"), false));
