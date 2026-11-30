import { DEMONS } from './demons.js';
// Pixel art du jeu, dessiné à la main sous forme de cartes de caractères.
// Chaque lettre est une couleur de la palette ; '.' est transparent.
// Les sprites sont convertis en petits canvas au chargement, puis agrandis sans lissage.

const BASE_PAL = {
  O: '#24161e', // contour
  s: '#fad6aa', S: '#deaa80', e: '#24161e', r: '#f08c82', // peau, yeux, joues
  t: '#ebe6d2', // corde, plume
  w: '#96643c', // bois
  y: '#f0c850', // or
};

// ---------- Héros : un corps commun, des têtes et des objets différents ----------

const BODY = [
  '......OOOO......',
  '....OOhhhhOO....',
  '...OhhhhhhhgO...',
  '..OhhhhhhhhhgO..',
  '..OhhHHHHHHhhO..',
  '.OhhHssssssHhhO.',
  '.OhHsseSSesSHhO.',
  '.OhHssessesSHhO.',
  '.OhHsrssssrsHhO.',
  '..OHHSsssSSHHO..',
  '..OcHHHHHHHHcO..',
  '.OsOccCbbCccOsO.',
  '.OsOccyccyccOsO.',
  '..OOcccccccCOO..',
  '...OppppppppO...',
  '...OppOOOOppO...',
  '...OBBO..OBBO...',
  '...OOO....OOO...',
];
const LEGS_B = ['...OppppppppO...', '...OBBOOOOBBO...', '...OOO....OOO...'];
// Deuxième image de marche : le haut du corps descend d'un pixel, les jambes se rapprochent.
const walk2 = rows => ['.'.repeat(16), ...rows.slice(0, rows.length - 4), ...LEGS_B];

const HEROES = {
  archer: {
    pal: { h: '#62a852', H: '#3e783c', g: '#96cd6e', c: '#a8704a', C: '#7a4e32', b: '#5a3a28', p: '#6e5a46', B: '#503428' },
    head: null,
    items: [{ x: 13, y: 6, rows: [
      '..O..', '.OwO.', '.OtwO', '.Ot.wO', '.Ot.wO', '.Ot.wO', '.Ot.wO', '.Ot.wO', '.OtwO', '.OwO.', '..O..',
    ] }],
  },
  mage: {
    pal: { a: '#4a78d0', A: '#2e4c96', i: '#aee6ff', I: '#f0fbff', h: '#e6eef8', H: '#b4c4dc', g: '#ffffff',
      c: '#5a8cdc', C: '#3a60aa', b: '#2e4c96', y: '#aee6ff', p: '#3a60aa', B: '#2a3a6a' },
    head: [
      '........O.......',
      '.......OaO......',
      '......OaaAO.....',
      '.....OaaiaAO....',
      '....OaaaaaaAO...',
      '..OOaaaaaaaaAOO.',
      '.OAAAAAAAAAAAAAO',
    ],
    cut: 5,
    items: [{ x: 13, y: 8, rows: [
      '.OOO.', 'OIiiO', 'OiIiO', '.OiO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '..O..',
    ] }],
  },
  knight: {
    pal: { h: '#b4bccb', H: '#7c8498', g: '#e6ebf3', c: '#b4bccb', C: '#7c8498', b: '#6a4630', p: '#5a6276', B: '#3c4252',
      R: '#e0505a', u: '#3c6cc8', n: '#f0f4fa' },
    head: [
      '.......OOO......',
      '......ORRRO.....',
      '.......ORO......',
    ],
    cut: 0,
    items: [
      { x: 0, y: 11, rows: ['.OOOOO.', 'OuuyuuO', 'OyyyyyO', 'OuuyuuO', '.OuyuO.', '..OOO..'] },
      { x: 12, y: 6, rows: ['..O..', '.OnO.', '.OnO.', '.OnO.', '.OnO.', '.OnO.', 'OyyyO', '.OwO.', '..O..'] },
    ],
  },
  bard: {
    pal: { h: '#a0603a', H: '#784228', g: '#c48050', c: '#c84650', C: '#963040', b: '#f0c850', y: '#fff0a0',
      p: '#f0e0b4', B: '#6a4630', m: '#c84650', M: '#963040', k: '#e8b878', K: '#b07c48', z: '#4a2a1a' },
    head: [
      '...........OO...',
      '..........OtO...',
      '....OOOOOOtO....',
      '...OmmmmmmtmO...',
      '..OmmmmmmmmmMO..',
      '.OMMMMMMMMMMMMO.',
    ],
    cut: 4,
    items: [{ x: 0, y: 8, rows: [
      '.......OO', '......OwO', '.....OwO.', '.OOOOwO..', 'OkkkkOO..', 'OkzzkKO..', 'OkkkkKO..', '.OKKKO...', '..OOO....',
    ] }],
  },
};

