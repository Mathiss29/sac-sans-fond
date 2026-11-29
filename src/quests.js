// Quêtes du vieux crapaud et donjons.
// Le tableau propose 3 quêtes ; on en accepte une (deux ou trois avec « Quête de plus »).
// Elles avancent pendant les expéditions (pas dans les donjons). Données dans save.quests.
import { ENEMIES, ZONES, LEVELS, levelZone, TIERS } from './data.js';
import { ARENA_THEMES, DUNGEON_ROOMS } from './arenas.js';

const OFFERS = 3;
export const questSlots = level => (level.quests > 0 ? 1 + (level.quest2 || 0) : 0);

export function questsOf(save) {
  if (!save.quests) {
    // reprise de l'ancienne version (onglet Curiosités) : clés et donjons pillés
    const old = save.curio || {};
    save.quests = { offers: [], active: [], keys: old.keys || 0, dungeons: old.dungeons || 0, done: 0, next: 1, news: 0 };
    if (save.curio) { save.curio.quests = []; save.curio.keys = 0; }
  }
  return save.quests;
}

// ---------- Création ----------
const NAMES = {
  hunt: 'Reconnaissance', family: 'Battue royale', elite: 'Chasse aux élites', golds: 'Ruée vers l\'or',
  tier: 'Expédition', coins: 'Chasse au trésor', events: 'Fête foraine', boss: 'Défi du gardien', portal: 'Portail scellé',
};
const FAMILY_NAME = { king: ['roi', 'rois'], puffer: ['boursouflé', 'boursouflés'], healer: ['soigneur', 'soigneurs'], bandit: ['bandit', 'bandits'] };
const pick = a => a[Math.floor(Math.random() * a.length)];

// lv : niveau (index dans LEVELS) où la quête se joue
export function newQuest(save, lv, ctx = {}) {
  const Q = questsOf(save);
  lv = Math.max(0, Math.min(lv, LEVELS.length - 1));
  const L = LEVELS[lv], zone = levelZone(lv);
  const kinds = ['hunt', 'hunt', 'tier', 'coins', 'events', 'golds'];
  const fams = Object.keys(FAMILY_NAME).filter(k => L.families && L.families[k]);
  if (fams.length) kinds.push('family');
  if (save.level.elite > 0) kinds.push('elite');
  if ((save.bosses || {})[L.id] > 0 || (save.lairs || {})[L.id]) kinds.push('boss');
  if (ctx.sealed) kinds.push('portal', 'portal');
  // pas deux fois la même sorte de quête sur le tableau
  const taken = [...Q.offers, ...Q.active].map(q => q.kind);
  const free = kinds.filter(k => !taken.includes(k));
  const kind = pick(free.length ? free : kinds);
  const q = { id: Q.next++, kind, name: NAMES[kind], lv, zone: L.id, prog: 0, goal: 1, stars: 1 };
  if (kind === 'hunt') {
    const pool = Object.keys(zone.spawn || {}).filter(k => ENEMIES[k]);
    q.target = pick(pool.length ? pool : ['wisp']);
    const role = ENEMIES[q.target].role;
    q.goal = role === 'tough' ? 15 + 2 * lv : role === 'fast' ? 40 + 4 * lv : 70 + 6 * lv;
    q.stars = 1;
  } else if (kind === 'family') { q.target = pick(fams); q.goal = 4 + Math.floor(lv / 3); q.stars = 2; }
  else if (kind === 'elite') { q.goal = 5 + Math.floor(lv / 3); q.stars = 2; }
  else if (kind === 'golds') { q.goal = 10 + 2 * lv; q.stars = 1; }
  else if (kind === 'tier') { q.goal = Math.min(TIERS.length - 1, 1 + Math.floor(lv / 4)); q.stars = q.goal >= 2 ? 2 : 1; }
  else if (kind === 'coins') { q.goal = Math.max(100, Math.round((save.best || 100) * 1.1)); q.zone = null; q.stars = 2; }
  else if (kind === 'events') { q.goal = 3 + Math.floor(lv / 5); q.stars = 1; }
  else if (kind === 'boss') q.stars = 3;
  else if (kind === 'portal') q.stars = 2;
  q.rewards = rewardsFor(save, q);
  return q;
}

function rewardsFor(save, q) {
  const r = [{ t: 'shards', n: Math.round((10 + 4 * q.lv) * q.stars) }];
  const extra = [];
  if (save.level.cabinet > 0) extra.push({ t: 'card' });
  if (save.level.armory > 0) extra.push({ t: 'gear', r: q.stars >= 3 ? 2 : 1 });
  if (save.level.dungeon > 0) extra.push({ t: 'key', p: Math.min(1, 0.35 * q.stars + 0.05 * Math.floor(q.lv / 2)) }, { t: 'key', p: Math.min(1, 0.35 * q.stars) });
  extra.sort(() => Math.random() - 0.5);
  const seen = new Set();
  for (const e of extra) {
    if (r.length > (q.stars >= 2 ? 2 : 1)) break;
    if (seen.has(e.t)) continue;
    seen.add(e.t); r.push(e);
  }
  return r;
}

