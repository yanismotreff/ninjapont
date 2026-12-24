// L'ÉCRAN D'UNDERCOVER
const Undercover = (() => {
  const Regles = ReglesUndercover;
  const ROLES = { civil: 'Civil', undercover: 'Undercover', white: 'Mister White' };
  let partie = memoire.lire('partie-undercover');

  const garder = () => memoire.ecrire('partie-undercover', partie);
  const avancer = etape => () => { etape(partie); garder(); afficher(); };
  const mot = n => MOTS_UNDERCOVER[partie.paire][n];
  const remplir = (contenu, boutons) => remplirScene('uc', contenu, boutons);
  function lancer() { partie = Regles.nouvellePartie(ninjas, MOTS_UNDERCOVER.length); garder(); afficher(); }

  function afficher() {
    ({ reglage, distribution, indices, vote, devinette, verdict, fin })[partie.phase]();
    montrer('undercover');
  }

  // Avant la partie : combien d'infiltrés ?
  function reglage() {
    const ligne = (quoi, nom, detail) => {
      const l = element('div', 'reglage'), p = element('p');
      p.append(element('strong', '', nom), detail);
      const cote = (signe, ecart, titre) => {
        const b = bouton('rond', signe, `${titre} ${nom}`, avancer(x => Regles.regler(x, quoi, ecart)));
        b.disabled = !Regles.peutRegler(partie, quoi, ecart);
        return b;
      };
      l.append(p, cote('−', -1, 'Moins de'), element('output', '', String(partie[quoi])), cote('+', 1, 'Plus de'));
      return l;
    };
    const civils = partie.joueurs.length - partie.undercovers - partie.whites;
    remplir([
      element('p', 'choc', 'Qui ment ?'),
      element('p', 'aide', 'Les civils ont tous le même mot. Les infiltrés essaient de passer inaperçus.'),
      ligne('undercovers', 'Undercover', 'Reçoit un mot proche, sans le savoir'),
      ligne('whites', 'Mister White', 'N\'a aucun mot et doit improviser'),
      element('p', 'aide', `Il reste ${civils} civils sur ${partie.joueurs.length} joueurs.`),
    ], [action('clair', 'Distribuer les mots', avancer(Regles.distribuer))]);
  }

  // L'écran secret, qui s'ouvre seulement quand le bon joueur a le téléphone
  function secret(i, texteBouton, apres, precision) {
    const j = partie.joueurs[i];
    remplir([
      portrait(j),
      element('h2', '', `Passe le téléphone à ${j.nom}`),
      element('p', 'aide', precision),
    ], [action('clair', `Je suis ${j.nom}, voir mon mot`, () => {
      const n = Regles.motDe(partie, i), f = element('div', 'fiche');
      if (n === null) f.append(element('span', '', 'Pas de mot pour toi'), element('strong', 'mot', 'Tu es Mister White'));
      else f.append(element('span', '', 'Ton mot'), element('strong', 'mot', mot(n)));
      remplir([f, element('p', 'aide', n === null ? 'Écoute les autres et invente un indice crédible.' : 'Retiens-le. Tu es peut-être l\'infiltré...')],
        [action('clair', texteBouton, apres)]);
    })]);
  }
  function distribution() {
    secret(partie.rang, 'C\'est retenu, cacher', avancer(Regles.carteVue), 'Personne d\'autre ne doit voir l\'écran.');
  }

  function grille(indices, faire, numeros) {
    const g = element('div', 'suspects');
    indices.forEach((i, k) => {
      const b = element('button');
      b.append(portrait(partie.joueurs[i]), element('span', '', partie.joueurs[i].nom));
      if (numeros) b.append(element('span', 'ordre', String(k + 1)));
      b.onclick = () => faire(i, b, g);
      g.append(b);
    });
    return g;
  }

  // Chacun donne un indice, dans l'ordre
  function indices() {
    remplir([
      element('h2', '', `Tour ${partie.tour} : un indice chacun`),
      element('p', 'aide', 'Dans cet ordre, dites un seul mot en rapport avec le vôtre. Ni trop clair, ni trop vague.'),
      grille(partie.ordre, i => secret(i, 'Cacher', afficher, 'Pour revoir ton mot en secret.'), true),
      element('p', 'aide', 'Mot oublié ? Touche ton ninja.'),
    ], [action('clair', 'Passer au vote', avancer(Regles.voter))]);
  }

  function vote() {
    let choisi = null;
    const valider = action('rouge', 'Choisissez un suspect', () => { Regles.eliminer(partie, choisi); garder(); afficher(); });
    valider.disabled = true;
    const g = grille(partie.ordre, (i, b, tout) => {
      choisi = i;
      for (const x of tout.children) x.setAttribute('aria-pressed', String(x === b));
      valider.disabled = false;
      valider.textContent = `Éliminer ${partie.joueurs[i].nom}`;
    });
    remplir([
      element('h2', '', 'Qui est l\'infiltré ?'),
      element('p', 'aide', 'À trois, montrez tous quelqu\'un du doigt. En cas d\'égalité, votez à nouveau.'), g,
    ], [valider, action('discret', 'Revenir aux indices', avancer(Regles.retourIndices))]);
  }

  // Mister White démasqué a une dernière chance
  function devinette() {
    const j = partie.joueurs[partie.elimine];
    const champ = element('input');
    champ.id = 'uc-essai'; champ.placeholder = 'Le mot des civils'; champ.autocomplete = 'off'; champ.maxLength = 30;
    champ.setAttribute('aria-label', 'Le mot des civils');
    const tenter = () => {
      if (!champ.value.trim()) return champ.focus();
      Regles.deviner(partie, champ.value, mot(partie.motCivil)); garder(); afficher();
    };
    champ.onkeydown = e => { if (e.key === 'Enter') tenter(); };
    remplir([
      portrait(j), element('p', 'choc', 'Mister White !'),
      element('h2', '', `${j.nom}, dernière chance`),
      element('p', 'aide', 'Écris le mot des civils. Si tu le trouves, tu gagnes.'), champ,
    ], [action('clair', 'Tenter ma chance', tenter)]);
  }

  function verdict() {
    const i = partie.elimine, role = partie.roles[i];
    remplir([
      portrait(partie.joueurs[i]),
      element('p', 'choc', role === 'civil' ? 'Innocent !' : role === 'white' ? 'Mauvais mot !' : 'Démasqué !'),
      element('h2', '', `${partie.joueurs[i].nom} était ${ROLES[role]}`),
      element('p', 'aide', `${partie.joueurs[i].nom} boit 2 gorgées et ne vote plus.`),
    ], [action('clair', 'Continuer', avancer(Regles.suite))]);
  }

  function fin() {
    const titres = { civils: 'Les civils gagnent !', infiltres: 'Les infiltrés gagnent !', white: 'Mister White gagne !' };
    const mots = element('div', 'mots');
    for (const [nom, n] of [['Mot des civils', partie.motCivil], ['Mot undercover', 1 - partie.motCivil]]) {
      const p = element('p', '', nom); p.append(element('strong', '', mot(n))); mots.append(p);
    }
    const liste = element('ul', 'revelation');
    partie.joueurs.forEach((j, i) => {
      const li = element('li'), p = element('p');
      p.append(element('strong', '', `${j.nom} : ${ROLES[partie.roles[i]]}`),
        `${partie.gagnants.includes(i) ? 'Gagne' : 'Boit 3 gorgées'}, ${j.victoires} victoire${j.victoires > 1 ? 's' : ''} en tout`);
      li.append(portrait(j), p);
      liste.append(li);
    });
    remplir([element('p', 'choc', titres[partie.camp]), mots, liste], [
      action('clair', 'Nouvelle manche', avancer(Regles.distribuer)),
      action('discret', 'Terminer la partie', terminer),
    ]);
  }

  function terminer() {
    partie = null;
    memoire.effacer('partie-undercover');
    afficherMenu();
  }
  $('uc-terminer').onclick = async () => { if (await demander('Terminer la partie ?')) terminer(); };
  $('uc-voir-regles').onclick = () => $('uc-regles').showModal();

  return { partieEnCours: () => partie, lancer, reprendre: afficher };
})();