// Nouveaux héros : dessins provisoires (même corps, capuches et objets à eux) en attendant leurs planches.
Object.assign(HEROES, {
  thief: {
    pal: { h: '#3a3e4a', H: '#262a34', g: '#5a6070', c: '#4a5060', C: '#30343e', b: '#8a5a30', p: '#2a2e38', B: '#1a1c22', k: '#c8d0dc' },
    head: ['......OOOO......', '....OOhhhhOO....', '...OhhhhhhhhO...'], cut: 2,
    items: [{ x: 12, y: 10, rows: ['..O.', '.OkO', '.OkO', 'OyyyO', '.OwO.', '..O..'] }, { x: 1, y: 11, rows: ['.O.', 'OkO', 'OkO', 'OwO', '.O.'] }],
  },
  druid: {
    pal: { h: '#6a4a2a', H: '#4a321a', g: '#8a6a3a', c: '#4a8a3a', C: '#2e6a2a', b: '#a07a40', p: '#3a5a2a', B: '#2a1a10', l: '#7fe07a', L: '#3fa04a' },
    head: ['....O....O......', '...OlO..OlO.....', '...OLlOOlLO.....', '....OLllLO......'], cut: 1,
    items: [{ x: 12, y: 4, rows: ['.OlO.', 'OlLlO', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '..O..'] }],
  },
  engineer: {
    pal: { h: '#c88a3a', H: '#9a6228', g: '#e8b060', c: '#6a7a8a', C: '#4a5868', b: '#3a2a1a', p: '#5a4a3a', B: '#2a221a', k: '#b8c0c8', K: '#7a8490', i: '#9fe0ff' },
    head: ['....OOOOOOOO....', '...OkkkkkkkkO...', '...OKiOKKOiKO...'], cut: 1,
    items: [{ x: 11, y: 9, rows: ['OOOOO.', 'OkkkKO', '.OkO..', '.OwO..', '..O...'] }],
  },
  alchemist: {
    pal: { h: '#7a3a8a', H: '#5a2a6a', g: '#9a5aaa', c: '#8a4a9a', C: '#5a2a6a', b: '#d0f060', p: '#4a2a5a', B: '#2a1a2a', v: '#d0f060', V: '#8ac030', k: '#e8f0f8' },
    head: ['.......O........', '......OhO.......', '.....OhhhO......', '....OhhhhhO.....'], cut: 2,
    items: [{ x: 12, y: 9, rows: ['.OO.', '.OkO', 'OvvvO', 'OvVvO', '.OOO.'] }],
  },
  summoner: {
    pal: { h: '#2a1a40', H: '#1a1030', g: '#4a2a6a', c: '#3a2458', C: '#241640', b: '#d080ff', p: '#2a1a40', B: '#140c20', u: '#d080ff', U: '#f0d0ff' },
    head: ['.......OO.......', '......OhhO......', '.....OhhhhO.....', '....OhhhhhhO....'], cut: 2,
    items: [{ x: 12, y: 3, rows: ['.OOO.', 'OuUuO', 'OUuUO', '.OuO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '.OwO.', '..O..'] }],
  },
});

// ---------- Élémentaires ----------

const WISP = [
  [
    '......O.........',
    '.....OfO...O....',
    '....OflfO.OfO...',
    '....OflfOOflO...',
    '...OfllffflfO...',
    '..OfllLllllffO..',
    '..OflLLLLLlffO..',
    '.OflLLLLLLLlfFO.',
    '.OflLeLLLeLlfFO.',
    '.OflLeLLLeLlfFO.',
    '.OfflLLLLLLlfFO.',
    '..OfflllllffFO..',
    '...OFfffffFFO...',
    '....OOFFFFOO....',
    '......OOOO......',
  ],
  [
    '................',
    '........O.......',
    '.....O.OfO......',
    '....OfOOflO.O...',
    '....OflfflfOfO..',
    '...OfllffllflO..',
    '..OfllLllllffO..',
    '.OflLLLLLLLlfFO.',
    '.OflLeLLLeLlfFO.',
    '.OflLeLLLeLlfFO.',
    '.OfflLLLLLLlfFO.',
    '..OfflllllffFO..',
    '...OFfffffFFO...',
    '....OOFFFFOO....',
    '......OOOO......',
  ],
];
const GOLEM = (() => {
  const top = [
    '....OOOOOOOO....',
    '...OkkkkkkkkO...',
    '..OkkkKkkkkkKO..',
    '..OkkyykkyykKO..',
    '..OkkyykkyykKO..',
    '..OKkkkkkkkkKO..',
    '.OOKKkkkkkkKKOO.',
    'OkkOKKKKKKKKOkkO',
    'OkkOkkkkkkkkOkkO',
    'OKkOkkkdkkkkOKkO',
    'OKKOkkkkdkkkOKKO',
    '.OOOkkkkkkkKOOO.',
    '...OKkkkkkKKO...',
  ];
  return [
    [...top, '...OKKOOOOKKO...', '...OKKO..OKKO...', '...OOOO..OOOO...'],
    ['.'.repeat(16), ...top, '...OKKOOOOKKO...', '...OOOO..OOOO...'],
  ];
})();
const WIND = [
  [
    '......OOOO......',
    '....OOwwwwOO....',
    '...OwwWWWWwwO...',
    '..OwWWWWWWWWwO..',
    '..OwWWeWWeWWwO..',
    '..OwWWeWWeWWwO..',
    '..OwWWWWWWWWwO..',
    '...OwWWWWWWwO...',
    '....OwwWWwwO....',
    '.....OOwwWO.....',
    '.......OwWO.....',
    '........OwO.....',
    '.........O......',
  ],
  [
    '......OOOO......',
    '....OOwwwwOO....',
    '...OwwWWWWwwO...',
    '..OwWWWWWWWWwO..',
    '..OwWWeWWeWWwO..',
    '..OwWWeWWeWWwO..',
    '..OwWWWWWWWWwO..',
    '...OwWWWWWWwO...',
    '....OwwWWwwO....',
    '.....OWwwOO.....',
    '.....OWwO.......',
    '.....OwO........',
    '......O.........',
  ],
];
const ENEMY_PAL = {
  wisp: { f: '#ff9a3c', F: '#e65032', l: '#ffe682', L: '#fffadc' },
  boss: { f: '#ff5a2a', F: '#a8242a', l: '#ffb040', L: '#fff0b0', O: '#3a0e14' },
  gold: { f: '#ffd246', F: '#d2961e', l: '#fff096', L: '#ffffff', O: '#5a3a10' },
  golem: { k: '#be7850', K: '#8c5238', y: '#ffd25a', d: '#6a3a24' },
  wind: { w: '#8ed2e6', W: '#e6f7fb', O: '#2a3e5a' },
};

const COIN = ['..OOO..', '.OlyyO.', 'OlyyyYO', 'OyyyyYO', 'OyyyYYO', '.OYYYO.', '..OOO..'];
const COIN_PAL = { O: '#6e3c14', y: '#ffcd3c', l: '#fff5b4', Y: '#d28c1e' };
// Butin plus précieux que la pièce : lingot (×5), gemme (×25), couronne (×100).
const BAR = [
  '...OOOOOOO..',
  '..OllllyyYO.',
  '.OlyyyyyyYYO',
  'OlyyyyyyyYYO',
  'OyyyyyyyYYOO',
  'OYYYYYYYYOO.',
  '.OOOOOOOOO..',
];
const GEM = [
  '..OOOOO..',
  '.OwwlbbO.',
  'OwllbbbBO',
  'OOOOOOOOO',
  '.OlbbbBO.',
  '..ObbBO..',
  '...OBO...',
  '....O....',
];
const CROWN = [
  '.O...O...O.',
  'OlO.OlO.OyO',
  'OyyOyyyOyYO',
  'OlyyyyyyyYO',
  'OyrRyybByYO',
  'OyyyyyyyyYO',
  'OYYYYYYYYYO',
  '.OOOOOOOOO.',
];
const POUCH = [
  '...OOOOO...',
  '..OppppPO..',
  '.OOOOOOOOO.',
  'OllyyyyyYYO',
  'OlyyOOOyyYO',
  'OyyyOlOyyYO',
  'OyyyyOyyYYO',
  'OYyyyyyyYYO',
  '.OYYYYYYYO.',
  '..OOOOOOO..',
];
const POUCH_PAL = { O: '#2a1a14', y: '#9a6238', l: '#c99a62', Y: '#5a341c', p: '#9a5a86', P: '#6a3a5a' };
const POUCH_GOLD_PAL = { O: '#5a2e10', y: '#ffcd3c', l: '#fff5b4', Y: '#d28c1e', p: '#ff5a5a', P: '#a8201e' };
const LOOT_PAL = { O: '#5a2e10', y: '#ffcd3c', l: '#fff5b4', Y: '#d28c1e', w: '#ffffff', b: '#5fd6f0', B: '#1d6f8a', r: '#ff5a5a', R: '#a8201e' };
const GEM_PAL = { ...LOOT_PAL, O: '#123a52', l: '#b8f2ff' };

// ---------- Construction des canvas ----------

export function toCanvas(rows, pal) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < rows[y].length; x++) {
    const col = pal[rows[y][x]];
    if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
  }
  return c;
}
// Version blanche du sprite, pour le flash quand il est touché.
export function whiteOf(c) {
  const w = document.createElement('canvas'); w.width = c.width; w.height = c.height;
  const g = w.getContext('2d'); g.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  return w;
}
// Place un petit dessin (objet tenu) par-dessus une carte, en élargissant si besoin.
function stamp(rows, item) {
  const out = rows.map(r => r.split(''));
  item.rows.forEach((line, dy) => {
    const y = item.y + dy;
    if (y < 0 || y >= out.length) { if (line.replace(/\./g, '')) console.warn('sprite coupé : objet hors cadre', item); return; }
    for (let dx = 0; dx < line.length; dx++) {
      const ch = line[dx]; if (ch === '.') continue;
      const x = item.x + dx;
      while (out[y].length <= x) out[y].push('.');
      out[y][x] = ch;
    }
  });
  const w = Math.max(...out.map(r => r.length));
  return out.map(r => r.join('').padEnd(w, '.'));
}
function heroFrames(def) {
  const stand = def.head ? [...def.head, ...BODY.slice(def.cut)] : BODY;
  const offset = def.head ? def.head.length - def.cut : 0;
  return [stand, walk2(stand)].map((rows, k) => {
    for (const it of def.items) rows = stamp(rows, { ...it, y: it.y + offset + k });
    return toCanvas(rows, { ...BASE_PAL, ...def.pal });
  });
}


// ---------- Événements d'expédition ----------
// Filon d'or : rocher veiné d'or qui crache des pièces à chaque coup.
const VEIN = [[
  '.......OOOOOO.......',
  '.....OOkkkkkkOO.....',
  '....OkkkyykkkkKO....',
  '...OkkkyYYykkkkKO...',
  '..OkkkkkyykkkkkKKO..',
  '..OkkLkkkkkkyykKKO..',
  '.OkkkkkkkkkyYYykKKO.',
  '.OkyykkkkkkkyykkKKO.',
  '.OyYYykkKkkkkkkKKKO.',
  'OkkyykkkKKkkLkkKKKKO',
  'OkkkkkkkkkkkkkkKKKKO',
  'OKkkkkyykkkkkkKKKKKO',
  'OKKkkyYYykkkkKKKKKKO',
  '.OKKKkyykkKKKKKKKKO.',
  '..OOKKKKKKKKKKKKOO..',
  '....OOOOOOOOOOOO....',
]];
const VEIN_PAL = { k: '#8c8f86', K: '#5e6158', L: '#b4b7ac', y: '#ffd246', Y: '#fff3a8' };
// Gobelin voleur : petit, vert, file avec un gros sac d'or sur le dos.
const GOBLIN = (() => {
  const top = [
    '......oooo.........',
    '.....obbbbo........',
    '....obbbbbbo.......',
    '...OOOOOOOOOO......',
    '..OgggggggggO..OO..',
    'OOgGgeggeggGgOOggO.',
    'OggGgeggeggGgOggO..',
    '.OOgggggggggOOOO...',
    '...OgggGGGGgO.OOO..',
    '..OsssOggOsssOxxxO.',
    '..OssOdddddOsOxXxxO',
    '...OOOdddddOOOxxxxO',
    '.....OdddddO.OxxxO.',
  ];
  return [
    [...top, '.....OgO.OgO..OOO..', '....OOgO.OOgO......', '....OOOO..OOO......'],
    [...top, '......OgOgO...OOO..', '.....OOgOOgO.......', '.....OOOOOOO.......'],
  ];
})();
const GOBLIN_PAL = { g: '#6fae4c', G: '#4a7d34', e: '#24161e', o: '#3a2a20', b: '#7a4a8a', s: '#c9a06a', d: '#6a4a3a', x: '#c9a06a', X: '#ffd246' };
// Coffre mystérieux… qui est en fait une mimique.
const MIMIC = [
  [
    '..OOOOOOOOOOOOOO..',
    '.OwwwwwwwwwwwwwwO.',
    'OwWwwwwwyywwwwwWwO',
    'OwWwwwwyYYywwwwWwO',
    'OyyyyyyyOOyyyyyyyO',
    'OwWwwwwwOOwwwwwWwO',
    'OwWwwwwwwwwwwwwWwO',
    'OwWwwwwwwwwwwwwWwO',
    'OwWwwwwwwwwwwwwWwO',
    'OyyyyyyyyyyyyyyyyO',
    'OWWWWWWWWWWWWWWWWO',
    '.OOOOOOOOOOOOOOOO.',
  ],
  [
    '..OOOOOOOOOOOOOO..',
    '.OwwwwwwwwwwwwwwO.',
    'OwWwwwreewwerwwWwO',
    'OyyyyyyyyyyyyyyyyO',
    'OtOtOtOtOtOtOtOtOO',
    'OmmmmmmmmmmmmmmmmO',
    'OmMMMMMMMMMMMMMMmO',
    'OmmmmmmmmmmmmmmmmO',
    'OOtOtOtOtOtOtOtOtO',
    'OyyyyyyyyyyyyyyyyO',
    'OWWWWWWWWWWWWWWWWO',
    '.OOOOOOOOOOOOOOOO.',
  ],
];
const MIMIC_PAL = { w: '#9a6238', W: '#5a3418', y: '#d2a040', Y: '#fff0a0', t: '#f4ecd8', m: '#8a1e2a', M: '#4a0a14', r: '#ff3a3a', e: '#ffe14a' };

export const SPR = {};

// Planches dessinées (générées avec l'IA puis converties) : une bande par animation,
// cellules de taille fixe, pieds sur la dernière ligne. Le personnage regarde vers la gauche.
export const HERO_SHEETS = {
  archer: { cell: [48, 52], anchor: 23, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  mage: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  knight: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  bard: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  // nouveaux héros : planches ChatGPT converties (tools/convertir-planche-ennemis.py puis assemblées en cellules 60x52)
  thief: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  druid: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  engineer: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  alchemist: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  summoner: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  // classes (même cellule ; une planche absente retombe sur la voie puis sur le héros de base)
  arA: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  arA1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  arA2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  arB: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  arB2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  arB1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  maA: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  maB: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  maA1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  maA2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  maB1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  maB2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 3 },
  knA: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  knB: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  knA1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  knA2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  knB1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  knB2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 12, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  baA: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  baA1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  baA2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  baB2: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  baB: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
  baB1: { cell: [60, 52], anchor: 31, fps: { idle: 6, walk: 11, hurt: 6, victory: 6 },
    anims: { idle: 6, walk: 8, attack: 6, hurt: 2, victory: 4 }, release: 2 },
};
export function loadHeroSheets(base = 'assets/sprites/heros/') {
  SPR.sheets = SPR.sheets || {};
  const jobs = [];
  for (const [id, def] of Object.entries(HERO_SHEETS)) {
    const sheet = { ...def, img: {} };
    for (const anim of Object.keys(def.anims)) {
      const im = new Image();
      jobs.push(new Promise(ok => { im.onload = () => ok(true); im.onerror = () => ok(false); }));
      im.src = `${base}${id}/${anim}.png`;
      sheet.img[anim] = im;
    }
    SPR.sheets[id] = sheet;
  }
  return Promise.all(jobs).then(r => r.every(Boolean));
}

// Monstres dessinés (planche IA convertie) : une bande par monstre, cellules de taille fixe.
// Ils remplacent les anciens sprites dès qu'ils sont chargés. scale : taille par rapport aux sprites maison.
export const MONSTER_SHEETS = { wisp: [36, 32, 4], gold: [36, 32, 4], golem: [52, 40, 6], wind: [36, 32, 4], boss: [72, 50, 8],
  // créatures d'événement (planches ChatGPT) : mimique = 2 images fermée puis 4 ouverte
  vein: [38, 30, 4], goblin: [46, 40, 6], mimic: [46, 44, 6],
  // ennemis des régions (planches ChatGPT converties avec tools/convertir-planche-ennemis.py) : [largeur, hauteur, images, échelle]
  frog: [32, 24, 4, 0.65], mosquito: [34, 30, 4, 0.65], mudgolem: [38, 31, 4, 0.7],
  pumpkin: [27, 28, 4, 0.7], leaves: [33, 29, 4, 0.65], stump: [44, 35, 4, 0.65],
  snowball: [27, 26, 4, 0.7], icebat: [41, 29, 4, 0.6], troll: [43, 34, 4, 0.65],
  beetle: [29, 21, 4, 0.7], dustdevil: [27, 28, 4, 0.65], scarab: [41, 30, 4, 0.65],
  spider: [31, 24, 4, 0.65], moth: [41, 28, 4, 0.6], turtle: [40, 35, 4, 0.65],
  shroom: [23, 22, 4, 0.75], firefly: [32, 24, 4, 0.65], brute: [41, 31, 4, 0.65],
  puff: [27, 21, 4, 0.7], harpy: [42, 30, 4, 0.6], guardian: [41, 34, 4, 0.65], blob: [31, 16, 4, 0.7], shade: [25, 26, 4, 0.7], voideye: [37, 38, 4, 0.6], king: [40, 30, 4, 0.9], puffer: [34, 30, 4, 0.55], healer: [31, 30, 4, 0.6], bandit: [34, 28, 4, 0.6], mvp: [26, 27, 4, 0.6],
  // boss des régions : une bande de 12 images
  boss_marais: [49, 36, 12, 0.95], boss_automne: [49, 45, 12, 0.95], boss_gel: [50, 39, 12, 0.95], boss_desert: [51, 42, 12, 0.95],
  boss_grotte: [52, 42, 12, 0.95], boss_lumi: [50, 45, 12, 0.95],
  boss_enfers: [48, 43, 12, 0.95], boss_ciel: [50, 44, 12, 0.95], boss_neant: [52, 46, 12, 1.05] };
export function loadMonsterSheets(base = 'assets/sprites/monstres/') {
  SPR.enemyScale = SPR.enemyScale || {};
  return Promise.all(Object.entries(MONSTER_SHEETS).map(([id, [cw, ch, n, scale = 0.5]]) => new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      const frames = [];
      for (let k = 0; k < n; k++) {
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(im, k * cw, 0, cw, ch, 0, 0, cw, ch);
        frames.push({ c, white: whiteOf(c) });
      }
      SPR.enemies[id] = frames; SPR.enemyScale[id] = scale;
      ok(true);
    };
    im.onerror = () => ok(false);
    im.src = `${base}${id}.png`;
  })));
}

