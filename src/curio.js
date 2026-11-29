// Curiosités : cartes de créatures (la boutique est dans shop.js, les quêtes et donjons dans quests.js).
// Les données (save.curio) et les règles sont ici ; l'onglet « Curiosités » de l'Atelier aussi.
import { ENEMIES, HERO_ORDER } from './data.js';

// ---------- Cartes ----------
// Le catalogue et les règles des cartes sont dans cards.js.
export { CARD_IDS, CARD_DROP, STAR_MAX, cardText, cardSlots, addCards, cardReward } from './cards.js';
import { cardBonus } from './cards.js';

export function curioOf(save) {
  if (!save.curio) save.curio = { cards: {}, eq: [], shop: { day: -1, stock: [], sold: [] }, active: [], quests: [], keys: 0, news: 0, dungeons: 0 };
  return save.curio;
}

// Bonus des cartes équipées, ajouté au bonus d'équipement.
export function curioBonus(save, out) {
  const c = save.curio;
  if (!c) return out;
  cardBonus(save, out, HERO_ORDER);
  return out;
}
