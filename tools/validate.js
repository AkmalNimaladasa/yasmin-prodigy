// Validates generated lesson content: builds every lesson 30 times and checks each question.
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const ctx = { console, Math, JSON, Set, Map, Array, String, Object, Date, Uint32Array, module: undefined };
vm.createContext(ctx);
const buf = fs.readFileSync(path.join(__dirname, '../data/dict.bin'));
const pre = 'var VIEWS={}, S={done:{},hi:{},mist:[]}; const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}; const pick=a=>a[Math.random()*a.length|0]; const PLAB={TW:"3W",DW:"2W",TL:"3L",DL:"2L"}; const esc=s=>String(s);';
vm.runInContext(R('js/engine.js').replace("typeof module !== 'undefined'", 'false').replace('G.WP = API', 'globalThis.WP = API') + '\n' + R('js/drills.js').replace('var DRILLS', 'globalThis.DRILLS') + '\n' + pre + R('js/learn.js') + '\n' + R('js/coach.js') + '\n;globalThis.__L={LESSONS,buildLesson:(l)=>buildLesson(l),buildLetter,calcQ,TIPS,TIPQ};', ctx);
ctx.WP.loadDict(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const { LESSONS, buildLesson, buildLetter } = ctx.__L;
const ALL = LESSONS.filter(l => l.kind !== 'sa').concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(L => ({ id: 'L_' + L, L }))); const WP = ctx.WP;
let fail = 0, n = 0; const err = (l, m) => { fail++; if (fail < 40) console.log('FAIL', l.id, m); };
const pos = [0, 0, 0, 0];
for (const l of ALL) {
  for (let rep = 0; rep < 30; rep++) {
    const L = l.L ? buildLetter(l.L) : buildLesson(l);
    if (!L.qs.length) err(l, 'no questions');
    if (l.kind !== 'calc' && !L.study.length) err(l, 'no study');
    for (const q of L.qs) {
      n++;
      if (q.t === 'rack') { const rk = q.rack.join(''); const fs = w => [...w].reduce((a, c) => a + WP.tileVal(c), 0) + (w.length === 7 ? 50 : 0); q.opts.forEach(o => { if (!WP.isWord(o) || fs(o) !== q.sc[o]) err(l, 'rack opt ' + o); const c = [...rk]; for (const ch of o) { const j = c.indexOf(ch); if (j < 0) err(l, 'rack letters ' + o + ' ' + rk); else c.splice(j, 1); } }); const mx = Math.max(...ctx.WP.anagrams(rk, 2).filter(w => !l.L || w.includes(l.L)).map(fs)); if (q.sc[q.ans] !== mx) err(l, 'rack not max ' + q.ans + ' ' + rk); if (q.opts.filter(o => q.sc[o] === mx).length !== 1) err(l, 'rack tie'); }
      if (q.t === 'mc' || q.t === 'calc' || q.t === 'rack') { if (q.opts.filter(o => o === q.ans).length !== 1) err(l, 'ans not exactly once ' + q.q + ' ' + q.opts); if (new Set(q.opts).size !== q.opts.length) err(l, 'dup opts ' + q.opts); if (q.opts.length < 3) err(l, 'few opts ' + q.opts); pos[q.opts.indexOf(q.ans)]++; }
      if (q.t === 'mc' && q.q === 'Which one is a real word?') { if (!WP.isWord(q.ans)) err(l, 'ans not word ' + q.ans); q.opts.filter(o => o !== q.ans).forEach(o => { if (WP.isWord(o)) err(l, 'distractor is word ' + o); }); }
      if (q.t === 'yn' && !q.stem) { if (WP.isWord(q.w) !== q.real) err(l, 'yn wrong ' + q.w + ' real=' + q.real); }
      if (q.t === 'build') { if (!WP.isWord(q.w)) err(l, 'build not word ' + q.w); (q.alt || []).forEach(a => { if (!WP.isWord(a) || [...a].sort().join('') !== [...q.w].sort().join('')) err(l, 'alt bad ' + a); }); }
      if (q.t === 'tap') { const real = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => WP.isWord(q.side ? q.w + c : c + q.w)); if (real.join('') !== q.hk.join('')) err(l, 'tap hooks ' + q.w + ' ' + q.hk + ' vs ' + real); }
      if (q.t === 'calc') { let s = 0, m = 1; [...q.w].forEach((c, k) => { const v = WP.tileVal(c), p = q.prem[k]; s += v * (p === 'DL' ? 2 : p === 'TL' ? 3 : 1); if (p === 'DW') m *= 2; if (p === 'TW') m *= 3; }); if (String(s * m) !== q.ans) err(l, 'calc ' + q.w); }
      if (q.t === 'mc' && /^Which letter can go/.test(q.q)) { const w = q.sub, after = /after/.test(q.q); q.opts.forEach(o => { const ok = WP.isWord(after ? w + o : o + w); if (ok !== (o === q.ans)) err(l, 'hook mc ' + w + ' ' + o); }); }
    }
  }
}
// stems: every listed hit is a real anagram
ctx.DRILLS.stems.forEach(s => s.hits.forEach(h => h[1].forEach(w => { if (!WP.isWord(w)) { fail++; console.log('stem bad', w); } })));
ctx.DRILLS.bingo7.forEach(b => b[1].forEach(w => { if (!WP.isWord(w) || [...w].sort().join('') !== b[0]) { fail++; console.log('b7 bad', w); } }));
ctx.DRILLS.collins2.forEach(w => { if (WP.isWord(w)) { fail++; console.log('collins2 valid in app dict?', w); } });
console.log('lessons', ALL.length, 'questions checked', n, 'answer positions', pos.join('/'));
console.log(fail ? 'FAILURES ' + fail : 'ALL OK'); process.exit(fail ? 1 : 0);