// Sacs peints (planche ChatGPT convertie) : 4 images par palier, de presque vide à prêt à craquer.
export const BAG_SHEETS = { toile: [52, 60], cuir: [52, 60], soie: [52, 60], celeste: [52, 60], demon: [52, 60], void: [54, 59] };
export function loadBagSheets(base = 'assets/sprites/sacs/') {
  SPR.bags = SPR.bags || {};
  return Promise.all(Object.entries(BAG_SHEETS).map(([id, [cw, ch]]) => new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      const frames = [];
      for (let k = 0; k < 4; k++) {
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(im, k * cw, 0, cw, ch, 0, 0, cw, ch);
        frames.push(c);
      }
      SPR.bags[id] = frames; ok(true);
    };
    im.onerror = () => ok(false);
    im.src = `${base}${id}.png`;
  })));
}

// Repeint une image aux couleurs astrales (nuit indigo → cyan → blanc), selon la luminosité de chaque pixel.
const ASTRAL_RAMP = [[22, 16, 70], [70, 60, 190], [120, 200, 255], [190, 250, 255], [255, 255, 255]];
export function astralize(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const l = Math.min(0.999, (0.3 * p[i] + 0.55 * p[i + 1] + 0.15 * p[i + 2]) / 255 * 1.25);
    const f = l * (ASTRAL_RAMP.length - 1), k = Math.floor(f), t = f - k, A = ASTRAL_RAMP[k], B = ASTRAL_RAMP[k + 1];
    for (let j = 0; j < 3; j++) p[i + j] = Math.round(A[j] + (B[j] - A[j]) * t);
  }
  x.putImageData(d, 0, 0);
  return c;
}
// Besaces peintes : commune, rare, épique, légendaire, mythique, puis la besace en or (et l'astrale, repeinte, en 6).
export function loadSatchelSheet(src = 'assets/sprites/sacs/besaces.png', cw = 36, ch = 35) {
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      SPR.satchels = [];
      for (let k = 0; k < 6; k++) {
        const c = document.createElement('canvas'); c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(im, k * cw, 0, cw, ch, 0, 0, cw, ch);
        SPR.satchels.push(c);
      }
      SPR.satchels[6] = astralize(SPR.satchels[4]);   // besace astrale : la mythique repeinte en couleurs d'étoiles
      ok(true);
    };
    im.onerror = () => ok(false);
    im.src = src;
  });
}

