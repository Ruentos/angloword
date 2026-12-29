// Crée les MP3 des mots et des phrases avec Kokoro.  Usage : npm run audio [-- --refaire] [-- --comparer]
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { lireLots } from "./construire.js";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const VOIX = "af_heart";
const COMPARER = { voix: ["af_heart", "am_michael"], ids: ["thorough", "record-verbe", "schedule"] };

export function travaux(fiches) {
  return fiches.flatMap(f => [
    { fichier: `${f.id}-mot.mp3`, texte: f.mot, ...(f.phonemes ? { phonemes: f.phonemes } : {}) },
    { fichier: `${f.id}-phrase.mp3`, texte: f.exemples[0].en },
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

  const fiches = lireLots();
  let faits = 0;
  for (const t of travaux(fiches)) {
    const sortie = join(RACINE, "audio", t.fichier);
    if (existsSync(sortie) && !process.argv.includes("--refaire")) continue;
    await creer(t, VOIX, sortie);
    faits++;
  }
  if (process.argv.includes("--comparer")) {
    mkdirSync(join(RACINE, "audio", "comparaison"), { recursive: true });
    for (const t of travaux(fiches.filter(f => COMPARER.ids.includes(f.id)))) {
      for (const v of COMPARER.voix) await creer(t, v, join(RACINE, "audio", "comparaison", `${v}-${t.fichier}`));
    }
  }
  rmSync(wav, { force: true });
  console.log(`${faits} sons créés`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await produire();
