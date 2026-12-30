# Plan de reprise pour Codex : Angloword

Angloword est une app web de vocabulaire anglais (niveau B1-B2, consignes en français), pensée pour le téléphone et utilisable hors connexion. En ligne : https://ruentos.github.io/angloword/, dépôt `Ruentos/angloword`, branche `main`. Un `git push` publie le site. Le fonctionnement général est dans [README.md](../README.md).

**Objectif du propriétaire : 10 000 fiches**, soit les lots 001 à 202, avec le son du mot et de la phrase. Les vagues s'enchaînent (écriture, relecture, sons, publication) sans demander d'accord entre deux vagues : consigne du 29/12/2026.

## Où en est le projet (30/12/2026, soir)

| Lots | Fiches | Textes | Sons | En ligne |
|---|---|---|---|---|
| 001 à 062 | 1 à 3 000 | relus | faits | oui |
| 063 à 082 | 3 001 à 4 000 | relus, voix contrôlée | en cours | non |
| 083 à 102 | 4 001 à 5 000 | relus, voix contrôlée | à faire | non |
| 103 à 112, 114 | 5 001 et suivantes | relus, voix contrôlée | à faire | non |
| 113, 116, 117 | | écrits, relecture en cours | à faire | non |
| 115, 119, 122 | | écrits, relecture en cours | à faire | non |
| 118, 120, 121 | | écrits, relecture en cours | à faire | non |
| 123 à 128 | | écriture en cours | à faire | non |
| 129 à 202 | jusqu'à 10 000 | listes prêtes, à écrire | à faire | non |

**Prochaine étape :** finir les sons des lots 063 à 082, publier 4 000 fiches, mettre `contenu/dernier-lot.txt` à 102, créer les sons, publier 5 000 fiches, et ainsi de suite par vingt lots.

## Avant de reprendre

1. `git status -sb` et `git log -3` : les changements non enregistrés sont du travail en cours, ne pas les effacer.
2. Un lot est écrit si `contenu/lot-NNN.json` existe et que `node outils/construire.js --lot NNN` affiche « 50 fiches, aucune erreur ». Un lot écrit n'est pas forcément relu : se fier au tableau ci-dessus. En cas de doute, le relire.
3. Vérifier que Claude n'est plus en train d'écrire ou de créer des sons dans ce dossier.

## Produire une vague de vingt lots

1. **Écrire** chaque lot : la liste est dans `contenu/a-rediger/lot-NNN.txt`, la marche à suivre dans [brief_redaction.md](../outils/brief_redaction.md).
2. **Relire** chaque lot dans une passe séparée, par un autre agent que celui qui l'a écrit : [brief_relecture.md](../outils/brief_relecture.md).
3. **Contrôler** les lots relus (remplacer `113 116 117`) :
   - `python -B -X utf8 outils/formules.py 113 116 117`
   - `node outils/voix.js 113 116 117` (corrige les fautes connues de la voix)
   - `node outils/phonetique.js 113 116 117` : compare la voix à la phonétique affichée. Les écarts de notation (`ᵻ`, `ɾ`, `ɛk` pour `ɪk`) et la plupart des « accent » sont normaux. Une vraie faute se corrige par une règle dans `outils/voix.js`.
   - `node outils/homographes.js 113 116 117` : vérifier live, read, use, close, tear, wind, lead, record, object, etc.
   - `node outils/construire.js --lot NNN` pour chacun.
4. **Sons** : écrire le numéro du dernier lot relu dans `contenu/dernier-lot.txt` (tous les lots précédents doivent être relus), puis `npm run audio`. Compter 15 minutes ou plus pour 2 000 sons. Une interruption est sans risque : relancer la même commande reprend où elle en était. Le PC doit rester éveillé.
5. **Publier** : mettre à jour le nombre de fiches dans `README.md` et le tableau de ce plan, `npm run construire` en dernier, puis `npm test` (0 échec). Enregistrer les fichiers voulus un par un, pousser, et vérifier que `data/fiches.json` en ligne contient le bon nombre de fiches.

## Règles du propriétaire

- Des mots de tous les jours surtout, parfois soutenus. Les mots rares ont leur place.
- Garder tous les sens, y compris familiers et vulgaires. S'il en manque un attesté et encore compris, l'ajouter. Seule exception : les insultes qui visent un groupe de gens.
- Voix féminine (`af_heart`), son et phonétique pour chaque mot.
- Ne jamais publier le nom ni l'e-mail du propriétaire. L'identité des commits est déjà configurée. Messages de commit en français.
- Mettre ce plan à jour après chaque étape.
