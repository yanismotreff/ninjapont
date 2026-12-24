// LES RÈGLES DU JEU (aucun affichage ici, seulement la logique)
const ReglesPurple = (() => {
  const COULEURS = ['coeur', 'carreau', 'pique', 'trefle'];
  const estRouge = c => c.couleur === 'coeur' || c.couleur === 'carreau';
  const nom = c => ({ 11: 'V', 12: 'D', 13: 'R', 14: 'A' }[c.valeur] || String(c.valeur));
  const pareil = (a, b) => a.couleur === b.couleur && a.valeur === b.valeur;

  // 52 cartes ; l'as vaut 14, c'est la plus forte
  function paquetNeuf() {
    return COULEURS.flatMap(couleur =>
      Array.from({ length: 13 }, (_, i) => ({ couleur, valeur: i + 2 })));
  }

  function melanger(cartes) {
    for (let i = cartes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cartes[i], cartes[j]] = [cartes[j], cartes[i]];
    }
    return cartes;
  }

  function nouvellePartie(joueurs) {
    return {
      joueurs: joueurs.map(j => ({ ...j, serie: 0, record: 0, pire: 0, purples: 0 })),
      tour: 0,
      bonnes: 0,          // bonnes réponses du joueur en cours
      purple: false,      // a-t-il réussi un purple pendant ce tour ?
      paquet: melanger(paquetNeuf()),
      tas: [],
      tirees: [],         // dernières cartes montrées
      phase: 'choix',     // 'choix' ou 'perdu'
    };
  }

  function tirer(p, n) {
    if (p.paquet.length < n) {
      // On remélange tout, sauf les cartes encore dans le tas
      let reste = paquetNeuf().filter(c => !p.tas.some(t => pareil(t, c)));
      if (reste.length < n) reste = paquetNeuf();
      p.paquet = melanger(reste);
    }
    return p.paquet.splice(-n);
  }

  const reference = p => p.tas[p.tas.length - 1] || null;
  const peutPasser = p => p.phase === 'choix' && (p.bonnes >= 2 || p.purple);

  function verifier(choix, cartes, ref) {
    const [a, b] = cartes;
    switch (choix) {
      case 'rouge': return estRouge(a);
      case 'noir': return !estRouge(a);
      case 'purple': return estRouge(a) !== estRouge(b);
      case 'plus': return a.valeur > ref.valeur;   // même valeur = perdu
      case 'moins': return a.valeur < ref.valeur;
    }
    return false;
  }

  function jouer(p, choix) {
    if (p.phase !== 'choix') return null;
    const ref = reference(p);
    if ((choix === 'plus' || choix === 'moins') && !ref) return null;
    const joueur = p.joueurs[p.tour];
    p.tirees = tirer(p, choix === 'purple' ? 2 : 1);
    const gagne = verifier(choix, p.tirees, ref);
    p.tas.push(...p.tirees);
    if (gagne) {
      p.bonnes++;
      joueur.serie++;
      joueur.record = Math.max(joueur.record, joueur.serie);
      if (choix === 'purple') { p.purple = true; joueur.purples++; }
    } else {
      p.phase = 'perdu';
      joueur.serie = 0;
      joueur.pire = Math.max(joueur.pire, p.tas.length);
    }
    return gagne;
  }

  // Après une erreur : tout repart à zéro et le MÊME joueur rejoue
  function reprendre(p) {
    if (p.phase !== 'perdu') return;
    Object.assign(p, { tas: [], tirees: [], bonnes: 0, purple: false, phase: 'choix' });
  }

  // Le tas reste en jeu pour le joueur suivant
  function passer(p) {
    if (!peutPasser(p)) return false;
    p.tour = (p.tour + 1) % p.joueurs.length;
    p.bonnes = 0;
    p.purple = false;
    return true;
  }

  return { estRouge, nom, paquetNeuf, nouvellePartie, reference, peutPasser, verifier, jouer, reprendre, passer };
})();
if (typeof module !== 'undefined') module.exports = ReglesPurple;
