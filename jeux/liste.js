// LA LISTE DES JEUX DU MENU
//
// Pour ajouter un jeu :
//   1. crée son dossier, par exemple jeux/imposteur/
//   2. ajoute son écran (<main id="ecran-..." class="ecran" hidden>) et ses scripts dans index.html
//   3. copie un bloc { ... } ci-dessous et change les textes, la teinte et l'image
//
// « minimum » est le nombre de ninjas qu'il faut pour jouer (0 si le jeu s'en passe).
//
// Chaque jeu doit fournir 3 actions :
//   lancer()         commence une nouvelle partie avec les ninjas
//   reprendre()      rouvre la partie en cours
//   partieEnCours()  donne la partie en cours (avec sa liste « joueurs »), ou null
const JEUX = [
  {
    nom: 'Rouge, noir ou purple',
    description: 'Devine la carte, ou bois tout le tas.',
    minimum: 2,
    teinte: '#5b21b0',
    image: `<svg viewBox="0 0 160 112" aria-hidden="true">
      <circle cx="80" cy="66" r="50" fill="#7a3bdc"/>
      <g stroke="#1a0d26" stroke-width="2.5">
        <rect x="54" y="20" width="52" height="76" rx="7" fill="#d3203c" transform="rotate(-24 80 130)"/>
        <rect x="54" y="20" width="52" height="76" rx="7" fill="#0b0611" stroke="#fff3e0" transform="rotate(24 80 130)"/>
        <rect x="54" y="16" width="52" height="76" rx="7" fill="#fff3e0"/></g>
      <path d="M80 30l7 17 17 7-17 7-7 17-7-17-17-7 17-7z" fill="#8437ec"/><circle cx="80" cy="54" r="4.5" fill="#fff3e0"/></svg>`,
    ...Purple,
  },
  {
    nom: 'Code rouge',
    description: 'Bois en silence et ne te fais pas griller.',
    minimum: 3,
    teinte: '#a5162f',
    image: `<svg viewBox="0 0 160 112" aria-hidden="true">
      <circle cx="80" cy="62" r="48" fill="#d3203c"/>
      <path d="M84 4c5 18 26 25 26 48a30 30 0 0 1-60 0c0-14 9-21 14-30 2 8 5 11 9 13 5-10 4-21 11-31z" fill="#ff9d3c"/>
      <path d="M81 32c3 10 13 14 13 26a14 14 0 0 1-28 0c0-10 11-14 15-26z" fill="#ffd34d"/>
      <path d="M52 56h56l-8 48a5 5 0 0 1-5 4H65a5 5 0 0 1-5-4z" fill="#fff3e0" opacity=".55"/>
      <path d="M55 72h50l-5 31a5 5 0 0 1-5 4H65a5 5 0 0 1-5-4z" fill="#7d1029"/><path d="M52 56h56" stroke="#fff3e0" stroke-width="4" stroke-linecap="round"/></svg>`,
    ...CodeRouge,
  },
  {
    nom: 'Undercover',
    description: 'Un mot chacun, un menteur parmi vous.',
    minimum: 3,
    teinte: '#0b6350',
    image: `<svg viewBox="0 0 160 112" aria-hidden="true">
      <path d="M80-10 138 112H22z" fill="#ffe7cb" opacity=".22"/>
      <g fill="#084a3c"><circle cx="30" cy="84" r="27"/><circle cx="130" cy="84" r="27"/></g>
      <g fill="#05231f"><rect x="11" y="74" width="38" height="17" rx="8"/><rect x="111" y="74" width="38" height="17" rx="8"/></g>
      <g fill="#b0d8cc"><circle cx="23" cy="82" r="4"/><circle cx="37" cy="82" r="4"/><circle cx="123" cy="82" r="4"/><circle cx="137" cy="82" r="4"/></g>
      <circle cx="80" cy="76" r="35" fill="#d3203c"/><rect x="54" y="66" width="52" height="24" rx="12" fill="#0b0611"/>
      <path d="M59 72l17 6q-2 9-9 8-7-2-8-14zM101 72l-17 6q2 9 9 8 7-2 8-14z" fill="#fff"/>
      <path d="M36 50q44-14 88 0l-3 6q-41-12-82 0z" fill="#1a0d26"/><path d="M54 47c2-20 6-29 15-29 5 0 7 4 11 4s6-4 11-4c9 0 13 9 15 29q-26-7-52 0z" fill="#1a0d26"/>
      <path d="M54 46q26-7 52 0v-7q-26-7-52 0z" fill="#ffd34d"/></svg>`,
    ...Undercover,
  },
  {
    nom: 'Choisi !',
    description: 'Tous un doigt sur l\'écran, un seul est pris.',
    minimum: 0,
    teinte: '#1d4aa8',
    image: `<svg viewBox="0 0 160 112" aria-hidden="true">
      <g fill="none" stroke="#fff3e0"><circle cx="80" cy="60" r="46" opacity=".3" stroke-width="3"/><circle cx="80" cy="60" r="36" opacity=".6" stroke-width="4"/></g>
      <circle cx="80" cy="60" r="25" fill="#ffd34d"/><path d="M80 43l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#1a0d26"/>
      <circle cx="22" cy="30" r="13" fill="#d3203c"/><circle cx="138" cy="26" r="13" fill="#148a5b"/>
      <circle cx="20" cy="90" r="13" fill="#e2711d"/><circle cx="140" cy="92" r="13" fill="#e0459b"/></svg>`,
    ...Choisi,
  },
  {
    nom: '7 secondes',
    description: 'Culture générale facile, mais réponds vite ou bois.',
    minimum: 2,
    teinte: '#a8470a',
    image: `<svg viewBox="0 0 160 112" aria-hidden="true">
      <circle cx="80" cy="64" r="47" fill="#d9660f"/>
      <rect x="70" y="6" width="20" height="10" rx="4" fill="#1a0d26"/><path d="M80 14v10M114 24l8 8" stroke="#1a0d26" stroke-width="8" stroke-linecap="round"/>
      <circle cx="80" cy="64" r="39" fill="#fff3e0" stroke="#1a0d26" stroke-width="6"/><path d="M80 64V31a33 33 0 0 1 31 44z" fill="#d3203c"/>
      <g stroke="#1a0d26" stroke-width="4" stroke-linecap="round"><path d="M80 33v5M80 90v5M49 64h5M106 64h5"/><path d="M80 64l19 7" stroke-width="5"/></g><circle cx="80" cy="64" r="6" fill="#1a0d26"/>
      <g font-family="Dela, sans-serif" font-size="30" fill="#ffd34d"><text x="8" y="52">?</text><text x="132" y="102">!</text></g></svg>`,
    ...SeptSecondes,
  },
  {
    nom: 'Loup-garou',
    description: 'La nuit, un loup rôde. Le téléphone mène le jeu.',
    minimum: 4,
    teinte: '#34406b',
    image: `<svg viewBox="0 0 160 112" aria-hidden="true">
      <circle cx="80" cy="54" r="48" fill="#ffe7cb"/><g fill="#f3c9a4"><circle cx="52" cy="34" r="7"/><circle cx="110" cy="40" r="5"/></g>
      <path d="M0 112V92l18-20 12 14 14-22 16 26h40l16-26 14 22 12-14 18 20v20z" fill="#1c2444"/>
      <path d="M44 22 62 40h36l18-18 3 42-14 26-25 22-25-22-14-26z" fill="#4a5470"/><path d="M49 34l10 9-8 11zM111 34l-10 9 8 11z" fill="#d3203c"/>
      <path d="M80 56l22 30-22 24-22-24z" fill="#dfe3ee"/><path d="M56 60l17 6q-3 8-10 7-6-2-7-13zM104 60l-17 6q3 8 10 7 6-2 7-13z" fill="#ffd34d"/><path d="M72 84h16l-8 9z" fill="#1a0d26"/></svg>`,
    ...LoupGarou,
  },
];
