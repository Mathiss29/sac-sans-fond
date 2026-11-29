// Onglet « Boutique » de l'Atelier : le vieux crapaud, son étagère, la vitrine des reliques.
import { showView, gearIconCanvas, gearSheetReady } from './company.js';
import { gearOf } from './gear.js';
import { ITEMS, TYPE_NAME, itemPrice, RELICS, RELIC_IDS, RELIC_MAX, relicSlots, relicText, relicPrice, shopOf, activeSlots,
  rerollPrice, shopStock, reroll, buy, drawRelic } from './shop.js';
import { shopArt, shopIcon, shopSheetReady, merchantReady, merchantSheet } from './shop-art.js';

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let C = null, tab = null, say = '', frogT = null, lastDraw = null;
// humeur du marchand : 0 repos, 1 parle, 2 content (jusqu'à moodUntil)
let mood = 0, moodUntil = 0;
const setMood = (m, ms = 2200) => { mood = m; moodUntil = performance.now() + ms; };
const L = id => (C.save.level[id] || 0);

const IDLE = ['Croâ ! Tout est frais de ce matin.', 'Ça ne dure qu\'une expédition, croâ.', 'Une potion, un appât, et en route !',
  'Les reliques, elles, c\'est pour la vie.', 'Rien n\'est repris, rien n\'est échangé. Croâ.'];

export function initShop(ctx) {
  C = ctx;
  const box = h('div'); box.id = 'shop'; box.hidden = true;
  $('curio').after(box);
  tab = h('button', 'tab', 'Boutique'); tab.type = 'button'; tab.id = 'tabShop'; tab.dataset.view = 'shop';
  tab.append(h('span', 'tabBang', '!'));
  const after = document.getElementById('tabCurio');
  if (after) after.after(tab); else document.querySelector('#atelier .tabs').append(tab);
  tab.onclick = () => {
    showView('shop'); shopOf(C.save).news = 0; C.write();
    say = IDLE[Math.floor(Math.random() * IDLE.length)]; setMood(1); render(); shopRefresh();
  };
  Promise.all([gearSheetReady, shopSheetReady, merchantReady]).then(() => { if (!box.hidden) render(); });
  shopRefresh();
}
export function shopRefresh() {
  if (!C) return;
  const on = L('shop') > 0;
  tab.hidden = !on;
  if (!on) return;
  const s = shopOf(C.save);
  // nouveau stock après chaque expédition : point d'exclamation
  tab.classList.toggle('bang', $('shop').hidden && (s.news > 0 || s.seen !== C.save.expeditions));
  if (!$('shop').hidden) { s.seen = C.save.expeditions; render(); }
}

function art(id, n = 64) {
  const it = ITEMS[id], cv = h('canvas'), g = cv.getContext('2d');
  cv.width = cv.height = 48; g.imageSmoothingEnabled = false;
  const big = shopIcon(it.cell);
  if (big) g.drawImage(big, 0, 0); else g.drawImage(shopArt(it.type === 'potion' ? 'flask' : it.icon, it.color), 0, 0, 48, 48);
  cv.style.width = cv.style.height = n + 'px';
  return cv;
}
function relicIco(id, n = 40) {
  const cv = h('canvas'); cv.width = cv.height = 64; cv.style.width = cv.style.height = n + 'px';
  const s = gearIconCanvas(RELICS[id].icon); if (s) cv.getContext('2d').drawImage(s, 0, 0);
  return cv;
}
export function shardIco() {
  const cv = h('canvas', 'mIco'); cv.width = cv.height = 64;
  const sh = gearIconCanvas('shard'); if (sh) cv.getContext('2d').drawImage(sh, 0, 0);
  return cv;
}
function frog() {
  const box = h('div', 'shFrog');
  const M = merchantSheet(), cv = h('canvas');
  const fw = M ? Math.floor(M.width / 12) : 96, fh = M ? M.height : 96;
  cv.width = fw; cv.height = fh; cv.className = 'shToad';
  if (M) cv.style.width = fw * 3 + 'px', cv.style.height = fh * 3 + 'px';
  let k = 0;
  const drawF = () => {
    const g = cv.getContext('2d'); g.clearRect(0, 0, fw, fh); g.imageSmoothingEnabled = false;
    if (!M) { g.drawImage(C.enemyFrame('frog', k++, 96), 0, 0); return; }
    if (performance.now() > moodUntil) mood = 0;
    const f = mood * 4 + (mood ? k : Math.floor(k / 2)) % 4; k++;   // repos plus lent
    g.drawImage(M, f * fw, 0, fw, fh, 0, 0, fw, fh);
  };
  drawF(); clearInterval(frogT); frogT = setInterval(() => { if ($('shop').hidden) return; drawF(); }, 260);
  box.append(h('div', 'shSay', say), cv, h('div', 'shPlate', 'Le vieux crapaud'));
  return box;
}

