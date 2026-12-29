// Compare la phonétique US des fiches à ce que la voix prononce.  Usage : node outils/phonetique.js  (écarts à examiner à la main)
import { KokoroTTS } from "kokoro-js";
import { lireLots } from "./construire.js";

let dit;
const tts = new KokoroTTS(null, p => { dit = p; return {}; });
tts.generate_from_ids = async () => null;
const simple = s => s.replace(/[\/ˈˌː.() ‿]/g, "").replace(/ɝ|ɜr|ɚ|ɜɹ|ɜ/g, "ər").replace(/ɹ/g, "r").replace(/rr+/g, "r").replace(/ᵻ|ɪ/g, "i").replace(/ʌ|ɐ/g, "ə")
  .replace(/ɾ/g, "t").replace(/ɡ/g, "g").replace(/ɔ|ɑ|o(?!ʊ)/g, "ɑ").replace(/ɛ/g, "e").replace(/əl/g, "l").replace(/əli/g, "li").replace(/ju|jʊ|jə/g, "ju").replace(/iər|ir/g, "ir");
const accent = s => (s.replace(/ /g, "").match(/^(.*?)ˈ/)?.[1].replace(/[ˌː]/g, "").match(/[aeiouæɑɔəɛɪʊʌɜɚɐᵻ]+/g) ?? []).length;
for (const f of lireLots()) {
  if (f.phonemes) dit = f.phonemes; else await tts.generate(f.mot);
  const ecart = [simple(f.ipa.us) !== simple(dit) && "sons", accent(f.ipa.us) !== accent(dit) && "accent"].filter(Boolean).join("+");
  if (ecart) console.log(`${f.id} | ${f.ipa.us} | ${dit} | ${ecart}`);
}
