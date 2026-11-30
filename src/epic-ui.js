// Onglet « Épopée » de l'Atelier : ton épopée (chiffres de la partie), bestiaire et garde-robe.
import { ENEMIES, ZONES, LEVELS, HEROES, ALL_HEROES, COSTUMES, TIERS, MASTERY, CLASS_ULTS, CLASS_ULT_GOAL } from './data.js';
import { SPR } from './sprites.js';
import { setFxIntense } from './render.js';
import { setBigText } from './numbers.js';
import { NODES } from './tree.js';
import { showView } from './company.js';
import { setVolumes, TRACK_TITLES, hasTrack, setJuke, jukeTrack } from './audio.js';
import { copyReport } from './bugreport.js';
import { CHALLENGES, roman } from './rebirth.js';
export const VERSION = '1.0.16';
// Journal des versions, du plus récent au plus ancien.
export const JOURNAL = [
  ['1.0.16', 'Équilibrage', ['Le surplus du sac plein est plafonné : au plus un sac plein sauvé par expédition', 'Triple fond : 15 % du surplus perdu retombe à la Déchirure (au lieu de 50 %), au plus un sac plein', 'Le sac grandit avec le voyage : Coutures solides et Coutures doubles se débloquent au fil des boss vaincus', 'Bulle des boss : les héros visent d\'abord les gardes, et les gardes du Marais et des Grottes ne reviennent qu\'une fois (à 50 %)', 'Les voleurs ne vident plus les boss : une miette de la prime par coup', 'Les boss du milieu du voyage (Bois d\'automne au Désert de cuivre) sont plus solides', 'Début plus rapide : les premières compétences coûtent 30 % de moins', 'Correction : le bilan ne plante plus quand une carte tombe juste après l\'achat du Cabinet de curiosités'],],
  ['1.0.15', 'Albums de cartes', ['Complète toutes les cartes d\'une région pour un bonus permanent, même sans les équiper (12 albums)', 'Nouveau classeur : feuillette tes albums page par page', 'Une carte secrète attend celui qui réunit les 59 cartes', '7 titres de collectionneur (Curieux, Œil de pie, Chasseur de brillantes, Étoilé, Archiviste…), chacun avec un bonus permanent', 'Un clic sur la grande carte l\'affiche en plein écran']],
  ['1.0.14', 'La renaissance', ['Après l\'Ombre du sac au Néant II, ta compagnie peut renaître : tout repart de la Clairière, dans un monde plus dur (PV des ennemis ×2, butin ×1,5 à chaque renaissance) et avec +10 % de chance de rareté', 'Les âmes gagnées à chaque renaissance s\'échangent dans l\'Autel des âmes : 10 bonus permanents (dégâts, butin, temps, besaces, rareté astrale…)', 'Nouvelle rareté astrale, réservée aux renaissances : effet unique renforcé, cadre d\'étoiles et besace bleu nuit', 'Le premier boss vaincu après chaque renaissance lâche une besace astrale', 'Une étoile tourne autour du sac par renaissance, et les héros portent une auréole', 'Ombre éveillée : un boss réservé aux renaissances, au fond du sac (+15 âmes et une besace astrale à la première victoire de chaque vie)', 'Un défi par vie (sans classe, sans cartes, éclair, sans forge, frugal) : réussi, les âmes de la renaissance sont ×1,5', 'Classement de tes renaissances dans l\'Épopée : temps, expéditions, record, âmes, défi', 'Tenue astrale dans la garde-robe à la 3e renaissance', 'Succès « Sans faute » : 3 défis réussis d\'affilée = âmes +10 % pour toujours', 'Compteur d\'âmes pendant l\'expédition, avec ce que rapporterait une renaissance', 'Prêt pour une musique propre à l\'Ombre éveillée', 'Merci Mycs pour l\'idée !']],
  ['1.0.13', 'Cartes illustrées', ['Les 59 cartes ont maintenant leur propre illustration peinte']],
  ['1.0.12', 'Des sacs peints', ['Le sac est peint pour chaque matière (toile, cuir, soie, céleste, démon, néant) et change d\'allure en se remplissant : presque vide, rond, plein de pièces, puis prêt à craquer', 'Les besaces de butin sont peintes selon leur rareté, et la besace en or brille', 'Les icônes de sac de l\'arbre utilisent les nouveaux sacs']],
  ['1.0.11', 'Un monde peint', ['Les 10 régions d\'expédition sont peintes : sol, décor, eau et chemins propres à chaque région (lave aux Enfers, nuages au ciel, vide étoilé au Néant)', 'Les arbres passent devant les héros et deviennent transparents quand on passe derrière, et ils se balancent au vent', 'Les 10 antres de boss et les 3 salles de donjon (crypte, bibliothèque, trésor) ont chacun leur décor peint, avec leurs lueurs', 'Nouvelle carte du monde peinte', 'L\'arbre de compétences se trouve maintenant dans l\'atelier du vieux mage']],
  ['1.0.10', 'La boutique du vieux crapaud', ['Nouvel onglet Boutique : une étagère de potions et d\'appâts pour la prochaine expédition (une potion et un appât actifs), nouvelle étagère à chaque retour, une relance gratuite', 'Appâts : rois, boursouflés, lapin d\'or sûr de passer, feux follets dorés, un événement de plus', 'Reliques permanentes : 12 à collectionner contre des éclats, 3 niveaux chacune, posées dans la vitrine', 'Nouvel onglet Quêtes : le crapaud propose 3 quêtes nommées, tu choisis laquelle accepter, récompenses affichées (éclats, carte, besace, clé)', 'Donjon dans l\'onglet Quêtes : une clé = 2 minutes contre un gardien, besace épique garantie', 'Nouveaux nœuds : Grande vitrine, Ceinture d\'alchimiste'],],
  ['1.0.9', 'Cartes à collectionner', ['59 cartes : une ou deux par créature, une par boss et par créature d\'événement', 'Cinq raretés, de commune à mythique, chacune avec son effet visuel (reflet, holographique, aura)', 'Des effets qui changent ta façon de jouer : « Heure dorée », « Départ en trombe », « Chef de meute »…', 'Les doublons remplissent la carte jusqu\'à 5 étoiles', 'Nouvel écran des cartes : filtres par région, grande carte, 5 emplacements dont une carte de boss', 'Les cartes gagnées se retournent à la fin de l\'expédition, avec un dos aux couleurs de leur région', 'Cartes brillantes : une carte sur 50, cadre doré et effet ×1,5', 'Fonds animés : neige, braises, spores, lucioles…']],
  ['1.0.8', 'Des chiffres lisibles', ['Nouveaux chiffres pixel : le 7 ne ressemble plus à un 1, ni le 5 à un S (merci Mycs)', 'La bourse et les gains défilent au lieu de sauter, et le nombre exact s\'affiche au survol des nombres abrégés', 'Bonus en vert et malus en rouge dans les fiches', 'Option « Gros textes » dans Options et journal', 'Survole le total d\'une expédition pour voir d\'où vient le butin', 'Record battu : le compteur s\'allume en or']],
  ['1.0.7', 'Les fanfares', ['Une fanfare joue à chaque nouveau palier du sac, avec un son propre à chaque sac (cuir, soie, céleste, démon, néant)', 'La musique baisse le temps de la fanfare'],],
  ['1.0.6', 'Retours des joueurs', ['Les sbires des boss ne sortent plus de l\'antre quand on les frappe (ni de la carte)', 'Fiche d\'équipement de la Compagnie lisible : les noms et effets ne débordent plus', 'Réserve plus grande : 50 places, +20 par niveau du Coffre de l\'armurier, et cases plus grandes', 'Zones de chasse expliquées : texte plus clair, l\'ovale s\'éclaire sous le gant, le vieux mage les présente la première fois', 'Vraie courbe de rareté : épiques dès le Marais, légendaires dès les Cimes gelées, mythiques dans les niveaux II', 'Niveaux II : +50 % de chance de rareté', 'Compteur de chance d\'épique visible dans la réserve', 'Besace en or : rare au minimum, épique dès les Cimes gelées', 'Grande annonce au tout premier légendaire (et au premier mythique), avec fanfare', 'La carte du monde montre les raretés possibles dans chaque niveau']],
  ['1.0.5', 'Le juke-box', ['Nouvelles musiques : « Autumn Quest » au Bois d\'automne, « Frostpeak Ascent » aux Cimes gelées, « Copper Dunes Caravan » au Désert de cuivre, « Crystal Hollow Echoes » aux Grottes de cristal, « Glowmoss Lullaby » à la Forêt luminescente, « Brimstone March » aux Enfers et « Skyward Isles » aux Îles célestes', 'Juke-box dans l\'Épopée : réécoute les musiques déjà entendues', 'Petite fanfare quand une besace légendaire ou mythique tombe', 'Prêt pour un thème par antre de boss, des versions nuit au niveau II et une musique de donjon'],],
  ['1.0.4', 'Le chemin de l\'antre', ['La condition pour ouvrir l\'antre du boss est écrite sur la case de la région, avec ton record de palier', 'Le portail scellé dit quoi faire et montre une jauge', 'Le portail s\'ouvre dès que le sac atteint la soie, sans attendre l\'expédition suivante', 'Le vieux mage explique l\'antre à la première ouverture', 'Portails ouverts ou scellés sur la carte du monde', 'Nouvelle quête : ouvrir le portail d\'une région', 'Deux nouvelles astuces sur l\'accueil', 'Sac de soie plus vite : Cuir 200, Soie 1 200, premier palier à 100 pièces, Coutures solides à 4 niveaux par palier atteint', 'Succès « Portier » : les 10 portails ouverts = butin des boss ×1,25', 'Ouverture du portail plus spectaculaire', 'Le boss dort 3 s dans son antre, avec un compte à rebours', 'Chaque portail prend la couleur de son boss']],
  ['1.0.3', 'L\'accueil', ['Écran d\'accueil avec le logo animé et sa musique « Magical Coin Path » : Jouer ou Continuer, Réglages, Nouveautés, Crédits', 'Astuces du vieux mage et icône d\'onglet', 'Lien vers le site d\'Ombrelune Studio', 'Bouton « ⌂ Menu » dans l\'Atelier pour revenir à l\'accueil']],
  ['1.0.2', 'Les classes', ['Les 24 classes ont leur sprite, et la fiche de l\'arbre montre les deux classes du choix en animation', 'Effets d\'attaque propres à chaque classe et à chaque voie des nouveaux héros', 'Pose de victoire de l\'équipe sur l\'écran de fin d\'expédition', 'Un petit air par lignée quand tu prends une classe', 'Option « Effets intenses »']],
  ['1.0.1', 'Corrections', ['Les pièces ne tournent plus autour du sac sans y entrer', 'Filons fluides même en fin de partie, avec une jauge de l\'or restant', 'Bouton « 🐞 Bug » : copie un rapport à coller sur Discord']],
  ['1.0', 'Le grand voyage', ['10 régions et 20 niveaux sur une carte du monde (touche M), chacune avec son boss et sa mécanique', 'Ultimes à épreuve (E, R, T, Y) et changements de classe à deux rangs', '5 nouveaux héros : voleur, druide, ingénieur, alchimiste, invocateur', 'Lutin, pie et chien des Enfers ; 7 nouveaux événements', 'Curiosités : cartes de créature, boutique du vieux crapaud, quêtes, donjons', 'Épopée : bilan de la partie, bestiaire, garde-robe, options', 'Sauvegarde exportable, volumes séparés, flèches vers le portail, grande mini-carte (Tab)']],
  ['0.9', 'La forge', ['Compagnie, équipement en 5 raretés, ensembles, forge, album']],
  ['0.8', 'Le rendu', ['Nouveau rendu fidèle, grand arbre en croix, musiques']],
];

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let C = null, tab = null, sub = 'epic';
const L = id => (C.save.level[id] || 0);