export function buildSprites() {
  if (SPR.ready) return SPR;
  SPR.heroes = {};
  for (const [id, def] of Object.entries(HEROES)) SPR.heroes[id] = heroFrames(def);
  const mk = (frames, pal) => frames.map(f => { const c = toCanvas(f, { ...BASE_PAL, ...pal }); return { c, white: whiteOf(c) }; });
  SPR.enemies = {
    wisp: mk(WISP, ENEMY_PAL.wisp),
    gold: mk(WISP, ENEMY_PAL.gold),
    boss: mk(WISP, ENEMY_PAL.boss),
    golem: mk(GOLEM, ENEMY_PAL.golem),
    wind: mk(WIND, ENEMY_PAL.wind),
    vein: mk(VEIN, VEIN_PAL),
    goblin: mk(GOBLIN, GOBLIN_PAL),
    mimic: mk(MIMIC, MIMIC_PAL),
  };
  // démons des Enfers (dessins maison)
  SPR.enemyScale = SPR.enemyScale || {};
  for (const [id, d] of Object.entries(DEMONS)) { SPR.enemies['d_' + id] = mk(d.frames, d.pal); SPR.enemyScale['d_' + id] = 0.55; }
  SPR.coin = toCanvas(COIN, COIN_PAL);
  SPR.loot = { coin: SPR.coin, bar: toCanvas(BAR, LOOT_PAL), gem: toCanvas(GEM, GEM_PAL), crown: toCanvas(CROWN, LOOT_PAL), pouch: toCanvas(POUCH, POUCH_PAL), pouchGold: toCanvas(POUCH, POUCH_GOLD_PAL) };
  SPR.ready = true;
  return SPR;
}

// ---------- Dessin procédural en pixels (sac, décor) ----------

export function hexRgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function mix(hex, f) {
  const [r, g, b] = hexRgb(hex);
  const ch = v => Math.max(0, Math.min(255, Math.round(v + (f > 0 ? (255 - v) * f : v * f))));
  return `rgb(${ch(r)},${ch(g)},${ch(b)})`;
}

// Sac en pixel art : forme de bourse, ombré, coutures, runes, fissures.
// size = rayon du ventre en pixels d'art (10 à 16 environ).
const bagCache = new Map();
export function bagSprite(tier, size, cracks, runesOn) {
  const key = `${tier.id}:${size}:${cracks}:${runesOn}`;
  if (bagCache.has(key)) return bagCache.get(key);
  const R = size, neck = Math.max(2, Math.round(R * 0.22));
  const frill = Math.max(3, Math.round(R * 0.35)), neckLen = Math.max(2, Math.round(R * 0.25));
  const W = Math.round(R * 2.2) + 4, H = Math.ceil(R * 1.9 + neckLen + frill + 3);
  const cx = W / 2, cy = H - R * 0.9 - 1; // centre du ventre
  const bodyTop = cy - R * 0.95;
  const nt = 0; // haut de la collerette
  const neckY = frill + 1; // ligne de la ficelle
  const inside = (x, y) => {
    const px = x + 0.5, py = y + 0.5;
    const dx = (px - cx) / (R * 1.08), dy = (py - cy) / (R * (py > cy ? 0.9 : 0.95));
    if (dx * dx + dy * dy <= 1) return true;
    // épaules arrondies vers le col
    if (py < bodyTop + R * 0.3 && py >= neckY) {
      const k = Math.max(0, Math.min(1, (bodyTop + R * 0.3 - py) / (bodyTop + R * 0.3 - neckY)));
      const half = R * 0.6 * Math.sqrt(1 - k) + neck * k;
      return Math.abs(px - cx) <= Math.max(neck, half);
    }
    // collerette froncée au-dessus de la ficelle
    if (py < neckY && py >= nt) {
      const k = (neckY - py) / frill;
      const wave = (Math.floor(px) % 3 === 0 && py < nt + 1.5) ? -1 : 0;
      return py >= nt + (wave ? 1 : 0) && Math.abs(px - cx) <= neck + 0.6 + k * R * 0.45;
    }
    return false;
  };
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const base = tier.color, light = mix(base, 0.35), dark = mix(base, -0.3), darker = mix(base, -0.5);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inside(x, y)) continue;
    const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
    let col;
    if (edge) col = '#24161e';
    else {
      const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R;
      const l = -nx * 0.6 - ny * 0.8;
      col = l > 0.55 ? light : l < -0.45 ? darker : l < -0.1 ? dark : base;
      if (y < neckY) col = (x + y) % 2 ? base : light; // collerette
    }
    g.fillStyle = col; g.fillRect(x, y, 1, 1);
  }
  // ouverture sombre et ficelle
  g.fillStyle = '#3a2014'; g.fillRect(Math.round(cx - neck - frill * 0.3), nt + 1, Math.round(neck * 2 + frill * 0.6), 1);
  const knotY = neckY;
  g.fillStyle = '#c9a45a'; g.fillRect(Math.round(cx - neck - 1), knotY, neck * 2 + 2, 1);
  g.fillStyle = '#8a6a32'; g.fillRect(Math.round(cx + neck - 1), knotY + 1, 1, 2); g.fillRect(Math.round(cx + neck), knotY + 3, 1, 1);
  // couture en pointillés sur le flanc gauche
  g.fillStyle = tier.seam;
  for (let a = 0.6; a < 2.2; a += 0.22) {
    const x = Math.round(cx - Math.sin(a) * R * 0.62), y = Math.round(cy - Math.cos(a) * R * 0.7);
    if (inside(x, y)) g.fillRect(x, y, 1, 1);
  }
  // pièce du blason au centre
  g.fillStyle = tier.seam; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3);
  g.fillStyle = runesOn ? tier.glow : light; g.fillRect(Math.round(cx), Math.round(cy), 1, 1);
  if (runesOn) {
    g.fillStyle = tier.glow;
    for (const [dx, dy] of [[-0.55, -0.15], [0.5, -0.3], [0.1, 0.5], [-0.3, 0.45]]) g.fillRect(Math.round(cx + dx * R), Math.round(cy + dy * R), 1, 1);
  }
  if (cracks) {
    g.fillStyle = tier.glow;
    let x = Math.round(cx + R * 0.45), y = Math.round(cy - R * 0.5);
    for (let i = 0; i < Math.round(R * 0.6); i++) { g.fillRect(x, y, 1, 1); y++; x += i % 2 ? 1 : -1; }
    if (cracks > 1) { x = Math.round(cx - R * 0.6); y = Math.round(cy - R * 0.1); for (let i = 0; i < Math.round(R * 0.5); i++) { g.fillRect(x, y, 1, 1); y++; x += i % 3 ? 0 : 1; } }
  }
  const out = { c, w: W, h: H, footY: H - 1 };
  bagCache.set(key, out);
  return out;
}

