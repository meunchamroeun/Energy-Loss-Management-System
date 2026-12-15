#!/usr/bin/env python3
"""Generate js/services/data-trn-gs-sheets.js from the Transmission Dept GS workbooks.

Source (read only): Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន/ELMSS/ELMSS/1. ALL GS METERING/i. GS/*.xlsx
Each workbook: monthly sheets (Dec-25, Jan … Oct) with, per feeder (ទ្វារចរន្ត) and register,
the multiplier, new and old readings and the energy (ថាមពលសរុប).
Kept: every feeder of the GS (section, description, feeder no., kV from the VT, Main/Backup serials, CT, VT)
and, per month, the Main meter energy on 1.8.0 and 2.8.0 (kWh).
Run: python3 tools/gen_gs_sheets.py
"""
import glob, json, os, re, sys
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន/ELMSS/ELMSS/1. ALL GS METERING')
SRC = os.path.join(BASE, 'i. GS')
# Solar plants and BESS outside a GS: same monthly sheets (no Form sheet)
EXTRA = [('solar', os.path.join(BASE, 'ii.SOLAR')), ('bess', os.path.join(BASE, 'iii. BESS'))]
OUT = os.path.join(ROOT, 'js/services/data-trn-gs-sheets.js')
MON = {'dec': '2025-12', 'jan': '2026-01', 'feb': '2026-02', 'mar': '2026-03', 'apr': '2026-04', 'may': '2026-05',
       'jun': '2026-06', 'jul': '2026-07', 'aug': '2026-08', 'sep': '2026-09', 'oct': '2026-10', 'nov': '2026-11'}
REG = re.compile(r'^\s*([1-4])\.8\.0')


def s(v):
    return '' if v is None else re.sub(r'\s+', ' ', str(v).replace('​', '')).strip()


def num(v):
    if isinstance(v, (int, float)):
        return float(v)
    try:
        return float(str(v).replace(',', ''))
    except Exception:
        return None


def kv_of(vt, sec):
    m = re.match(r'\s*(\d+(?:\.\d+)?)', vt or '')
    if m:
        k = float(m.group(1))
        for x in (230, 115, 35, 22):
            if abs(k - x) < 1:
                return x
    m = re.search(r'(230|115|35|22)\s*k?v', sec, re.I)
    return int(m.group(1)) if m else None


def far_of(desc):
    m = re.search(r'\bGS\s*[-.]?\s*(\d+)', desc, re.I)
    if m:
        return 'GS' + m.group(1)
    m = re.search(r'\bGS\s*[-.]?\s*([A-Z][A-Za-z]+)', desc)
    return ('GS ' + m.group(1)) if m else ''


def dir_of(desc):
    d = desc.lower()
    if re.match(r'^\s*from\b', d) or d.startswith('fr '):
        return 'in'
    if re.match(r'^\s*to\b', d):
        return 'out'
    return ''


def header(ws_rows):
    for i, r in enumerate(ws_rows[:20]):
        # spaces and the spelling «ទ្វាចរន្ត» (GS23) vary between workbooks
        cells = [s(c).replace(' ', '') for c in r]
        if any('ចរន្ត' in c and 'ទ្វា' in c for c in cells):
            f = lambda *ks: next((j for j, c in enumerate(cells) if any(k in c for k in ks)), None)
            cols = {'desc': f('បរិយាយ'), 'bay': f('ទ្វារចរន្ត', 'ទ្វាចរន្ត'), 'sn': f('លេខ'), 'ct': f('CT'), 'vt': f('VT'),
                    'tot': f('ថាមពលសរុប', 'សរុបថាមពល')}
            return i, cols
    return None, None


def parse_month(ws):
    rows = list(ws.iter_rows(max_row=400, max_col=24, values_only=True))
    hi, C = header(rows)
    if hi is None or C['tot'] is None or C['bay'] is None:
        return None
    tot, d0, bc = C['tot'], C['desc'] or 0, C['bay']
    sn = C['sn'] if C['sn'] is not None else bc + 2
    ctc = C['ct'] if C['ct'] is not None else sn + 2
    vtc = C['vt'] if C['vt'] is not None else ctc + 2
    bays, order = {}, []
    sec = desc = bay = role = serial = ct = vt = ''
    for r in rows[hi + 1:]:
        r = list(r) + [None] * 24
        c0, c1, c2, c3, c4 = s(r[d0]), s(r[d0 + 1]) if d0 + 1 < bc else '', s(r[bc]), s(r[bc + 1]), s(r[bc + 2]) if s(r[bc + 1]).upper()[:1] in ('M', 'B') else s(r[sn])
        regc = next((s(r[j]) for j in range(vtc + 1, tot) if REG.match(s(r[j]))), '')
        if c0:
            sec = c0
            if not c1 and not c2:
                desc = ''
        if c1:
            desc = c1
        if c2:
            bay, role, serial, ct, vt = c2, '', '', '', ''
            if not c1 and c0:
                desc = ''
        if c3 and c3.upper()[:1] in ('M', 'B') and len(c3) <= 7:
            role = c3.upper()[:1]
        if c4:
            serial = c4
        if s(r[ctc]):
            ct = s(r[ctc])
        if s(r[vtc]):
            vt = s(r[vtc])
        if not bay or not regc:
            continue
        key = bay
        if key not in bays:
            bays[key] = {'sec': sec, 'desc': desc, 'bay': bay, 'ct': ct, 'vt': vt, 'M': '', 'B': '', 'e': {}}
            order.append(key)
        b = bays[key]
        b['ct'] = b['ct'] or ct
        b['vt'] = b['vt'] or vt
        if role in ('M', 'B') and serial and not b[role]:
            b[role] = serial
        if role == 'M' or (role == '' and not b['M']):
            code = REG.match(regc).group(1)
            if code in ('1', '2'):
                v = num(r[tot])
                if v is not None:
                    b['e'][code] = b['e'].get(code, 0) + v
    return [bays[k] for k in order]


