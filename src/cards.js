// Cartes à collectionner (onglet Curiosités).
// Chaque créature a sa carte (les costauds en ont deux), chaque boss la sienne, et les créatures
// d'événement aussi. Une carte a une rareté, un effet nommé et jusqu'à 5 étoiles : les doublons
// remplissent la carte (1, 2, 3 puis 5 copies pour l'étoile suivante).
import { ENEMIES, ZONES } from './data.js';

export const CARD_RARITIES = [
  { id: 'commune', name: 'Commune', color: '#c4c8b2', w: 1 },
  { id: 'rare', name: 'Rare', color: '#5fb8ff', w: 0.55 },
  { id: 'epique', name: 'Épique', color: '#c07aff', w: 0.3 },
  { id: 'legendaire', name: 'Légendaire', color: '#ff9a3d', w: 0.14 },
  { id: 'mythique', name: 'Mythique', color: '#ff4a5a', w: 0.06 },
];
export const STAR_MAX = 5;
export const STAR_MAX_SMALL = 3;              // sans le « Grand album »
export const STAR_COPIES = [0, 1, 2, 3, 5];   // copies pour passer de n à n+1 étoiles
export const SHINY_CHANCE = 0.02;            // une carte trouvée sur 50 est brillante (effet ×1,5)
export const SHINY_MULT = 1.5;
export const CARD_DROP = 0.004;               // par ennemi vaincu (élites ×5), 3 cartes au plus par expédition

