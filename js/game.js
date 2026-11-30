// Yasmin Prodigy: the game (board, rack, drag/drop, bots, coach, clock, challenges, analysis).
'use strict';
// [name, tagline, skill 0..1, colour, rating]
const BOTS = [
  ['Rosie', 'Just learning, very friendly', 0.12, '#ff8fb1', 600], ['Bernard', 'Likes short words', 0.28, '#6fa8ff', 750], ['Auntie May', 'Plays every afternoon', 0.42, '#d6a25b', 900],
  ['Coach Theo', 'Knows all his two-letter words', 0.55, '#38c793', 1050], ['Priya', 'Hunts the triple squares', 0.66, '#b18cff', 1200], ['Captain Vic', 'Loves a big X play', 0.76, '#ff9a4d', 1350],
  ['Madame Odette', 'Club champion', 0.86, '#ff5f7e', 1500], ['The Professor', 'Thinks two moves ahead', 0.93, '#5d7cff', 1700], ['Grandmaster Quill', 'The final boss', 0.985, '#2b2b3a', 1950]
];
const botUnlocked = i => i === 0 || !!S.beat[i - 1];
const avatarH = (name, col, cls) => '<div class="avatar ' + (cls || '') + '" style="background:' + col + '">' + esc(name[0]) + '</div>';
const meAv = cls => '<div class="avatar me ' + (cls || '') + '">' + esc((S.name || 'Y')[0].toUpperCase()) + '</div>';
const PLAB = { TW: '3W', DW: '2W', TL: '3L', DL: '2L' };

// explain why a move scores what it does (the core teaching tool)
function explainMove(board, placed) {
  const r = WP.evaluate(board, placed); if (!r.words) return [];
  const notes = [];
  placed.forEach(p => { const pm = WP.PREM[p.i]; const v = p.b ? 0 : WP.tileVal(p.ch); if (pm === 'TL' || pm === 'DL') notes.push('<b>' + p.ch + '</b> on ' + PLAB[pm] + ': ' + v + ' × ' + WP.LM[pm] + ' = <b>' + v * WP.LM[pm] + '</b>'); });
  placed.forEach(p => { const pm = WP.PREM[p.i]; if (pm === 'TW' || pm === 'DW') notes.push('covers ' + PLAB[pm] + ': whole word × ' + WP.WM[pm]); if (pm === 'ST') notes.push('centre star: word × 2'); });
  if (r.words.length > 1) notes.push('scores in ' + r.words.length + ' words: ' + r.words.map(w => w.w + ' ' + w.score).join(' + '));
  if (r.bingo) notes.push('all 7 tiles: <b>+50 bingo</b>');
  return notes;
}
function usesPrem(placed, kinds) { return placed.some(p => kinds.includes(WP.PREM[p.i])); }

// ---------- game setup ----------
let G = null, sel = null, coachMoves = null, coachKey = '', hintShown = null, botBusy = false, glow = null, clockT = 0;
function newGame(bot, opts) {
  opts = opts || {};
  const bag = WP.newBag();
  G = { bot, board: new Array(225).fill(null), bag, rack: [], opp: bag.splice(0, 7), sc: [0, 0], turn: 0, log: [], last: [], zeros: 0, hints: 3, over: false, coach: [], best: null, started: Date.now(),
    tour: !!opts.tour, clock: opts.tour ? { left: 25 * 60000 } : null, lastBot: null, nudged: false, oi: opts.oi || null };
  G.rack = bag.splice(0, 7).map((ch, k) => ({ ch, id: k, at: null, as: null }));
  G.turn = Math.random() < 0.5 ? 0 : 1; S.game = G; save(); snd.clack(8); go('game');
  quest('game');
  if (G.turn === 1) setTimeout(botTurn, 1300); else setTimeout(() => toast('You go first!'), 400);
}
const placedTiles = () => G.rack.filter(t => t.at != null).map(t => ({ i: t.at, ch: t.ch === '?' ? t.as : t.ch, b: t.ch === '?', id: t.id }));
const rackLetters = () => G.rack.map(t => t.ch);
const oppInfo = () => G.oi || { n: BOTS[G.bot][0], c: BOTS[G.bot][3], sk: BOTS[G.bot][2], r: BOTS[G.bot][4] };
const oppName = () => oppInfo().n, oppCol = () => oppInfo().c;
const fmtClock = ms => { const neg = ms < 0; ms = Math.abs(ms); const m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000); return (neg ? '-' : '') + m + ':' + String(s).padStart(2, '0'); };

