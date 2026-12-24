// LES RÈGLES D'UNDERCOVER (aucun affichage ici, seulement la logique)
const ReglesUndercover = (() => {
  function melanger(t) {
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }

  // Les civils doivent toujours être plus nombreux que les infiltrés
  const maxInfiltres = n => Math.floor((n - 1) / 2);

  function nouvellePartie(joueurs, totalMots) {
    const max = maxInfiltres(joueurs.length), white = max >= 2 ? 1 : 0;
    return {
      joueurs: joueurs.map(j => ({ ...j, victoires: 0 })),
      totalMots, pioche: [], manche: 0,
      undercovers: Math.max(1, Math.min(max - white, Math.round(joueurs.length / 4))), whites: white,
      phase: 'reglage',
    };
  }

  function peutRegler(p, quoi, ecart) {
    const u = p.undercovers + (quoi === 'undercovers' ? ecart : 0);
    const w = p.whites + (quoi === 'whites' ? ecart : 0);
    return p.phase === 'reglage' && u >= 0 && w >= 0 && u + w >= 1 && u + w <= maxInfiltres(p.joueurs.length);
  }
  function regler(p, quoi, ecart) { if (peutRegler(p, quoi, ecart)) p[quoi] += ecart; }

  function distribuer(p) {
    if (p.phase !== 'reglage' && p.phase !== 'fin') return;
    if (!p.pioche.length) p.pioche = melanger([...Array(p.totalMots).keys()]);
    const n = p.joueurs.length;
    const roles = [...Array(p.undercovers).fill('undercover'), ...Array(p.whites).fill('white')];
    while (roles.length < n) roles.push('civil');
    Object.assign(p, {
      manche: p.manche + 1, tour: 1,
      paire: p.pioche.pop(),
      motCivil: Math.random() < .5 ? 0 : 1,     // lequel des deux mots va aux civils
      roles: melanger(roles),
      vivants: Array(n).fill(true),
      phase: 'distribution', rang: 0, elimine: null, gagnants: [], camp: null,
    });
    ordonner(p);
  }

  // Un joueur au hasard commence, jamais Mister White
  function ordonner(p) {
    const n = p.joueurs.length;
    const departs = p.roles.map((r, i) => i).filter(i => p.vivants[i] && p.roles[i] !== 'white');
    const debut = departs[Math.floor(Math.random() * departs.length)];
    p.ordre = Array.from({ length: n }, (_, k) => (debut + k) % n).filter(i => p.vivants[i]);
  }

  // 0 ou 1 : lequel des deux mots de la paire. null pour Mister White.
  const motDe = (p, i) => p.roles[i] === 'white' ? null : p.roles[i] === 'civil' ? p.motCivil : 1 - p.motCivil;

  function carteVue(p) {
    if (p.phase === 'distribution' && ++p.rang >= p.joueurs.length) p.phase = 'indices';
  }
  function voter(p) { if (p.phase === 'indices') p.phase = 'vote'; }
  function retourIndices(p) { if (p.phase === 'vote') p.phase = 'indices'; }

  function eliminer(p, i) {
    if (p.phase !== 'vote' || !p.vivants[i]) return null;
    p.vivants[i] = false;
    p.elimine = i;
    p.phase = p.roles[i] === 'white' ? 'devinette' : 'verdict';
    return p.roles[i];
  }

  // On ignore les accents, les majuscules, l'article et le pluriel
  const simplifier = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/^\s*(les|le|la|l['’]|une|un|des)\s*(?=\S)/, (m, a) => /['’]$/.test(a) || /\s$/.test(m) ? '' : m)
    .replace(/[^a-z0-9]/g, '').replace(/[sx]$/, '');

  function deviner(p, essai, mot) {
    if (p.phase !== 'devinette') return null;
    const juste = simplifier(essai) !== '' && simplifier(essai) === simplifier(mot);
    if (juste) finir(p, 'white', [p.elimine]);
    else p.phase = 'verdict';
    return juste;
  }

  function finir(p, camp, gagnants) {
    Object.assign(p, { phase: 'fin', camp, gagnants });
    for (const i of gagnants) p.joueurs[i].victoires++;
  }

  function suite(p) {
    if (p.phase !== 'verdict') return;
    const compter = civil => p.roles.filter((r, i) => p.vivants[i] && (r === 'civil') === civil).length;
    const camp = civil => p.roles.map((r, i) => i).filter(i => (p.roles[i] === 'civil') === civil);
    if (compter(false) === 0) finir(p, 'civils', camp(true));
    else if (compter(true) <= 1) finir(p, 'infiltres', camp(false));
    else { p.phase = 'indices'; p.tour++; ordonner(p); }
  }

  return { nouvellePartie, maxInfiltres, peutRegler, regler, distribuer, motDe, carteVue, voter, retourIndices, eliminer, deviner, suite };
})();
if (typeof module !== 'undefined') module.exports = ReglesUndercover;
