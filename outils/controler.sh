#!/bin/sh
# Contrôle des lots relus : sh outils/controler.sh 123 124 126
# Corrige la nature des formules et les fautes connues de la voix, puis liste ce qu'il faut regarder.
cd "$(dirname "$0")/.." || exit 1
python -B -X utf8 outils/formules.py "$@"
node outils/voix.js "$@"
for n in "$@"; do
  node outils/construire.js --lot "$n"
  sed 's/«[^»]*»//g; s/rendez-vous//g' "contenu/lot-$n.json" | grep -nE '"piege".*([^a-zé](vous|votre|vos|dites|faites|êtes) |[a-zéè]{3,}ez\b)' | grep -vE '\b(assez|chez)\b' && echo "^ vouvoiement, lot $n"
done
echo "--- voix et phonétique affichée"
node outils/phonetique.js "$@" | grep -v '| accent$' | cut -d'|' -f1-3
echo "--- homographes à lire"
node outils/homographes.js "$@" | grep -v '(forcé)' | grep -iE '\| .*\b(lives?|wound|tears?|dove|read|lead|close|wind|bow|excuse|used?|object|content|record|permit|produce|present|refuse|separate|estimate|perfect|conflict|contract|contest|import|export|abuse|minute|resume|suspect|increase|decrease|subject|row|address|combine|convert|insult|upset|transport|graduate|advocate|duplicate|alternate|moderate|elaborate|deliberate|refund|survey|discount|intimate)\b.*\|'
exit 0
