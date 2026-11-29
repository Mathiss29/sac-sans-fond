// Onglet « Curiosités » de l'Atelier : les cartes.
import { ENEMIES } from './data.js';
import { showView } from './company.js';
import { curioOf, CARD_IDS, cardText, cardSlots, STAR_MAX } from './curio.js';

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let C = null, tab = null;
const L = id => (C.save.level[id] || 0);

export function initCurio(ctx) {
  C = ctx;
  const tabs = document.querySelector('#atelier .tabs');
  tab = h('button', 'tab', 'Curiosités'); tab.type = 'button'; tab.id = 'tabCurio'; tab.dataset.view = 'curio';
  tab.append(h('span', 'tabBang', '!'));
  tabs.append(tab);
  tab.onclick = () => { showView('curio'); const c = curioOf(C.save); c.news = 0; C.write(); render(); curioRefresh(); };
  curioRefresh();
}
export function curioRefresh() {
  if (!C) return;
  const on = L('cabinet') > 0;
  tab.hidden = !on;
  if (!on) return;
  const c = curioOf(C.save);
  tab.classList.toggle('bang', $('curio').hidden && c.news > 0);
  if (!$('curio').hidden) render();
}

function cardEl(id, stars, opts = {}) {
  const d = h('button', 'cCard' + (stars ? '' : ' unknown') + (opts.eq ? ' eq' : '')); d.type = 'button';
  d.style.setProperty('--sc', ['#6a6a6a', '#c4c8b2', '#7fd0ff', '#c07aff', '#ffb347', '#ff5e4d'][stars || 0]);
  const cv = h('canvas'); cv.width = cv.height = 22; cv.getContext('2d').drawImage(C.enemyIcon(id), 0, 0);
  d.append(cv, h('span', 'cName', stars ? ENEMIES[id].name : '???'));
  if (stars) { d.append(h('span', 'cStars', '★'.repeat(stars) + '☆'.repeat(STAR_MAX - stars))); d.append(h('span', 'cFx', cardText(id, stars))); }
  d.title = stars ? `${ENEMIES[id].name} : ${cardText(id, stars)}` : 'Carte encore inconnue : elle tombe de cette créature';
  return d;
}

function render() {
  const box = $('curio'); box.innerHTML = '';
  const s = C.save, c = curioOf(s);
  // ----- cartes -----
  const col1 = h('section', 'cuCol');
  const owned = CARD_IDS.filter(id => c.cards[id]);
  col1.append(h('h3', '', `Cartes · ${owned.length} / ${CARD_IDS.length}`));
  const n = cardSlots(s.level);
  const slots = h('div', 'cuSlots');
  for (let i = 0; i < n; i++) {
    const id = c.eq[i];
    if (id && c.cards[id]) { const el = cardEl(id, c.cards[id].stars, { eq: true }); el.onclick = () => { c.eq.splice(i, 1); change(); }; el.title += ' · clic : retirer'; slots.append(el); }
    else slots.append(h('div', 'cuSlot', 'Emplacement libre'));
  }
  col1.append(slots);
  col1.append(h('p', 'cuHint', L('slot2') ? 'Les doublons ajoutent une étoile.' : 'Doublons : +2 éclats (« Grand album » : +1 étoile).'));
  const grid = h('div', 'cuGrid');
  for (const id of CARD_IDS) {
    const cd = c.cards[id], el = cardEl(id, cd ? cd.stars : 0, { eq: c.eq.includes(id) });
    if (cd) el.onclick = () => {
      const k = c.eq.indexOf(id);
      if (k >= 0) c.eq.splice(k, 1); else { if (c.eq.length >= n) c.eq.shift(); c.eq.push(id); }
      change();
    };
    grid.append(el);
  }
  col1.append(grid);
  box.append(col1);
}
function change() { C.write(); C.onChange(); render(); }
