// L'AFFICHAGE : les écrans, les boutons et les ninjas
const $ = id => document.getElementById(id);
const MAX = 12;

// ---------- Mémoire du téléphone ----------
const memoire = {
  lire(cle) { try { return JSON.parse(localStorage.getItem('ninjapont-' + cle)); } catch { return null; } },
  ecrire(cle, v) { try { localStorage.setItem('ninjapont-' + cle, JSON.stringify(v)); } catch { /* navigation privée */ } },
  effacer(cle) { try { localStorage.removeItem('ninjapont-' + cle); } catch { /* idem */ } },
};

// ---------- Dessin des ninjas ----------
const TENUES = { violet: '#8437ec', rouge: '#d3203c', bleu: '#2277e0', vert: '#148a5b', orange: '#e2711d', rose: '#e0459b' };
const oeil = x => `<ellipse cx="${x}" cy="54" rx="7" ry="8" fill="#fff"/><circle cx="${x}" cy="55" r="3.5" fill="#08050c"/>`;
const trait = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const YEUX = {
  normal: oeil(37) + oeil(63),
  fache: '<path d="M27 47 46 54q-2 9-10 8-8-2-9-15zM73 47 54 54q2 9 10 8 8-2 9-15z" fill="#fff"/><circle cx="38" cy="56" r="3" fill="#08050c"/><circle cx="62" cy="56" r="3" fill="#08050c"/>',
  dodo: trait('M29 53q8 8 16 0M55 53q8 8 16 0'),
  clin: oeil(37) + trait('M55 56q8-8 16 0'),
  cyclope: '<circle cx="50" cy="54" r="11" fill="#fff"/><circle cx="50" cy="55" r="5" fill="#08050c"/>',
  ko: trait('M31 48l12 12M43 48 31 60M57 48l12 12M69 48 57 60'),
};
const ACCESSOIRES = {
  aucun: ['', ''],
  bandeau: ['<path d="M84 34 100 26 96 38 102 48 84 42z" fill="#ffd34d"/>', '<path d="M17 38Q50 24 83 38V28Q50 13 17 28z" fill="#ffd34d"/><circle cx="50" cy="26" r="4.5" fill="#08050c"/>'],
  sabre: ['<path d="M8 6 84 92" stroke="#dfe6ee" stroke-width="6"/><path d="M4 2 20 20" stroke="#08050c" stroke-width="9"/><path d="M13 27 27 14" stroke="#ffd34d" stroke-width="5"/>', ''],
  chapeau: ['', '<path d="M50 0 98 36Q50 48 2 36z" fill="#dcae62"/><path d="M50 0 34 40M50 0 66 40" stroke="#a87b36" stroke-width="2"/>'],
  oreilles: ['<path d="M18 38 16 4 44 20zM82 38 84 4 56 20z" fill="#08050c"/><path d="M22 28 21 12 35 20zM78 28 79 12 65 20z" fill="#f29ac5"/>', ''],
  couronne: ['', '<path d="M28 24 24 0 39 11 50-3 61 11 76 0 72 24Q50 15 28 24z" fill="#ffd34d"/>'],
};
function dessiner(n) {
  const [derriere, devant] = ACCESSOIRES[n.accessoire] || ACCESSOIRES.aucun;
  return `<svg viewBox="-2 -6 104 108" aria-hidden="true">${derriere}
    <circle cx="50" cy="54" r="38" fill="${TENUES[n.couleur] || TENUES.violet}"/>
    <rect x="18" y="39" width="64" height="30" rx="15" fill="#08050c"/>${YEUX[n.yeux] || YEUX.normal}${devant}</svg>`;
}
const NOMS = ['Shuriken', 'Sushi', 'Wasabi', 'Katana', 'Ramen', 'Mochi', 'Ninjason', 'Sensei', 'Kung-Flou', 'Tofu', 'Furtif', 'Gyoza', 'Panda', 'Saké', 'Maki', 'Tempura'];
const auHasard = t => t[Math.floor(Math.random() * t.length)];
function ninjaAuHasard() {
  const libres = NOMS.filter(n => !ninjas.some(j => j.nom === n));
  return { nom: auHasard(libres), couleur: auHasard(Object.keys(TENUES)), yeux: auHasard(Object.keys(YEUX)), accessoire: auHasard(Object.keys(ACCESSOIRES)) };
}

// ---------- Écrans ----------
let ninjas = memoire.lire('ninjas') || [];
let partie = memoire.lire('partie');
let animation = false;
let minuterie;

function montrer(nom) {
  for (const e of document.querySelectorAll('.ecran')) e.hidden = e.id !== 'ecran-' + nom;
  window.scrollTo(0, 0);
}
function demander(texte) {
  return new Promise(ok => {
    const d = $('confirmer');
    $('confirmer-texte').textContent = texte;
    d.returnValue = 'non';
    d.addEventListener('close', () => ok(d.returnValue === 'oui'), { once: true });
    d.showModal();
  });
}
for (const b of document.querySelectorAll('[data-regles]')) b.onclick = () => $('regles').showModal();

// ---------- 18 ans ----------
$('ninjas-accueil').innerHTML = [
  { couleur: 'rouge', yeux: 'fache', accessoire: 'bandeau' },
  { couleur: 'violet', yeux: 'normal', accessoire: 'sabre' },
  { couleur: 'bleu', yeux: 'clin', accessoire: 'chapeau' },
].map(dessiner).join('');
$('age-oui').onclick = () => { memoire.ecrire('majeur', true); afficherJoueurs(); };
$('age-non').onclick = () => {
  $('texte-age').textContent = 'Désolé, ce jeu est réservé aux adultes. À plus tard !';
  $('boutons-age').hidden = true;
};

