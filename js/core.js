// Yasmin Prodigy: core (state, sound, effects, mascot, router, economy, quests, rating, league).
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dkey(new Date());
const pday = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
function dayDiff(a, b) { return Math.round((pday(b) - pday(a)) / 864e5); }
function weekKey(d) { d = d || new Date(); const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return dkey(x); }
function seeded(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }

// ---------- state ----------
const KEY = 'yasminprodigy.v1';
const DEF = { name: 'Yasmin', onboard: false, xp: 0, coins: 60, streak: 0, best: 0, lastDay: '', freeze: 1, goalDay: '', goalXp: 0, goal: 50, muted: false,
  done: {}, beat: {}, stars: {}, badges: {}, games: 0, wins: 0, bingos: 0, bestScore: 0, bestMove: null, puzzles: 0, puzzleRight: 0, dailyDay: '', dailyOk: false,
  rating: 800, peak: 800, rhist: [], coachSum: 0, coachN: 0, game: null, hi: {}, q: { day: '', c: {}, claimed: {}, bonus: false }, cal: { day: '', n: 0 },
  lg: { week: '', tier: 0, xp: 0 }, owned: { classic: 1, wood: 1 }, theme: 'classic', skin: 'wood', hintTok: 2, trophies: {}, tour: null, clock: true,
  mist: [], arcade: 0, tutDone: false, chal: 0, xp2Until: 0, lm: {}, spinDay: '', saDay: '', saBest: 0, saDaily: 0 };
let S;
function load() {
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
  if (typeof s !== 'object' || Array.isArray(s)) s = {};
  const o = JSON.parse(JSON.stringify(DEF));
  for (const k in DEF) if (k in s && s[k] !== null && (DEF[k] === null || typeof s[k] === typeof DEF[k]) && Array.isArray(s[k]) === Array.isArray(DEF[k])) o[k] = s[k];
  if (s.game && typeof s.game === 'object') o.game = s.game;
  if (s.tour && typeof s.tour === 'object') o.tour = s.tour;
  ['q', 'cal', 'lg'].forEach(k => { o[k] = Object.assign(JSON.parse(JSON.stringify(DEF[k])), o[k]); });
  ['c', 'claimed'].forEach(k => { if (typeof o.q[k] !== 'object' || !o.q[k]) o.q[k] = {}; });
  return o;
}
S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- levels & ranks ----------
const LV = xp => Math.floor(Math.sqrt(xp / 30)) + 1, LVX = l => 30 * (l - 1) * (l - 1);
const RANKS = [[0, 'Beginner', '#9aa7c7'], [900, 'Club Player', '#7fd1a8'], [1100, 'Rising Star', '#4cc3ff'], [1300, 'Expert', '#b18cff'], [1500, 'Master', '#ff8fc8'], [1700, 'Grandmaster', '#ffb35a'], [1900, 'Champion', '#ffd75e'], [2050, 'World No. 1', '#ffe9a0']];
const rankOf = r => { let x = RANKS[0]; RANKS.forEach(k => { if (r >= k[0]) x = k; }); return x; };
const nextRank = r => RANKS.find(k => k[0] > r) || null;

