// Yasmin Prodigy: the Journey (chapters, lessons, quiz engine, chests, quests).
'use strict';
const VOW = 'AEIOU';
const wscore = w => [...w].reduce((a, c) => a + WP.tileVal(c), 0);
function phonyOf(w, n) { const out = new Set(); let guard = 0; while (out.size < n && guard++ < 500) { const i = Math.random() * w.length | 0, c = w[i]; const pool = VOW.includes(c) ? VOW : 'BCDFGHKLMNPRSTVWYZ'; const r = pool[Math.random() * pool.length | 0]; const p = w.slice(0, i) + r + w.slice(i + 1); if (p !== w && !WP.isWord(p)) out.add(p); } return [...out]; }
const TWO = DRILLS.twos;
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
const twoGroups = [TWO.filter(w => /[JQXZK]/.test(w)), ...chunk(TWO.filter(w => !/[JQXZK]/.test(w)), 20)];
// chapters (worlds)
const UNITS = [
  { id: 'start', title: 'Scoring 101', col: '#ff9a4d', lessons: [{ id: 'basics', title: 'Every tile has a price', kind: 'tips', tips: 'basics' }, { id: 'squares', title: 'The coloured squares', kind: 'tips', tips: 'squares' }, { id: 'calc1', title: 'Count like a pro', kind: 'calc' }] },
  { id: 'prem', title: 'Triple Trouble', col: '#ff4f7b', lessons: [{ id: 'tl', title: 'Triple letter tricks', kind: 'tips', tips: 'tl' }, { id: 'tw', title: 'Triple word lanes', kind: 'tips', tips: 'tw' }, { id: 'dd', title: 'Double-double & 9×', kind: 'tips', tips: 'dd' }, { id: 'calc2', title: 'Premium maths', kind: 'calc', hard: true }, { id: 'para', title: 'Parallel plays', kind: 'tips', tips: 'para' }] },
  { id: 'twos', title: 'Two-Letter Words', col: '#38c793', badge: 'twos', lessons: twoGroups.map((g, k) => ({ id: 'two' + k, title: k === 0 ? 'The power twos' : 'Twos, part ' + k, kind: 'twos', words: g })).concat([{ id: 'twox', title: 'International twos', kind: 'collins' }]) },
  { id: 'power', title: 'Power Tiles', col: '#b18cff', badge: 'power', lessons: ['Z', 'X', 'J', 'Q'].map(L => ({ id: 'pow' + L, title: 'Short words with ' + L, kind: 'power', L })).concat([{ id: 'qnou', title: 'Q without U', kind: 'qnou' }]) },
  { id: 'hooks', title: 'Hooks', col: '#4cc3ff', lessons: [{ id: 'hooktip', title: 'What is a hook?', kind: 'tips', tips: 'hooks' }, { id: 'hook1', title: 'Front hooks', kind: 'hooks', side: 0 }, { id: 'hook2', title: 'Back hooks', kind: 'hooks', side: 1 }, { id: 'hook3', title: 'S hooks on threes', kind: 'shook' }] },
  { id: 'bingo', title: 'Bingo Land', col: '#ffcb45', lessons: [{ id: 'bing0', title: 'The 50-point bonus', kind: 'tips', tips: 'bingo' }].concat(DRILLS.stems.slice(0, 6).map((s, k) => ({ id: 'stem' + k, title: s.stem + ' + one', kind: 'stem', stem: s }))).concat([{ id: 'b7a', title: 'Top bingos I', kind: 'b7', from: 0 }, { id: 'b7b', title: 'Top bingos II', kind: 'b7', from: 40 }, { id: 'b7c', title: 'Top bingos III', kind: 'b7', from: 80 }]) },
  { id: 'rack', title: 'Rack Wisdom', col: '#2fd3c0', lessons: [{ id: 'rack', title: 'Keep a good rack', kind: 'tips', tips: 'rack' }, { id: 'vowel', title: 'Too many vowels?', kind: 'vowel' }, { id: 'swap', title: 'When to swap', kind: 'tips', tips: 'swap' }] },
  { id: 'strat', title: 'Champion Strategy', col: '#5d7cff', lessons: [{ id: 'defense', title: 'Defence', kind: 'tips', tips: 'defense' }, { id: 'vision', title: 'Board vision', kind: 'tips', tips: 'vision' }, { id: 'endgame', title: 'The endgame', kind: 'tips', tips: 'endgame' }] },
  { id: 'tour', title: 'Tournament Ready', col: '#ff5fa2', lessons: [{ id: 'trules', title: 'Tournament rules', kind: 'tips', tips: 'trules' }, { id: 'tmind', title: 'Champion mindset', kind: 'tips', tips: 'tmind' }, { id: 'tapp', title: 'Winning on your phone app', kind: 'tips', tips: 'tapp' }] }
];
const LESSONS = []; UNITS.forEach(u => u.lessons.forEach(l => { l.unit = u.title; l.unitId = u.id; LESSONS.push(l); }));
const lessonIdx = id => LESSONS.findIndex(l => l.id === id);
const lessonUnlocked = i => i === 0 || !!S.done[LESSONS[i - 1].id];
function nextLesson() { return LESSONS.find(l => !S.done[l.id]) || null; }
const TIPS = {
  basics: [
    ['Every letter has points', 'Common letters are cheap, rare ones are gold:<br><b>1</b> A E I O U L N S T R · <b>2</b> D G · <b>3</b> B C M P<br><b>4</b> F H V W Y · <b>5</b> K · <b>8</b> J X · <b>10</b> Q Z · blank 0', 'QUIZ'],
    ['Short words win games', 'Champions score with <b>short words on the right squares</b>, not long words in the wrong place. ZA (pizza) or QI on a triple letter can be worth 30–60 points.', 'ZA'],
    ['Three ways to score', '1) Letter values. 2) Coloured squares that multiply. 3) A <b>50-point bonus</b> for using all 7 tiles. You\'ll master all three.', 'WIN']
  ],
  squares: [
    ['Letter squares', '<span class="pmk DL">2L</span> doubles one tile. <span class="pmk TL">3L</span> triples it. Only the tile sitting on it is multiplied.', 'X'],
    ['Word squares', '<span class="pmk DW">2W</span> doubles the whole word. <span class="pmk TW">3W</span> triples it. The centre ★ is a 2W for the first move.', 'TRIPLE'],
    ['The order matters', 'First multiply letters (2L/3L), then add them up, then multiply the word (2W/3W). Squares count <b>only on the turn you cover them</b>.', 'JAB']
  ],
  tl: [
    ['Heavy tiles go on 3L', 'A Z on 3L is 30 points by itself. Hunt the dark blue squares for your J Q X Z.', 'ZAX'],
    ['The double-dip', 'Put a heavy tile on a 3L so it makes <b>two words at once</b> (across and down). It counts in both! Z on 3L making ZA twice = 31 + 31 = <b>62 points</b> from two tiles.', 'ZA'],
    ['Look for the X spots', 'X makes AX, EX, OX, XI, XU. Almost any vowel next to a 3L is an X double-dip waiting to happen: 8 × 3 × 2 = <b>48+</b>.', 'OX']
  ],
  tw: [
    ['Red squares triple everything', 'A plain 5-letter word worth 10 becomes 30 on a 3W. Add a 2L or 3L inside it and it grows even more.', 'RED'],
    ['Watch the lanes', 'A 3W "lane" opens when a word sits near the edge. If you can reach a red square, it\'s usually the best move on the board.', 'LANE'],
    ['Hooks reach the red', 'Adding an S (or another hook) to a word that ends next to a 3W lets you play down the edge and score both words.', 'S']
  ],
  dd: [
    ['Double-double = ×4', 'Two 2W squares in one word multiply twice: <b>× 4</b>. The 2W squares on the 5th row/column (counting from the edge) are 7 apart, perfect for a 7-letter bingo.', 'QUAD'],
    ['Triple-triple = ×9', 'Two 3W squares in one word = <b>× 9</b>. An 8-letter word along the edge from corner to middle can score 150+. Rare, but legendary.', 'NINE'],
    ['Stack them', 'A 3L inside a 3W word: the tile is tripled, then the whole word is tripled. That\'s how 80-point moves happen.', 'MAX']
  ],
  para: [
    ['Play alongside', 'Put a word right next to another word so every tile makes a little 2-letter word too. You score every one of them.', 'OXEN'],
    ['Why twos matter', 'Parallel plays only work if you know your two-letter words. That\'s the next chapter, and it\'s the #1 habit of top players.', 'TWO'],
    ['Small tiles, big points', 'A 3-letter word laid flat over another can score 25–40 because each letter counts twice.', 'FEZ']
  ],
  hooks: [
    ['A hook is one extra letter', 'Adding a letter to the front or back of a word makes a new word: <b>A</b>+XE = AXE, OX+<b>O</b> = OXO.', 'AXE'],
    ['Hooks score twice', 'Your hook letter counts in the old word AND your new word. Big hook + premium square = huge.', 'HOOK'],
    ['Know them, block them', 'If a word on the board takes an S hook next to a red square, use it, or block it before your opponent does.', 'S']
  ],
  bingo: [
    ['Use all 7 = +50', 'Playing all 7 tiles in one turn earns a <b>50-point bonus</b>. Champions bingo 1–3 times a game. It\'s the biggest single skill.', 'BINGO'],
    ['The magic letters', 'Letters in <b>SATIRE</b>, <b>RETAIN</b> and <b>TISANE</b> combine with almost anything. Keep them; bingos follow.', 'SATIRE'],
    ['Learn stems & common bingos', 'A stem is 6 letters that make a word with many 7th letters. Then learn the most likely 7-letter racks. That\'s how experts "see" bingos instantly.', 'RETINA']
  ],
  rack: [
    ['Your leave matters', 'The tiles you keep (your "leave") decide next turn. Keep S, blanks and friendly letters like E R S T A I N L. Score 3 fewer points to keep a great leave.', 'LEAVE'],
    ['Balance', 'Aim for about <b>3 vowels and 4 consonants</b>. Too many of either makes words hard to find.', 'EAT'],
    ['Ditch duplicates', 'Two U\'s, two V\'s, three I\'s: play them off early. Duplicates block bingos.', 'UU']
  ],
  swap: [
    ['Swapping is a real move', 'With a rack like I I U U V W Q, a 6-point play leaves you stuck. Swapping costs one turn but sets up big scores.', 'SWAP'],
    ['What to keep', 'Keep S, blank, and 2–3 good bingo letters (like E R S or A I N). Throw back the rest.', 'ERS'],
    ['When NOT to swap', 'If you can score 20+ and keep a decent leave, play. Swaps need 7+ tiles in the bag.', 'PLAY']
  ],
  defense: [
    ['Don\'t give away red squares', 'Opening a lane to a 3W gives your opponent a gift. If you can\'t use it yourself, try not to open it.', 'SAFE'],
    ['Ahead? Close the board', 'When you\'re winning, block bingo lanes and keep the board tight.', 'SHUT'],
    ['Behind? Open it up', 'When you\'re losing, open lanes for bingos and big plays. You need chances.', 'OPEN']
  ],
  vision: [
    ['Scan in this order', 'Every turn: 1) Is there a bingo? 2) Can a heavy tile hit a 3L/3W or double-dip? 3) Parallel plays. 4) Hooks. Then pick the best score + leave.', 'SCAN'],
    ['Compare 3 moves', 'Don\'t play the first word you see. Find three, count them, then choose. The coach shows you how close you were.', 'BEST'],
    ['Track the tiles', 'Use the tile tracker. Knowing that both blanks and all four S\'s are gone changes everything.', 'TRACK']
  ],
  endgame: [
    ['Go out first', 'When the bag is empty, whoever uses all their tiles first gains the points left on the other rack (and they lose them). That can swing 20+ points.', 'OUT'],
    ['Count their tiles', 'When the bag is empty you know exactly what your opponent has. Block their best spot.', 'COUNT'],
    ['Dump the heavy tiles', 'Don\'t get stuck with Q or Z at the end. Play them early when the bag gets low.', 'Q']
  ],
  trules: [
    ['The clock', 'Tournament games give each player <b>25 minutes</b>. Going over costs <b>10 points per minute</b>, and 10 minutes over forfeits the game (WESPA rules). In Tournament mode here you have a 25-minute clock.', 'TIME'],
    ['Challenges', 'If you think a word is fake (a "phony"), challenge it. If it IS a phony, their move comes off. If it\'s real, the international norm is a <b>5-point penalty</b> to the challenger. Computer opponents bluff in Tournament mode!', 'PHONY'],
    ['Which dictionary?', 'International tournaments use <b>Collins Scrabble Words</b> (more words, like ZO, CH, QIN). North America uses the NWL list. This app uses the free ENABLE list + official twos; the "International twos" lesson covers the Collins extras.', 'WORD']
  ],
  tmind: [
    ['Study a little every day', 'Champions drill words daily: twos, threes, J Q X Z words, and top bingos. 15 minutes a day beats 3 hours on Sunday.', 'DAILY'],
    ['Review your games', 'After every game, open the move-by-move review. Each "best was …" is a lesson only you could get from that game.', 'LEARN'],
    ['Win by spread', 'In tournaments, ties are broken by points spread. Every point counts, even in a game you\'ve already won.', 'SPREAD']
  ],
  tapp: [
    ['Use the preview score', 'Phone apps show your score before you play. Slide the same tiles to 2–3 spots and compare, just like the bubble in this app.', 'TRY'],
    ['Shuffle often', 'Shuffling the rack helps your brain see new words. Champions shuffle constantly.', 'SHUFFLE'],
    ['Don\'t lean on boosters', 'Many apps sell hints and "word radar" boosters. Use them to learn, then try to find the move yourself first. Real tournaments have none.', 'SKILL']
  ]
};
const TIPQ = {
  basics: [['Which tile is worth the most?', 'Z', ['E', 'S', 'K'], 'Z (and Q) are worth 10.'], ['What do you get for using all 7 tiles?', '+50 bonus', ['+7', '+25', 'Nothing'], 'A bingo earns 50 extra points.'], ['How much is X worth?', '8', ['4', '5', '10'], 'J and X are 8.']],
  squares: [['Which square triples the whole word?', '3W (red)', ['3L', '2W', '2L'], '3W triples the whole word.'], ['A 2L doubles…', 'one tile', ['the word', 'the next turn', 'all tiles'], 'Letter squares only touch the tile on them.'], ['Squares count…', 'only when first covered', ['every turn', 'twice', 'at the end'], 'After that they act like plain squares.']],
  tl: [['Z on 3L, making ZA across and ZA down. Score?', '62', ['33', '31', '44'], 'ZA = 10×3 + 1 = 31, twice = 62.'], ['Best square for your X?', 'A 3L where it makes two words', ['Any plain square', 'The centre', 'A 2L in one word'], 'The double-dip counts the tripled X twice.']],
  tw: [['A word worth 12 lands on a 3W. Score?', '36', ['24', '15', '12'], '12 × 3 = 36.'], ['Your opponent opened a 3W lane. You should…', 'Use it if you can', ['Ignore it', 'Always pass', 'Swap'], 'Lanes to red squares are usually the top move.']],
  dd: [['A word covering two 2W squares is multiplied by…', '4', ['2', '3', '6'], '2 × 2 = 4.'], ['Two 3W squares in one word multiply by…', '9', ['6', '3', '12'], '3 × 3 = 9.']],
  para: [['A parallel play scores…', 'every little word it makes', ['only the long word', 'half points', 'nothing extra'], 'Each new word made scores.'], ['Parallel plays need you to know…', 'two-letter words', ['long words', 'the bag', 'nothing'], 'Twos are the glue.']],
  hooks: [['OX + O = OXO. The O is a…', 'hook', ['bingo', 'blank', 'phony'], 'A hook extends a word by one letter.'], ['A hook letter scores in…', 'both words', ['one word', 'no words', 'only the old word'], 'It counts twice.']],
  bingo: [['Which rack is closest to a bingo?', 'AEINRST', ['QVWXAEI', 'UUUIIOA', 'BBCCDDF'], 'AEINRST makes RETAINS, NASTIER, RETINAS, STAINER and STEARIN.'], ['Bingo bonus?', '50', ['10', '25', '100'], 'Fifty points!']],
  rack: [['Which tile should you usually keep?', 'S', ['V', 'Q', 'U'], 'S hooks onto most words.'], ['A balanced rack has about…', '3 vowels, 4 consonants', ['6 vowels', '0 vowels', '7 consonants'], 'Balance keeps words flowing.']],
  swap: [['Rack: I I U U V W Q. Best idea?', 'Swap most of it', ['Play UV for 5', 'Pass', 'Keep everything'], 'A swap sets up much better turns.'], ['You need at least … tiles in the bag to swap.', '7', ['1', '3', '20'], 'Seven or more.']],
  defense: [['You\'re 80 ahead. You should…', 'Close the board', ['Open lanes', 'Swap', 'Resign'], 'Keep it tight when winning.'], ['You\'re 80 behind. You should…', 'Open the board', ['Close the board', 'Pass', 'Play tiny words'], 'You need bingo lanes.']],
  vision: [['First thing to look for each turn?', 'A bingo', ['The smallest word', 'Your score', 'A swap'], 'Bingos are worth the most.'], ['Before playing, find about…', '3 options', ['1 option', '20 options', 'none'], 'Compare a few.']],
  endgame: [['Bag empty, you go out first. You gain…', 'their leftover tile points', ['50', 'nothing', 'a turn'], 'Their leftovers come to you.'], ['Late in the game, play your Q…', 'early, before the bag empties', ['last', 'never', 'only on 3W'], 'Don\'t get stuck with it.']],
  trules: [['WESPA overtime penalty?', '10 points per minute', ['1 point per minute', 'Lose the game', 'None'], '10 per minute; 10 minutes over forfeits.'], ['Standard tournament clock per player?', '25 minutes', ['5 minutes', '1 hour', 'No clock'], '25 minutes is standard.'], ['You challenge a real word (international norm). You…', 'lose 5 points', ['lose your turn', 'win 5 points', 'nothing'], '5-point penalty per wrongly challenged word.']],
  tmind: [['Best way to improve?', 'A little study every day', ['Only play', 'Study once a month', 'Use boosters'], 'Daily practice builds memory.'], ['Tournament ties are broken by…', 'points spread', ['coin toss', 'age', 'longest word'], 'Every point counts.']],
  tapp: [['Before tapping Play, you should…', 'try 2–3 spots and compare', ['play the first word', 'shuffle 10 times', 'buy a booster'], 'Use the preview score.'], ['Shuffling the rack helps you…', 'see new words', ['score more', 'skip turns', 'get new tiles'], 'Fresh order, fresh ideas.']]
};
// score-calculation questions (generated)
const CALCW = ['ZAP', 'JOB', 'QUIZ', 'FOX', 'HEX', 'JAW', 'WAX', 'ZEST', 'BOXY', 'JAZZ', 'QUAY', 'KIWI', 'FIZZ', 'JINX', 'YAK', 'VEX', 'ZONE', 'QUIT', 'MAZE', 'JOKE', 'OXEN', 'HAZY', 'JUMP', 'WHIZ', 'FLEX'];
function calcQ(hard) {
  const w = pick(CALCW), L = w.length, prem = new Array(L).fill('');
  const li = Math.random() * L | 0; prem[li] = pick(['DL', 'TL', 'TL']);
  if (hard || Math.random() < .6) { let wi; do { wi = Math.random() * L | 0; } while (wi === li); prem[wi] = hard ? pick(['TW', 'DW', 'TW']) : pick(['DW', 'TW']); }
  let sum = 0, wm = 1; const parts = [];
  [...w].forEach((c, k) => { const v = WP.tileVal(c), p = prem[k]; const lm = p === 'DL' ? 2 : p === 'TL' ? 3 : 1; sum += v * lm; parts.push(lm > 1 ? v + '×' + lm : '' + v); if (p === 'DW') wm *= 2; if (p === 'TW') wm *= 3; });
  const ans = sum * wm; const plain = wscore(w);
  const wrong = [...new Set([plain * wm, sum, ans + (wm > 1 ? sum : 2), ans - 3, plain + 10, ans + 6].filter(x => x !== ans && x > 0))].slice(0, 3);
  const why = '(' + parts.join(' + ') + ')' + (wm > 1 ? ' × ' + wm : '') + ' = ' + ans;
  return { t: 'calc', w, prem, ans: String(ans), opts: shuffle([String(ans), ...wrong.map(String)]), why };
}
VIEWS.map = function () {
  questRoll(); leagueSync();
  const l = LV(S.xp), from = LVX(l), to = LVX(l + 1), goal = S.goalDay === today() ? S.goalXp : 0, gp = Math.min(1, goal / S.goal);
  const nl = nextLesson(), cur = nl ? lessonIdx(nl.id) : -1, qs = todayQuests();
  const rk = rankOf(S.rating);
  let h = topbar() + '<div class="hero"><div class="ring" style="--p:' + gp + '">' + lexi(goal >= S.goal ? 'happy' : 'idle', 74, 'float') + '</div><div class="hi"><h1>' + greet() + ', ' + esc(S.name) + '!</h1><div class="mute">' + (goal >= S.goal ? 'Daily goal done ✓' : Math.max(0, S.goal - goal) + ' XP to today\'s goal') + '</div><div class="rk" style="color:' + rk[2] + '">' + ic('crown') + rk[1] + ' · ' + S.rating + '</div></div></div>' +
    '<div class="lvl"><b>Level ' + l + '</b><div class="bar"><i style="width:' + ((S.xp - from) / (to - from) * 100) + '%"></i></div><span class="mute sm">' + (to - S.xp) + ' XP</span></div>';
  if (S.spinDay !== today()) h += '<button class="card feat" id="spincard"><span class="ti">' + ic('star') + '</span><span><b>Your daily spin is ready!</b><br><span class="mute sm">Coins, hints, freezes, double XP</span></span></button>';
  h += '<button class="card feat2" data-go="drill" data-arg="sadaily"><span class="ti">' + ic('target') + '</span><span><b>Daily Score Attack</b><br><span class="mute sm">' + (S.saDay === today() ? 'Done today: ' + S.saDaily + '% of max. Beat it tomorrow!' : '5 boards, random letters. How close to the max can you get?') + '</span></span></button>';
  if (S.game && !S.game.over && !S.game.tour && !S.game.sa) h += '<button class="card resume" data-go="game">' + ic('play') + '<span><b>Continue your game</b><br><span class="mute sm">You ' + S.game.sc[0] + ' – ' + S.game.sc[1] + ' ' + esc(BOTS[S.game.bot][0]) + '</span></span></button>';
  h += '<div class="card quests"><div class="qh"><b>Daily quests</b><span class="mute sm">new tomorrow</span></div>' + qs.map(q => { const c = Math.min(q[2], S.q.c[q[0]] || 0), dn = c >= q[2], cl = S.q.claimed[q[0]]; return '<div class="qrow' + (cl ? ' cl' : '') + '"><span class="qi">' + ic(cl ? 'check' : dn ? 'gift' : 'target') + '</span><span class="qt">' + q[1] + '<div class="bar sm"><i style="width:' + (c / q[2] * 100) + '%"></i></div></span>' + (cl ? '<span class="mute sm">done</span>' : dn ? '<button class="btn gold mini" data-claim="' + q[0] + '">Claim</button>' : '<span class="mute sm">' + c + '/' + q[2] + '</span>') + '</div>'; }).join('') + '</div>';
  h += installCard();
  // path
  h += '<div class="path">';
  UNITS.forEach((u, ui) => {
    const dn = u.lessons.filter(x => S.done[x.id]).length;
    h += '<div class="world" style="--wc:' + u.col + '"><span class="wn">WORLD ' + (ui + 1) + '</span><b>' + u.title + '</b><span class="wp">' + dn + '/' + u.lessons.length + '</span></div>';
    u.lessons.forEach((ls, k) => {
      const i = lessonIdx(ls.id), un = lessonUnlocked(i), d = S.done[ls.id], off = [0, 1, 2, 1, 0, -1, -2, -1][(i) % 8];
      const letter = ls.kind === 'sa' ? '★' : ls.kind === 'twos' ? ls.words[0][0] : ls.kind === 'power' ? ls.L : ls.kind === 'stem' ? ls.stem.stem[0] : ls.kind === 'qnou' ? 'Q' : (ls.title.match(/[A-Z]/) || ['W'])[0];
      h += '<div class="nrow" style="--off:' + off + '">' + (i === cur ? '<span class="here">START</span>' : '') + '<button class="node' + (d ? ' done' : '') + (un ? '' : ' lock') + (i === cur ? ' cur' : '') + '" style="--wc:' + u.col + '" ' + (un ? 'data-lesson="' + ls.id + '"' : '') + ' aria-label="' + esc(ls.title) + '">' + (d ? ic('check') : un ? '<span>' + letter + '</span>' : ic('lock')) + (d && (S.hi[ls.id] || 0) >= 100 ? '<i class="crown">' + ic('crown') + '</i>' : '') + '</button><span class="nl">' + ls.title + '</span></div>';
    });
    const allDone = u.lessons.every(x => S.done[x.id]), open = S.done['chest_' + u.id];
    h += '<div class="nrow" style="--off:0"><button class="chest' + (allDone ? (open ? ' open' : ' ready') : '') + '" ' + (allDone && !open ? 'data-chest="' + u.id + '"' : '') + ' aria-label="Treasure chest">' + ic('gift') + '</button><span class="nl">' + (open ? 'Opened' : allDone ? 'Open your chest!' : 'Chapter chest') + '</span></div>';
  });
  h += '<div class="finish">' + ic('trophy') + '<b>Tournament champion</b><span class="mute sm">Finish the Journey, then win the World Championship in Play</span></div></div>';
  $('#app').innerHTML = h;
  $$('[data-lesson]').forEach(b => b.onclick = () => { snd.tap(); go('lesson', b.dataset.lesson); });
  $$('[data-claim]').forEach(b => b.onclick = () => { const k = b.dataset.claim; if (S.q.claimed[k]) return; S.q.claimed[k] = 1; addCoins(15, b); addXP(10); snd.coin(); if (todayQuests().every(q => S.q.claimed[q[0]]) && !S.q.bonus) { S.q.bonus = true; S.hintTok++; addCoins(40); setTimeout(() => { confetti(120); toast(ic('gift') + ' All quests done! +40 coins and a hint token'); }, 400); } save(); setTimeout(() => { if (view === 'map' && !$('.sheet,.over')) go('map'); }, 900); });
  $$('[data-chest]').forEach(b => b.onclick = () => openChest(b.dataset.chest));
  const sc = $('#spincard'); if (sc) sc.onclick = spinSheet;
  bindInstall();
  const c = $('.node.cur'); if (c && S.done.basics) setTimeout(() => { if (view === 'map') c.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 250);
  dailyCalendar();
};
function greet() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
function openChest(id) {
  if (S.done['chest_' + id]) return; S.done['chest_' + id] = 1; const coins = 50 + (Math.random() * 50 | 0); S.coins += coins; S.hintTok++; save(); snd.bingo(); confetti(200);
  const d = document.createElement('div'); d.className = 'over'; d.innerHTML = '<div><div class="rays"><div class="bigchest">' + ic('gift') + '</div></div><h1 class="huge">Chapter complete!</h1><div class="rew"><span>' + ic('coin') + '+' + coins + '</span><span>' + ic('bulb') + '+1 hint token</span></div><button class="btn gold">Amazing</button></div>';
  document.body.appendChild(d); $('button', d).onclick = () => { d.remove(); go('map'); };
}
// 7-day login calendar, once a day
function dailyCalendar() {
  const t = today(); if (S.cal.day === t || !S.onboard) return;
  const g = S.cal.day ? dayDiff(S.cal.day, t) : 99; S.cal.n = g === 1 ? (S.cal.n % 7) + 1 : 1; S.cal.day = t;
  const rew = [20, 25, 30, 40, 50, 60, 'chest']; const n = S.cal.n; const r = rew[n - 1];
  if (r === 'chest') { S.coins += 120; S.hintTok += 2; S.freeze = Math.min(3, S.freeze + 1); } else S.coins += r; save();
  setTimeout(() => {
    if (view !== 'map') return;
    sheet('<h2>Daily reward</h2><p class="mute">Come back every day. Day 7 is a big chest!</p><div class="cal">' + rew.map((x, k) => '<div class="cd' + (k + 1 < n ? ' got' : k + 1 === n ? ' now' : '') + '"><span>Day ' + (k + 1) + '</span>' + (x === 'chest' ? ic('gift') : ic('coin')) + '<b>' + (x === 'chest' ? 'Chest' : x) + '</b></div>').join('') + '</div><button class="btn gold" data-close>Collect ' + (r === 'chest' ? '120 coins, 2 hints & a freeze' : r + ' coins') + '</button>', null, 'reward');
    snd.coin(); updTop();
  }, 500);
}
// ---------- lesson builder ----------
function buildLesson(l) {
  const study = [], qs = [];
  const yn = (w, real, why, stem) => ({ t: 'yn', w, real, why, stem: !!stem });
  const mc = (q, ans, wrong, why, sub) => ({ t: 'mc', q, ans, opts: shuffle([ans, ...wrong]), why, sub });
  if (l.kind === 'tips') { TIPS[l.tips].forEach(t => study.push({ t: 'tip', h: t[0], b: t[1], w: t[2] })); TIPQ[l.tips].forEach(e => qs.push(mc(e[0], e[1], e[2], e[3]))); if (['squares', 'tl', 'tw', 'dd'].includes(l.tips)) for (let k = 0; k < 3; k++) qs.push(calcQ(l.tips !== 'squares')); }
  if (l.kind === 'calc') { study.push({ t: 'tip', h: 'Count it out', b: 'Multiply letters on 2L/3L first, add everything, then multiply by 2W/3W. Example: <b>FOX</b> with X on 3L = 4 + 1 + 24 = <b>29</b>. If the F was on a 2W too: 29 × 2 = <b>58</b>.', w: 'FOX' }); for (let k = 0; k < 8; k++) qs.push(calcQ(l.hard)); }
  if (l.kind === 'twos') {
    l.words.forEach(w => study.push({ t: 'word', w, m: DRILLS.mean[w] }));
    const phon = shuffle(DRILLS.phony2.filter(p => l.words.some(w => w[0] === p[0] || w[1] === p[1]))).slice(0, 5);
    shuffle(l.words).slice(0, 6).forEach(w => qs.push(yn(w, true, w + ' means "' + DRILLS.mean[w] + '".')));
    phon.forEach(p => qs.push(yn(p, false, p + ' is not a word. Watch out for it!')));
    shuffle(l.words).slice(0, 3).forEach(w => qs.push(mc('Which word means "' + DRILLS.mean[w] + '"?', w, shuffle(TWO.filter(x => x !== w && (x[0] === w[0] || x[1] === w[1]))).slice(0, 3), w + ' = ' + DRILLS.mean[w] + '.')));
  }
  if (l.kind === 'collins') {
    study.push({ t: 'tip', h: 'International (Collins) twos', b: 'In Collins-based tournaments and many phone apps outside the USA, these extra twos are valid too. In this app\'s games they are NOT accepted.', w: 'ZO' });
    DRILLS.collins2.forEach(w => study.push({ t: 'word', w, m: 'Collins only' }));
    shuffle(DRILLS.collins2).slice(0, 6).forEach(w => qs.push(mc('Which of these is a Collins-only two?', w, shuffle(DRILLS.phony2.filter(p => !DRILLS.collins2.includes(p))).slice(0, 3), w + ' is valid in Collins.')));
  }
  if (l.kind === 'power') {
    const ws = shuffle(DRILLS.power3[l.L]).slice(0, 10), ws4 = shuffle(DRILLS.power4[l.L]).slice(0, 4);
    ws.concat(ws4).forEach(w => study.push({ t: 'word', w, m: wscore(w) + ' points before bonuses' }));
    ws.slice(0, 6).forEach(w => { const ph = phonyOf(w, 3); if (ph.length === 3) qs.push(mc('Which one is a real word?', w, ph, w + ' is worth ' + wscore(w) + ' points before bonuses.')); });
    ws.slice(6).concat(ws4).forEach(w => qs.push({ t: 'build', w, why: w + ' uses the ' + l.L + ' for ' + wscore(w) + ' points.' }));
    phonyOf(ws[0], 2).forEach(p => qs.push(yn(p, false, p + ' is not a word.')));
  }
  if (l.kind === 'qnou') {
    const ws = DRILLS.qnou.filter(w => w.length <= 6).slice(0, 14); ws.forEach(w => study.push({ t: 'word', w, m: 'Q with no U' }));
    shuffle(ws).slice(0, 6).forEach(w => { const ph = phonyOf(w, 3); if (ph.length === 3) qs.push(mc('Which one is a real word?', w, ph, w + ' plays the Q without a U.')); });
    shuffle(ws.filter(w => w.length <= 5)).slice(0, 4).forEach(w => qs.push({ t: 'build', w, why: w + ' is a Q-without-U word.' }));
  }
  if (l.kind === 'hooks') {
    const list = shuffle(TWO.filter(w => DRILLS.hook2[w][l.side].length >= 2)).slice(0, 10);
    list.forEach(w => study.push({ t: 'hook', w, hk: DRILLS.hook2[w][l.side], side: l.side }));
    list.slice(0, 5).forEach(w => { const hk = DRILLS.hook2[w][l.side]; const a = pick(hk); const wrong = shuffle('ABCDEFGHIJKLMNOPRSTUVWY'.split('').filter(c => !hk.includes(c))).slice(0, 3); qs.push(mc('Which letter can go ' + (l.side ? 'after' : 'in front of') + ' ' + w + '?', a, wrong, (l.side ? w + a : a + w) + ' is a word. ' + w + ' takes: ' + hk.join(' '), w)); });
    list.slice(5, 9).forEach(w => qs.push({ t: 'tap', w, hk: DRILLS.hook2[w][l.side], side: l.side, why: w + ' takes: ' + DRILLS.hook2[w][l.side].join(' ') }));
  }
  if (l.kind === 'shook') {
    const list = shuffle(DRILLS.threes.filter(w => /[JQXZKVWFHY]/.test(w))).slice(0, 12);
    list.forEach(w => study.push({ t: 'word', w, m: DRILLS.hook3[w][1].includes('S') ? 'takes an S: ' + w + 'S' : 'no S hook!' }));
    list.forEach(w => qs.push(yn(w + 'S', DRILLS.hook3[w][1].includes('S'), DRILLS.hook3[w][1].includes('S') ? w + 'S is good.' : w + 'S is not a word.')));
  }
  if (l.kind === 'stem') {
    const s = l.stem; study.push({ t: 'tip', h: 'Stem: ' + s.stem, b: 'Add one of these letters to <b>' + s.stem + '</b> and you have a 7-letter bingo:<br><b class="ltrs">' + s.hits.map(h => h[0]).join(' ') + '</b>', w: s.stem });
    shuffle(s.hits).slice(0, 8).forEach(h => study.push({ t: 'word', w: h[1][0], m: s.stem + ' + ' + h[0] }));
    shuffle(s.hits).slice(0, 6).forEach(h => qs.push({ t: 'build', w: h[1][0], alt: h[1], why: s.stem + ' + ' + h[0] + ' = ' + h[1].join(', ') }));
    const no = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => !s.hits.some(h => h[0] === c));
    shuffle(no).slice(0, 2).forEach(c => qs.push(yn(s.stem + ' + ' + c, false, 'No 7-letter word: ' + s.stem + ' does not take ' + c + '.', true)));
    shuffle(s.hits).slice(0, 2).forEach(h => qs.push(yn(s.stem + ' + ' + h[0], true, s.stem + ' + ' + h[0] + ' = ' + h[1].join(', '), true)));
  }
  if (l.kind === 'b7') {
    const set = DRILLS.bingo7.slice(l.from, l.from + 40); const pickd = shuffle(set).slice(0, 10);
    study.push({ t: 'tip', h: 'The most likely bingos', b: 'These racks come up most often in real games. Learn to spot them instantly and you\'ll bingo far more often.', w: 'BINGO' });
    pickd.forEach(x => study.push({ t: 'word', w: x[1][0], m: x[1].length > 1 ? 'also: ' + x[1].slice(1, 4).join(', ') : 'rack ' + x[0] }));
    pickd.slice(0, 8).forEach(x => qs.push({ t: 'build', w: x[1][0], alt: x[1], why: x[0] + ' = ' + x[1].join(', ') }));
  }
  if (l.kind === 'vowel') {
    const ws = shuffle(DRILLS.vowel).slice(0, 12); ws.forEach(w => study.push({ t: 'word', w, m: 'uses ' + [...w].filter(c => VOW.includes(c)).length + ' vowels' }));
    ws.slice(0, 6).forEach(w => { const ph = phonyOf(w, 3); if (ph.length === 3) qs.push(mc('Which one is a real word?', w, ph, w + ' gets rid of vowels.')); });
    ws.slice(6, 10).forEach(w => qs.push({ t: 'build', w, why: w + ' dumps vowels from your rack.' }));
  }
  return { study, qs: shuffle(qs).slice(0, 12) };
}
// ---------- quiz engine (lessons + mistake review) ----------
function runQuiz(title, L, onDone, opts) {
  opts = opts || {}; const myAlive = alive;
  let p = 0, queue = L.qs.map(q => ({ q, retry: false })), done = 0, first = 0, total = L.qs.length, combo = 0, best = 0, t0 = Date.now(), xpGot = 0;
  const head = pct => '<div class="qtop"><button class="iconbtn" id="qx" aria-label="Close">' + ic('x') + '</button><div class="qbar"><i style="width:' + pct + '%"></i></div>' + (combo >= 3 ? '<span class="pill fire">' + ic('fire') + combo + '</span>' : '') + '</div>';
  const bindX = () => { const x = $('#qx'); if (x) x.onclick = () => { if (done === 0 || confirm('Leave the lesson? Progress in this lesson will be lost.')) go(opts.back || 'map'); }; };
  function study() {
    if (alive !== myAlive) return;
    const c = L.study[p]; if (!c) return nextQ();
    let body = ''; let n = 1;
    if (c.t === 'tip') body = '<div class="tipcard">' + (c.w ? wordH(c.w, 'sm') : '') + '<h2>' + c.h + '</h2><p>' + c.b + '</p></div>';
    else if (c.t === 'hook') body = '<div class="tipcard center">' + wordH(c.w) + '<p class="mute">' + (c.side ? 'Letters that go after:' : 'Letters that go in front:') + '</p><div class="chips c">' + c.hk.map(h => '<span class="chip big">' + (c.side ? c.w + '<b class="hk">' + h + '</b>' : '<b class="hk">' + h + '</b>' + c.w) + '</span>').join('') + '</div></div>';
    else if (c.t === 'word') { const grp = []; let k = p; while (k < L.study.length && L.study[k].t === 'word' && grp.length < 6) grp.push(L.study[k++]); n = grp.length; body = '<div class="tipcard list">' + grp.map(g => '<div class="wl">' + wordH(g.w, 'sm') + '<span>' + esc(g.m) + '</span></div>').join('') + '</div>'; }
    $('#app').innerHTML = head(p / Math.max(1, L.study.length) * 25) + '<div class="qwrap">' + lexiSays(c.t === 'tip' ? pick(['Here\'s a pro secret…', 'Listen to this one!', 'Champions know this:']) : c.t === 'word' ? 'Read these out loud. Your brain remembers better!' : 'Learn these hooks:', 'happy', 56) + body + '<button class="btn" id="nx">' + (p + n >= L.study.length ? 'Start the quiz' : 'Next') + '</button></div>';
    bindX(); $('#nx').onclick = () => { snd.tap(); p += n; study(); };
  }
  function nextQ() {
    if (alive !== myAlive) return;
    if (!queue.length) return fin();
    const it = queue.shift(), q = it.q; let body = '', prompt = '';
    const tag = it.retry ? '<span class="tag">Try again</span>' : '';
    if (q.t === 'yn') { prompt = q.stem ? 'Can you make a 7-letter word?' : 'Is this a real word?'; body = '<div class="qcard">' + tag + (q.stem ? '<div class="q">' + q.w + '</div>' : wordH(q.w)) + '</div><div class="opts yn"><button class="opt" data-a="1">' + ic('check') + ' Yes</button><button class="opt" data-a="0">' + ic('x') + ' No</button></div>'; }
    else if (q.t === 'mc') { prompt = q.q; body = '<div class="qcard">' + tag + (q.sub ? wordH(q.sub, 'sm') : '') + '</div><div class="opts">' + q.opts.map(o => '<button class="opt' + (o.length > 14 ? ' long' : '') + '" data-a="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>'; }
    else if (q.t === 'calc') { prompt = 'How many points does this score?'; body = '<div class="qcard">' + tag + '<div class="calcw">' + [...q.w].map((c, k) => '<div class="cw">' + tileH(c) + '<span class="pmk ' + (q.prem[k] || 'none') + '">' + (q.prem[k] ? PLAB[q.prem[k]] : '') + '</span></div>').join('') + '</div></div><div class="opts">' + q.opts.map(o => '<button class="opt" data-a="' + o + '">' + o + '</button>').join('') + '</div>'; }
    else if (q.t === 'rack') { prompt = q.q; body = '<div class="qcard">' + tag + '<div class="word c">' + q.rack.map(c => tileH(c)).join('') + '</div><span class="mute sm">Your letters</span></div><div class="opts">' + q.opts.map(o => '<button class="opt" data-a="' + o + '">' + o + '</button>').join('') + '</div>'; }
    else if (q.t === 'build') { prompt = 'Unscramble the tiles into a word'; body = '<div class="qcard">' + tag + '<div class="build" id="bd"></div><div class="pool" id="pl"></div></div><div class="row"><button class="btn ghost" id="clr">Clear</button><button class="btn ghost" id="giveup">Show me</button></div>'; }
    else if (q.t === 'tap') { prompt = 'Tap every letter that can go ' + (q.side ? 'after ' : 'in front of ') + q.w; body = '<div class="qcard">' + tag + wordH(q.w) + '<div class="letters tap">' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => '<button data-l="' + c + '">' + c + '</button>').join('') + '</div></div><button class="btn" id="tapok">Check</button>'; }
    $('#app').innerHTML = head(25 + done / total * 75) + '<div class="qwrap"><div class="qh2">' + lexi('idle', 46) + '<div class="qtext">' + prompt + '</div>' + (combo >= 5 ? '<span class="mult">' + (combo >= 10 ? '3' : '2') + '× XP</span>' : '') + '</div>' + body + '</div>';
    bindX();
    const answer = (right, el) => {
      $$('.opt').forEach(o => o.disabled = true);
      if (right) { done++; if (!it.retry) first++; combo++; best = Math.max(best, combo); snd.ok(Math.min(combo, 8)); buzz(12); flash(true); if (el) el.classList.add('ok'); const xp = (it.retry ? 2 : 5) * (combo >= 10 ? 3 : combo >= 5 ? 2 : 1); xpGot += xp; addXP(xp, el || $('.qcard')); quest('right'); if ([3, 5, 8, 12].includes(combo)) { toast(ic('fire') + ' ' + combo + ' in a row!'); confetti(50, 0.3); if (combo >= 5) addCoins(5); } if (Math.random() < 0.08) { addCoins(5, el || $('.qcard')); snd.coin(); } }
      else { if (combo >= 3) toast('Combo lost, keep going!'); combo = 0; snd.bad(); flash(false); buzz([30, 30, 30]); if (el) el.classList.add('bad'); queue.push({ q, retry: true }); if (!opts.review) { S.mist.push(q); if (S.mist.length > 60) S.mist.shift(); save(); } }
      if (q.t === 'mc' || q.t === 'calc' || q.t === 'rack') $$('.opt').forEach(o => { if (q.sc) o.innerHTML = o.dataset.a + '<small>' + q.sc[o.dataset.a] + ' pts</small>'; if (o.dataset.a === q.ans) o.classList.add('ok'); else if (o !== el) o.classList.add('dim'); });
      const f = document.createElement('div'); f.className = 'fb ' + (right ? 'good' : 'bad');
      f.innerHTML = '<div class="fbh">' + lexi(right ? 'happy' : 'sad', 48) + '<h3>' + (right ? pick(['Correct!', 'Yes!', 'Brilliant!', 'Spot on!', 'Prodigy!']) : 'Not quite') + '</h3></div><p>' + (q.why || '') + (right ? '' : ' <span class="mute">It\'ll come back at the end.</span>') + '</p><button class="btn ' + (right ? 'green' : '') + '" id="cont">Continue</button>';
      document.body.appendChild(f); $('#cont').onclick = () => { f.remove(); snd.tap(); nextQ(); };
    };
    if (q.t === 'yn') $$('.opt').forEach(o => o.onclick = () => answer((o.dataset.a === '1') === q.real, o));
    if (q.t === 'mc' || q.t === 'calc' || q.t === 'rack') $$('.opt').forEach(o => o.onclick = () => answer(o.dataset.a === q.ans, o));
    if (q.t === 'tap') { const on = new Set(); $$('.letters.tap button').forEach(b => b.onclick = () => { const L2 = b.dataset.l; on.has(L2) ? on.delete(L2) : on.add(L2); b.classList.toggle('on'); snd.tap(); }); $('#tapok').onclick = () => { $('#tapok').disabled = true; const ok = q.hk.length === on.size && q.hk.every(x => on.has(x)); $$('.letters.tap button').forEach(b => { const L2 = b.dataset.l; b.disabled = true; if (q.hk.includes(L2)) b.classList.add(on.has(L2) ? 'ok' : 'miss'); else if (on.has(L2)) b.classList.add('bad'); }); answer(ok, $('.qcard')); }; }
    if (q.t === 'build') {
      const letters = shuffle([...q.w]); let tries = 0; if (letters.join('') === q.w && q.w.length > 2) letters.reverse();
      const used = []; let fin2 = false;
      const draw = () => { if (!$('#bd') || fin2) return; $('#bd').innerHTML = used.map(k => tileH(letters[k])).join('') + [...Array(q.w.length - used.length)].map(() => '<span class="slot"></span>').join(''); $('#pl').innerHTML = letters.map((c, k) => '<button data-k="' + k + '">' + tileH(c, used.includes(k) ? 'used' : '') + '</button>').join('');
        $$('#pl [data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (used.includes(k) || fin2) return; used.push(k); snd.place(); draw(); if (used.length === q.w.length) { const w = used.map(i => letters[i]).join(''); const ok = w === q.w || (q.alt && q.alt.includes(w)) || WP.isWord(w); if (ok) { fin2 = true; answer(true, $('#bd')); } else { tries++; snd.bad(); $('#bd').classList.add('shake'); setTimeout(() => { used.length = 0; const bd = $('#bd'); if (bd) bd.classList.remove('shake'); draw(); }, 450); if (tries >= 2) toast('Tip: it starts with <b>' + q.w[0] + '</b>'); } } });
        $('#bd').onclick = () => { if (used.length && !fin2) { used.pop(); snd.pick(); draw(); } }; };
      draw(); $('#clr').onclick = () => { used.length = 0; draw(); }; $('#giveup').onclick = () => { if (fin2) return; fin2 = true; $('#bd').innerHTML = wordH(q.w); answer(false, null); };
    }
  }
  function fin() { onDone({ first, total, best, secs: Math.round((Date.now() - t0) / 1000), xpGot }); }
  if (L.study.length) study(); else nextQ();
}
VIEWS.lesson = function (id) {
  if (String(id).startsWith('L_')) return letterLesson(id.slice(2));
  const l = LESSONS.find(x => x.id === id); if (!l) return go('map');
  if (l.kind === 'sa') return startScoreAttack(false, l.id);
  runQuiz(l.title, buildLesson(l), r => {
    const wasDone = !!S.done[l.id]; S.done[l.id] = 1; activity(); quest('lesson');
    const acc = r.total ? Math.round(r.first / r.total * 100) : 100; if (acc > (S.hi[l.id] || 0)) S.hi[l.id] = acc;
    const xp = wasDone ? 10 : 25, coins = wasDone ? 3 : acc === 100 ? 20 : 10;
    const u = UNITS.find(x => x.id === l.unitId); if (u.badge && u.lessons.every(x => S.done[x.id])) badge(u.badge);
    save(); snd.win(); confetti(acc === 100 ? 220 : 130);
    const nl = nextLesson();
    $('#app').innerHTML = '<div class="finish-s"><div class="rays">' + lexi('happy', 130, 'hop') + '</div><p class="kick">LESSON COMPLETE</p><h1 class="huge">' + (acc === 100 ? 'Flawless!' : acc >= 80 ? 'Wonderful!' : 'Well done!') + '</h1>' +
      '<div class="stat"><div><b id="xpb">+' + xp + '</b><span>XP</span></div><div><b>' + acc + '%</b><span>first try</span></div><div><b>' + Math.floor(r.secs / 60) + ':' + String(r.secs % 60).padStart(2, '0') + '</b><span>time</span></div></div>' +
      '<div class="rew"><span>' + ic('coin') + '+' + coins + '</span>' + (r.best >= 5 ? '<span>' + ic('fire') + 'best combo ' + r.best + '</span>' : '') + (acc === 100 ? '<span>' + ic('crown') + 'crown earned</span>' : '') + '</div>' +
      (nl ? '<button class="btn" id="nl">Next: ' + esc(nl.title) + '</button>' : '') + '<button class="btn gold" data-go="play">Use it in a game</button><button class="btn ghost" data-go="map">Back to the map</button></div>';
    addXP(xp, $('#xpb')); addCoins(coins);
    const b = $('#nl'); if (b) b.onclick = () => go('lesson', nl.id);
  });
};