// [id, créature, rareté, effet, valeur à 1 étoile, gain par étoile, nom, texte ({v} = valeur)]
// effet : bonus chiffré (gold, dmg, boss, crit, glove, goldWisp, event, tear, time) ou effet de jeu (voir game.js : cardFx).
const LIST = [
  // Clairière
  ['wisp', 'wisp', 0, 'pack:wisp', 2, 1, 'Nid bondé', '+{v} feux follets dans chaque paquet de feux follets'],
  ['wind', 'wind', 1, 'glove', 6, 3, 'Brise porteuse', 'Gant +{v} %'],
  ['golem', 'golem', 1, 'type:golem', 30, 15, 'Argile tendre', 'Les golems d\'argile donnent +{v} % d\'or'],
  ['golem2', 'golem', 2, 'first', 30, 15, 'Départ en trombe', 'Les {v} premiers ennemis tués donnent ×2 or'],
  // Marais brumeux
  ['frog', 'frog', 0, 'gold', 3, 2, 'Coassement joyeux', 'Butin +{v} %'],
  ['mosquito', 'mosquito', 1, 'crit', 2, 1, 'Piqûre précise', 'Critiques +{v} %'],
  ['mudgolem', 'mudgolem', 1, 'type:mudgolem', 30, 15, 'Boue dorée', 'Les golems de boue donnent +{v} % d\'or'],
  ['mudgolem2', 'mudgolem', 2, 'every', 10, 4, 'Trésor enlisé', 'Toutes les 15 éliminations, un tas de pièces (×{v}) tombe'],
  // Bois d'automne
  ['pumpkin', 'pumpkin', 0, 'pack:pumpkin', 2, 1, 'Récolte d\'automne', '+{v} citrouilles dans chaque paquet de citrouilles'],
  ['leaves', 'leaves', 1, 'time', 1, 1, 'Feuilles qui traînent', '+{v} s par expédition'],
  ['stump', 'stump', 1, 'dmg', 4, 2, 'Bois dur', 'Dégâts +{v} %'],
  ['stump2', 'stump', 3, 'last', 5, 2, 'Heure dorée', 'Les {v} dernières secondes, tous les ennemis donnent ×2 or'],
  // Cimes gelées
  ['snowball', 'snowball', 0, 'gold', 3, 2, 'Boule qui roule', 'Butin +{v} %'],
  ['icebat', 'icebat', 1, 'goldWisp', 8, 4, 'Reflet de givre', 'Feux follets dorés +{v} %'],
  ['troll', 'troll', 1, 'boss', 6, 3, 'Poing du troll', 'Dégâts aux boss +{v} %'],
  ['troll2', 'troll', 2, 'start', 1, 1, 'Avalanche', '+{v} paquets d\'ennemis dès le début de l\'expédition'],
  // Désert de cuivre
  ['beetle', 'beetle', 0, 'pack:beetle', 2, 1, 'Nuée de sable', '+{v} scarabées dans chaque paquet de scarabées'],
  ['dustdevil', 'dustdevil', 1, 'event', 6, 3, 'Vent des dunes', 'Événements +{v} %'],
  ['scarab', 'scarab', 1, 'elite', 30, 15, 'Carapace de cuivre', 'Les élites donnent +{v} % d\'or'],
  ['scarab2', 'scarab', 2, 'lead', 3, 1, 'Chef de meute', 'Le premier ennemi vaincu de chaque paquet donne ×{v} or'],
  // Grottes de cristal
  ['spider', 'spider', 0, 'crit', 1.5, 1, 'Toile de cristal', 'Critiques +{v} %'],
  ['moth', 'moth', 1, 'cards', 15, 10, 'Attirée par la lumière', 'Cartes trouvées +{v} %'],
  ['turtle', 'turtle', 1, 'gems', 20, 10, 'Carapace taillée', 'Gemmes +{v} % d\'or'],
  ['turtle2', 'turtle', 3, 'pouch', 15, 8, 'Cachette de cristal', 'Besaces d\'équipement +{v} %'],
  // Forêt luminescente
  ['shroom', 'shroom', 0, 'gold', 4, 2, 'Spores dorées', 'Butin +{v} %'],
  ['firefly', 'firefly', 1, 'goldWisp', 10, 5, 'Lueur du soir', 'Feux follets dorés +{v} %'],
  ['brute', 'brute', 1, 'dmg', 5, 2, 'Coup de chapeau', 'Dégâts +{v} %'],
  ['brute2', 'brute', 2, 'golden', 1, 1, 'Cercle de fées', '{v} feux follets dorés t\'attendent au départ'],
  // Les Enfers
  ['imp', 'imp', 0, 'pack:imp', 2, 1, 'Farce infernale', '+{v} diablotins dans chaque paquet de diablotins'],
  ['hound', 'hound', 1, 'boss', 8, 4, 'Flair du chien', 'Dégâts aux boss +{v} %'],
  ['skull', 'skull', 2, 'tear', 6, 3, 'Braises du crâne', 'Déchirure +{v} %'],
  ['skull2', 'skull', 3, 'every', 16, 6, 'Tribut des Enfers', 'Toutes les 15 éliminations, un tas de pièces (×{v}) tombe'],
  // Îles célestes
  ['puff', 'puff', 0, 'glove', 6, 3, 'Coussin de nuage', 'Gant +{v} %'],
  ['harpy', 'harpy', 1, 'time', 1, 1, 'Vent arrière', '+{v} s par expédition'],
  ['guardian', 'guardian', 2, 'event', 8, 4, 'Offrande du temple', 'Événements +{v} %'],
  ['guardian2', 'guardian', 3, 'first', 60, 20, 'Bénédiction céleste', 'Les {v} premiers ennemis tués donnent ×2 or'],
  // Le Néant
  ['blob', 'blob', 1, 'gold', 5, 3, 'Goutte d\'abîme', 'Butin +{v} %'],
  ['shade', 'shade', 2, 'crit', 3, 1.5, 'Coup dans l\'ombre', 'Critiques +{v} %'],
  ['voideye', 'voideye', 2, 'tear', 8, 4, 'Regard sans fond', 'Déchirure +{v} %'],
  ['voideye2', 'voideye', 3, 'last', 8, 3, 'Fin des temps', 'Les {v} dernières secondes, tous les ennemis donnent ×2 or'],
  // Familles spéciales
  ['king', 'king', 2, 'split', 2, 1, 'Cour royale', 'Les rois se divisent en {v} élémentaires de plus'],
  ['puffer', 'puffer', 1, 'type:puffer', 50, 25, 'Gonflé à bloc', 'Les boursouflés donnent +{v} % d\'or'],
  ['healer', 'healer', 1, 'type:healer', 50, 25, 'Remède en or', 'Les soigneurs donnent +{v} % d\'or'],
  ['bandit', 'bandit', 2, 'type:bandit', 60, 30, 'Butin du bandit', 'Les bandits donnent +{v} % d\'or'],
  ['mvp', 'mvp', 3, 'type:mvp', 50, 25, 'Patte de lapin', 'Le lapin d\'or donne +{v} % d\'or'],
  // Créatures d'événement
  ['vein', 'vein', 2, 'event', 10, 5, 'Filon chanceux', 'Événements +{v} %'],
  ['goblin', 'goblin', 2, 'type:goblin', 40, 20, 'Poches percées', 'Le gobelin voleur donne +{v} % d\'or'],
  ['mimic', 'mimic', 3, 'type:mimic', 50, 25, 'Coffre à dents', 'Les mimiques donnent +{v} % d\'or'],
  ['treasure', 'treasure', 3, 'type:treasure', 50, 25, 'Sac du gobelin', 'Le gobelin des trésors donne +{v} % d\'or'],
  // Boss : une seule carte de boss équipée à la fois
  ['boss_clairiere', 'boss:clairiere', 3, 'first', 80, 30, 'Éveil primordial', 'Les {v} premiers ennemis tués donnent ×2 or'],
  ['boss_marais', 'boss:marais', 3, 'goldEvery', 30, -4, 'Bal de la Reine', 'Toutes les {v} éliminations, un feu follet doré apparaît'],
  ['boss_automne', 'boss:automne', 3, 'start', 3, 1, 'Moisson précoce', '+{v} paquets d\'ennemis dès le début de l\'expédition'],
  ['boss_gel', 'boss:gel', 3, 'time', 3, 1.5, 'Hiver éternel', '+{v} s par expédition'],
  ['boss_desert', 'boss:desert', 3, 'elite', 80, 30, 'Dard de cuivre', 'Les élites donnent +{v} % d\'or'],
  ['boss_grotte', 'boss:grotte', 3, 'gems', 50, 20, 'Cœur de géode', 'Gemmes +{v} % d\'or'],
  ['boss_lumi', 'boss:lumi', 3, 'split', 4, 2, 'Trône moussu', 'Les rois se divisent en {v} élémentaires de plus'],
  ['boss_enfers', 'boss:enfers', 3, 'boss', 25, 10, 'Trône de lave', 'Dégâts aux boss +{v} %'],
  ['boss_ciel', 'boss:ciel', 3, 'glove', 20, 8, 'Œil du Griffon', 'Gant +{v} %'],
  ['boss_neant', 'boss:neant', 4, 'gold', 15, 8, 'Fond du sac', 'Butin +{v} %'],
];

