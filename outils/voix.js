// Fautes connues de la voix sur le mot et la première phrase : pose « phonemes » et « phonemesPhrase ».  Usage : node outils/voix.js 23 24 …
import { readFileSync, writeFileSync } from "node:fs";
import { KokoroTTS } from "kokoro-js";

let dit;
const tts = new KokoroTTS(null, p => { dit = p; return {}; });
tts.generate_from_ids = async () => null;
const REGLES = [                                    // [phrase anglaise, ce que dit la voix, ce qu'il faut dire]
  [/^use /i, /^jˈuːs /, "jˈuːz "],
  [/(?<!\b(our|their|your|many|of|save|saved|double) )\blives\b/i, /lˈaɪvz/, "lˈɪvz"],
  [/\blive (in|on|at|near|with|here|there|next|by|together|alone)\b/i, /lˈaɪv(?=\s)/, "lˈɪv"],
  [/\bused to\b/i, /jˈuːzd (tə|tʊ|tuː)/, "jˈuːst $1"],
  [/^excuse me\b/i, /^ɛkskjˈuːs /, "ɛkskjˈuːz "],
  [/\b(he|she|i|we|they|it) dove\b/i, /dˈʌv/, "dˈoʊv"],
  [/\bresistance\b/i, /ɹᵻsˈɪstəns/, "ɹᵻzˈɪstəns"],
  [/\btransition/i, /tɹænsˈɪʃən/, "tɹænzˈɪʃən"],
  [/\bfamiliar\b/i, /fəmˈɪlɪɹ/, "fəmˈɪljɚ"],
  [/\bprimary\b/i, /pɹˈaɪmɚɹi/, "pɹˈaɪmˌɛɹi"],
  [/\bsecondary\b/i, /sˈɛkəndɚɹi/, "sˈɛkəndˌɛɹi"],
  [/\bresources?\b/i, /ɹᵻsˈoːɹs|ɹɪsˈoːɹs|ɹiːsˈoːɹs/, "ɹˈiːsoːɹs"],
  [/\btranslation/i, /tɹænslˈeɪʃən/, "tɹænzlˈeɪʃən"],
  [/\bassociate\b/i, /ɐsˈoʊsɪˌeɪt/, "ɐsˈoʊʃɪˌeɪt"],
  [/\bacquisition/i, /ɐkwɪsˈɪʃən/, "ˌækwɪzˈɪʃən"],
  [/\btransmission/i, /tɹænsmˈɪʃən/, "tɹænzmˈɪʃən"],
  [/\bceremony\b/i, /sˈɛɹᵻməni/, "sˈɛɹᵻmˌoʊni"],
  [/\bhandsome\b/i, /hˈændsʌm/, "hˈænsəm"],
  [/\btransaction/i, /tɹænsˈækʃən/, "tɹænzˈækʃən"],
  [/\btransit\b/i, /tɹˈænsɪt/, "tɹˈænzɪt"],
  [/\bbeloved [a-z]/i, /bᵻlˈʌvd/, "bᵻlˈʌvᵻd"],
  [/\bcategory\b/i, /kˈæɾɪɡɚɹi/, "kˈæɾɪɡˌoːɹi"],
];
for (const n of process.argv.slice(2)) {
  const chemin = new URL(`../contenu/lot-${n.padStart(3, "0")}.json`, import.meta.url), fiches = JSON.parse(readFileSync(chemin, "utf8"));
  let faits = 0;
  for (const f of fiches) {
    for (const [p, champ] of [[f.mot, "phonemes"], [f.exemples[0].en, "phonemesPhrase"]]) {
      if (f[champ] || !REGLES.some(([en]) => en.test(p))) continue;
      await tts.generate(p);
      const juste = REGLES.reduce((s, [en, faux, bon]) => (en.test(p) ? s.replace(faux, bon) : s), dit);
      if (juste !== dit) { f[champ] = juste; faits++; console.log(`${f.id} | ${p} | ${juste}`); }
    }
  }
  if (faits) writeFileSync(chemin, JSON.stringify(fiches, null, 2) + "\n");
}
