// Sons générés à la volée avec Web Audio : aucun fichier, aucune licence.
// Le contexte audio ne démarre qu'après une première action du joueur (règle des navigateurs).
let ctx = null, master = null, noiseBuf = null, muted = false, sfxVol = 1, musicVol = 1;
const last = {};
const GAP = { hit: 0.035, arrow: 0.05, frost: 0.08, note: 0.1, slash: 0.06, pop: 0.03, coin: 0.025, land: 0.05, tick: 0.04 };

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.32 * sfxVol; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
// Volumes séparés (0 à 1) : bruitages et musique.
export function setVolumes(sfx, music) { sfxVol = sfx; musicVol = music; if (master) master.gain.value = muted ? 0 : 0.32 * sfxVol; if (!fadeTimer) fadeLoop(); }
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.32 * sfxVol; if (typeof refreshMusic === 'function') refreshMusic(); }
export function isMuted() { return muted; }

function env(g, t, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function tone(type, f0, f1, dur, vol, delay = 0) {
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, 0.005, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, filter, f0, f1, delay = 0) {
  const t = ctx.currentTime + delay, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf; f.type = filter; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, 0.004, vol, dur); src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.02);
}

// Petit air joué à l'achat d'une classe : un instrument par lignée (et par voie pour les bardes).
const N = st => 440 * Math.pow(2, st / 12);   // demi-tons autour du la
function seq(type, notes, step, dur, vol, d0 = 0) { notes.forEach((n, i) => { if (n !== null) tone(type, N(n), null, dur, vol, d0 + i * step); }); }
function drum(times, vol = 0.22) { for (const d of times) { tone('sine', 110, 45, 0.18, vol, d); noise(0.08, vol * 0.4, 'lowpass', 900, 200, d); } }
function jingle(id) {
  const line = id.slice(0, 2), v = id.slice(2, 3);
  if (line === 'ar') { seq('triangle', [3, 7, 10, 15, 19], 0.07, 0.25, 0.08); noise(0.3, 0.05, 'bandpass', 3000, 900, 0.4); }
  else if (line === 'ma') { seq('sine', [12, 16, 19, 24, 28, 31], 0.06, 0.4, 0.06); tone('sine', N(36), N(24), 0.6, 0.04, 0.35); }
  else if (line === 'kn') { seq('sawtooth', [0, 0, 7, 12], 0.12, 0.2, 0.045); tone('sawtooth', N(12), null, 0.5, 0.05, 0.5); noise(0.25, 0.12, 'highpass', 3000, 6000, 0.5); }
  else if (line === 'ba' && id === 'baB2') { tone('square', N(-5), null, 0.45, 0.05); tone('square', N(2), null, 0.7, 0.05, 0.45); tone('sine', N(-17), null, 1.1, 0.08); }
  else if (line === 'ba' && v === 'B') { drum([0, 0.15, 0.3, 0.38, 0.46, 0.7]); if (id === 'baB1') noise(0.6, 0.12, 'lowpass', 1200, 80, 0.7); }
  else if (line === 'ba') seq('triangle', [0, 4, 7, 12, 16, 19, 24], 0.045, 0.35, 0.06);   // harpe du troubadour
  else if (line === 'th') { seq('square', [19, 15, 12, null, 24], 0.06, 0.05, 0.05); tone('square', N(31), null, 0.08, 0.05, 0.35); }
  else if (line === 'dr') { seq('sine', [7, 9, 12, 14, 19], 0.11, 0.25, 0.08); noise(0.4, 0.04, 'bandpass', 1800, 4000, 0.1); }
  else if (line === 'en') { noise(0.05, 0.14, 'bandpass', 2500, null); noise(0.05, 0.14, 'bandpass', 1800, null, 0.12); seq('square', [12, 19, 24], 0.08, 0.07, 0.05, 0.26); }
  else if (line === 'al') { for (let i = 0; i < 6; i++) tone('sine', 300 + i * 90, 900 + i * 120, 0.08, 0.06, i * 0.07); tone('triangle', N(19), null, 0.4, 0.06, 0.5); }
  else if (line === 'su') { tone('sine', N(-12), N(-14), 1.0, 0.08); tone('sine', N(-11.8), N(-13.8), 1.0, 0.06); seq('triangle', [3, 2, 6], 0.25, 0.3, 0.05, 0.2); }
  else play('tier');
}

