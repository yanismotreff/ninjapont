// LE NARRATEUR : le téléphone lit des phrases à voix haute.
// On n'utilise que les voix installées sur l'appareil : rien n'est envoyé sur Internet.
const voix = (() => {
  const parole = window.speechSynthesis;
  let active = memoire.lire('voix') !== false;
  let attente;
  const francaise = () => {
    if (!parole) return null;
    const v = parole.getVoices().filter(x => x.localService && /^fr/i.test(x.lang));
    return v.find(x => /^fr[-_]FR/i.test(x.lang)) || v[0] || null;
  };
  francaise();   // certains téléphones chargent les voix à la première demande

  function taire() {
    clearTimeout(attente);
    if (parole) parole.cancel();
  }
  function dire(texte) {
    const v = francaise();
    if (!active || !v) return;
    const parler = () => {
      const u = new SpeechSynthesisUtterance(texte);
      u.voice = v; u.lang = v.lang; u.rate = .95; u.pitch = .85;
      parole.speak(u);
    };
    // Laisse le temps de couper la phrase d'avant
    if (parole.speaking || parole.pending) { taire(); attente = setTimeout(parler, 80); } else parler();
  }
  return {
    dire, taire,
    disponible: () => !!francaise(),
    active: () => active,
    basculer() { active = !active; memoire.ecrire('voix', active); if (!active) taire(); },
    quandPrete(faire) { if (parole && parole.addEventListener) parole.addEventListener('voiceschanged', faire); },
  };
})();
