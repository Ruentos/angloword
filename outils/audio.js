// Crée avec Kokoro les MP3 absents ou dont le texte a changé.  Usage : npm run audio [-- --refaire]
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fork, spawnSync } from "node:child_process";
import { constants, setPriority, tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { lireLots } from "./construire.js";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const VOIX = "af_heart";
const OUVRIERS = 2, FILS = 4;                      // le plus rapide sur 8 cœurs (3 sons/s) ; sans FILS, les ouvriers se gênent (1 son/s)

export function travaux(fiches) {
  return fiches.flatMap(f => [
    { fichier: `${f.id}-mot.mp3`, texte: f.mot, ...(f.phonemes ? { phonemes: f.phonemes } : {}) },
    { fichier: `${f.id}-phrase.mp3`, texte: f.exemples[0].en, ...(f.phonemesPhrase ? { phonemes: f.phonemesPhrase } : {}) },
  ]);
}

// Un ouvrier crée les sons que le processus principal lui envoie, un à la fois.
async function ouvrier() {
  const { KokoroTTS } = await import("kokoro-js");
  const { AutoTokenizer, StyleTextToSpeech2Model } = await import("@huggingface/transformers");
  setPriority(constants.priority.PRIORITY_BELOW_NORMAL);
  const id = "onnx-community/Kokoro-82M-v1.0-ONNX", reglage = { dtype: "fp32", device: "cpu", session_options: { intraOpNumThreads: FILS, interOpNumThreads: 1 } };
  const tts = new KokoroTTS(await StyleTextToSpeech2Model.from_pretrained(id, reglage), await AutoTokenizer.from_pretrained(id));
  const wav = join(tmpdir(), `angloword-${process.pid}.wav`);

  async function creer({ texte, phonemes }, voix, sortie) {
    const son = phonemes
      ? await tts.generate_from_ids(tts.tokenizer(phonemes, { truncation: true }).input_ids, { voice: voix })
      : await tts.generate(texte, { voice: voix });
    await son.save(wav);
    // Silences coupés aux deux bouts, puis 80 ms de marge pour ne pas rogner les consonnes finales.
    const coupe = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05";
    const filtre = `${coupe},areverse,${coupe},areverse,adelay=30,apad=pad_dur=0.08`;
    const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-af", filtre, "-ac", "1", "-b:a", "48k", sortie], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(`${sortie} : ${r.stderr || r.error}`);
  }

  process.on("disconnect", () => process.exit(1));
  process.on("message", async t => {
    if (!t) { rmSync(wav, { force: true }); process.exit(0); }
    await creer(t, VOIX, join(RACINE, "audio", t.fichier));
    process.send(t);
  });
  process.send(null);                                 // prêt
}

async function produire() {
  const dossier = join(RACINE, "audio"), index = join(dossier, "sources.json");
  const sources = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {}, liste = travaux(lireLots());
  const noter = () => writeFileSync(index, JSON.stringify(Object.fromEntries(liste.filter(t => sources[t.fichier]).map(t => [t.fichier, sources[t.fichier]])), null, 1));
  const source = t => t.phonemes ?? t.texte, refaire = process.argv.includes("--refaire");
  const file = liste.filter(t => refaire || !existsSync(join(dossier, t.fichier)) || sources[t.fichier] !== source(t)), total = file.length;
  let faits = 0;
  await Promise.all(Array.from({ length: Math.min(OUVRIERS, total) }, () => new Promise((fini, rate) => {
    const enfant = fork(fileURLToPath(import.meta.url), ["--ouvrier"]);
    enfant.on("message", t => {
      if (t) { sources[t.fichier] = source(t); if (++faits % 100 === 0) { noter(); console.log(`${faits} / ${total} sons`); } }
      enfant.send(file.shift() ?? null);
    });
    enfant.on("exit", code => (code ? rate(new Error(`ouvrier arrêté (${code})`)) : fini()));
  }))).finally(noter);
  const utiles = new Set(liste.map(t => t.fichier));
  for (const n of readdirSync(dossier)) if (n.endsWith(".mp3") && !utiles.has(n)) rmSync(join(dossier, n));
  console.log(`${faits} sons créés`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await (process.argv.includes("--ouvrier") ? ouvrier() : produire());
