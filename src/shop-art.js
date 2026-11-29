// Petits dessins provisoires de la boutique (16×16), en attendant la planche ChatGPT du vieux crapaud.
// Lettres : k contour, g verre, w reflet, L liquide, D liquide sombre, H liquide clair, puis couleurs fixes par dessin.
const MAPS = {
  flask: [
    '......kkkk......',
    '......kbbk......',
    '......kbbk......',
    '.......kk.......',
    '......kggk......',
    '.....kgwgk......',
    '....kgwggggk....',
    '...kgHHLLLLLk...',
    '..kgHLLLLLLLDk..',
    '..kgHLLLLLLLDk..',
    '..kgLLLLLLLLDk..',
    '..kgLLLLLLLDDk..',
    '...kLLLLLLDDk...',
    '....kDDDDDDk....',
    '.....kkkkkk.....',
    '................'],
  bell: [
    '.......kk.......',
    '......kyyk......',
    '......kkkk......',
    '.....kyYYyk.....',
    '....kyYwYYyk....',
    '....kyYwYYyk....',
    '....kyYYYYyk....',
    '...kyYYYYYYyk...',
    '...kyYYYYYYyk...',
    '..kyYYYYYYYYyk..',
    '..kyyyyyyyyyyk..',
    '..kkkkkkkkkkkk..',
    '......kyyk......',
    '.......kk.......',
    '................',
    '................'],
  crown: [
    '................',
    '................',
    '..k....k....k...',
    '.kYk..kYk..kYk..',
    '.kYYk.kYk.kYYk..',
    '.kYYYkYYYkYYYk..',
    '.kYrYYYbYYYrYk..',
    '.kYYYYYYYYYYYk..',
    '.kyyyyyyyyyyyk..',
    '.kkkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................'],
  lantern: [
    '.......kk.......',
    '......k..k......',
    '.....kkkkkk.....',
    '....kyyyyyyk....',
    '....kgYYYYgk....',
    '....kgYwYYgk....',
    '....kgYYYYgk....',
    '....kgYYYYgk....',
    '....kgYYYYgk....',
    '....kyyyyyyk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................'],
  honey: [
    '................',
    '....kkkkkkkk....',
    '...kccccccccK...',
    '....kkkkkkkk....',
    '...kYYYYYYYYk...',
    '..kYwYYYYYYYyk..',
    '..kYwYYYYYYYyk..',
    '..kYYYYYYYYYyk..',
    '..kyyyyyyyyyyk..',
    '..kYYYYYYYYYyk..',
    '..kYYYYYYYYYyk..',
    '...kyyyyyyyyk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................'],
  key: [
    '................',
    '....kkkk........',
    '...kYYYYk.......',
    '..kYwkkYYk......',
    '..kYk..kYk......',
    '..kYk..kYk......',
    '..kYYkkYyk......',
    '...kYyyykk......',
    '....kkYYk.......',
    '.....kYYk.......',
    '.....kYYkkk.....',
    '.....kYYYYk.....',
    '.....kYYkk......',
    '.....kYYYYk.....',
    '.....kyykkk.....',
    '......kk........'],
  card: [
    '................',
    '...kkkkkkkkk....',
    '...kcccccccck...',
    '...kcBBBBBBck...',
    '...kcBwBBBBck...',
    '...kcBBBBBBck...',
    '...kcBBBBBBck...',
    '...kcBBBBBBck...',
    '...kccccccccK...',
    '...kcyyyyyyck...',
    '...kccccccccK...',
    '...kcyyyyyck....',
    '...kccccccccK...',
    '...kkkkkkkkkk...',
    '................',
    '................'],
  carrot: [
    '.........k.k.k..',
    '........kVkVkVk.',
    '.........kVVVk..',
    '........kkVVk...',
    '.......kOOkk....',
    '......kOwOOk....',
    '.....kOwOOok....',
    '.....kOOOok.....',
    '....kOOOok......',
    '....kOOok.......',
    '...kOOok........',
    '...kOok.........',
    '..kOok..........',
    '..kok...........',
    '..kk............',
    '................'],
};
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
const cache = {};
// Renvoie un canvas 16×16 ; color : couleur du liquide (potions)
export function shopArt(kind, color = '#e8743b') {
  const key = kind + color;
  if (cache[key]) return cache[key];
  const P = { k: '#1a1410', g: '#b9d3d8', w: '#ffffff', L: color, D: shade(color, 0.65), H: shade(color, 1.45), b: '#8a5a32',
    y: '#b8862a', Y: '#ffd246', r: '#e8463b', c: '#d9c7a3', K: '#1a1410', O: '#f08a2a', o: '#b5561a', V: '#5fbf4a', B: '#5fb8ff' };
  const m = MAPS[kind] || MAPS.flask, cv = document.createElement('canvas');
  cv.width = cv.height = 16;
  const g = cv.getContext('2d');
  m.forEach((row, y) => [...row].forEach((ch, x) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(x, y, 1, 1); } }));
  return (cache[key] = cv);
}

// ---------- Planche ChatGPT convertie (tools/assembler-boutique.py) ----------
// cases de 48 px : 0-11 articles de la boutique, 12-23 icônes d'interface
export const ICON = { menu: 12, map: 13, runs: 14, bug: 15, soundOn: 16, soundOff: 17, go: 18, quests: 19, shop: 20, cards: 21, skills: 22, key: 23 };
let sheet = null;
export const shopSheetReady = new Promise(ok => {
  const im = new Image();
  im.onload = () => { sheet = im; ok(im); };
  im.onerror = () => ok(null);
  im.src = 'assets/sprites/icones/boutique.png';
});
const cells = {};
// Canvas 48×48 de la case i (null tant que la planche n'est pas chargée)
export function shopIcon(i) {
  if (!sheet) return null;
  if (cells[i]) return cells[i];
  const c = document.createElement('canvas'); c.width = c.height = 48;
  c.getContext('2d').drawImage(sheet, i * 48, 0, 48, 48, 0, 0, 48, 48);
  return (cells[i] = c);
}
// Marchand : bande de 12 images (repos ×4, parle ×4, content ×4)
let merchant = null;
export const merchantReady = new Promise(ok => {
  const im = new Image();
  im.onload = () => { merchant = im; ok(im); };
  im.onerror = () => ok(null);
  im.src = 'assets/sprites/monstres/marchand.png';
});
export const merchantSheet = () => merchant;
