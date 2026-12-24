// LES RÈGLES DE CODE ROUGE (aucun affichage ici, seulement la logique)
const ReglesCodeRouge = (() => {
  const CARTES_MIN = 7;   // toujours au moins 7 cartes sur la table

  function melanger(t) {
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }

  // « cartes » : la liste des textes. La partie ne garde que leurs numéros.
  function nouvellePartie(joueurs, cartes) {
    const p = {
      joueurs: joueurs.map(j => ({ ...j, bluffs: 0 })),
      total: cartes.length,
      capitaine: Math.floor(Math.random() * joueurs.length),
      manche: 0,
      pioche: [],
    };
    distribuer(p);
    return p;
  }

  function distribuer(p) {
    const n = Math.max(CARTES_MIN, p.joueurs.length);
    if (p.pioche.length < n) p.pioche = melanger([...Array(p.total).keys()]);
    const main = p.pioche.splice(-n);
    Object.assign(p, {
      manche: p.manche + 1,
      cartes: main.slice(0, p.joueurs.length),  // la carte de chaque joueur
      table: melanger([...main]),               // toutes les cartes, remélangées
      resultats: p.joueurs.map(() => null),     // true = grillé, false = bluff réussi
      phase: 'distribution',
      rang: 0,
    });
  }

  // Le capitaine reçoit sa carte en premier, et passe en dernier à l'enquête
  function actif(p) {
    const debut = p.phase === 'distribution' ? p.capitaine : p.capitaine + 1;
    return (debut + p.rang) % p.joueurs.length;
  }

  function carteVue(p) {
    if (p.phase !== 'distribution') return;
    if (++p.rang >= p.joueurs.length) { p.phase = 'intervention'; p.rang = 0; }
  }

  function enqueter(p) {
    if (p.phase === 'intervention') { p.phase = 'enquete'; p.rang = 0; }
  }

  // Le joueur déjà démasqué avec cette carte, ou -1
  const proprietaire = (p, carte) => p.cartes.findIndex((c, i) => c === carte && p.resultats[i] === true);

  function accuser(p, carte) {
    if (p.phase !== 'enquete' || !p.table.includes(carte) || proprietaire(p, carte) >= 0) return null;
    const i = actif(p), trouve = p.cartes[i] === carte;
    p.resultats[i] = trouve;
    if (!trouve) p.joueurs[i].bluffs++;
    p.phase = 'verdict';
    return trouve;
  }

  function suivant(p) {
    if (p.phase !== 'verdict') return;
    p.phase = ++p.rang >= p.joueurs.length ? 'revelation' : 'enquete';
  }

  function nouvelleManche(p) {
    if (p.phase !== 'revelation') return;
    p.capitaine = (p.capitaine + 1) % p.joueurs.length;
    distribuer(p);
  }

  return { nouvellePartie, actif, carteVue, enqueter, proprietaire, accuser, suivant, nouvelleManche };
})();
if (typeof module !== 'undefined') module.exports = ReglesCodeRouge;
