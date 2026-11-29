// Boutique du vieux crapaud : potions et appâts pour la prochaine expédition, reliques permanentes.
// Données dans save.shop ; l'onglet est dans shop-ui.js.
import { HERO_ORDER } from './data.js';

// ---------- Articles de l'étagère ----------
// type : 'potion' ou 'appat' (un de chaque actif par expédition, deux avec la Ceinture d'alchimiste).
// all : bonus pour chaque lignée ; st : bonus global ; bait : famille d'ennemis attirée ; k : prix (part du record).
export const ITEMS = {
  fury: { cell: 0, type: 'potion', name: 'Potion de rage', text: 'Dégâts +50 %', all: ['dmg', 50], k: 0.35, color: '#e8743b' },
  haste: { cell: 1, type: 'potion', name: 'Potion de vivacité', text: 'Vitesse d\'attaque +25 %', all: ['rate', 25], k: 0.35, color: '#7fd0ff' },
  gold: { cell: 2, type: 'potion', name: 'Élixir doré', text: 'Butin +40 %', st: ['gold', 40], k: 0.4, color: '#ffd246' },
  time: { cell: 3, type: 'potion', name: 'Élixir du sablier', text: '+15 s d\'expédition', st: ['time', 15], k: 0.3, color: '#e7d3a1' },
  slayer: { cell: 4, type: 'potion', name: 'Huile du tueur', text: 'Dégâts aux boss +60 %', all: ['boss', 60], k: 0.3, color: '#ff5e4d' },
  oil: { cell: 5, type: 'potion', name: 'Gant huilé', text: 'Gant +30 %', st: ['glove', 30], k: 0.2, color: '#9bf06b' },
  luck: { cell: 6, type: 'potion', name: 'Philtre du trèfle', text: 'Besaces +50 %', st: ['drop', 50], k: 0.3, color: '#5fe0a0' },
  lure: { cell: 7, type: 'appat', name: 'Lanterne à follets', text: 'Feux follets dorés ×2', st: ['goldWisp', 100], k: 0.25, icon: 'lantern' },
  bell: { cell: 8, type: 'appat', name: 'Cloche des surprises', text: 'Un événement de plus', events: 1, k: 0.3, icon: 'bell' },
  royal: { cell: 9, type: 'appat', name: 'Appât royal', text: 'Rois des élémentaires ×3', bait: 'king', k: 0.35, icon: 'crown', need: 'king' },
  puff: { cell: 10, type: 'appat', name: 'Miel gonflant', text: 'Boursouflés ×3', bait: 'puffer', k: 0.3, icon: 'honey', need: 'puffer' },
  carrot: { cell: 11, type: 'appat', name: 'Carotte dorée', text: 'Un lapin d\'or est sûr de passer', mvp: true, k: 0.45, icon: 'carrot', need: 'mvp' },
};
export const TYPE_NAME = { potion: 'Potion', appat: 'Appât' };
export const itemPrice = (save, id) => Math.max(40, Math.round((save.best || 0) * ITEMS[id].k / 10) * 10);

// ---------- Reliques ----------
// Permanentes. Trouvées au tirage (éclats) ; un doublon fait monter la relique (3 niveaux).
// Seules les reliques posées dans les emplacements de la vitrine agissent.
export const RELICS = {
  purse: { name: 'Bourse trouée', icon: 'purse', st: 'gold', v: [5, 10, 15], text: v => `Butin +${v} %` },
  fang: { name: 'Dent de dragonnet', icon: 'skull', all: 'boss', v: [8, 16, 25], text: v => `Dégâts aux boss +${v} %` },
  feather: { name: 'Plume de pie', icon: 'feather', st: 'glove', v: [6, 12, 20], text: v => `Gant +${v} %` },
  sand: { name: 'Sablier fêlé', icon: 'hourglass', st: 'time', v: [2, 4, 6], text: v => `+${v} s par expédition` },
  eye: { name: 'Œil de chat', icon: 'eye', all: 'crit', v: [2, 4, 6], text: v => `Critiques +${v} %` },
  coin: { name: 'Sou porte-bonheur', icon: 'coin', st: 'drop', v: [8, 16, 25], text: v => `Besaces +${v} %` },
  moon: { name: 'Lune de poche', icon: 'moon', st: 'goldWisp', v: [15, 30, 50], text: v => `Feux follets dorés +${v} %` },
  seal: { name: 'Sceau du crapaud', icon: 'seal', st: 'event', v: [10, 20, 30], text: v => `Événements +${v} %` },
  shard: { name: 'Aiguille d\'argent', icon: 'shard', st: 'tear', v: [10, 20, 30], text: v => `Déchirure +${v} %` },
  ring: { name: 'Anneau d\'acier', icon: 'ring', all: 'dmg', v: [5, 10, 15], text: v => `Dégâts +${v} %` },
  horn: { name: 'Corne de brume', icon: 'horn', st: 'aoe', v: [5, 10, 15], text: v => `Zones d'effet +${v} %` },
  crystal: { name: 'Larme figée', icon: 'crystal', st: 'coinLife', v: [1, 2, 3], text: v => `Les pièces restent +${v} s` },
};
export const RELIC_IDS = Object.keys(RELICS);
export const RELIC_MAX = 3;
export const relicSlots = level => (level.relics > 0 ? 2 + (level.vitrine || 0) : 0);
export const relicText = (id, lv) => RELICS[id].text(RELICS[id].v[Math.max(0, Math.min(RELIC_MAX, lv) - 1)]);
// Prix du tirage : monte avec le nombre de reliques déjà trouvées (niveaux compris)
export const relicPrice = save => { const s = shopOf(save); return 30 + 15 * Object.values(s.relics).reduce((a, b) => a + b, 0); };

