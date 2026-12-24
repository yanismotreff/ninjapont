// LA LISTE DES JEUX DU MENU
//
// Pour ajouter un jeu :
//   1. crée son dossier, par exemple jeux/imposteur/
//   2. ajoute son écran (<main id="ecran-..." class="ecran" hidden>) et ses scripts dans index.html
//   3. copie un bloc { ... } ci-dessous et change les textes
//
// Chaque jeu doit fournir 3 actions :
//   lancer()         commence une nouvelle partie avec les ninjas
//   reprendre()      rouvre la partie en cours
//   partieEnCours()  donne la partie en cours (avec sa liste « joueurs »), ou null
const JEUX = [
  {
    nom: 'Rouge, noir ou purple',
    description: 'Devine la prochaine carte, ou bois tout le tas.',
    icone: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g stroke="#fffaf2" stroke-width="4">
        <rect x="30" y="20" width="40" height="58" rx="7" fill="#d3203c" transform="rotate(-20 50 95)"/>
        <rect x="30" y="20" width="40" height="58" rx="7" fill="#08050c"/>
        <rect x="30" y="20" width="40" height="58" rx="7" fill="#8437ec" transform="rotate(20 50 95)"/>
      </g></svg>`,
    ...Purple,
  },
];