// Décor de la prairie, dessiné en basse résolution.
export function buildMeadow(w, h, zone, seed = 7) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = zone.ground[0]; g.fillRect(0, 0, w, h);
  // grandes taches d'herbe plus claire/plus sombre, en blocs
  for (let i = 0; i < (w * h) / 2600; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h), r = 4 + Math.floor(rnd() * 10);
    g.fillStyle = rnd() < 0.5 ? zone.patch : zone.ground[1];
    for (let yy = -r; yy <= r; yy++) for (let xx = -r * 2; xx <= r * 2; xx++) {
      if ((xx * xx) / 4 + yy * yy <= r * r * (0.8 + rnd() * 0.3)) g.fillRect(x + xx, y + yy, 1, 1);
    }
  }
  // brins d'herbe
  if (!art) {
    g.fillStyle = zone.ground[1];
    for (let i = 0; i < (w * h) / 40; i++) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h); g.fillRect(x, y, 1, 2); if (rnd() < 0.4) g.fillRect(x + 1, y + 1, 1, 1); }
    g.fillStyle = zone.patch;
    for (let i = 0; i < (w * h) / 120; i++) g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1, 1);
  }
  // fleurs
  for (let i = 0; i < (w * h) / 700; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
    g.fillStyle = zone.flower[Math.floor(rnd() * zone.flower.length)];
    g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
    g.fillStyle = '#f2b33d'; g.fillRect(x, y, 1, 1);
  }
  // rochers
  for (let i = 0; i < Math.max(4, (w * h) / 6000); i++) blob(g, Math.floor(rnd() * w), Math.floor(rnd() * h), 2 + Math.floor(rnd() * 3), zone.rock, rnd);
  // lisière d'arbres
  const trees = [];
  const n = Math.round((w + h) / 9);
  for (let i = 0; i < n; i++) {
    const edge = Math.floor(rnd() * 4), d = rnd() * 10 - 3;
    const x = edge === 0 || edge === 2 ? rnd() * w : edge === 1 ? w - d : d;
    const y = edge === 1 || edge === 3 ? rnd() * h : edge === 0 ? d : h - d + 4;
    trees.push([Math.round(x), Math.round(y), 6 + Math.floor(rnd() * 5)]);
  }
  trees.sort((a, b) => a[1] - b[1]);
  if (art && (art.by.tall || art.by.low)) {   // région peinte : un arbre sur trois (ils sont bien plus grands), des buissons entre eux
    for (const [x, y, r] of trees) {
      const v = rnd();
      if (v < 0.3 && art.by.tall) live(art.by.tall, x, y + r, rnd, 'tree', props);
      else if (v < 0.48 && art.by.low) live(art.by.low, x, y + r, rnd, 'bush', props);
    }
  } else for (const [x, y, r] of trees) tree(g, x, y, r, zone.tree, rnd);
  return c;
}

function blob(g, x, y, r, col, rnd) {
  const light = mix(col, 0.3), dark = mix(col, -0.35);
  g.fillStyle = 'rgba(0,0,0,.2)';
  for (let xx = -r; xx <= r; xx++) g.fillRect(x + xx, y + Math.round(r * 0.7) + 1, 1, 1);
  for (let yy = -r; yy <= r; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
    const d = (xx * xx) / ((r + 1) * (r + 1)) + (yy * yy) / (r * r * 0.6);
    if (d > 1) continue;
    const edge = d > 0.62;
    g.fillStyle = edge ? '#24161e' : yy < -r * 0.2 && xx < 0 ? light : yy > r * 0.2 ? dark : col;
    g.fillRect(x + xx, y + yy, 1, 1);
  }
}

function tree(g, x, y, r, col, rnd) {
  const light = mix(col, 0.25), lighter = mix(col, 0.45), dark = mix(col, -0.35);
  // ombre et tronc
  g.fillStyle = 'rgba(0,0,0,.22)';
  for (let xx = -r; xx <= r; xx++) for (let yy = 0; yy < 3; yy++) g.fillRect(x + xx, y + r + yy, 1, 1);
  g.fillStyle = '#24161e'; g.fillRect(x - 2, y + r - 3, 4, 6);
  g.fillStyle = '#7a4e32'; g.fillRect(x - 1, y + r - 3, 2, 5);
  // feuillage : un gros rond bosselé, contour sombre
  const pts = [];
  for (let yy = -r - 1; yy <= r; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
    const bump = Math.sin(Math.atan2(yy, xx) * 5 + x) * 0.9;
    if (xx * xx + yy * yy <= (r + bump) * (r + bump)) pts.push([xx, yy]);
  }
  const set = new Set(pts.map(p => p.join(',')));
  for (const [xx, yy] of pts) {
    const edge = !set.has(`${xx - 1},${yy}`) || !set.has(`${xx + 1},${yy}`) || !set.has(`${xx},${yy - 1}`) || !set.has(`${xx},${yy + 1}`);
    const l = (-xx * 0.6 - yy * 0.8) / r;
    g.fillStyle = edge ? '#1c2a1c' : l > 0.6 ? lighter : l > 0.15 ? light : l < -0.4 ? dark : col;
    g.fillRect(x + xx, y + yy, 1, 1);
  }
}

