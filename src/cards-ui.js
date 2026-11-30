// Cartes à collectionner : dessin des cartes, écran « Cartes » de l'onglet Curiosités
// et révélation des cartes gagnées en fin d'expédition (la carte se retourne).
import { ZONES, ENEMIES } from './data.js';
import { enemyFrameIcon, enemyFrameCount, enemyIcon } from './render.js';
import { CARDS, CARD_IDS, CARD_RARITIES, STAR_MAX, STAR_COPIES, cardText, cardSlots, cardsOf, cardRegion, cardBg, cardSrcName, cardLook,
  cardsOfSave, toNextStar, toggleCard, starCap, CARD_ART, SECRET, ALBUMS, albumIds, albumDone, albumOf, albumName, CARD_TITLES, cardTitles, titleProgress } from './cards.js';

const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

// ---------- Illustration : la créature sur un fond peint de sa région ----------
const BG = {};
function bgImage(name) {
  if (!BG[name]) { BG[name] = new Image(); BG[name].src = `assets/sprites/cartes/${name}.png`; }
  return BG[name];
}
const ART_W = 88, ART_H = 96;
function drawArt(cv, id, frame = 0, dark = false, plain = false) {
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  if (CARD_ART.has(id) && !plain) {   // illustration peinte : l'image entière, assombrie si la carte est inconnue
    const im = bgImage('art/' + id);
    const paint = () => { if (!im.naturalWidth) return; g.drawImage(im, 0, 0, ART_W, ART_H); if (dark) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(10,12,8,.92)'; g.fillRect(0, 0, ART_W, ART_H); g.globalCompositeOperation = 'source-over'; } };
    if (im.complete) paint(); else im.addEventListener('load', paint, { once: true });
    return;
  }
  const bg = bgImage(cardBg(id));
  const paint = () => {
    g.clearRect(0, 0, ART_W, ART_H);
    if (bg.complete && bg.naturalWidth) g.drawImage(bg, 0, 0, ART_W, ART_H); else { g.fillStyle = '#2a3422'; g.fillRect(0, 0, ART_W, ART_H); }
    if (dark) { g.fillStyle = 'rgba(10,12,8,.55)'; g.fillRect(0, 0, ART_W, ART_H); }
    const look = cardLook(id), boss = CARDS[id].boss;
    const n = boss ? 84 : 64, f = enemyFrameIcon(look, frame, n);
    // ombre au sol puis la créature, posée en bas de l'image
    const y = ART_H - n - (boss ? 2 : 8);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(ART_W / 2, ART_H - (boss ? 12 : 16), n * 0.28, n * 0.08, 0, 0, 7); g.fill();
    if (dark) { g.filter = 'brightness(0)'; g.globalAlpha = 0.85; }
    g.drawImage(f, Math.round((ART_W - n) / 2), Math.round(y), n, n);
    g.filter = 'none'; g.globalAlpha = 1;
  };
  paint();
  if (!bg.complete) bg.addEventListener('load', paint, { once: true });
}

// Une carte : cadre de rareté, bandeau, illustration, nom, étoiles, effet.
// opts : { size: 'big' | 'mini' | 'slot', stars, shiny, unknown, eq, isNew, plain }
export function cardEl(id, opts = {}) {
  const C = CARDS[id], R = CARD_RARITIES[C.rarity], size = opts.size || 'mini';
  const d = h('div', `tc tc-${size} tr${C.rarity}` + (opts.unknown ? ' unknown' : '') + (opts.eq ? ' eq' : '') + (C.boss ? ' boss' : '') + (opts.shiny && !opts.unknown ? ' shiny' : ''));
  d.style.setProperty('--r', R.color);
  const face = h('div', 'tcFace');
  if (size !== 'slot') face.append(h('div', 'tcRar', opts.unknown ? '???' : R.name));
  const art = h('div', 'tcArt'), cv = h('canvas'); cv.width = ART_W; cv.height = ART_H;
  drawArt(cv, id, 0, !!opts.unknown, !!opts.plain);
  art.append(cv);
  // fond animé de la région (grandes cartes) : neige, braises, spores…
  if (!opts.unknown && size === 'big') art.append(h('div', 'tcAnim an-' + cardBg(id)));
  if (!opts.unknown && (C.rarity >= 2 || opts.shiny)) art.append(h('div', 'tcShine'));
  if (!opts.unknown && (C.rarity >= 3 || opts.shiny)) art.append(h('div', 'tcHolo'));
  face.append(art);
  face.append(h('div', 'tcName', opts.unknown ? '???' : C.name));
  if (!opts.unknown) {
    const st = h('div', 'tcStars');
    for (let i = 1; i <= STAR_MAX; i++) st.append(h('span', i <= (opts.stars || 1) ? 'on' : '', '★'));
    face.append(st);
    if (size === 'big') face.append(h('div', 'tcFx', cardText(id, opts.stars || 1, opts.shiny)));
  }
  if (C.boss) face.append(h('div', 'tcBoss', 'Boss'));
  if (opts.isNew) face.append(h('div', 'tcNew', 'Nouveau'));
  if (opts.shiny && !opts.unknown) { face.append(h('div', 'tcShinyTag', '✦')); for (let i = 0; i < 4; i++) { const k = h('i', 'tcSpk'); k.style.cssText = `left:${12 + (i * 29) % 80}%;top:${10 + (i * 37) % 70}%;animation-delay:${i * 0.45}s`; d.append(k); } }
  d.append(face);
  if (C.rarity >= 4 && !opts.unknown) d.append(h('div', 'tcAura'));
  if (size === 'big' && !opts.unknown && (opts.plain || !CARD_ART.has(id))) {   // la créature bouge sur la grande carte
    let k = 0; const n = enemyFrameCount(cardLook(id));
    if (n > 1) { const t = setInterval(() => { if (!cv.isConnected) return clearInterval(t); k = (k + 1) % Math.min(n, 4); drawArt(cv, id, k, false, !!opts.plain); }, 220); }
  }
  // inclinaison au survol (grande carte)
  if (size === 'big') {
    d.addEventListener('pointermove', e => { const b = d.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      d.style.setProperty('--rx', (-y * 10).toFixed(1) + 'deg'); d.style.setProperty('--ry', (x * 12).toFixed(1) + 'deg'); d.style.setProperty('--hx', ((x + 0.5) * 100).toFixed(0) + '%'); });
    d.addEventListener('pointerleave', () => { d.style.setProperty('--rx', '0deg'); d.style.setProperty('--ry', '0deg'); });
  }
  d.title = opts.unknown ? `Carte inconnue : elle tombe de « ${cardSrcName(id)} »` : `${C.name}${opts.shiny ? ' (brillante)' : ''} · ${R.name} · ${cardText(id, opts.stars || 1, opts.shiny)}`;
  return d;
}

// ---------- Écran des cartes ----------
// Filtres par région, liste par créature, grande carte au centre, emplacements en bas.
let filter = 'all', sel = null;
const regionOf = id => cardRegion(id);
const FILTERS = () => [['all', 'Toutes'], ...ZONES.map(z => [z.id, z.name]), ['special', 'Spéciales'], ['boss', 'Boss']];
const inFilter = id => id === SECRET ? filter === 'all' : filter === 'all' || (filter === 'boss' ? CARDS[id].boss : !CARDS[id].boss && regionOf(id) === filter);

export function renderCards(box, C) {
  const s = C.save, c = cardsOfSave(s);
  const owned = CARD_IDS.filter(id => c.cards[id]);
  const root = h('section', 'tcView');
  // --- filtres ---
  const bar = h('div', 'tcFilters');
  for (const [k, name] of FILTERS()) {
    const ids = CARD_IDS.filter(id => k === 'all' || (k === 'boss' ? CARDS[id].boss : !CARDS[id].boss && regionOf(id) === k));
    const got = ids.filter(id => c.cards[id]).length;
    const b = h('button', 'tcChip' + (filter === k ? ' on' : '')); b.type = 'button'; b.title = name;
    if (k === 'all') b.append(h('span', '', 'Toutes'));
    else {
      const icon = k === 'boss' ? 'boss_' + 'marais' : k === 'special' ? 'king' : Object.keys(ZONES.find(z => z.id === k).spawn)[0];
      const cv = h('canvas'); cv.width = cv.height = 22; cv.getContext('2d').drawImage(enemyIcon(icon), 0, 0); b.append(cv);
    }
    b.append(h('span', 'n', String(got)));
    if (k !== 'all' && albumDone(s, k)) { b.classList.add('done'); b.title += ' · album complet'; }
    if (ids.some(id => c.cards[id] && c.cards[id].isNew)) b.classList.add('bang');
    b.onclick = () => { filter = k; C.redraw(); };
    bar.append(b);
  }
  const nDone = ALBUMS.filter(a => albumDone(s, a.key)).length;
  const book = h('button', 'tcChip tcBookBtn', '📖 Classeur'); book.type = 'button'; book.title = 'Feuilleter l\'album page par page';
  book.onclick = () => openBinder(C);
  bar.append(book);
  bar.append(h('span', 'tcCount', `Collection ${owned.length} / ${CARD_IDS.length} · albums ${nDone} / ${ALBUMS.length}`));
  root.append(bar);

  // --- liste par créature ---
  const list = h('div', 'tcList');
  // bandeau de l'album : progression et bonus permanent de la région choisie
  if (filter !== 'all') {
    const a = albumOf(filter), ids = albumIds(filter), got = ids.filter(id => c.cards[id]).length, done = got === ids.length;
    const ban = h('div', 'tcAlbum' + (done ? ' done' : ''));
    ban.append(h('b', '', `Album ${albumName(filter)} ${got} / ${ids.length}`), h('span', '', (done ? '✓ ' : 'Complet : ') + a.text));
    const bar2 = h('div', 'tcBar'), f = h('i'); f.style.width = (got / ids.length * 100) + '%'; bar2.append(f); ban.append(bar2);
    list.append(ban);
  } else {
    const ban = h('div', 'tcAlbum' + (nDone ? ' done' : ''));
    ban.append(h('b', '', `Albums complétés ${nDone} / ${ALBUMS.length}`), h('span', '', 'Complète toutes les cartes d\'une région pour un bonus permanent, même sans les équiper.'));
    list.append(ban, titlesBox(s));
  }
  const groups = [];
  for (const id of [...CARD_IDS, SECRET].filter(inFilter)) { const src = CARDS[id].src; let g = groups.find(g => g.src === src); if (!g) groups.push(g = { src, ids: [] }); g.ids.push(id); }
  if (!sel || !CARDS[sel] || !inFilter(sel) || (sel === SECRET && !c.cards[SECRET])) sel = (CARD_IDS.filter(inFilter).find(id => c.cards[id])) || CARD_IDS.filter(inFilter)[0];
  for (const g of groups) {
    const got = g.ids.filter(id => c.cards[id]).length;
    list.append(h('div', 'tcGroup' + (g.src === 'secret' ? ' secret' : ''), g.src === 'secret' ? 'Carte secrète' : `${cardSrcName(g.ids[0])} ${got} / ${g.ids.length}`));
    const row = h('div', 'tcRow');
    for (const id of g.ids) {
      const cd = c.cards[id];
      const el = cardEl(id, { size: 'mini', unknown: !cd, stars: cd && cd.stars, shiny: cd && cd.shiny, eq: c.eq.includes(id), isNew: cd && cd.isNew });
      if (id === sel) el.classList.add('sel');
      if (id === SECRET && !cd) { el.title = 'Carte secrète : réunis les 59 cartes'; el.classList.add('locked'); row.append(el); continue; }
      el.onclick = () => { sel = id; if (cd && cd.isNew) { delete cd.isNew; C.write(); } C.redraw(); };
      row.append(el);
    }
    list.append(row);
  }
  root.append(list);

  // --- grande carte ---
  const stage = h('div', 'tcStage');
  const cd = c.cards[sel];
  stage.append(h('div', 'tcRays'));
  const big = cardEl(sel, { size: 'big', unknown: !cd, stars: cd && cd.stars, shiny: cd && cd.shiny });
  if (cd) { big.title += ' · clic : agrandir'; big.onclick = () => zoomCard(sel, cd); }
  stage.append(big);
  root.append(stage);

  // --- fiche ---
  const info = h('div', 'tcInfo'), Cd = CARDS[sel], R = CARD_RARITIES[Cd.rarity];
  info.style.setProperty('--r', R.color);
  info.append(h('h3', '', cd ? Cd.name : '???'));
  info.append(h('div', 'tcInfoRar', `${R.name}${Cd.boss ? ' · carte de boss' : ''}`));
  if (cd) {
    info.append(h('p', 'tcInfoFx', cardText(sel, cd.stars, cd.shiny)));
    if (cd.shiny) info.append(h('div', 'tcInfoShiny', '✦ Carte brillante : effet ×1,5'));
    const st = h('div', 'tcStars big'); for (let i = 1; i <= STAR_MAX; i++) st.append(h('span', i <= cd.stars ? 'on' : i > starCap(s) ? 'cap' : '', '★')); info.append(st);
    if (cd.stars < starCap(s)) {
      const need = toNextStar(cd);
      info.append(h('div', 'tcNext', `Étoile suivante : encore ${need - cd.copies} copie${need - cd.copies > 1 ? 's' : ''}`));
      const pb = h('div', 'tcBar'), fill = h('i'); fill.style.width = (cd.copies / need * 100) + '%'; pb.append(fill); info.append(pb);
      info.append(h('div', 'tcSoft', 'Puis : ' + cardText(sel, cd.stars + 1, cd.shiny)));
    } else if (cd.stars < STAR_MAX) info.append(h('div', 'tcNext', '3 étoiles au plus : le « Grand album » de l\'arbre ouvre les étoiles 4 et 5'));
    else info.append(h('div', 'tcNext gold', 'Carte au maximum ! Les doublons donnent des éclats.'));
    if (Cd.secret) { info.append(h('div', 'tcNext gold', 'Toujours active, sans emplacement : merci d\'avoir tout réuni !')); root.append(info); return finish(); }
    const eq = c.eq.includes(sel);
    const b = h('button', 'btn tcEquip' + (eq ? ' off' : ''), eq ? 'Retirer' : (Cd.boss && c.eq.some(e => CARDS[e].boss) ? 'Remplacer la carte de boss' : c.eq.length >= cardSlots(s.level) ? 'Échanger' : 'Équiper')); b.type = 'button';
    b.onclick = () => { toggleCard(s, sel); C.change(); };
    info.append(b);
  } else {
    info.append(h('p', 'tcInfoFx dim', `Tombe de : ${cardSrcName(sel)}`));
    info.append(h('p', 'tcSoft', 'Une carte trouvée sur 50 est brillante : son effet est multiplié par 1,5.'));
    info.append(h('p', 'tcSoft', CARDS[sel].boss ? 'Bats ce boss dans son antre pour avoir une chance de l\'obtenir.' : 'Une chance à chaque créature vaincue ; les élites en lâchent plus souvent.'));
  }
  root.append(info);
  return finish();

  function finish() {
    // --- emplacements ---
    const load = h('div', 'tcLoad');
    const n = cardSlots(s.level), MAX = 5;
    load.append(h('div', 'tcLoadHead', `Équipées ${Math.min(c.eq.length, n)} / ${n}`));
    for (let i = 0; i < MAX; i++) {
      const cell = h('div', 'tcSlot');
      const id = c.eq[i];
      if (i >= n) { cell.classList.add('lock'); cell.append(h('span', 'lk', '🔒'), h('span', '', 'Arbre : emplacement de carte')); }
      else if (id && c.cards[id]) {
        cell.classList.add('full'); cell.style.setProperty('--r', CARD_RARITIES[CARDS[id].rarity].color);
        cell.append(cardEl(id, { size: 'slot', stars: c.cards[id].stars, shiny: c.cards[id].shiny }));
        const tx = h('div', 'tcSlotTx'); tx.append(h('b', '', CARDS[id].name), h('span', '', cardText(id, c.cards[id].stars, c.cards[id].shiny))); cell.append(tx);
        cell.onclick = () => { sel = id; C.redraw(); };
        cell.title = 'Clic : voir la carte';
      } else cell.append(h('span', 'tcSoft', 'Emplacement libre'));
      load.append(cell);
    }
    root.append(load);
    box.append(root);
  }
}

// Titres de collectionneur : le plus haut gagné, puis tous les titres avec leur progression
function titlesBox(s) {
  const got = cardTitles(s), box = h('div', 'tcTitles');
  box.append(h('b', '', got.length ? `🏅 ${got[got.length - 1].name}` : '🏅 Aucun titre de collectionneur'), h('span', 'n', `titres ${got.length} / ${CARD_TITLES.length}`));
  const row = h('div', 'tcTitleRow');
  for (const t of CARD_TITLES) {
    const n = titleProgress(s, t), on = n >= t.goal;
    const chip = h('div', 'tcTitle' + (on ? ' on' : ''));
    chip.title = `${t.goal} ${t.what} : ${t.text}`;
    chip.append(h('i', '', t.name), h('em', '', on ? '✓ ' + t.text : `${n} / ${t.goal} ${t.what}`));
    row.append(chip);
  }
  box.append(row);
  return box;
}

// ---------- Classeur : on feuillette les albums, deux pages à la fois ----------
const PAGES = () => [...ALBUMS.map(a => a.key), 'secret'];
let spread = 0;
function binderPage(C, key) {
  const s = C.save, c = s.curio, pg = h('div', 'tbPage');
  if (!key) { pg.classList.add('blank'); return pg; }
  const secret = key === 'secret', ids = secret ? [SECRET] : albumIds(key), got = ids.filter(id => c.cards[id]).length, done = got === ids.length;
  if (done) pg.classList.add('done');
  const head = h('div', 'tbHead');
  head.append(h('b', '', secret ? 'Page secrète' : albumName(key)), h('span', 'n', secret ? '' : `${got} / ${ids.length}`));
  pg.append(head);
  const grid = h('div', 'tbGrid' + (ids.length > 6 ? ' small' : ''));
  for (const id of ids) {
    const cd = c.cards[id], pocket = h('div', 'tbPocket');
    if (cd) { const el = cardEl(id, { size: 'mini', stars: cd.stars, shiny: cd.shiny }); el.onclick = e => { e.stopPropagation(); zoomCard(id, cd); }; pocket.append(el); }
    else { pocket.classList.add('empty'); pocket.append(h('span', 'q', '?'), h('span', 'src', secret ? 'Réunis les 59 cartes' : cardSrcName(id))); }
    grid.append(pocket);
  }
  pg.append(grid);
  pg.append(h('div', 'tbBonus', secret ? (done ? '✓ Les bonus des albums comptent double' : 'Une dernière carte attend celui qui a tout réuni…') : (done ? '✓ ' : 'Album complet : ') + albumOf(key).text));
  return pg;
}
function openBinder(C) {
  const pages = PAGES(), n = Math.ceil(pages.length / 2);
  const ov = h('div', 'tcZoom tcBinder'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Classeur des cartes');
  const book = h('div', 'tbBook'), nav = h('div', 'tbNav');
  const prev = h('button', 'btn', '←'), next = h('button', 'btn', '→'), num = h('span', 'tbNum'); prev.type = next.type = 'button';
  const draw = dir => {
    book.innerHTML = '';
    book.append(binderPage(C, pages[spread * 2]), h('div', 'tbSpine'), binderPage(C, pages[spread * 2 + 1]));
    if (dir) { book.classList.remove('flipL', 'flipR'); void book.offsetWidth; book.classList.add(dir > 0 ? 'flipR' : 'flipL'); C.play && C.play('arrow'); }
    num.textContent = spread * 2 + 1 >= pages.length ? `Page ${pages.length} / ${pages.length}` : `Pages ${spread * 2 + 1}-${spread * 2 + 2} / ${pages.length}`;
    prev.disabled = spread === 0; next.disabled = spread >= n - 1;
  };
  const go = d => { const k = Math.max(0, Math.min(n - 1, spread + d)); if (k !== spread) { spread = k; draw(d); } };
  prev.onclick = e => { e.stopPropagation(); go(-1); }; next.onclick = e => { e.stopPropagation(); go(1); };
  nav.append(prev, num, next);
  book.onclick = e => e.stopPropagation(); nav.onclick = e => e.stopPropagation();
  ov.append(book, nav, h('div', 'tcZoomHint', '← → pour tourner les pages · Échap pour fermer'));
  const close = () => { ov.remove(); removeEventListener('keydown', key, true); };
  const key = e => {
    if (document.querySelector('.tcZoom:not(.tcBinder)')) return;   // une carte zoomée par-dessus
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  };
  ov.onclick = close; addEventListener('keydown', key, true);
  draw(0);
  document.getElementById('app').append(ov);
}

// ---------- Zoom : la carte en grand, au centre de l'écran ----------
function zoomCard(id, cd) {
  const ov = h('div', 'tcZoom'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Carte agrandie');
  const card = cardEl(id, { size: 'big', stars: cd.stars, shiny: cd.shiny }); card.classList.add('tcZoomCard');
  ov.append(card, h('div', 'tcZoomHint', 'Clic ou Échap pour fermer'));
  const close = () => { ov.remove(); removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
  ov.onclick = close; addEventListener('keydown', key, true);
  document.getElementById('app').append(ov);
}

// ---------- Révélation en fin d'expédition : dos de carte qui se retourne ----------
export function showCardReveal(got, C, done) {
  if (!got || !got.length) return done();
  const ov = h('div', 'tcReveal'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Cartes trouvées');
  ov.append(h('h2', 'lootTitle', got.length > 1 ? 'Nouvelles cartes !' : 'Une carte !'));
  const row = h('div', 'tcRevealRow');
  got.forEach((o, i) => {
    const flip = h('div', 'tcFlip'), inner = h('div', 'tcFlipIn');
    // dos de carte aux couleurs de la région d'origine, avec son paysage dans le sceau
    const reg = cardBg(o.id), back = h('div', 'tcBack bk-' + reg), seal = h('div', 'tcBackSeal');
    seal.style.backgroundImage = `url(assets/sprites/cartes/${reg}.png)`;
    back.append(seal, h('div', 'tcBackName', CARDS[o.id].boss ? 'Boss' : cardRegion(o.id) === 'special' ? 'Trésor' : (ZONES.find(z => z.id === cardRegion(o.id)) || {}).name || ''));
    const front = cardEl(o.id, { size: 'big', stars: o.stars, isNew: o.isNew || o.shinyNow, shiny: o.shiny });
    front.classList.add('tcFront');
    inner.append(back, front); flip.append(inner);
    const tag = o.shinyNow ? 'Carte brillante ! Effet ×1,5' : o.isNew && o.shiny ? 'Nouvelle carte brillante !' : o.isNew ? `Nouvelle carte ${CARD_RARITIES[CARDS[o.id].rarity].name.toLowerCase()} !` : o.up ? `${o.stars} étoiles !` : o.copy ? `Copie ${o.copies} / ${o.need} vers l'étoile suivante` : `Au maximum : +${o.shards} éclats`;
    flip.append(h('div', 'tcTag' + (o.isNew || o.up || o.shiny ? ' hot' : ''), tag));
    if (o.secret) flip.append(h('div', 'tcTag album', 'Collection complète ! Le Vieux Mage double les bonus des albums'));
    if (o.album) flip.append(h('div', 'tcTag album', `Album ${o.album.name} complet ! ${o.album.text}`));
    for (const t of o.titles || []) flip.append(h('div', 'tcTag album', `Titre « ${t.name} » ! ${t.text}`));
    if (o.shiny) flip.classList.add('shinyFlip');
    flip.style.setProperty('--r', CARD_RARITIES[CARDS[o.id].rarity].color);
    flip.classList.add('tr' + CARDS[o.id].rarity);
    const turn = () => { if (flip.classList.contains('open')) return; flip.classList.add('open'); C.play(CARDS[o.id].rarity >= 3 || o.shinyNow || (o.isNew && o.shiny) ? 'firstLegend' : CARDS[o.id].rarity >= 1 ? 'tier' : 'gold'); };
    flip.onclick = turn;
    setTimeout(turn, 700 + i * 650);
    row.append(flip);
  });
  ov.append(row);
  const ok = h('button', 'btn lootOk', 'Ranger dans l\'album'); ok.type = 'button'; ok.append(h('kbd', '', 'Entrée'));
  const close = () => { ov.remove(); removeEventListener('keydown', key, true); done(); };
  const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  ok.onclick = close; addEventListener('keydown', key, true);
  ov.append(ok);
  document.getElementById('app').append(ov); ok.focus();
}
