#!/usr/bin/env python3
"""Build data for Word Prodigy:
 - data/dict.bin : minimized DAWG (Uint32 edges) of ENABLE (public domain) + the 2-letter words added since (OK, EW, QI, ZA etc.)
 - js/drills.js  : study sets (2s with meanings, Q-without-U, power-tile words, bingo stems, hooks, vowel dumps)
"""
import json, pathlib, struct, itertools, collections
ROOT = pathlib.Path(__file__).resolve().parent.parent
words = set(w.strip().upper() for w in (ROOT/'tools/enable1.txt').read_text().split() if w.strip().isalpha())
# The 2-letter words accepted in the North American list (NWL2020, 107 words). ENABLE lacks a few added later.
TWOS = "AA AB AD AE AG AH AI AL AM AN AR AS AT AW AX AY BA BE BI BO BY DA DE DO ED EF EH EL EM EN ER ES ET EW EX FA FE GI GO HA HE HI HM HO ID IF IN IS IT JO KA KI LA LI LO MA ME MI MM MO MU MY NA NE NO NU OD OE OF OH OI OK OM ON OP OR OS OW OX OY PA PE PI PO QI RE SH SI SO TA TE TI TO UH UM UN UP US UT WE WO XI XU YA YE YO ZA".split()
assert len(TWOS) == 107, len(TWOS)
# plurals/forms of the added twos that are standard
EXTRA = TWOS + "QIS ZAS KIS OKE".split()
for w in list(words):
    if len(w) == 2 and w not in TWOS: words.discard(w)   # keep 2s exactly the official 107
words |= set(EXTRA)
words = sorted(w for w in words if 2 <= len(w) <= 15)
print('words', len(words))

# ---- DAWG (Daciuk incremental minimization) ----
class Node:
    __slots__ = ('edges', 'final', 'id')
    _n = 0
    def __init__(self):
        self.edges = {}; self.final = False; self.id = Node._n; Node._n += 1
    def key(self):
        return (self.final,) + tuple((c, n.id) for c, n in sorted(self.edges.items()))
root = Node(); unchecked = []; minimized = {}; prev = ''
def minimize(down_to):
    for i in range(len(unchecked) - 1, down_to - 1, -1):
        parent, ch, child = unchecked[i]
        k = child.key()
        if k in minimized: parent.edges[ch] = minimized[k]
        else: minimized[k] = child
        unchecked.pop()
for w in words:
    cp = 0
    for a, b in zip(w, prev):
        if a != b: break
        cp += 1
    minimize(cp)
    node = root if not unchecked else unchecked[-1][2]
    for ch in w[cp:]:
        nxt = Node(); node.edges[ch] = nxt; unchecked.append((node, ch, nxt)); node = nxt
    node.final = True; prev = w
minimize(0)
# Serialise: edge u32 = letter(5) | finalAfter(1)<<5 | last(1)<<6 | child<<7 ; index 0 dummy, root edges at 1
order = {}; edges = [0]; queue = [root]
def place(n):
    if n.id in order or not n.edges: return
    order[n.id] = -1
pending = collections.deque([root]); start = {}
# BFS assign start indices
out_nodes = []
seen = set()
while pending:
    n = pending.popleft()
    if n.id in seen or not n.edges: continue
    seen.add(n.id); out_nodes.append(n)
    for c, ch in sorted(n.edges.items()): pending.append(ch)
idx = 1
for n in out_nodes:
    start[n.id] = idx; idx += len(n.edges)
buf = [0] * idx
for n in out_nodes:
    items = sorted(n.edges.items()); s = start[n.id]
    for k, (c, ch) in enumerate(items):
        v = (ord(c) - 65) | (int(ch.final) << 5) | (int(k == len(items) - 1) << 6) | ((start[ch.id] if ch.edges else 0) << 7)
        buf[s + k] = v
(ROOT/'data').mkdir(exist_ok=True)
(ROOT/"data/dict.bin").write_bytes(struct.pack('<%dI' % len(buf), *buf))
print('dawg edges', len(buf), 'bytes', len(buf) * 4)