// ---------- sound (synthesised, no files) ----------
let AC = null, NB = null;
function ac() { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const b = AC.createBuffer(1, AC.sampleRate * 0.3, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NB = b; } if (AC.state === 'suspended') AC.resume(); return AC; }
function knock(t, f, vol, dur) { const a = ac(); const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 3; s.buffer = NB; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + 0.02); const o = a.createOscillator(), g2 = a.createGain(); o.frequency.setValueAtTime(f / 6, t); o.frequency.exponentialRampToValueAtTime(f / 12, t + dur); g2.gain.setValueAtTime(vol * 0.6, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g2); g2.connect(a.destination); o.start(t); o.stop(t + dur + 0.02); }
function mar(t, f, vol, dur) { const a = ac(); [1, 4, 10].forEach((h, k) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f * h; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol / (1 + k * 3), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (1 + k)); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05); }); }
const M = n => 440 * Math.pow(2, (n - 69) / 12);
function sw(fn) { return (...a) => { if (S.muted) return; try { fn(ac().currentTime + 0.01, ...a); } catch (e) {} }; }
const snd = {
  tap: sw(t => knock(t, 2400, 0.22, 0.05)), pick: sw(t => knock(t, 3200, 0.28, 0.05)), place: sw(t => knock(t, 1500, 0.55, 0.09)),
  clack: sw((t, n) => { for (let i = 0; i < (n || 5); i++) knock(t + i * 0.055 + Math.random() * 0.02, 1300 + Math.random() * 900, 0.35, 0.06); }),
  ok: sw((t, k) => { const b = 72 + Math.min(k || 0, 8) * 2; [0, 4, 7].forEach((s, i) => mar(t + i * 0.07, M(b + s), 0.2, 0.5)); }),
  bad: sw(t => { mar(t, M(57), 0.22, 0.35); mar(t + 0.16, M(53), 0.22, 0.5); }),
  score: sw((t, n) => { const k = Math.min(10, Math.max(3, Math.round((n || 10) / 6))); for (let i = 0; i < k; i++) mar(t + i * 0.05, M(67 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i]), 0.16, 0.4); }),
  coin: sw(t => { mar(t, M(88), 0.18, 0.25); mar(t + 0.08, M(95), 0.18, 0.5); }),
  win: sw(t => { [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => mar(t + i * 0.09, M(n), 0.22, 0.8)); mar(t + 0.7, M(72), 0.15, 1.4); mar(t + 0.7, M(76), 0.15, 1.4); }),
  bingo: sw(t => { for (let r = 0; r < 3; r++) [72, 76, 79, 84].forEach((n, i) => mar(t + r * 0.32 + i * 0.07, M(n + r * 2), 0.2, 0.6)); [84, 88, 91, 96].forEach(n => mar(t + 1.05, M(n), 0.14, 1.6)); }),
  lose: sw(t => { [67, 64, 60, 55].forEach((n, i) => mar(t + i * 0.2, M(n), 0.18, 0.7)); }),
  tick: sw(t => knock(t, 4200, 0.12, 0.03)),
  level: sw(t => { [67, 71, 74, 79, 83, 86, 91].forEach((n, i) => mar(t + i * 0.06, M(n), 0.18, 0.6)); })
};
const buzz = p => { try { if (!S.muted && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
document.addEventListener('pointerdown', () => { if (!S.muted) try { ac(); } catch (e) {} }, { once: true });

// ---------- icons & tiles ----------
const ICON = {
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>', play: '<path d="M7 4v16l13-8z"/>', game: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>', fire: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 4 6M21 9l-4 6"/>',
  shuffle: '<path d="M3 7h3c4 0 6 10 10 10h5M3 17h3c1.5 0 2.7-1.4 3.8-3.2M13 9.5C14 8 15 7 16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/>', back: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', swap: '<path d="M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4 9 8 12 8zm0 0s2-5 4.5-4S15 8 12 8z"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>', share: '<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', hand: '<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14c0 4-3 7-6.5 7S5 19 4 16l-1.5-4a1.5 1.5 0 0 1 2.7-1.2L8 14"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5c0-1 1.3-2 3-2s3 .8 3 2-1.3 1.8-3 2.3-3 1-3 2.3 1.3 2.4 3 2.4 3-1 3-2"/>', shop: '<path d="M4 9h16l-1 11H5L4 9z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/>', crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z"/>', book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4V4z"/><path d="M20 4h-6v16"/>'
};
const ic = (n, st) => '<svg viewBox="0 0 24 24"' + (st ? ' style="' + st + '"' : '') + '>' + (ICON[n] || '') + '</svg>';
const tileH = (ch, cls, blank) => '<span class="tile' + (blank ? ' blank' : '') + (cls ? ' ' + cls : '') + '">' + (ch === '?' ? '' : ch) + (blank || ch === '?' ? '' : '<sub>' + WP.tileVal(ch) + '</sub>') + '</span>';
const wordH = (w, cls) => '<span class="word ' + (cls || '') + '">' + [...w].map(c => tileH(c)).join('') + '</span>';
const coinH = n => '<span class="cn">' + ic('coin') + n + '</span>';

// ---------- mascot: Lexi, a crowned letter tile ----------
function lexi(mood, size, cls) {
  mood = mood || 'idle'; size = size || 84;
  const eyes = mood === 'sad' ? '<path d="M33 46q5-4 10 0M57 46q5-4 10 0" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : mood === 'happy' ? '<path d="M32 48q6-8 12 0M56 48q6-8 12 0" stroke="#3a2a1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
    : mood === 'wow' ? '<circle cx="38" cy="47" r="7" fill="#3a2a1a"/><circle cx="62" cy="47" r="7" fill="#3a2a1a"/><circle cx="40" cy="44" r="2.4" fill="#fff"/><circle cx="64" cy="44" r="2.4" fill="#fff"/>'
    : '<g class="blink"><ellipse cx="38" cy="47" rx="5.5" ry="6.5" fill="#3a2a1a"/><ellipse cx="62" cy="47" rx="5.5" ry="6.5" fill="#3a2a1a"/><circle cx="40" cy="44.5" r="2" fill="#fff"/><circle cx="64" cy="44.5" r="2" fill="#fff"/></g>';
  const mouth = mood === 'sad' ? '<path d="M42 68q8-6 16 0" stroke="#3a2a1a" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : mood === 'wow' ? '<ellipse cx="50" cy="66" rx="6" ry="7" fill="#7a2d2d"/>'
    : mood === 'think' ? '<path d="M43 66h14" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/>'
    : '<path d="M38 61q12 13 24 0" fill="#7a2d2d"/><path d="M42 64q8 5 16 0" fill="#ff8a8a"/>';
  return '<div class="lexi ' + (cls || '').replace(/\bfloat\b/, 'bob') + ' m-' + mood + '" style="width:' + size + 'px;height:' + size + 'px"><svg viewBox="0 -14 100 118" style="width:100%;height:100%;stroke:none">' +
    '<ellipse cx="50" cy="100" rx="30" ry="5" fill="#0003"/>' +
    '<path d="M28 12 33 -4l9 10 8-14 8 14 9-10 5 16z" fill="#ffcb45" stroke="#c98d12" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="-3" r="3.4" fill="#ff5fa2"/><circle cx="33" cy="-5" r="2.4" fill="#4cc3ff"/><circle cx="67" cy="-5" r="2.4" fill="#2fd39a"/>' +
    '<rect x="12" y="14" width="76" height="80" rx="16" fill="#c99a52"/><rect x="12" y="10" width="76" height="78" rx="16" fill="#f8e2b2"/><rect x="20" y="15" width="60" height="7" rx="3.5" fill="#fff4d8"/>' +
    '<circle cx="27" cy="60" r="6" fill="#ff9fb4" opacity=".55"/><circle cx="73" cy="60" r="6" fill="#ff9fb4" opacity=".55"/>' + eyes + mouth +
    '<text x="78" y="84" font-family="Fredoka Variable,Nunito,sans-serif" font-weight="700" font-size="13" fill="#7a5a2a" text-anchor="middle">10</text></svg></div>';
}
function lexiSays(txt, mood, size) { return '<div class="says">' + lexi(mood || 'happy', size || 70, 'float') + '<div class="bubble">' + txt + '</div></div>'; }

// ---------- feedback effects ----------
function toast(t, bad) { let c = $('.toasts'); if (!c) { c = document.createElement('div'); c.className = 'toasts'; document.body.appendChild(c); } while (c.children.length >= 2) c.firstChild.remove(); const d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.innerHTML = t; c.appendChild(d); setTimeout(() => d.remove(), 2600); }
function floatTxt(t, el, col) { const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight * 0.2, width: 0 }; const d = document.createElement('div'); d.className = 'float'; d.textContent = t; if (col) d.style.color = col; d.style.left = Math.max(8, Math.min(innerWidth - 120, r.left + r.width / 2 - 40)) + 'px'; d.style.top = Math.max(60, Math.min(innerHeight * 0.3, r.top - 10)) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1100); }
function flash(good) { const d = document.createElement('div'); d.className = 'flash ' + (good ? 'g' : 'b'); document.body.appendChild(d); setTimeout(() => d.remove(), 500); }
const cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv); const cx = cv.getContext('2d'); let parts = [], raf = 0;
function confetti(n, y) { cv.width = innerWidth; cv.height = innerHeight; const cols = ['#ffcb45', '#ff5fa2', '#2fd39a', '#4cc3ff', '#b18cff', '#ffffff']; for (let i = 0; i < (n || 100); i++) parts.push({ x: innerWidth * (.15 + Math.random() * .7), y: innerHeight * (y || 0.35), vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, s: Math.random() * 8 + 5, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - .5) * .3, sq: Math.random() < .3, l: 0 }); if (!raf) raf = requestAnimationFrame(stepC); }
function stepC() { cx.clearRect(0, 0, cv.width, cv.height); parts = parts.filter(p => { p.vy += .42; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; p.l++; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.sq ? '#f8e2b2' : p.c; if (p.sq) cx.fillRect(-p.s * .7, -p.s * .7, p.s * 1.4, p.s * 1.4); else cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); return p.y < cv.height + 30 && p.l < 170; }); raf = parts.length ? requestAnimationFrame(stepC) : 0; }
function sheet(html, onclick, cls) { const d = document.createElement('div'); d.className = 'sheet ' + (cls || ''); d.innerHTML = '<div>' + html + '</div>'; document.body.appendChild(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.remove(); else if (onclick) onclick(e, d); }); return d; }
function countUp(el, a, b, ms) { const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / (ms || 700)); el.textContent = Math.round(a + (b - a) * k); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

