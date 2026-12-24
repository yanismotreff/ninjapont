// CHOISI ! Chacun pose un doigt, un seul est tiré au sort.
const Choisi = (() => {
  const ATTENTE = 2500;   // temps sans bouger avant le tirage, en millisecondes
  const TEINTES = ['#d3203c', '#2277e0', '#148a5b', '#e2711d', '#e0459b', '#8437ec', '#0f8c99', '#b8860b', '#6b7280', '#9c4a1a'];
  const zone = $('choisi-zone');
  const doigts = new Map();   // un rond par doigt posé
  let minuterie;
  let fini = false;

  function dire(titre, detail) {
    $('choisi-titre').textContent = titre;
    $('choisi-detail').textContent = detail;
  }

  function recommencer() {
    clearTimeout(minuterie);
    for (const d of doigts.values()) d.rond.remove();
    doigts.clear();
    fini = false;
    zone.style.background = '';
    zone.classList.remove('attente');
    dire('Posez chacun un doigt', 'De 2 à 5 doigts, sans bouger. Un seul sera choisi.');
  }

  // Dès qu'un doigt arrive ou part, l'attente repart de zéro
  function relancerAttente() {
    clearTimeout(minuterie);
    const pret = doigts.size >= 2;
    zone.classList.toggle('attente', pret);
    if (pret) {
      dire('Ne bougez plus...', `${doigts.size} doigts posés`);
      minuterie = setTimeout(tirer, ATTENTE);
    } else if (doigts.size) dire('Encore un doigt', 'Il en faut au moins 2.');
    else recommencer();
  }

  function tirer() {
    const tous = [...doigts.values()];
    const elu = tous[Math.floor(Math.random() * tous.length)];
    fini = true;
    zone.classList.remove('attente');
    for (const d of tous) d.rond.classList.add(d === elu ? 'elu' : 'perdant');
    zone.style.background = `color-mix(in srgb, ${elu.teinte} 38%, var(--fond))`;
    dire('Choisi !', 'Levez tous les doigts pour recommencer.');
    if (navigator.vibrate) navigator.vibrate(200);
  }

  function placer(d, e) {
    const cadre = zone.getBoundingClientRect();
    d.rond.style.left = e.clientX - cadre.left + 'px';
    d.rond.style.top = e.clientY - cadre.top + 'px';
  }

  zone.addEventListener('pointerdown', e => {
    if (fini && ![...doigts.values()].some(d => d.pose)) recommencer();
    if (fini) return;   // on attend que tout le monde lève son doigt
    const prises = [...doigts.values()].map(d => d.teinte);
    const teinte = TEINTES.find(t => !prises.includes(t)) || TEINTES[0];
    const rond = document.createElement('div');
    rond.className = 'choisi-rond';
    rond.style.setProperty('--teinte', teinte);
    const d = { rond, teinte, pose: true };
    placer(d, e);
    zone.append(rond);
    doigts.set(e.pointerId, d);
    relancerAttente();
  });
  // Écouté sur toute la page, au cas où le doigt glisse hors de la zone
  window.addEventListener('pointermove', e => {
    const d = doigts.get(e.pointerId);
    if (d && d.pose && !fini) placer(d, e);
  });
  function lever(e) {
    const d = doigts.get(e.pointerId);
    if (!d) return;
    d.pose = false;
    if (fini) {   // le résultat reste affiché jusqu'au prochain doigt
      if (![...doigts.values()].some(x => x.pose)) $('choisi-detail').textContent = 'Reposez vos doigts pour recommencer.';
      return;
    }
    d.rond.remove();
    doigts.delete(e.pointerId);
    relancerAttente();
  }
  window.addEventListener('pointerup', lever);
  window.addEventListener('pointercancel', lever);
  document.addEventListener('visibilitychange', () => { if (document.hidden) recommencer(); });

  // Bloque le zoom, la loupe et le menu qui s'ouvre sur un appui long
  zone.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  zone.addEventListener('contextmenu', e => e.preventDefault());

  function lancer() { recommencer(); montrer('choisi'); }
  // Rien à reprendre : une partie dure quelques secondes
  return { partieEnCours: () => null, lancer, reprendre: lancer };
})();