// Grande map d'une région : chemins de terre, bosquets, étang, clairière du campement au centre,
// clairière sombre du boss dans un coin. Dessinée en basse résolution (1 pixel = 1 pixel d'art).
// Renvoie le canvas et quelques repères (en pixels d'art) pour le jeu et la mini-map.
// Régions peintes (images ChatGPT converties par tools/convertir-region.py) : sol qui se répète + planche d'éléments.
// kinds : rôle de chaque élément de la planche, dans l'ordre de lecture.
const PAINTED_REGIONS = {
  clairiere: ['tree', 'tree', 'tree', 'tree', 'tree', 'bush', 'bush', 'bush', 'rock', 'rock', 'rock', 'stump', 'flower', 'flower', 'flower', 'landmark'],
  marais: ['tree', 'tree', 'tree', 'tree', 'tree', 'bush', 'skip', 'skip', 'rock', 'rock', 'rock', 'stump', 'flower', 'flower', 'landmark'],
  automne: ['tree', 'tree', 'tree', 'tree', 'tree', 'bush', 'bush', 'bush', 'stump', 'rock', 'rock', 'rock', 'flower', 'landmark', 'stump', 'stump'],
  gel: ['tree', 'tree', 'tree', 'rock', 'rock', 'block', 'block', 'block', 'landmark', 'stump', 'bush', 'bush'],
  desert: ['pillar', 'pillar', 'block', 'tree', 'tree', 'rock', 'rock', 'rock', 'stump', 'landmark', 'stump', 'flower'],
  grotte: ['block', 'block', 'block', 'block', 'pillar', 'pillar', 'pillar', 'rock', 'rock', 'flower', 'landmark', 'stump'],
  lumi: ['tree', 'tree', 'tree', 'tree', 'tree', 'tree', 'bush', 'flower', 'rock', 'rock', 'landmark'],
  enfers: ['rock', 'rock', 'rock', 'pillar', 'pillar', 'stump', 'stump', 'stump', 'landmark', 'landmark'],
  ciel: ['tree', 'tree', 'tree', 'stump', 'stump', 'landmark', 'landmark', 'bush', 'bush', 'bush', 'rock', 'rock', 'landmark'],
  neant: ['rock', 'skip', 'rock', 'skip', 'skip', 'rock', 'tree', 'tree', 'block', 'landmark', 'pillar', 'pillar', 'stump', 'stump', 'stump'],
};
// pillar : grand élément raide (stalagmite, colonne, arbre calciné) qui passe devant comme un arbre sans bouger au vent ;
// block : pareil, à la place d'un buisson (amas de cristaux…).
// Textures en plus (eau des étangs, terre des chemins), quand la région les a.
const PAINTED_TEXTURES = Object.fromEntries(Object.keys(PAINTED_REGIONS).map(id => [id, ['eau', 'chemin']]));
const REGION_ART = {};
export const regionArtReady = Promise.all(Object.entries(PAINTED_REGIONS).map(([id, kinds]) => {
  const img = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const base = `assets/sprites/regions/${id}/`;
  const tex = PAINTED_TEXTURES[id] || [];
  return Promise.all([img(base + 'sol.png'), img(base + 'decor.png'), fetch(base + 'decor.json').then(r => r.json()).catch(() => null),
    tex.includes('eau') ? img(base + 'eau.png') : null, tex.includes('chemin') ? img(base + 'chemin.png') : null]).then(([sol, atlas, meta, eau, chemin]) => {
    if (!sol || !atlas || !meta) return;
    const by = {};
    meta.forEach(([x, y, w, h], i) => { const k = kinds[i] || 'rock'; (by[k] = by[k] || []).push({ x, y, w, h, k }); });
    by.tall = [...(by.tree || []), ...(by.pillar || [])]; by.low = [...(by.bush || []), ...(by.block || [])];
    if (!by.tall.length) delete by.tall; if (!by.low.length) delete by.low;
    REGION_ART[id] = { sol, atlas, by, eau, chemin };
  });
}));
export const regionArtCount = () => Object.keys(REGION_ART).length;
const regionArt = zone => REGION_ART[String(zone.id).replace(/2$/, '')];

