# Angloword

App web de vocabulaire anglais (niveau B1-B2), pensée pour le téléphone : rituel du jour, rappels espacés, écoute, dictée, mode hors connexion.
10 000 fiches pour l'instant, 10 000 visées. En ligne : https://ruentos.github.io/angloword/

```
npm start              # http://localhost:8010, et l'adresse Wi-Fi pour le téléphone
npm test
npm run construire     # contrôle contenu/lot-*.json et écrit data/fiches.json et la version de sw.js
npm --prefix outils install && npm run audio   # crée les MP3 absents ou dont le texte a changé (demande ffmpeg)
```

Ajouter un lot : liste dans `contenu/a-rediger/lot-NNN.txt`, rédaction selon `outils/brief_redaction.md`,
`node outils/construire.js --lot NNN`, `node outils/phonetique.js`, relecture selon `outils/brief_relecture.md`, `python -X utf8 outils/formules.py NN…` (nature des phrases toutes faites), `node outils/voix.js NN…` (fautes connues de la voix), numéro du dernier lot relu dans `contenu/dernier-lot.txt`, `npm run audio`, puis `npm run construire` et `npm test`.
Toujours lancer `npm run construire` en dernier : il fixe la version que les téléphones téléchargent.

Voix de synthèse : [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), voix `af_heart`.
Sens et phonétique contrôlés avec le Wiktionnaire anglais, extrait par [kaikki.org](https://kaikki.org/).
