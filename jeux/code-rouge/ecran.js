// L'ÉCRAN DE CODE ROUGE
const CodeRouge = (() => {
  const Regles = ReglesCodeRouge;
  let partie = memoire.lire('partie-code-rouge');
  let minuterie;

  const garder = () => memoire.ecrire('partie-code-rouge', partie);
  function lancer() { partie = Regles.nouvellePartie(ninjas, CARTES_CODE_ROUGE); garder(); afficher(); }

  // Petits outils pour fabriquer l'écran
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
    const e = element('div', 'cr-portrait');
    e.innerHTML = dessiner(joueur);
    return e;
  }
  function carte(numero) {
    const e = element('div', 'cr-carte');
    e.append(element('span', '', 'J\'ai déjà…'), element('strong', '', CARTES_CODE_ROUGE[numero]));
    return e;
  }
  function remplir(contenu, boutons) {
    $('cr-contenu').replaceChildren(...contenu);
    $('cr-boutons').replaceChildren(...boutons);
    window.scrollTo(0, 0);
  }
  const avancer = etape => () => { etape(partie); garder(); afficher(); };

  function afficher() {
    clearTimeout(minuterie);
    ({ distribution, intervention, enquete, verdict, revelation })[partie.phase]();
    montrer('code-rouge');
  }

  // 1. Chacun regarde sa carte en secret
  function distribution() {
    const j = partie.joueurs[Regles.actif(partie)];
    const capitaine = partie.rang === 0;
    remplir([
      portrait(j),
      element('h2', '', `Passe le téléphone à ${j.nom}`),
      element('p', 'aide', (capitaine ? `${j.nom} est capitaine pour cette manche. ` : '') + 'Personne d\'autre ne doit voir l\'écran.'),
    ], [action('rouge', `Je suis ${j.nom}, voir ma carte`, () => remplir(
      [carte(partie.cartes[Regles.actif(partie)]), element('p', 'aide', 'Retiens-la bien et ne dis rien.')],
      [action('clair', 'C\'est retenu, cacher ma carte', avancer(Regles.carteVue))],
    ))]);
  }

  // 2. Le signal du capitaine
  function intervention() {
    const j = partie.joueurs[partie.capitaine];
    remplir([
      portrait(j),
      element('h2', '', `${j.nom}, à toi de donner le signal`),
      element('p', 'aide', 'Pose le téléphone au milieu. Au signal, si tu as déjà fait l\'action de ta carte, tu bois ton shooter. Sinon, tu ne bouges pas.'),
    ], [action('rouge', 'Donner le signal', () => compter(3))]);
  }
  function compter(n) {
    if (n) {
      remplir([element('p', 'cr-compte', String(n))], []);
      minuterie = setTimeout(() => compter(n - 1), 1000);
      return;
    }
    remplir([
      element('p', 'cr-choc', 'Code rouge !'),
      element('p', 'aide', 'Buvez maintenant si c\'est votre cas. Pas un mot, pas un indice.'),
    ], [action('clair', 'Commencer l\'enquête', avancer(Regles.enqueter))]);
  }

  // 3. Les autres devinent la carte du joueur
  function enquete() {
    const j = partie.joueurs[Regles.actif(partie)];
    let choisie = null;
    const accuser = action('rouge', 'Choisissez une carte', () => {
      Regles.accuser(partie, choisie); garder(); afficher();
    });
    accuser.disabled = true;
    const liste = element('div', 'cr-table');
    for (const numero of partie.table) {
      const qui = Regles.proprietaire(partie, numero);
      const b = element('button', '', CARTES_CODE_ROUGE[numero]);
      b.setAttribute('aria-pressed', 'false');
      if (qui >= 0) {
        b.disabled = true;
        b.append(element('em', '', `Carte de ${partie.joueurs[qui].nom}`));
      }
      b.onclick = () => {
        choisie = numero;
        for (const x of liste.children) x.setAttribute('aria-pressed', String(x === b));
        accuser.disabled = false;
        accuser.textContent = 'C\'est sa carte !';
      };
      liste.append(b);
    }
    const tete = element('div', 'cr-tete'), texte = element('div');
    texte.append(element('h2', '', `Quelle est la carte de ${j.nom}\u00a0?`), element('p', 'aide', 'Les autres décident ensemble. J\'ai déjà…'));
    tete.append(portrait(j), texte);
    remplir([tete, liste], [accuser]);
  }

  // 4. Le verdict
  function verdict() {
    const i = Regles.actif(partie), j = partie.joueurs[i], autres = partie.joueurs.length - 1;
    const dernier = partie.rang === partie.joueurs.length - 1;
    const grille = partie.resultats[i];
    remplir([
      portrait(j),
      element('p', 'cr-choc', grille ? 'Grillé !' : 'Raté !'),
      element('h2', '', grille ? `${j.nom} re-boit un shooter` : `Les ${autres} autres boivent une punition`),
      element('p', 'aide', grille ? 'Vous avez trouvé la bonne carte.' : `Ce n'était pas la carte de ${j.nom}. La vraie reste secrète jusqu'à la fin de la manche.`),
    ], [action('clair', dernier ? 'Révéler toutes les cartes' : 'Suspect suivant', avancer(Regles.suivant))]);
  }

  // Fin de la manche : on montre tout
  function revelation() {
    const liste = element('ul', 'cr-revelation');
    partie.joueurs.forEach((j, i) => {
      const li = element('li'), p = element('p');
      p.append(element('strong', '', `${j.nom} : ${partie.resultats[i] ? 'carte trouvée' : 'bluff réussi'}`),
        `J'ai déjà ${CARTES_CODE_ROUGE[partie.cartes[i]]}`);
      li.append(portrait(j), p);
      liste.append(li);
    });
    const max = Math.max(...partie.joueurs.map(j => j.bluffs));
    const rois = partie.joueurs.filter(j => j.bluffs === max).map(j => j.nom).join(', ');
    const contenu = [element('h2', '', `Fin de la manche ${partie.manche}`), liste];
    if (max) contenu.push(element('p', 'aide', `Meilleur bluff : ${rois}, ${max} fois sans se faire griller.`));
    remplir(contenu, [
      action('rouge', 'Nouvelle manche', avancer(Regles.nouvelleManche)),
      action('discret', 'Terminer la partie', terminer),
    ]);
  }

  function terminer() {
    clearTimeout(minuterie);
    partie = null;
    memoire.effacer('partie-code-rouge');
    afficherMenu();
  }
  $('cr-terminer').onclick = async () => { if (await demander('Terminer la partie ?')) terminer(); };
  $('cr-voir-regles').onclick = () => $('cr-regles').showModal();

  return { partieEnCours: () => partie, lancer, reprendre: afficher };
})();
