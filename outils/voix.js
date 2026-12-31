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
  [/\buse (the|a|an|your|my|this|that|these|it)\b/i, /jˈuːs (?=ð|ɐ|ɐn|ən|j|m|ɪt)/, "jˈuːz "],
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
  [/\btestimony\b/i, /tˈɛstᵻməni/, "tˈɛstᵻmˌoʊni"],
  [/\bunnecessary\b/i, /ʌnnˈɛsᵻsɚɹi/, "ʌnnˈɛsᵻsˌɛɹi"],
  [/\blegislature/i, /lˈɛdʒɪslətʃɚ/, "lˈɛdʒɪslˌeɪtʃɚ"],
  [/\bgraduate from\b/i, /ɡɹˈædʒuːət/, "ɡɹˈædʒuːˌeɪt"],
  [/\bapplicable\b/i, /ɐplˈɪkəbəl/, "ˈæplɪkəbəl"],
  [/\bcontractor/i, /kəntɹˈæktɚ/, "kˈɑːntɹæktɚ"],
  [/\bclose (the|your|my|his|her|that|this|it)\b/i, /klˈoʊs/, "klˈoʊz"],
  [/\bnominee/i, /n[ˈˌ]ɑːm[ᵻɪə]n[ˈˌ]?iː/, "nˌɑːmᵻnˈiː"],
  [/\bproblematic/i, /pɹˌɑːbəlmˈæ/, "pɹˌɑːbləmˈæ"],
  [/\binterfer/i, /ˌɪntəfˈ/, "ˌɪntɚfˈ"],
  [/\brehab\b/i, /ɹ(iː|ᵻ|ɪ|ə)hˈæb/, "ɹˈiːhæb"],
  [/\bprenup\b/i, /pɹ(iː|ᵻ|ɪ|ə|ɛ)nˈʌp/, "pɹˈiːnʌp"],
  [/^live (up|down|on|off|in|out|for|with|by|through|together|it)\b/i, /^lˈaɪv/, "lˈɪv"],
  [/\btrousers\b/i, /tɹˈaʊsɚz/, "tɹˈaʊzɚz"],
  [/\bplease use\b/i, /jˈuːs /, "jˈuːz "],
  [/\bbae\b/i, /bˈiː/, "bˈeɪ"],
  [/\breside(s|d)?\b/i, /ɹ(ᵻ|ɪ|iː)sˈaɪd/, "ɹᵻzˈaɪd"],
  [/\bforex\b/i, /fˈɔːɹks/, "fˈɔːɹɛks"],
  [/\bmonastery\b/i, /mˈɑːnɐstɚɹi/, "mˈɑːnəstˌɛɹi"],
  [/ed\b.* (and|as he|as she|as i|while he|while she) read\b/i, /ɹˈiːd/, "ɹˈɛd"],
  [/\bcheesy\b/i, /tʃˈiːsi/, "tʃˈiːzi"],
  [/\bexquisite/i, /ɛkskwˈɪsɪt/, "ɛkskwˈɪzɪt"],
  [/\bcrimson\b/i, /kɹˈɪmsən/, "kɹˈɪmzən"],
  [/\bnausea\b/i, /nˈɔːsɪə/, "nˈɔːziə"],
  [/\bromaine\b/i, /ɹˈɑːmeɪn/, "ɹoʊmˈeɪn"],
  [/\bresidue/i, /ɹˈɛsɪdˌuː/, "ɹˈɛzɪdˌuː"],
  [/\bdissolv/i, /dɪsˈɑːlv/, "dɪzˈɑːlv"],
  [/\bdrows/i, /dɹˈaʊsi/, "dɹˈaʊzi"],
  [/\bclothes(pin|line)/i, /klˈoʊðs/, "klˈoʊz"],
  [/\bcupboard/i, /kˈʌbəd/, "kˈʌbɚd"],
  [/\bpolice suspect\b/i, /sˈʌspɛkt/, "səspˈɛkt"],
  [/\bblouse/i, /blˈaʊz/, "blˈaʊs"],
  [/\bjunta\b/i, /dʒˈʌntə/, "hˈʊntə"],
  [/\balmond/i, /ˈɔlmənd/, "ˈɑːmənd"],
  [/\blousy\b/i, /lˈaʊsi/, "lˈaʊzi"],
  [/\bprelude/i, /pɹˈeɪluːd/, "pɹˈɛljuːd"],
  [/\bprepaid\b/i, /pɹɪpˈeɪd/, "pɹˌiːpˈeɪd"],
  [/\bbastion/i, /bˈæstiən/, "bˈæstʃən"],
  [/\bhangar/i, /hˈæŋɡɚ/, "hˈæŋɚ"],
  [/\bensign/i, /ˈɛnsaɪn/, "ˈɛnsən"],
  [/\bahem\b/i, /əhˈəm/, "əhˈɛm"],
  [/\btwo-faced/i, /fˈeɪsd/, "fˈeɪst"],
  [/^bow (out|down)\b/i, /bˈoʊ/, "bˈaʊ"],
  [/\blaureate/i, /lˈɔːɹiːˌeɪt/, "lˈɔːɹiət"],
  [/\b(to|can|must) read between/i, /ɹˈɛd bᵻt/, "ɹˈiːd bᵻt"],
  [/^read between/i, /ɹˈɛd/, "ɹˈiːd"],
  [/\bhandkerchief/i, /hˈændkɚtʃˌiːf/, "hˈæŋkɚtʃɪf"],
  [/\bpromenade/i, /pɹˌɑːmənˈɑːd/, "pɹˌɑːmənˈeɪd"],
  [/\bruse\b/i, /ɹˈuːs/, "ɹˈuːz"],
  [/\bprovenance/i, /pɹˈuːvnəns/, "pɹˈɑːvənəns"],
  [/\bprovost/i, /pɹˈɑːvɑːst/, "pɹˈoʊvoʊst"],
  [/\breclamation/i, /ɹᵻklɐmˈeɪʃən/, "ɹˌɛkləmˈeɪʃən"],
  [/\bhegemony/i, /hˈɛdʒɪməni/, "hɪdʒˈɛməni"],
  [/\bjuror/i, /dʒjˈʊɹɹɚ/, "dʒˈʊɹɚ"],
  [/\brabid/i, /ɹˈeɪbɪd/, "ɹˈæbɪd"],
  [/\bexhilarating/i, /ɛɡzˈɪlɐɹəɾɪŋ/, "ɛɡzˈɪləɹˌeɪɾɪŋ"],
  [/\bmantis/i, /mˈæntiz/, "mˈæntɪs"],
  [/\bcontraband/i, /kˌɑːntɹ[əɐ]bˈænd/, "kˈɑːntɹəbˌænd"],
  [/\bconjure/i, /kˈʌndʒɚ/, "kˈɑːndʒɚ"],
  [/\bmascara/i, /mæskˈɑːɹɹə/, "mæskˈæɹə"],
  [/\b(I|you|we|they|he|she) read\b.*\b(yesterday|last (night|week|month|year|summer)|ago)\b/i, /ɹˈiːd/, "ɹˈɛd"],
  [/\bequine/i, /ˈɛkwaɪn/, "ˈiːkwaɪn"],
  [/\bnauseous/i, /nˈɔːsɪəs/, "nˈɔːʃəs"],
  [/\bpenchant/i, /pˈɛnʃənt/, "pˈɛntʃənt"],
  [/\bprimordial/i, /pɹɪmˈoːɹdɪəl/, "pɹaɪmˈoːɹdɪəl"],
  [/\bancillary/i, /ˈænsɪlɚɹi/, "ˈænsɪlˌɛɹi"],
  [/\bcadre/i, /kˈɑːdɚɹ?/, "kˈɑːdɹeɪ"],
  [/\bhoof\b/i, /hˈuːf/, "hˈʊf"],
  [/\bdecadent/i, /dᵻkˈædənt/, "dˈɛkədənt"],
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