// ---------- streak, XP, coins ----------
function activity() {
  const t = today(); if (S.lastDay === t) return; const g = S.lastDay ? dayDiff(S.lastDay, t) : 99;
  if (g === 1) S.streak++;
  else if (g > 1 && S.streak > 0 && S.freeze >= g - 1 && g - 1 <= 3) { S.freeze -= g - 1; S.streak++; toast(ic('shield') + ' A streak freeze saved your ' + S.streak + '-day streak!'); }
  else S.streak = 1;
  S.lastDay = t; if (S.streak > S.best) S.best = S.streak;
  if (S.streak > 1) setTimeout(() => toast(ic('fire') + ' ' + S.streak + '-day streak!'), 300);
  if (S.streak >= 7) badge('week'); if (S.streak >= 30) badge('month'); save();
}
let xpMult = 1;
function addXP(n, el) {
  n = Math.round(n * xpMult); const before = LV(S.xp); S.xp += n;
  if (S.goalDay !== today()) { S.goalDay = today(); S.goalXp = 0; }
  const gb = S.goalXp; S.goalXp += n; leagueSync(); S.lg.xp += n; quest('xp', n); save();
  if (el) floatTxt('+' + n + ' XP', el);
  updTop();
  if (gb < S.goal && S.goalXp >= S.goal) setTimeout(() => { snd.win(); toast(ic('target') + ' Daily goal reached! +20 coins'); addCoins(20); confetti(80); }, 700);
  const after = LV(S.xp); if (after > before) setTimeout(() => levelUp(after), 1000);
}
function addCoins(n, el) { S.coins += n; save(); if (el) floatTxt('+' + n + ' coins', el, '#ffcb45'); updTop(); }
function updTop() { const x = $('#tpx'); if (x) x.textContent = S.xp; const c = $('#tpc'); if (c) c.textContent = S.coins; const s = $('#tps'); if (s) s.textContent = S.streak; }
const BADGES = [['first', 'First win', 'Win a game', 'W'], ['bingo', 'Bingo!', 'Play all 7 tiles at once', 'B'], ['twos', 'Two-letter queen', 'Finish the two-letter chapter', 'Q'], ['power', 'Power player', 'Finish Power Tiles', 'Z'],
  ['big', 'Big scorer', 'Score 300+ in a game', 'X'], ['move50', 'Fifty-pointer', 'Score 50+ in one move', 'J'], ['tw', 'Triple threat', 'Score 30+ using a triple word', 'T'], ['puzzle10', 'Puzzle solver', 'Solve 10 best-move puzzles', 'P'],
  ['week', 'Seven days', 'A 7-day streak', 'S'], ['month', 'Unstoppable', 'A 30-day streak', 'U'], ['chal', 'Phony catcher', 'Challenge off a phony word', 'C'], ['cup', 'Trophy winner', 'Win a tournament', 'K'],
  ['prof', 'Beat the Professor', 'Win against The Professor', 'F'], ['quill', 'Grandmaster', 'Beat Grandmaster Quill', 'G'], ['world', 'World Champion', 'Win the World Championship', 'Y'], ['no1', 'World No. 1', 'Reach a 2050 rating', 'N'], ['az', 'A to Z', 'Master all 26 letters', 'A'], ['sa90', 'Point machine', 'Score 90%+ in Score Attack', 'M']];