export const CARDS = {};
for (const [id, src, rarity, fx, base, step, name, text] of LIST) {
  const boss = src.startsWith('boss:');
  CARDS[id] = { id, src, rarity, fx, base, step, name, text, boss, zone: boss ? src.slice(5) : null };
}
export const CARD_IDS = Object.keys(CARDS);
// cartes qui ont leur propre illustration peinte (assets/sprites/cartes/art/<id>.png)
export const CARD_ART = new Set(['vieuxmage', 'troll', 'dustdevil', 'scarab', 'moth', 'turtle', 'scarab2', 'turtle2', 'spider', 'shroom', 'firefly', 'imp', 'brute', 'hound', 'skull', 'brute2', 'skull2', 'puff', 'blob', 'guardian', 'guardian2', 'harpy', 'shade', 'voideye', 'puffer', 'healer', 'voideye2', 'bandit', 'king', 'mvp', 'goblin', 'vein', 'mimic', 'boss_clairiere', 'boss_desert', 'boss_gel', 'boss_automne', 'boss_marais', 'boss_grotte', 'boss_neant', 'boss_lumi', 'boss_enfers', 'boss_ciel', 'treasure', 'pumpkin', 'golem', 'stump2', 'icebat', 'mudgolem', 'beetle', 'troll2', 'mosquito', 'frog', 'wind', 'mudgolem2', 'stump', 'wisp', 'snowball', 'golem2', 'leaves']);
export const BOSS_CARDS = CARD_IDS.filter(id => CARDS[id].boss);
// Carte secrète : offerte quand les 59 cartes sont réunies. Toujours active, elle ne s'équipe pas
// et ne compte pas dans la collection.
export const SECRET = 'vieuxmage';
CARDS[SECRET] = { id: SECRET, src: 'secret', rarity: 4, fx: 'albums', base: 2, step: 0, name: 'Le Vieux Mage', text: 'Les bonus des albums comptent double', secret: true };
// cartes que lâche une créature (ou un boss : 'boss:<région>')
export const cardsOf = src => CARD_IDS.filter(id => CARDS[id].src === src);
// région d'origine (pour le fond de la carte et les filtres)
const SPECIAL_BG = { secret: 'bibliotheque', king: 'tresor', puffer: 'tresor', healer: 'tresor', bandit: 'crypte', mvp: 'tresor', vein: 'crypte', goblin: 'bibliotheque', mimic: 'tresor', treasure: 'tresor' };
export function cardRegion(id) {
  const c = CARDS[id];
  if (c.boss) return c.zone;
  const z = ZONES.find(z => z.spawn[c.src]);
  return z ? z.id : 'special';
}
export const cardBg = id => { if (id === 'boss_clairiere') return 'brasier'; const r = cardRegion(id); return r === 'special' ? SPECIAL_BG[CARDS[id].src] || 'tresor' : r; };
export const cardSrcName = id => { const c = CARDS[id]; if (c.secret) return 'Collection complète'; return c.boss ? (ZONES.find(z => z.id === c.zone)?.boss?.name || 'Boss') : ENEMIES[c.src]?.name || c.src; };
export const cardLook = id => { const c = CARDS[id]; return c.boss ? (ZONES.find(z => z.id === c.zone)?.boss?.look || 'boss') : c.src; };

