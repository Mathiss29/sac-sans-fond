// Renaissance (prestige) : une fois l'Ombre du sac vaincue au Néant, le héros peut renaître.
// On repart de la Clairière, plus dur (×2 PV des ennemis, butin ×1,5 par renaissance), avec +10 % de
// chance de rareté par renaissance et la rareté astrale. On gagne des âmes, dépensées dans l'Autel des âmes
// (petit arbre permanent). Tout le reste repart de zéro : seuls les bonus de l'Autel et les réglages restent.
import { HERO_ORDER, LEVELS, levelZone, FORKS } from './data.js';
const FORK_IDS = Object.values(FORKS);
import { NODES } from './tree.js';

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

// Défis de renaissance : un par vie (après la 1re renaissance), tiré au hasard. Réussi au moment de renaître = âmes ×1,5.
const treeLive = () => NODES.filter(n => !n.soon).length;
const bought = save => NODES.filter(n => !n.soon && ((save.level || {})[n.id] || 0) > 0).length;
export const CHALLENGES = {
  noclass: { name: 'Sans classe', text: 'Renais sans aucun changement de classe', ok: s => !FORK_IDS.some(id => (s.level || {})[id] > 0), state: s => CHALLENGES.noclass.ok(s) ? '' : 'raté' },
  nocards: { name: 'Sans cartes', text: 'Renais sans ouvrir le Cabinet de cartes', ok: s => !((s.level || {}).cabinet > 0), state: s => (s.level || {}).cabinet > 0 ? 'raté' : '' },
  swift: { name: 'Éclair', text: 'Renais en 150 expéditions ou moins', ok: s => (s.expeditions || 0) <= 150, state: s => `${s.expeditions || 0} / 150 expéditions` },
  noforge: { name: 'Sans forge', text: 'Renais sans affiner aucun emplacement', ok: s => !Object.values((s.gear && s.gear.ref) || {}).some(o => Object.values(o || {}).some(v => v > 0)), state: s => CHALLENGES.noforge.ok(s) ? '' : 'raté' },
  frugal: { name: 'Frugal', text: 'Renais avec 60 % de l\'arbre ou moins', ok: s => bought(s) <= Math.floor(treeLive() * 0.6), state: s => `${bought(s)} / ${Math.floor(treeLive() * 0.6)} compétences` },
};
export const CHALLENGE_MULT = 1.5;
export const challengeOf = save => { const c = save.rebirth && save.rebirth.challenge; return c && CHALLENGES[c] ? { id: c, ...CHALLENGES[c] } : null; };
export const challengeOk = save => { const c = challengeOf(save); return !!(c && c.ok(save)); };

// Succès « Sans faute » : 3 défis réussis d'affilée. Gagné pour toujours : âmes +10 % à chaque renaissance.
export const FLAWLESS_MULT = 1.1, FLAWLESS_RUN = 3;
export const flawless = save => !!(save.rebirth && save.rebirth.flawless);
export function challengeStreak(save) {
  let k = 0; for (const e of [...((save.rebirth && save.rebirth.history) || [])].reverse()) { if (!e.challenge) break; if (!e.challengeOk) break; k++; }
  return k;
}
// Âmes gagnées en renaissant : 10, +2 par niveau vaincu, +2 par chiffre du record d'une expédition, défi réussi ×1,5
export function soulsFor(save) {
  const won = levelsWon(save), digits = Math.max(0, Math.floor(Math.log10(Math.max(1, save.best || 0))));
  const base = 10 + 2 * won + 2 * digits;
  return Math.round(base * (1 + 0.1 * soulLv(save, 'harvest')) * (challengeOk(save) ? CHALLENGE_MULT : 1) * (flawless(save) ? FLAWLESS_MULT : 1));
}

// Ombre éveillée : boss réservé aux renaissances, dans le Fond du sac, une fois l'Ombre du sac (Néant) vaincue dans cette vie.
// Première victoire de chaque vie : +15 âmes et une besace astrale ; ensuite +3 âmes.
export const AWAKE = { first: 15, again: 3 };
export const awakeOpen = save => rebornCount(save) > 0 && ((save.bosses || {}).neant || 0) > 0;
export function awakeZone() {
  const base = levelZone(LEVELS.length - 1);
  return { ...base, id: 'eveil', awake: true, dungeon: true, lairTheme: 'neant', name: 'Fond du sac', levelName: 'Ombre éveillée',
    boss: { ...base.boss, name: 'Ombre éveillée', lair: 'Fond du sac · éveillé', hp: base.boss.hp * 4, value: base.boss.value * 5,
      tint: '#4ad0ff', color: '#8ff4ff', faster: 1.6, duration: 90, astral: true } };
}
export function awakeWin(save) {
  const r = rebirthOf(save), first = !r.awakeWon;
  const gain = first ? AWAKE.first : AWAKE.again;
  r.awakeWon = (r.awakeWon || 0) + 1; r.awakeTotal = (r.awakeTotal || 0) + 1;
  r.souls += gain; r.earned += gain;
  return { gain, first };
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
  // classement : une ligne par vie (temps, expéditions, record, âmes, défi)
  const ep = save.epic || {}, ch = challengeOf(save);
  const entry = { n: r.n + 1, time: Math.round(ep.time || 0), exps: save.expeditions || 0, best: save.best || 0, gain, at: Date.now(),
    challenge: ch ? ch.id : null, challengeOk: !!(ch && ch.ok(save)), awake: r.awakeWon || 0 };
  const history = [...(r.history || []), entry].slice(-40);
  const ids = Object.keys(CHALLENGES);
  const streak = (() => { let k = 0; for (const e of [...history].reverse()) { if (!e.challenge || !e.challengeOk) break; k++; } return k; })();
  const flawNow = !r.flawless && streak >= FLAWLESS_RUN;
  out.rebirth = { ...r, n: r.n + 1, souls: r.souls + gain, earned: r.earned + gain, history, awakeWon: 0, flawless: r.flawless || flawNow, flawlessNew: flawNow,
    challenge: ids[Math.floor(Math.random() * ids.length)],
    bestWins: Math.max(r.bestWins || 0, levelsWon(save)), gift: true, last: { gain, at: Date.now(), best: save.best || 0 } };
  out.coins = startCoins(soulLv(save, 'purse'));
  return { save: out, gain };
}
