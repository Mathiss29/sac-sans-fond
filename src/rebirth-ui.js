// Onglet « Renaissance » de l'Atelier : renaître après le Néant II, et dépenser ses âmes dans l'Autel des âmes.
import { REBIRTH, AWAKE, CHALLENGE_MULT, FLAWLESS_RUN, FLAWLESS_MULT, flawless, challengeStreak, challengeOf, awakeOpen, SOUL_NODES, rebirthOf, rebornCount, canRebirth, soulsFor, soulsDetail, soulCost, soulLv, rebirthZoneMods, rebirthLuck, roman } from './rebirth.js';
import { showView, gearIconCanvas } from './company.js';
import { treeIcons } from './sprites.js';

const $ = id => document.getElementById(id);
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let C = null, tab = null, armed = 0;
const pctx = v => String(Math.round(v * 10) / 10).replace('.', ',');

export function initRebirth(ctx) {
  C = ctx;
  const box = h('div'); box.id = 'reborn'; box.hidden = true;
  $('epic').after(box);
  tab = h('button', 'tab tabReborn', 'Renaissance'); tab.type = 'button'; tab.id = 'tabReborn'; tab.dataset.view = 'reborn';
  tab.append(h('span', 'tabBang', '!'));
  document.querySelector('#atelier .tabs').append(tab);
  tab.onclick = () => { showView('reborn'); const r = rebirthOf(C.save); r.seenOpen = true; C.write(); render(); rebirthRefresh(); };
  treeIcons.then(() => { if (!box.hidden) render(); });
  rebirthRefresh();
}
export function rebirthRefresh() {
  if (!C || !tab) return;
  const s = C.save, on = canRebirth(s) || rebornCount(s) > 0;
  tab.hidden = !on;
  const r = s.rebirth || {};
  tab.classList.toggle('bang', on && $('reborn').hidden && (!r.seenOpen || SOUL_NODES.some(n => soulLv(s, n.id) < n.max && (r.souls || 0) >= soulCost(n, soulLv(s, n.id)))));
  if (!$('reborn').hidden) render();
}

function icon(name) {
  const c = document.createElement('canvas'); c.width = c.height = 64; c.className = 'rbIco';
  const src = gearIconCanvas(name); if (src) c.getContext('2d').drawImage(src, 0, 0);
  return c;
}

