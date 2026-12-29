# Rédiger un lot de fiches Angloword

Public : francophones de niveau B1-B2 qui apprennent l'anglais américain courant. Écrire `contenu/lot-NNN.json` pour les 40 mots de `contenu/a-rediger/lot-NNN.txt`, dans l'ordre exact du fichier. Modèle à suivre : `contenu/lot-001.json` (le lire d'abord, en entier).

## Méthode
1. Consulter les mots avec `node outils/wiktionnaire.js mot1 "mot deux" …` (10 par appel au plus). S'appuyer dessus pour les sens et la phonétique, sans recopier.
2. Rédiger chaque fiche à la main. Aucun script qui fabrique du texte à partir de gabarits.
3. Lancer `node outils/construire.js --lot NNN` : zéro erreur exigée.
4. Relire chaque fiche comme un professeur d'anglais bilingue, puis corriger.

## Champs
- `id` : le mot en minuscules avec des tirets, sans apostrophe (`get on someone's nerves` → `get-on-someones-nerves`).
- `nature` : nom, nom pluriel, verbe, adjectif, adverbe, conjonction, préposition, verbe à particule, expression verbale. La fiche porte sur l'emploi le plus utile au quotidien.
- `registre` : courant, familier, soutenu, professionnel. `niveau` : A2, B1, B2 ou C1.
- `ipa.us` et `ipa.uk` : entre barres, avec `r` simple (pas `ɹ`), `ɡ`, `ɜːr` et `ər` côté US, accent tonique marqué. Sans points de syllabe ni parenthèses.
- `phonemes` : ne pas mettre, sauf homographe à la prononciation différente ; dans ce cas, le signaler dans le compte rendu.
- `traduction` : courte, 1 à 3 équivalents. C'est la bonne réponse du jeu d'écoute.
- `definition` : anglais simple, moins de 20 mots, sans employer le mot lui-même.
- `autresSens` : tous les autres sens réellement employés aujourd'hui, autre nature comprise (nom ou verbe), y compris familiers, argotiques ou vulgaires, signalés entre parenthèses. Ne rien censurer ; laisser de côté les sens obsolètes et très techniques. `[]` s'il n'y en a pas.
- `exemples` : exactement 2, avec le sens principal. Le premier est lu à voix haute : 4 à 10 mots, naturel, et il contient le mot ou une forme fléchie.
- `associations` : 2 à 4 groupes de mots fréquents qui contiennent le mot.
- `voisins` : 2 mots proches, avec la nuance en français.
- `formes` : prétérit et participe s'ils sont irréguliers ou si l'orthographe change, pluriel irrégulier. Sinon, omettre le champ.
- `piege` : une vraie difficulté pour un francophone (faux ami, construction, prononciation, orthographe US ou UK). Sinon, omettre. Aucune règle inventée.
- `bluffs` : exactement 2 fausses traductions crédibles, de même nature et de longueur voisine. Vérifier qu'aucune n'est un vrai sens du mot, même rare ou britannique.
- `trous` : 1 phrase avec `____` et 3 options au même format grammatical. Une seule réponse possible : tester chaque option dans la phrase. `reponse` a la forme exacte attendue.

## Ton
Phrases qu'on dirait vraiment aujourd'hui. Français idiomatique, avec accents et espaces avant « ? ! : ; ». Jamais de tiret long. Orthographe américaine pour l'anglais. Varier sujets et temps. Aucun propos haineux envers un groupe.