// Fin d'expédition : on cumule les chiffres de la partie et le bestiaire.
export function recordRun(save, r, gained) {
  const st = save.epic || (save.epic = { coins: 0, kills: 0, time: 0, events: 0, bestTier: 0 });
  st.coins += gained; st.kills += r.kills || 0; st.time += r.t || 0; st.events += r.eventsGot || 0; st.bestTier = Math.max(st.bestTier, r.tier || 0);
  const b = save.bestiary || (save.bestiary = {});
  for (const [k, n] of Object.entries(r.killsBy || {})) b[k] = (b[k] || 0) + n;
}
export const costumesWon = save => COSTUMES.filter(c => c.reborn ? ((save.rebirth && save.rebirth.n) || 0) >= c.reborn : Object.values(save.bosses || {}).filter(v => v > 0).length >= c.need);
export function heroTints(save) {
  if (!(save.level.looks > 0)) return {};
  const out = {};
  for (const [k, id] of Object.entries(save.looks || {})) { const c = COSTUMES.find(x => x.id === id); if (c && c.tint) out[k] = c.tint; }
  return out;
}

export function initEpic(ctx) {
  C = ctx;
  const tabs = document.querySelector('#atelier .tabs');
  tab = h('button', 'tab', 'Épopée'); tab.type = 'button'; tab.id = 'tabEpic'; tab.dataset.view = 'epic';
  tabs.append(tab);
  tab.onclick = () => { showView('epic'); render(); };
}
export function epicRefresh() { if (C && !$('epic').hidden) render(); }

