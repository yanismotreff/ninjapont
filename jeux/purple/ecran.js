// L'ÉCRAN DU JEU « Rouge, noir ou purple »
const Purple = (() => {
  const Jeu = ReglesPurple;
  let partie = memoire.lire('partie');
  let animation = false;
  let minuterie;

  // ---------- La partie ----------
  const SIGNES = { coeur: '♥', carreau: '♦', pique: '♠', trefle: '♣' };
  const ETOILE = '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#fffaf2" fill-rule="evenodd" d="M50 2 62 38 98 50 62 62 50 98 38 62 2 50 38 38zM50 42a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"/></svg>';
  const garderPartie = () => memoire.ecrire('partie', partie);
  function lancer() { partie = Jeu.nouvellePartie(ninjas); garderPartie(); afficherJeu(); }

  const coin = (c, bas) => `<div class="coin${bas}">${Jeu.nom(c)}<i>${SIGNES[c.couleur]}\uFE0E</i></div>`;
  // Valet, dame et roi sont des ninjas
  const FIGURES = { 11: ['normal', 'bandeau'], 12: ['clin', 'oreilles'], 13: ['fache', 'couronne'] };
  function motif(c) {
    const f = FIGURES[c.valeur];
    return f ? dessiner({ couleur: Jeu.estRouge(c) ? 'rouge' : 'violet', yeux: f[0], accessoire: f[1] }) : SIGNES[c.couleur] + '\uFE0E';
  }
  function dessinerCartes(anime) {
    $('cartes').innerHTML = partie.tirees.length
      ? partie.tirees.map(c => `<div class="carte${anime ? ' tourne' : ''}"><div class="face${Jeu.estRouge(c) ? ' r' : ''}">${coin(c, '')}<div class="motif">${motif(c)}</div>${coin(c, ' bas')}</div><div class="dos">${ETOILE}</div></div>`).join('')
      : `<div class="carte"><div class="dos">${ETOILE}</div></div>`;
  }
  function afficherJeu(message = '') {
    clearTimeout(minuterie);
    animation = false;
    dessinerCartes(false);
    actualiser(message);
    montrer('jeu');
  }
  function actualiser(message) {
    const joueur = partie.joueurs[partie.tour];
    const suivant = partie.joueurs[(partie.tour + 1) % partie.joueurs.length];
    const perdu = partie.phase === 'perdu', libre = Jeu.peutPasser(partie), ref = Jeu.reference(partie);
    $('jeu-avatar').innerHTML = dessiner(joueur);
    $('jeu-nom').textContent = joueur.nom;
    $('jeu-progres').textContent = perdu ? 'Perdu !' : libre ? 'Tu peux passer' : `Réussites : ${partie.bonnes}/2`;
    $('message').textContent = message;
    $('tas-nombre').textContent = partie.tas.length;
    $('tas-mot').textContent = `gorgée${partie.tas.length > 1 ? 's' : ''} dans le tas`;
    $('choix').hidden = perdu;
    $('perdu').hidden = !perdu;
    $('perdu-titre').textContent = `${joueur.nom} boit ${gorgees(partie.tas.length)}`;
    $('passer').hidden = !libre;
    $('passer').textContent = `Passer la main à ${suivant.nom}`;
    for (const b of document.querySelectorAll('[data-choix]')) {
      const c = b.dataset.choix, compare = c === 'plus' || c === 'moins';
      b.disabled = compare && !ref;
      if (compare) b.textContent = (c === 'plus' ? 'Plus' : 'Moins') + (ref ? ` que ${Jeu.nom(ref)} ${SIGNES[ref.couleur]}\uFE0E` : '');
    }
  }
  for (const b of document.querySelectorAll('[data-choix]')) b.onclick = () => {
    if (animation) return;
    const choix = b.dataset.choix;
    const gagne = Jeu.jouer(partie, choix);
    if (gagne === null) return;
    garderPartie();
    animation = true;
    $('message').textContent = '';
    dessinerCartes(true);
    for (const x of document.querySelectorAll('[data-choix], #passer')) x.disabled = true;
    minuterie = setTimeout(() => {
      animation = false;
      $('passer').disabled = false;
      actualiser(gagne ? (choix === 'purple' ? 'Purple ! Joli coup' : auHasard(['Bien vu !', 'Gagné !', 'Bien joué !'])) : 'Raté !');
    }, choix === 'purple' ? 1050 : 650);
  };
  $('passer').onclick = () => {
    if (animation || !Jeu.passer(partie)) return;
    garderPartie();
    afficherJeu(`À toi, ${partie.joueurs[partie.tour].nom} !`);
  };
  $('bu').onclick = $('sans-boire').onclick = () => {
    Jeu.reprendre(partie); garderPartie();
    afficherJeu('On repart à zéro, rejoue !');
  };
  $('terminer').onclick = async () => {
    if (await demander('Terminer la partie ?')) afficherBilan();
  };

  // ---------- Le bilan ----------
  function afficherBilan() {
    clearTimeout(minuterie);
    const prix = [
      ['record', 'Le maître ninja', n => `${n} bonne${n > 1 ? 's' : ''} réponse${n > 1 ? 's' : ''} de suite`],
      ['pire', 'La plus grosse chute', n => `une pénalité de ${gorgees(n)}`],
      ['purples', 'Le roi du purple', n => `${n} purple${n > 1 ? 's' : ''} réussi${n > 1 ? 's' : ''}`],
    ];
    $('bilan').replaceChildren();
    for (const [cle, titre, detail] of prix) {
      const max = Math.max(...partie.joueurs.map(j => j[cle]));
      if (!max) continue;
      const gagnants = partie.joueurs.filter(j => j[cle] === max);
      const li = document.createElement('li'), p = document.createElement('p'), fort = document.createElement('strong');
      li.innerHTML = dessiner(gagnants[0]);
      fort.textContent = gagnants.map(j => j.nom).join(', ');
      p.append(titre, fort, detail(max));
      li.append(p);
      $('bilan').append(li);
    }
    if (!$('bilan').children.length) {
      const li = document.createElement('li');
      li.textContent = 'Aucune carte tirée, rien à raconter pour cette fois.';
      $('bilan').append(li);
    }
    partie = null;
    memoire.effacer('partie');
    $('rejouer').disabled = ninjas.length < 2;
    montrer('bilan');
  }
  $('rejouer').onclick = lancer;
  $('changer').onclick = () => afficherJoueurs(JEUX.find(j => j.lancer === lancer));

  $('voir-regles').onclick = () => $('regles').showModal();

  // Ce que le menu a le droit d'utiliser
  return { partieEnCours: () => partie, lancer, reprendre: () => afficherJeu() };
})();
