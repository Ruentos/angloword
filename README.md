# Angloword

App web de vocabulaire anglais (niveau B1-B2), pensée pour le téléphone : écouter les mots, les comprendre, les écrire.
Version d'essai : 20 mots.

```
npm start              # http://localhost:8010, et l'adresse Wi-Fi pour le téléphone
npm test
npm run construire     # contrôle contenu/lot-*.json et écrit data/fiches.json
npm --prefix outils install && npm run audio   # crée les MP3 manquants (demande ffmpeg)
```

Voix de synthèse : [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), voix `af_heart`.
Sens et phonétique contrôlés avec le Wiktionnaire anglais, extrait par [kaikki.org](https://kaikki.org/).
