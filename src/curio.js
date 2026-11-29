// Curiosités : cartes de créatures (la boutique est dans shop.js, les quêtes et donjons dans quests.js).
// Les données (save.curio) et les règles sont ici ; l'onglet « Curiosités » de l'Atelier aussi.
import { ENEMIES, HERO_ORDER } from './data.js';

// ---------- Cartes ----------
// Une carte par créature. Son effet dépend de la créature ; chaque étoile ajoute la même valeur.
const FX = {
  gold: [3, v => `Butin +${v} %`], dmg: [4, v => `Dégâts +${v} %`], boss: [6, v => `Dégâts aux boss +${v} %`],
  event: [6, v => `Événements +${v} %`], time: [1, v => `+${v} s par expédition`], glove: [4, v => `Gant +${v} %`],
  goldWisp: [8, v => `Feux follets dorés +${v} %`], tear: [5, v => `Déchirure +${v} %`], crit: [1.5, v => `Critiques +${v} %`],
};
const FX_ORDER = ['gold', 'dmg', 'glove', 'boss', 'goldWisp', 'event', 'tear', 'crit', 'time'];
export const CARD_IDS = Object.keys(ENEMIES).filter(k => k !== 'boss');
export const cardFx = id => FX_ORDER[CARD_IDS.indexOf(id) % FX_ORDER.length];
export const cardValue = (id, stars) => Math.round(FX[cardFx(id)][0] * stars * 10) / 10;
export const cardText = (id, stars) => FX[cardFx(id)][1](String(cardValue(id, stars)).replace('.', ','));
export const STAR_MAX = 5;
export const CARD_DROP = 0.004;   // par ennemi vaincu (élites ×5), 3 cartes au plus par expédition

export function curioOf(save) {
  if (!save.curio) save.curio = { cards: {}, eq: [], shop: { day: -1, stock: [], sold: [] }, active: [], quests: [], keys: 0, news: 0, dungeons: 0 };
  return save.curio;
}
export const cardSlots = level => 1 + ((level && level.slot) || 0);

// Ajoute les cartes trouvées. Doublons : +1 étoile avec le Grand album, sinon 2 éclats.
export function addCards(save, ids, gearOf) {
  const c = curioOf(save), out = [];
  for (const id of ids) {
    const have = c.cards[id];
    if (!have) { c.cards[id] = { stars: 1 }; c.news++; out.push({ id, isNew: true, stars: 1 }); }
    else if (save.level.slot2 > 0 && have.stars < STAR_MAX) { have.stars++; out.push({ id, up: true, stars: have.stars }); }
    else { gearOf(save).shards += 2; out.push({ id, shards: 2, stars: have.stars }); }
  }
  // place libre : la carte s'équipe toute seule
  for (const o of out) if (o.isNew && c.eq.length < cardSlots(save.level)) c.eq.push(o.id);
  return out;
}

// Bonus des cartes équipées, ajouté au bonus d'équipement.
export function curioBonus(save, out) {
  const c = save.curio;
  if (!c) return out;
  const addAll = (st, v) => { for (const k of HERO_ORDER) out[st][k] = (out[st][k] || 0) + v; };
  for (const id of c.eq.slice(0, cardSlots(save.level))) {
    const cd = c.cards[id]; if (!cd) continue;
    const fx = cardFx(id), v = cardValue(id, cd.stars);
    if (fx === 'dmg' || fx === 'boss' || fx === 'crit') addAll(fx, v); else out[fx] = (out[fx] || 0) + v;
  }
  return out;
}