// ---------- État ----------
export function shopOf(save) {
  if (!save.shop) save.shop = { day: -1, stock: [], sold: [], rerolls: 0, active: [], relics: {}, eq: [], news: 0 };
  return save.shop;
}
export const activeSlots = level => ({ potion: 1 + (level.belt > 0 ? 1 : 0), appat: 1 });
export const shelfSize = level => 3 + (level.shelf || 0);
// Relance : la première de chaque expédition est gratuite, puis 5, 10, 20… éclats
export const rerollPrice = save => { const n = shopOf(save).rerolls; return n === 0 ? 0 : 5 * Math.pow(2, n - 1); };

// families : familles d'ennemis présentes dans la région choisie (un appât royal n'a de sens que s'il y a des rois)
function draw(save, families) {
  const s = shopOf(save), n = shelfSize(save.level);
  const ok = id => !ITEMS[id].need || (families && families[ITEMS[id].need]);
  const pots = Object.keys(ITEMS).filter(id => ITEMS[id].type === 'potion').sort(() => Math.random() - 0.5);
  const baits = Object.keys(ITEMS).filter(id => ITEMS[id].type === 'appat' && ok(id)).sort(() => Math.random() - 0.5);
  // toujours au moins un appât, puis on mélange
  const out = [baits.shift(), ...pots.slice(0, 2)];
  const rest = [...pots.slice(2), ...baits].sort(() => Math.random() - 0.5);
  while (out.length < n && rest.length) out.push(rest.shift());
  s.stock = out.filter(Boolean); s.sold = [];
}
export function shopStock(save, families) {
  const s = shopOf(save);
  if (s.day !== save.expeditions) { draw(save, families); s.day = save.expeditions; s.rerolls = 0; }
  return s.stock;
}
export function reroll(save, families, shards) {
  const s = shopOf(save), price = rerollPrice(save);
  if (shards.get() < price) return false;
  shards.add(-price); s.rerolls++; draw(save, families);
  return true;
}
// Achat : l'article devient actif ; s'il n'y a plus de place pour ce type, le plus ancien est remplacé
export function buy(save, id) {
  const s = shopOf(save), it = ITEMS[id], cap = activeSlots(save.level)[it.type];
  const same = s.active.filter(a => ITEMS[a].type === it.type);
  if (same.length >= cap) s.active.splice(s.active.indexOf(same[0]), 1);
  s.active.push(id); s.sold.push(id);
}
// Tirage d'une relique : nouvelle ou doublon (niveau +1). Au maximum partout : rien à tirer.
export function drawRelic(save) {
  const s = shopOf(save);
  const pool = RELIC_IDS.filter(id => (s.relics[id] || 0) < RELIC_MAX);
  if (!pool.length) return null;
  const id = pool[Math.floor(Math.random() * pool.length)];
  s.relics[id] = (s.relics[id] || 0) + 1;
  const isNew = s.relics[id] === 1;
  if (isNew) { s.news++; if (s.eq.length < relicSlots(save.level)) s.eq.push(id); }
  return { id, lv: s.relics[id], isNew };
}

// ---------- Effets ----------
// Ajouté au bonus d'équipement (même forme que gearBonus).
export function shopBonus(save, out) {
  const s = save.shop;
  if (!s) return out;
  const addAll = (st, v) => { out[st] = out[st] || {}; for (const k of HERO_ORDER) out[st][k] = (out[st][k] || 0) + v; };
  const addSt = (st, v) => { out[st] = (out[st] || 0) + v; };
  for (const id of s.active) {
    const P = ITEMS[id]; if (!P) continue;
    if (P.all) addAll(P.all[0], P.all[1]); else if (P.st) addSt(P.st[0], P.st[1]);
  }
  for (const id of s.eq.slice(0, relicSlots(save.level))) {
    const R = RELICS[id], lv = s.relics[id]; if (!R || !lv) continue;
    const v = R.v[Math.min(RELIC_MAX, lv) - 1];
    if (R.all) addAll(R.all, v); else addSt(R.st, v);
  }
  return out;
}
// Pour le moteur : événements en plus, familles attirées, lapin d'or garanti
export function shopRunMods(save) {
  const s = save.shop, m = { events: 0, bait: {}, mvp: false };
  if (!s) return m;
  for (const id of s.active) {
    const P = ITEMS[id]; if (!P) continue;
    if (P.events) m.events += P.events;
    if (P.bait) m.bait[P.bait] = 3;
    if (P.mvp) m.mvp = true;
  }
  return m;
}
// Fin d'expédition : potions bues, appâts consommés
export function endRun(save) { if (save.shop) save.shop.active = []; }
