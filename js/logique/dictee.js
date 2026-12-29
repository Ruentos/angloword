// Correction de la dictée : tolère ce que le clavier d'un téléphone ajoute.
const normaliser = s => s.normalize("NFC").replace(/[’‘]/g, "'").trim().replace(/\s+/g, " ").toLowerCase();

export function corriger(saisie, mot) {
  return normaliser(saisie) === normaliser(mot);
}
