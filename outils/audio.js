// Crée avec Kokoro les MP3 absents ou dont le texte a changé.  Usage : npm run audio [-- --refaire]
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { lireLots } from "./construire.js";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const VOIX = "af_heart";

export function travaux(fiches) {
  return fiches.flatMap(f => [
    { fichier: `${f.id}-mot.mp3`, texte: f.mot, ...(f.phonemes ? { phonemes: f.phonemes } : {}) },
    { fichier: `${f.id}-phrase.mp3`, texte: f.exemples[0].en, ...(f.phonemesPhrase ? { phonemes: f.phonemesPhrase } : {}) },
  ]);
}

async function produire() {
  const { KokoroTTS } = await import("kokoro-js");
  const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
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

  const dossier = join(RACINE, "audio"), index = join(dossier, "sources.json");
  const sources = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {}, liste = travaux(lireLots());
  const noter = () => writeFileSync(index, JSON.stringify(Object.fromEntries(liste.filter(t => sources[t.fichier]).map(t => [t.fichier, sources[t.fichier]])), null, 1));
  let faits = 0;
  for (const t of liste) {
    const sortie = join(dossier, t.fichier), source = t.phonemes ?? t.texte;
    if (existsSync(sortie) && sources[t.fichier] === source && !process.argv.includes("--refaire")) continue;
    await creer(t, VOIX, sortie);
    sources[t.fichier] = source;
    if (++faits % 40 === 0) { noter(); console.log(`${faits} sons`); }
  }
  noter();
  const utiles = new Set(liste.map(t => t.fichier));
  for (const n of readdirSync(dossier)) if (n.endsWith(".mp3") && !utiles.has(n)) rmSync(join(dossier, n));
  rmSync(wav, { force: true });
  console.log(`${faits} sons créés`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await produire();