export function play(name, opt = {}) {
  if (!ctx || muted || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (GAP[name] && now - (last[name] || 0) < GAP[name]) return;
  last[name] = now;
  const j = 1 + (Math.random() - 0.5) * 0.08; // petite variation pour éviter la répétition
  switch (name) {
    case 'coin': { const f = 990 * Math.pow(2, Math.min(opt.n || 1, 24) / 24); tone('square', f * j, null, 0.06, 0.07); tone('square', f * 1.5 * j, null, 0.07, 0.05, 0.035); break; }
    case 'arrow': noise(0.06, 0.08, 'bandpass', 2400 * j, 900); tone('triangle', 520 * j, 260, 0.06, 0.05); break;
    case 'frost': tone('sine', 1500 * j, 2400, 0.12, 0.06); noise(0.1, 0.04, 'highpass', 5000, 8000); break;
    case 'note': tone('triangle', 660 * j, null, 0.09, 0.06); tone('triangle', 880 * j, null, 0.1, 0.05, 0.08); break;
    case 'slash': noise(0.09, 0.12, 'bandpass', 900 * j, 3500); break;
    case 'hit': noise(0.05, opt.crit ? 0.16 : 0.08, 'lowpass', opt.crit ? 2500 : 1400, 300); if (opt.crit) tone('square', 300, 120, 0.08, 0.06); break;
    case 'pop': tone('sine', 380 * j, 900, 0.09, 0.12); noise(0.06, 0.05, 'highpass', 1500, null); break;
    case 'gold': [0, 0.06, 0.12, 0.18].forEach((d, i) => tone('square', 880 * Math.pow(1.26, i), null, 0.1, 0.07, d)); break;
    case 'land': tone('sine', 140, 55, 0.16, 0.25); noise(0.12, 0.08, 'lowpass', 600, 150); break;
    case 'tier': [0, 0.09, 0.18, 0.3].forEach((d, i) => tone('triangle', 523 * [1, 1.26, 1.5, 2][i], null, 0.22, 0.1, d)); break;
    case 'rumble': noise(1.1, 0.18, 'lowpass', 180, 90); tone('sawtooth', 55, 45, 1.1, 0.06); break;
    case 'burst': noise(0.8, 0.34, 'lowpass', 2500, 90); tone('sine', 100, 32, 0.8, 0.45); [0.05, 0.12, 0.2].forEach((d, i) => tone('square', 1320 * (1 + i * 0.25), null, 0.12, 0.05, d)); break;
    case 'boss': noise(0.9, 0.28, 'lowpass', 1800, 90); tone('sine', 90, 35, 0.9, 0.35); [0, 0.15, 0.3].forEach((d, i) => tone('triangle', 392 * [1, 1.26, 1.5][i], null, 0.5, 0.09, d + 0.2)); break;
    case 'warn': tone('sawtooth', 180 * j, 260, 0.35, 0.05); noise(0.35, 0.05, 'bandpass', 700, 1600); break;
    case 'fire': noise(0.45, 0.22, 'lowpass', 1600, 120); tone('sine', 120 * j, 45, 0.35, 0.22); break;
    case 'portal': [0, 0.08, 0.16, 0.24, 0.32].forEach((d, i) => tone('triangle', 330 * Math.pow(1.19, i), null, 0.18, 0.07, d)); noise(0.6, 0.08, 'bandpass', 600, 2400); break;
    case 'climb': { const n = opt.n || 1; [0, 0.07, 0.14].forEach((d, i) => tone('square', 392 * Math.pow(1.335, n) * [1, 1.26, 1.5][i], null, 0.12, 0.07, d)); tone('sine', 90, 50, 0.3, 0.2); break; }
    case 'tick': tone('square', 600 + 900 * (opt.k || 0), null, 0.03, 0.035); break;
    case 'click': tone('square', 700, 500, 0.04, 0.05); break;
    case 'palier': palier(opt.n || 1); break;
    case 'legend': {   // petite fanfare de besace légendaire (rar 3) ou mythique (rar 4)
      const up = opt.rar >= 4 ? 3 : 0;
      seq('square', [0, 4, 7, 12].map(n => n + up), 0.1, 0.16, 0.06);
      seq('triangle', [-12, -5, 0].map(n => n + up), 0.1, 0.3, 0.08);
      [0.45, 0.6].forEach(d => seq('square', [12 + up, 16 + up, 19 + up], 0, 0.5, 0.045, d));
      tone('sine', N(24 + up), N(31 + up), 1.4, 0.05, 0.75);
      noise(0.9, 0.06, 'highpass', 5000, 9000, 0.7);
      if (opt.rar >= 4) seq('triangle', [24, 28, 31, 36, 40].map(n => n + up), 0.07, 0.4, 0.05, 1.1);
      break;
    }
    case 'buy': tone('square', 660, null, 0.06, 0.06); tone('square', 990, null, 0.09, 0.06, 0.06); break;
    case 'jingle': jingle(opt.id || ''); break;
    case 'firstLegend': {   // premier légendaire : petite fanfare montante puis accord tenu
      [0, 0.12, 0.24, 0.36].forEach((d, i) => tone('square', 523 * [1, 1.26, 1.5, 2][i], null, 0.14, 0.07, d));
      [1.26, 1.5, 2].forEach(k => tone('triangle', 523 * k, null, 0.9, 0.08, 0.5));
      tone('sine', 131, 98, 0.9, 0.18, 0.5); noise(0.5, 0.06, 'highpass', 4000, 9000); break;
    }
  }
}

// ---------- Musique (morceaux créés par Mathis avec Suno) ----------
// Un lecteur par morceau ; on passe de l'un à l'autre en fondu.
const TRACKS = {
  atelier: 'assets/music/atelier-prairie-pixel.mp3',
  accueil: 'assets/music/accueil.mp3',   // écran d'accueil (s'il existe, sinon l'Atelier)
  expedition: 'assets/music/expedition-arpege-fantasy.mp3',
  boss: 'assets/music/boss-rage-des-demons.mp3',
  matin: 'assets/music/expedition-matin.mp3',
  minuit: 'assets/music/expedition-minuit.mp3',
  marais: 'assets/music/expedition-marais.mp3',   // « Swamp Quest »
  automne: 'assets/music/expedition-automne.mp3',   // « Autumn Quest »
  gel: 'assets/music/expedition-gel.mp3',   // « Frostpeak Ascent »
  desert: 'assets/music/expedition-desert.mp3',   // « Copper Dunes Caravan »
  grotte: 'assets/music/expedition-grotte.mp3',   // « Crystal Hollow Echoes »
  lumi: 'assets/music/expedition-lumi.mp3',   // « Glowmoss Lullaby »
  enfers: 'assets/music/expedition-enfers.mp3',   // « Brimstone March »
  ciel: 'assets/music/expedition-ciel.mp3',   // « Skyward Isles »
  // eveil: 'assets/music/boss-ombre-eveillee.mp3',   // Ombre éveillée (renaissance) : à brancher quand Mathis envoie le morceau
  // À venir, branchés dès que le fichier existe : régions (neant),
  // versions nuit du niveau II (<région>_nuit), thème de chaque antre (boss_<région>), donjon.
};
// Noms affichés dans le juke-box de l'Épopée, dans l'ordre.
export const TRACK_TITLES = [
  ['accueil', 'Thème de Sac sans Fond', 'Écran d\'accueil'], ['atelier', 'Prairie pixel', 'Atelier'],
  ['expedition', 'Arpège fantasy', 'Expédition'], ['matin', 'Clairière du matin', 'Clairière'], ['minuit', 'Clairière de minuit', 'Clairière'],
  ['marais', 'Swamp Quest', 'Marais brumeux'], ['automne', 'Autumn Quest', 'Bois d\'automne'], ['gel', 'Frostpeak Ascent', 'Cimes gelées'],
  ['desert', 'Copper Dunes Caravan', 'Désert de cuivre'], ['grotte', 'Crystal Hollow Echoes', 'Grottes de cristal'],
  ['lumi', 'Glowmoss Lullaby', 'Forêt luminescente'], ['enfers', 'Brimstone March', 'Les Enfers'],
  ['ciel', 'Skyward Isles', 'Îles célestes'], ['neant', 'Hollow of the Bag', 'Le Néant'],
  ['boss', 'Rage des démons', 'Antres de boss'], ['donjon', 'Torchlit Depths', 'Donjons'], ['eveil', 'Ombre éveillée', 'Fond du sac éveillé'],
];
export const hasTrack = name => !!TRACKS[name];
// Juke-box : un morceau choisi par le joueur passe avant la musique du moment.
let juke = null, wanted = null;
export function jukeTrack() { return juke; }
export function setJuke(name) { juke = name && TRACKS[name] ? name : null; const w = wanted; wanted = null; current = undefined; setTrack(w); }
const MUSIC_VOL = 0.42;
// Fanfare de palier : un jingle Suno (assets/music/palier.mp3) s'il est branché, sinon une fanfare synthétisée.
// La musique baisse le temps de la fanfare.
const JINGLES = {
  // palier: 'assets/music/palier.mp3',
};
let duckUntil = 0;
function duck(sec) { duckUntil = Math.max(duckUntil, performance.now() + sec * 1000); if (!fadeTimer) fadeLoop(); }
function palier(n) {
  if (JINGLES.palier) {
    const a = new Audio(JINGLES.palier); a.volume = Math.min(1, 0.7 * sfxVol); a.play().catch(() => {});
    duck(5.2); return;
  }
  duck(3.2);
  // un instrument par sac : toile, cuir, soie, céleste, démon, néant
  const up = [0, 2, 4, 5, 3, 1][n] || 0, wave = ['triangle', 'square', 'sine', 'triangle', 'sawtooth', 'sine'][n] || 'square';
  const minor = n === 4 || n === 5, third = minor ? 3 : 4;
  drum([0, 0.12, 0.24, 0.36], 0.16);
  seq(wave, [0, 0, 0, 7].map(x => x + up), 0.12, 0.13, 0.06);
  seq('square', [7, third + 7, 12, null, 12, 14, 12 + third, 19].map(x => x === null ? null : x + up), 0.12, 0.14, 0.05, 0.5);
  // grand accord final, tenu
  for (const x of [0, third, 7, 12]) tone(wave, N(x + up), null, 1.6, 0.05, 1.5);
  tone('triangle', N(-12 + up), null, 1.6, 0.1, 1.5);
  drum([1.5], 0.3); noise(1.2, 0.07, 'highpass', 4000, 9000, 1.5);
  if (n === 2 || n === 3) seq('sine', [24, 28, 31, 36].map(x => x + up), 0.06, 0.4, 0.04, 1.55);   // étincelles magiques
  if (n === 4) tone('sawtooth', N(-24 + up), N(-26 + up), 1.6, 0.08, 1.5);   // grondement des Enfers
  if (n === 5) { tone('sine', N(12 + up), N(11.7 + up), 1.8, 0.05, 1.5); tone('sine', N(12.3 + up), N(12 + up), 1.8, 0.04, 1.5); }   // néant qui ondule
}
const players = {};
let current = null, unlocked = false, fadeTimer = null;

function player(name) {
  if (!players[name]) {
    const a = new Audio(TRACKS[name]);
    a.loop = true; a.preload = 'auto'; a.volume = 0;
    players[name] = a;
  }
  return players[name];
}

function fadeLoop() {
  let busy = false;
  for (const [name, a] of Object.entries(players)) {
    const duck = performance.now() < duckUntil ? 0.25 : 1;
    const target = name === current && !muted ? Math.round(MUSIC_VOL * musicVol * duck * 100) / 100 : 0;
    const v = a.volume + Math.sign(target - a.volume) * 0.03;
    a.volume = Math.max(0, Math.min(1, Math.abs(target - a.volume) < 0.03 ? target : v));
    if (a.volume === 0 && name !== current && !a.paused) a.pause();
    if (a.volume !== target) busy = true;
  }
  fadeTimer = busy || performance.now() < duckUntil ? setTimeout(fadeLoop, 40) : null;
}

export function setTrack(name) {
  wanted = name;
  if (juke) name = juke;
  if (name === current) return;
  current = name;
  if (unlocked && name && !muted) { const a = player(name); if (name !== 'boss' || a.paused) a.play().catch(() => {}); }
  if (!fadeTimer) fadeLoop();
}

// Appelé au premier clic/touche : les navigateurs interdisent la musique avant.
export function unlockMusic() {
  if (unlocked) return;
  unlocked = true;
  if (current && !muted) player(current).play().catch(() => { unlocked = false; });
  if (!fadeTimer) fadeLoop();
}

export function refreshMusic() {
  if (current && unlocked && !muted) player(current).play().catch(() => {});
  if (!fadeTimer) fadeLoop();
}