const lvName = i => LEVELS[i].name;
export function questText(q, fmt = String) {
  const T = {
    hunt: () => `Vaincs ${q.goal} × ${ENEMIES[q.target].name}`,
    family: () => `Vaincs ${q.goal} ${FAMILY_NAME[q.target][q.goal > 1 ? 1 : 0]}`,
    elite: () => `Vaincs ${q.goal} élites`,
    golds: () => `Vaincs ${q.goal} feux follets dorés`,
    tier: () => `Remplis le sac jusqu'au palier ${TIERS[q.goal].name.replace(/^Sac (de |d'|en )/, '')}`,
    coins: () => `Gagne ${fmt(q.goal)} pièces en une expédition`,
    events: () => `Réussis ${q.goal} événements`,
    boss: () => `Bats ${levelZone(q.lv).boss.name}`,
    portal: () => `Ouvre le portail : ${levelZone(q.lv).boss.lair}`,
  };
  return T[q.kind] ? T[q.kind]() : '?';
}
export const questWhere = q => (q.zone ? lvName(q.lv) : 'N\'importe où');
// texte court d'une récompense (fmt : mise en forme des nombres)
export function rewardText(r) {
  if (r.t === 'shards') return `${r.n} éclats`;
  if (r.t === 'card') return 'Carte';
  if (r.t === 'gear') return r.r >= 2 ? 'Besace épique' : 'Besace rare';
  if (r.t === 'key') return r.p >= 1 ? 'Clé de donjon' : `Clé ${Math.round(r.p * 100)} %`;
  return '?';
}

// ---------- Tableau ----------
// open() : un niveau ouvert au hasard ; ctx(lv) : { sealed } pour savoir si le portail est encore scellé
export function fillBoard(save, open, ctx = () => ({})) {
  const Q = questsOf(save);
  if (!(save.level.quests > 0)) return;
  while (Q.offers.length < OFFERS) { const lv = open(); Q.offers.push(newQuest(save, lv, ctx(lv))); }
}
export function accept(save, id) {
  const Q = questsOf(save), k = Q.offers.findIndex(q => q.id === id);
  if (k < 0 || Q.active.length >= questSlots(save.level)) return false;
  Q.active.push(Q.offers[k]); Q.offers.splice(k, 1);
  return true;
}
export function abandon(save, id) {
  const Q = questsOf(save);
  Q.active = Q.active.filter(q => q.id !== id);
}

// Fin d'expédition : avance les quêtes acceptées ; renvoie celles qui sont accomplies.
// info : { level (id du niveau, null en donjon), killsBy, eliteKills, goldKills, events, tier, gained, boss, portal, lairOnly }
export function progressQuests(save, info) {
  const Q = questsOf(save), done = [];
  if (!info.level) return done;   // les donjons ne comptent pas
  for (const q of Q.active) {
    if (q.zone && q.zone !== info.level) continue;
    const kb = info.killsBy || {};
    if (q.kind === 'hunt' || q.kind === 'family') q.prog += kb[q.target] || 0;
    else if (q.kind === 'elite') q.prog += info.eliteKills || 0;
    else if (q.kind === 'golds') q.prog += info.goldKills || 0;
    else if (q.kind === 'events') q.prog += info.events || 0;
    else if (q.kind === 'tier') q.prog = Math.max(q.prog, info.lairOnly ? 0 : info.tier);
    else if (q.kind === 'coins') q.prog = Math.max(q.prog, info.gained);
    else if (q.kind === 'boss' && info.boss) q.prog = 1;
    else if (q.kind === 'portal' && info.portal) q.prog = 1;
    if (q.prog >= q.goal) done.push(q);
  }
  Q.active = Q.active.filter(q => !done.includes(q));
  Q.done += done.length;
  if (done.length) Q.news++;
  return done;
}

// ---------- Donjons ----------
// Une clé = une tentative de 2 minutes contre un gardien taillé dans la créature costaude de la région.
const DMECH = ['fire', 'guards', 'copies', 'armor', 'dash', 'spores', 'quake'];
export function dungeonZone(base) {
  const tough = Object.keys(base.spawn).find(k => ENEMIES[k].role === 'tough') || 'golem', T = ENEMIES[tough];
  const mech = DMECH[Math.floor(Math.random() * DMECH.length)];
  const room = DUNGEON_ROOMS[Math.floor(Math.random() * DUNGEON_ROOMS.length)];   // crypte, bibliothèque ou salle du trésor
  return { ...base, id: 'donjon', dungeon: true, lairTheme: room,
    boss: { ...base.boss, name: 'Gardien : ' + T.name, lair: ARENA_THEMES[room].name + ' · ' + (base.levelName || base.name).replace(/^(Les |Le |La )/, ''), hp: base.boss.hp * 0.7, value: base.boss.value * 2.5,
      mech, look: T.look || tough, tint: T.tint || T.color, color: T.color, duration: 120 } };
}
// Butin d'un donjon réussi (affiché sur la ligne Donjon)
export const DUNGEON_LOOT = 'Besace épique + besace rare, une carte, des éclats';
export const dungeonShards = lv => 20 + 5 * lv;
export { ZONES };
