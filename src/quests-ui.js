// Onglet « Quêtes » de l'Atelier : le tableau du vieux crapaud, la quête choisie, la ligne du donjon.
import { showView, gearIconCanvas, gearSheetReady } from './company.js';
import { questsOf, questSlots, questText, questWhere, rewardText, accept, abandon, DUNGEON_LOOT } from './quests.js';
import { shardIco } from './shop-ui.js';
import { shopArt, shopIcon, ICON, shopSheetReady, merchantReady, merchantSheet } from './shop-art.js';

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let C = null, tab = null, sel = null;
const L = id => (C.save.level[id] || 0);
const KIND_ICON = { tier: 'satchel', coins: 'purse', events: 'seal', boss: 'skull', portal: 'moon', elite: 'sword', golds: 'coin' };
const REW_ART = { card: 'card', key: 'key' }, REW_CELL = { card: ICON.cards, key: ICON.key };

export function initQuests(ctx) {
  C = ctx;
  const box = h('div'); box.id = 'quests'; box.hidden = true;
  $('curio').after(box);
  tab = h('button', 'tab', 'Quêtes'); tab.type = 'button'; tab.id = 'tabQuests'; tab.dataset.view = 'quests';
  tab.append(h('span', 'tabBang', '!'));
  const after = document.getElementById('tabShop') || document.getElementById('tabCurio');
  if (after) after.after(tab); else document.querySelector('#atelier .tabs').append(tab);
  tab.onclick = () => { showView('quests'); questsOf(C.save).news = 0; C.write(); render(); questsRefresh(); };
  Promise.all([gearSheetReady, shopSheetReady, merchantReady]).then(() => { if (!box.hidden) render(); });
  questsRefresh();
}
export function questsRefresh() {
  if (!C) return;
  const on = L('quests') > 0;
  tab.hidden = !on;
  if (!on) return;
  C.fill();
  const Q = questsOf(C.save);
  tab.classList.toggle('bang', $('quests').hidden && (Q.news > 0 || (Q.keys > 0 && L('dungeon') > 0) || Q.active.length < questSlots(C.save.level)));
  if (!$('quests').hidden) render();
}

