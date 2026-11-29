// Onglet « Curiosités » de l'Atelier : les cartes (cards-ui.js). Boutique : shop-ui.js ; quêtes et donjon : quests-ui.js.
import { ENEMIES } from './data.js';
import { showView } from './company.js';
import { renderCards } from './cards-ui.js';
import { curioOf } from './curio.js';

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

function render() {
  const box = $('curio'); box.innerHTML = '';
  const s = C.save;
  // ----- cartes (cards-ui.js) -----
  renderCards(box, { save: s, write: C.write, play: C.play, redraw: render, change });
}
function change() { C.write(); C.onChange(); render(); }