function render() {
  const s = C.save, r = rebirthOf(s), n = r.n, box = $('reborn'); box.innerHTML = '';
  // ---- en-tête : où en est-on ----
  const head = h('div', 'rbHead');
  const badge = h('div', 'rbBadge'); badge.append(h('span', 'k', 'Renaissance'), h('b', '', n ? roman(n) : '—'));
  const stars = h('div', 'rbStars'); for (let i = 0; i < Math.min(12, n); i++) stars.append(h('i', i % 5 === 4 ? 'big' : ''));
  badge.append(stars);
  const mods = rebirthZoneMods(s), luck = rebirthLuck(s);
  const facts = h('div', 'rbFacts');
  const fact = (k, v, cls = '') => { const d = h('div', 'rbFact ' + cls); d.append(h('span', 'v', v), h('span', 'k', k)); facts.append(d); };
  fact('PV des ennemis', '×' + pctx(mods.hp), 'bad');
  fact('Butin', '×' + pctx(mods.value), 'good');
  fact('Chance de rareté', '+' + Math.round((luck.mult - 1) * 100) + ' %', 'good');
  fact('Rareté astrale', luck.astral ? pctx(luck.astral) + ' %' : 'après la 1re', 'astral');
  const wallet = h('div', 'rbSouls'); wallet.append(h('i', 'soulIco'), h('span', 'num', String(r.souls || 0)), h('span', 'k', 'âmes'));
  head.append(badge, facts, wallet);
  box.append(head);

  // ---- renaître ----
  const rb = h('section', 'rbPanel');
  const ok = canRebirth(s), gain = soulsFor(s), d = soulsDetail(s);
  rb.append(h('h3', '', n ? `Renaître une ${n + 1}e fois` : 'Renaître'));
  if (ok) {
    rb.append(h('p', 'rbTxt', `L'Ombre du sac est vaincue. Le vieux mage peut ressusciter ta compagnie dans un monde plus dur : tout repart de zéro, sauf l'Autel des âmes.`));
    const cut = h('ul', 'rbList');
    cut.append(h('li', 'lose', 'Perdu : or, arbre de l\'Atelier, régions et boss, équipement, cartes, familiers, boutique et collections'));
    cut.append(h('li', 'keep', `Gagné : ${gain} âmes (10 + ${2 * d.won} pour ${d.won} niveaux vaincus + ${2 * d.digits} pour ton record${d.harvest ? ` · Moisson +${10 * d.harvest} %` : ''})`));
    cut.append(h('li', 'next', `Ensuite : PV des ennemis ×${pctx(Math.pow(REBIRTH.hp, n + 1))}, butin ×${pctx(Math.pow(REBIRTH.value, n + 1))}, rareté +${Math.round(REBIRTH.luck * (n + 1) * 100)} %, et une besace astrale sur ton premier boss`));
    rb.append(cut);
    const b = h('button', 'btn rbGo', Date.now() - armed < 4000 ? 'Clique encore pour renaître' : `Renaître (+${gain} âmes)`); b.type = 'button';
    b.onclick = () => {
      if (Date.now() - armed < 4000) { armed = 0; ceremony(n + 1, gain); return; }
      armed = Date.now(); render(); C.play('warn');
      setTimeout(() => { if (armed && Date.now() - armed >= 4000) { armed = 0; render(); } }, 4100);
    };
    rb.append(b);
  } else {
    rb.append(h('p', 'rbTxt', `Bats l'Ombre du sac au Néant II pour pouvoir renaître de nouveau. À chaque renaissance, le monde devient plus dur (PV ×${REBIRTH.hp}, butin ×${String(REBIRTH.value).replace('.', ',')}) et la chance de rareté monte de ${Math.round(REBIRTH.luck * 100)} %.`));
    if (r.gift) rb.append(h('p', 'rbGift', '✧ Ton premier boss vaincu lâchera une besace astrale.'));
  }
  box.append(rb);

  // ---- défi de cette vie et Ombre éveillée ----
  if (n > 0) {
    const row = h('div', 'rbRow');
    const ch = challengeOf(s), cp = h('section', 'rbPanel rbChal');
    cp.append(h('h3', '', 'Défi de cette vie'));
    if (ch) {
      const okNow = ch.ok(s), st = ch.state(s);
      cp.append(h('b', 'rbChName', ch.name), h('p', 'rbTxt', `${ch.text}. Réussi au moment de renaître : âmes ×${String(CHALLENGE_MULT).replace('.', ',')}.`));
      cp.append(h('p', 'rbChState ' + (okNow ? 'ok' : 'ko'), (okNow ? '✓ En bonne voie' : '✗ Raté pour cette vie') + (st && st !== 'raté' ? ` · ${st}` : '')));
    } else cp.append(h('p', 'rbTxt', 'Un défi sera tiré à ta prochaine renaissance.'));
    const k = challengeStreak(s);
    cp.append(flawless(s) ? h('p', 'rbFlaw on', `🏆 Succès « Sans faute » : âmes +${Math.round((FLAWLESS_MULT - 1) * 100)} % à chaque renaissance`)
      : h('p', 'rbFlaw', `Succès « Sans faute » : ${Math.min(k, FLAWLESS_RUN)} / ${FLAWLESS_RUN} défis réussis d'affilée (âmes +${Math.round((FLAWLESS_MULT - 1) * 100)} % pour toujours)`));
    const ap = h('section', 'rbPanel rbAwake');
    ap.append(h('h3', '', 'Ombre éveillée'));
    const pic = h('canvas', 'rbBoss'); pic.width = 96; pic.height = 96; if (C.bossIcon) C.bossIcon(pic);
    const at = h('div', 'rbAwT');
    at.append(h('p', 'rbTxt', `Au fond du sac, l'Ombre ne dort plus. 4 fois plus solide, plus rapide, 90 s pour la battre. Première victoire de chaque vie : +${AWAKE.first} âmes et une besace astrale, puis +${AWAKE.again} âmes.`));
    const open = awakeOpen(s);
    const b = h('button', 'btn rbAwBtn', open ? (r.awakeWon ? `L'affronter encore (vaincue ${r.awakeWon} fois)` : 'L\'affronter') : '🔒 Bats d\'abord l\'Ombre du sac au Néant'); b.type = 'button'; b.disabled = !open;
    b.onclick = () => { if (open) C.goAwake(); };
    at.append(b);
    ap.append(pic, at);
    row.append(cp, ap);
    box.append(row);
  }

  // ---- Autel des âmes ----
  const alt = h('section', 'rbAltar');
  alt.append(h('h3', '', 'Autel des âmes'), h('p', 'rbTxt', 'Des bonus permanents, gardés à chaque renaissance.'));
  const grid = h('div', 'rbGrid');
  for (const nd of SOUL_NODES) {
    const lv = soulLv(s, nd.id), max = lv >= nd.max, cost = soulCost(nd, lv), can = !max && (r.souls || 0) >= cost;
    const card = h('div', 'rbNode' + (lv ? ' own' : '') + (max ? ' max' : '') + (can ? ' can' : ''));
    const fr = h('div', 'rbFr'); fr.append(icon(nd.icon)); card.append(fr);
    const tx = h('div', 'rbNt');
    tx.append(h('b', '', nd.name), h('span', 'lv', `${lv} / ${nd.max}`));
    tx.append(h('span', 'eff', lv ? nd.text(lv) : nd.text(1)));
    if (!max && lv) tx.append(h('span', 'nx', 'Niveau suivant : ' + nd.text(lv + 1)));
    card.append(tx);
    const b = h('button', 'cBtn small rbBuy', max ? 'Au max' : `${cost} âmes`); b.type = 'button'; b.disabled = !can;
    b.onclick = () => {
      if (!can) return;
      r.souls -= cost; r.lvl[nd.id] = lv + 1; C.play('buy'); C.write(); C.onChange(); render(); rebirthRefresh();
    };
    card.append(b);
    grid.append(card);
  }
  alt.append(grid);
  box.append(alt);
}

