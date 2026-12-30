// Phrases lues à voix haute qui contiennent un homographe : ce que dira la voix.  Usage : node outils/homographes.js [009 010 …]
import { readFileSync } from "node:fs";
import { phonemize } from "phonemizer";
import { lireLots } from "./construire.js";

const MOTS = /\b(used to|supposed to|wound|tears?|live|read|lead|leads|close|closer|wind|winds|bow|row|minute|excuse|use|desert|object|subject|content|record|records|permit|produce|present|project|progress|protest|refuse|separate|estimate|graduate|moderate|appropriate|duplicate|alternate|deliberate|elaborate|invalid|sewer|dove|bass|polish|resume|perfect|conflict|contract|convict|contest|import|export|insult|increase|decrease|address|attribute|abuse|house|lives|advocate|articulate|intimate|console|entrance|incense|compact|compound|converse|defect|suspect|transport|upset|update|survey|does|envelope|implement)\b/i;
const lots = process.argv.slice(2);
const fiches = lots.length ? lots.flatMap(n => JSON.parse(readFileSync(new URL(`../contenu/lot-${n}.json`, import.meta.url), "utf8"))) : lireLots();
for (const f of fiches) {
  const p = f.exemples[0].en;
  if (MOTS.test(p)) console.log(`${f.id} | ${p} | ${f.phonemesPhrase ?? (await phonemize(p, "en-us")).join(" ")}${f.phonemesPhrase ? "  (forcé)" : ""}`);
}
