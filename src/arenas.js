// Antres des boss : une salle dessinée en pixel art pour chaque boss (thème de sa région).
// La salle est tracée une fois en basse résolution (1 pixel = 1 pixel d'art), comme la carte.
// Les lumières (braseros, cristaux, champignons…) et les particules sont animées à part dans render.js.
import { mix } from './sprites.js';

const INK = '#24161e';

// Bruit doux (valeurs entre 0 et 1) pour les sols naturels.
function hash(x, y, s) { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function noise(x, y, sc, s = 1) {
  const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const pick = (cols, v) => cols[Math.min(cols.length - 1, Math.floor(v * cols.length))];

// Dalles en quinconce (tw × th), joint « mortar », trois teintes.
function tiles(tw, th, mortar, cols, hi, glow) {
  return (x, y, rnd) => {
    const row = Math.floor(y / th), off = row % 2 ? Math.floor(tw / 2) : 0, col = Math.floor((x + off) / tw);
    if (y % th === 0 || (x + off) % tw === 0) {
      if (!glow) return mortar;
      const n = noise(x, y, 10, 11);   // la lave affleure entre les dalles par endroits
      return n > 0.72 ? glow[1] : n > 0.6 ? glow[0] : mortar;
    }
    const v = ((row * 73 + col * 151) % 7) / 7;
    if (hi && y % th === 1 && rnd() < 0.25) return hi;
    return v < 0.3 ? cols[0] : v < 0.7 ? cols[1] : cols[2];
  };
}

const CRYPT = tiles(12, 8, '#2a2a32', ['#56565f', '#4e4e58', '#5e5e68'], '#6c6c76');
const ICE = tiles(15, 9, '#7aa8c8', ['#9cc6e2', '#a6cee8', '#92bedc']);

// ---------- Les dix thèmes ----------
// rock : roche hors de la salle [fond, grain clair, grain sombre] ; boulder : rochers posés autour.
// wall : rebord [haut, bas] ; floor(x, y, rnd) → couleur ; pool : mares des coins [bord, liseré, milieu, cœur, éclat].
// ring : cercle central [trait, runes] ; cracks : fissures [ombre, couleur, éclat] ; props : décor en plus.
// light : sources de lumière animées (kind, socle, flamme, halo) ; fx : particules ; bg : couleur hors carte ; glow : lucioles.
export const ARENA_THEMES = {
  clairiere: {   // Antre du Brasier : la salle de lave d'origine
    bg: '#1a0f12', glow: 'rgba(255,150,70,.7)', fx: 'embers', ring: ['#7a3a2a', '#c0582c'],
    rock: ['#2a1a1e', '#33202a', '#211418'], boulder: '#4a3438', wall: ['#5c4448', INK],
    floor: tiles(9, 6, '#33242a', ['#5a4446', '#4e3a3c', '#634b4a'], '#6e5654'),
    pool: [INK, '#e0461e', '#ff7a2c', '#ffd25a', '#fff0b0'], cracks: [INK, '#ff7a2c', '#ffd25a'],
    light: { kind: 'brazier', stone: ['#6e5654', '#8a7068', '#4a3438', '#8a5a3a'], flame: ['#fff0b0', '#ffb040', '#e0461e'], halo: '255,150,60' },
  },
  marais: {   // Mare de la Reine : vase moussue, mares à nénuphars, feux follets
    bg: '#10180f', glow: 'rgba(200,240,120,.7)', fx: 'fireflies', ring: ['#2e4226', '#9ad060'],
    rock: ['#1e2a1a', '#26341f', '#172014'], boulder: '#3e4c34', wall: ['#4a5c3a', '#141c10'],
    floor: (x, y, rnd) => {
      const n = noise(x, y, 9, 2), m = noise(x, y, 3, 5);
      if (n < 0.22) return m < 0.5 ? '#36503e' : '#3e5a46';                       // flaques d'eau dormante
      if (rnd() < 0.015) return '#86a058';                                          // brins d'herbe
      return pick(['#3e4c2e', '#46562f', '#4e5e34', '#58683a'], n * 0.6 + m * 0.4);
    },
    pool: ['#141c10', '#2e5a4a', '#3a6a58', '#4a7a68', '#a8d0b0'], cracks: null, props: 'swamp',
    light: { kind: 'wisp', stone: ['#5a4a32', '#7a6444', '#3a2e1e', '#4a3a24'], flame: ['#f0ffc8', '#b0e060', '#4a9a30'], halo: '170,230,90' },
  },
  automne: {   // Champ de l'Épouvantail : sillons de terre, paille, citrouilles-lanternes
    bg: '#1e140c', glow: 'rgba(255,190,90,.6)', fx: 'leaves', ring: ['#e0b860', '#e07a2a'],
    rock: ['#3a2a1a', '#46321e', '#2e2014'], boulder: '#6a5030', wall: ['#c8a050', '#4a2e16'],
    floor: (x, y, rnd) => {
      const n = noise(x, y, 7, 3), row = (y + Math.round(Math.sin(x * 0.05) * 2)) % 7;
      if (row === 0) return '#5e3e22';                                              // sillon
      if (row === 1) return '#9a7040';
      if (rnd() < 0.02) return rnd() < 0.5 ? '#e0c070' : '#c89a48';                 // paille
      return pick(['#7a5430', '#845c34', '#8e6438'], n);
    },
    pool: null, cracks: null, props: 'pumpkins',
    light: { kind: 'pumpkin', stone: ['#6a4a2a', '#8a6438', '#4a321c', '#5a3e22'], flame: ['#fff0b0', '#ffc040', '#e07a2a'], halo: '255,170,60' },
  },
  gel: {   // Grotte du Yéti : dalles de glace, mares gelées, cristaux bleus
    bg: '#0e1622', glow: 'rgba(220,240,255,.8)', fx: 'snow', ring: ['#6a98c0', '#e8f6ff'],
    rock: ['#2a3648', '#34425a', '#222c3c'], boulder: '#c8d8e8', wall: ['#e8f0f8', '#2a3648'],
    floor: (x, y, rnd) => {
      const f = ICE(x, y, rnd);
      if (f === '#7aa8c8') return f;
      return (x + y * 2) % 31 === 0 && noise(x, y, 11, 4) > 0.62 ? '#d4ecfa' : f;   // reflets
    },
    pool: ['#2a3a50', '#e8f6ff', '#7ac0e8', '#a8dcf8', '#ffffff'], cracks: ['#5a88b0', '#e8f6ff', '#ffffff'], props: 'icicles',
    light: { kind: 'crystal', stone: ['#5a6a80', '#7a8aa0', '#3a4a60', '#a8dcf8'], flame: ['#ffffff', '#a8dcf8', '#5aa8e0'], halo: '140,200,255' },
  },
  desert: {   // Nid du Scorpion : sable ondulé, sables mouvants, os, torches
    bg: '#1e120a', glow: 'rgba(255,220,150,.55)', fx: 'sand', ring: ['#9a6a3a', '#ffd070'],
    rock: ['#6a4228', '#7a4e30', '#5a3620'], boulder: '#a07050', wall: ['#c89058', '#4a2a16'],
    floor: (x, y, rnd) => {
      const n = noise(x, y, 14, 6), w = Math.sin(x * 0.18 + y * 0.55 + n * 6);
      if (w > 0.86) return '#b8803e';                                               // crêtes des rides
      if (w > 0.7) return '#e8c088';
      if (rnd() < 0.01) return '#f0d8a0';
      return pick(['#c89050', '#d09a58', '#d8a868'], n);
    },
    pool: ['#4a2a16', '#a8743a', '#c08a4a', '#d8a868', '#f0d8a0'], cracks: ['#8a5a34', '#b07848', '#b07848'], props: 'bones',
    light: { kind: 'torch', stone: ['#6a4a30', '#8a6440', '#4a3020', '#3a2414'], flame: ['#fff0b0', '#ffb040', '#e0461e'], halo: '255,170,80' },
  },
  grotte: {   // Cœur de la géode : pierre violette, amas de cristaux, veines lumineuses
    bg: '#0c0814', glow: 'rgba(200,160,255,.7)', fx: 'sparkles', ring: ['#5a3a90', '#e0c0ff'],
    rock: ['#1c1428', '#241a34', '#140e1e'], boulder: '#4a3a68', wall: ['#6a5a88', '#120c1e'],
    floor: tiles(11, 7, '#2a2240', ['#4a4060', '#423858', '#54486c'], '#625680'),
    pool: null, cracks: ['#120c1e', '#b48cff', '#e0c0ff'], props: 'crystals',
    light: { kind: 'crystal', stone: ['#3a2e50', '#5a4a78', '#241a34', '#b48cff'], flame: ['#ffffff', '#e0c0ff', '#9a6aff'], halo: '180,130,255' },
  },
  lumi: {   // Trône moussu : mousse sombre, mares luisantes, champignons géants
    bg: '#060e0e', glow: 'rgba(127,255,208,.8)', fx: 'spores', ring: ['#1a3a34', '#7fffd0'],
    rock: ['#0e1e1e', '#142828', '#0a1616'], boulder: '#2a4a48', wall: ['#346058', '#081212'],
    floor: (x, y, rnd) => {
      const n = noise(x, y, 8, 7), m = noise(x, y, 2.5, 8);
      if (rnd() < 0.004) return rnd() < 0.5 ? '#7fffd0' : '#d0ff80';                // mousse qui luit
      return pick(['#1e3a38', '#24423e', '#2a4a46', '#30544c'], n * 0.7 + m * 0.3);
    },
    pool: ['#081212', '#40c0a0', '#2a8a80', '#7fffd0', '#e0fff0'], cracks: ['#081212', '#2a8a70', '#7fffd0'], props: 'mushrooms',
    light: { kind: 'mushroom', stone: ['#5a3a70', '#8a5aa0', '#3a2448', '#e0e8d0'], flame: ['#ffffff', '#7fffd0', '#40c0a0'], halo: '110,255,200' },
  },
  enfers: {   // Trône de lave : obsidienne aux joints rougeoyants, cornes et os, flammes pourpres
    bg: '#0e0606', glow: 'rgba(255,90,60,.75)', fx: 'embers', ring: ['#a02a1a', '#ffd246'],
    rock: ['#1a0a0a', '#240e0e', '#120606'], boulder: '#3a1e1e', wall: ['#4a2424', '#0e0606'],
    floor: tiles(10, 7, '#140808', ['#2a1a1e', '#241418', '#32201f'], '#3e2a2a', ['#8a1a10', '#ff6a20']),
    pool: ['#0e0606', '#c8281a', '#ff5a20', '#ffb030', '#fff0b0'], cracks: ['#0e0606', '#ff5a20', '#ffd25a'], props: 'horns',
    light: { kind: 'brazier', stone: ['#3a2a2a', '#5a4040', '#241818', '#a02a1a'], flame: ['#ffe0ff', '#e070ff', '#a01a8a'], halo: '220,90,255' },
  },
  ciel: {   // Aire du Griffon : île de marbre dans le ciel, nuages, nid de branches
    bg: '#78b8e8', glow: 'rgba(255,255,255,.8)', fx: 'wind', ring: ['#8a6a40', '#ffe8a0'], sky: true,
    rock: ['#88c8f0', '#94d0f4', '#7cc0ec'], boulder: '#ffffff', wall: ['#ffffff', '#8aa8c4'],
    floor: tiles(13, 8, '#aeaec4', ['#e2e2ee', '#d8d8e6', '#cecede'], '#f0f0f8'),
    pool: null, cracks: ['#b8b8cc', '#e8c870', '#ffe8a0'], props: 'nest',
    light: { kind: 'orb', stone: ['#e0e0e8', '#ffffff', '#b8b8cc', '#e8c870'], flame: ['#ffffff', '#ffe8a0', '#f0c060'], halo: '255,235,160' },
  },
  neant: {   // Fond du sac : la toile du sac, ses coutures, des trous qui donnent sur le vide
    bg: '#06030c', glow: 'rgba(180,140,255,.8)', fx: 'stars', ring: ['#d8c0a0', '#b48cff'], space: true,
    rock: ['#0a0614', '#100a1e', '#06030c'], boulder: null, wall: ['#7a5a6a', '#1a1024'],
    floor: (x, y, rnd) => {
      const n = noise(x, y, 16, 9), weave = (x + (y % 2)) % 2;
      return weave ? (n < 0.5 ? '#5a4050' : '#664a5a') : (n < 0.5 ? '#4e3646' : '#5a4050');
    },
    pool: ['#000000', '#6040c0', '#2a1a40', '#0a0614', '#b48cff'], cracks: ['#0a0614', '#6040c0', '#b48cff'], props: 'void',
    light: { kind: 'orb', stone: ['#3a2a4a', '#5a4070', '#1a1024', '#b48cff'], flame: ['#ffffff', '#d0b0ff', '#8a5aff'], halo: '170,120,255' },
  },
  // ---------- Salles de donjon (tirées au sort à chaque clé) ----------
  crypte: {   // Crypte : dalles grises moussues, tombes et crânes, flammes de cierges spectrales
    name: 'Crypte', bg: '#0c0c10', glow: 'rgba(160,255,210,.55)', fx: 'dust', ring: ['#2a2a32', '#80e0c0'],
    rock: ['#18181e', '#202028', '#121216'], boulder: '#3a3a44', wall: ['#6a6a76', '#141418'],
    floor: (x, y, rnd) => {
      const f = CRYPT(x, y, rnd);
      return f !== '#2a2a32' && noise(x, y, 9, 12) > 0.74 ? (rnd() < 0.5 ? '#4a5a44' : '#52624a') : f;   // mousse entre les dalles
    },
    pool: null, cracks: ['#141418', '#3a3a44', '#3a3a44'], props: 'tombs',
    light: { kind: 'torch', stone: ['#8a8a94', '#b0b0ba', '#5a5a64', '#d8d0b8'], flame: ['#e8fff4', '#80e0c0', '#2a8a70'], halo: '120,230,190' },
  },
  bibliotheque: {   // Bibliothèque : parquet, étagères de grimoires, tapis rond, chandelles, pages qui volent
    name: 'Bibliothèque', bg: '#140c08', glow: 'rgba(255,220,150,.55)', fx: 'pages', ring: ['#7a2a2a', '#e8c060'], carpet: ['#8a2a2a', '#a83a34', '#e8c060'],
    rock: ['#2a1c14', '#34241a', '#22160e'], boulder: null, wall: ['#7a5232', '#1e140c'],
    floor: (x, y, rnd) => {
      const row = Math.floor(y / 5), off = (row * 7) % 18;
      if (y % 5 === 0 || (x + off) % 18 === 0) return '#3e2816';
      return pick(['#6a4628', '#74502e', '#7e5832'], hash(Math.floor((x + off) / 18), row, 13));
    },
    pool: null, cracks: null, props: 'shelves',
    light: { kind: 'torch', stone: ['#8a6a30', '#c8a050', '#5a4020', '#f0e6d0'], flame: ['#fff8d0', '#ffd060', '#e08a2a'], halo: '255,200,110' },
  },
  tresor: {   // Salle du trésor : dalles rouges serties d'or, tas de pièces et coffres, braseros dorés
    name: 'Salle du trésor', bg: '#140a06', glow: 'rgba(255,220,90,.75)', fx: 'gold', ring: ['#a07820', '#ffe070'],
    rock: ['#2a1a10', '#342214', '#22140c'], boulder: null, wall: ['#c8a040', '#2a1a10'],
    floor: tiles(10, 10, '#4a2414', ['#6a2a2a', '#622626', '#723030'], '#7e3a36', ['#a07820', '#ffd040']),
    pool: null, cracks: null, props: 'hoard',
    light: { kind: 'brazier', stone: ['#a07820', '#ffe070', '#6a4a10', '#ffe070'], flame: ['#fff8c0', '#ffd040', '#e08a20'], halo: '255,200,70' },
  },
};
export const DUNGEON_ROOMS = ['crypte', 'bibliotheque', 'tresor'];
export function arenaTheme(zone) {
  return ARENA_THEMES[zone && (zone.lairTheme || String(zone.id).replace(/2$/, ''))] || ARENA_THEMES.clairiere;   // « marais2 » (niveau II) : même antre
}

// Petit rocher arrondi cerné (comme sur la carte).
function blob(g, x, y, r, col) {
  const light = mix(col, 0.3), dark = mix(col, -0.35);
  g.fillStyle = 'rgba(0,0,0,.2)';
  for (let xx = -r; xx <= r; xx++) g.fillRect(x + xx, y + Math.round(r * 0.7) + 1, 1, 1);
  for (let yy = -r; yy <= r; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
    const d = (xx * xx) / ((r + 1) * (r + 1)) + (yy * yy) / (r * r * 0.6);
    if (d > 1) continue;
    g.fillStyle = d > 0.62 ? INK : yy < -r * 0.2 && xx < 0 ? light : yy > r * 0.2 ? dark : col;
    g.fillRect(x + xx, y + yy, 1, 1);
  }
}
// Mare ovale à bord ondulé : [bord, liseré, milieu, cœur, éclat].
function pool(g, x0, y0, r, P, rnd) {
  for (let yy = -r; yy <= r; yy++) for (let xx = -r * 1.5; xx <= r * 1.5; xx++) {
    const d = (xx * xx) / (r * r * 2.25) + (yy * yy) / (r * r);
    const wob = 1 + Math.sin(Math.atan2(yy, xx) * 5 + x0) * 0.1;
    if (d > wob) continue;
    g.fillStyle = d > wob - 0.15 ? P[0] : d > wob - 0.35 ? P[1] : rnd() < 0.08 ? P[4] : d < 0.3 ? P[3] : P[2];
    g.fillRect(Math.round(x0 + xx), Math.round(y0 + yy), 1, 1);
  }
}
// Pixel art à partir de lignes de texte (une lettre = une couleur).
function stamp(g, x, y, rows, pal) {
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const ch = rows[j][i]; if (ch === '.' || !pal[ch]) continue;
    g.fillStyle = pal[ch]; g.fillRect(Math.round(x - rows[j].length / 2) + i, Math.round(y - rows.length) + j, 1, 1);
  }
}
const PUMPKIN = ['...g...', '..OgO..', '.OoooO.', 'OoyooyO', 'OoooooO', 'OoyyyoO', '.OoooO.', '..OOO..'];
const PUMPKIN_P = { O: INK, o: '#e07a2a', y: '#3a1a0a', g: '#5a7a30' };
const SHROOM = ['..OOOO..', '.OrrwrO.', 'OrwrrrrO', 'OrrrrwrO', '.OOOOOO.', '..OssO..', '..OssO..', '.OOOOOO.'];
const CRYSTAL = ['..O..', '.OwO.', '.OlO.', 'OlwmO', 'OlmmO', 'OlmmO', 'OOOOO'];
const BONE = ['O.....O', 'wO...Ow', '.OwwwO.', 'wO...Ow', 'O.....O'];
const TOMB = ['.OOOO.', 'OllssO', 'OlsssO', 'OsdsdO', 'OssssO', 'OssssO', 'OOOOOO'];
const SKULL = ['.OOO.', 'OwwwO', 'OOwOO', '.OwO.'];
const CHEST = ['.OOOOOOO.', 'OlllllllO', 'ObbbybbbO', 'OOOOyOOOO', 'ObbbbbbbO', 'ObbbbbbbO', 'OOOOOOOOO'];
const HORN = ['O....', 'wO...', 'OwO..', '.OwO.', '.OwwO', '..OwO', '..OOO'];

// Décors propres à chaque thème, posés sur le pourtour (hors du sol de combat ou en bordure).
function props(g, kind, w, h, inFloor, rnd, T) {
  const spots = (n, k = 1.06) => {   // points autour de la salle, hors du sol
    const out = [];
    for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) {
      const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
      if (!inFloor(x, y, k) && y > 6) { out.push([x, y]); i++; }
    }
    return out;
  };
  if (kind === 'pumpkins') {
    for (const [x, y] of spots(46)) stamp(g, x, y, rnd() < 0.3 ? PUMPKIN.slice(1) : PUMPKIN, PUMPKIN_P);
    for (const [x, y] of spots(60)) { g.fillStyle = rnd() < 0.5 ? '#c84a2a' : '#e0a040'; g.fillRect(x, y, 2, 1); }
  } else if (kind === 'swamp') {
    for (const [x, y] of spots(40)) {   // roseaux et massettes
      const hh = 4 + Math.floor(rnd() * 5);
      g.fillStyle = '#5a7a3a'; g.fillRect(x, y - hh, 1, hh); g.fillRect(x + 2, y - hh + 2, 1, hh - 2);
      g.fillStyle = '#6a4a2a'; g.fillRect(x, y - hh - 2, 1, 2);
    }
  } else if (kind === 'icicles') {
    for (const [x, y] of spots(24)) blob(g, x, y, 2 + Math.floor(rnd() * 3), '#e8f0f8');
    for (const [x, y] of spots(16)) stamp(g, x, y, CRYSTAL, { O: '#2a3a50', w: '#ffffff', l: '#a8dcf8', m: '#6ab0e0' });
  } else if (kind === 'bones') {
    for (const [x, y] of spots(22)) stamp(g, x, y, BONE, { O: '#4a2a16', w: '#f0e6d0' });
    for (const [x, y] of spots(14)) { g.fillStyle = '#5a7a30'; g.fillRect(x, y - 4, 2, 5); g.fillRect(x - 2, y - 2, 2, 1); g.fillRect(x + 2, y - 3, 2, 1); }   // cactus
  } else if (kind === 'crystals') {
    for (const [x, y] of spots(40)) stamp(g, x, y, CRYSTAL, rnd() < 0.5
      ? { O: '#120c1e', w: '#ffffff', l: '#e0c0ff', m: '#9a6aff' } : { O: '#120c1e', w: '#ffffff', l: '#a0e8ff', m: '#4a9ad8' });
  } else if (kind === 'mushrooms') {
    for (const [x, y] of spots(36)) stamp(g, x, y, SHROOM, rnd() < 0.5
      ? { O: '#081212', r: '#40c0a0', w: '#d0ffe8', s: '#e0e8d0' } : { O: '#081212', r: '#8a5aa0', w: '#e0c0ff', s: '#e0e8d0' });
  } else if (kind === 'horns') {
    for (const [x, y] of spots(24)) stamp(g, x, y, rnd() < 0.5 ? HORN : HORN.map(r => [...r].reverse().join('')), { O: '#0e0606', w: '#d8c8b0' });
    for (const [x, y] of spots(12)) stamp(g, x, y, BONE, { O: '#0e0606', w: '#d8c8b0' });
  } else if (kind === 'nest') {
    for (const [x, y] of spots(30, 1.1)) blob(g, x, y, 3 + Math.floor(rnd() * 5), '#ffffff');   // nuages
  } else if (kind === 'tombs') {
    for (const [x, y] of spots(26)) stamp(g, x, y, TOMB, { O: '#121216', s: '#7a7a86', l: '#9a9aa6', d: '#4a4a54' });
    for (const [x, y] of spots(20)) stamp(g, x, y, SKULL, { O: '#121216', w: '#e8e0d0' });
    for (const [x, y] of spots(14)) stamp(g, x, y, BONE, { O: '#121216', w: '#d8d0c0' });
  } else if (kind === 'shelves') {
    for (const [x, y] of spots(34, 1.08)) {   // étagères de grimoires aux dos colorés
      const sw = 10 + Math.floor(rnd() * 6);
      g.fillStyle = INK; g.fillRect(x - 1, y - 13, sw + 2, 14);
      g.fillStyle = '#5a3a1e'; g.fillRect(x, y - 12, sw, 12);
      for (const sy of [y - 11, y - 5]) for (let bx = x + 1; bx < x + sw - 1; bx++) {
        if (rnd() < 0.15) continue;
        const hh = 4 + (rnd() < 0.3 ? 0 : 1);
        g.fillStyle = ['#8a2a2a', '#2a4a8a', '#3a6a3a', '#a07820', '#6a3a7a'][Math.floor(rnd() * 5)]; g.fillRect(bx, sy + 5 - hh, 1, hh);
      }
      g.fillStyle = '#8a6438'; g.fillRect(x, y - 6, sw, 1); g.fillRect(x, y - 1, sw, 1);
    }
  } else if (kind === 'hoard') {
    for (const [x, y] of spots(30)) {   // tas de pièces
      const r = 2 + Math.floor(rnd() * 4);
      blob(g, x, y, r, '#e8b830');
      for (let k = 0; k < r * 2; k++) { g.fillStyle = rnd() < 0.3 ? '#fff8c0' : '#ffe070'; g.fillRect(x + Math.round((rnd() - 0.5) * r * 2), y + Math.round((rnd() - 0.6) * r), 1, 1); }
    }
    for (const [x, y] of spots(12)) stamp(g, x, y, CHEST, { O: INK, b: '#8a4a20', l: '#b0683a', y: '#ffd040' });
  } else if (kind === 'void') {
    for (let i = 0; i < (w * h) / 90; i++) {   // étoiles du vide
      const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
      if (inFloor(x, y, 1.05)) continue;
      g.fillStyle = rnd() < 0.2 ? '#ffffff' : rnd() < 0.5 ? '#b48cff' : '#4a3a7a'; g.fillRect(x, y, 1, 1);
    }
  }
}