W = set(words)
V = set('AEIOU')
# ---- study sets ----
MEAN = {'AA':'rough lava','AB':'stomach muscle','AD':'advert','AE':'one (Scots)','AG':'farming','AH':'sound of relief','AI':'three-toed sloth','AL':'East Indian tree','AM':'form of "be"','AN':'a / one','AR':'the letter R','AS':'like','AT':'in place','AW':'mild protest','AX':'axe','AY':'yes','BA':'eternal soul (Egyptian)','BE':'to exist','BI':'bisexual','BO':'pal, buddy','BY':'near','DA':'dad','DE':'of / from','DO':'musical note','ED':'education','EF':'the letter F','EH':'what?','EL':'elevated railway','EM':'printing measure','EN':'printing measure','ER':'hesitation sound','ES':'the letter S','ET':'ate (dialect)','EW':'yuck','EX':'former partner','FA':'musical note','FE':'Hebrew letter','GI':'judo outfit','GO':'to move / board game','HA':'laugh','HE':'male person','HI':'hello','HM':'thinking sound','HO':'call for attention','ID':'part of the mind','IF':'supposing','IN':'inside','IS':'form of "be"','IT':'that thing','JO':'sweetheart','KA':'spirit (Egyptian)','KI':'life force','LA':'musical note','LI':'Chinese unit of distance','LO':'look!','MA':'mother','ME':'myself','MI':'musical note','MM':'yummy sound','MO':'moment','MU':'Greek letter','MY':'belonging to me','NA':'no','NE':'born with the name','NO':'refusal','NU':'Greek letter','OD':'hypothetical force','OE':'whirlwind','OF':'belonging to','OH':'surprise','OI':'hey (British)','OK':'all right','OM':'mantra','ON':'atop','OP':'op art','OR':'either','OS':'bone','OW':'pain','OX':'bull','OY':'oh dear','PA':'father','PE':'Hebrew letter','PI':'Greek letter','PO':'chamber pot','QI':'life force','RE':'musical note','SH':'hush','SI':'musical note','SO':'therefore','TA':'thanks','TE':'musical note','TI':'musical note','TO':'toward','UH':'hesitation','UM':'hesitation','UN':'one','UP':'above','US':'we','UT':'musical note','WE':'us','WO':'woe','XI':'Greek letter','XU':'Vietnamese coin','YA':'you','YE':'you','YO':'hey','ZA':'pizza'}
assert set(MEAN) == set(TWOS)
qnou = sorted([w for w in W if 'Q' in w and 'QU' not in w and len(w) <= 7], key=lambda w: (len(w), w))
power = {L: sorted([w for w in W if L in w and len(w) == 3]) for L in 'JQXZ'}
power4 = {L: sorted([w for w in W if L in w and len(w) == 4 and sum(c in V for c in w) >= 2]) for L in 'JQXZ'}
def anag(letters):
    k = ''.join(sorted(letters))
    return sorted(w for w in BYK.get(k, []))
BYK = collections.defaultdict(list)
for w in W:
    if len(w) in (7, 8): BYK[''.join(sorted(w))].append(w)
stems = []
for st in ['SATIRE', 'RETINA', 'TISANE', 'SENIOR', 'ORIENT', 'ARSINE', 'ATONER', 'TONIER']:
    hits = []
    for L in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
        a = anag(st + L)
        if a: hits.append([L, a[:3]])
    stems.append({'stem': st, 'hits': hits})
