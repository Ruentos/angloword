# Rédiger un lot de fiches Angloword

Public : francophones de niveau B1-B2 qui apprennent l'anglais américain courant. Écrire `contenu/lot-NNN.json` pour les mots de `contenu/a-rediger/lot-NNN.txt`, dans l'ordre exact du fichier. Modèle à suivre : `contenu/modele.json` (le lire d'abord, en entier).

## Méthode
1. Consulter les mots avec `node outils/wiktionnaire.js mot1 "mot deux" …` (10 par appel au plus). S'appuyer dessus pour les sens et la phonétique, sans recopier.
2. Rédiger chaque fiche à la main. Aucun script qui fabrique du texte à partir de gabarits.
3. Lancer `node outils/construire.js --lot NNN` : zéro erreur exigée.
4. Relire chaque fiche comme un professeur d'anglais bilingue, puis corriger.

## Champs
- `id` : le mot en minuscules avec des tirets, sans apostrophe (`get on someone's nerves` → `get-on-someones-nerves`).
- `nature` : nom, nom pluriel, verbe, adjectif, adverbe, conjonction, préposition, verbe à particule, expression verbale, formule (phrase toute faite de conversation : « no problem », « my bad »). La fiche porte sur l'emploi le plus utile au quotidien.
- `registre` : courant, familier, soutenu, professionnel. `niveau` : A2, B1, B2 ou C1.
- `ipa.us` et `ipa.uk` : entre barres, avec `r` simple (pas `ɹ`), `ɡ`, `ɜːr` et `ər` côté US, accent tonique marqué, sauf mot d'une syllabe ; un seul accent principal par locution. Sans points de syllabe ni parenthèses.
- `phonemes` : ne pas mettre, sauf homographe à la prononciation différente (`tear`, `wind up`). `phonemesPhrase` : pareil pour le premier exemple. Notation de la voix, donnée par `node outils/phonetique.js`. Le signaler dans le compte rendu.
- `traduction` : courte, 1 à 3 équivalents. C'est la bonne réponse du jeu d'écoute.
- `definition` : anglais simple, moins de 20 mots, sans employer le mot lui-même.
- `autresSens` : tous les autres sens réellement employés aujourd'hui, autre nature comprise (nom ou verbe), y compris familiers, argotiques ou vulgaires, signalés entre parenthèses. Ne rien censurer ; laisser de côté les sens obsolètes et très techniques. `[]` s'il n'y en a pas.
- `exemples` : exactement 2, avec le sens principal. Le premier est lu à voix haute : 4 à 10 mots, naturel, et il contient le mot ou une forme fléchie.
- `associations` : 2 à 4 groupes de mots fréquents qui contiennent le mot.
- `voisins` : 2 mots proches, avec la nuance en français.
- `formes` : prétérit et participe s'ils sont irréguliers ou si l'orthographe change, pluriel irrégulier. Sinon, omettre le champ.
- `piege` : une vraie difficulté pour un francophone (faux ami, construction, prononciation, orthographe US ou UK). Sinon, omettre. Aucune règle inventée. Tutoyer (« évite », « prononce »), jamais « vous ».
- `bluffs` : exactement 2 fausses traductions crédibles, de même nature et de longueur voisine. Vérifier qu'aucune n'est un vrai sens du mot, même rare ou britannique.
- `trous` : 1 phrase avec un seul `____` (pour un verbe séparable, ne masquer que le verbe ou la particule) et 3 options au même format grammatical. Une seule réponse possible : tester chaque option dans la phrase. `reponse` a la forme exacte attendue.

## Erreurs déjà rencontrées, à éviter
- Bluff qui est un vrai sens du mot, d'un homonyme ou de son emploi britannique ; de sa locution (« suspendre au mur » pour `hook up`).
- **Trou à deux réponses, l'erreur la plus fréquente** : une option voisine passe aussi (« somehow faster », « turn off the sink », « fell over »). Ajouter à la phrase un indice qui exclut les autres options, ou prendre des options franchement hors contexte.
- Exemple d'un sens argotique qui explique le mot au lieu de l'employer en situation ; sens britannique sans la mention.
- Règle trop absolue dans `piege` ou `voisins`.
- Mots britanniques dans les phrases (flat, taps, « the staff were ») : américain partout, sauf note sur le Royaume-Uni.
- Association qui ne contient pas le mot, ou tournure rare présentée comme fréquente.
- Exemple français qui ne traduit pas le bon sens de la phrase anglaise.
- `make-up`, `pillow case` : vérifier trait d'union, espace et mot unique.
- Deux fiches voisines du lot avec le même premier exemple.

## Fichiers temporaires
D'autres rédacteurs travaillent en même temps dans le même dossier temporaire. Crée ton propre sous-dossier au nom du lot (`redac-NNN/`) et n'écris nulle part ailleurs, sauf ton `contenu/lot-NNN.json`.

## Limites du travail
Ne toucher à aucun autre fichier du dépôt. Ne rien commiter. Ne pas lancer `npm run construire` ni `npm run audio`. Aucun sous-agent.
Un nom composé transparent (« kitchen sink ») reste une fiche complète, avec une phrase et des associations vivantes.
Compte rendu en 3 lignes au plus : « contrôle sans erreur », homographes, mots de la liste à retirer (inexistants, haineux) s'il y en a. Rien d'autre.

## Ton
Phrases qu'on dirait vraiment aujourd'hui. Français idiomatique, avec accents et espaces avant « ? ! : ; ». Jamais de tiret long. Orthographe américaine pour l'anglais. Varier sujets et temps. Aucun propos haineux envers un groupe.
