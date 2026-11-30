// Yasmin Prodigy: Play hub, Tournaments, Arcade games, League, Me, Shop, onboarding, boot.
'use strict';
// ---------- PLAY ----------
VIEWS.play = function () {
  const g = S.game && !S.game.over && !S.game.sa ? S.game : null; const next = BOTS.findIndex((b, i) => !S.beat[i]); const nb = next < 0 ? BOTS.length - 1 : next;
  let h = topbar() + '<h1>Play</h1>';
  if (g) h += '<button class="card resume" data-go="game">' + ic('play') + '<span><b>Continue your ' + (g.tour ? 'tournament ' : '') + 'game</b><br><span class="mute sm">You ' + g.sc[0] + ' – ' + g.sc[1] + '</span></span></button>';
  h += '<div class="card vs"><div class="vsrow">' + meAv('lg') + '<span class="vsx">VS</span>' + avatarH(BOTS[nb][0], BOTS[nb][3], 'lg') + '</div><b class="disp">' + BOTS[nb][0] + '</b><span class="mute">' + BOTS[nb][1] + ' · rating ' + BOTS[nb][4] + '</span><button class="btn" data-play="' + nb + '">' + ic('play') + 'Play ' + BOTS[nb][0].split(' ')[0] + '</button></div>';
  const tUnlocked = S.beat[2];
  h += '<button class="card tourc' + (tUnlocked ? '' : ' lock') + '" ' + (tUnlocked ? 'data-go="tour"' : '') + '><span class="ti">' + ic('trophy') + '</span><span><b>Tournaments</b><br><span class="mute sm">' + (tUnlocked ? 'Real rules: 25-min clock, challenges, 5 rounds, trophies' : 'Beat Auntie May to unlock') + '</span></span></button>';
  h += '<h2>Opponents</h2><div class="ladder">' + BOTS.map((b, i) => { const un = botUnlocked(i), st = S.stars[i] || 0; return '<button class="rung' + (un ? '' : ' lock') + (i === nb ? ' next' : '') + '" ' + (un ? 'data-play="' + i + '"' : '') + '>' + (un ? avatarH(b[0], b[3], 'sm') : '<div class="avatar sm lockav">' + ic('lock') + '</div>') + '<div class="info"><b>' + b[0] + '</b><span class="mute sm">' + (un ? b[1] + ' · ' + b[4] : 'Beat ' + BOTS[i - 1][0] + ' to unlock') + '</span></div><span class="stars">' + '★'.repeat(st) + '<i>' + '★'.repeat(3 - st) + '</i></span></button>'; }).join('') + '</div><p class="mute sm center">Win by 50+ for two stars, 100+ for three.</p>';
  $('#app').innerHTML = h;
  $$('[data-play]').forEach(b => b.onclick = () => { snd.tap(); if (S.game && !S.game.over && !confirm('Start a new game? Your current game will be lost.')) return; newGame(+b.dataset.play); });
};
// ---------- TOURNAMENTS ----------
const TOURS = [
  { id: 'club', n: 'Club Night', sub: 'Local club, 5 rounds', r: [700, 1000], col: '#38c793', need: 0, prize: 150 },
  { id: 'city', n: 'City Open', sub: 'Colombo City Open', r: [950, 1300], col: '#4cc3ff', need: 'club', prize: 250 },
  { id: 'nat', n: 'National Championship', sub: 'Sri Lanka Nationals', r: [1200, 1600], col: '#b18cff', need: 'city', prize: 400 },
  { id: 'asia', n: 'Asia Cup', sub: 'The best in Asia', r: [1450, 1850], col: '#ff9a4d', need: 'nat', prize: 600 },
  { id: 'world', n: 'World Championship', sub: 'For the world No. 1 title', r: [1700, 2050], col: '#ffcb45', need: 'asia', prize: 1000 }
];
const TNAMES = ['Nigel', 'Adam', 'Wellington', 'Komol', 'Panupol', 'Jesse', 'Harshan', 'Chris', 'Dave', 'Nathan', 'Lewis', 'Austin', 'Mack', 'Evans', 'Alastair', 'Brett', 'Jackson', 'Joel', 'Craig', 'Ganesh', 'Will', 'Conrad', 'Lisa', 'Helen', 'Dee', 'Amalan', 'Rhea', 'Sanjeev', 'Pakorn', 'Anand'];
const TCOLS = ['#ff8fb1', '#6fa8ff', '#d6a25b', '#38c793', '#b18cff', '#ff9a4d', '#ff5f7e', '#5d7cff', '#2fd3c0'];
const skillFor = r => Math.max(0.1, Math.min(0.99, (r - 450) / 1550));
function startTour(t) {
  const field = []; const names = shuffle(TNAMES).slice(0, 7);
  names.forEach((n, k) => { const r = Math.round(t.r[0] + (t.r[1] - t.r[0]) * (k / 6) + (Math.random() * 60 - 30)); field.push({ n, r, sk: skillFor(r), c: TCOLS[k % TCOLS.length], w: 0, sp: 0 }); });
  S.tour = { id: t.id, field, round: 0, rounds: 5, opp: shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 5), me: { w: 0, sp: 0 }, res: [], done: false }; save(); go('tour');
}
function tourResult(my, op) {
  const T = S.tour; if (!T || T.done) return; const oi = T.opp[T.round]; const d = my - op; const w = d > 0 ? 1 : d === 0 ? 0.5 : 0;
  T.me.w += w; T.me.sp += d; T.field[oi].w += 1 - w; T.field[oi].sp -= d; T.res.push({ o: oi, my, op });
  // simulate other games of this round
  const others = T.field.map((_, k) => k).filter(k => k !== oi); const sh = shuffle(others);
  for (let k = 0; k + 1 < sh.length; k += 2) { const a = T.field[sh[k]], b = T.field[sh[k + 1]]; const pa = 1 / (1 + Math.pow(10, (b.r - a.r) / 400)); const aw = Math.random() < pa; const m = 10 + Math.round(Math.random() * 120); (aw ? a : b).w++; (aw ? a : b).sp += m; (aw ? b : a).sp -= m; }
  if (sh.length % 2) { const bye = T.field[sh[sh.length - 1]]; bye.w++; bye.sp += 50; }
  T.round++; if (T.round >= T.rounds) T.done = true; save();
}
function tourStandings() { const T = S.tour; const rows = T.field.map((f, k) => ({ n: f.n, r: f.r, c: f.c, w: f.w, sp: f.sp, k })).concat([{ n: S.name + ' (you)', r: S.rating, c: null, w: T.me.w, sp: T.me.sp, me: true }]); rows.sort((a, b) => b.w - a.w || b.sp - a.sp); return rows; }
VIEWS.tour = function () {
  const T = S.tour;
  if (!T) {
    let h = topbar() + '<button class="back" data-go="play">' + ic('back') + 'Play</button><h1>Tournaments</h1><p class="mute">Real tournament conditions: a 25-minute clock (10 points per minute over), challenges (opponents may bluff with fake words!), 5 rounds, ranked by wins then spread.</p>';
    h += TOURS.map(t => { const un = !t.need || S.trophies[t.need]; const tr = S.trophies[t.id]; return '<button class="card tcard' + (un ? '' : ' lock') + '" style="--wc:' + t.col + '" ' + (un ? 'data-t="' + t.id + '"' : '') + '><span class="ti">' + ic(tr ? 'trophy' : un ? 'crown' : 'lock') + '</span><span style="flex:1"><b>' + t.n + '</b><br><span class="mute sm">' + t.sub + ' · ratings ' + t.r[0] + '–' + t.r[1] + '</span></span><span class="prize">' + (tr ? ['', '🥇', '🥈', '🥉'][tr] || '✓' : coinH(t.prize)) + '</span></button>'; }).join('');
    $('#app').innerHTML = h;
    $$('[data-t]').forEach(b => b.onclick = () => { const t = TOURS.find(x => x.id === b.dataset.t); sheet(lexiSays('<b>' + t.n + '</b><br>5 rounds against players rated ' + t.r[0] + '–' + t.r[1] + '. Win the most games to lift the trophy!', 'wow') + '<ul class="rules"><li>' + ic('clock') + '25 minutes on your clock</li><li>' + ic('hand') + 'Tap <b>Challenge</b> if their word looks fake. Wrong challenge = +5 to them</li><li>' + ic('bulb') + 'Lexi hints still work, but champions try first</li></ul><button class="btn gold" data-a="go">Enter tournament</button>', (e, d) => { if (e.target.closest('[data-a=go]')) { d.remove(); startTour(t); } }); });
    return;
  }
  const t = TOURS.find(x => x.id === T.id), st = tourStandings(), myPos = st.findIndex(r => r.me) + 1;
  let h = topbar() + '<div class="thead" style="--wc:' + t.col + '">' + ic('trophy') + '<div><b>' + t.n + '</b><span>' + (T.done ? 'Final standings' : 'Round ' + (T.round + 1) + ' of ' + T.rounds) + '</span></div></div>';
  if (T.done) {
    const place = myPos; const prize = place === 1 ? t.prize : place === 2 ? Math.round(t.prize / 2) : place === 3 ? Math.round(t.prize / 4) : 20;
    h += '<div class="center">' + (place <= 3 ? '<div class="rays">' + lexi('happy', 110, 'hop') + '</div>' : lexi('idle', 90)) + '<h1 class="huge">' + (place === 1 ? 'Champion!' : place <= 3 ? 'On the podium!' : 'Finished ' + place + 'th') + '</h1><p class="mute">' + T.me.w + ' wins · spread ' + (T.me.sp >= 0 ? '+' : '') + T.me.sp + '</p></div>';
    h += standingsH(st) + '<button class="btn gold" id="tclaim">Collect ' + prize + ' coins</button>';
    $('#app').innerHTML = h;
    $('#tclaim').onclick = () => { if (!S.tour) return; if (place <= 3) { if (!S.trophies[t.id] || S.trophies[t.id] > place) S.trophies[t.id] = place; } if (place === 1) { badge('cup'); if (t.id === 'world') badge('world'); } S.tour = null; addCoins(prize); snd.win(); confetti(place === 1 ? 300 : 100); save(); go('tour'); };
    if (myPos === 1) { snd.bingo(); confetti(250); }
    return;
  }
  const opp = T.field[T.opp[T.round]];
  h += '<div class="card vs"><span class="mute sm">NEXT ROUND</span><div class="vsrow">' + meAv('lg') + '<span class="vsx">VS</span>' + avatarH(opp.n, opp.c, 'lg') + '</div><b class="disp">' + opp.n + '</b><span class="mute">rating ' + opp.r + '</span>' + (S.game && S.game.tour && !S.game.over ? '<button class="btn" data-go="game">' + ic('play') + 'Continue game</button>' : '<button class="btn" id="tplay">' + ic('play') + 'Start round ' + (T.round + 1) + '</button>') + '</div>';
  h += standingsH(st) + (T.res.length ? '<h2>Your results</h2>' + T.res.map((r, k) => '<div class="tres"><span>R' + (k + 1) + ' vs ' + esc(T.field[r.o].n) + '</span><b class="' + (r.my > r.op ? 'g' : 'b') + '">' + r.my + '–' + r.op + '</b></div>').join('') : '') + '<button class="btn ghost" id="tquit">Withdraw</button>';
  $('#app').innerHTML = h;
  const tp = $('#tplay'); if (tp) tp.onclick = () => { if (S.game && !S.game.over && !confirm('Start the round? Your other game will be lost.')) return; const o = S.tour.field[S.tour.opp[S.tour.round]]; newGame(0, { tour: true, oi: { n: o.n, c: o.c, sk: o.sk, r: o.r } }); };
  $('#tquit').onclick = () => { if (confirm('Withdraw from the tournament?')) { S.tour = null; if (S.game && S.game.tour) S.game = null; save(); go('tour'); } };
};
function standingsH(st) { return '<div class="card stand"><div class="sh"><span>#</span><span>Player</span><span>W</span><span>Spread</span></div>' + st.map((r, k) => '<div class="sr' + (r.me ? ' me' : '') + '"><span>' + (k + 1) + '</span><span class="sn">' + esc(r.n) + ' <i class="mute">' + r.r + '</i></span><span>' + r.w + '</span><span>' + (r.sp >= 0 ? '+' : '') + r.sp + '</span></div>').join('') + '</div>'; }