function icon(q, n = 32) {
  const cv = h('canvas', 'qIco'); cv.style.width = cv.style.height = n + 'px';
  if (q.kind === 'hunt' || q.kind === 'family') { cv.width = cv.height = 22; cv.getContext('2d').drawImage(C.enemyIcon(q.target), 0, 0); }
  else { cv.width = cv.height = 64; const s = gearIconCanvas(KIND_ICON[q.kind] || 'coin'); if (s) cv.getContext('2d').drawImage(s, 0, 0); }
  return cv;
}
function rewards(q) {
  const d = h('div', 'qRew');
  for (const r of q.rewards || []) {
    const sp = h('span', 'qR rw-' + r.t);
    if (r.t === 'shards') sp.append(shardIco());
    else {
      const cv = h('canvas', 'mIco'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = (REW_CELL[r.t] !== undefined && shopIcon(REW_CELL[r.t])) || (REW_ART[r.t] ? shopArt(REW_ART[r.t]) : gearIconCanvas('satchel'));
      if (s) g.drawImage(s, 0, 0, 64, 64);
      sp.append(cv);
    }
    sp.append(' ' + rewardText(r));
    d.append(sp);
  }
  return d;
}
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

function render() {
  const box = $('quests'); box.innerHTML = '';
  const s = C.save, Q = questsOf(s), slots = questSlots(s.level);
  const all = [...Q.active, ...Q.offers];
  if (!all.find(q => q.id === sel)) sel = (all[0] || {}).id;
  // ----- liste -----
  const list = h('section', 'qList');
  const head = h('div', 'qHead');
  head.append(h('h3', '', 'Quêtes'), h('span', 'qHint', slots > 1 ? `${slots} quêtes à la fois` : '1 quête à la fois'));
  list.append(head);
  const rowOf = (q, on) => {
    const r = h('button', 'qRow' + (on ? ' on' : '') + (q.id === sel ? ' sel' : '')); r.type = 'button';
    const t = h('div', 'qTxt');
    const nm = h('b', '', q.name); if (on) nm.append(h('span', 'qBadge', 'En cours'));
    t.append(nm, h('span', 'qTask', questText(q, C.fmt)), h('span', 'qWhere', questWhere(q) + ' · ' + stars(q.stars)));
    if (on) { const bar = h('div', 'qBar'); const f = h('i'); f.style.width = Math.min(100, q.prog / q.goal * 100) + '%'; bar.append(f); t.append(bar); }
    t.append(rewards(q));
    r.append(icon(q), t);
    r.onclick = () => { sel = q.id; C.play('click'); render(); };
    return r;
  };
  for (const q of Q.active) list.append(rowOf(q, true));
  if (Q.offers.length) list.append(h('div', 'qSep', Q.active.length >= slots ? 'Le tableau du crapaud (termine ta quête pour en prendre une autre)' : 'Le tableau du crapaud'));
  for (const q of Q.offers) list.append(rowOf(q, false));
  // ----- donjon -----
  const dj = h('div', 'qDungeon');
  if (L('dungeon')) {
    const t = h('div', 'qTxt');
    t.append(h('b', '', 'Donjon'), h('span', 'qTask', `${C.levelName()} · 2 minutes, un gardien · 1 clé`), h('span', 'qWhere', `Butin : ${DUNGEON_LOOT}`));
    const keys = h('span', 'qKeys num', `Clés : ${Q.keys}`);
    const b = h('button', 'btn', 'Entrer'); b.type = 'button'; b.disabled = !(Q.keys > 0);
    b.title = Q.keys > 0 ? 'Une seule tentative par clé' : 'Les quêtes donnent des clés de donjon';
    b.onclick = () => C.goDungeon();
    dj.append(t, keys, b);
  } else dj.append(h('span', 'qHint', 'Achète « Donjons » dans l\'arbre : les quêtes donneront des clés.'));
  list.append(dj);
  box.append(list);

  // ----- quête choisie -----
  const q = all.find(x => x.id === sel), on = q && Q.active.includes(q);
  const pane = h('section', 'qPane');
  pane.append(h('h3', '', on ? 'Ta quête' : 'Quête proposée'));
  if (q) {
    const top = h('div', 'qTop');
    const tt = h('div', 'qTxt'); tt.append(h('b', 'qBig', q.name), h('span', 'qTask', questText(q, C.fmt)), h('span', 'qWhere', questWhere(q) + ' · difficulté ' + stars(q.stars)));
    top.append(icon(q, 56), tt);
    pane.append(top);
    const bar = h('div', 'qBar big'); const f = h('i'); f.style.width = Math.min(100, q.prog / q.goal * 100) + '%'; bar.append(f, h('span', 'num', `${C.fmt(Math.min(q.prog, q.goal))} / ${C.fmt(q.goal)}`));
    pane.append(bar, h('p', 'qHint', 'Compte dans tes expéditions, pas dans les donjons.' + (q.zone ? ` Seulement en ${questWhere(q)}.` : '')));
    pane.append(h('h4', '', 'Butin'));
    pane.append(rewards(q));
    const foot = h('div', 'qFoot');
    if (on) {
      const b = h('button', 'ghost', 'Abandonner'); b.type = 'button';
      b.onclick = () => { abandon(s, q.id); C.play('click'); change(); };
      foot.append(b);
    } else {
      const full = Q.active.length >= slots;
      const b = h('button', 'btn', 'Accepter'); b.type = 'button'; b.disabled = full;
      if (full) foot.append(h('span', 'qHint', 'Tu as déjà ' + (slots > 1 ? `${slots} quêtes` : 'une quête') + ' en cours.'));
      b.onclick = () => { if (accept(s, q.id)) { C.play('buy'); C.fill(); change(); } };
      foot.append(b);
    }
    pane.append(foot);
  } else pane.append(h('p', 'qHint', 'Le crapaud n\'a pas de quête pour toi.'));
  const fr = h('div', 'qFrog');
  const M = merchantSheet(), fc = h('canvas');
  if (M) { const fw = Math.floor(M.width / 12); fc.width = fw; fc.height = M.height; fc.getContext('2d').drawImage(M, (Q.keys > 0 ? 8 : 4) * fw, 0, fw, M.height, 0, 0, fw, M.height); fc.style.width = fw * 1.5 + 'px'; fc.style.height = M.height * 1.5 + 'px'; }
  else { fc.width = fc.height = 22; fc.getContext('2d').drawImage(C.enemyIcon('frog'), 0, 0); fc.style.width = fc.style.height = '44px'; }
  fr.append(fc, h('span', '', Q.keys > 0 && L('dungeon') ? `« Tu as ${Q.keys} clé${Q.keys > 1 ? 's' : ''} de donjon, croâ. Le gardien t'attend. »` : on ? '« Reviens me voir quand c\'est fait, croâ. »' : '« Prends celle qui te plaît, croâ. Je garde les autres au chaud. »'));
  pane.append(fr);
  pane.append(h('div', 'qStats', `Quêtes accomplies : ${Q.done} · donjons pillés : ${Q.dungeons}`));
  box.append(pane);
}
function change() { C.write(); C.onChange(); render(); }