// Décors peints (images ChatGPT converties) : assets/sprites/antres/<thème>.png. Sans image, la salle est dessinée en code.
// Ajouter ici le thème quand son image est prête, avec ses lueurs animées
// (position en fractions de l'image : braseros, lanternes, cristaux… ; 1 = lueur douce).
const PAINTED = {
  clairiere: [[0.221, 0.12], [0.397, 0.11], [0.613, 0.11], [0.79, 0.12], [0.07, 0.2], [0.93, 0.2], [0.04, 0.9], [0.96, 0.9]],
  marais: [[0.229, 0.14], [0.519, 0.1], [0.778, 0.14]],
  automne: [[0.127, 0.19], [0.819, 0.175], [0.861, 0.197], [0.077, 0.87], [0.906, 0.877]],
  gel: [[0.245, 0.16], [0.598, 0.165], [0.036, 0.23], [0.963, 0.22], [0.039, 0.85], [0.963, 0.84]],
  desert: [[0.254, 0.045], [0.745, 0.05]],
  grotte: [[0.138, 0.17], [0.885, 0.11], [0.042, 0.6], [0.98, 0.6], [0.054, 0.8], [0.933, 0.78], [0.33, 0.2], [0.67, 0.2]],
  lumi: [[0.066, 0.1], [0.622, 0.06], [0.825, 0.07], [0.969, 0.18], [0.036, 0.75], [0.957, 0.8], [0.168, 0.26]],
  enfers: [[0.151, 0.197], [0.281, 0.149], [0.718, 0.149], [0.848, 0.197]],
  ciel: [],
  neant: [[0.09, 0.13], [0.915, 0.12]],
  crypte: [[0.362, 0.1], [0.637, 0.1], [0.018, 0.33], [0.972, 0.335], [0.051, 0.77], [0.948, 0.78]],
  bibliotheque: [[0.12, 0.075], [0.879, 0.075], [0.054, 0.69]],
  tresor: [[0.35, 0.13], [0.649, 0.13], [0.021, 0.3], [0.972, 0.31], [0.033, 0.7], [0.963, 0.71]],
};
export const ARENA_IMAGES = {};
export const arenaImagesReady = Promise.all(Object.keys(PAINTED).map(id => new Promise(ok => {
  const im = new Image();
  im.onload = () => { ARENA_IMAGES[id] = im; ok(); }; im.onerror = () => ok();
  im.src = `assets/sprites/antres/${id}.png`;
})));
function paintedArena(w, h, T, im, lights) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const k = Math.max(w / im.width, h / im.height), dw = Math.ceil(im.width * k), dh = Math.ceil(im.height * k);   // couvre toute la salle
  g.drawImage(im, Math.floor((w - dw) / 2), Math.floor((h - dh) / 2), dw, dh);
  const cx = w / 2, cy = h * 0.52, braziers = lights.map(([x, y]) => ({ x: Math.round((w - dw) / 2 + x * dw), y: Math.round((h - dh) / 2 + y * dh), soft: true }));
  return { c, braziers, center: { x: cx, y: cy }, theme: T, painted: true };
}

