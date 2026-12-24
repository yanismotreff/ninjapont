// LES RÈGLES DU LOUP-GAROU (aucun affichage ici, seulement la logique)
const ReglesLoupGarou = (() => {
  function melanger(t) {
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }
  const SPECIAUX = ['voyante', 'sorciere', 'chasseur'];
  const maxLoups = n => Math.floor((n - 1) / 2);

  function nouvellePartie(joueurs) {
    const n = joueurs.length;
    return {
      joueurs: joueurs.map(j => ({ ...j, victoires: 0 })),
      loups: n >= 10 ? 3 : n >= 7 ? 2 : 1,
      voyante: 1, sorciere: n >= 6 ? 1 : 0, chasseur: n >= 7 ? 1 : 0,
      phase: 'reglage',
    };
  }

  const villageois = p => p.joueurs.length - p.loups - SPECIAUX.reduce((s, r) => s + p[r], 0);
  function peutRegler(p, quoi, ecart) {
    if (p.phase !== 'reglage') return false;
    const v = p[quoi] + ecart;
    if (quoi === 'loups' ? v < 1 || v > maxLoups(p.joueurs.length) : v < 0 || v > 1) return false;
    return villageois(p) - ecart >= 0;
  }
  function regler(p, quoi, ecart) { if (peutRegler(p, quoi, ecart)) p[quoi] += ecart; }

  function distribuer(p) {
    if (p.phase !== 'reglage' && p.phase !== 'fin') return;
    const roles = Array(p.loups).fill('loup');
    for (const r of SPECIAUX) if (p[r]) roles.push(r);
    while (roles.length < p.joueurs.length) roles.push('villageois');
    Object.assign(p, {
      roles: melanger(roles), vivants: roles.map(() => true),
      potionVie: true, potionMort: true, tirDispo: true,
      numero: 0, camp: null, gagnants: [], annonce: null,
    });
    tomberLaNuit(p);
  }

  const enVie = p => p.roles.map((r, i) => i).filter(i => p.vivants[i]);
  const actif = p => p.file[p.rang];

  function tomberLaNuit(p) {
    const v = enVie(p), debut = p.numero % v.length;
    p.numero++;
    // On ne commence pas toujours par la même personne
    p.file = [...v.slice(debut), ...v.slice(0, debut)];
    p.nuit = { votes: {}, protege: null, poison: null, soupcons: [], vu: null };
    p.rang = 0;
    p.phase = 'nuit';
  }

  // Les personnes que le joueur actif peut choisir
  function cibles(p, potion) {
    const moi = actif(p), role = p.roles[moi];
    return enVie(p).filter(i => role === 'loup' ? p.roles[i] !== 'loup' : potion === 'vie' || i !== moi);
  }

  // La voyante regarde : c'est noté tout de suite, elle ne peut pas changer d'avis
  function sonder(p, cible) {
    if (p.phase !== 'nuit' || p.roles[actif(p)] !== 'voyante' || p.nuit.vu !== null || !cibles(p).includes(cible)) return null;
    p.nuit.vu = cible;
    return p.roles[cible];
  }

  function agir(p, cible, potion = null) {
    if (p.phase !== 'nuit') return false;
    const moi = actif(p), role = p.roles[moi], n = p.nuit;
    if (role === 'voyante') { if (n.vu === null) return false; }
    else if (role === 'sorciere' && (p.potionVie || p.potionMort)) {
      if (potion) {
        if (!(potion === 'vie' ? p.potionVie : p.potionMort) || !cibles(p, potion).includes(cible)) return false;
        n[potion === 'vie' ? 'protege' : 'poison'] = cible;
      }
    } else {
      if (!cibles(p).includes(cible)) return false;
      if (role === 'loup') n.votes[moi] = cible; else n.soupcons.push(cible);
    }
    if (++p.rang >= p.file.length) leverLeJour(p);
    return true;
  }

  // Le ou les plus cités d'une liste
  function plusCites(liste) {
    const c = {};
    for (const x of liste) c[x] = (c[x] || 0) + 1;
    const max = Math.max(0, ...Object.values(c));
    return Object.keys(c).filter(k => c[k] === max).map(Number);
  }

  function leverLeJour(p) {
    const n = p.nuit, visees = plusCites(Object.values(n.votes));
    const victime = visees[Math.floor(Math.random() * visees.length)];   // égalité entre loups : au hasard
    const morts = [];
    if (victime === n.protege) p.potionVie = false;   // la potion ne se vide que si elle a servi
    else if (victime !== undefined) morts.push(victime);
    if (n.poison !== null) {
      p.potionMort = false;
      if (!morts.includes(n.poison)) morts.push(n.poison);
    }
    const rumeur = plusCites(n.soupcons).filter(i => !morts.includes(i));
    p.ensuite = 'vote';
    annoncer(p, 'nuit', morts, { rumeur, sauve: victime === n.protege && victime !== undefined });
  }

  function annoncer(p, cause, morts, details = {}) {
    for (const i of morts) p.vivants[i] = false;
    p.annonce = { cause, morts, ...details };
    p.phase = 'annonce';
  }

  function voter(p, cible) {   // null = égalité, personne n'est éliminé
    if (p.phase !== 'vote' || (cible !== null && !p.vivants[cible])) return false;
    p.ensuite = 'nuit';
    annoncer(p, 'vote', cible === null ? [] : [cible]);
    return true;
  }

  const chasseurDe = p => p.roles.indexOf('chasseur');
  function tirer(p, cible) {
    if (p.phase !== 'chasseur' || !p.vivants[cible]) return false;
    annoncer(p, 'chasseur', [cible]);
    return true;
  }

  function continuer(p) {
    if (p.phase !== 'annonce') return;
    // Le chasseur qui vient de mourir tire une dernière fois
    if (p.tirDispo && p.annonce.morts.includes(chasseurDe(p)) && enVie(p).length) {
      p.tirDispo = false;
      p.phase = 'chasseur';
      return;
    }
    const v = enVie(p), loups = v.filter(i => p.roles[i] === 'loup').length;
    if (!v.length) finir(p, 'personne');
    else if (!loups) finir(p, 'village');
    else if (loups >= v.length - loups) finir(p, 'loups');
    else if (p.ensuite === 'vote') p.phase = 'vote';
    else tomberLaNuit(p);
  }

  function finir(p, camp) {
    p.phase = 'fin';
    p.camp = camp;
    p.gagnants = camp === 'personne' ? [] : p.roles.map((r, i) => i).filter(i => (p.roles[i] === 'loup') === (camp === 'loups'));
    for (const i of p.gagnants) p.joueurs[i].victoires++;
  }

  return { nouvellePartie, villageois, peutRegler, regler, distribuer, enVie, actif, cibles, sonder, agir, voter, chasseurDe, tirer, continuer };
})();
if (typeof module !== 'undefined') module.exports = ReglesLoupGarou;
