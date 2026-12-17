#!/usr/bin/env python3
"""Build the Distribution 22 kV map layers from DCC's plan «ប្លង់បណ្តាញជាតិ(DP).pdf» (read only).

Output
  assets/dp-tiles/{z}/{col}_{row}.webp  image tiles of the plan, 512 px, levels 0..5 (0.125 .. 4 px per point);
                                         tiles with nothing drawn are not written (the map leaves them blank)
  js/services/data-dst-dp-text.js       DstDpText: every label of the plan with its box, for search and the detail card

Customer names are blanked: a word that is not a code, rating, brand or other technical term and that sits
next to a cabin / switchgear code is painted over with the colour around it, and is left out of the text file.
Needs poppler (pdftoppm, pdftotext) and Pillow.  Run: python3 tools/gen_dp_tiles.py  (--text-only: keep the tiles, redo the text file)
"""
import json, os, re, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF = os.path.join(ROOT, 'Doc/Study Requirements/នាយកដ្ឋានអាជីវកម្មចែកចាយ/DP/ប្លង់បណ្តាញជាតិ(DP).pdf')
OUT = os.path.join(ROOT, 'assets/dp-tiles')
JS = os.path.join(ROOT, 'js/services/data-dst-dp-text.js')
SIZE, TILE, LEVELS = 6624, 512, 6

