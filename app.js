// LA PARTIE COMMUNE À TOUS LES JEUX : le menu, les ninjas, la mémoire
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
    <path d="M88 54a38 38 0 0 1-73 15q34 20 62-3 9-8 9-23 2 5 2 11z" fill="#08050c" opacity=".22"/>
    <path d="M24 34q8-11 21-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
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
let jeuChoisi = null;   // le jeu à lancer après la création des ninjas

function montrer(nom) {
  for (const e of document.querySelectorAll('.ecran')) e.hidden = e.id !== 'ecran-' + nom;
  document.body.dataset.ecran = nom;   // change l'ambiance de couleur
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
for (const b of document.querySelectorAll('[data-menu]')) b.onclick = afficherMenu;
const gorgees = n => `${n} gorgée${n > 1 ? 's' : ''}`;

// ---------- Outils pour fabriquer les écrans ----------
function element(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
}
function action(classe, texte, faire) {
  const b = element('button', 'btn ' + classe, texte);
  b.onclick = faire;
  return b;
}
function portrait(joueur) {
  const e = element('div', 'portrait');
  e.innerHTML = dessiner(joueur);
  return e;
}
// Une grille de ninjas à toucher. « indices » : les numéros des joueurs à montrer.
function grilleNinjas(joueurs, indices, faire, numeros) {
  const g = element('div', 'suspects');
  indices.forEach((i, k) => {
    const b = element('button');
    b.append(portrait(joueurs[i]), element('span', '', joueurs[i].nom));
    if (numeros) b.append(element('span', 'ordre', String(k + 1)));
    b.onclick = () => faire(i, b, g);
    g.append(b);
  });
  return g;
}
// Remplit un écran de jeu : le contenu au milieu, les boutons en bas
function remplirScene(jeu, contenu, boutons) {
  $(jeu + '-contenu').replaceChildren(...contenu);
  $(jeu + '-boutons').replaceChildren(...boutons);
  window.scrollTo(0, 0);
}
// Pose les ninjas sur le pont, en suivant son arrondi
function dessinerPont(id, liste) {
  for (const n of $(id).querySelectorAll('.ninja')) n.remove();
  const pas = Math.min(.17, .84 / liste.length), taille = Math.min(18, pas * 112);
  liste.forEach((n, i) => {
    const x = .5 + (i - (liste.length - 1) / 2) * pas;
    const e = element('span', 'ninja');
    e.innerHTML = dessiner(n);
    e.style.width = taille + '%';
    e.style.left = x * 100 - taille / 2 + '%';
    e.style.bottom = (35 + 260 * x * (1 - x)) / 4 - taille * .08 + '%';
    e.firstChild.style.animationDelay = -i * .7 + 's';
    $(id).append(e);
  });
}

// ---------- Menu d'accueil ----------
// Les cartes sont créées toutes seules à partir de la liste dans jeux/liste.js
function afficherMenu() {
  $('menu-jeux').replaceChildren(...JEUX.map(jeu => {
    const li = element('li'), b = element('button', 'carte-jeu');
    const image = element('span', 'image'), texte = element('span', 'texte');
    b.style.setProperty('--teinte', jeu.teinte);
    image.innerHTML = jeu.image;
    texte.append(element('strong', '', jeu.nom), element('span', '', jeu.description));
    b.append(image, texte);
    if (jeu.partieEnCours()) b.append(element('em', '', 'Partie en cours'));
    b.onclick = () => choisirJeu(jeu);
    li.append(b);
    return li;
  }));
  dessinerPont('menu-pont', ninjas);
  $('menu-ninjas').textContent = ninjas.length ? 'Modifier les ninjas' : 'Créer vos ninjas';
  montrer('menu');
}
$('menu-ninjas').onclick = () => afficherJoueurs();

const memesNinjas = (a, b) => {
  const resume = l => JSON.stringify(l.map(n => [n.nom, n.couleur, n.yeux, n.accessoire]));
  return resume(a) === resume(b);
};
async function choisirJeu(jeu) {
  const encours = jeu.partieEnCours();
  if (encours) {
    const nouvelle = ninjas.length >= jeu.minimum && !memesNinjas(encours.joueurs, ninjas)
      && await demander('Les ninjas ont changé. Commencer une nouvelle partie ?');
    return nouvelle ? jeu.lancer() : jeu.reprendre();
  }
  if (ninjas.length < jeu.minimum) return afficherJoueurs(jeu);
  jeu.lancer();
}

// ---------- 18 ans ----------
const NINJAS_ACCUEIL = [
  { couleur: 'rouge', yeux: 'fache', accessoire: 'bandeau' },
  { couleur: 'violet', yeux: 'normal', accessoire: 'sabre' },
  { couleur: 'bleu', yeux: 'clin', accessoire: 'chapeau' },
];
dessinerPont('age-pont', NINJAS_ACCUEIL);
$('age-oui').onclick = () => { memoire.ecrire('majeur', true); afficherMenu(); };
$('age-non').onclick = () => {
  $('texte-age').textContent = 'Désolé, ce jeu est réservé aux adultes. À plus tard !';
  $('boutons-age').hidden = true;
};

// ---------- Liste des joueurs ----------
function garderNinjas() { memoire.ecrire('ninjas', ninjas); afficherJoueurs(jeuChoisi); }
function bouton(classe, contenu, titre, action) {
  const b = document.createElement('button');
  b.className = classe; b.textContent = contenu; b.setAttribute('aria-label', titre); b.onclick = action;
  return b;
}
// Avec un jeu : on le lance ensuite. Sans jeu : on revient au menu.
function afficherJoueurs(jeu = null) {
  jeuChoisi = jeu;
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
  const minimum = jeu ? jeu.minimum : 2;
  $('aide-joueurs').textContent = ninjas.length < minimum
    ? `Il faut au moins ${minimum} ninjas${jeu ? ' pour ce jeu' : ''}. Ajoute-les dans l'ordre où vous êtes assis.`
    : 'Touche un ninja pour le modifier. Mets-les dans l\'ordre où vous êtes assis.';
  $('ajouter').hidden = ninjas.length >= MAX;
  $('tout-supprimer').hidden = !ninjas.length;
  $('jouer').disabled = !!jeu && ninjas.length < minimum;
  $('jouer').textContent = jeu ? 'Jouer' : "C'est prêt";
  montrer('joueurs');
}
$('ajouter').onclick = () => ouvrirEditeur(-1);
$('tout-supprimer').onclick = async () => {
  if (await demander('Supprimer tous les ninjas ?')) { ninjas = []; garderNinjas(); }
};
$('jouer').onclick = () => jeuChoisi ? jeuChoisi.lancer() : afficherMenu();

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

// ---------- Démarrage (quand tous les jeux sont chargés) ----------
document.addEventListener('DOMContentLoaded', () => {
  if (!memoire.lire('majeur')) montrer('age');
  else afficherMenu();
});
