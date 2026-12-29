// Affiche phonétique et sens du Wiktionnaire anglais.  Usage : node outils/wiktionnaire.js errand "figure out"
for (const mot of process.argv.slice(2)) {
  const p = encodeURIComponent, url = `https://kaikki.org/dictionary/English/meaning/${p(mot.slice(0, 1))}/${p(mot.slice(0, 2))}/${p(mot)}.jsonl`;
  const r = await fetch(url).catch(e => ({ ok: false, status: e.message }));
  if (!r.ok) { console.log(`## ${mot} : introuvable (${r.status})`); continue; }
  for (const ligne of (await r.text()).trim().split("\n")) {
    const d = JSON.parse(ligne);
    const ipa = (d.sounds ?? []).filter(s => s.ipa).slice(0, 5).map(s => `${s.ipa} [${(s.tags ?? []).join(", ")}]`);
    console.log(`## ${mot} (${d.pos}) ${ipa.join(" ")}`);
    for (const s of d.senses.slice(0, 12)) {
      const tags = (s.tags ?? []).filter(t => /obsolete|archaic|slang|informal|vulgar|US|UK|dated|figuratively/.test(t));
      if (s.glosses) console.log(`  - ${tags.length ? `(${tags.join(", ")}) ` : ""}${s.glosses.at(-1).slice(0, 160)}`);
    }
  }
}
