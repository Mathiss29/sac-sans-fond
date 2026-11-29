// Renaissance (prestige) : une fois l'Ombre du sac vaincue au Néant, le héros peut renaître.
// On repart de la Clairière, plus dur (×2 PV des ennemis, butin ×1,5 par renaissance), avec +10 % de
// chance de rareté par renaissance et la rareté astrale. On gagne des âmes, dépensées dans l'Autel des âmes
// (petit arbre permanent). Tout le reste repart de zéro : seuls les bonus de l'Autel et les réglages restent.
import { HERO_ORDER, LEVELS } from './data.js';

export const REBIRTH = {
  unlock: 'neant2',    // boss à battre pour pouvoir renaître (Ombre du sac, Néant II, le tout dernier niveau)
  hp: 2,               // PV des ennemis et des boss ×2 par renaissance
  value: 1.5,          // butin ×1,5 par renaissance
  luck: 0.1,           // +10 % de chance de rareté par renaissance
};
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const roman = n => ROMAN[n] || String(n);

// Autel des âmes : [id, nom, icône (arbre.png), niveaux max, coût de base, hausse par niveau, texte]
export const SOUL_NODES = [
  { id: 'valor', name: 'Âme vaillante', icon: 'sword', max: 10, cost: 4, step: 2, text: v => `+${10 * v} % de dégâts (compagnie)` },
  { id: 'greed', name: 'Âme avare', icon: 'coinclock', max: 10, cost: 4, step: 2, text: v => `+${10 * v} % de valeur du butin` },
  { id: 'purse', name: 'Bourse d\'outre-tombe', icon: 'openbag', max: 5, cost: 6, step: 4, text: v => `Chaque renaissance commence avec ${fmtK(startCoins(v))} pièces` },
  { id: 'hourglass', name: 'Sablier éternel', icon: 'hourglass', max: 5, cost: 6, step: 3, text: v => `+${2 * v} s par expédition` },
  { id: 'glove', name: 'Gant spectral', icon: 'glove', max: 5, cost: 5, step: 3, text: v => `+${8 * v} % de rayon du gant` },
  { id: 'knell', name: 'Glas des boss', icon: 'skull', max: 5, cost: 5, step: 3, text: v => `+${15 * v} % de dégâts aux boss` },
  { id: 'light', name: 'Pas léger', icon: 'firewisp', max: 5, cost: 8, step: 4, text: v => `Ennemis −${6 * v} % de PV` },
  { id: 'stars', name: 'Œil des astres', icon: 'eye', max: 4, cost: 10, step: 6, text: v => `Rareté astrale +${25 * v} %` },
  { id: 'harvest', name: 'Moisson d\'âmes', icon: 'runebag', max: 5, cost: 8, step: 5, text: v => `+${10 * v} % d'âmes à chaque renaissance` },
  { id: 'pouch', name: 'Main de l\'au-delà', icon: 'needlebag', max: 5, cost: 6, step: 4, text: v => `+${15 * v} % de besaces` },
];
export const SOUL = Object.fromEntries(SOUL_NODES.map(n => [n.id, n]));
const fmtK = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' k' : String(n);
export const startCoins = v => v ? Math.round(500 * Math.pow(5, v - 1)) : 0;
export const soulCost = (n, lv) => n.cost + n.step * lv;

export function rebirthOf(save) {
  if (!save.rebirth || typeof save.rebirth !== 'object') save.rebirth = { n: 0, souls: 0, earned: 0, lvl: {}, bestWins: 0 };
  const r = save.rebirth;
  r.lvl = r.lvl || {};
  for (const k of ['n', 'souls', 'earned', 'bestWins']) if (!Number.isFinite(r[k]) || r[k] < 0) r[k] = 0;
  return r;
}
export const rebornCount = save => (save.rebirth && save.rebirth.n) || 0;
export const soulLv = (save, id) => ((save.rebirth && save.rebirth.lvl) || {})[id] || 0;
export const canRebirth = save => ((save.bosses || {})[REBIRTH.unlock] || 0) > 0;
// niveaux de boss vaincus (pour les âmes, les tenues…)
export const levelsWon = save => LEVELS.filter(l => ((save.bosses || {})[l.id] || 0) > 0).length;

// Âmes gagnées en renaissant : 10, +2 par niveau vaincu, +2 par chiffre du record d'une expédition
export function soulsFor(save) {
  const won = levelsWon(save), digits = Math.max(0, Math.floor(Math.log10(Math.max(1, save.best || 0))));
  const base = 10 + 2 * won + 2 * digits;
  return Math.round(base * (1 + 0.1 * soulLv(save, 'harvest')));
}
export const soulsDetail = save => ({ won: levelsWon(save), digits: Math.max(0, Math.floor(Math.log10(Math.max(1, save.best || 0)))), harvest: soulLv(save, 'harvest') });

// Difficulté et butin de la renaissance en cours (appliqués à chaque niveau, antre et donjon)
export function rebirthZoneMods(save) {
  const n = rebornCount(save);
  return { hp: Math.pow(REBIRTH.hp, n) * (1 - 0.06 * soulLv(save, 'light')), value: Math.pow(REBIRTH.value, n) };
}
// Chance de rareté : rare et mieux ×(1 + 10 % par renaissance) ; rareté astrale à partir de la 1re renaissance
export function rebirthLuck(save) {
  const n = rebornCount(save);
  return { mult: 1 + REBIRTH.luck * n, astral: n > 0 ? Math.min(3, 0.4 + 0.2 * (n - 1)) * (1 + 0.25 * soulLv(save, 'stars')) : 0, n };
}

// Bonus de l'Autel des âmes, ajoutés aux bonus de l'équipement (mêmes clés que gearBonus)
export function rebirthBonus(save, out) {
  const v = id => soulLv(save, id);
  if (!rebornCount(save) && !Object.keys((save.rebirth && save.rebirth.lvl) || {}).length) return out;
  for (const k of HERO_ORDER) {
    out.dmg[k] = (out.dmg[k] || 0) + 10 * v('valor');
    out.boss[k] = (out.boss[k] || 0) + 15 * v('knell');
  }
  out.gold = (out.gold || 0) + 10 * v('greed');
  out.time = (out.time || 0) + 2 * v('hourglass');
  out.glove = (out.glove || 0) + 8 * v('glove');
  out.drop = (out.drop || 0) + 15 * v('pouch');
  out.reborn = rebornCount(save);
  return out;
}

// Ce que la renaissance garde : seulement les réglages. Tout le reste repart de zéro.
const KEEP = ['muted', 'vol', 'fxIntense', 'bigText'];
export function reborn(save, fresh) {
  const r = rebirthOf(save);
  const gain = soulsFor(save);
  const out = fresh;
  for (const k of KEEP) if (save[k] !== undefined) out[k] = save[k];
  out.rebirth = { ...r, n: r.n + 1, souls: r.souls + gain, earned: r.earned + gain,
    bestWins: Math.max(r.bestWins || 0, levelsWon(save)), gift: true, last: { gain, at: Date.now(), best: save.best || 0 } };
  out.coins = startCoins(soulLv(save, 'purse'));
  return { save: out, gain };
}