export const cardValue = (id, stars, shiny = false) => {
  const C = CARDS[id], v = C.base + C.step * (stars - 1);
  // brillante : l'effet est renforcé (pour « toutes les N éliminations », N baisse au lieu de monter)
  return Math.round((shiny ? (C.step < 0 ? v / SHINY_MULT : v * SHINY_MULT) : v) * 10) / 10;
};
export const cardText = (id, stars, shiny = false) => CARDS[id].text.replace('{v}', String(cardValue(id, Math.max(1, stars), shiny)).replace('.', ','));
export const starCap = save => (save.level && save.level.slot2 > 0) ? STAR_MAX : STAR_MAX_SMALL;
export const cardSlots = level => 1 + ((level && level.slot) || 0);

// ---------- Sauvegarde ----------
// save.curio.cards[id] = { stars, copies } ; copies = doublons accumulés vers l'étoile suivante.
export function cardsOfSave(save) {
  // Cabinet acheté puis départ direct : save.curio n'existe pas encore (même forme que curioOf dans curio.js)
  if (!save.curio) save.curio = { cards: {}, eq: [], shop: { day: -1, stock: [], sold: [] }, active: [], quests: [], keys: 0, news: 0, dungeons: 0 };
  const c = save.curio;
  for (const id of Object.keys(c.cards)) if (!CARDS[id]) delete c.cards[id];   // anciennes cartes disparues
  for (const v of Object.values(c.cards)) { v.stars = Math.max(1, Math.min(STAR_MAX, v.stars || 1)); v.copies = v.copies || 0; }
  c.eq = c.eq.filter(id => c.cards[id]);
  return c;
}
export const toNextStar = cd => cd.stars >= STAR_MAX ? 0 : STAR_COPIES[cd.stars];

// Ajoute les cartes trouvées : nouvelle carte, copie vers l'étoile suivante, ou éclats au maximum.
export function addCards(save, ids, gearOf) {
  const c = cardsOfSave(save), out = [], cap = starCap(save);
  const before = ALBUMS.filter(a => albumDone(save, a.key)).map(a => a.key), tBefore = cardTitles(save).map(t => t.id), sc = shinyChance(save);
  for (const id of ids) {
    if (!CARDS[id]) continue;
    const have = c.cards[id], shiny = Math.random() < sc;
    if (!have) { c.cards[id] = { stars: 1, copies: 0, isNew: true, ...(shiny ? { shiny: true } : {}) }; c.news++; out.push({ id, isNew: true, stars: 1, shiny }); continue; }
    // une copie brillante rend la carte brillante pour de bon (et compte quand même comme copie)
    const shinyNow = shiny && !have.shiny;
    if (shinyNow) { have.shiny = true; have.isNew = true; c.news++; }
    if (shinyNow && have.stars >= cap) { out.push({ id, shinyNow, shiny: true, stars: have.stars }); continue; }
    if (have.stars >= cap) { const n = 2 + 2 * CARDS[id].rarity; gearOf(save).shards += n; out.push({ id, shards: n, stars: have.stars, shiny: !!have.shiny }); continue; }
    have.copies++;
    if (have.copies >= toNextStar(have)) { have.copies = 0; have.stars++; out.push({ id, up: true, stars: have.stars, shiny: !!have.shiny, shinyNow }); }
    else out.push({ id, copy: true, stars: have.stars, copies: have.copies, need: toNextStar(have), shiny: !!have.shiny, shinyNow });
  }
  // collection complète : le Vieux Mage rejoint l'album
  if (!c.cards[SECRET] && CARD_IDS.every(id => c.cards[id])) { c.cards[SECRET] = { stars: STAR_MAX, copies: 0, isNew: true }; c.news++; out.push({ id: SECRET, isNew: true, stars: STAR_MAX, secret: true }); }
  // album complété : annoncé sur la carte qui le termine
  for (const a of ALBUMS) if (!before.includes(a.key) && albumDone(save, a.key)) {
    const o = [...out].reverse().find(o => albumIds(a.key).includes(o.id));
    if (o) o.album = { name: albumName(a.key), text: a.text };
  }
  // nouveau titre : annoncé sur la dernière carte
  const tNew = cardTitles(save).filter(t => !tBefore.includes(t.id));
  if (tNew.length && out.length) out[out.length - 1].titles = tNew.map(t => ({ name: t.name, text: t.text }));
  // place libre : la carte s'équipe toute seule (une seule carte de boss)
  for (const o of out) if (o.isNew && c.eq.length < cardSlots(save.level) && !(CARDS[o.id].boss && c.eq.some(e => CARDS[e].boss))) c.eq.push(o.id);
  return out;
}