const fmtTime = s => { s = Math.floor(s); const hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60; return hh ? `${hh} h ${String(mm).padStart(2, '0')}` : `${mm} min`; };

function render() {
  const box = $('epic'); box.innerHTML = '';
  const nav = h('nav', 'epNav');
  const subs = [['epic', 'Ton épopée'], ['beasts', 'Bestiaire'], ['classes', 'Classes'], ['looks', 'Garde-robe'], ['juke', 'Juke-box'], ['opts', 'Options et journal']];
  if (C.save.rebirth && C.save.rebirth.n) subs.splice(1, 0, ['reborn', 'Renaissances']);
  for (const [id, label] of subs) {
    const b = h('button', 'cSubTab' + (sub === id ? ' on' : ''), label); b.type = 'button';
    b.onclick = () => { sub = id; render(); };
    nav.append(b);
  }
  box.append(nav);
  const body = h('div', 'epBody'); box.append(body);
  if (sub === 'reborn') renderReborn(body); else if (sub === 'epic') renderEpic(body); else if (sub === 'beasts') renderBeasts(body); else if (sub === 'classes') renderClasses(body); else if (sub === 'opts') renderOpts(body); else if (sub === 'juke') renderJuke(body); else renderLooks(body);
}

function renderEpic(body) {
  const s = C.save, st = s.epic || {}, bosses = s.bosses || {};
  const won = LEVELS.filter(l => bosses[l.id] > 0).length;
  const bought = NODES.filter(n => !n.soon && (s.level[n.id] || 0) > 0).length, live = NODES.filter(n => !n.soon).length;
  const heroes = ALL_HEROES.filter(k => C.stats().heroes[k] > 0).length;
  const cards = s.curio ? Object.keys(s.curio.cards).length : 0;
  const items = s.gear ? Object.keys(s.gear.found || {}).length : 0;
  const tiles = [
    ['Expéditions', C.fmt(s.expeditions)], ['Temps de jeu', fmtTime(st.time || 0)], ['Pièces gagnées', C.fmt(st.coins || 0)],
    ['Record d\'une expédition', C.fmt(s.best || 0)], ['Ennemis vaincus', C.fmt(st.kills || 0)], ['Événements réussis', C.fmt(st.events || 0)],
    ['Boss de niveau vaincus', `${won} / ${LEVELS.length}`], ['Meilleur sac', TIERS[Math.min(TIERS.length - 1, s.maxTier || 0)].name], ['Compétences', `${bought} / ${live}`],
    ['Héros dans la compagnie', `${heroes} / ${ALL_HEROES.length}`], ['Cartes', String(cards)], ['Objets découverts', String(items)],
  ];
  if (s.rebirth && s.rebirth.n) tiles.push(['Renaissances', String(s.rebirth.n)], ['Âmes gagnées', String(s.rebirth.earned || 0)]);
  const grid = h('div', 'epTiles');
  for (const [a, v] of tiles) { const d = h('div', 'epTile'); d.append(h('span', 'epV', v), h('span', 'epK', a)); grid.append(d); }
  body.append(grid);
  // frise des régions
  const fr = h('div', 'epRegions');
  for (const z of ZONES) {
    const a = bosses[z.id] > 0, b = bosses[z.id + '2'] > 0;
    const d = h('div', 'epReg' + (a ? ' a' : '') + (b ? ' b' : ''));
    d.style.setProperty('--g', z.ground[0]); d.style.setProperty('--bc', z.boss.color || '#ff9a46');
    d.append(h('b', '', z.name), h('span', '', (a ? '♛' : '·') + ' ' + (b ? '♛' : '·')));
    const ms = MASTERY[z.id], on = L('mastery') > 0;
    if (ms && on) d.append(h('i', 'epMast' + (b ? ' ok' : ''), (b ? '★ ' : '☆ ') + ms[2]));
    d.title = `${z.boss.name} : ${a ? 'vaincu' : 'pas encore'} · niveau II : ${b ? 'vaincu' : 'pas encore'}` + (ms && on ? ` · maîtrise : ${ms[2]}${b ? ' (acquise)' : ''}` : '');
    fr.append(d);
  }
  body.append(h('h3', '', 'Régions'), fr);
}