// ---------- ARCADE ----------
VIEWS.arcade = function () {
  const dailyDone = S.dailyDay === today();
  const tiles = [
    ['sadaily', 'Daily Score Attack', S.saDay === today() ? 'Done: ' + S.saDaily + '% of max' : '5 boards · same for everyone today', 'target', '#2fd39a'],
    ['sa', 'Score Attack', 'Max points from ANY letters', 'crown', '#ff5fa2'],
    ['daily', 'Daily puzzle', dailyDone ? 'Solved today ✓' : 'Find the best move · +30 XP', 'gift', '#ffcb45'],
    ['puzzle', 'Best-move puzzles', 'Pick the top-scoring play', 'target', '#ff5fa2'],
    ['blitz', 'Anagram Blitz', '60 seconds, make every word', 'bolt', '#4cc3ff'],
    ['twos', 'Two-Letter Rush', 'Real or phony? Beat the clock', 'clock', '#38c793'],
    ['bingo', 'Bingo Hunter', 'Find the 7-letter word', 'star', '#b18cff'],
    ['prem', 'Premium Sniper', 'Best spot for the heavy tile', 'zoom', '#ff9a4d'],
    ['review', 'Mistake review', S.mist.length ? S.mist.length + ' to fix' : 'No mistakes saved yet', 'back', '#2fd3c0'],
    ['finder', 'Word finder', 'Every word your letters make', 'book', '#9aa7c7']
  ];
  $('#app').innerHTML = topbar() + '<h1>Arcade</h1><p class="mute">Quick games that train champion skills.</p><div class="agrid">' + tiles.map(t => '<button class="atile" style="--wc:' + t[4] + '" data-ar="' + t[0] + '"><span class="ai">' + ic(t[3]) + '</span><b>' + t[1] + '</b><span class="sm">' + t[2] + '</span>' + (S.hi['ar_' + t[0]] ? '<span class="hs">best ' + S.hi['ar_' + t[0]] + '</span>' : '') + '</button>').join('') + '</div>';
  $$('[data-ar]').forEach(b => b.onclick = () => { snd.tap(); go('drill', b.dataset.ar); });
};
function arcadeDone(id, score, el) { S.arcade++; quest('arcade'); activity(); const k = 'ar_' + id; const nb = score > (S.hi[k] || 0); if (nb) S.hi[k] = score; save(); return nb; }
function resultScreen(id, title, score, unit, extra, xp, coins) {
  const nb = arcadeDone(id, score); snd.win(); confetti(nb ? 200 : 90);
  $('#app').innerHTML = '<div class="finish-s"><div class="rays">' + lexi(nb ? 'wow' : 'happy', 120, 'hop') + '</div><p class="kick">' + title + '</p><h1 class="huge" id="rs">0</h1><p class="mute">' + unit + (nb ? ' · <b class="gold-t">New best!</b>' : ' · best ' + S.hi['ar_' + id]) + '</p>' + (extra || '') + '<div class="rew"><span>' + ic('bolt') + '+' + xp + ' XP</span><span>' + ic('coin') + '+' + coins + '</span></div><button class="btn" data-go="drill" data-arg="' + id + '">Play again</button><button class="btn ghost" data-go="arcade">Arcade</button></div>';
  countUp($('#rs'), 0, score, 900); addXP(xp); addCoins(coins);
}
function timerBar(sec, onEnd, onTick) { const my = alive, t0 = Date.now(); const iv = setInterval(() => { if (alive !== my) return clearInterval(iv); const left = Math.max(0, sec - (Date.now() - t0) / 1000); const b = $('#tbar'); if (b) { b.style.width = (left / sec * 100) + '%'; b.classList.toggle('low', left < 10); } const n = $('#tleft'); if (n) n.textContent = Math.ceil(left); if (onTick) onTick(left); if (left <= 0) { clearInterval(iv); onEnd(); } }, 200); return () => clearInterval(iv); }
VIEWS.drill = function (id) {
  const back = '<div class="qtop"><button class="iconbtn" data-go="arcade" aria-label="Close">' + ic('x') + '</button>';
  if (id === 'daily' || id === 'puzzle') return puzzleView(id === 'daily');
  if (id === 'finder') return finderView();
  if (id === 'sa') return startScoreAttack(false);
  if (id === 'sadaily') { if (S.saDay === today()) { toast('Today\'s done! Try a practice Score Attack.'); return startScoreAttack(false); } return startScoreAttack(true); }
  if (id === 'review') {
    if (!S.mist.length) { $('#app').innerHTML = back + '</div>' + lexiSays('No mistakes saved yet. Wrong answers in lessons land here so you can fix them.', 'happy') + '<button class="btn" data-go="map">Go to a lesson</button>'; return; }
    const qs = shuffle(S.mist).slice(0, 10).map(q => q.t === 'mc' || q.t === 'calc' ? Object.assign({}, q, { opts: shuffle(q.opts) }) : q);
    return runQuiz('Mistake review', { study: [], qs }, r => { const fixed = new Set(qs.map(q => JSON.stringify(q.w || q.q) + q.t)); S.mist = S.mist.filter(q => !fixed.has(JSON.stringify(q.w || q.q) + q.t)); save(); resultScreen('review', 'MISTAKES FIXED', r.first, 'right first time', '', 15, 10); }, { review: true, back: 'arcade' });
  }
  if (id === 'blitz') {
    const r7 = pick(DRILLS.bingo7.slice(0, 600)); let letters = shuffle([...r7[0]]); const all = WP.anagrams(r7[0], 3).sort((a, b) => b.length - a.length); const found = new Set(); let score = 0, cur = [];
    const draw = () => { $('#app').innerHTML = back + '<div class="timer"><i id="tbar"></i></div><span class="pill xp"><b id="tleft">60</b>s</span></div><div class="blz"><div class="bsc"><b>' + score + '</b> pts · ' + found.size + '/' + all.length + ' words</div><div class="build" id="bd">' + cur.map(k => tileH(letters[k])).join('') + '</div><div class="pool" id="pl">' + letters.map((c, k) => '<button data-k="' + k + '">' + tileH(c, cur.includes(k) ? 'used' : '') + '</button>').join('') + '</div><div class="row"><button class="btn ghost" id="bsh">' + ic('shuffle') + '</button><button class="btn ghost" id="bcl">Clear</button><button class="btn green" id="bgo">Enter</button></div><div class="chips found">' + [...found].map(w => '<span class="chip">' + w + '</span>').join('') + '</div></div>';
      $$('#pl [data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (cur.includes(k)) return; cur.push(k); snd.place(); draw(); });
      $('#bd').onclick = () => { cur.pop(); draw(); }; $('#bcl').onclick = () => { cur = []; draw(); }; $('#bsh').onclick = () => { cur = []; letters = shuffle(letters); snd.clack(5); draw(); };
      $('#bgo').onclick = () => { const w = cur.map(k => letters[k]).join(''); cur = []; if (w.length >= 3 && WP.isWord(w) && !found.has(w)) { found.add(w); const p = wscore(w) * (w.length >= 7 ? 3 : 1) + (w.length - 2) * 2; score += p; snd.ok(found.size % 8); flash(true); floatTxt('+' + p, $('.bsc')); if (w.length === 7) { bingoFx(w); } } else { snd.bad(); flash(false); if (found.has(w)) toast('Already found'); } draw(); }; };
    draw(); timerBar(60, () => { const miss = all.filter(w => !found.has(w)).slice(0, 12); resultScreen('blitz', 'ANAGRAM BLITZ', score, 'points', '<div class="card"><b>Missed words</b><div class="chips">' + miss.map(w => '<span class="chip">' + w + '</span>').join('') + '</div><p class="mute sm">Rack ' + r7[0] + ' makes the bingo <b>' + r7[1].join(', ') + '</b></p></div>', 20, Math.min(40, 5 + Math.round(score / 10))); });
    return;
  }
  if (id === 'twos') {
    let score = 0, streak = 0, lives = 3, over = false; const deck = () => Math.random() < 0.55 ? { w: pick(TWO), real: true } : { w: pick(DRILLS.phony2), real: false };
    let cur = deck();
    const draw = () => { if (over) return; $('#app').innerHTML = back + '<div class="timer"><i id="tbar"></i></div><span class="pill xp"><b id="tleft">45</b>s</span></div><div class="blz"><div class="bsc"><b>' + score + '</b> · ' + '♥'.repeat(lives) + '<i class="mute">' + '♥'.repeat(3 - lives) + '</i>' + (streak >= 3 ? ' · ' + ic('fire') + streak : '') + '</div><div class="qcard big">' + wordH(cur.w) + '</div><div class="opts yn"><button class="opt" data-a="1">' + ic('check') + ' Real</button><button class="opt" data-a="0">' + ic('x') + ' Phony</button></div></div>';
      $$('.opt').forEach(o => o.onclick = () => { const ok = (o.dataset.a === '1') === cur.real; if (ok) { streak++; score += 1 + Math.floor(streak / 5); snd.ok(Math.min(streak, 8)); flash(true); } else { streak = 0; lives--; snd.bad(); flash(false); buzz(40); toast(cur.w + (cur.real ? ' IS a word: ' + DRILLS.mean[cur.w] : ' is not a word'), true); if (lives <= 0) return end(); } cur = deck(); draw(); }); };
    let stop; const end = () => { if (over) return; over = true; if (stop) stop(); resultScreen('twos', 'TWO-LETTER RUSH', score, 'points', '', 15, Math.min(30, 3 + score)); };
    draw(); stop = timerBar(45, end); return;
  }
  if (id === 'bingo') {
    let n = 0, right = 0; const set = shuffle(DRILLS.bingo7.slice(0, 500)).slice(0, 8);
    const one = () => { if (n >= set.length) return resultScreen('bingo', 'BINGO HUNTER', right, 'bingos found out of ' + set.length, '', 20 + right * 3, 5 + right * 3); const x = set[n]; const q = { t: 'build', w: x[1][0], alt: x[1] };
      let used = [], tries = 0; const letters = shuffle([...x[0]]);
      const draw = () => { $('#app').innerHTML = back + '<div class="qbar"><i style="width:' + (n / set.length * 100) + '%"></i></div></div><div class="qwrap">' + lexiSays('Find the 7-letter word!' + (tries ? ' Starts with <b>' + q.w[0] + '</b>' : ''), 'think', 56) + '<div class="qcard"><div class="build" id="bd">' + used.map(k => tileH(letters[k])).join('') + [...Array(7 - used.length)].map(() => '<span class="slot"></span>').join('') + '</div><div class="pool" id="pl">' + letters.map((c, k) => '<button data-k="' + k + '">' + tileH(c, used.includes(k) ? 'used' : '') + '</button>').join('') + '</div></div><div class="row"><button class="btn ghost" id="clr">Clear</button><button class="btn ghost" id="skip">Show me</button></div></div>';
        $$('#pl [data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (used.includes(k)) return; used.push(k); snd.place(); if (used.length === 7) { const w = used.map(i => letters[i]).join(''); if (x[1].includes(w) || WP.isWord(w)) { right++; n++; bingoFx(w); addXP(5); setTimeout(one, 1900); return; } tries++; snd.bad(); used = []; } draw(); });
        $('#bd').onclick = () => { used.pop(); draw(); }; $('#clr').onclick = () => { used = []; draw(); }; $('#skip').onclick = () => { snd.bad(); toast(x[0] + ' = <b>' + x[1].join(', ') + '</b>'); S.mist.push({ t: 'build', w: x[1][0], alt: x[1], why: x[0] + ' = ' + x[1].join(', ') }); save(); n++; setTimeout(one, 1400); }; };
      draw(); };
    return one();
  }
  if (id === 'prem') return sniperView();
};
// Premium Sniper: board with a few words; where should your heavy tile go?
function sniperView() {
  let round = 0, right = 0; const N = 6; const my = alive;
  const one = () => {
    if (alive !== my) return; if (round >= N) return resultScreen('prem', 'PREMIUM SNIPER', right, 'top spots found out of ' + N, '', 20 + right * 3, 5 + right * 4);
    $('#app').innerHTML = '<div class="qtop"><button class="iconbtn" data-go="arcade">' + ic('x') + '</button><div class="qbar"><i style="width:' + (round / N * 100) + '%"></i></div></div><div class="card center"><span class="thinking"><i></i><i></i><i></i></span> Setting the board…</div>';
    setTimeout(() => {
      if (alive !== my) return;
      let P = null; for (let k = 0; k < 10 && !P; k++) P = makePuzzle(Math.random, pick(['Z', 'X', 'J', 'Q', 'K']));
      if (!P) { round++; return one(); }
      let selI = -1;
      const draw = () => {
        const pv = selI >= 0 ? new Map(P.opts[selI].placed.map(p => [p.i, p])) : null;
        $('#app').innerHTML = '<div class="qtop"><button class="iconbtn" data-go="arcade">' + ic('x') + '</button><div class="qbar"><i style="width:' + (round / N * 100) + '%"></i></div></div>' + lexiSays('Which play scores the most with your <b>' + P.heavy + '</b>? Think 3L, 3W and double-dips!', 'think', 50) + boardH(P.board, pv) + rackH(P.rack) + '<div class="opts">' + P.opts.map((o, k) => '<button class="opt' + (k === selI ? ' pick' : '') + '" data-k="' + k + '">' + o.word + '</button>').join('') + '</div><button class="btn gold" id="lock"' + (selI < 0 ? ' disabled' : '') + '>Lock it in</button>';
        fitAllBoards(); $$('[data-k]').forEach(x => x.onclick = () => { selI = +x.dataset.k; snd.place(); draw(); }); $('#lock').onclick = () => { const ok = P.opts[selI] === P.best; if (ok) { right++; snd.win(); confetti(80); } else snd.bad(); revealPuzzle(P, selI, ok, () => { round++; one(); }); };
      };
      draw();
    }, 60);
  };
  one();
}
// ---------- puzzles ----------
function makePuzzle(rand, heavy) {
  for (let tries = 0; tries < 10; tries++) {
    const board = new Array(225).fill(null), bag = WP.newBag(rand); const racks = [bag.splice(0, 7), bag.splice(0, 7)]; const turns = 4 + Math.floor(rand() * 6);
    for (let t = 0; t < turns; t++) { const r = racks[t % 2]; const mv = WP.genMoves(board, r); const m = WP.aiChoose(mv, 0.6, rand); if (!m) break; m.placed.forEach(p => { board[p.i] = { ch: p.ch, b: p.b }; r.splice(r.indexOf(p.b ? '?' : p.ch), 1); }); while (r.length < 7 && bag.length) r.push(bag.pop()); }
    let rack = bag.splice(0, 7);
    if (heavy) { const k = bag.indexOf(heavy); const k2 = rack.indexOf(heavy); if (k2 < 0) { if (k < 0) continue; bag.splice(k, 1); rack[0] = heavy; } }
    if (rack.filter(c => c === '?').length > 0) continue;
    let mv = WP.genMoves(board, rack); if (heavy) mv = mv.filter(m => m.placed.some(p => p.ch === heavy && !p.b));
    if (mv.length < 10) continue;
    const words = new Set(); const uniq = mv.filter(m => { const k = m.word + m.score; if (words.has(m.word)) return false; words.add(m.word); return true; });
    const best = uniq[0]; const pool = uniq.slice(1).filter(m => m.score < best.score);
    const opts = [best, pool[Math.floor(pool.length * 0.05)], pool[Math.floor(pool.length * 0.25)], pool[Math.floor(pool.length * 0.5)]].filter(Boolean);
    if (opts.length < 4 || new Set(opts.map(o => o.score)).size < 4) continue;
    return { board, rack, opts: shuffle(opts), best, heavy };
  }
  return null;
}
function boardH(board, pv) { let b = '<div class="boardwrap"><div class="board">'; for (let i = 0; i < 225; i++) { const pm = WP.PREM[i], t = board[i], p = pv && pv.get(i); b += '<div class="cell ' + pm + '">' + (t ? '<div class="t' + (t.b ? ' b' : '') + '">' + t.ch + (t.b ? '' : '<sub>' + WP.tileVal(t.ch) + '</sub>') + '</div>' : p ? '<div class="t new drop">' + p.ch + (p.b ? '' : '<sub>' + WP.tileVal(p.ch) + '</sub>') + '</div>' : (pm ? '<span class="pm">' + (pm === 'ST' ? '★' : PLAB[pm]) + '</span>' : '')) + '</div>'; } return b + '</div></div>'; }
const rackH = r => '<div class="rackwrap"><div class="rack">' + r.map(c => tileH(c, '', c === '?')).join('') + '</div></div>';
function fitAllBoards() { $$('.board').forEach(b => { const c = $('.cell', b); if (c) b.style.setProperty('--cw', c.getBoundingClientRect().width + 'px'); }); }
function revealPuzzle(P, selI, ok, next) {
  $$('.opt').forEach(x => { const o = P.opts[+x.dataset.k]; x.disabled = true; x.innerHTML = o.word + '<small>' + o.score + ' pts' + (o === P.best ? ' · best' : '') + '</small>'; if (o === P.best) x.classList.add('ok'); else if (+x.dataset.k === selI) x.classList.add('bad'); else x.classList.add('dim'); });
  const bw = $('.boardwrap'); if (bw) bw.outerHTML = boardH(P.board, new Map(P.best.placed.map(p => [p.i, p]))); fitAllBoards();
  const ex = explainMove(P.board, P.best.placed);
  $('#lock').outerHTML = '<div class="card cream"><b class="disp">' + (ok ? 'Spot on! ' : 'Best: ') + P.best.word + ' = ' + P.best.score + '</b><p>' + (ex.length ? ex.join('<br>') : 'Plain squares, but the highest total.') + '</p></div><button class="btn" id="pnext">Next</button>';
  $('#pnext').onclick = next;
}
function puzzleView(daily) {
  daily = daily && S.dailyDay !== today(); const my = alive;
  $('#app').innerHTML = '<div class="qtop"><button class="iconbtn" data-go="arcade">' + ic('x') + '</button><b class="disp">' + (daily ? 'Daily puzzle' : 'Best-move puzzle') + '</b></div><div class="card center"><span class="thinking"><i></i><i></i><i></i></span> Setting up the board…</div>';
  setTimeout(() => {
    if (alive !== my) return;
    const P = makePuzzle(daily ? seeded('yp-daily-' + today()) : Math.random);
    if (!P) { $('#app').innerHTML += '<button class="btn" data-go="drill" data-arg="puzzle">Try again</button>'; return; }
    let selI = -1;
    const draw = () => {
      const pv = selI >= 0 ? new Map(P.opts[selI].placed.map(p => [p.i, p])) : null;
      $('#app').innerHTML = '<div class="qtop"><button class="iconbtn" data-go="arcade">' + ic('x') + '</button><b class="disp">' + (daily ? 'Daily puzzle' : 'Best-move puzzle') + '</b></div>' + lexiSays('Which play scores the <b>most</b>? Tap one to preview it.', 'think', 50) + boardH(P.board, pv) + rackH(P.rack) + '<div class="opts">' + P.opts.map((o, k) => '<button class="opt' + (k === selI ? ' pick' : '') + '" data-k="' + k + '">' + o.word + '</button>').join('') + '</div><button class="btn gold" id="lock"' + (selI < 0 ? ' disabled' : '') + '>Lock it in</button>';
      fitAllBoards(); $$('[data-k]').forEach(x => x.onclick = () => { selI = +x.dataset.k; snd.place(); draw(); });
      $('#lock').onclick = () => {
        const ok = P.opts[selI] === P.best; S.puzzles++; if (ok) { S.puzzleRight++; quest('puzzle'); } if (S.puzzleRight >= 10) badge('puzzle10');
        if (daily) { S.dailyDay = today(); S.dailyOk = ok; } activity(); save();
        ok ? (snd.win(), confetti(150)) : snd.bad(); addXP(ok ? (daily ? 30 : 12) : 4); addCoins(ok ? (daily ? 25 : 6) : 1);
        revealPuzzle(P, selI, ok, () => go('drill', 'puzzle'));
      };
    };
    draw();
  }, 60);
}
function finderView() {
  $('#app').innerHTML = '<div class="qtop"><button class="iconbtn" data-go="arcade">' + ic('x') + '</button><b class="disp">Word finder</b></div><p class="mute">Type letters to see every word they make. Use ? for a blank. Great for studying after a game.</p><input class="txt" id="lt" maxlength="12" placeholder="AERTSN?" autocapitalize="characters" autocomplete="off" spellcheck="false"><div class="row"><button class="btn" id="find">Find words</button><button class="btn ghost" id="chk">Is it a word?</button></div><div id="res"></div>';
  const inp = $('#lt'); inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z?]/g, ''); };
  $('#find').onclick = () => { const v = inp.value; if (v.length < 2) return toast('Type at least 2 letters'); snd.clack(4); const have = {}; for (const c of v) have[c] = (have[c] || 0) + 1; const real = w => { const h = Object.assign({}, have); let s = 0; for (const c of w) if (h[c]) { h[c]--; s += WP.tileVal(c); } return s; }; const ws = WP.anagrams(v, 2).map(w => ({ w, s: real(w) + (w.length === 7 ? 50 : 0) })).sort((a, b) => b.w.length - a.w.length || b.s - a.s); const by = {}; ws.forEach(x => (by[x.w.length] = by[x.w.length] || []).push(x)); $('#res').innerHTML = ws.length ? Object.keys(by).sort((a, b) => b - a).map(n => '<h2>' + n + ' letters <span class="mute sm">(' + by[n].length + ')</span></h2><div class="chips">' + by[n].slice(0, 80).map(x => '<span class="chip">' + x.w + ' <i class="mute">' + x.s + '</i></span>').join('') + '</div>').join('') : '<div class="card">No words found.</div>'; };
  $('#chk').onclick = () => { const v = inp.value.replace(/\?/g, ''); if (v.length < 2) return toast('Type a word to check'); const ok = WP.isWord(v); ok ? snd.ok() : snd.bad(); $('#res').innerHTML = '<div class="card center">' + wordH(v) + '<h2 class="' + (ok ? 'good-t' : 'bad-t') + '">' + (ok ? 'Yes, that\'s a word!' : 'Not a word') + '</h2></div>'; };
  inp.onkeydown = e => { if (e.key === 'Enter') $('#find').click(); };
}
// ---------- LEAGUE ----------
VIEWS.league = function () {
  const res = leagueSync(); const fr = weekFrac(); const b = leagueBoard(S.lg.week, S.lg.tier, fr);
  const rows = b.concat([{ n: S.name, xp: S.lg.xp, me: true }]).sort((a, c) => c.xp - a.xp);
  const L = LEAGUES[S.lg.tier]; const now = new Date(); const daysLeft = 7 - ((now.getDay() + 6) % 7);
  let h = topbar() + '<div class="lghead" style="--lc:' + L[1] + '"><div class="gem">' + ic('shield') + '</div><h1>' + L[0] + ' League</h1><span class="mute">Top 3 move up · bottom 2 move down</span><span class="pill">' + ic('clock') + daysLeft + '&nbsp;day' + (daysLeft > 1 ? 's' : '') + '&nbsp;left</span><div class="tiers">' + LEAGUES.map((x, k) => '<i style="background:' + (k <= S.lg.tier ? x[1] : '#ffffff22') + '"></i>').join('') + '</div></div>';
  h += '<div class="card lgl">' + rows.map((r, k) => '<div class="lr' + (r.me ? ' me' : '') + (k < 3 ? ' up' : k >= 8 ? ' down' : '') + '"><span class="pos">' + (k + 1) + '</span>' + (r.me ? meAv('sm') : avatarH(r.n, TCOLS[r.n.length % TCOLS.length], 'sm')) + '<b>' + esc(r.n) + '</b><span>' + r.xp + ' XP</span></div>' + (k === 2 ? '<div class="zone up">' + ic('check') + 'promotion zone</div>' : k === 7 ? '<div class="zone down">demotion zone</div>' : '')).join('') + '</div><p class="mute sm center">League players are computer rivals that earn XP through the week. Every lesson, game and arcade round earns you XP.</p>';
  $('#app').innerHTML = h;
  if (res) setTimeout(() => { sheet(lexiSays('Last week you finished <b>#' + res.rank + '</b>. ' + (res.tier > res.old ? 'Promoted to <b>' + LEAGUES[res.tier][0] + '</b>!' : res.tier < res.old ? 'You dropped to ' + LEAGUES[res.tier][0] + '. Win it back!' : 'You stay in ' + LEAGUES[res.tier][0] + '.'), res.tier > res.old ? 'wow' : 'happy') + '<button class="btn gold" data-close>Let\'s go</button>'); if (res.tier > res.old) confetti(200); S.lg.res = null; save(); }, 300);
};
// ---------- ME ----------
VIEWS.me = function () {
  const l = LV(S.xp), acc = S.coachN ? Math.round(S.coachSum / S.coachN) : 0, rk = rankOf(S.rating), nr = nextRank(S.rating);
  const hist = S.rhist.length > 1 ? S.rhist : [800, S.rating]; const mn = Math.min(...hist) - 20, mx = Math.max(...hist) + 20;
  const pts = hist.map((v, k) => (k / (hist.length - 1) * 300).toFixed(1) + ',' + (80 - (v - mn) / (mx - mn) * 70).toFixed(1)).join(' ');
  let h = topbar() + '<div class="hero">' + meAv('xl') + '<div class="hi"><h1>' + esc(S.name) + '</h1><div class="rk" style="color:' + rk[2] + '">' + ic('crown') + rk[1] + '</div><span class="mute sm">Level ' + l + '</span></div></div>' +
    '<div class="card rating"><div class="rh"><div><span class="mute sm">RATING</span><b class="big">' + S.rating + '</b></div><div class="r"><span class="mute sm">peak ' + S.peak + '</span>' + (nr ? '<span class="sm">' + (nr[0] - S.rating) + ' to <b style="color:' + nr[2] + '">' + nr[1] + '</b></span>' : '<span class="gold-t">Top of the world!</span>') + '</div></div><svg viewBox="0 0 300 84" class="spark" preserveAspectRatio="none"><polyline points="' + pts + '"/></svg><div class="rladder">' + RANKS.map(r => '<i title="' + r[1] + '" style="background:' + (S.rating >= r[0] ? r[2] : '#ffffff1a') + '"></i>').join('') + '</div></div>' +
    '<div class="stat grid"><div><b>' + S.wins + '/' + S.games + '</b><span>games won</span></div><div><b>' + S.bestScore + '</b><span>best game</span></div><div><b>' + (S.bestMove ? S.bestMove.s : 0) + '</b><span>best move' + (S.bestMove ? ' · ' + esc(S.bestMove.w) : '') + '</span></div><div><b>' + acc + '%</b><span>move accuracy</span></div><div><b>' + S.bingos + '</b><span>bingo' + (S.bingos === 1 ? '' : 's') + '</span></div><div><b>' + S.streak + '</b><span>day streak</span></div></div>' +
    '<h2>Trophies</h2><div class="troph">' + TOURS.map(t => '<div class="tr' + (S.trophies[t.id] ? ' got' : '') + '" style="--wc:' + t.col + '">' + ic('trophy') + '<span>' + t.n + '</span></div>').join('') + '</div>' +
    '<h2>Badges <span class="mute sm">' + Object.keys(S.badges).length + '/' + BADGES.length + '</span></h2><div class="badges">' + BADGES.map(b => '<div class="bdg' + (S.badges[b[0]] ? '' : ' off') + '">' + tileH(b[3]) + '<b>' + b[1] + '</b><span>' + b[2] + '</span></div>').join('') + '</div>' +
    '<button class="card shopc" data-go="shop">' + ic('shop') + '<span><b>Shop</b><br><span class="mute sm">Themes, tile styles, hints, streak freezes</span></span>' + coinH(S.coins) + '</button>' +
    '<h2>Settings</h2><div class="menu"><button id="goal">' + ic('target') + 'Daily goal: ' + S.goal + ' XP</button><button id="rn">' + ic('user') + 'Change name</button><button id="bk">' + ic('download') + 'Back up progress</button><button id="rs">' + ic('back') + 'Restore from backup</button><button id="wipe" class="red">' + ic('x') + 'Reset everything</button></div>' +
    '<p class="mute sm center foot">Made with love for Yasmin. Word list: ENABLE (public domain) plus the official two-letter words; tournament lists (NWL/Collins) may differ slightly. Not affiliated with Scrabble®, a trademark of Hasbro/Mattel.</p>';
  $('#app').innerHTML = h;
  $('#goal').onclick = () => sheet('<h2>Daily goal</h2><div class="menu">' + [[30, 'Casual'], [50, 'Regular'], [80, 'Serious'], [120, 'Champion']].map(g => '<button data-g="' + g[0] + '"' + (S.goal === g[0] ? ' class="on"' : '') + '>' + ic('target') + g[1] + ' · ' + g[0] + ' XP a day</button>').join('') + '</div>', (e, d) => { const b = e.target.closest('[data-g]'); if (b) { S.goal = +b.dataset.g; save(); d.remove(); go('me'); } });
  $('#rn').onclick = () => { const v = prompt('Your name', S.name); if (v && v.trim()) { S.name = v.trim().slice(0, 14); save(); go('me'); } };
  $('#bk').onclick = () => { const code = btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({}, S, { game: null }))))); sheet('<h2>Your backup code</h2><p class="mute">Copy this and keep it somewhere safe (a note, or a message to yourself).</p><textarea readonly class="code">' + code + '</textarea><button class="btn" data-c>Copy</button>', (e, d) => { if (e.target.closest('[data-c]')) { const t = $('textarea', d); t.select(); try { navigator.clipboard.writeText(code); } catch (x) { document.execCommand('copy'); } toast('Copied!'); } }); };
  $('#rs').onclick = () => { const v = prompt('Paste your backup code'); if (!v) return; try { const o = JSON.parse(decodeURIComponent(escape(atob(v.trim())))); if (!o || typeof o !== 'object' || typeof o.xp !== 'number') throw 0; localStorage.setItem(KEY, JSON.stringify(o)); S = load(); save(); toast('Progress restored!'); go('map'); } catch (e) { toast('That code didn\'t work.', true); } };
  $('#wipe').onclick = () => { if (confirm('Erase all progress? This cannot be undone.')) { localStorage.removeItem(KEY); S = load(); save(); go('map'); } };
};
// ---------- SHOP ----------
const THEMES = [['classic', 'Midnight', 0, '#171a3a'], ['rose', 'Rose Garden', 150, '#3a1730'], ['ocean', 'Ocean', 150, '#0d2d3d'], ['forest', 'Emerald', 200, '#0f3326'], ['royal', 'Royal Gold', 400, '#2a1f0a']];
const SKINS = [['wood', 'Classic wood', 0, '#f8e2b2'], ['marble', 'Marble', 120, '#f4f2f8'], ['candy', 'Candy', 120, '#ffd1e3'], ['mint', 'Mint', 120, '#c9f5e4'], ['gold', 'Gold leaf', 300, '#ffd75e']];
VIEWS.shop = function () {
  let h = topbar() + '<button class="back" data-go="me">' + ic('back') + 'Me</button><h1>Shop</h1><p class="mute">Spend coins you earn from games, lessons and quests. No real money, ever.</p>';
  h += '<h2>Power-ups</h2><div class="shop">' +
    '<button class="item" data-buy="hint"><span class="sw">' + ic('bulb') + '</span><b>Hint token</b><span class="sm mute">You have ' + S.hintTok + '</span>' + coinH(40) + '</button>' +
    '<button class="item" data-buy="freeze"><span class="sw">' + ic('shield') + '</span><b>Streak freeze</b><span class="sm mute">You have ' + S.freeze + ' (max 3)</span>' + coinH(100) + '</button>' +
    '<button class="item" data-buy="xp2"><span class="sw">' + ic('bolt') + '</span><b>Double XP</b><span class="sm mute">15 minutes</span>' + coinH(80) + '</button></div>';
  h += '<h2>Themes</h2><div class="shop">' + THEMES.map(t => '<button class="item' + (S.theme === t[0] ? ' on' : '') + '" data-th="' + t[0] + '"><span class="sw" style="background:' + t[3] + '"></span><b>' + t[1] + '</b>' + (S.owned[t[0]] ? '<span class="sm">' + (S.theme === t[0] ? 'In use' : 'Use') + '</span>' : coinH(t[2])) + '</button>').join('') + '</div>';
  h += '<h2>Tile styles</h2><div class="shop">' + SKINS.map(t => '<button class="item' + (S.skin === t[0] ? ' on' : '') + '" data-sk="' + t[0] + '"><span class="sw tile-sw" style="background:' + t[3] + '">A</span><b>' + t[1] + '</b>' + (S.owned[t[0]] ? '<span class="sm">' + (S.skin === t[0] ? 'In use' : 'Use') + '</span>' : coinH(t[2])) + '</button>').join('') + '</div>';
  $('#app').innerHTML = h;
  const pay = n => { if (S.coins < n) { toast('Not enough coins yet. Play a game or finish quests!', true); snd.bad(); return false; } S.coins -= n; snd.coin(); save(); return true; };
  $$('[data-buy]').forEach(b => b.onclick = () => { const k = b.dataset.buy; if (k === 'hint' && pay(40)) S.hintTok++; if (k === 'freeze') { if (S.freeze >= 3) return toast('You already have 3 freezes.'); if (pay(100)) S.freeze++; } if (k === 'xp2' && pay(80)) { S.xp2Until = Date.now() + 15 * 60000; xpBoost(); toast('Double XP for 15 minutes!'); } save(); go('shop'); });
  $$('[data-th]').forEach(b => b.onclick = () => { const t = THEMES.find(x => x[0] === b.dataset.th); if (!S.owned[t[0]] && !pay(t[2])) return; S.owned[t[0]] = 1; S.theme = t[0]; save(); go('shop'); });
  $$('[data-sk]').forEach(b => b.onclick = () => { const t = SKINS.find(x => x[0] === b.dataset.sk); if (!S.owned[t[0]] && !pay(t[2])) return; S.owned[t[0]] = 1; S.skin = t[0]; save(); go('shop'); });
};
function xpBoost() { xpMult = S.xp2Until && S.xp2Until > Date.now() ? 2 : 1; }
setInterval(xpBoost, 15000);
// ---------- onboarding ----------
VIEWS.welcome = function () {
  let step = 0; const name = S.name || 'Yasmin';
  const steps = [
    () => '<div class="wel">' + lexi('wow', 150, 'hop') + '<div class="word big c">' + [...'PRODIGY'].map(c => tileH(c)).join('') + '</div><h1 class="huge">Hello, ' + esc(name) + '!</h1><p>I\'m <b>Lexi</b>, your word coach. This app was made just for you, to turn you into a Scrabble champion.</p><button class="btn" id="wn">Nice to meet you!</button></div>',
    () => '<div class="wel">' + lexi('happy', 120, 'float') + '<h1>Here\'s the plan</h1><div class="plan"><div>' + ic('map') + '<span><b>Journey</b> · bite-size lessons: triple squares, two-letter words, J Q X Z, bingos, strategy</span></div><div>' + ic('game') + '<span><b>Letter Lab & Score Attack</b> · the best words for every letter, and how to score big with ANY rack</span></div><div>' + ic('game') + '<span><b>Play</b> · 9 opponents, and I rate every move you make</span></div><div>' + ic('trophy') + '<span><b>Tournaments</b> · real rules, all the way to the World Championship</span></div><div>' + ic('bolt') + '<span><b>Arcade</b> · fun speed games that build word power</span></div></div><button class="btn" id="wn">Sounds great</button></div>',
    () => '<div class="wel">' + lexi('think', 110) + '<h1>How much a day?</h1><p class="mute">You can change this any time.</p><div class="menu">' + [[30, 'Casual', '5 min'], [50, 'Regular', '10 min'], [80, 'Serious', '15 min'], [120, 'Champion', '20+ min']].map(g => '<button data-g="' + g[0] + '"' + (S.goal === g[0] ? ' class="on"' : '') + '>' + ic('target') + '<span><b>' + g[1] + '</b> · ' + g[2] + ' a day</span></button>').join('') + '</div></div>'
  ];
  const draw = () => { $('#app').innerHTML = steps[step](); const n = $('#wn'); if (n) n.onclick = () => { snd.ok(step); step++; draw(); }; $$('[data-g]').forEach(b => b.onclick = () => { S.goal = +b.dataset.g; S.onboard = true; save(); snd.win(); confetti(160); go('lesson', 'basics'); }); };
  draw();
};
// ---------- boot ----------
(function boot() {
  document.body.insertAdjacentHTML('beforeend', '<nav class="tabs"></nav>');
  document.body.className = 'th-' + S.theme + ' sk-' + S.skin; xpBoost();
  $('#app').innerHTML = '<div class="splash">' + lexi('happy', 120, 'float') + '<p class="mute">Shuffling the tiles…</p></div>';
  fetch('data/dict.bin?v=4').then(r => { if (!r.ok) throw new Error('dict ' + r.status); return r.arrayBuffer(); }).then(buf => {
    WP.loadDict(buf); go(S.onboard ? 'map' : 'welcome');
  }).catch(() => { $('#app').innerHTML = '<div class="card center" style="margin-top:30vh"><b>Couldn\'t load the word list.</b><p class="mute">Check your internet connection for the first launch.</p><button class="btn" onclick="location.reload()">Try again</button></div>'; });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
})();