function badge(id) { if (S.badges[id]) return; S.badges[id] = 1; S.coins += 25; save(); const b = BADGES.find(x => x[0] === id); if (b) setTimeout(() => { snd.coin(); toast(ic('star') + ' Badge: <b>' + b[1] + '</b> +25 coins'); }, 500); }
function levelUp(l) { snd.level(); confetti(150); addCoins(30); const d = document.createElement('div'); d.className = 'over'; d.innerHTML = '<div><div class="rays">' + lexi('wow', 130, 'hop') + '</div><p class="kick">LEVEL UP</p><h1 class="huge">Level ' + l + '</h1><div class="rew"><span>' + ic('coin') + '+30 coins</span></div><button class="btn gold">Keep going</button></div>'; document.body.appendChild(d); $('button', d).onclick = () => d.remove(); }

// ---------- rating (Elo vs computer players) ----------
function rate(oppR, score) { const exp = 1 / (1 + Math.pow(10, (oppR - S.rating) / 400)); const k = S.games < 15 ? 40 : 24; const d = Math.round(k * (score - exp)); S.rating = Math.max(100, S.rating + d); if (S.rating > S.peak) S.peak = S.rating; S.rhist.push(S.rating); if (S.rhist.length > 60) S.rhist.shift(); if (S.rating >= 2050) badge('no1'); return d; }