def site_of(kind, name, used):
    """code and label of a Solar or BESS workbook: the short name in brackets (BYE, SNTV …) or the first words"""
    base = re.sub(r'[-\s]*2026.*$', '', name[:-5]).strip(' -')
    tags = [t for t in re.findall(r'\(([A-Z]{2,6})\)', base)]
    pre = 'SOLAR ' if kind == 'solar' else 'BESS '
    code = pre + (tags[-1] if tags else str(sum(c.startswith(pre) and c[len(pre):].isdigit() for c in used) + 1).zfill(2))
    while code in used:
        code += '+'
    used.add(code)
    return code, base


def main():
    files = [('gs', f) for f in sorted(glob.glob(os.path.join(SRC, '*.xlsx')))]
    for kind, d in EXTRA:
        files += [(kind, f) for f in sorted(glob.glob(os.path.join(d, '*.xlsx')))]
    gs, energy, months, skipped, used = [], {}, set(), [], set()
    for kind_site, f in files:
        name = os.path.basename(f)
        if kind_site == 'gs':
            m = re.match(r'^(\d+)\s*-\s*(.+?)(?:-?\s*2026)?\.xlsx$', name)
            if not m:
                skipped.append(name); continue
            code = 'GS' + m.group(1)
            label = re.sub(r'^GS[-\s]*', '', m.group(2)).strip(' -')
        else:
            code, label = site_of(kind_site, name, used)
        try:
            wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
        except Exception as e:
            skipped.append(name + ' ' + str(e)); continue
        struct = None
        for sh in wb.sheetnames:
            mk = MON.get(sh.strip().lower()[:3])
            if not mk:
                continue
            bays = parse_month(wb[sh])
            if not bays:
                continue
            months.add(mk)
            struct = bays  # the latest month gives the layout
            energy.setdefault(mk, {})[code] = {b['bay']: [round(b['e'].get('1', 0)), round(b['e'].get('2', 0))] for b in bays if b['e']}
        if not struct:
            skipped.append(name + ' (no month sheet)'); continue
        out = []
        for b in struct:
            kv = kv_of(b['vt'], b['sec'])
            d = b['desc']
            if re.match(r'^\s*(spare|spear)\b', d, re.I):
                kind = 'spare'
            elif re.search(r'capa?ci?tor|\bCB\b.*bank|reactor', d, re.I):
                kind = 'cap'
            elif re.search(r'auxil|^LV$|MV Side|station service', d + ' ' + b['bay'], re.I) or (not d and re.match(r'^(LV|MV)', b['bay'])):
                kind = 'aux'
            elif re.search(r'^\s*(from|to)\b', d, re.I) or (kv and kv >= 115 and re.search(r'\bGS\s*\d|\bGS\s*[A-Z]', d)):
                kind = 'line' if kv and kv >= 115 else 'feeder'
            elif re.search(r'\bTR\b|\bTR[#.\d]|TRANSF|ត្រង់ស្វូ', d + ' ' + (b['sec'] if not d else ''), re.I):
                kind = 'tr'
            else:
                kind = 'line' if kv and kv >= 115 else 'feeder'
            out.append({'sec': b['sec'], 'desc': b['desc'], 'bay': b['bay'], 'kv': kv, 'kind': kind,
                        'dir': dir_of(b['desc']), 'far': far_of(b['desc']) if kind == 'line' else '',
                        'm': b['M'], 'b': b['B'], 'ct': b['ct'], 'vt': b['vt']})
        gs.append({'code': code, 'name': label, 'file': name, 'type': kind_site, 'bays': out})
    gs.sort(key=lambda g: (['gs', 'solar', 'bess'].index(g['type']), int(re.sub(r'\D', '', g['code']) or 0) if g['type'] == 'gs' else 0, g['code']))
    data = {'MONTHS': sorted(months), 'GS': gs, 'E': energy}
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write("'use strict';\n/* GENERATED by tools/gen_gs_sheets.py from the GS workbooks of «1. ALL GS METERING/i. GS»\n"
                 "   + ii.SOLAR + iii.BESS (Transmission Dept). Do not hand-edit.\n"
                 "   GS[] = { code, name, file, type: gs|solar|bess, bays: [{ sec, desc, bay, kv, kind: line|tr|feeder, dir: in|out|'', far, m, b, ct, vt }] }\n"
                 "   E[month][code][bay] = [kWh 1.8.0, kWh 2.8.0] of the Main meter (ថាមពលសរុប) */\n")
        fh.write('const TrnGsSheets = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('GS', sum(g['type'] == 'gs' for g in gs), 'Solar', sum(g['type'] == 'solar' for g in gs), 'BESS', sum(g['type'] == 'bess' for g in gs), 'months', sorted(months), 'size', os.path.getsize(OUT))
    for x in skipped:
        print('SKIP', x)


if __name__ == '__main__':
    sys.exit(main())
