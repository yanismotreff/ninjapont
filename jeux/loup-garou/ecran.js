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
    cupidon: { nom: 'Cupidon', but: 'La première nuit, tu formes un couple. Si l\'un meurt, l\'autre aussi.',
      image: '<path d="M60 104C20 76 8 56 8 36A25 25 0 0 1 60 26 25 25 0 0 1 112 36C112 56 100 76 60 104z" fill="#e0459b"/><path d="M24 34q4-12 16-13" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/><path d="M12 92 104 22" stroke="#1a0d26" stroke-width="6"/><path d="M116 12 95 16l12 16z" fill="#e9b13b"/><path d="M4 84l14 2 2 14-10 6-10-12z" fill="#e9b13b"/>' },
    petitefille: { nom: 'Petite fille', but: 'La nuit, tu peux espionner les loups. Gare à toi s\'ils te voient !',
      image: '<path d="M22 60a38 42 0 0 1 76 0v34H22z" fill="#8a3b12"/><circle cx="60" cy="60" r="29" fill="#ffd9b8"/><path d="M31 56q8-26 29-26t29 26q-16-4-22-14-14 14-36 14z" fill="#b5521d"/><path d="M36 62q9-9 18 0-9 8-18 0z" fill="#fff"/><circle cx="46" cy="62" r="4" fill="#1a0d26"/><path d="M66 63q8 5 17 0" stroke="#1a0d26" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 77q7 5 14 0" stroke="#c4122e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 88l-14-9v20zM20 88l14-9v20zM100 88l-14-9v20zM100 88l14-9v20z" fill="#d3203c"/>' },
    villageois: { nom: 'Villageois', but: 'Observe, débats et démasque les loups.',
      image: '<path d="M60 14 108 56H12z" fill="#d3203c"/><path d="M22 54h76v52H22z" fill="#e9c48e"/><path d="M50 74h20v32H50z" fill="#8a5a2c"/><path d="M30 64h14v14H30zM76 64h14v14H76z" fill="#ffd34d" stroke="#8a5a2c" stroke-width="3"/><path d="M80 18h10v20l-10-9z" fill="#8c1229"/>' },
  };
  const TITRES = { village: 'Le village gagne !', loups: 'Les loups gagnent !', amoureux: 'Les amoureux gagnent !', personne: 'Tout le monde est mort !' };
  const image = role => `<svg viewBox="0 0 120 116" aria-hidden="true">${ROLES[role].image}</svg>`;
  // Façon de nommer un rôle dans une phrase
  const ARTICLES = { loup: 'loup-garou', voyante: 'la voyante', sorciere: 'la sorcière', chasseur: 'le chasseur', cupidon: 'Cupidon', petitefille: 'la petite fille', villageois: 'simple villageois' };
  let partie = memoire.lire('partie-loup-garou');
  // Une partie commencée avant l'arrivée de Cupidon reste jouable
  if (partie) partie = { cupidon: 0, petitefille: 0, amoureux: null, ...partie };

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
    raconter();
  }

  // Le narrateur ne dit que ce que tout le monde a le droit de savoir
  function raconter() {
    dessinerVoix();
    const texte = {
      reglage: () => '',
      nuit: () => (partie.rang ? '' : 'La nuit tombe sur le village. ') + `Passez le téléphone à ${nom(Regles.actif(partie))}.`,
      annonce: () => {
        const { cause, morts, chagrin = [] } = partie.annonce;
        if (!morts.length) return cause === 'vote' ? 'Égalité. Personne ne quitte le village.' : 'Le jour se lève. Quelle chance, personne n\'est mort cette nuit !';
        const debut = { nuit: 'Le jour se lève. Cette nuit, le village a perdu ', vote: 'Le village a tranché. Adieu ', chasseur: 'La flèche est partie. Adieu ' }[cause];
        return debut + noms(morts.filter(i => !chagrin.includes(i))) + '. '
          + chagrin.map(i => `${nom(i)} meurt de chagrin. `).join('')
          + morts.map(i => `${nom(i)} était ${ARTICLES[partie.roles[i]]}. `).join('');
      },
      chasseur: () => `${nom(Regles.chasseurDe(partie))} a encore une flèche. Sur qui va-t-elle partir ?`,
      vote: () => 'Village, réveille-toi. Débattez, puis votez !',
      fin: () => TITRES[partie.camp],
    }[partie.phase]();
    if (texte) voix.dire(texte);
  }
  const ICONE_VOIX = oui => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>${oui ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  function dessinerVoix() {
    const b = $('lg-voix');
    b.hidden = !voix.disponible();
    b.innerHTML = ICONE_VOIX(voix.active());
    b.setAttribute('aria-pressed', String(voix.active()));
  }
  function basculerVoix() {
    voix.basculer();
    if (partie.phase === 'reglage') { afficher(); if (voix.active()) voix.dire('Bonsoir, village. Je serai votre narrateur.'); }
    else dessinerVoix();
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
      ...['loup', 'voyante', 'sorciere', 'chasseur', 'cupidon', 'petitefille'].map(ligne),
      ligneVoix(),
      element('p', 'aide', `${v ? `Et ${v} villageois` : 'Aucun simple villageois'}, pour ${partie.joueurs.length} joueurs.`),
    ], [action('clair', 'Distribuer les rôles', avancer(Regles.distribuer))]);
  }

  function ligneVoix() {
    const l = element('div', 'reglage'), icone = element('span', 'lg-icone'), p = element('p');
    icone.innerHTML = ICONE_VOIX(voix.disponible() && voix.active());
    p.append(element('strong', '', 'Narrateur'), voix.disponible() ? 'Raconte la partie à voix haute' : 'Aucune voix française sur cet appareil');
    l.append(icone, p);
    if (voix.disponible()) {
      const b = bouton('petit', voix.active() ? 'Activé' : 'Coupé', 'Narrateur', basculerVoix);
      b.setAttribute('aria-pressed', String(voix.active()));
      l.append(b);
    }
    return l;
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

  // Rappel affiché en secret à un amoureux
  function motDoux(i) {
    const autre = Regles.aime(partie, i);
    return autre === null ? [] : [element('p', 'lg-info lg-amour', `Tu es en couple avec ${nom(autre)}. Si l'un meurt, l'autre aussi.`)];
  }

  function secret() {
    voix.taire();
    const moi = Regles.actif(partie), role = partie.roles[moi];
    if (Regles.doitLier(partie)) return tourCupidon();
    if (role === 'petitefille') return tourPetiteFille();
    if (role === 'loup') return tourLoup(moi);
    if (role === 'voyante') return tourVoyante();
    if (role === 'sorciere' && (partie.potionVie || partie.potionMort)) return tourSorciere();
    const [g, valider] = choix(Regles.cibles(partie), 'Choisis un suspect', 'Je soupçonne', 'clair', i => jouer(i));
    remplir([entete(role), ...motDoux(moi), element('p', 'aide', role === 'sorciere' ? 'Tes potions sont vides. Qui soupçonnes-tu ?' : 'Qui soupçonnes-tu ce soir ?'), g], [valider]);
  }

  function tourLoup(moi) {
    const meute = Regles.enVie(partie).filter(i => partie.roles[i] === 'loup' && i !== moi);
    const [g, valider] = choix(Regles.cibles(partie), 'Choisis une victime', 'Dévorer', 'rouge', i => jouer(i));
    const infos = motDoux(moi);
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
    remplir([entete('voyante'), ...motDoux(Regles.actif(partie)), g], [valider]);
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
    remplir([entete('sorciere'), ...motDoux(Regles.actif(partie)), liste], [action('clair', 'Ne rien faire cette nuit', () => jouer(null))]);
  }

  function tourCupidon() {
    let couple = [];
    const valider = action('violet', 'Choisis deux personnes', () => jouer(couple));
    valider.disabled = true;
    const vivants = Regles.cibles(partie);
    const g = grilleNinjas(partie.joueurs, vivants, (i, b, tout) => {
      couple = couple.includes(i) ? couple.filter(x => x !== i) : [...couple, i].slice(-2);
      [...tout.children].forEach((x, k) => x.setAttribute('aria-pressed', String(couple.includes(vivants[k]))));
      valider.disabled = couple.length !== 2;
      valider.textContent = couple.length === 2 ? `Unir ${noms(couple)}` : 'Choisis deux personnes';
    });
    remplir([entete('cupidon'), element('p', 'aide', 'Tu peux te choisir. Un loup et un villageois amoureux gagnent s\'ils restent les deux derniers.'), g], [valider]);
  }

  function tourPetiteFille() {
    const moi = Regles.actif(partie);
    const montrerIndice = () => {
      const g = grilleNinjas(partie.joueurs, partie.nuit.espion, () => {});
      for (const b of g.children) b.tabIndex = -1;
      remplir([entete('petitefille'), element('h2', '', `Au moins un loup parmi ces ${partie.nuit.espion.length} ninjas`), g,
        element('p', 'aide', 'Les loups t\'ont peut-être vue. Tu le sauras au matin.')], [action('clair', 'C\'est retenu, cacher', () => jouer())]);
    };
    if (partie.nuit.espion) return montrerIndice();
    const [g, valider] = choix(Regles.cibles(partie), 'Choisis un suspect', 'Sagement, je soupçonne', 'clair', i => jouer(i));
    remplir([entete('petitefille'), ...motDoux(moi),
      action('rouge lg-espion', 'Espionner les loups', () => { Regles.espionner(partie); garder(); montrerIndice(); }),
      element('p', 'aide', 'Tu verras 3 noms, dont au moins un loup. Une fois sur quatre, ils te surprennent et te dévorent. Sinon, choisis juste un suspect :'), g], [valider]);
  }

  // ----- Le jour -----
  // Revoir son rôle en secret, et savoir si on est amoureux
  function revoir() {
    const retour = action('discret', 'Retour au vote', afficher);
    remplir([element('h2', '', 'Qui veut revoir son rôle ?'), grilleNinjas(partie.joueurs, Regles.enVie(partie), i => {
      remplir([portrait(partie.joueurs[i]), element('h2', '', `Passe le téléphone à ${nom(i)}`), element('p', 'aide', 'Personne d\'autre ne doit voir l\'écran.')],
        [action('clair', `Je suis ${nom(i)}, voir mon rôle`, () => remplir([entete(partie.roles[i]), ...motDoux(i), ...(Regles.aime(partie, i) === null ? [element('p', 'aide', 'Tu n\'es en couple avec personne.')] : [])], [action('clair', 'Cacher', revoir)]))]);
    })], [retour]);
  }

  function annonce() {
    const { cause, morts, rumeur = [], chagrin = [], sauve } = partie.annonce;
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
      contenu.push(liste, ...chagrin.map(i => element('p', 'lg-info lg-amour', `${nom(i)} meurt de chagrin d'amour`)), element('p', 'aide', `${noms(morts)} ${morts.length > 1 ? 'quittent la partie et boivent' : 'quitte la partie et boit'} 2 gorgées.`));
    }
    if (rumeur.length) contenu.push(element('p', 'lg-info', `Au village, on soupçonne surtout ${noms(rumeur)}`));
    if (partie.numero === 1 && cause === 'nuit' && partie.amoureux) contenu.push(element('p', 'lg-info lg-amour', 'Cupidon a tiré ses flèches ! Avant de voter, vérifiez chacun en secret si vous êtes en couple.'));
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
      action('discret', 'Revoir mon rôle en secret', revoir),
    ], [valider, action('discret', 'Égalité, personne ne part', () => finir(null))]);
  }

  function fin() {
    const liste = element('ul', 'revelation');
    partie.joueurs.forEach((j, i) => {
      const li = element('li'), p = element('p'), im = element('span', 'lg-icone');
      im.innerHTML = image(partie.roles[i]);
      p.append(element('strong', '', `${j.nom} : ${ROLES[partie.roles[i]].nom}${Regles.aime(partie, i) === null ? '' : ', en couple'}`),
        `${partie.gagnants.includes(i) ? 'Gagne' : 'Boit 3 gorgées'}, ${j.victoires} victoire${j.victoires > 1 ? 's' : ''} en tout`);
      li.append(portrait(j), p, im);
      liste.append(li);
    });
    remplir([element('p', 'choc', TITRES[partie.camp]), liste], [
      action('clair', 'Rejouer avec les mêmes rôles', avancer(Regles.distribuer)),
      action('discret', 'Terminer la partie', terminer),
    ]);
  }

  function terminer() {
    voix.taire();
    partie = null;
    memoire.effacer('partie-loup-garou');
    afficherMenu();
  }
  $('lg-terminer').onclick = async () => { if (await demander('Terminer la partie ?')) terminer(); };
  $('lg-voix').onclick = basculerVoix;
  $('ecran-loup-garou').querySelector('[data-menu]').addEventListener('click', voix.taire);
  voix.quandPrete(() => { dessinerVoix(); if (partie && partie.phase === 'reglage' && !$('ecran-loup-garou').hidden) afficher(); });
  $('lg-voir-regles').onclick = () => $('lg-regles').showModal();

  return { partieEnCours: () => partie, lancer, reprendre: afficher };
})();