// ---------- daily quests ----------
const QUESTS = [['game', 'Play a game', 1], ['win', 'Win a game', 1], ['lesson', 'Finish a lesson', 1], ['arcade', 'Play 2 arcade games', 2], ['move25', 'Score 25+ in one move', 1], ['xp', 'Earn 80 XP', 80],
  ['right', 'Get 25 answers right', 25], ['prem', 'Use a triple square in a game', 1], ['coach90', 'Make 3 moves rated 90%+', 3], ['puzzle', 'Solve 2 best-move puzzles', 2], ['letter', 'Master a letter in Letter Lab', 1], ['sa', 'Finish a Score Attack', 1]];
function todayQuests() { const r = seeded('q' + today()); const pool = QUESTS.slice(); const out = []; while (out.length < 3) { const k = Math.floor(r() * pool.length); out.push(pool.splice(k, 1)[0]); } return out; }
function questRoll() { if (S.q.day !== today()) { S.q = { day: today(), c: {}, claimed: {}, bonus: false }; save(); } }
function quest(k, n) { questRoll(); S.q.c[k] = (S.q.c[k] || 0) + (n || 1); const q = todayQuests().find(x => x[0] === k); if (q && S.q.c[k] - (n || 1) < q[2] && S.q.c[k] >= q[2]) setTimeout(() => { snd.coin(); toast(ic('check') + ' Quest done: ' + q[1] + '. Claim it on the map!'); }, 900); }
const questsReady = () => { questRoll(); return todayQuests().filter(q => (S.q.c[q[0]] || 0) >= q[2] && !S.q.claimed[q[0]]).length; };

// ---------- league (weekly, computer players) ----------
const LEAGUES = [['Bronze', '#d08b50'], ['Silver', '#c5d0dc'], ['Gold', '#ffcb45'], ['Sapphire', '#4c8dff'], ['Ruby', '#ff4f7b'], ['Diamond', '#7ef2ff']];
const LNAMES = ['Nadia', 'George', 'Fathima', 'Ravi', 'Helen', 'Omar', 'Chen', 'Margaret', 'Dilshan', 'Sophie', 'Imran', 'Rosa', 'Kumar', 'Agnes', 'Tariq', 'Mei', 'Bernadette', 'Ashok'];
function leagueBoard(week, tier, frac) {
  const r = seeded('lg' + week + ':' + tier); const out = [];
  const used = new Set();
  for (let i = 0; i < 9; i++) { let n; do { n = LNAMES[Math.floor(r() * LNAMES.length)]; } while (used.has(n)); used.add(n); const target = Math.round((120 + r() * 700) * (1 + tier * 0.35)); const pace = 0.6 + r() * 0.8; out.push({ n, xp: Math.round(target * Math.min(1, Math.pow(frac, pace))) }); }
  return out;
}
function weekFrac() { const now = new Date(); const wd = (now.getDay() + 6) % 7; return Math.min(1, (wd + (now.getHours() + now.getMinutes() / 60) / 24) / 7); }
function leagueSync() {
  const wk = weekKey(); if (S.lg.week === wk) return null;
  let res = null;
  if (S.lg.week && S.lg.xp > 0) { const b = leagueBoard(S.lg.week, S.lg.tier, 1); const rank = b.filter(p => p.xp > S.lg.xp).length + 1; const old = S.lg.tier; if (rank <= 3 && S.lg.tier < LEAGUES.length - 1) S.lg.tier++; else if (rank >= 9 && S.lg.tier > 0) S.lg.tier--; res = { rank, old, tier: S.lg.tier }; if (rank <= 3) S.coins += [100, 60, 40][rank - 1]; }
  S.lg.week = wk; S.lg.xp = 0; S.lg.res = res; save(); return res;
}

