// L'ÉCRAN DU JEU « Rouge, noir ou purple »
const Purple = (() => {
  const Jeu = ReglesPurple;
  let partie = memoire.lire('partie');
  let animation = false;
  let minuterie;

  // ---------- La partie ----------
  const Dessin = DessinCartes;
  const FLECHE = '<svg class="fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 14H16V21H8V14H2z" fill="currentColor"/></svg>';
  const VERRE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18l-2.6 14a2 2 0 0 1-2 2H7.6a2 2 0 0 1-2-2z" fill="#fff3e0" opacity=".35"/><path d="M4 10h16l-1.7 9a2 2 0 0 1-2 2H7.7a2 2 0 0 1-2-2z" fill="currentColor"/></svg>';
  for (const [choix, signes] of [['rouge', ['coeur', 'carreau']], ['noir', ['pique', 'trefle']], ['purple', ['coeur', 'pique']]]) {
    document.querySelector(`[data-choix=${choix}]`).insertAdjacentHTML('afterbegin', `<span class="signes">${signes.map(Dessin.petit).join('')}</span>`);
  }
  $('pioche-dos').innerHTML = Dessin.dos;
  const garderPartie = () => memoire.ecrire('partie', partie);
  function lancer() { partie = Jeu.nouvellePartie(ninjas); garderPartie(); afficherJeu(); }

  const ANGLES = [-13, 10, -6, 16, -19];
  function carte(c, classe, style = '') {
    return `<div class="carte ${classe}" style="${style}"><div class="face">${Dessin.face(c)}</div><div class="dos">${Dessin.dos}</div></div>`;
  }
  function dessinerCartes(anime) {
    const { tas, tirees } = partie;
    // Les cartes d'avant restent visibles en dessous
    const avant = tas.length - tirees.length;
    let html = '';
    for (let i = Math.max(0, avant - 4); i < avant; i++) {
      html += carte(tas[i], 'ancienne', `--angle:${ANGLES[i % 5]}deg;--decale:${ANGLES[(i + 2) % 5]}px`);
    }
    html += tirees.map(c => carte(c, anime ? 'tourne' : '')).join('');
    if (!tirees.length) html = `<div class="carte"><div class="dos seul">${Dessin.dos}</div></div>`;
    $('cartes').classList.toggle('paire', tirees.length === 2);
    $('cartes').innerHTML = html;
    $('cartes').setAttribute('aria-label', tirees.length ? 'Carte tirée : ' + tirees.map(c => `${Jeu.nom(c)} de ${c.couleur}`).join(' et ') : 'Aucune carte tirée');
    $('pioche-nombre').textContent = partie.paquet.length;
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
    $('ecran-jeu').classList.toggle('perdu', perdu);
    $('jeu-progres').textContent = perdu ? 'Perdu !' : libre ? 'Tu peux passer' : `Réussites : ${partie.bonnes}/2`;
    [...$('jeu-etoiles').children].forEach((e, i) => e.classList.toggle('gagnee', !perdu && (partie.purple || partie.bonnes > i)));
    $('message').textContent = message;
    $('tas-nombre').textContent = partie.tas.length;
    $('tas').dataset.danger = partie.tas.length >= 10 ? 'fort' : partie.tas.length >= 5 ? 'moyen' : '';
    $('verres').innerHTML = VERRE.repeat(Math.min(partie.tas.length, 10));
    $('tas-mot').textContent = `gorgée${partie.tas.length > 1 ? 's' : ''} dans le tas`;
    $('choix').hidden = perdu;
    $('perdu').hidden = !perdu;
    $('perdu-titre').textContent = `${joueur.nom} boit ${gorgees(partie.tas.length)}`;
    $('passer').hidden = !libre;
    $('passer').textContent = `Passer la main à ${suivant.nom}`;
    for (const b of document.querySelectorAll('[data-choix]')) {
      const c = b.dataset.choix, compare = c === 'plus' || c === 'moins';
      b.disabled = compare && !ref;
      if (compare) {
        b.innerHTML = `${FLECHE}<span>${c === 'plus' ? 'Plus' : 'Moins'}${ref ? ` que ${Jeu.nom(ref)}${Dessin.petit(ref.couleur)}` : ''}</span>`;
      }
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