export function buildMap(w, h, zone, seed = 11) {
  const art = regionArt(zone), props = [], flowers = [];
  // élément animé (arbre, buisson, fleur) : dessiné à chaque image par render.js, pour qu'il bouge au vent
  const live = (list, x, y, rnd, kind, out) => {
    const e = list[Math.floor(rnd() * list.length)];
    out.push({ e, x: Math.round(x), y: Math.round(y), flip: rnd() < 0.5, kind: e.k === 'pillar' || e.k === 'block' ? e.k : kind, ph: rnd() * 6.28, a: 1 });
  };
  const put = (g, list, x, y, rnd, flip = rnd() < 0.5) => {   // élément peint posé par le pied (bas-centre)
    const e = list[Math.floor(rnd() * list.length)];
    g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
    g.drawImage(art.atlas, e.x, e.y, e.w, e.h, -Math.round(e.w / 2), -e.h, e.w, e.h); g.restore();
    return e;
  };
  const lay = zone.layout || { seed, fx: false, fy: false, kind: 'bosquets' }, kind = lay.kind;
  let s = lay.seed % 2147483646 + 1;
  const mx = f => (lay.fx ? 1 - f : f), my = f => (lay.fy ? 1 - f : f);
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const busy = new Uint8Array(w * h); // 1 = chemin/eau/campement : pas d'arbre ni de rocher
  const mark = (x, y, r) => {
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
      const X = Math.round(x + xx), Y = Math.round(y + yy);
      if (X >= 0 && Y >= 0 && X < w && Y < h && xx * xx + yy * yy <= r * r) busy[Y * w + X] = 1;
    }
  };
  const isBusy = (x, y, r = 0) => {
    for (let yy = -r; yy <= r; yy += Math.max(1, r)) for (let xx = -r; xx <= r; xx += Math.max(1, r)) {
      const X = Math.round(x + xx), Y = Math.round(y + yy);
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      if (busy[Y * w + X]) return true;
    }
    return false;
  };

  // sol et taches d'herbe
  g.fillStyle = zone.ground[0]; g.fillRect(0, 0, w, h);
  if (art) { g.fillStyle = g.createPattern(art.sol, 'repeat'); g.fillRect(0, 0, w, h); }
  else for (let i = 0; i < (w * h) / 2200; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h), r = 5 + Math.floor(rnd() * 14);
    g.fillStyle = rnd() < 0.5 ? zone.patch : zone.ground[1];
    for (let yy = -r; yy <= r; yy++) for (let xx = -r * 2; xx <= r * 2; xx++) {
      if ((xx * xx) / 4 + yy * yy <= r * r * (0.8 + rnd() * 0.3)) g.fillRect(x + xx, y + yy, 1, 1);
    }
  }
  if (!art) {
    g.fillStyle = zone.ground[1];
    for (let i = 0; i < (w * h) / 40; i++) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h); g.fillRect(x, y, 1, 2); if (rnd() < 0.4) g.fillRect(x + 1, y + 1, 1, 1); }
    g.fillStyle = zone.patch;
    for (let i = 0; i < (w * h) / 120; i++) g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1, 1);
  }

  const cx = Math.round(w / 2), cy = Math.round(h / 2);
  const bat = (zone.boss && zone.boss.at) || [mx(0.84), my(0.2)];
  const boss = { x: Math.round(w * bat[0]), y: Math.round(h * bat[1]), r: Math.round(Math.min(w, h) * 0.13) };
  const pond = { x: Math.round(w * mx(0.2 + rnd() * 0.1)), y: Math.round(h * my(0.25 + rnd() * 0.1)), r: Math.round(Math.min(w, h) * (0.06 + rnd() * 0.04)) };
  // étangs en plus (paysage « lacs »), loin du campement et du boss
  const ponds = [pond];
  for (let i = 0; kind === 'lacs' && ponds.length < 4 && i < 60; i++) {
    const p = { x: Math.round(w * (0.1 + rnd() * 0.8)), y: Math.round(h * (0.12 + rnd() * 0.76)), r: Math.round(Math.min(w, h) * (0.04 + rnd() * 0.05)) };
    const far = (q, d) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 > d * d;
    if (far({ x: cx, y: cy }, Math.min(w, h) * 0.25) && far(boss, boss.r + p.r * 2) && ponds.every(q => far(q, (q.r + p.r) * 2.2))) ponds.push(p);
  }

  // clairière du boss : sol sombre et cercle de pierres
  for (let yy = -boss.r; yy <= boss.r; yy++) for (let xx = -boss.r; xx <= boss.r; xx++) {
    const d = (xx * xx + yy * yy) / (boss.r * boss.r);
    const edge = 1 - (Math.sin(Math.atan2(yy, xx) * 7) * 0.06 + 0.06);
    if (d > edge) continue;
    g.fillStyle = d > edge - 0.12 ? zone.ground[1] : mix(zone.ground[1], -0.28);
    g.fillRect(boss.x + xx, boss.y + yy, 1, 1);
  }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; blob(g, Math.round(boss.x + Math.cos(a) * boss.r * 0.8), Math.round(boss.y + Math.sin(a) * boss.r * 0.6), 2, mix(zone.rock, -0.15), rnd); }
  mark(boss.x, boss.y, boss.r);

  // chemins : du campement vers les bords et vers la clairière du boss
  const dirt = zone.path || '#c9a06a', dirtDark = mix(dirt, -0.25), dirtLight = mix(dirt, 0.2);
  // de 3 à 5 chemins vers les bords, dans des directions tirées au sort, plus celui du boss
  const paths = [[cx, cy, boss.x, boss.y]], nP = 3 + Math.floor(rnd() * 3), a0 = rnd() * Math.PI * 2;
  for (let i = 0; i < nP; i++) {
    const a = a0 + (i + rnd() * 0.5) / nP * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    const t = Math.min(dx ? (dx > 0 ? w - cx : -cx) / dx : 1e9, dy ? (dy > 0 ? h - cy : -cy) / dy : 1e9);
    const ex = cx + dx * t, ey = cy + dy * t;
    if (Math.hypot(ex - boss.x, ey - boss.y) < boss.r * 2.5) continue;
    paths.push([cx, cy, Math.round(ex), Math.round(ey)]);
  }
  const dots = [];
  for (const [x0, y0, x1, y1] of paths) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    const ph = rnd() * 6, amp = 6 + rnd() * 10;
    const nx = -(y1 - y0) / n, ny = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) {
      const k = i / n, wob = Math.sin(k * 7 + ph) * amp * Math.sin(k * Math.PI);
      dots.push([x0 + (x1 - x0) * k + nx * wob, y0 + (y1 - y0) * k + ny * wob]);
    }
  }
  const PW = 3;
  g.fillStyle = dirtDark; for (const [x, y] of dots) g.fillRect(Math.round(x) - PW - 1, Math.round(y) - PW, PW * 2 + 2, PW * 2 + 1);
  g.fillStyle = art && art.chemin ? g.createPattern(art.chemin, 'repeat') : dirt; for (const [x, y] of dots) g.fillRect(Math.round(x) - PW, Math.round(y) - PW + 1, PW * 2, PW * 2 - 1);
  g.fillStyle = dirtLight; for (let i = 0; !(art && art.chemin) && i < dots.length; i += 7) { const [x, y] = dots[i]; g.fillRect(Math.round(x) - 1 + (i % 3), Math.round(y) - 1, 1, 1); }
  for (const [x, y] of dots) mark(x, y, PW + 3);

  // clairière du campement (là où trône le sac)
  const camp = Math.round(Math.min(w, h) * 0.04), chemin = art && art.chemin ? g.createPattern(art.chemin, 'repeat') : null;
  for (let yy = -camp; yy <= camp; yy++) for (let xx = -camp * 1.4; xx <= camp * 1.4; xx++) {
    const d = (xx * xx) / (camp * camp * 1.96) + (yy * yy) / (camp * camp);
    if (d > 1) continue;
    g.fillStyle = d > 0.86 ? dirtDark : art && art.chemin ? chemin : d > 0.7 && rnd() < 0.25 ? dirtLight : dirt;
    g.fillRect(cx + Math.round(xx), cy + Math.round(yy), 1, 1);
  }
  mark(cx, cy, Math.round(camp * 1.5));
  // pierres autour du campement
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; blob(g, Math.round(cx + Math.cos(a) * camp * 1.5), Math.round(cy + Math.sin(a) * camp * 1.05), 1 + (i % 2), zone.rock, rnd); }

  // étangs
  const water = zone.water || '#3f8fc8', wDark = mix(water, -0.35), wLight = mix(water, 0.45), eau = art && art.eau ? g.createPattern(art.eau, 'repeat') : null;
  for (const pond of ponds) {
    for (let yy = -pond.r * 1.15; yy <= pond.r * 1.15; yy++) for (let xx = -pond.r * 1.85; xx <= pond.r * 1.85; xx++) {
      const ang = Math.atan2(yy, xx), rr = 1 + Math.sin(ang * 3 + 1) * 0.12;
      const d = Math.sqrt((xx * xx) / 2.56 + yy * yy) / (pond.r * rr);
      if (d > 1) continue;
      if (eau) {   // eau peinte : liseré fin, berge de terre, bord peu profond plus clair
        const px = (1 - d) * pond.r;
        g.fillStyle = px < 1 ? '#2a3a2a' : px < 3.5 ? (chemin || mix(zone.ground[1], -0.2)) : px < 4.5 ? '#1e4a4a' : eau;
        g.fillRect(pond.x + Math.round(xx), pond.y + Math.round(yy), 1, 1);
        if (px >= 4.5 && px < 8) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(pond.x + Math.round(xx), pond.y + Math.round(yy), 1, 1); }
        continue;
      }
      g.fillStyle = d > 0.9 ? '#24161e' : d > 0.8 ? mix(zone.ground[1], -0.2) : yy < -pond.r * 0.3 && d > 0.6 ? wLight : d > 0.55 ? water : wDark;
      g.fillRect(pond.x + Math.round(xx), pond.y + Math.round(yy), 1, 1);
    }
    g.fillStyle = wLight;
    for (let i = 0; !eau && i < 14; i++) { const x = pond.x + Math.round((rnd() - 0.5) * pond.r * 2), y = pond.y + Math.round((rnd() - 0.5) * pond.r); g.fillRect(x, y, 3, 1); }
    mark(pond.x, pond.y, Math.round(pond.r * 1.7));
  }

  // ruines : pans de murs de pierre écroulés (paysage « ruines »)
  if (kind === 'ruines') {
    const stone = mix(zone.rock, 0.1), dark = mix(zone.rock, -0.35), light = mix(zone.rock, 0.35);
    for (let n = 0, tries = 0; n < 6 && tries < 80; tries++) {
      const rw = 18 + Math.floor(rnd() * 22), rh = 12 + Math.floor(rnd() * 14);
      const x0 = Math.floor(rnd() * (w - rw - 40)) + 20, y0 = Math.floor(rnd() * (h - rh - 40)) + 20;
      if (isBusy(x0 + rw / 2, y0 + rh / 2, Math.max(rw, rh) / 2) || Math.hypot(x0 - cx, y0 - cy) < Math.min(w, h) * 0.18) continue;
      n++;
      // dalles au sol, puis murs avec des brèches
      g.fillStyle = mix(zone.ground[1], -0.12); g.fillRect(x0 + 2, y0 + 2, rw - 4, rh - 4);
      g.fillStyle = mix(zone.ground[1], -0.2);
      for (let yy = y0 + 4; yy < y0 + rh - 2; yy += 4) g.fillRect(x0 + 2, yy, rw - 4, 1);
      const wall = (x, y) => { g.fillStyle = dark; g.fillRect(x, y + 2, 3, 2); g.fillStyle = stone; g.fillRect(x, y, 3, 2); g.fillStyle = light; g.fillRect(x, y, 3, 1); };
      for (let x = x0; x < x0 + rw; x += 3) { if (rnd() > 0.25) wall(x, y0); if (rnd() > 0.45) wall(x, y0 + rh - 3); }
      for (let y = y0; y < y0 + rh; y += 3) { if (rnd() > 0.3) wall(x0, y); if (rnd() > 0.4) wall(x0 + rw - 3, y); }
      // une colonne encore debout
      const px0 = x0 + 3 + Math.floor(rnd() * (rw - 8)), ph = 8 + Math.floor(rnd() * 6);
      g.fillStyle = dark; g.fillRect(px0 - 1, y0 + rh / 2 - ph, 6, ph + 2); g.fillStyle = stone; g.fillRect(px0, y0 + rh / 2 - ph, 4, ph); g.fillStyle = light; g.fillRect(px0, y0 + rh / 2 - ph, 1, ph);
      for (let k = 0; k < 4; k++) blob(g, x0 + Math.floor(rnd() * rw), y0 + rh + Math.floor(rnd() * 5), 1 + Math.floor(rnd() * 2), zone.rock, rnd);
      mark(x0 + rw / 2, y0 + rh / 2, Math.round(Math.max(rw, rh) * 0.7));
    }
  }
  const dens = { foret: 2.1, plaine: 0.35, ruines: 0.8, lacs: 0.8 }[kind] || 1;

  // fleurs et rochers sur l'herbe libre
  if (art) {   // région peinte : touffes de fleurs, rochers, souches et un ou deux repères (puits…)
    const A = art.by, free = (x, y, r) => x > 8 && y > 8 && x < w - 8 && y < h - 8 && !isBusy(x, y, r);
    if (A.flower) for (let i = 0; i < (w * h) / 7000 / Math.max(0.5, Math.min(1, dens)); i++) { const x = rnd() * w, y = rnd() * h; if (free(x, y, 6)) live(A.flower, x, y, rnd, 'flower', flowers); }
    if (A.rock) for (let i = 0; i < (w * h) / 22000 * (kind === 'plaine' ? 2 : 1); i++) { const x = rnd() * w, y = rnd() * h; if (free(x, y, 12)) { put(g, A.rock, x, y, rnd); mark(x, y - 6, 10); } }
    if (A.stump) for (let i = 0; i < (w * h) / 90000; i++) { const x = rnd() * w, y = rnd() * h; if (free(x, y, 12)) { put(g, A.stump, x, y, rnd); mark(x, y - 6, 10); } }
    if (A.landmark) for (let n = 0, t = 0; n < 1 + (kind === 'ruines') && t < 60; t++) {
      const x = w * (0.15 + rnd() * 0.7), y = h * (0.15 + rnd() * 0.7);
      if (free(x, y, 24) && Math.hypot(x - cx, y - cy) > Math.min(w, h) * 0.2) { put(g, A.landmark, x, y, rnd, false); mark(x, y - 15, 26); n++; }
    }
  } else for (let i = 0; i < (w * h) / 600 / Math.max(0.5, Math.min(1, dens)); i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
    if (isBusy(x, y)) continue;
    g.fillStyle = zone.flower[Math.floor(rnd() * zone.flower.length)];
    g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
    g.fillStyle = '#f2b33d'; g.fillRect(x, y, 1, 1);
  }
  for (let i = 0; !art && i < (w * h) / 5000 * (kind === 'plaine' ? 2.2 : 1); i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
    if (!isBusy(x, y, 3)) blob(g, x, y, 2 + Math.floor(rnd() * 3), zone.rock, rnd);
  }

  // bosquets + lisière épaisse sur les bords
  const trees = [];
  const tryTree = (x, y) => {
    const r = 6 + Math.floor(rnd() * 5);
    if (x < -4 || y < -4 || x > w + 4 || y > h + 4 || isBusy(x, y + r, Math.round(r * 0.6))) return;
    trees.push([Math.round(x), Math.round(y), r]);
  };
  const clumps = Math.round((w * h) / 9000 * dens);
  for (let i = 0; i < clumps; i++) {
    const x0 = rnd() * w, y0 = rnd() * h, rad = 14 + rnd() * 30, n = 4 + Math.floor(rnd() * 12);
    for (let k = 0; k < n; k++) { const a = rnd() * 7, d = Math.sqrt(rnd()) * rad; tryTree(x0 + Math.cos(a) * d * 1.3, y0 + Math.sin(a) * d); }
  }
  const edgeN = Math.round((w + h) / 4);
  for (let i = 0; i < edgeN; i++) {
    const edge = Math.floor(rnd() * 4), d = rnd() * 22 - 4;
    const x = edge === 0 || edge === 2 ? rnd() * w : edge === 1 ? w - d : d;
    const y = edge === 1 || edge === 3 ? rnd() * h : edge === 0 ? d : h - d + 4;
    tryTree(x, y);
  }
  trees.sort((a, b) => a[1] - b[1]);
  if (art && (art.by.tall || art.by.low)) {   // région peinte : un arbre sur trois (ils sont bien plus grands), des buissons entre eux
    for (const [x, y, r] of trees) {
      const v = rnd();
      if (v < 0.3 && art.by.tall) live(art.by.tall, x, y + r, rnd, 'tree', props);
      else if (v < 0.48 && art.by.low) live(art.by.low, x, y + r, rnd, 'bush', props);
    }
  } else for (const [x, y, r] of trees) tree(g, x, y, r, zone.tree, rnd);

  props.sort((a, b) => a.y - b.y);
  return { c, camp: { x: cx, y: cy, r: camp }, boss, pond, props, flowers, atlas: art && art.atlas };
}