function render() {
  const box = $('shop'); box.innerHTML = '';
  const s = C.save, sh = shopOf(s), g = gearOf(s), fam = C.families();
  box.append(h('div', 'shAwning'));
  // ----- l'étal : crapaud + étagère -----
  const stall = h('section', 'shStall');
  stall.append(frog());
  const shelf = h('div', 'shShelf');
  const row = h('div', 'shItems');
  for (const id of shopStock(s, fam)) {
    const it = ITEMS[id], sold = sh.sold.includes(id), active = sh.active.includes(id), price = itemPrice(s, id);
    const card = h('div', 'shItem ' + it.type + (sold ? ' sold' : ''));
    card.append(h('span', 'shType', TYPE_NAME[it.type]), art(id), h('b', 'shName', it.name), h('span', 'shFx', it.text));
    const tag = h('span', 'shTag num'); tag.append(h('span', 'coin-ico'), ' ' + C.fmt(price));
    card.append(tag);
    const b = h('button', 'btn small', sold ? (active ? 'Actif' : 'Remplacé') : 'Acheter'); b.type = 'button';
    b.disabled = sold || s.coins < price;
    b.onclick = () => {
      if (s.coins < price) return;
      s.coins -= price; buy(s, id); C.play('buy'); setMood(2);
      say = it.type === 'potion' ? 'Bois-la juste avant de partir, croâ !' : 'Ils ne vont pas résister à ça, croâ !';
      change();
    };
    card.append(b); row.append(card);
  }
  shelf.append(row, h('div', 'shPlank'));
  stall.append(shelf);
  box.append(stall);

  // ----- bas : actifs, relance, vitrine -----
  const foot = h('section', 'shFoot');
  const act = h('div', 'shActive');
  act.append(h('span', 'shLbl', '1 expédition'));
  const cap = activeSlots(s.level);
  for (const type of ['potion', 'appat']) for (let i = 0; i < cap[type]; i++) {
    const id = sh.active.filter(a => ITEMS[a].type === type)[i];
    const sl = h('div', 'shSlot' + (id ? ' on' : ''));
    if (id) { sl.append(art(id, 32)); sl.title = `${ITEMS[id].name} : ${ITEMS[id].text}`; } else sl.append(h('span', 'shEmpty', '+'));
    sl.append(h('span', 'shSlotLbl', TYPE_NAME[type]));
    act.append(sl);
  }
  foot.append(act);
  const mid = h('p', 'shHint', 'Potions et appâts actifs à ta prochaine expédition, puis bus. Une nouvelle étagère après chaque expédition.');
  foot.append(mid);
  const rr = h('div', 'shReroll');
  const rp = rerollPrice(s);
  const rb = h('button', 'btn', ''); rb.type = 'button';
  rb.append('Relancer ');
  const rc = h('span', 'shCost num');
  if (rp) rc.append(shardIco(), ' ' + rp); else rc.append('gratuit');
  rb.append(rc);
  rb.disabled = g.shards < rp;
  rb.onclick = () => { if (reroll(s, fam, { get: () => g.shards, add: v => { g.shards += v; } })) { C.play('click'); setMood(1); say = 'Je fouille l\'arrière-boutique… voilà !'; change(); } };
  rr.append(rb, h('span', 'shHint', '1 relance gratuite à chaque expédition'));
  foot.append(rr);
  box.append(foot);

  // ----- vitrine des reliques -----
  const vit = h('section', 'shRelics');
  if (L('relics')) {
    const head = h('div', 'shRelHead');
    head.append(h('h3', '', 'Reliques'), h('span', 'shHint', 'Permanentes. Seules les reliques posées dans la vitrine agissent. Clique pour poser ou retirer.'));
    vit.append(head);
    const n = relicSlots(s.level), slots = h('div', 'shRelSlots');
    for (let i = 0; i < n; i++) {
      const id = sh.eq[i];
      const d = h('button', 'shRelSlot' + (id ? ' on' : '')); d.type = 'button';
      if (id) { d.append(relicIco(id, 40)); d.title = `${RELICS[id].name} : ${relicText(id, sh.relics[id])} · clic : retirer`; d.onclick = () => { sh.eq.splice(i, 1); change(); }; }
      else d.append(h('span', 'shEmpty', '+'));
      slots.append(d);
    }
    vit.append(slots);
    const grid = h('div', 'shRelGrid'), info = h('div', 'shRelInfo');
    info.append(h('span', '', lastDraw ? '' : 'Survole une relique pour la lire.'));
    for (const id of RELIC_IDS) {
      const lv = sh.relics[id] || 0, R = RELICS[id];
      const d = h('button', 'shRelic' + (lv ? '' : ' unknown') + (sh.eq.includes(id) ? ' eq' : '') + (lastDraw && lastDraw.id === id ? ' fresh' : '')); d.type = 'button';
      d.append(relicIco(id, 40));
      if (lv) d.append(h('span', 'shStars', '★'.repeat(lv) + '☆'.repeat(RELIC_MAX - lv)));
      const tell = () => { info.innerHTML = ''; info.append(h('b', '', lv ? R.name : '???'), h('span', lv ? 'ok' : '', lv ? `${relicText(id, lv)} · niveau ${lv}/${RELIC_MAX}${sh.eq.includes(id) ? ' · posée' : ''}` : 'Pas encore trouvée')); };
      d.onmouseenter = tell; d.onfocus = tell;
      if (lv) d.onclick = () => {
        const k = sh.eq.indexOf(id);
        if (k >= 0) sh.eq.splice(k, 1); else { if (sh.eq.length >= n) sh.eq.shift(); sh.eq.push(id); }
        C.play('click'); change();
      };
      grid.append(d);
    }
    vit.append(grid, info);
    if (lastDraw) { const L2 = lastDraw; info.innerHTML = ''; info.append(h('b', '', RELICS[L2.id].name), h('span', 'ok', `${relicText(L2.id, L2.lv)} · niveau ${L2.lv}/${RELIC_MAX}`)); }
    const price = relicPrice(s), left = RELIC_IDS.some(id => (sh.relics[id] || 0) < RELIC_MAX);
    const db = h('button', 'btn', ''); db.type = 'button';
    db.append('Tirer une relique ');
    const dc = h('span', 'shCost num'); dc.append(shardIco(), ' ' + price); db.append(dc);
    db.disabled = !left || g.shards < price;
    db.onclick = () => {
      if (g.shards < price) return;
      g.shards -= price; lastDraw = drawRelic(s);
      if (lastDraw) { C.play(lastDraw.isNew ? 'gold' : 'buy'); setMood(lastDraw.isNew ? 2 : 1); say = lastDraw.isNew ? `${RELICS[lastDraw.id].name} ! Une belle pièce, croâ.` : `Encore ${RELICS[lastDraw.id].name} : elle passe au niveau ${lastDraw.lv}.`; }
      change();
    };
    const rf = h('div', 'shRelFoot'); rf.append(db, h('span', 'shHint', left ? 'Un doublon fait monter la relique (3 niveaux).' : 'Toutes les reliques sont au maximum !'));
    head.after(rf);
  } else {
    vit.append(h('h3', '', 'Reliques'), h('p', 'shHint', 'Achète « Reliques » dans l\'arbre (Curiosités) pour ouvrir la vitrine.'));
  }
  box.append(vit);
}
function change() { C.write(); C.onChange(); render(); }