// Classement des renaissances : une ligne par vie, les meilleurs temps, expéditions et records en or
function renderReborn(body) {
  const r = C.save.rebirth || {}, hist = r.history || [];
  body.append(h('h3', '', `Tes renaissances · ${r.n || 0}`));
  if (!hist.length) { body.append(h('p', 'cuHint', 'Le classement se remplit à chaque renaissance.')); return; }
  body.append(h('p', 'cuHint', 'Une ligne par vie. ★ : ton meilleur temps, le moins d\'expéditions et ton plus gros record.'));
  const minT = Math.min(...hist.map(e => e.time || Infinity)), minE = Math.min(...hist.map(e => e.exps || Infinity)), maxB = Math.max(...hist.map(e => e.best || 0));
  const t = h('table', 'epRebTable'), hd = h('tr');
  for (const c of ['Renaissance', 'Temps de jeu', 'Expéditions', 'Record', 'Âmes', 'Défi', 'Ombre éveillée']) hd.append(h('th', '', c));
  t.append(hd);
  for (const e of [...hist].reverse()) {
    const tr = h('tr');
    tr.append(h('td', '', ROMAN_N(e.n)), h('td', e.time === minT ? 'best' : '', fmtTime(e.time || 0)), h('td', e.exps === minE ? 'best' : '', String(e.exps || 0)),
      h('td', e.best === maxB ? 'best' : '', C.fmt(e.best || 0)), h('td', '', '+' + (e.gain || 0)),
      h('td', e.challenge ? (e.challengeOk ? 'ok' : 'ko') : '', e.challenge ? (CHALLENGES[e.challenge] ? CHALLENGES[e.challenge].name : e.challenge) + (e.challengeOk ? ' ✓' : ' ✗') : '—'),
      h('td', '', e.awake ? `${e.awake} fois` : '—'));
    t.append(tr);
  }
  body.append(t);
}
const ROMAN_N = n => roman(n);