export function buildArena(w, h, zone, seed = 23) {
  const T = arenaTheme(zone);
  const id = Object.keys(ARENA_THEMES).find(k => ARENA_THEMES[k] === T);
  if (ARENA_IMAGES[id]) return paintedArena(w, h, T, ARENA_IMAGES[id], PAINTED[id]);
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const cx = w / 2, cy = h * 0.52, rx = w * 0.45, ry = h * 0.42;
  const inFloor = (x, y, k = 1) => ((x - cx) / (rx * k)) ** 2 + ((y - cy) / (ry * k)) ** 2 <= 1;
  // fond autour de la salle : roche, ciel ou vide
  if (T.sky) {
    for (let y = 0; y < h; y++) { g.fillStyle = mix('#78b8e8', 0.35 * y / h); g.fillRect(0, y, w, 1); }
  } else {
    g.fillStyle = T.rock[0]; g.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 30; i++) { g.fillStyle = rnd() < 0.5 ? T.rock[1] : T.rock[2]; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + (rnd() < 0.3), 1); }
  }
  if (T.boulder && !T.sky) for (let i = 0; i < (w * h) / 1400; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
    if (!inFloor(x, y, 1.12)) blob(g, x, y, 2 + Math.floor(rnd() * 4), T.boulder);
  }
  // mares dans les coins
  if (T.pool) {
    pool(g, w * 0.08, h * 0.12, Math.round(h * 0.07), T.pool, rnd); pool(g, w * 0.93, h * 0.14, Math.round(h * 0.06), T.pool, rnd);
    pool(g, w * 0.06, h * 0.9, Math.round(h * 0.06), T.pool, rnd); pool(g, w * 0.95, h * 0.88, Math.round(h * 0.07), T.pool, rnd);
  }
  if (T.props) props(g, T.props, w, h, inFloor, rnd, T);
  // île céleste : le dessous de l'île, en roche claire, qui pend sous le sol
  if (T.sky) for (let x = 0; x < w; x++) {
    const dx = (x - cx) / rx; if (Math.abs(dx) > 1) continue;
    const top = cy + ry * Math.sqrt(1 - dx * dx), depth = Math.round((1 - dx * dx) * h * 0.1 + Math.sin(x * 0.7) * 2);
    for (let y = Math.floor(top); y < Math.min(h, top + depth); y++) { g.fillStyle = y > top + depth - 2 ? INK : (x + y) % 5 ? '#a8a8bc' : '#8a8aa0'; g.fillRect(x, y, 1, 1); }
  }
  // rebord puis sol de la salle
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inFloor(x, y, 1.04)) continue;
    if (!inFloor(x, y)) {
      let col = y < cy ? T.wall[0] : T.wall[1];
      if (T.space && y < cy && (x % 4 === 0)) col = '#d8c0a0';   // couture du fond du sac
      g.fillStyle = col; g.fillRect(x, y, 1, 1); continue;
    }
    g.fillStyle = T.floor(x, y, rnd); g.fillRect(x, y, 1, 1);
  }
  // fond du sac : pièces de tissu recousues
  if (T.space) for (let k = 0; k < 9; k++) {
    const pw = 12 + Math.floor(rnd() * 12), ph = 7 + Math.floor(rnd() * 7);
    const x0 = Math.round(cx + (rnd() - 0.5) * rx * 1.5 - pw / 2), y0 = Math.round(cy + (rnd() - 0.5) * ry * 1.5 - ph / 2);
    if (!inFloor(x0, y0, 0.92) || !inFloor(x0 + pw, y0 + ph, 0.92)) continue;
    const col = rnd() < 0.5 ? '#6e5262' : '#47323f';
    for (let y = y0; y <= y0 + ph; y++) for (let x = x0; x <= x0 + pw; x++) {
      const edge = x === x0 || x === x0 + pw || y === y0 || y === y0 + ph, seam = x === x0 + 1 || x === x0 + pw - 1 || y === y0 + 1 || y === y0 + ph - 1;
      g.fillStyle = edge ? '#2e1f2a' : seam && (x + y) % 3 === 0 ? '#d8c0a0' : (x + y) % 2 ? col : mix(col, -0.08);
      g.fillRect(x, y, 1, 1);
    }
  }
  if (T.carpet) {   // tapis rond sous le cercle central
    const rr0 = Math.min(rx, ry) * 0.42;
    for (let y = Math.floor(cy - rr0 - 2); y <= cy + rr0 + 2; y++) for (let x = Math.floor(cx - rr0 * 1.4 - 3); x <= cx + rr0 * 1.4 + 3; x++) {
      const d = ((x - cx) / (rr0 * 1.4)) ** 2 + ((y - cy) / rr0) ** 2;
      if (d > 1.08) continue;
      g.fillStyle = d > 1 ? T.carpet[2] : d > 0.9 ? T.carpet[0] : Math.abs(Math.sqrt(d) - 0.6) < 0.03 ? T.carpet[2] : Math.sqrt(d) < 0.6 ? T.carpet[1] : T.carpet[0];
      g.fillRect(x, y, 1, 1);
    }
  }
  // cercle central (runes, nid, cercle de fées, couture…)
  const rr = Math.min(rx, ry) * 0.42;
  const [ringA, ringB] = T.ring;
  for (let a = 0; a < Math.PI * 2; a += 0.01) {
    if (T.space && Math.floor(a * 40) % 2) continue;   // points de couture
    g.fillStyle = ringA; g.fillRect(Math.round(cx + Math.cos(a) * rr * 1.4), Math.round(cy + Math.sin(a) * rr), 1, 1);
    if (T.props === 'nest') {   // nid de branches : couronne épaisse et irrégulière
      for (let k = 1; k < 5; k++) if (hash(Math.round(a * 100), k, 3) < 0.6) {
        g.fillStyle = k % 2 ? '#a07a48' : '#6a4a2a'; g.fillRect(Math.round(cx + Math.cos(a) * (rr * 1.4 - k)), Math.round(cy + Math.sin(a) * (rr - k * 0.7)), 1, 1);
      }
    } else g.fillRect(Math.round(cx + Math.cos(a) * (rr * 1.4 - 5)), Math.round(cy + Math.sin(a) * (rr - 4)), 1, 1);
  }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, x = Math.round(cx + Math.cos(a) * (rr * 1.4 - 2.5)), y = Math.round(cy + Math.sin(a) * (rr - 2));
    if (T.props === 'mushrooms') stamp(g, x, y + 3, SHROOM.slice(0, 7), { O: '#081212', r: i % 2 ? '#40c0a0' : '#8a5aa0', w: '#e0fff0', s: '#e0e8d0' });
    else if (T.props === 'pumpkins') stamp(g, x, y + 3, PUMPKIN, PUMPKIN_P);
    else if (T.props === 'nest') { g.fillStyle = '#ffe8a0'; g.fillRect(x - 1, y, 3, 1); g.fillStyle = '#ffffff'; g.fillRect(x, y - 1, 1, 1); }   // plumes
    else { g.fillStyle = ringB; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
  }
  // fissures (lave, glace, veines de cristal, déchirures du sac…)
  if (T.cracks) for (let k = 0; k < 9; k++) {
    let x = cx + (rnd() - 0.5) * rx * 1.6, y = cy + (rnd() - 0.5) * ry * 1.6, a = rnd() * 7;
    const n = 14 + Math.floor(rnd() * 22);
    for (let i = 0; i < n; i++) {
      if (!inFloor(x, y, 0.95)) break;
      g.fillStyle = T.cracks[0]; g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
      g.fillStyle = i % 5 === 2 ? T.cracks[2] : T.cracks[1]; g.fillRect(Math.round(x), Math.round(y), 1, 1);
      a += (rnd() - 0.5) * 1.2; x += Math.cos(a); y += Math.sin(a) * 0.7;
    }
  }
  // sources de lumière sur le pourtour (le haut de la salle seulement, pour ne pas gêner)
  const braziers = [], L = T.light, [st, stHi, stLo, trim] = L.stone;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i + 0.5) / 6 * Math.PI;
    const x = Math.round(cx + Math.cos(a) * rx * 0.97), y = Math.round(cy + Math.sin(a) * ry * 0.97);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 4, y + 3, 9, 2);
    if (L.kind === 'brazier') {
      g.fillStyle = INK; g.fillRect(x - 4, y - 4, 9, 8);
      g.fillStyle = st; g.fillRect(x - 3, y - 3, 7, 6);
      g.fillStyle = stHi; g.fillRect(x - 3, y - 3, 7, 1);
      g.fillStyle = stLo; g.fillRect(x - 3, y + 1, 7, 2);
      g.fillStyle = INK; g.fillRect(x - 5, y - 6, 11, 2);
      g.fillStyle = trim; g.fillRect(x - 4, y - 6, 9, 1);
      braziers.push({ x, y: y - 6 });
    } else if (L.kind === 'torch' || L.kind === 'wisp') {   // poteau de bois coiffé d'une coupelle
      g.fillStyle = INK; g.fillRect(x - 2, y - 10, 4, 14);
      g.fillStyle = st; g.fillRect(x - 1, y - 9, 2, 12);
      g.fillStyle = stHi; g.fillRect(x - 1, y - 9, 1, 12);
      g.fillStyle = INK; g.fillRect(x - 3, y - 12, 7, 3);
      g.fillStyle = trim; g.fillRect(x - 2, y - 11, 5, 1);
      braziers.push({ x, y: y - 12 });
    } else if (L.kind === 'pumpkin') {   // citrouille-lanterne sur une botte de paille
      g.fillStyle = INK; g.fillRect(x - 5, y - 3, 11, 6);
      g.fillStyle = '#c8a050'; g.fillRect(x - 4, y - 2, 9, 4);
      g.fillStyle = '#e0c070'; g.fillRect(x - 4, y - 2, 9, 1);
      g.fillStyle = '#8a6a30'; g.fillRect(x - 4, y, 9, 1);
      stamp(g, x + 0.5, y - 2, PUMPKIN, { ...PUMPKIN_P, y: '#ffd25a' });
      braziers.push({ x, y: y - 7, soft: true });
    } else if (L.kind === 'crystal') {   // grand cristal planté dans un socle
      g.fillStyle = INK; g.fillRect(x - 4, y - 1, 9, 4);
      g.fillStyle = st; g.fillRect(x - 3, y, 7, 2);
      stamp(g, x + 0.5, y, ['...O...', '..OwO..', '..OlO..', '.OlwmO.', '.OlmmO.', '.OlmmO.', 'OlwmmmO', 'OlmmmmO', 'OOOOOOO'],
        { O: INK, w: '#ffffff', l: L.flame[1], m: L.flame[2] });
      braziers.push({ x, y: y - 6, soft: true });
    } else if (L.kind === 'mushroom') {   // champignon géant lumineux
      stamp(g, x + 0.5, y + 2, ['..OOOOOO..', '.OrrwrrrO.', 'OrwrrrrwrO', 'OrrrrwrrrO', '.OOOOOOOO.', '...OssO...', '...OssO...', '...OssO...', '..OOOOOO..'],
        { O: INK, r: L.flame[2], w: L.flame[0], s: trim });
      braziers.push({ x, y: y - 5, soft: true });
    } else {   // orbe flottant au-dessus d'une colonne
      g.fillStyle = INK; g.fillRect(x - 3, y - 6, 7, 10);
      g.fillStyle = st; g.fillRect(x - 2, y - 5, 5, 8);
      g.fillStyle = stHi; g.fillRect(x - 2, y - 5, 1, 8);
      g.fillStyle = INK; g.fillRect(x - 4, y - 7, 9, 2);
      g.fillStyle = trim; g.fillRect(x - 3, y - 7, 7, 1);
      braziers.push({ x, y: y - 12, orb: true });
    }
  }
  return { c, braziers, center: { x: cx, y: cy }, theme: T };
}