// La cérémonie : le sac se déchire, la lumière monte, les étoiles tombent… puis tout recommence.
function ceremony(n, gain) {
  const ov = h('div', 'rbCeremony'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Renaissance');
  const sky = h('div', 'rbSky');
  for (let i = 0; i < 40; i++) { const st = h('i'); st.style.left = (Math.random() * 100) + '%'; st.style.top = (Math.random() * 100) + '%'; st.style.animationDelay = (Math.random() * 2) + 's'; sky.append(st); }
  ov.append(sky, h('div', 'rbBeam'));
  const t = h('div', 'rbTitle'); t.append(h('span', 'k', 'Renaissance'), h('b', '', roman(n)));
  ov.append(t);
  ov.append(h('div', 'rbGain', `+${gain} âmes`));
  ov.append(h('p', 'rbSay', n === 1 ? 'Le vieux mage : « Le sac a un fond, finalement… et derrière, tout recommence. Plus dur. Plus beau. »' : 'Le vieux mage : « Encore ? Les étoiles commencent à te reconnaître. »'));
  const ok = h('button', 'btn rbOk', 'Repartir de la Clairière'); ok.type = 'button';
  ov.append(ok);
  $('app').append(ov);
  C.play('firstLegend');
  setTimeout(() => C.play('palier', { n: 5 }), 900);
  ok.onclick = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 500); };
  C.doRebirth();   // la sauvegarde change tout de suite : on ne peut pas perdre la renaissance en fermant
  const nr = C.save.rebirth || {};
  if (nr.flawlessNew) { ok.before(h('div', 'rbAch', '🏆 Succès : Sans faute ! Âmes +10 % pour toujours')); nr.flawlessNew = false; C.write(); }
  ok.focus();
}