// bestiaire animé : les créatures déjà vues bougent (6 images par seconde)
let anim = [], animTimer = null;
function animate() {
  if (!anim.length || $('epic').hidden || sub !== 'beasts' || !anim[0].cv.isConnected) { animTimer = null; return; }
  const f = Math.floor(performance.now() / 160);
  for (const a of anim) { const x = a.cv.getContext('2d'), z = a.size || 44; x.clearRect(0, 0, z, z); x.drawImage(C.enemyFrameIcon(a.k, a.seq ? a.seq[f % a.seq.length] : f % a.n, z), 0, 0); }
  animTimer = setTimeout(animate, 160);
}
function renderBeasts(body) {
  anim = [];
  if (!animTimer) animTimer = setTimeout(animate, 160);
  const b = C.save.bestiary || {};
  const ids = Object.keys(ENEMIES).filter(k => k !== 'boss');
  const seen = ids.filter(k => b[k] > 0).length;
  body.append(h('p', 'cuHint', `${seen} / ${ids.length} créatures rencontrées. Survole une fiche pour la lire.`));
  const grid = h('div', 'epBeasts');
  const ROLE = { weak: 'Faible, en nombre', fast: 'Rapide, esquive', tough: 'Costaud, lent' };
  for (const k of ids) {
    const n = b[k] || 0, def = ENEMIES[k];
    const d = h('div', 'epBeast' + (n ? '' : ' unknown'));
    const cv = h('canvas'); cv.width = cv.height = 44; cv.getContext('2d').drawImage(C.enemyFrameIcon(k, 0), 0, 0);
    if (n) anim.push({ cv, k, n: C.enemyFrameCount(k) });
    d.append(cv, h('b', '', n ? def.name : '???'), h('span', '', n ? `${C.fmt(n)} vaincus` : 'jamais vu'));
    if (n) {
      const zone = ZONES.find(z => z.spawn && z.spawn[k]);
      d.title = `${def.name} · ${def.role ? ROLE[def.role] : def.king ? 'Se divise en mourant' : def.puffer ? 'Gonfle avec le temps' : def.healer ? 'Soigne ses voisins' : def.bandit ? 'Vole tes pièces' : def.mvp ? 'Rare, file très vite' : 'Créature d\'événement'}${zone ? ' · ' + zone.name : ''}`;
    }
    grid.append(d);
  }
  body.append(grid);
  const bossGrid = h('div', 'epBosses');
  for (const z of ZONES) {
    const n = (b['boss:' + z.id] || 0) + (b['boss:' + z.id + '2'] || 0);
    const d = h('div', 'epBeast boss' + (n ? '' : ' unknown'));
    d.style.setProperty('--bc', z.boss.color || '#ff9a46');
    // portrait : en boucle (repos puis attaque) une fois vaincu, silhouette endormie avant
    const look = z.boss.look || 'boss', cv = h('canvas'); cv.width = cv.height = 104;
    if (C.enemyFrameCount(look) >= 8) {
      const x = cv.getContext('2d'); x.drawImage(C.enemyFrameIcon(look, n || C.enemyFrameCount(look) < 12 ? 0 : 10, 104), 0, 0);
      if (n) anim.push({ cv, k: look, size: 104, seq: [0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 6, 7] });
      else { x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(20,14,24,.85)'; x.fillRect(0, 0, 104, 104); }
      d.append(cv);
    }
    d.append(h('b', '', n ? z.boss.name : '???'), h('span', '', n ? `${n} fois · ${z.boss.lair}` : z.name));
    bossGrid.append(d);
  }
  const sv = C.save, lairs = sv.lairs || {}, bo = sv.bosses || {};
  const nP = ZONES.filter(z => lairs[z.id] || lairs[z.id + '2'] || bo[z.id] > 0 || bo[z.id + '2'] > 0 || (z.id === 'clairiere' && sv.lairOpen)).length;
  const portier = h('p', 'epPortier', sv.portier ? `🏆 Portier : les ${ZONES.length} portails sont ouverts · butin des boss ×1,25` : `Portails ouverts : ${nP} / ${ZONES.length} · tous ouverts = succès « Portier » (butin des boss ×1,25)`);
  body.append(h('h3', '', 'Boss'), portier, bossGrid);
}

// Codex des classes : chaque classe de l'arbre, animée une fois choisie, en silhouette sinon.
let clsAnim = [], clsTimer = null;
const sheetFor = id => { const S = SPR.sheets || {}, ok = k => S[k] && S[k].img.idle && S[k].img.idle.naturalWidth; return ok(id) ? S[id] : ok(id.slice(0, 3)) ? S[id.slice(0, 3)] : null; };
function drawCls(cv, sh, f, dark) {
  const x = cv.getContext('2d'), [cw, ch] = sh.cell, sc = 2;
  x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingEnabled = false;
  x.drawImage(sh.img.idle, (f % sh.anims.idle) * cw, 0, cw, ch, (cv.width - cw * sc) / 2, cv.height - ch * sc, cw * sc, ch * sc);
  if (dark) { x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(20,14,24,.9)'; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over'; }
}
function animateCls() {
  if (!clsAnim.length || $('epic').hidden || sub !== 'classes' || !clsAnim[0].cv.isConnected) { clsTimer = null; return; }
  const f = Math.floor(performance.now() / 160);
  for (const a of clsAnim) drawCls(a.cv, a.sh, f, false);
  clsTimer = setTimeout(animateCls, 160);
}
function renderClasses(body) {
  clsAnim = [];
  if (!clsTimer) clsTimer = setTimeout(animateCls, 160);
  const all = NODES.filter(n => n.type === 'cls');
  const got = all.filter(n => L(n.id) > 0).length;
  body.append(h('p', 'cuHint', `${got} / ${all.length} classes choisies. Une voie de rang 2 débloque un ultime de classe après ${CLASS_ULT_GOAL} lancers de l'ultime de sa lignée.`));
  const lines = ALL_HEROES.filter(k => all.some(n => n.branch === k));
  const cnt = C.save.clsUlt || {};
  for (const ln of lines) {
    const grid = h('div', 'epClasses');
    for (const n of all.filter(m => m.branch === ln)) {
      const on = L(n.id) > 0, sh = sheetFor(n.id) || sheetFor(ln), d = h('div', 'epCls' + (on ? ' on' : ''));
      const cv = h('canvas'); cv.width = 96; cv.height = 100;
      if (sh) { drawCls(cv, sh, 0, !on); if (on) clsAnim.push({ cv, sh }); } else cv.className = 'noArt';
      d.append(cv, h('b', '', n.name), h('span', '', (n.badge || '') + (on ? ' · choisie' : '')));
      const cu = CLASS_ULTS[n.id];
      if (cu) d.append(h('i', 'epClsUlt' + ((cnt[n.id] || 0) >= CLASS_ULT_GOAL ? ' ok' : ''), `${cu[0]} : ${Math.min(CLASS_ULT_GOAL, cnt[n.id] || 0)}/${CLASS_ULT_GOAL}`));
      d.title = n.desc + (cu ? ` · Ultime de classe : ${cu[1]}` : '');
      grid.append(d);
    }
    body.append(h('h3', '', HEROES[ln] ? HEROES[ln].plural : ln), grid);
  }
}

function renderLooks(body) {
  if (!L('looks')) { body.append(h('p', 'cuHint', 'Achète « Garde-robe » dans l\'arbre (Équipement) pour changer la tenue de tes héros.')); return; }
  const s = C.save, won = costumesWon(s).map(c => c.id);
  s.looks = s.looks || {};
  body.append(h('p', 'cuHint', 'Chaque boss de niveau vaincu peut débloquer une tenue. Clique pour habiller une lignée.'));
  for (const k of ALL_HEROES.filter(t => C.stats().heroes[t] > 0)) {
    const row = h('div', 'epLookRow');
    const cv = h('canvas'); cv.width = cv.height = 68; C.drawHeroIcon(cv.getContext('2d'), k);
    row.append(cv, h('b', '', HEROES[k].plural));
    const opts = h('div', 'epLookOpts');
    for (const c of COSTUMES) {
      const ok = won.includes(c.id), cur = (s.looks[k] || 'base') === c.id;
      if (c.reborn && !ok && !((s.rebirth && s.rebirth.n) > 0)) continue;   // la tenue astrale reste cachée avant la 1re renaissance
      const b = h('button', 'epLook' + (cur ? ' on' : '') + (c.reborn ? ' astral' : ''), ok ? c.name : `🔒 ${c.reborn ? '✧' + c.reborn : c.need}`); b.type = 'button';
      b.style.setProperty('--t', c.tint || '#c4c8b2'); b.disabled = !ok;
      b.title = ok ? c.name : c.reborn ? `Renais ${c.reborn} fois` : `Bats ${c.need} boss de niveau`;
      b.onclick = () => { s.looks[k] = c.id; C.write(); C.onChange(); render(); };
      opts.append(b);
    }
    row.append(opts); body.append(row);
  }
}

// Juke-box : les musiques déjà entendues, à réécouter quand on veut.
function renderJuke(body) {
  const heard = C.save.heard || {}, list = TRACK_TITLES.filter(([id]) => hasTrack(id));
  const got = list.filter(([id]) => heard[id]).length;
  body.append(h('h3', '', `Juke-box · ${got} / ${list.length} musiques`));
  body.append(h('p', 'cuHint', 'Une musique s\'ajoute la première fois que tu l\'entends. Choisis-en une : elle joue partout jusqu\'à ce que tu l\'arrêtes.'));
  const grid = h('div', 'jkList');
  for (const [id, title, where] of list) {
    const ok = !!heard[id], on = jukeTrack() === id;
    const b = h('button', 'jkTrack' + (on ? ' on' : '') + (ok ? '' : ' locked')); b.type = 'button'; b.disabled = !ok;
    b.append(h('span', 'jkIcon', on ? '♪' : ok ? '▶' : '🔒'), h('b', '', ok ? title : '???'), h('span', 'jkWhere', where));
    b.onclick = () => { setJuke(on ? null : id); C.play && C.play('click'); render(); };
    grid.append(b);
  }
  body.append(grid);
  if (jukeTrack()) { const st = h('button', 'btn small second', 'Revenir à la musique du jeu'); st.type = 'button'; st.onclick = () => { setJuke(null); render(); }; const bb = h('div', 'epBtns'); bb.append(st); body.append(bb); }
}

export function applyVolumes(save) { const v = save.vol || { sfx: 1, music: 1 }; setVolumes(v.sfx, v.music); }
function renderOpts(body) {
  const s = C.save; s.vol = s.vol || { sfx: 1, music: 1 };
  body.append(h('h3', '', `Sac sans Fond · version ${VERSION}`));
  for (const [k, label] of [['music', 'Musique'], ['sfx', 'Bruitages']]) {
    const row = h('label', 'epVol'); const r = h('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = Math.round(s.vol[k] * 100);
    const out = h('span', 'num', r.value + ' %');
    r.oninput = () => { s.vol[k] = r.value / 100; out.textContent = r.value + ' %'; applyVolumes(s); };
    r.onchange = () => C.write();
    row.append(h('span', '', label), r, out); body.append(row);
  }
  { const row = h('label', 'epVol epFx'), cb = h('input'); cb.type = 'checkbox'; cb.checked = !!s.fxIntense;
    cb.onchange = () => { s.fxIntense = cb.checked; setFxIntense(cb.checked); C.write(); };
    row.append(h('span', '', 'Effets intenses'), cb, h('span', 'cuHint', 'ondes, coups et éclairs plus grands')); body.append(row); }
  { const row = h('label', 'epVol epFx'), cb = h('input'); cb.type = 'checkbox'; cb.checked = !!s.bigText;
    cb.onchange = () => { s.bigText = cb.checked; setBigText(cb.checked); C.write(); };
    row.append(h('span', '', 'Gros textes'), cb, h('span', 'cuHint', 'fiches, infobulles et petits textes 20 % plus grands')); body.append(row); }
  body.append(h('h3', '', 'Sauvegarde'));
  body.append(h('p', 'cuHint', 'Copie ce texte pour garder ta partie ou la reprendre sur un autre appareil. Colle un texte de sauvegarde puis « Importer » pour la charger.'));
  const ta = h('textarea', 'epSave'); ta.rows = 4; ta.spellcheck = false;
  const btns = h('div', 'epBtns');
  const ex = h('button', 'btn small', 'Exporter'); ex.type = 'button';
  ex.onclick = () => { ta.value = C.exportSave(); ta.select(); const ok = () => { ex.textContent = 'Copié !'; }, ko = () => { ex.textContent = 'Sélectionné : copie-le'; }; try { navigator.clipboard.writeText(ta.value).then(ok, ko); } catch (e) { ko(); } };
  const im = h('button', 'btn small second', 'Importer'); im.type = 'button';
  const msg = h('span', 'cuHint', '');
  im.onclick = () => { const err = C.importSave(ta.value.trim()); if (err) msg.textContent = err; };
  btns.append(ex, im, msg); body.append(ta, btns);
  body.append(h('h3', '', 'Signaler un bug'));
  body.append(h('p', 'cuHint', 'Copie un petit rapport (version, appareil, fluidité, partie en cours, dernières erreurs) à coller sur Discord avec ce qui s\'est passé. Rien n\'est envoyé tout seul.'));
  const bug = h('button', 'btn small', '🐞 Copier le rapport'); bug.type = 'button'; bug.onclick = () => copyReport(bug);
  const bb = h('div', 'epBtns'); bb.append(bug); body.append(bb);
  body.append(h('h3', '', 'Journal'));
  for (const [v, title, lines] of JOURNAL) {
    const d = h('div', 'epJournal'); d.append(h('b', '', `${v} · ${title}`));
    const ul = h('ul'); for (const l of lines) ul.append(h('li', '', l)); d.append(ul); body.append(d);
  }
}

// Réglages réutilisés par l'écran d'accueil (mêmes options que l'onglet Épopée).
export function renderOptions(body) { renderOpts(body); }
