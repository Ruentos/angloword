# Relire un lot

Tu n'as pas écrit ces fiches : cherche les erreurs. Lis `outils/brief_redaction.md`, puis `node outils/relire.js NNN` (vue compacte ; si la sortie est coupée, envoie-la dans un fichier temporaire et lis-le en entier).

Vérifie chaque fiche, une par une :
1. **Sens** : la traduction est le sens courant, les exemples correspondent au sens annoncé, la définition est juste.
2. **Bluffs** : chaque bluff est une traduction clairement fausse. Un bluff qui est un autre sens du mot est une erreur.
3. **Trous** : une seule option possible, dans ce contexte précis. Essaie vraiment chaque option dans la phrase.
4. **Anglais** : naturel, américain, sans faute. **Français** : naturel, tutoiement, traduit la bonne phrase.
5. **IPA** : américaine et britannique, homographes compris (`phonemes` si la voix se tromperait). Le nombre d'accents (monosyllabes, locutions) est normalisé à la construction : ne pas y toucher.
6. **Autres sens** : aucun sens inventé ; l'exemple montre le mot en situation au lieu de l'expliquer. Les sens vulgaires ou familiers restent, et s'il en manque un attesté au Wiktionnaire et encore compris aujourd'hui, ajoute-le (sauf une insulte qui vise un groupe de gens). Le `piege` tutoie l'utilisateur : corrige tout « vous ». Ne supprime jamais un sens parce qu'il est rare : seulement s'il est absent du Wiktionnaire (`node outils/wiktionnaire.js mot`).
7. **Pièges et voisins** : affirmations exactes. Une règle fausse est pire que pas de règle.

Compte rendu final en 3 lignes au plus : nombre de corrections par lot, doutes à trancher. Ne modifie que les lots confiés, ne commite rien, ne lance ni audio ni `npm run construire`, aucun sous-agent.
Corrige seulement les vraies erreurs, pas les questions de goût. Écris les corrections dans un fichier JSON temporaire dont le nom contient le numéro du lot, puis applique-les en une fois :
`node outils/relire.js NNN corrections-NNN.json`, avec `[{ "id": "…", "champ": "trous.0.phrase", "valeur": "…" }]`. `valeur: null` supprime l'élément ; applique les suppressions d'une même liste de la fin vers le début.
Termine par `node outils/construire.js --lot NNN`, sans erreur.
