// L'ÉCRAN DU LOUP-GAROU
const LoupGarou = (() => {
  const Regles = ReglesLoupGarou;
  const ROLES = {
    loup: { nom: 'Loup-garou', but: 'Chaque nuit, dévore un villageois. Le jour, fais l\'innocent.',
      image: '<path d="M22 18 40 34h40l18-16 4 40-16 26-26 22-26-22-16-26z" fill="#4a5470"/><path d="M27 28l11 10-9 12zM93 28 82 38l9 12z" fill="#d3203c"/><path d="M60 50 84 82 60 106 36 82z" fill="#dfe3ee"/><path d="M34 56l18 6q-3 9-10 8t-8-14zM86 56l-18 6q3 9 10 8t8-14z" fill="#ffd34d"/><path d="M52 80h16l-8 9z" fill="#1a0d26"/><path d="M50 92l3 8 4-6h6l4 6 3-8z" fill="#fff" stroke="#1a0d26" stroke-width="1.5"/>' },
    voyante: { nom: 'Voyante', but: 'Chaque nuit, découvre le rôle d\'une personne.',
      image: '<circle cx="60" cy="54" r="38" fill="#7a3bdc"/><path d="M30 56q30-32 60 0-30 32-60 0z" fill="#fff"/><circle cx="60" cy="56" r="13" fill="#1d9a8a"/><circle cx="60" cy="56" r="6" fill="#1a0d26"/><path d="M36 34q8-10 20-11" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><path d="M34 94h52l8 14H26z" fill="#e9b13b"/>' },
    sorciere: { nom: 'Sorcière', but: 'Une potion qui protège, une potion qui tue.',
      image: '<path d="M50 14h20v28l24 46q8 18-12 20H38q-20-2-12-20l24-46z" fill="#cfe6df"/><path d="M39 64h42l13 24q8 18-12 20H38q-20-2-12-20z" fill="#148a5b"/><rect x="45" y="8" width="30" height="12" rx="4" fill="#8a5a2c"/><g fill="#a9f0c9"><circle cx="50" cy="86" r="7"/><circle cx="68" cy="76" r="5"/><circle cx="72" cy="94" r="4"/></g>' },
    chasseur: { nom: 'Chasseur', but: 'Si tu meurs, tu emportes quelqu\'un avec toi.',
      image: '<path d="M40 12q52 48 0 96" fill="none" stroke="#8a5a2c" stroke-width="9" stroke-linecap="round"/><path d="M40 12v96" stroke="#1a0d26" stroke-width="2.5"/><path d="M18 60h78" stroke="#1a0d26" stroke-width="5"/><path d="M112 60 90 49v22z" fill="#d3203c"/><path d="M10 50l16 10-16 10 6-10z" fill="#d3203c"/>' },
    villageois: { nom: 'Villageois', but: 'Observe, débats et démasque les loups.',
      image: '<path d="M60 14 108 56H12z" fill="#d3203c"/><path d="M22 54h76v52H22z" fill="#e9c48e"/><path d="M50 74h20v32H50z" fill="#8a5a2c"/><path d="M30 64h14v14H30zM76 64h14v14H76z" fill="#ffd34d" stroke="#8a5a2c" stroke-width="3"/><path d="M80 18h10v20l-10-9z" fill="#8c1229"/>' },
  };
  const image = role => `<svg viewBox="0 0 120 116" aria-hidden="true">${ROLES[role].image}</svg>`;
  let partie = memoire.lire('partie-loup-garou');

  const garder = () => memoire.ecrire('partie-loup-garou', partie);
  const remplir = (contenu, boutons) => remplirScene('lg', contenu, boutons);
  const avancer = etape => () => { etape(partie); garder(); afficher(); };
  const nom = i => partie.joueurs[i].nom;
  const noms = l => l.map(nom).join(' et ');
  function lancer() { partie = Regles.nouvellePartie(ninjas); garder(); afficher(); }

  function afficher() {
    // Fond clair le jour, sombre la nuit
    $('ecran-loup-garou').classList.toggle('jour', ['annonce', 'chasseur', 'vote'].includes(partie.phase));
    ({ reglage, nuit, annonce, chasseur, vote, fin })[partie.phase]();
    montrer('loup-garou');
  }

  function reglage() {
    const ligne = role => {
      const cle = role === 'loup' ? 'loups' : role, titre = role === 'loup' ? 'Loups-garous' : ROLES[role].nom;
      const l = element('div', 'reglage'), icone = element('span', 'lg-icone'), p = element('p');
      icone.innerHTML = image(role);
      p.append(element('strong', '', titre));
      const cote = (signe, ecart, mot) => {
        const b = bouton('rond', signe, `${mot} ${titre}`, avancer(x => Regles.regler(x, cle, ecart)));
        b.disabled = !Regles.peutRegler(partie, cle, ecart);
        return b;
      };
      l.append(icone, p, cote('−', -1, 'Moins de'), element('output', '', String(partie[cle])), cote('+', 1, 'Plus de'));
      return l;
    };
    const v = Regles.villageois(partie);
    remplir([
      element('h2', '', 'Qui vit au village ?'),
      ...['loup', 'voyante', 'sorciere', 'chasseur'].map(ligne),
      element('p', 'aide', `${v ? `Et ${v} villageois` : 'Aucun simple villageois'}, pour ${partie.joueurs.length} joueurs.`),
    ], [action('clair', 'Distribuer les rôles', avancer(Regles.distribuer))]);
  }

  // Une grille de ninjas et son bouton pour valider
  function choix(indices, texteVide, texteOk, classe, faire) {
    let choisi = null;
    const valider = action(classe, texteVide, () => faire(choisi));
    valider.disabled = true;
    const g = grilleNinjas(partie.joueurs, indices, (i, b, tout) => {
      choisi = i;
      for (const x of tout.children) x.setAttribute('aria-pressed', String(x === b));
      valider.disabled = false;
      valider.textContent = `${texteOk} ${nom(i)}`;
    });
    return [g, valider];
  }

  // ----- La nuit : le téléphone passe de main en main -----
  function nuit() {
    const i = Regles.actif(partie);
    remplir([
      portrait(partie.joueurs[i]),
      element('h2', '', `Nuit ${partie.numero} : passe le téléphone à ${nom(i)}`),
      element('p', 'aide', partie.rang ? 'Personne d\'autre ne doit voir l\'écran.' : 'Chacun joue en secret, à son tour. Gardez tous le visage neutre.'),
    ], [action('clair', `Je suis ${nom(i)}, voir mon rôle`, secret)]);
  }

  function entete(role) {
    const t = element('div', 'lg-role'), im = element('span', 'lg-icone'), d = element('div');
    im.innerHTML = image(role);
    d.append(element('h2', '', ROLES[role].nom), element('p', '', ROLES[role].but));
    t.append(im, d);
    return t;
  }
  function jouer(cible, potion) { if (Regles.agir(partie, cible, potion)) { garder(); afficher(); } }

  function secret() {
    const moi = Regles.actif(partie), role = partie.roles[moi];
    if (role === 'loup') return tourLoup(moi);
    if (role === 'voyante') return tourVoyante();
    if (role === 'sorciere' && (partie.potionVie || partie.potionMort)) return tourSorciere();
    const [g, valider] = choix(Regles.cibles(partie), 'Choisis un suspect', 'Je soupçonne', 'clair', i => jouer(i));
    remplir([entete(role), element('p', 'aide', role === 'sorciere' ? 'Tes potions sont vides. Qui soupçonnes-tu ?' : 'Qui soupçonnes-tu ce soir ?'), g], [valider]);
  }

  function tourLoup(moi) {
    const meute = Regles.enVie(partie).filter(i => partie.roles[i] === 'loup' && i !== moi);
    const [g, valider] = choix(Regles.cibles(partie), 'Choisis une victime', 'Dévorer', 'rouge', i => jouer(i));
    const infos = [];
    if (meute.length) infos.push(element('p', 'aide', `Ta meute : ${noms(meute)}.`));
    for (const [loup, cible] of Object.entries(partie.nuit.votes)) infos.push(element('p', 'lg-info', `${nom(loup)} veut dévorer ${nom(cible)}`));
    remplir([entete('loup'), ...infos, g], [valider]);
  }

  function tourVoyante() {
    const montrerRole = i => {
      const f = element('div', 'fiche lg-carte'), im = element('span', 'lg-grand');
      im.innerHTML = image(partie.roles[i]);
      f.append(element('span', '', `${nom(i)} est`), im, element('strong', 'mot', ROLES[partie.roles[i]].nom));
      remplir([f], [action('clair', 'C\'est retenu, cacher', () => jouer())]);
    };
    if (partie.nuit.vu !== null) return montrerRole(partie.nuit.vu);
    const [g, valider] = choix(Regles.cibles(partie), 'Choisis une personne', 'Découvrir', 'violet', i => {
      if (Regles.sonder(partie, i)) { garder(); montrerRole(i); }
    });
    remplir([entete('voyante'), g], [valider]);
  }

  function tourSorciere() {
    const potion = (type, titre, detail, dispo) => {
      const b = element('button', '', titre);
      b.append(element('small', '', dispo ? detail : 'Déjà utilisée'));
      b.disabled = !dispo;
      b.onclick = () => {
        const [g, valider] = choix(Regles.cibles(partie, type), 'Choisis une personne', type === 'vie' ? 'Protéger' : 'Empoisonner', type === 'vie' ? 'clair' : 'rouge', i => jouer(i, type));
        remplir([entete('sorciere'), element('p', 'aide', detail), g], [valider, action('discret', 'Retour', tourSorciere)]);
      };
      return b;
    };
    const liste = element('div', 'choix-liste');
    liste.append(
      potion('vie', 'Potion de vie', 'Protège quelqu\'un cette nuit, toi compris. Elle reste pleine si les loups visent quelqu\'un d\'autre.', partie.potionVie),
      potion('mort', 'Potion de mort', 'Tue la personne de ton choix.', partie.potionMort),
    );
    remplir([entete('sorciere'), liste], [action('clair', 'Ne rien faire cette nuit', () => jouer(null))]);
  }

  // ----- Le jour -----
  function annonce() {
    const { cause, morts, rumeur = [], sauve } = partie.annonce;
    const contenu = [];
    if (!morts.length) {
      contenu.push(element('p', 'choc', cause === 'vote' ? 'Égalité !' : 'Quelle chance !'),
        element('h2', '', cause === 'vote' ? 'Personne n\'est éliminé' : 'Personne n\'est mort cette nuit'));
      if (sauve) contenu.push(element('p', 'aide', 'La potion de la sorcière a sauvé quelqu\'un.'));
    } else {
      contenu.push(element('p', 'choc', { nuit: 'Le jour se lève', vote: 'Le village a voté', chasseur: 'Pan !' }[cause]));
      const liste = element('div', 'lg-morts');
      for (const i of morts) {
        const m = element('div'), im = element('span', 'lg-icone');
        im.innerHTML = image(partie.roles[i]);
        m.append(portrait(partie.joueurs[i]), element('h2', '', nom(i)), im, element('p', '', ROLES[partie.roles[i]].nom));
        liste.append(m);
      }
      contenu.push(liste, element('p', 'aide', `${noms(morts)} ${morts.length > 1 ? 'quittent la partie et boivent' : 'quitte la partie et boit'} 2 gorgées.`));
    }
    if (rumeur.length) contenu.push(element('p', 'lg-info', `Au village, on soupçonne surtout ${noms(rumeur)}`));
    remplir(contenu, [action('clair', 'Continuer', avancer(Regles.continuer))]);
  }

  function chasseur() {
    const c = Regles.chasseurDe(partie);
    const [g, valider] = choix(Regles.enVie(partie), 'Choisis une cible', 'Tirer sur', 'rouge', i => { Regles.tirer(partie, i); garder(); afficher(); });
    remplir([entete('chasseur'), element('p', 'aide', `${nom(c)} tire une dernière flèche avant de partir. Sur qui ?`), g], [valider]);
  }

  function vote() {
    const finir = i => { Regles.voter(partie, i); garder(); afficher(); };
    const [g, valider] = choix(Regles.enVie(partie), 'Qui est éliminé ?', 'Éliminer', 'rouge', finir);
    remplir([
      element('h2', '', 'Débattez, puis votez'),
      element('p', 'aide', 'À trois, montrez tous quelqu\'un du doigt. La personne la plus visée est éliminée. Les morts se taisent !'), g,
    ], [valider, action('discret', 'Égalité, personne ne part', () => finir(null))]);
  }

  function fin() {
    const titres = { village: 'Le village gagne !', loups: 'Les loups gagnent !', personne: 'Tout le monde est mort !' };
    const liste = element('ul', 'revelation');
    partie.joueurs.forEach((j, i) => {
      const li = element('li'), p = element('p'), im = element('span', 'lg-icone');
      im.innerHTML = image(partie.roles[i]);
      p.append(element('strong', '', `${j.nom} : ${ROLES[partie.roles[i]].nom}`),
        `${partie.gagnants.includes(i) ? 'Gagne' : 'Boit 3 gorgées'}, ${j.victoires} victoire${j.victoires > 1 ? 's' : ''} en tout`);
      li.append(portrait(j), p, im);
      liste.append(li);
    });
    remplir([element('p', 'choc', titres[partie.camp]), liste], [
      action('clair', 'Rejouer avec les mêmes rôles', avancer(Regles.distribuer)),
      action('discret', 'Terminer la partie', terminer),
    ]);
  }

  function terminer() {
    partie = null;
    memoire.effacer('partie-loup-garou');
    afficherMenu();
  }
  $('lg-terminer').onclick = async () => { if (await demander('Terminer la partie ?')) terminer(); };
  $('lg-voir-regles').onclick = () => $('lg-regles').showModal();

  return { partieEnCours: () => partie, lancer, reprendre: afficher };
})();
