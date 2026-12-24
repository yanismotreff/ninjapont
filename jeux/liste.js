// LA LISTE DES JEUX DU MENU
//
// Pour ajouter un jeu :
//   1. crée son dossier, par exemple jeux/imposteur/
//   2. ajoute son écran (<main id="ecran-..." class="ecran" hidden>) et ses scripts dans index.html
//   3. copie un bloc { ... } ci-dessous et change les textes
//
// « minimum » est le nombre de ninjas qu'il faut pour jouer.
//
// Chaque jeu doit fournir 3 actions :
//   lancer()         commence une nouvelle partie avec les ninjas
//   reprendre()      rouvre la partie en cours
//   partieEnCours()  donne la partie en cours (avec sa liste « joueurs »), ou null
const JEUX = [
  {
    nom: 'Rouge, noir ou purple',
    description: 'Devine la prochaine carte, ou bois tout le tas.',
    minimum: 2,
    icone: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g stroke="#fffaf2" stroke-width="4">
        <rect x="30" y="20" width="40" height="58" rx="7" fill="#d3203c" transform="rotate(-20 50 95)"/>
        <rect x="30" y="20" width="40" height="58" rx="7" fill="#08050c"/>
        <rect x="30" y="20" width="40" height="58" rx="7" fill="#8437ec" transform="rotate(20 50 95)"/>
      </g></svg>`,
    ...Purple,
  },
  {
    nom: 'Code rouge',
    description: 'Bois en silence, bluffe et ne te fais pas griller.',
    minimum: 3,
    icone: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="22" y="10" width="56" height="80" rx="9" fill="#d3203c" stroke="#fffaf2" stroke-width="4"/>
      <path d="M52 24c3 13 17 18 17 34a19 19 0 0 1-38 0c0-9 5-14 9-19 1 5 3 7 6 8 3-7 2-15 6-23z" fill="#ffd34d"/>
      <path d="M50 53c2 6 8 8 8 14a8 8 0 0 1-16 0c0-6 6-8 8-14z" fill="#fffaf2"/></svg>`,
    ...CodeRouge,
  },
];