// ---------- router ----------
let view = 'map', alive = 0, curArg = null;
const VIEWS = {};
function go(v, arg) {
  if (typeof leaveGame === 'function' && view === 'game' && v !== 'game') leaveGame();
  view = v; curArg = arg; alive++; $$('.sheet,.coach,.over,.fb').forEach(x => x.remove()); document.body.className = 'view-' + v + ' th-' + S.theme + ' sk-' + S.skin;
  const old = $('#app'), n = document.createElement('div'); n.id = 'app'; old.replaceWith(n); window.scrollTo(0, 0); tabs(); VIEWS[v](arg);
}
function tabs() { const t = $('.tabs'); if (!t) return; const L = [['map', 'Journey', 'map'], ['letters', 'Letters', 'book'], ['play', 'Play', 'game'], ['arcade', 'Arcade', 'bolt'], ['league', 'League', 'trophy']]; const mainOf = { lesson: curArg && String(curArg).startsWith('L_') ? 'letters' : 'map', drill: 'arcade', shop: 'me', tour: 'play' }; const on = mainOf[view] || view; t.innerHTML = L.map(x => '<button data-go="' + x[0] + '" class="' + (on === x[0] ? 'on' : '') + '">' + ic(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === 'map' && questsReady() ? '<i class="dot"></i>' : '') + '</button>').join(''); }
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { snd.tap(); go(g.dataset.go, g.dataset.arg); return; }
  const m = e.target.closest('[data-mute]'); if (m) { S.muted = !S.muted; save(); m.innerHTML = ic(S.muted ? 'mute' : 'sound'); if (!S.muted) snd.ok(); }
});
function topbar() { return '<div class="top"><button class="pill fire" data-go="me" aria-label="Streak">' + ic('fire') + '<b id="tps">' + S.streak + '</b></button><button class="pill coins" data-go="shop" aria-label="Coins">' + ic('coin') + '<b id="tpc">' + S.coins + '</b></button><span class="pill xp">' + ic('bolt') + '<b id="tpx">' + S.xp + '</b></span><span class="sp"></span><button class="iconbtn" data-go="me" aria-label="Me">' + ic('user') + '</button><button class="iconbtn" data-mute aria-label="Sound">' + ic(S.muted ? 'mute' : 'sound') + '</button></div>'; }

// install prompt
let deferred = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; const w = $('#instwrap'); if (w) w.innerHTML = installInner(); bindInstall(); });
const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installInner = () => standalone() ? '' : '<div class="card install">' + ic('download') + '<div style="flex:1"><b>Add to your home screen</b><div class="mute sm">Opens like an app and works offline</div></div><button class="btn gold mini" id="inst">Add</button></div>';
const installCard = () => '<div id="instwrap">' + installInner() + '</div>';
function bindInstall() { const b = $('#inst'); if (!b) return; b.onclick = () => { if (deferred) { deferred.prompt(); deferred.userChoice.then(() => { deferred = null; const w = $('#instwrap'); if (w) w.innerHTML = ''; }); return; } sheet('<h2>Add to your home screen</h2>' + (isIOS() ? '<ol class="steps"><li>Open this page in <b>Safari</b></li><li>Tap the <b>Share</b> button ' + ic('share', 'vertical-align:-4px') + '</li><li>Tap <b>Add to Home Screen</b></li><li>Tap <b>Add</b></li></ol>' : '<ol class="steps"><li>Open this page in <b>Chrome</b></li><li>Tap the <b>⋮</b> menu at the top right</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b></li></ol>') + '<button class="btn" data-close>Got it</button>'); }; }
