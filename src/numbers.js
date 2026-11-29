// Nombres lisibles : compteurs qui défilent, nombre exact au survol, bonus en vert et malus en rouge.

// ---------- Compteurs qui défilent ----------
// rollTo(el, valeur) : le texte glisse vers la nouvelle valeur au lieu de sauter.
// Le nombre exact s'affiche au survol quand la valeur est abrégée (1,78M → 1 784 210).
const rolls = new Map();
let rolling = false;
export const exact = n => Math.floor(n).toLocaleString('fr-FR').replace(/ | /g, ' ');

export function rollTo(el, value, fmt, { pre = '', post = '', speed = 9, snapDown = false } = {}) {
  if (!el) return;
  let r = rolls.get(el);
  if (!r || (snapDown && value < r.shown)) { r = { shown: value, target: value }; rolls.set(el, r); }
  r.target = value; r.fmt = fmt; r.pre = pre; r.post = post; r.speed = speed;
  paint(el, r);
  if (!rolling && r.shown !== r.target) { rolling = true; let last = performance.now(); requestAnimationFrame(function step(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    let any = false;
    for (const [e, s] of rolls) {
      if (!e.isConnected) { rolls.delete(e); continue; }
      if (s.shown === s.target) continue;
      const gap = s.target - s.shown, mv = gap * (1 - Math.exp(-dt * s.speed));
      s.shown = Math.abs(gap) < 1 || Math.abs(mv) >= Math.abs(gap) ? s.target : s.shown + (Math.abs(mv) < 1 ? Math.sign(gap) : mv);
      paint(e, s); any = any || s.shown !== s.target;
    }
    if (any) requestAnimationFrame(step); else rolling = false;
  }); }
}
function paint(el, r) {
  const t = r.pre + r.fmt(r.shown) + r.post;
  if (el.textContent !== t) el.textContent = t;
  const full = r.fmt(r.target), ex = exact(r.target);
  const tip = full.replace(/\D/g, '') !== String(Math.floor(r.target)) ? ex : '';
  if (el.title !== tip) el.title = tip;
}

// ---------- Bonus en vert, malus en rouge ----------
// Dans les fiches (arbre, équipement, cartes, familiers, Épopée, carte du monde), chaque valeur
// signée (+12 %, −10 %, ×1,5) est colorée. Les « −10 % de recharge » sont des bonus : vert aussi.
// Seuls les chiffres qui jouent contre le joueur (PV des ennemis) passent en rouge.
const ZONES = '#info, #company, #album, #curio, #epic, #pets, #wmInfo, #stats, #tTip, .cardTip, #lairBtn';
const VAL = /([+−-]\s?\d[\d\s,.]*\s?%?(?:\s?s\b)?|×\s?\d[\d,.]*[kMGT]?)/g;
const BAD = /PV\s*$/;
function tintNode(tn) {
  const s = tn.nodeValue; VAL.lastIndex = 0;
  if (!s || !VAL.test(s)) return;
  const p = tn.parentElement;
  if (!p || p.closest('.nUp, .nDown, input, textarea, select, option, .num, .hudPlus, .walletDelta')) return;
  VAL.lastIndex = 0;
  const frag = document.createDocumentFragment(); let i = 0, m;
  while ((m = VAL.exec(s))) {
    let v = m[0], st = m.index;
    if (/^-/.test(v) && st > 0 && /\w/.test(s[st - 1])) continue;   // trait d'union (Lieur-d'âmes…), pas un signe
    v = v.replace(/\s+$/, '');
    if (st > i) frag.append(s.slice(i, st));
    const sp = document.createElement('span');
    const before = s.slice(0, st) || (tn.previousSibling ? tn.previousSibling.textContent : '');
    const num = parseFloat(v.replace(/[^\d,]/g, '').replace(',', '.'));
    sp.className = v.startsWith('×') && num === 1 ? 'nFlat' : BAD.test(before) && v.startsWith('×') ? 'nDown' : 'nUp';
    sp.textContent = v; frag.append(sp); i = st + v.length;
  }
  if (!i) return;
  if (i < s.length) frag.append(s.slice(i));
  tn.replaceWith(frag);
}
function tintEl(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach(tintNode);
  if (big) grow(el);
}
export function initTint() {
  if (typeof MutationObserver === 'undefined') return;
  let busy = false;
  const ob = new MutationObserver(muts => {
    if (busy) return;
    const todo = new Set();
    for (const m of muts) {
      const t = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (!t || !t.closest || !t.closest(ZONES)) continue;
      if (m.type === 'characterData') todo.add(t);
      else for (const n of m.addedNodes) todo.add(n.nodeType === 3 ? n.parentElement : n);
    }
    if (!todo.size) return;
    busy = true;
    for (const el of todo) if (el && el.isConnected) tintEl(el);
    ob.takeRecords(); busy = false;
  });
  ob.observe(document.body, { childList: true, subtree: true, characterData: true });
  document.querySelectorAll(ZONES).forEach(tintEl);
}

// ---------- Gros textes ----------
// Option des réglages : dans les fiches, tout texte de 13 px ou moins grandit de 20 %.
// Les gros titres ne bougent pas, la mise en page tient donc toujours.
let big = false;
function grow(root) {
  const els = root.nodeType === 1 ? [root, ...root.querySelectorAll('*')] : [];
  const todo = [];
  for (const e of els) {
    if (e.dataset.bt || !e.firstChild) continue;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs && fs <= 13) todo.push([e, fs]);
  }
  for (const [e, fs] of todo) { e.dataset.bt = e.style.fontSize || '-'; e.style.fontSize = (fs * 1.2).toFixed(1) + 'px'; }
}
export function setBigText(on) {
  big = !!on;
  document.documentElement.classList.toggle('bigText', big);
  if (big) document.querySelectorAll(ZONES).forEach(grow);
  else document.querySelectorAll('[data-bt]').forEach(e => { e.style.fontSize = e.dataset.bt === '-' ? '' : e.dataset.bt; delete e.dataset.bt; });
}
