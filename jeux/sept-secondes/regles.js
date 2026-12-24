// LES RÈGLES DE 7 SECONDES (aucun affichage ici, seulement la logique)
const ReglesSeptSecondes = (() => {
  const TEMPS = 7;       // secondes pour répondre
  const GORGEES = 2;     // à boire si on se trompe ou si on est trop lent

  function melanger(t) {
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }

  // « pioche » : les questions pas encore posées, gardées d'une soirée à l'autre
  function nouvellePartie(joueurs, total, pioche) {
    return {
      joueurs: joueurs.map(j => ({ ...j, bonnes: 0, posees: 0, gorgees: 0 })),
      total,
      pioche: (pioche || []).filter(n => n < total),
      tour: 0, phase: 'pret', question: null, ordre: [], choix: null, juste: null,
    };
  }

  function poser(p) {
    if (p.phase !== 'pret') return;
    if (!p.pioche.length) p.pioche = melanger([...Array(p.total).keys()]);
    p.question = p.pioche.pop();
    p.ordre = melanger([1, 2, 3, 4]);   // 1 est toujours la bonne réponse
    p.phase = 'question';
  }

  // « choix » vaut 1, 2, 3 ou 4, ou null si le temps est écoulé
  function repondre(p, choix) {
    if (p.phase !== 'question') return null;
    const j = p.joueurs[p.tour];
    p.choix = choix;
    p.juste = choix === 1;
    p.phase = 'resultat';
    j.posees++;
    if (p.juste) j.bonnes++; else j.gorgees += GORGEES;
    return p.juste;
  }

  function suivant(p) {
    if (p.phase !== 'resultat') return;
    p.tour = (p.tour + 1) % p.joueurs.length;
    p.phase = 'pret';
  }

  // Si on quitte en pleine question, le même joueur en aura une nouvelle
  function interrompre(p) { if (p.phase === 'question') p.phase = 'pret'; }

  const classement = p => p.joueurs.filter(j => j.posees)
    .sort((a, b) => b.bonnes / b.posees - a.bonnes / a.posees || b.bonnes - a.bonnes);

  return { TEMPS, GORGEES, nouvellePartie, poser, repondre, suivant, interrompre, classement };
})();
if (typeof module !== 'undefined') module.exports = ReglesSeptSecondes;