// ---------- Liste des joueurs ----------
function garderNinjas() { memoire.ecrire('ninjas', ninjas); afficherJoueurs(); }
function bouton(classe, contenu, titre, action) {
  const b = document.createElement('button');
  b.className = classe; b.textContent = contenu; b.setAttribute('aria-label', titre); b.onclick = action;
  return b;
}
function afficherJoueurs() {
  $('liste').replaceChildren(...ninjas.map((n, i) => {
    const li = document.createElement('li');
    const m = bouton('modifier', '', 'Modifier ' + n.nom, () => ouvrirEditeur(i));
    const image = document.createElement('span'), nom = document.createElement('span');
    image.innerHTML = dessiner(n); nom.textContent = n.nom;
    m.append(image, nom);
    const monter = bouton('action', '↑', 'Monter ' + n.nom, () => {
      [ninjas[i - 1], ninjas[i]] = [ninjas[i], ninjas[i - 1]]; garderNinjas();
    });
    monter.disabled = i === 0;
    li.append(m, monter, bouton('action', '✕', 'Supprimer ' + n.nom, async () => {
      if (await demander(`Supprimer ${n.nom} ?`)) { ninjas.splice(i, 1); garderNinjas(); }
    }));
    return li;
  }));
  $('aide-joueurs').textContent = ninjas.length < 2
    ? 'Ajoute au moins 2 ninjas, dans l\'ordre où vous êtes assis.'
    : 'Touche un ninja pour le modifier. Mets-les dans l\'ordre où vous êtes assis.';
  $('ajouter').hidden = ninjas.length >= MAX;
  $('tout-supprimer').hidden = !ninjas.length;
  $('jouer').disabled = ninjas.length < 2;
  $('jouer').textContent = partie ? 'Nouvelle partie' : 'Jouer';
  $('continuer').hidden = !partie;
  montrer('joueurs');
}
$('ajouter').onclick = () => ouvrirEditeur(-1);
$('tout-supprimer').onclick = async () => {
  if (await demander('Supprimer tous les ninjas ?')) { ninjas = []; garderNinjas(); }
};
$('continuer').onclick = () => afficherJeu();
$('jouer').onclick = lancer;
function lancer() { partie = Jeu.nouvellePartie(ninjas); garderPartie(); afficherJeu(); }

// ---------- Création d'un ninja ----------
let brouillon, position;
function ouvrirEditeur(i) {
  position = i;
  brouillon = i < 0 ? { ...ninjaAuHasard(), nom: '' } : { ...ninjas[i] };
  $('titre-editeur').textContent = i < 0 ? 'Nouveau ninja' : 'Modifier le ninja';
  $('nom').value = brouillon.nom;
  $('nom').placeholder = 'Ton prénom';
  dessinerEditeur();
  $('editeur').showModal();
}
function dessinerEditeur() {
  $('apercu').innerHTML = dessiner(brouillon);
  for (const [cle, valeurs] of [['couleur', TENUES], ['yeux', YEUX], ['accessoire', ACCESSOIRES]]) {
    $('opt-' + cle).replaceChildren(...Object.keys(valeurs).map(v => {
      const b = bouton('', '', v, () => {
        brouillon[cle] = v; dessinerEditeur();
        $('opt-' + cle).querySelector('[aria-pressed=true]').focus();
      });
      b.type = 'button';
      b.setAttribute('aria-pressed', brouillon[cle] === v);
      if (cle === 'couleur') b.style.background = valeurs[v];
      else b.innerHTML = dessiner({ ...brouillon, [cle]: v });
      return b;
    }));
  }
}
$('hasard').onclick = () => {
  const nouveau = ninjaAuHasard();
  // On garde le prénom déjà écrit, sauf s'il vient lui-même du hasard
  const ecrit = $('nom').value.trim();
  if (ecrit && !NOMS.includes(ecrit)) nouveau.nom = ecrit;
  brouillon = nouveau; $('nom').value = nouveau.nom; dessinerEditeur();
};
$('annuler').onclick = () => $('editeur').close();
$('editeur').querySelector('form').onsubmit = () => {
  brouillon.nom = $('nom').value.trim() || ninjaAuHasard().nom;
  if (position < 0) ninjas.push(brouillon); else ninjas[position] = brouillon;
  garderNinjas();
};

// ---------- La partie ----------
const SIGNES = { coeur: '♥', carreau: '♦', pique: '♠', trefle: '♣' };
const ETOILE = '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#fffaf2" fill-rule="evenodd" d="M50 2 62 38 98 50 62 62 50 98 38 62 2 50 38 38zM50 42a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"/></svg>';
const gorgees = n => `${n} gorgée${n > 1 ? 's' : ''}`;
const garderPartie = () => memoire.ecrire('partie', partie);

function dessinerCartes(anime) {
  $('cartes').innerHTML = partie.tirees.length
    ? partie.tirees.map(c => `<div class="carte${anime ? ' tourne' : ''}"><div class="face${Jeu.estRouge(c) ? ' r' : ''}"><div><b>${Jeu.nom(c)}</b><i>${SIGNES[c.couleur]}\uFE0E</i></div></div><div class="dos">${ETOILE}</div></div>`).join('')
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
$('changer').onclick = afficherJoueurs;

// ---------- Démarrage ----------
if (!memoire.lire('majeur')) montrer('age');
else afficherJoueurs();
