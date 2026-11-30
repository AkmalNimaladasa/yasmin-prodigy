// Yasmin Prodigy: scoring coach. Letter Lab (best words for every letter), rack questions,
// Score Attack (max points from ANY rack on a real board), daily spin, any-rack lessons.
'use strict';
const LTIP = {
  Q: 'Q is 10 points but tricky. You do NOT need a U: <b>QI, QAT, QAID, QOPH</b>. QI on a 3L that also makes QI the other way = 60+ points.',
  Z: 'Z is 10 points. Short Z words win games: <b>ZA, ZAX, FEZ, BIZ, ADZ, WIZ, ZAP</b>. Put Z on a 3L so it makes two words at once.',
  X: 'X goes with every vowel: <b>AX, EX, OX, XI, XU</b>. That makes X the best tile for double-dips: 8 × 3 × 2 = 48+ from two tiles.',
  J: 'J has one two-letter word: <b>JO</b>. Learn <b>JAB, JAM, JAW, JOB, JOT, JOY</b> and the J-enders <b>RAJ, TAJ, HAJ</b>.',
  K: 'K is 5: <b>KA, KI, OK</b>, then <b>YAK, KEY, WOK, KEX</b>. Look for K on a 2L or 3L.',
  V: 'V has <b>no</b> two-letter word. Play it quickly in <b>VEX, VOW, VOX, VAV</b>, and never keep two Vs. Swapping a V is fine.',
  C: 'C has no two-letter word (in this list). Use it in short words: <b>COZY, CZAR, CHEW, ZINC, COAX</b>.',
  W: 'W is 4: <b>AW, OW, WE, WO</b> are perfect for parallel plays. Then <b>WAX, WOK, JAW, WIZ</b>.',
  Y: 'Y is 4 and acts like a vowel: <b>AY, BY, MY, OY, YA, YE, YO</b>. With no vowels at all try <b>GYM, SKY, WHY, SHY</b>.',
  H: 'H is 4 and makes a two with every vowel: <b>AH, EH, HA, HE, HI, HO, OH, UH</b>. Champions use H for parallel plays all the time.',
  F: 'F is 4: <b>FA, FE, EF, IF, OF</b>. F on a 3L in two directions scores big.',
  U: 'Too many Us? Dump them: <b>UH, UM, UN, UP, US, UT, MU, NU, XU</b>.',
  B: 'B is 3: <b>BA, BE, BI, BO, BY, AB</b>. Great with X and Z: <b>BOX, BIZ, BOXY</b>.',
  M: 'M is 3: <b>MA, ME, MI, MO, MU, MY, AM, EM, HM, MM, OM, UM</b>. Lots of twos makes M a parallel-play star.',
  P: 'P is 3: <b>PA, PE, PI, PO, OP, UP</b>, then <b>ZAP, PYX, PIX</b>.',
  D: 'D is 2: <b>AD, DA, DE, DO, ED, ID, OD</b>. <b>ZED, ADZ</b> pair it with the Z.',
  G: 'G is 2: <b>AG, GI, GO</b>. Then <b>JAG, JOG, ZAG, ZIG, GYM</b>.'
};
const letterTip = L => LTIP[L] || ('<b>' + L + '</b> is a 1-point helper. Its job: connect words, hook onto the board and build 7-letter bingos. Keep it if you also hold friendly letters like E R S T A I N. Its two-letter words are listed next.');
const DRAW = (() => { const a = []; WP.DIST.forEach((n, l) => { for (let i = 0; i < n; i++) a.push(String.fromCharCode(65 + l)); }); return a; })();
const faceScore = w => [...w].reduce((a, c) => a + WP.tileVal(c), 0);
// "Which word scores the most from this rack?" — the everyday champion skill
function rackQ(must, ugly) {
  for (let t = 0; t < 40; t++) {
    let rack;
    if (ugly) { const cons = DRAW.filter(c => !'AEIOU'.includes(c)), vow = DRAW.filter(c => 'AEIOU'.includes(c)); const nv = pick([0, 1, 1, 5]); rack = shuffle(vow).slice(0, nv).concat(shuffle(cons).slice(0, 7 - nv)); }
    else rack = shuffle(DRAW).slice(0, 7);
    if (must && !rack.includes(must)) rack[0] = must;
    const ws = WP.anagrams(rack.join(''), 2).filter(w => !must || w.includes(must)).map(w => ({ w, s: faceScore(w) + (w.length === 7 ? 50 : 0) })).sort((a, b) => b.s - a.s);
    if (ws.length < 4 || ws[0].s === ws[1].s) continue;
    const others = shuffle(ws.slice(1).filter((x, i, a) => a.findIndex(y => y.s === x.s) === i)).slice(0, 3);
    if (others.length < 3) continue;
    const ans = ws[0].w;
    return { t: 'rack', rack: shuffle(rack), q: 'Which word scores the most?', ans, opts: shuffle([ans, ...others.map(o => o.w)]), sc: Object.fromEntries([ws[0], ...others].map(x => [x.w, x.s])), why: '<b>' + ans + '</b> = ' + ws[0].s + ' points. ' + others.map(o => o.w + ' ' + o.s).join(', ') + '. Heavy letters (J Q X Z K) first, then length.' };
  }
  return null;
}
// ---------- Letter Lab ----------
function letterStars(L) { return S.lm[L] || 0; }
VIEWS.letters = function () {
  const done = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(L => letterStars(L) >= 2).length;
  let h = topbar() + '<h1>Letter Lab</h1><p class="mute">The best words for <b>every</b> letter, so you always know how to score with whatever you draw.</p>' +
    '<div class="card"><div class="coll"><b>' + done + '/26</b><div class="bar"><i style="width:' + (done / 26 * 100) + '%"></i></div>' + ic('crown', 'color:var(--gold)') + '</div><p class="mute sm" style="margin:8px 0 0">Get 2+ stars on every letter for the <b>A to Z</b> badge. Start with the money letters: <b>Q Z X J</b>, then the awkward ones: <b>V C W K</b>.</p></div>' +
    '<div class="lgrid">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(L => { const st = letterStars(L); return '<button class="lt s' + st + '" data-ltr="' + L + '">' + L + '<sub>' + WP.tileVal(L) + '</sub>' + (st ? '<span class="st">' + '★'.repeat(st) + '</span>' : '') + (st === 3 ? '<i class="cr">' + ic('crown') + '</i>' : '') + '</button>'; }).join('') + '</div>' +
    '<button class="card feat" data-go="drill" data-arg="sa" style="margin-top:18px"><span class="ti">' + ic('target') + '</span><span><b>Score Attack</b><br><span class="mute sm">Random letters, real board: find the biggest score</span></span></button>';
  $('#app').innerHTML = h;
  $$('[data-ltr]').forEach(b => b.onclick = () => { snd.tap(); go('lesson', 'L_' + b.dataset.ltr); });
};
function buildLetter(L) {
  const d = DRILLS.letters[L], study = [], qs = [];
  study.push({ t: 'tip', h: 'Letter ' + L + ' · ' + WP.tileVal(L) + ' point' + (WP.tileVal(L) > 1 ? 's' : ''), b: letterTip(L), w: L });
  if (d.twos.length) study.push({ t: 'tip', h: 'Two-letter words with ' + L, b: 'Learn these: they let you score in two directions.<br><b class="ltrs">' + d.twos.join(' ') + '</b>', w: d.twos[0] });
  else study.push({ t: 'tip', h: 'No two-letter words!', b: L + ' has no two-letter word, so you can\'t tuck it next to another word. Use it in the short words below, or swap it.', w: L });
  d.cur.slice(0, 12).forEach(w => study.push({ t: 'word', w, m: faceScore(w) + ' points' + (DRILLS.mean[w] ? ' · ' + DRILLS.mean[w] : '') }));
  const top = [...new Set(d.p3.slice(0, 6).concat(d.p4.slice(0, 6)))].filter(w => !d.cur.includes(w)).slice(0, 6);
  if (top.length) { study.push({ t: 'tip', h: 'Top scorers with ' + L, b: 'These pro words squeeze the most points out of ' + L + '. You don\'t need to know what they mean, just that they\'re allowed.', w: top[0] }); top.forEach(w => study.push({ t: 'word', w, m: faceScore(w) + ' points' })); }
  const mc = (q, ans, wrong, why) => ({ t: 'mc', q, ans, opts: shuffle([ans, ...wrong]), why });
  const pool = shuffle([...new Set(d.cur.concat(top))].filter(w => w.length >= 3));
  pool.slice(0, 4).forEach(w => { const ph = phonyOf(w, 3); if (ph.length === 3) qs.push(mc('Which one is a real word?', w, ph, w + ' is good for ' + faceScore(w) + ' points.')); });
  pool.slice(4, 7).forEach(w => qs.push({ t: 'build', w, why: w + ' = ' + faceScore(w) + ' points.' }));
  for (let k = 0; k < 3; k++) { const q = rackQ(L, k === 2); if (q) qs.push(q); }
  if (d.twos.length) { shuffle(d.twos).slice(0, 2).forEach(w => qs.push({ t: 'yn', w, real: true, why: w + ' is a real two' + (DRILLS.mean[w] ? ': ' + DRILLS.mean[w] : '') + '.' })); const ph = shuffle(DRILLS.phony2.filter(p => p.includes(L))).slice(0, 2); ph.forEach(p => qs.push({ t: 'yn', w: p, real: false, why: p + ' is not a word.' })); }
  return { study, qs: shuffle(qs).slice(0, 12) };
}
function letterLesson(L) {
  if (!DRILLS.letters[L]) return go('letters');
  runQuiz('Letter ' + L, buildLetter(L), r => {
    const acc = r.total ? Math.round(r.first / r.total * 100) : 100; const st = acc >= 90 ? 3 : acc >= 70 ? 2 : 1; const was = letterStars(L);
    if (st > was) S.lm[L] = st; if (st >= 2) quest('letter'); activity();
    if ('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').every(x => (S.lm[x] || 0) >= 2)) badge('az');
    const xp = was ? 10 : 25, coins = 5 + st * 5; save(); snd.win(); confetti(st === 3 ? 220 : 120);
    $('#app').innerHTML = '<div class="finish-s"><div class="rays"><span class="tile" style="width:110px;height:110px;font-size:64px">' + L + '<sub style="font-size:20px">' + WP.tileVal(L) + '</sub></span></div><p class="kick">LETTER ' + L + '</p><h1 class="huge">' + ['', 'Good start!', 'Letter learned!', 'Letter mastered!'][st] + '</h1><div class="stars big">' + '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i></div>' +
      '<div class="stat"><div><b id="xpb">+' + xp + '</b><span>XP</span></div><div><b>' + acc + '%</b><span>first try</span></div><div><b>' + r.best + '</b><span>best combo</span></div></div><div class="rew"><span>' + ic('coin') + '+' + coins + '</span></div>' +
      (st < 3 ? '<button class="btn" data-go="lesson" data-arg="L_' + L + '">Go for 3 stars</button>' : '') + '<button class="btn gold" data-go="drill" data-arg="sa">Use it: Score Attack</button><button class="btn ghost" data-go="letters">All letters</button></div>';
    addXP(xp, $('#xpb')); addCoins(coins);
  }, { back: 'letters' });
}
// ---------- Score Attack ----------
function saSetup(rand) {
  for (let tries = 0; tries < 12; tries++) {
    const board = new Array(225).fill(null), bag = WP.newBag(rand); const racks = [bag.splice(0, 7), bag.splice(0, 7)]; const turns = 3 + Math.floor(rand() * 8);
    for (let t = 0; t < turns; t++) { const r = racks[t % 2]; const m = WP.aiChoose(WP.genMoves(board, r), 0.55, rand); if (!m) break; m.placed.forEach(p => { board[p.i] = { ch: p.ch, b: p.b }; r.splice(r.indexOf(p.b ? '?' : p.ch), 1); }); while (r.length < 7 && bag.length) r.push(bag.pop()); }
    const pool = bag.filter(c => c !== '?'); let rack;
    const kind = rand();
    if (kind < 0.18) { const v = pool.filter(c => 'AEIOU'.includes(c)), c = pool.filter(x => !'AEIOU'.includes(x)); rack = v.slice(0, 1).concat(c.slice(0, 6)); }
    else if (kind < 0.3) { const v = pool.filter(c => 'AEIOU'.includes(c)), c = pool.filter(x => !'AEIOU'.includes(x)); rack = v.slice(0, 5).concat(c.slice(0, 2)); }
    else rack = pool.slice(0, 7);
    if (rack.length < 7) continue;
    const mv = WP.genMoves(board, rack); if (mv.length < 3) continue;
    return { board, rack, ugly: kind < 0.3 };
  }
  return null;
}
function startScoreAttack(daily, lessonId) {
  $('#app').innerHTML = '<div class="splash">' + lexi('think', 100) + '<p class="mute">Dealing 5 boards…</p></div>'; const my = alive;
  setTimeout(() => {
    if (alive !== my) return;
    const rand = daily ? seeded('yp-sa-' + today()) : Math.random; const rounds = [];
    for (let k = 0; k < 5; k++) { const s = saSetup(rand); if (s) rounds.push(s); }
    if (!rounds.length) { toast('Could not deal a board. Try again.', true); return go('arcade'); }
    G = { sa: { round: 0, rounds, daily: !!daily, lessonId: lessonId || null, res: [] }, bot: 0, oi: { n: 'Best possible', c: '#2fd39a', sk: 0, r: 0 }, board: null, bag: [], rack: [], opp: [], sc: [0, 0], turn: 0, log: [], last: [], zeros: 0, hints: 2, over: false, coach: [], best: null, started: Date.now(), tour: false, clock: null, lastBot: null, nudged: false };
    saLoad(); S.game = G; save(); go('game');
  }, 50);
}
function saLoad() { const R = G.sa.rounds[G.sa.round]; G.board = R.board.map(x => x ? Object.assign({}, x) : null); G.rack = R.rack.map((ch, k) => ({ ch, id: k, at: null, as: null })); G.turn = 0; G.last = []; G.log = []; coachKey = ''; coachMoves = null; }
function saInfo() { const R = G.sa.rounds[G.sa.round]; lastMoveTxt('<b>Round ' + (G.sa.round + 1) + ' of ' + G.sa.rounds.length + '</b>' + (R.ugly ? ' · tricky letters!' : '') + ' · find the <b>highest</b> score'); }
function saMove(r, best, pct, pl, ex, bex) {
  const s = r ? r.score : 0, bs = best ? best.score : 0;
  if (pl) pl.forEach(p => { G.board[p.i] = { ch: p.ch, b: p.b }; });
  G.rack = []; G.turn = 1; G.last = pl ? pl.map(p => p.i) : []; G.sc[0] += s; G.sc[1] += bs;
  G.sa.res.push({ w: r ? r.main : 'skipped', s, bw: best ? best.word : '', bs, pct: r ? pct : 0 }); save();
  if (r) { snd.place(); setTimeout(() => snd.score(s), 120); if (r.bingo) bingoFx(r.main); }
  const top = r && pct >= 98; if (top) { snd.coin(); confetti(90); addCoins(5); quest('coach90'); } else if (!r) snd.bad();
  drawBoard(); drawRack(); const s0 = $('#s0'); if (s0) s0.textContent = G.sc[0]; const s1 = $('#s1'); if (s1) s1.textContent = G.sc[1];
  const last = G.sa.round + 1 >= G.sa.rounds.length;
  const d = document.createElement('div'); d.className = 'coach' + (top ? ' top' : '');
  d.innerHTML = '<div class="hd">' + lexi(top ? 'happy' : pct >= 60 ? 'idle' : 'think', 46) + '<b>' + (top ? 'Maximum points!' : r ? (pct >= 80 ? 'So close!' : 'There was more') : 'Skipped') + '</b><span class="pct">' + (r ? pct : 0) + '%</span></div><div class="meter"><i style="width:' + (r ? pct : 0) + '%"></i></div>' +
    '<div class="why">' + (top ? (ex.length ? ex.join('<br>') : 'You found the top score.') : 'Best: <b>' + best.word + '</b> for <b>' + bs + '</b>' + (bex && bex.length ? '<br><span class="mute">' + bex.slice(0, 3).join('<br>') + '</span>' : '')) + '</div>' +
    '<div class="row">' + (top ? '' : '<button class="btn ghost mini" data-a="show">Show me</button>') + '<button class="btn green mini" data-a="next">' + (last ? 'See results' : 'Next round') + '</button></div>';
  document.body.appendChild(d);
  d.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'show') { hintShown = best.placed.filter(p => !G.board[p.i]); drawBoard(); a.remove(); return; } d.remove(); hintShown = null; if (last) return saFinish(); G.sa.round++; saLoad(); save(); drawBoard(); drawRack(); updPlay(); saInfo(); prepCoach(); };
}
function saFinish() {
  const pct = G.sc[1] ? Math.round(G.sc[0] / G.sc[1] * 100) : 0; const sa = G.sa;
  const nb = pct > (S.hi.ar_sa || 0); if (nb) S.hi.ar_sa = pct;
  if (sa.daily) { S.saDay = today(); S.saDaily = pct; }
  if (sa.lessonId && !S.done[sa.lessonId]) S.done[sa.lessonId] = 1;
  if (pct >= 90) badge('sa90'); quest('sa'); quest('arcade'); activity();
  const xp = 20 + Math.round(pct / 3), coins = 10 + Math.round(pct / 5) + (sa.daily ? 15 : 0);
  S.game = null; G.over = true; save(); snd.win(); confetti(pct >= 80 ? 250 : 100);
  const rows = sa.res.map((c, k) => '<div class="an"><span class="w">R' + (k + 1) + ' ' + esc(c.w) + ' <b>' + c.s + '</b></span><span class="mute">' + (c.pct >= 98 ? 'max!' : 'max: ' + esc(c.bw) + ' ' + c.bs) + '</span><span class="p ' + (c.pct >= 90 ? 'g' : c.pct >= 60 ? 'm' : 'b') + '">' + c.pct + '%</span></div>').join('');
  const d = document.createElement('div'); d.className = 'over';
  d.innerHTML = '<div><div class="rays">' + lexi(pct >= 80 ? 'wow' : 'happy', 110, 'hop') + '</div><p class="kick">' + (sa.daily ? 'DAILY ' : '') + 'SCORE ATTACK</p><h1 class="huge">' + (pct >= 95 ? 'Prodigy level!' : pct >= 80 ? 'Superb!' : pct >= 60 ? 'Getting there!' : 'Keep training!') + '</h1>' +
    '<div class="sasum">' + G.sc[0] + '<span>of ' + G.sc[1] + ' possible</span></div><p class="mute">' + pct + '% of the maximum' + (nb ? ' · <b class="gold-t">new best!</b>' : ' · best ' + S.hi.ar_sa + '%') + '</p>' +
    '<div class="rew"><span>' + ic('bolt') + '+' + xp + ' XP</span><span>' + ic('coin') + '+' + coins + '</span></div><details class="anal" open><summary>Round by round</summary>' + rows + '</details>' +
    '<button class="btn gold" data-a="again">Play again</button><button class="btn ghost" data-a="home">Done</button></div>';
  document.body.appendChild(d); setTimeout(() => { addXP(xp); addCoins(coins); }, 400);
  d.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; d.remove(); if (a.dataset.a === 'again') startScoreAttack(false); else go(sa.lessonId ? 'map' : 'arcade'); };
}
// ---------- any-rack lessons (Journey world) ----------
TIPS.anyrack = [
  ['Every rack can score', 'Bad letters are normal. Champions still score 20+ almost every turn by following one routine: <b>1)</b> heavy tile (J Q X Z K) on a 3L/2L, ideally making two words. <b>2)</b> A short word on a 2W/3W. <b>3)</b> A parallel play made of two-letter words.', 'ANY'],
  ['No vowels? Use Y and these', 'Words with no A E I O U: <b>BY, MY, HM, SH, GYM, SKY, WHY, SHY, TRY, CWM, NTH, PHT, BRR, TSK, HMM, SHH, PSST, CRWTH</b>. And remember: the board has vowels you can play through!', 'GYM'],
  ['Too many vowels? Dump them', 'Play 2–4 vowels at once: <b>AA, AE, AI, OE, EAU, AIA, OHIA, AUDIO, AIOLI</b>. Keep one or two good vowels for next turn.', 'EAU']
];
TIPQ.anyrack = [['Rack: B C D G M N T (no vowels). Best idea?', 'Play through a vowel on the board', ['Pass', 'Resign', 'Wait'], 'The board is full of vowels you can borrow.'], ['First thing to check with any rack?', 'Heavy tile on a 3L/2L', ['The longest word', 'Swapping', 'The bag'], 'Heavy tile on a premium square gives the biggest points.'], ['Which has NO vowels but is a word?', 'GYM', ['GMP', 'BRD', 'TSKS'], 'GYM uses Y as its vowel.']];
const _buildLesson = buildLesson;
buildLesson = function (l) {
  if (l.kind === 'novow') {
    const ws = shuffle(DRILLS.novow.filter(w => w.length <= 5)).slice(0, 12), study = [{ t: 'tip', h: 'Words without vowels', b: 'These are all allowed. Use them when your rack is all consonants.', w: 'CWM' }];
    ws.forEach(w => study.push({ t: 'word', w, m: faceScore(w) + ' points' })); const qs = [];
    ws.slice(0, 6).forEach(w => qs.push({ t: 'yn', w, real: true, why: w + ' is a word with no A E I O U.' }));
    let n = 0, g = 0; while (n < 4 && g++ < 200) { const p = shuffle('BCDFGHKLMNPRSTVWXZ'.split('')).slice(0, 3).join(''); if (!WP.isWord(p)) { qs.push({ t: 'yn', w: p, real: false, why: p + ' is not a word.' }); n++; } }
    ws.slice(6, 9).filter(w => w.length >= 3).forEach(w => qs.push({ t: 'build', w, why: w + ' needs no vowels.' }));
    return { study, qs: shuffle(qs).slice(0, 12) };
  }
  if (l.kind === 'rackq') {
    const study = [{ t: 'tip', h: 'Find the biggest word', b: 'Look at your letters and ask: which word uses my <b>most valuable</b> tiles? A short word with Z beats a long word of 1-pointers. 7 tiles = +50!', w: 'MAX' }];
    const qs = []; for (let k = 0; k < 10; k++) { const q = rackQ(null, k % 3 === 2); if (q) qs.push(q); } return { study, qs };
  }
  return _buildLesson(l);
};
const _anyWorld = { id: 'any', title: 'Any Rack, Big Score', col: '#2fd39a', lessons: [{ id: 'any1', title: 'Every rack can score', kind: 'tips', tips: 'anyrack' }, { id: 'rackq1', title: 'Find the biggest word', kind: 'rackq' }, { id: 'novow', title: 'No vowels? No problem', kind: 'novow' }, { id: 'rackq2', title: 'Biggest word II', kind: 'rackq' }, { id: 'sa1', title: 'Score Attack challenge', kind: 'sa' }] };
UNITS.splice(UNITS.findIndex(u => u.id === 'prem') + 1, 0, _anyWorld);
LESSONS.length = 0; UNITS.forEach(u => u.lessons.forEach(l => { l.unit = u.title; l.unitId = u.id; LESSONS.push(l); }));
// ---------- daily spin ----------
const SPIN = [['20 coins', '#ffcb45', () => addCoins(20)], ['Hint token', '#4cc3ff', () => { S.hintTok++; }], ['50 coins', '#ff9a4d', () => addCoins(50)], ['Streak freeze', '#b18cff', () => { S.freeze = Math.min(3, S.freeze + 1); }], ['10 coins', '#2fd39a', () => addCoins(10)], ['2× XP 15 min', '#ff5fa2', () => { S.xp2Until = Date.now() + 15 * 60000; xpBoost(); }], ['100 coins', '#ffe58f', () => addCoins(100)], ['30 coins', '#7fd1a8', () => addCoins(30)]];
function spinSheet() {
  if (S.spinDay === today()) return;
  const seg = 360 / SPIN.length; const grad = SPIN.map((s, k) => s[1] + ' ' + k * seg + 'deg ' + (k + 1) * seg + 'deg').join(',');
  const d = sheet('<h2>Daily spin</h2><p class="mute">One free spin every day.</p><div class="wheelbox"><div class="pointer"></div><div class="wheel" id="wh" style="background:conic-gradient(' + grad + ')">' + SPIN.map((s, k) => '<span style="transform:rotate(' + (k * seg + seg / 2 - 90) + 'deg)">' + s[0] + '</span>').join('') + '</div><div class="hubx">' + ic('star') + '</div></div><button class="btn gold" id="spin">Spin!</button>', null, 'reward');
  $('#spin', d).onclick = () => {
    if (S.spinDay === today()) return; S.spinDay = today(); save(); $('#spin', d).disabled = true;
    const w = [14, 14, 10, 10, 18, 10, 4, 20]; let r = Math.random() * 100, k = 0; while (r > w[k]) { r -= w[k]; k++; }
    const rot = 360 * 6 + (360 - (k * seg + seg / 2)); $('#wh', d).style.transform = 'rotate(' + rot + 'deg)';
    let ticks = 0; const iv = setInterval(() => { snd.tick(); if (++ticks > 22) clearInterval(iv); }, 140);
    setTimeout(() => { SPIN[k][2](); save(); updTop(); snd.bingo(); confetti(150); $('#spin', d).outerHTML = '<div class="rew" style="margin-top:12px"><span>' + ic('gift') + 'You won: ' + SPIN[k][0] + '</span></div><button class="btn" data-close>Yay!</button>'; if (view === 'map') { const c = $('#spincard'); if (c) c.remove(); } }, 3500);
  };
}