VIEWS.game = function () {
  G = S.game; if (!G) return go('play');
  if (G.sa && G.turn === 1) { if (G.sa.round + 1 >= G.sa.rounds.length) { S.game = null; save(); return go('arcade'); } G.sa.round++; saLoad(); save(); }
  sel = null; hintShown = null; glow = null; G.rack.forEach(t => { if (t.at != null && G.board[t.at]) { t.at = null; t.as = null; } });
  $('#app').innerHTML = '<div class="gbar"><button class="iconbtn" id="gmenu" aria-label="Menu">' + ic('menu') + '</button>' +
    '<div class="sc" id="sc0">' + meAv('sm') + '<div class="scn"><div class="nm">' + esc(S.name) + '</div><b id="s0">' + G.sc[0] + '</b></div>' + (G.clock ? '<span class="clk" id="clk">' + fmtClock(G.clock.left) + '</span>' : '') + '</div>' +
    '<div class="sc" id="sc1">' + avatarH(oppName(), oppCol(), 'sm') + '<div class="scn"><div class="nm">' + esc(oppName()) + '</div><b id="s1">' + G.sc[1] + '</b></div></div>' +
    '<button class="bag" id="bagb" aria-label="Tiles left"><b id="bagn">' + G.bag.length + '</b>bag</button></div>' +
    '<div class="boardwrap" id="bw"><div class="board" id="board"></div></div><div class="lastmove" id="lm"></div>' +
    '<div class="rackwrap"><div class="rack" id="rack"></div></div>' +
    '<div class="gacts"><button class="gact" id="shuf">' + ic('shuffle') + 'Shuffle</button><button class="gact" id="recall">' + ic('back') + 'Recall</button><button class="gact" id="swap">' + ic('swap') + 'Swap</button><button class="gact" id="hint">' + ic('bulb') + 'Lexi<span class="hn" id="hn">' + G.hints + '</span></button><button class="gact play" id="playb" disabled>Play</button></div>';
  drawBoard(); drawRack(); updTurn(); lastMoveTxt();
  $('#shuf').onclick = () => { snd.clack(6); const free = G.rack.filter(t => t.at == null), pl = G.rack.filter(t => t.at != null); G.rack = shuffle(free).concat(pl); sel = null; drawRack(); save(); };
  $('#recall').onclick = recall; $('#swap').onclick = swapSheet; $('#hint').onclick = hintSheet; $('#playb').onclick = playMove; $('#bagb').onclick = unseenSheet;
  $('#gmenu').onclick = gameMenu;
  if (G.turn === 1 && !G.over && !botBusy) setTimeout(botTurn, 600);
  if (G.turn === 0) prepCoach();
  startClock();
  if (G.sa) { saInfo(); $('#swap').innerHTML = ic('x') + 'Skip'; $('#swap').onclick = () => { if (G.turn !== 0) return; if (!confirm('Skip this board? It scores 0.')) return; recall(); const b = getCoach()[0]; saMove(null, b, 0, null, [], b ? explainMove(G.board, b.placed) : []); }; }
  if (!S.tutDone && G.log.length === 0) setTimeout(() => { if (view === 'game') firstGameTips(); }, 900);
};
function firstGameTips() { S.tutDone = true; save(); sheet(lexiSays('<b>How to play</b><br>Drag a tile from your rack onto the board, or tap a tile then tap a square. Tap a placed tile to take it back.', 'happy') + '<div class="legend"><span class="cell TW">3W</span> triple word <span class="cell DW">2W</span> double word <span class="cell TL">3L</span> triple letter <span class="cell DL">2L</span> double letter</div><p class="mute sm">Your score shows in a bubble before you play. Stuck? Tap <b>Lexi</b> for a nudge. Double-tap the board to zoom.</p><button class="btn" data-close>Let\'s play!</button>'); }
function gameMenu() {
  const z = $('#bw') && $('#bw').classList.contains('zoom');
  sheet('<h2>Game menu</h2><div class="menu"><button data-a="zoom">' + ic('zoom') + (z ? 'Zoom out' : 'Zoom in') + '</button><button data-a="tiles">' + ic('game') + 'Tile tracker</button><button data-a="pass">' + ic('back') + 'Pass this turn</button><button data-a="help">' + ic('bulb') + 'How to play</button><button data-a="quit" class="red">' + ic('x') + 'Resign</button></div><button class="btn" data-a="home">Save and exit</button>', (e, d) => {
    const a = e.target.closest('[data-a]'); if (!a) return; d.remove(); const k = a.dataset.a;
    if (k === 'zoom') { $('#bw').classList.toggle('zoom'); fitPrem(); }
    else if (k === 'pass' && G.sa) { $('#swap').click(); }
    else if (k === 'pass') { if (G.turn === 0 && !G.over && confirm('Pass your turn?')) { recall(); G.zeros++; G.last = []; logMove(0, 'passed', 0); endTurnCheck(0); } }
    else if (k === 'quit' && G.sa) { S.game = null; save(); go('arcade'); } else if (k === 'quit') { if (confirm('Resign this game? It counts as a loss.')) { G.sc[0] = Math.min(G.sc[0], G.sc[1] - 1); finish(true); } }
    else if (k === 'home') go(G.sa ? 'arcade' : G.tour ? 'tour' : 'play'); else if (k === 'tiles') unseenSheet(); else if (k === 'help') firstGameTips();
  });
}
function updTurn() { const a = $('#sc0'), b = $('#sc1'); if (a) a.classList.toggle('turn', G.turn === 0); if (b) b.classList.toggle('turn', G.turn === 1); }
function lastMoveTxt(html) {
  const e = $('#lm'); if (!e) return; if (html != null) { e.innerHTML = html; return; }
  if (G.sa && html == null) { if (G.turn === 0) return saInfo(); }
  const l = G.log[G.log.length - 1];
  let h = l ? (l.p ? esc(oppName()) : 'You') + ' ' + (l.w ? 'played <b>' + l.w + '</b> for <b>' + l.s + '</b>' : l.t) : (G.turn === 0 ? 'Drag tiles onto the board, or tap a tile then a square.' : '');
  if (G.tour && G.lastBot && G.turn === 0 && !G.over && !placedTiles().length) h += ' <button class="chal" id="chal">' + ic('hand') + 'Challenge</button>';
  e.innerHTML = h; const c = $('#chal'); if (c) c.onclick = challenge;
}
// ---------- board ----------
function drawBoard() {
  const b = $('#board'); if (!b) return; const pl = new Map(placedTiles().map(p => [p.i, p])); const last = new Set(G.last || []);
  const hs = hintShown ? new Map(hintShown.map(p => [p.i, p])) : null; const gl = glow ? new Set(glow) : null;
  let h = '';
  for (let i = 0; i < 225; i++) {
    const pm = WP.PREM[i], t = G.board[i], p = pl.get(i), hh = hs && hs.get(i);
    let inner = '';
    if (t) inner = '<div class="t' + (t.b ? ' b' : '') + (last.has(i) ? ' last' : '') + '">' + t.ch + (t.b ? '' : '<sub>' + WP.tileVal(t.ch) + '</sub>') + '</div>';
    else if (p) inner = '<div class="t new' + (p.b ? ' b' : '') + '" data-pid="' + p.id + '">' + p.ch + (p.b ? '' : '<sub>' + WP.tileVal(p.ch) + '</sub>') + '</div>';
    else if (hh) inner = '<div class="t hint">' + hh.ch + '</div>';
    else if (pm) inner = '<span class="pm">' + (pm === 'ST' ? '★' : PLAB[pm]) + '</span>';
    h += '<div class="cell ' + pm + (gl && gl.has(i) ? ' glow' : '') + '" data-i="' + i + '">' + inner + '</div>';
  }
  b.innerHTML = h; fitPrem();
  let lastTap = 0;
  b.onclick = e => {
    const c = e.target.closest('.cell'); if (!c) return; const i = +c.dataset.i; const now = Date.now();
    if (now - lastTap < 320 && sel == null && !e.target.closest('.t.new')) { lastTap = 0; zoomAt(i); return; } lastTap = now;
    if (G.turn !== 0 || G.over) return;
    const nt = e.target.closest('.t.new'); if (nt) { const t = G.rack.find(x => x.id === +nt.dataset.pid); if (t) { t.at = null; t.as = null; snd.pick(); after(); } return; }
    if (G.board[i]) return; if (sel != null) { const t = G.rack.find(x => x.id === sel); if (t) placeTile(t, i); }
  };
  $$('.t.new', b).forEach(el => el.addEventListener('pointerdown', e => startDrag(e, +el.dataset.pid, el)));
  updPlay();
}
function zoomAt(i) { const bw = $('#bw'); if (!bw) return; bw.classList.toggle('zoom'); fitPrem(); if (bw.classList.contains('zoom')) { const c = $('.cell[data-i="' + i + '"]'); if (c) { bw.scrollLeft = c.offsetLeft - bw.clientWidth / 2 + c.offsetWidth / 2; bw.scrollTop = c.offsetTop - bw.clientHeight / 2; } } }
function fitPrem() { const c = $('#board .cell'); if (!c) return; const w = c.getBoundingClientRect().width; $('#board').style.setProperty('--cw', w + 'px'); }
window.addEventListener('resize', () => { if (view === 'game') fitPrem(); });
function drawRack() {
  const r = $('#rack'); if (!r) return; let h = '';
  G.rack.forEach(t => { if (t.at != null) return; h += '<span class="tile' + (t.ch === '?' ? ' blank' : '') + (sel === t.id ? ' sel' : '') + '" data-id="' + t.id + '">' + (t.ch === '?' ? '' : t.ch) + (t.ch === '?' ? '' : '<sub>' + WP.tileVal(t.ch) + '</sub>') + '</span>'; });
  const n = G.rack.filter(t => t.at != null).length; for (let k = 0; k < n; k++) h += '<span class="gap"></span>';
  r.innerHTML = h;
  $$('.tile', r).forEach(el => el.addEventListener('pointerdown', e => startDrag(e, +el.dataset.id, el)));
}
function after() { save(); drawBoard(); drawRack(); lastMoveTxt(); }
function placeTile(t, i) {
  if (G.board[i] || placedTiles().some(p => p.i === i)) return;
  hintShown = null;
  const done = () => { t.at = i; sel = null; snd.place(); buzz(8); after(); const el = $('.cell[data-i="' + i + '"] .t'); if (el) el.classList.add('drop'); };
  if (t.ch === '?') blankSheet(L => { t.as = L; done(); }); else done();
}
function blankSheet(cb) { sheet('<h2>Choose a letter for your blank</h2><p class="mute">A blank can be any letter, but it scores 0.</p><div class="letters">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(L => '<button data-l="' + L + '">' + tileH(L, '', true) + '</button>').join('') + '</div>', (e, dd) => { const b = e.target.closest('[data-l]'); if (b) { dd.remove(); cb(b.dataset.l); } }); }
// drag & drop
let drag = null;
function startDrag(e, id, el) {
  if (!G || G.turn !== 0 || G.over || drag) return;
  e.preventDefault(); const t = G.rack.find(x => x.id === id); if (!t) return;
  drag = { t, el, x0: e.clientX, y0: e.clientY, moved: false, ghost: null, over: null };
  try { el.setPointerCapture(e.pointerId); } catch (x) {}
  const mv = ev => {
    if (!drag) return; const dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
    if (!drag.moved && Math.hypot(dx, dy) > 8) { drag.moved = true; snd.pick(); const g = document.createElement('div'); g.className = 'ghost'; const ch = t.ch === '?' ? (t.as || '') : t.ch; g.innerHTML = tileH(ch || '?', '', t.ch === '?'); document.body.appendChild(g); drag.ghost = g; el.style.opacity = '.25'; }
    if (drag.moved) { drag.ghost.style.left = ev.clientX + 'px'; drag.ghost.style.top = ev.clientY + 'px'; const u = document.elementFromPoint(ev.clientX, ev.clientY - 34); const c = u && u.closest('#board .cell'); if (drag.over && drag.over !== c) drag.over.classList.remove('over'); if (c && !G.board[+c.dataset.i]) { c.classList.add('over'); drag.over = c; } else drag.over = null; }
  };
  const up = ev => {
    el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    const d = drag; drag = null; if (!d) return;
    if (d.ghost) d.ghost.remove(); el.style.opacity = '';
    if (ev.type === 'pointercancel' && !d.moved) return;
    if (!d.moved) { if (t.at != null) { t.at = null; t.as = null; snd.pick(); after(); return; } sel = sel === t.id ? null : t.id; snd.tap(); drawRack(); return; }
    if (d.over) d.over.classList.remove('over');
    { const u2 = document.elementFromPoint(ev.clientX, ev.clientY - 34); const c2 = u2 && u2.closest('#board .cell'); if (c2 && !G.board[+c2.dataset.i]) d.over = c2; }
    if (d.over) { const i = +d.over.dataset.i; const prev = t.at; t.at = null; if (placedTiles().some(p => p.i === i)) { t.at = prev; after(); return; } placeTile(t, i); return; }
    const u = document.elementFromPoint(ev.clientX, ev.clientY); if (u && u.closest('.rackwrap') && t.at != null) { t.at = null; t.as = null; snd.pick(); after(); return; }
    drawBoard(); drawRack();
  };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function recall() { if (!G) return; G.rack.forEach(t => { t.at = null; t.as = null; }); sel = null; hintShown = null; snd.clack(3); after(); }
function updPlay() {
  const b = $('#playb'); if (!b) return; const pl = placedTiles(); $$('.bub').forEach(x => x.remove());
  if (G.sa && G.turn !== 0) { b.disabled = true; b.textContent = 'Scored'; return; }
  if (G.turn !== 0 || G.over) { b.disabled = true; b.innerHTML = G.over ? 'Game over' : '<span class="thinking"><i></i><i></i><i></i></span>'; return; }
  if (!pl.length) { b.disabled = true; b.textContent = 'Play'; return; }
  const r = WP.evaluate(G.board, pl);
  const lastI = pl.reduce((a, p) => Math.max(a, p.i), 0), cell = $('.cell[data-i="' + lastI + '"]'), bw = $('#bw');
  const bubble = (txt, bad) => { if (!cell || !bw) return; const cr = cell.getBoundingClientRect(), br = bw.getBoundingClientRect(); const d = document.createElement('div'); d.className = 'bub' + (bad ? ' bad' : ''); d.textContent = txt; d.style.left = Math.min(br.width - 44, cr.right - br.left + bw.scrollLeft + 2) + 'px'; d.style.top = Math.max(16, cr.top - br.top + bw.scrollTop - 6) + 'px'; bw.appendChild(d); };
  if (r.ok) { b.disabled = false; b.innerHTML = 'Play <b>' + r.score + '</b>'; bubble(r.score); }
  else { b.disabled = true; b.textContent = r.bad && r.bad.length ? 'Not a word' : 'Play'; if (r.bad && r.bad.length) bubble('?', true); }
}
// ---------- coach ----------
function prepCoach() { const k = G.log.length + ':' + rackLetters().join(''); if (coachKey === k && coachMoves) return; coachMoves = null; coachKey = k; const myAlive = alive; setTimeout(() => { if (alive !== myAlive || !G || G.turn !== 0) return; try { coachMoves = WP.genMoves(G.board, rackLetters()); } catch (e) { coachMoves = []; } }, 80); }
function getCoach() { const k = G.log.length + ':' + rackLetters().join(''); if (!coachMoves || coachKey !== k) { coachKey = k; coachMoves = WP.genMoves(G.board, rackLetters()); } return coachMoves; }
function hintSheet() {
  if (G.turn !== 0 || G.over) return;
  const mv = getCoach();
  if (!mv.length) { sheet(lexiSays('No word fits with these letters. <b>Swap</b> some tiles: keep S, blanks and nice letters like E R T.', 'think') + '<button class="btn" data-close>OK</button>'); return; }
  const best = mv[0], stars = mv.filter(m => usesPrem(m.placed, ['TW', 'TL'])).slice(0, 1)[0];
  sheet(lexiSays('The best move here scores <b>' + best.score + '</b>' + (best.placed.length === 7 ? ' (a bingo!)' : '') + '. Can you find it?', 'think') +
    '<div class="menu"><button data-a="nudge">' + ic('target') + '<span><b>Nudge</b> (free)<br><span class="mute sm">Light up the squares the best move uses</span></span></button>' +
    '<button data-a="show">' + ic('bulb') + '<span><b>Show me</b> (' + (G.hints > 0 ? G.hints + ' free left' : S.hintTok ? 'use 1 of your ' + S.hintTok + ' hint tokens' : '40 coins') + ')<br><span class="mute sm">Put the best move on the board</span></span></button></div>', (e, d) => {
      const a = e.target.closest('[data-a]'); if (!a) return; d.remove();
      if (a.dataset.a === 'nudge') { G.nudged = true; glow = best.placed.map(p => p.i); drawBoard(); snd.ok(2); lastMoveTxt('Lexi lit up the squares. The best move scores <b>' + best.score + '</b>.'); setTimeout(() => { glow = null; if (view === 'game') drawBoard(); }, 6000); return; }
      if (G.hints > 0) G.hints--; else if (S.hintTok > 0) S.hintTok--; else if (S.coins >= 40) { S.coins -= 40; } else { toast('Not enough coins. Win games and quests to earn more!', true); return; }
      recall(); save(); $('#hn').textContent = G.hints; snd.ok(3); G.nudged = true;
      const used = new Set();
      best.placed.forEach(p => { const t = G.rack.find(x => !used.has(x.id) && x.at == null && (p.b ? x.ch === '?' : x.ch === p.ch)); if (t) { used.add(t.id); t.at = p.i; if (p.b) t.as = p.ch; } });
      after(); const ex = explainMove(G.board, best.placed); toast('<b>' + best.word + '</b> for ' + best.score + (ex.length ? '<br><span class="sm">' + ex.slice(0, 2).join(' · ') + '</span>' : ''));
    });
}
function playMove() {
  if (G.turn !== 0 || G.over) return;
  const pl = placedTiles(); const r = WP.evaluate(G.board, pl); if (!r.ok) { snd.bad(); toast(r.err, true); return; }
  const mv = getCoach(), best = mv[0], pct = best ? Math.min(100, Math.round(r.score / best.score * 100)) : 100;
  const ex = explainMove(G.board, pl.map(p => ({ i: p.i, ch: p.ch, b: p.b }))); const bex = best ? explainMove(G.board, best.placed) : [];
  if (G.sa) { S.coachSum += pct; S.coachN++; if (r.score >= 25) quest('move25'); if (usesPrem(pl, ['TW', 'TL'])) quest('prem'); return saMove(r, best, pct, pl.map(p => ({ i: p.i, ch: p.ch, b: p.b })), ex, bex); }
  pl.forEach(p => { G.board[p.i] = { ch: p.ch, b: p.b }; });
  G.rack = G.rack.filter(t => t.at == null); while (G.rack.length < 7 && G.bag.length) G.rack.push({ ch: G.bag.pop(), id: 0, at: null, as: null });
  G.rack.forEach((t, k) => t.id = k);
  G.sc[0] += r.score; G.zeros = 0; G.last = pl.map(p => p.i); G.lastBot = null; logMove(0, null, r.score, r.main);
  G.coach.push({ w: r.main, s: r.score, bw: best ? best.word : r.main, bs: best ? best.score : r.score, pct, helped: !!G.nudged }); G.nudged = false; S.coachSum += pct; S.coachN++;
  if (!G.best || r.score > G.best.s) G.best = { w: r.main, s: r.score };
  if (r.score >= 50) badge('move50'); if (r.score >= 25) quest('move25'); if (pct >= 90) quest('coach90');
  if (usesPrem(pl, ['TW', 'TL'])) quest('prem'); if (r.score >= 30 && usesPrem(pl, ['TW'])) badge('tw');
  activity(); save();
  snd.place(); setTimeout(() => snd.score(r.score), 120); buzz(20);
  const s0 = $('#s0'); if (s0) { floatTxt('+' + r.score, s0); countUp(s0, G.sc[0] - r.score, G.sc[0]); }
  if (r.bingo) { S.bingos++; badge('bingo'); bingoFx(r.main); }
  else if (r.score >= 30) { confetti(60, 0.4); }
  sel = null; hintShown = null; glow = null; drawBoard(); drawRack(); const bn = $('#bagn'); if (bn) bn.textContent = G.bag.length;
  showCoach(r, best, pct, ex, bex);
  if (!G.rack.length && !G.bag.length) return finish();
  G.turn = 1; save(); updTurn(); updPlay(); lastMoveTxt();
  setTimeout(botTurn, r.bingo ? 2300 : 1400);
}
function showCoach(r, best, pct, ex, bex) {
  $$('.coach').forEach(x => x.remove()); if (!best) return;
  const top = pct >= 98;
  const head = top ? pick(['Perfect!', 'Best move!', 'Champion play!']) : pct >= 80 ? 'Strong play' : pct >= 55 ? 'Good play' : 'There was more';
  const d = document.createElement('div'); d.className = 'coach' + (top ? ' top' : '');
  d.innerHTML = '<div class="hd">' + lexi(top ? 'happy' : pct >= 55 ? 'idle' : 'think', 46) + '<b>' + head + '</b><span class="pct">' + pct + '%</span><button class="x" data-a="ok" aria-label="Close">' + ic('x') + '</button></div><div class="meter"><i style="width:' + pct + '%"></i></div>' +
    (top ? '<div class="why">' + (ex.length ? ex.join('<br>') : 'You found the top score on the board.') + '</div>' :
      '<div class="why">Top move: <b>' + best.word + '</b> for <b>' + best.score + '</b>' + (bex.length ? '<br><span class="mute">' + bex.slice(0, 3).join('<br>') + '</span>' : '') + '</div><div class="row"><button class="btn ghost mini" data-a="show">Show me</button><button class="btn green mini" data-a="ok">Got it</button></div>');
  document.body.appendChild(d);
  if (top) { snd.coin(); addCoins(3); }
  d.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'ok') d.remove(); else { showBest(best); d.remove(); } };
  setTimeout(() => { if (d.isConnected && top) d.remove(); }, 4500);
}
function showBest(best) {
  hintShown = best.placed.filter(p => !G.board[p.i]); drawBoard();
  lastMoveTxt('Top move was <b>' + best.word + '</b> for <b>' + best.score + '</b> (blue tiles' + (hintShown.length < best.placed.length ? ', some squares are now taken' : '') + ')');
  const my = alive; setTimeout(() => { if (alive !== my || view !== 'game') return; hintShown = null; drawBoard(); lastMoveTxt(); }, 5000);
}
function bingoFx(w) { snd.bingo(); confetti(160, 0.25); buzz([30, 40, 30, 40, 80]); const d = document.createElement('div'); d.className = 'bingo'; const tw = Math.min(50, Math.floor((innerWidth - 24) / w.length) - 4); d.innerHTML = wordH(w) + '<h1>BINGO! +50</h1>'; $$('.tile', d).forEach(t => { t.style.width = t.style.height = tw + 'px'; t.style.fontSize = Math.round(tw * .56) + 'px'; }); document.body.appendChild(d); setTimeout(() => d.remove(), 2000); }
function logMove(p, t, s, w) { G.log.push({ p, t, s, w }); if (G.log.length > 80) G.log.shift(); lastMoveTxt(); }
// bots may bluff in tournament games: change one letter of a single-word move into a phony
function makePhony(moves, rack) {
  for (const m of moves.slice(0, 40)) {
    const r = WP.evaluate(G.board, m.placed); if (!r.ok || r.words.length !== 1 || m.placed.length < 2) continue;
    const spare = rack.slice(); m.placed.forEach(p => { const j = spare.indexOf(p.b ? '?' : p.ch); if (j >= 0) spare.splice(j, 1); });
    for (const L of shuffle(spare.filter(c => c !== '?'))) for (let k = 0; k < m.placed.length; k++) {
      if (m.placed[k].b) continue; const pl = m.placed.map((p, j) => j === k ? { i: p.i, ch: L, b: false } : p);
      const e = WP.evaluate(G.board, pl); if (!e.ok && e.bad && e.bad.length === 1 && e.words.length === 1 && e.bad[0].length >= 4) return { placed: pl, word: e.words[0].w, score: e.score, phony: true };
    }
  }
  return null;
}
function botTurn() {
  if (!G || G.sa || G.over || G.turn !== 1 || botBusy) return; botBusy = true; updPlay();
  const myG = G; const t0 = Date.now();
  setTimeout(() => {
    let moves = []; try { moves = WP.genMoves(myG.board, myG.opp); } catch (e) {}
    const skill = myG.oi ? myG.oi.sk : BOTS[myG.bot][2];
    let m = WP.aiChoose(moves, skill);
    if (myG.tour && m && Math.random() < 0.08) { const ph = makePhony(moves, myG.opp); if (ph) m = ph; }
    const wait = Math.max(0, 900 + Math.random() * 900 - (Date.now() - t0));
    setTimeout(() => {
      botBusy = false; if (S.game !== myG || myG.over) return;
      if (!m) {
        if (myG.bag.length >= 7) { const k = Math.min(7, myG.opp.length); const out = myG.opp.splice(0, k); myG.bag.push(...out); myG.bag = shuffle(myG.bag); myG.opp.push(...myG.bag.splice(0, k)); logMove(1, 'swapped ' + k + ' tiles', 0); }
        else logMove(1, 'passed', 0);
        myG.zeros++; myG.last = []; myG.lastBot = null; snd.clack(4);
      } else {
        const oppBefore = myG.opp.slice();
        m.placed.forEach(p => { myG.board[p.i] = { ch: p.ch, b: p.b }; const j = myG.opp.indexOf(p.b ? '?' : p.ch); if (j >= 0) myG.opp.splice(j, 1); });
        const drawn = []; while (myG.opp.length < 7 && myG.bag.length) { const c = myG.bag.pop(); drawn.push(c); myG.opp.push(c); }
        myG.sc[1] += m.score; myG.zeros = 0; myG.last = m.placed.map(p => p.i);
        myG.lastBot = { placed: m.placed, score: m.score, phony: !!m.phony, before: oppBefore, drawn, word: m.word };
        logMove(1, null, m.score, m.word);
        snd.clack(m.placed.length);
        if (m.placed.length === 7) setTimeout(() => { snd.bingo(); toast(esc(oppName()) + ' played a bingo! +50'); }, 300);
      }
      save();
      if (view === 'game') { drawBoard(); $$('.cell .t.last').forEach(x => x.classList.add('drop')); const s1 = $('#s1'); if (s1 && m) { floatTxt('+' + m.score, s1, '#ffd0e0'); countUp(s1, myG.sc[1] - m.score, myG.sc[1]); } const bn = $('#bagn'); if (bn) bn.textContent = myG.bag.length; }
      if (m && !myG.opp.length && !myG.bag.length) return finish();
      endTurnCheck(1);
    }, wait);
  }, 60);
}
function challenge() {
  const lb = G.lastBot; if (!lb || G.turn !== 0 || G.over) return;
  recall();
  if (lb.phony) {
    lb.placed.forEach(p => { G.board[p.i] = null; }); G.sc[1] -= lb.score; G.bag.push(...lb.drawn); G.bag = shuffle(G.bag); G.opp = lb.before; G.last = []; G.lastBot = null;
    G.log.pop(); logMove(1, 'had <b>' + lb.word + '</b> challenged off', 0); G.zeros++;
    S.chal++; badge('chal'); snd.win(); confetti(90); flash(true); toast(ic('hand') + ' <b>' + lb.word + '</b> is a phony! Their move is taken back.');
    coachKey = ''; coachMoves = null; prepCoach(); save(); drawBoard(); const s1 = $('#s1'); if (s1) s1.textContent = G.sc[1]; lastMoveTxt();
  } else {
    G.sc[1] += 5; G.lastBot = null; snd.bad(); flash(false); toast('<b>' + lb.word + '</b> is a real word. ' + esc(oppName()) + ' gets +5 (tournament rule).', true); save(); const s1 = $('#s1'); if (s1) s1.textContent = G.sc[1]; lastMoveTxt();
  }
}
function endTurnCheck(who) {
  if (G.zeros >= 6) return finish();
  G.turn = who === 1 ? 0 : 1; save(); updTurn();
  if (G.turn === 1) setTimeout(botTurn, 900); else { prepCoach(); if (view === 'game') recall(); }
  updPlay(); lastMoveTxt();
}
function swapSheet() {
  if (G.turn !== 0 || G.over) return;
  if (G.bag.length < 7) { toast('You can only swap when 7 or more tiles are in the bag.'); return; }
  recall(); const chosen = new Set();
  sheet('<h2>Swap tiles</h2><p class="mute">Tap the tiles to throw back. You skip this turn. Keep S, blanks and good letters (E R S T A I N L). Throw back duplicates and Q V W U.</p><div class="rack swapsel">' + G.rack.map((t, k) => '<button data-k="' + k + '">' + tileH(t.ch, '', t.ch === '?') + '</button>').join('') + '</div><button class="btn" data-a="go" disabled>Swap</button>', (e, dd) => {
    const b = e.target.closest('[data-k]'); if (b) { const k = +b.dataset.k; chosen.has(k) ? chosen.delete(k) : chosen.add(k); $('.tile', b).classList.toggle('sel'); snd.tap(); const g = $('[data-a=go]', dd); g.disabled = !chosen.size; g.textContent = chosen.size ? 'Swap ' + chosen.size + ' tile' + (chosen.size > 1 ? 's' : '') : 'Swap'; return; }
    if (e.target.closest('[data-a=go]') && chosen.size) {
      const out = [...chosen].map(k => G.rack[k].ch); G.rack = G.rack.filter((t, k) => !chosen.has(k));
      const fresh = G.bag.splice(G.bag.length - out.length, out.length); G.bag.push(...out); G.bag = shuffle(G.bag);
      fresh.forEach(c => G.rack.push({ ch: c, id: 0, at: null, as: null })); G.rack.forEach((t, k) => t.id = k);
      dd.remove(); G.zeros++; G.last = []; G.lastBot = null; G.coach.push({ w: 'swap', s: 0, bw: '', bs: 0, pct: -1 }); logMove(0, 'swapped ' + out.length + ' tiles', 0); snd.clack(out.length); drawRack(); drawBoard(); activity(); endTurnCheck(0);
    }
  });
}
function unseenSheet() {
  const c = {}; WP.DIST.forEach((n, l) => c[String.fromCharCode(65 + l)] = n); c['?'] = 2;
  G.board.forEach(t => { if (t) c[t.b ? '?' : t.ch]--; }); G.rack.forEach(t => c[t.ch]--);
  const keys = Object.keys(c); const total = keys.reduce((a, k) => a + Math.max(0, c[k]), 0);
  const vow = 'AEIOU'.split('').reduce((a, k) => a + Math.max(0, c[k]), 0);
  sheet('<h2>Tile tracker</h2><p class="mute">' + total + ' tiles unseen (bag + ' + esc(oppName()) + '\'s rack). Vowels ' + vow + ' · consonants ' + (total - vow - Math.max(0, c['?'])) + '. Champions track tiles to know what\'s left.</p><div class="tracker">' + keys.map(k => '<span class="trk' + (c[k] <= 0 ? ' gone' : '') + '"><b>' + (k === '?' ? '?' : k) + '</b>' + Math.max(0, c[k]) + '</span>').join('') + '</div><button class="btn" data-close>Close</button>');
}
// clock (tournament games)
function startClock() { clearInterval(clockT); if (!G || !G.clock) return; let lastT = Date.now(); clockT = setInterval(() => { if (view !== 'game' || !G || !G.clock || G.over) { clearInterval(clockT); return; } const now = Date.now(); if (G.turn === 0 && !$('.sheet')) { G.clock.left -= now - lastT; const e = $('#clk'); if (e) { e.textContent = fmtClock(G.clock.left); e.classList.toggle('low', G.clock.left < 120000); } if (G.clock.left < -600000) { toast('Out of time: the game is forfeited.', true); G.sc[0] = Math.min(G.sc[0], G.sc[1] - 1); finish(true); } } lastT = now; }, 500); }
function leaveGame() { clearInterval(clockT); save(); }
// ---------- finish ----------
function finish(resigned) {
  if (G.over) return; G.over = true; clearInterval(clockT);
  const myLeft = G.rack.reduce((a, t) => a + WP.tileVal(t.ch), 0), opLeft = G.opp.reduce((a, c) => a + WP.tileVal(c), 0);
  if (!resigned) { if (!G.rack.length) { G.sc[0] += opLeft; G.sc[1] -= opLeft; } else if (!G.opp.length) { G.sc[1] += myLeft; G.sc[0] -= myLeft; } else { G.sc[0] -= myLeft; G.sc[1] -= opLeft; } }
  let pen = 0; if (G.clock && G.clock.left < 0 && !resigned) { pen = Math.ceil(-G.clock.left / 60000) * 10; G.sc[0] -= pen; }
  const win = G.sc[0] > G.sc[1], tie = G.sc[0] === G.sc[1], margin = G.sc[0] - G.sc[1];
  const st = win ? (margin >= 100 ? 3 : margin >= 50 ? 2 : 1) : 0;
  const mv = G.coach.filter(c => c.pct >= 0); const acc = mv.length ? Math.round(mv.reduce((a, b) => a + b.pct, 0) / mv.length) : 0;
  const oppR = oppInfo().r;
  const dR = rate(oppR, win ? 1 : tie ? 0.5 : 0);
  S.games++; if (win) { S.wins++; quest('win'); badge('first'); if (!G.tour) { S.beat[G.bot] = 1; if (G.bot === 7) badge('prof'); if (G.bot === 8) badge('quill'); } }
  if (!G.tour && (S.stars[G.bot] || 0) < st) S.stars[G.bot] = st;
  if (G.sc[0] > S.bestScore) S.bestScore = G.sc[0]; if (G.sc[0] >= 300) badge('big');
  if (G.best && (!S.bestMove || G.best.s > S.bestMove.s)) S.bestMove = G.best;
  const xp = Math.max(5, Math.round(G.sc[0] / 8)) + (win ? 40 + st * 10 : 10), coins = win ? 25 + st * 10 : 8;
  if (G.tour) tourResult(G.sc[0], G.sc[1]);
  activity(); save();
  setTimeout(() => {
    win ? (snd.win(), confetti(260)) : snd.lose();
    const unlocked = !G.tour && win && G.bot + 1 < BOTS.length && S.beat[G.bot] && !S.stars[G.bot + 1];
    const d = document.createElement('div'); d.className = 'over';
    const rows = G.coach.filter(c => c.pct >= 0).map(c => '<div class="an"><span class="w">' + esc(c.w) + ' <b>' + c.s + '</b></span><span class="mute">' + (c.pct >= 98 ? 'best!' : 'best: ' + esc(c.bw) + ' ' + c.bs) + '</span><span class="p ' + (c.pct >= 90 ? 'g' : c.pct >= 60 ? 'm' : 'b') + '">' + c.pct + '%</span></div>').join('');
    d.innerHTML = '<div><div class="rays">' + (win ? lexi('happy', 120, 'hop') : lexi('sad', 110)) + '</div><h1 class="huge">' + (win ? 'You won!' : tie ? 'A tie!' : resigned ? 'Game over' : 'So close!') + '</h1>' +
      '<div class="final"><span>' + G.sc[0] + '</span><i>–</i><span>' + G.sc[1] + '</span></div>' + (st ? '<div class="stars big">' + '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i></div>' : '') +
      (pen ? '<p class="bad-t">Time penalty: −' + pen + '</p>' : '') +
      '<div class="stat"><div><b>' + acc + '%</b><span>accuracy</span></div><div><b>' + (dR >= 0 ? '+' : '') + dR + '</b><span>rating → ' + S.rating + '</span></div><div><b>' + (G.best ? G.best.s : 0) + '</b><span>best move</span></div></div>' +
      '<div class="rew"><span>' + ic('bolt') + '+' + xp + ' XP</span><span>' + ic('coin') + '+' + coins + '</span></div>' +
      (unlocked ? '<p class="unl">New opponent unlocked: ' + BOTS[G.bot + 1][0] + '!</p>' : '') +
      (rows ? '<details class="anal"><summary>Move-by-move review</summary>' + rows + '</details>' : '') +
      (G.tour ? '<button class="btn gold" data-a="tour">Back to the tournament</button>' : '<button class="btn gold" data-a="again">' + (win && G.bot + 1 < BOTS.length ? 'Play ' + BOTS[G.bot + 1][0] : 'Rematch') + '</button>') + '<button class="btn ghost" data-a="home">Done</button></div>';
    document.body.appendChild(d);
    setTimeout(() => { addXP(xp, $('.final', d)); addCoins(coins); }, 500);
    const myG = G;
    d.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; d.remove(); if (S.game === myG) S.game = null; save(); if (a.dataset.a === 'tour') go('tour'); else if (a.dataset.a === 'home') go('play'); else newGame(win && myG.bot + 1 < BOTS.length ? myG.bot + 1 : myG.bot); };
  }, 900);
  updPlay(); lastMoveTxt();
}