def hooks(w):
    f = [L for L in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' if L + w in W]
    b = [L for L in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' if w + L in W]
    return f, b
hook2 = {w: hooks(w) for w in TWOS}
threes = sorted(w for w in W if len(w) == 3)
hook3 = {w: hooks(w) for w in threes}
vowel = sorted([w for w in W if 3 <= len(w) <= 5 and sum(c in V for c in w) >= len(w) - 1 and sum(c in V for c in w) >= 3], key=lambda w: (len(w), w))
# phony 2s: letter pairs not valid in either the US list or the international (Collins) list, so they're never "valid somewhere"
COLLINS_EXTRA_2 = set("CH DI EA EE FY GU IO JA KO KY NY OB OO OU ST UG UR YU ZE ZO".split())
phony2 = [a + b for a in 'ABCDEFGHIJKLMNOPRSTUWY' for b in 'ABCDEFGHIKLMNOPRSTUWY' if a + b not in W and a + b not in COLLINS_EXTRA_2]
# probability-ordered 7-letter bingos (how tournament players study)
from math import comb
DCOUNT=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ',[9,2,2,4,12,2,3,2,9,1,1,4,2,6,8,2,1,6,4,6,4,2,2,1,2,1]))
alpha=collections.defaultdict(list)
for w in W:
    if len(w)==7: alpha[''.join(sorted(w))].append(w)
def prob(a):
    p=1
    for L,k in collections.Counter(a).items(): p*=comb(DCOUNT[L],k)
    return p
top=sorted(alpha, key=lambda a:-prob(a))[:1400]
bingo7=[[a,sorted(alpha[a])] for a in top]
COLLINS2="CH DI EA EE FY GU IO JA KO KY NY OB OO OU ST UG UR YU ZE ZO".split()

# ---- Letter Lab: everyday power words per letter (hand-picked, filtered to valid) + pro lists ----
CUR = {
'A':'ZA AX JAB JAM JAW ZAP WAX FAX YAK HAZY QUAY ZEAL JAZZ','B':'BY BOX JAB JOB BIZ BOXY BUZZ JIBE BEVY ZEBU',
'C':'COZY CZAR COAX CHEF CHEW ZINC CRAZY PECK CHOW JUICY','D':'AD DO ED ID ZED ADZ JADE DOZE DAZE DOXY JUDO',
'E':'EX EH EM ZEE ZED HEX VEX KEY JET FEZ JOKE','F':'FA FE EF IF OF FAX FIX FOX FEZ FIZZ FUZZ FAZE',
'G':'GI GO AG GYM JAG JOG ZAG ZIG GAZE GLITZ','H':'AH EH HA HE HI HM HO OH SH UH HEX HAZY HAJ',
'I':'XI QI KI JIB FIX MIX ZIT WIZ QUIZ JINX','J':'JO JAB JAM JAW JOB JOT JOY HAJ RAJ TAJ JINX JOKE JUKE JUMP',
'K':'KA KI OK YAK KEY KEX WOK JOKE KIWI KUDZU','L':'LA LI LO AL EL LAX LOX LUX JOLLY ZEAL',
'M':'MM HM UM OM MAX MIX ZOOM JAM MAZE','N':'NA NE NO NU AN EN IN ON UN ZINC JINX NIX',
'O':'OX OY OH OW OK JO OXO ZOO BOX FOX JOY COZY','P':'PA PE PI PO OP UP PYX ZAP PIX POX JUMP',
'Q':'QI QAT QAID QOPH QUIZ QUAY QUIT AQUA FAQIR TRANQ','R':'AR ER OR RE RAJ REX CZAR ZERO',
'S':'AS ES IS OS US SH SIX SAX SEX QIS ZAS JOBS','T':'AT IT UT TA TI TO ET TE TAJ JOT ZIT TAX',
'U':'UH UM UN UP US UT MU NU XU QUIZ JUMP JUKE LUX TUX','V':'VEX VOW VOX VAV VIA EVE OVA VIZ',
'W':'AW OW WE WO WAX WOK JAW WIZ HOW','X':'AX EX OX XI XU BOX FOX WAX SIX MAX PYX ZAX OXY',
'Y':'AY BY MY OY YA YE YO YAK KEY GYM MYTH JOY','Z':'ZA ZAX ZAP ZED ZEE ZIT ZOO ADZ BIZ FEZ WIZ COZY'}
VALS=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ',[1,3,3,2,1,4,2,4,1,8,5,1,3,1,1,3,10,1,1,1,1,4,4,8,4,10]))
sc=lambda w:sum(VALS[c] for c in w)
letters={}
for L,ws in CUR.items():
    good=[w for w in ws.split() if w in W and L in w]; bad=[w for w in ws.split() if w not in W or L not in w]
    if bad: print('dropped',L,bad)
    twos=[w for w in TWOS if L in w]
    p3=sorted([w for w in W if len(w)==3 and L in w], key=lambda w:(-sc(w),w))[:10]
    p4=sorted([w for w in W if len(w)==4 and L in w], key=lambda w:(-sc(w),w))[:8]
    letters[L]={'cur':good,'twos':twos,'p3':p3,'p4':p4}
novow=sorted([w for w in W if 2<=len(w)<=6 and not any(c in 'AEIOU' for c in w)], key=lambda w:(len(w),w))

out = {'letters': letters, 'novow': novow, 'bingo7': bingo7, 'collins2': COLLINS2, 'twos': TWOS, 'mean': MEAN, 'qnou': qnou, 'power3': power, 'power4': power4, 'stems': stems,
       'hook2': hook2, 'hook3': hook3, 'threes': threes, 'vowel': vowel, 'phony2': phony2}
(ROOT/'js/drills.js').write_text('var DRILLS=' + json.dumps(out, separators=(',', ':')) + ';\n')
print('qnou', len(qnou), 'power3', {k: len(v) for k, v in power.items()}, 'threes', len(threes), 'vowel', len(vowel), 'phony2', len(phony2))
print('stems', [(s['stem'], ''.join(h[0] for h in s['hits'])) for s in stems])
