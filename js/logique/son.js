// Un seul son à la fois ; si le fichier manque, la voix du téléphone prend le relais.
export function creerLecteur({ creerAudio, parler, taire = () => {} }) {
  let courant = null, numero = 0;
  return {
    async jouer(fichier, texte, vitesse = 1) {
      const n = ++numero;
      courant?.pause();
      taire();
      const audio = courant = creerAudio(fichier);
      audio.defaultPlaybackRate = vitesse;       // conservée quand le fichier finit de charger
      audio.playbackRate = vitesse;
      try {
        await audio.play();
      } catch (e) {
        if (n === numero && e.name !== "NotAllowedError") parler(texte, vitesse);
      }
    },
    arreter() { numero++; courant?.pause(); taire(); },
  };
}

export const lecteurNavigateur = () => creerLecteur({
  creerAudio: src => new Audio(src),
  taire: () => globalThis.speechSynthesis?.cancel(),
  parler: (texte, vitesse) => {
    if (!globalThis.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = "en-US";
    u.rate = vitesse;
    speechSynthesis.speak(u);
  },
});