# ── 1. words with their boxes ──
tmp = tempfile.mkdtemp()
subprocess.run(['pdftotext', '-bbox', PDF, os.path.join(tmp, 'w.html')], check=True)
raw = open(os.path.join(tmp, 'w.html'), encoding='utf-8').read()
words = [dict(x0=float(a), y0=float(b), x1=float(c), y1=float(d), t=t.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>'))
         for a, b, c, d, t in re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<', raw)]

CAB = re.compile(r'^(P|PT|PC|PK|PS|S|K)-?\d', re.I)
LBS = re.compile(r'^(LBS|LBSG|DS)\w*\d|^LBS', re.I)
FD = re.compile(r'^F\d{1,2}$')
AMP = re.compile(r'^\d+(\.\d+)?A$|^\d+A/\d+$', re.I)
BRAND = {'schnieder': 'Schneider', 'schneider': 'Schneider', 'abb': 'ABB', 'siemens': 'Siemens', 'siemen': 'Siemens', 'lucy': 'Lucy',
         'merlingerin': 'Merlin Gerin', 'merligerin': 'Merlin Gerin', 'areva': 'Areva', 'schneitec': 'Schneitec'}
EQUIP = {'fcl': 'FCL', 'fco': 'FCO', 'vt': 'VT', 'kwh': 'Kwh', 'ats': 'ATS', 'rmu': 'RMU', 'bank': 'Capacitor bank'}
TECH = re.compile(r'^\(?(GS|TR|CB|ARG|AR|DRC|EHH|KE|EK|RE|OP|BA|BAB|BH|VS|ATX|ATS|FCL|FCO|FIG|SCH|PEA|PR|SVR|KSE|LYP|B|E|D|C|G|M|I)[\w\-()/.]*\d|^(FCL|FCO|FIG|AR|ATS|NEC|RVAC|ABCD|Merlin|Gerin|Shnieder|\(ATS\)|\(AR\d+\))[\w\-()]*$|^[A-Za-z]+\+[A-Za-z]+$|^[\d.,/*()\-:x]+(A|MVA|MW|kV|KV|kVA|KVA|kVAR|K|m|sqmm|kv)?\)?$'
                  r'|^(X|O|CB|HV|MV|-MV|LV|DS|ABC|kV|Cable|Line\d*|Bus\w*|ONAN/?|ODAF|LA|Spare|Pad|TR|MVA|GS|LBS|PT|EDC|DCC|C|G|M|B|A|D|E|F|K|I|BS|BR|BC|EM|AL|LP-VT\(JICA\)|CT-VT|CT50A-VT|O/HL\.|MSL|FIG|O\.H|NR-8|Metering|Insulated|Switch|gear|Auxiliary|Solar\)?|\(From|Grid|Spare)$', re.I)

def kind(t):
    if CAB.match(t): return 'cab'
    if LBS.match(t): return 'lbs'
    if FD.match(t): return 'fd'
    if AMP.match(t): return 'amp'
    if t.lower() in BRAND: return 'brand'
    if t.lower() in EQUIP: return 'eq'
    if re.match(r'^TR\d', t, re.I): return 'tr'
    if re.match(r'^CB\d', t, re.I): return 'cb'
    if t.startswith('GS') or t.startswith('(GS'): return 'gs'
    if TECH.match(t) or len(t) <= 1: return 'tech'
    return 'name'

for w in words:
    w['k'] = kind(w['t']); w['cx'] = (w['x0'] + w['x1']) / 2; w['cy'] = (w['y0'] + w['y1']) / 2
codes = [w for w in words if w['k'] == 'cab']

def near(w, pool, r):
    best, bd = None, r
    for p in pool:
        d = max(abs(p['cx'] - w['cx']) - (p['x1'] - p['x0']) / 2, 0) + max(abs(p['cy'] - w['cy']) - (p['y1'] - p['y0']) / 2, 0)
        if d < bd: best, bd = p, d
    return best

# a name next to a cabin / switchgear code is a customer label → blank it
redact = [w for w in words if w['k'] == 'name' and near(w, codes, 14)]
print(f'{len(words)} words · {len(redact)} customer-name words blanked')
# the plan's title block (OPERATING DIAGRAM … PHNOM PENH AND KANDAL PROVINCE / FOR USE IN DCC, with its two frames), in points:
# ELMS shows its own card title, so the block is painted white and its words leave the search
HEADER = [(3046, 163.5, 3655, 206)]
inhdr = lambda w: any(x0 <= (w['x0'] + w['x1']) / 2 <= x1 and y0 <= (w['y0'] + w['y1']) / 2 <= y1 for x0, y0, x1, y1 in HEADER)

# ── 2. tiles ──
def fill(img, box):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    x0, y0 = max(0, x0 - 1), max(0, y0 - 1); x1, y1 = min(img.width - 1, x1 + 1), min(img.height - 1, y1 + 1)
    if x1 <= x0 or y1 <= y0: return
    # the colour of the label's own box: the commonest colour inside it (the letters are the minority)
    cols = img.crop((x0, y0, x1 + 1, y1 + 1)).getcolors(1 << 16) or [(1, (255, 255, 255))]
    img.paste(max(cols)[1], (x0, y0, x1 + 1, y1 + 1))

count = 0
for z in ([] if '--text-only' in sys.argv else range(LEVELS)):
    k = 0.125 * 2 ** z; full = int(SIZE * k); dpi = k * 72; n = (full + TILE - 1) // TILE
    os.makedirs(os.path.join(OUT, str(z)), exist_ok=True)
    for row in range(n):
        h = min(TILE, full - row * TILE)
        base = os.path.join(tmp, f's{z}_{row}')
        subprocess.run(['pdftoppm', '-r', str(dpi), '-x', '0', '-y', str(row * TILE), '-W', str(full), '-H', str(h), '-png', '-singlefile', PDF, base], check=True)
        img = Image.open(base + '.png').convert('RGB'); os.remove(base + '.png')
        for w in redact:
            box = (w['x0'] * k, w['y0'] * k - row * TILE, w['x1'] * k, w['y1'] * k - row * TILE)
            if box[3] >= 0 and box[1] <= h: fill(img, box)
        for x0, y0, x1, y1 in HEADER:
            a, b = int(y0 * k) - row * TILE, int(y1 * k + 1) - row * TILE
            if b >= 0 and a <= h: img.paste((255, 255, 255), (int(x0 * k), max(0, a), int(x1 * k + 1), min(h, b)))
        for col in range(n):
            t = img.crop((col * TILE, 0, min(full, col * TILE + TILE), h))
            lo, hi = t.convert('L').getextrema()
            if lo > 245: continue          # nothing drawn here
            t.save(os.path.join(OUT, str(z), f'{col}_{row}.webp'), 'WEBP', quality=82, method=4)
            count += 1
    print(f'level {z}: {n}×{n} grid, {dpi:.0f} dpi')
print(f'{count} tiles written')

# ── 3. text layer ──
gone = {id(w) for w in redact} | {id(w) for w in words if inhdr(w)}
lbs_brand = [w for w in words if w['k'] == 'brand']
amps = [w for w in words if w['k'] == 'amp']
# a make written on the plan belongs to the switchgear of the nearest post / cabin code (within 8 pt)
make = {}
for b in lbs_brand:
    c = near(b, codes, 8)
    if c: make.setdefault(id(c), BRAND[b['t'].lower()])
items = []
for w in words:
    if id(w) in gone or w['k'] in ('tech', 'name', 'amp', 'brand'): continue
    it = [w['t'], w['k'], round(w['x0'], 1), round(w['y0'], 1), round(w['x1'] - w['x0'], 1), round(w['y1'] - w['y0'], 1)]
    if w['k'] == 'cab':
        if id(w) in make: it.append(make[id(w)])
    elif w['k'] == 'lbs':
        b = near(w, lbs_brand, 12); it.append(BRAND[b['t'].lower()] if b else '')
    elif w['k'] == 'fd':
        a = near(w, amps, 10); it.append(a['t'] if a else '')
    items.append(it)
# which tiles exist, per level: one character per tile, row by row ('1' = drawn), so the map asks only for these
tiles = []
for z in range(LEVELS):
    n = (int(SIZE * 0.125 * 2 ** z) + TILE - 1) // TILE
    have = set(os.listdir(os.path.join(OUT, str(z)))) if os.path.isdir(os.path.join(OUT, str(z))) else set()
    tiles.append(''.join('1' if f'{c}_{r}.webp' in have else '0' for r in range(n) for c in range(n)))
meta = {'file': 'Doc/Study Requirements/នាយកដ្ឋានអាជីវកម្មចែកចាយ/DP/ប្លង់បណ្តាញជាតិ(DP).pdf', 'size': SIZE, 'tile': TILE, 'levels': LEVELS, 'tiles': tiles}
with open(JS, 'w', encoding='utf-8') as f:
    f.write("'use strict';\n/* DstDpText — labels of «ប្លង់បណ្តាញជាតិ(DP).pdf» (DCC 18-11-2026) with their boxes in plan points.\n"
            "   Generated by tools/gen_dp_tiles.py: do not edit by hand. Customer names are left out.\n"
            "   items: [text, kind (cab|lbs|fd|tr|cb|eq|gs), x, y, w, h, extra (make of the post / LBS, or feeder rating)] */\n")
    f.write('const DstDpText = ' + json.dumps({'meta': meta, 'items': items}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(f'{len(items)} labels → {os.path.relpath(JS, ROOT)}')