// Équipe ou retire une carte ; une carte de boss remplace l'autre carte de boss.
export function toggleCard(save, id) {
  if (CARDS[id].secret) return 'off';
  const c = save.curio, k = c.eq.indexOf(id), n = cardSlots(save.level);
  if (k >= 0) { c.eq.splice(k, 1); return 'off'; }
  if (CARDS[id].boss) { const b = c.eq.findIndex(e => CARDS[e].boss); if (b >= 0) { c.eq[b] = id; return 'swap'; } }
  if (c.eq.length >= n) c.eq.shift();
  c.eq.push(id);
  return 'on';
}

// ---------- Albums ----------
// Compléter toutes les cartes d'une région (ou les spéciales, ou les boss) donne un bonus permanent,
// même si les cartes ne sont pas équipées.
export const ALBUMS = [
  ['clairiere', 'gold', 5, 'Butin +5 %'], ['marais', 'goldWisp', 10, 'Feux follets dorés +10 %'], ['automne', 'time', 2, '+2 s par expédition'],
  ['gel', 'dmg', 6, 'Dégâts +6 %'], ['desert', 'event', 10, 'Événements +10 %'], ['grotte', 'crit', 3, 'Critiques +3 %'],
  ['lumi', 'glove', 10, 'Gant +10 %'], ['enfers', 'tear', 10, 'Déchirure +10 %'], ['ciel', 'dmg', 8, 'Dégâts +8 %'], ['neant', 'gold', 10, 'Butin +10 %'],
  ['special', 'cards', 25, 'Cartes trouvées +25 %'], ['boss', 'boss', 15, 'Dégâts aux boss +15 %'],
].map(([key, fx, v, text]) => ({ key, fx, v, text }));
export const albumIds = key => CARD_IDS.filter(id => key === 'boss' ? CARDS[id].boss : !CARDS[id].boss && cardRegion(id) === key);
export const albumOf = key => ALBUMS.find(a => a.key === key);
export const albumDone = (save, key) => { const have = (save.curio && save.curio.cards) || {}; return albumIds(key).every(id => have[id]); };
export const albumName = key => key === 'boss' ? 'Boss' : key === 'special' ? 'Spéciales' : (ZONES.find(z => z.id === key) || {}).name || key;

