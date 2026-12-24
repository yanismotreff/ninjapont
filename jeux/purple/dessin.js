// LE DESSIN DES CARTES À JOUER (une carte = une image de 200 × 280)
const DessinCartes = (() => {
  const ROUGE = '#c4122e', NOIR = '#1a0d26', PAPIER = '#fff6e8', OR = '#e9b13b';
  // Les 4 signes, dessinés dans un carré de 100 × 100
  const FORMES = {
    coeur: '<path d="M50 92C20 67 6 50 6 30A23 23 0 0 1 50 21 23 23 0 0 1 94 30C94 50 80 67 50 92z"/>',
    carreau: '<path d="M50 3Q63 30 86 50 63 70 50 97 37 70 14 50 37 30 50 3z"/>',
    pique: '<path d="M50 5C58 26 93 42 93 64A20 20 0 0 1 56 75Q57 87 69 95H31Q43 87 44 75A20 20 0 0 1 7 64C7 42 42 26 50 5z"/>',
    trefle: '<circle cx="50" cy="26" r="20"/><circle cx="26" cy="57" r="20"/><circle cx="74" cy="57" r="20"/><circle cx="50" cy="48" r="12"/><path d="M46 50h8q0 34 14 45H32q14-11 14-45z"/>',
  };
  const couleurDe = c => ReglesPurple.estRouge(c) ? ROUGE : NOIR;
  const signe = (nom, x, y, t, envers) =>
    `<g transform="translate(${x} ${y})${envers ? ' rotate(180)' : ''} scale(${t / 100}) translate(-50 -50)">${FORMES[nom]}</g>`;

  // Place des signes sur les cartes de 2 à 10
  const G = 72, M = 100, D = 128;
  const cotes = (...ys) => ys.flatMap(y => [[G, y], [D, y]]);
  const PLACES = {
    2: [[M, 62], [M, 218]],
    3: [[M, 62], [M, 140], [M, 218]],
    4: cotes(62, 218),
    5: [...cotes(62, 218), [M, 140]],
    6: cotes(62, 140, 218),
    7: [...cotes(62, 140, 218), [M, 101]],
    8: [...cotes(62, 140, 218), [M, 101], [M, 179]],
    9: [...cotes(56, 112, 168, 224), [M, 140]],
    10: [...cotes(56, 112, 168, 224), [M, 84], [M, 196]],
  };

  function coin(c) {
    const v = ReglesPurple.nom(c);
    return `<text x="25" y="42" text-anchor="middle" font-family="Dela, sans-serif" font-size="${v.length > 1 ? 27 : 35}"${v.length > 1 ? ' textLength="36" lengthAdjust="spacingAndGlyphs"' : ''}>${v}</text>${signe(c.couleur, 25, 62, 25)}`;
  }

  // Valet, dame et roi : un ninja en miroir, comme sur les vraies cartes
  const FIGURES = {
    11: { yeux: 'normal', accessoire: 'bandeau' },
    12: { yeux: 'clin', accessoire: 'oreilles' },
    13: { yeux: 'fache', accessoire: 'couronne' },
  };
  const OBJETS = {
    11: `<path d="M140 134 122 60" stroke="#8d99a8" stroke-width="6"/><path d="M121 58l3 12" stroke="#dfe6ee" stroke-width="6"/><path d="M131 113l16-4" stroke="${OR}" stroke-width="6"/>`,
    12: `<path d="M136 128 118 100a34 34 0 0 1 36-5z" fill="${OR}"/><path d="M136 128 125 97M136 128 136 93M136 128 146 93" stroke="${PAPIER}" stroke-width="2"/>`,
    13: `<path d="M138 138V74" stroke="#7a4a1c" stroke-width="6"/><path d="M138 52l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="${OR}"/>`,
  };
  function figure(c) {
    const rouge = ReglesPurple.estRouge(c), robe = rouge ? '#d3203c' : '#5b21b0', ombre = rouge ? '#8c1229' : '#2f0f63';
    const tete = dessiner({ couleur: rouge ? 'rouge' : 'violet', ...FIGURES[c.valeur] })
      .replace('<svg', '<svg x="56" y="37" width="80" height="83"');
    const moitie = `<path d="M46 140q4-32 36-36h32q32 4 36 36z" fill="${robe}"/>
      <path d="M78 105 100 138 122 105z" fill="${PAPIER}"/><path d="M74 106 104 140M126 106 96 140" stroke="${ombre}" stroke-width="8"/>
      <g fill="${OR}"><circle cx="64" cy="126" r="4"/><circle cx="54" cy="135" r="3"/><circle cx="72" cy="136" r="3"/></g>
      ${OBJETS[c.valeur]}${tete}`;
    return `<rect x="44" y="30" width="112" height="220" rx="8" fill="${rouge ? '#ffdcd3' : '#e4d5f7'}"/>
      <svg x="46" y="32" width="108" height="108" viewBox="46 32 108 108">${moitie}</svg>
      <g transform="rotate(180 100 140)"><svg x="46" y="32" width="108" height="108" viewBox="46 32 108 108">${moitie}</svg></g>
      <path d="M46 140h108" stroke="${OR}" stroke-width="5"/>
      <rect x="44" y="30" width="112" height="220" rx="8" fill="none" stroke="${couleurDe(c)}" stroke-width="3"/>`;
  }

  // L'as : un grand signe au milieu d'un soleil
  function as(c) {
    const rayons = Array.from({ length: 24 }, (_, i) =>
      `<path d="M97 74h6l-1-${i % 2 ? 15 : 24}h-4z" transform="rotate(${i * 15} 100 140)"/>`).join('');
    return `<g fill="${OR}">${rayons}</g><circle cx="100" cy="140" r="60" fill="none" stroke="${OR}" stroke-width="3"/>${signe(c.couleur, 100, 140, 84)}`;
  }

  function face(c) {
    const milieu = c.valeur === 14 ? as(c) : FIGURES[c.valeur] ? figure(c)
      : PLACES[c.valeur].map(([x, y]) => signe(c.couleur, x, y, 38, y > 140)).join('');
    return `<svg viewBox="0 0 200 280" aria-hidden="true"><rect width="200" height="280" rx="18" fill="${PAPIER}"/>
      <rect x="5" y="5" width="190" height="270" rx="14" fill="none" stroke="${OR}" stroke-width="1.6" opacity=".75"/>
      <g fill="${couleurDe(c)}">${milieu}${coin(c)}<g transform="rotate(180 100 140)">${coin(c)}</g></g></svg>`;
  }

  // Le dos : vagues japonaises et lune
  const dos = (() => {
    let vagues = '';
    for (let l = 0; l < 17; l++) for (let k = -1; k < 6; k++) {
      const x = k * 36 + (l % 2) * 18 + 10, y = l * 16 + 24;
      vagues += `<circle cx="${x}" cy="${y}" r="18" fill="#6a22cc"/><circle cx="${x}" cy="${y}" r="12"/><circle cx="${x}" cy="${y}" r="6"/>`;
    }
    return `<svg viewBox="0 0 200 280" aria-hidden="true"><rect width="200" height="280" rx="18" fill="${PAPIER}"/>
      <svg x="12" y="12" width="176" height="256" viewBox="0 0 176 256"><rect width="176" height="256" fill="#6a22cc"/><g fill="none" stroke="#a06bf0" stroke-width="2">${vagues}</g></svg>
      <rect x="12" y="12" width="176" height="256" rx="8" fill="none" stroke="${OR}" stroke-width="4"/>
      <circle cx="100" cy="140" r="52" fill="#2f0f63" stroke="${OR}" stroke-width="4"/><circle cx="100" cy="140" r="41" fill="#ffe7cb"/>
      <path fill="#d3203c" d="M100 106l9 25 25 9-25 9-9 25-9-25-25-9 25-9z"/><circle cx="100" cy="140" r="5.5" fill="#ffe7cb"/></svg>`;
  })();

  // Un petit signe seul, pour les boutons
  const petit = nom => `<svg class="signe" viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">${FORMES[nom]}</svg>`;
  return { face, dos, petit };
})();