// Antre du boss : salle ronde de dalles, fissures de lave, cercle runique, braseros sur le pourtour.
// Renvoie aussi la position des braseros (en pixels d'art) pour animer leurs flammes.
// Portail de pierre : arche et piliers. L'intérieur (tourbillon) est dessiné à part, animé.
let portalCache = null;
export function portalSprite() {
  if (portalCache) return portalCache;
  const W = 26, H = 30;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const stone = '#8a7a72', light = '#b0a296', dark = '#5a4c48', ink = '#24161e';
  const cx = 13, top = 12, R = 11;
  // arche : couronne entre R-3 et R
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let inStone = false, d;
    if (y <= top) { d = Math.hypot(x + 0.5 - cx, y + 0.5 - top); inStone = d <= R + 1 && d >= R - 3; }
    else inStone = (x >= cx - R - 1 && x <= cx - R + 3) || (x >= cx + R - 4 && x <= cx + R);
    if (!inStone) continue;
    let edge = false;
    if (y <= top) edge = d > R || d < R - 2;
    else edge = x === cx - R - 1 || x === cx - R + 3 || x === cx + R - 4 || x === cx + R || y === H - 1;
    g.fillStyle = edge ? ink : (x + y) % 7 === 0 ? dark : x < cx && (y < top || x === cx - R) ? light : stone;
    g.fillRect(x, y, 1, 1);
  }
  // clé de voûte et socles
  g.fillStyle = ink; g.fillRect(cx - 2, 0, 5, 4); g.fillStyle = '#ff9a3c'; g.fillRect(cx - 1, 1, 3, 2);
  g.fillStyle = ink; g.fillRect(cx - R - 2, H - 4, 7, 4); g.fillRect(cx + R - 5, H - 4, 7, 4);
  g.fillStyle = dark; g.fillRect(cx - R - 1, H - 3, 5, 2); g.fillRect(cx + R - 4, H - 3, 5, 2);
  portalCache = { c, w: W, h: H, inner: { x: cx, y: 17, rx: 8, ry: 13 } };
  return portalCache;
}

// Icônes de l'arbre (planche ChatGPT, 16 icônes de 64 px côte à côte).
export const TREE_ICONS = ['arrow', 'quiver', 'helmet', 'crystal', 'sword', 'lute', 'glove', 'eye', 'coinclock', 'firewisp', 'hourglass', 'horn', 'skull', 'needlebag', 'openbag', 'runebag'];
export const treeIcons = new Promise(ok => {
  const im = new Image();
  im.onload = () => ok(im); im.onerror = () => ok(null);
  im.src = 'assets/sprites/icones/arbre.png';
});