// ---------- Titres de collectionneur ----------
// Gagnés pour toujours selon la collection ; chacun donne un petit bonus permanent.
const CNT = {
  owned: s => CARD_IDS.filter(id => s.curio.cards[id]).length,
  shiny: s => CARD_IDS.filter(id => (s.curio.cards[id] || {}).shiny).length,
  five: s => CARD_IDS.filter(id => (s.curio.cards[id] || {}).stars >= STAR_MAX).length,
  albums: s => ALBUMS.filter(a => albumDone(s, a.key)).length,
};
export const CARD_TITLES = [
  ['curieux', 'Curieux', 'owned', 10, 'cartes différentes', 'gold', 3, 'Butin +3 %'],
  ['pie', 'Œil de pie', 'shiny', 1, 'carte brillante', 'cards', 10, 'Cartes trouvées +10 %'],
  ['collec', 'Collectionneur', 'owned', 30, 'cartes différentes', 'gold', 5, 'Butin +5 %'],
  ['chasseur', 'Chasseur de brillantes', 'shiny', 5, 'cartes brillantes', 'shiny', 2, 'Cartes brillantes ×2'],
  ['etoile', 'Étoilé', 'five', 5, 'cartes à 5 étoiles', 'dmg', 5, 'Dégâts +5 %'],
  ['archiv', 'Archiviste', 'albums', 6, 'albums complets', 'time', 3, '+3 s par expédition'],
  ['grand', 'Grand archiviste', 'albums', 12, 'albums complets', 'crit', 5, 'Critiques +5 %'],
].map(([id, name, cnt, goal, what, fx, v, text]) => ({ id, name, cnt, goal, what, fx, v, text }));
export const titleProgress = (save, t) => save.curio && save.curio.cards ? Math.min(t.goal, CNT[t.cnt](save)) : 0;
export const cardTitles = save => CARD_TITLES.filter(t => titleProgress(save, t) >= t.goal);
export const shinyChance = save => SHINY_CHANCE * (cardTitles(save).some(t => t.fx === 'shiny') ? 2 : 1);

// Bonus des cartes équipées. Les bonus chiffrés rejoignent ceux de l'équipement (out) ;
// les effets de jeu vont dans out.cardFx, lu par game.js.
const STAT_FX = ['gold', 'glove', 'goldWisp', 'event', 'tear', 'time'];
const HERO_FX = ['dmg', 'boss', 'crit'];
export function cardBonus(save, out, heroes) {
  const c = save.curio; if (!c) return out;
  const fx = out.cardFx = out.cardFx || {};
  for (const id of c.eq.slice(0, cardSlots(save.level))) {
    const cd = c.cards[id], C = CARDS[id]; if (!cd || !C) continue;
    const v = cardValue(id, cd.stars, !!cd.shiny);
    if (HERO_FX.includes(C.fx)) { for (const k of heroes) out[C.fx][k] = (out[C.fx][k] || 0) + v; }
    else if (STAT_FX.includes(C.fx)) out[C.fx] = (out[C.fx] || 0) + v;
    else if (C.fx === 'goldEvery') fx.goldEvery = fx.goldEvery ? Math.min(fx.goldEvery, v) : v;
    else fx[C.fx] = (fx[C.fx] || 0) + v;
  }
  const am = c.cards[SECRET] ? 2 : 1;   // le Vieux Mage double les albums
  for (const A of ALBUMS) {
    if (!albumDone(save, A.key)) continue;
    const a = { ...A, v: A.v * am };
    if (HERO_FX.includes(a.fx)) { for (const k of heroes) out[a.fx][k] = (out[a.fx][k] || 0) + a.v; }
    else if (STAT_FX.includes(a.fx)) out[a.fx] = (out[a.fx] || 0) + a.v;
    else fx[a.fx] = (fx[a.fx] || 0) + a.v;
  }
  for (const t of cardTitles(save)) {
    if (HERO_FX.includes(t.fx)) { for (const k of heroes) out[t.fx][k] = (out[t.fx][k] || 0) + t.v; }
    else if (STAT_FX.includes(t.fx)) out[t.fx] = (out[t.fx] || 0) + t.v;
    else if (t.fx !== 'shiny') fx[t.fx] = (fx[t.fx] || 0) + t.v;
  }
  return out;
}

// Tirage d'une carte quand une créature tombe : parmi ses cartes, les rares sortent moins souvent.
export function rollCard(src, luck = 0) {
  const list = cardsOf(src); if (!list.length) return null;
  const ws = list.map(id => CARD_RARITIES[CARDS[id].rarity].w);
  if (Math.random() > Math.min(1, Math.max(...ws) * (1 + luck / 100) * 1.4)) return null;
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) if ((r -= ws[i]) <= 0) return list[i];
  return list[0];
}
// Carte offerte (quête) : d'abord une carte jamais vue parmi les créatures déjà rencontrées.
export function cardReward(save) {
  const have = (save.curio && save.curio.cards) || {};
  const pool = CARD_IDS.filter(id => !CARDS[id].boss && CARDS[id].rarity <= 2);
  const fresh = pool.filter(id => !have[id]);
  const l = fresh.length ? fresh : pool;
  return l[Math.floor(Math.random() * l.length)];
}
