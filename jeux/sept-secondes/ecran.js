// L'ÉCRAN DE 7 SECONDES
const SeptSecondes = (() => {
  const Regles = ReglesSeptSecondes;
  let partie = memoire.lire('partie-sept-secondes');
  let horloge;

  function garder() {
    memoire.ecrire('partie-sept-secondes', partie);
    memoire.ecrire('questions-restantes', partie.pioche);
  }
  const remplir = (contenu, boutons) => remplirScene('q7', contenu, boutons);
  const avancer = etape => () => { etape(partie); garder(); afficher(); };
  function lancer() {
    partie = Regles.nouvellePartie(ninjas, QUESTIONS_SEPT_SECONDES.length, memoire.lire('questions-restantes'));
    garder(); afficher();
  }

  function afficher() {
    clearInterval(horloge);
    $('q7-terminer').hidden = false;
    ({ pret, question, resultat })[partie.phase]();
    montrer('sept-secondes');
  }

  function pret() {
    const j = partie.joueurs[partie.tour];
    remplir([
      portrait(j),
      element('h2', '', `Au tour de ${j.nom}`),
      element('p', 'aide', `Prends le téléphone. Le chrono de ${Regles.TEMPS} secondes part dès que la question s'affiche.`),
    ], [action('clair', 'Je suis prêt, question !', avancer(Regles.poser))]);
  }

  function reponses(faire) {
    const textes = QUESTIONS_SEPT_SECONDES[partie.question], liste = element('div', 'q7-reponses');
    for (const n of partie.ordre) {
      const b = element('button', '', textes[n]);
      if (faire) b.onclick = () => faire(n);
      else {
        b.disabled = true;
        if (n === 1) { b.className = 'bonne'; b.append(element('em', '', 'Bonne réponse')); }
        else if (n === partie.choix) { b.className = 'fausse'; b.append(element('em', '', 'Ta réponse')); }
      }
      liste.append(b);
    }
    return liste;
  }

  function question() {
    const debut = Date.now(), chrono = element('div', 'q7-chrono');
    chrono.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="reste" cx="60" cy="60" r="52" pathLength="100"/></svg>';
    const chiffre = element('strong', '', String(Regles.TEMPS));
    chrono.append(chiffre);
    const finir = choix => { clearInterval(horloge); Regles.repondre(partie, choix); garder(); afficher(); };
    remplir([
      chrono,
      element('h2', 'q7-question', QUESTIONS_SEPT_SECONDES[partie.question][0]),
      // Un double appui sur « Je suis prêt » ne doit pas compter comme une réponse
      reponses(n => { if (Date.now() - debut > 300) finir(n); }),
    ], []);
    const reste = chrono.querySelector('.reste');
    horloge = setInterval(() => {
      const secondes = Regles.TEMPS - (Date.now() - debut) / 1000;
      if (secondes <= 0) return finir(null);
      chiffre.textContent = Math.ceil(secondes);
      reste.style.strokeDashoffset = 100 - secondes / Regles.TEMPS * 100;
      chrono.classList.toggle('presse', secondes <= 3);
    }, 50);
  }

  function resultat() {
    const j = partie.joueurs[partie.tour];
    const suivant = partie.joueurs[(partie.tour + 1) % partie.joueurs.length];
    remplir([
      element('p', 'choc', partie.juste ? 'Bien joué !' : partie.choix === null ? 'Trop tard !' : 'Faux !'),
      element('h2', '', partie.juste ? `${j.nom} ne boit pas` : `${j.nom} boit ${gorgees(Regles.GORGEES)}`),
      element('p', 'aide', QUESTIONS_SEPT_SECONDES[partie.question][0]),
      reponses(null),
    ], [action('clair', `Au tour de ${suivant.nom}`, avancer(Regles.suivant))]);
  }

  function classement() {
    clearInterval(horloge);
    const liste = element('ul', 'revelation');
    for (const j of Regles.classement(partie)) {
      const li = element('li'), p = element('p');
      p.append(element('strong', '', j.nom), `${j.bonnes} sur ${j.posees}, ${gorgees(j.gorgees)}`);
      li.append(portrait(j), p);
      liste.append(li);
    }
    const vide = !liste.children.length;
    partie = null;
    memoire.effacer('partie-sept-secondes');
    if (vide) return afficherMenu();
    remplir([element('p', 'choc', 'Le classement'), liste], [
      action('clair', 'Rejouer', () => choisirJeu(JEUX.find(x => x.lancer === lancer))),
      action('discret', '← Retour au menu', afficherMenu),
    ]);
    $('q7-terminer').hidden = true;
  }

  $('q7-terminer').onclick = async () => {
    // Le chrono s'arrête pendant qu'on demande
    clearInterval(horloge);
    Regles.interrompre(partie); garder();
    if (await demander('Terminer la partie ?')) classement(); else afficher();
  };
  $('q7-voir-regles').onclick = () => {
    if (partie && partie.phase === 'question') { Regles.interrompre(partie); garder(); afficher(); }
    $('q7-regles').showModal();
  };
  // Retour au menu en pleine question : on arrête le chrono
  $('ecran-sept-secondes').querySelector('[data-menu]').addEventListener('click', () => {
    clearInterval(horloge);
    if (partie) { Regles.interrompre(partie); garder(); }
  });

  function reprendre() { Regles.interrompre(partie); garder(); afficher(); }
  return { partieEnCours: () => partie, lancer, reprendre };
})();
