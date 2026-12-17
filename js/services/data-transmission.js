'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnData — Transmission Dept sample data (study section 6, 6.A)
   ERD 6.A.6: SUBSTATION, MEASURING_POINT, METER, READING,
   NETWORK_CHANGE, ALERT, FORMULA_VERSION, LOSS_RESULT, ENERGY_OUT (A)
   Totals always tie to DataService.balance(m) (L1 = lines, L2 = in GS).
   ═══════════════════════════════════════════════════════════ */
const TrnData = (() => {

  function _noise(seed, spread) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (((h >>> 0) % 10000) / 10000 - 0.5) * 2 * spread;
  }

  /* Study 6.A: 95 GS (one Excel file each) + 13 Solar + 3 BESS = 111 files; 192 line segments */
  const TOTALS = { gs: 95, solar: 13, bess: 3, files: 111, segments: 192, closeWeeks: '1–2', readingDays: 2 };

  /* L2 split inside the GS, from the Oct 2026 parts (TR 0.28 · MV 0.10 · 22 kV import 0.03) */
  const L2_SPLIT = { tr: 5028200, mv: 1853253, imp22: 622589 };
  const L2_SUM = L2_SPLIT.tr + L2_SPLIT.mv + L2_SPLIT.imp22;

  /* ── Substations (SUBSTATION) ──────────────────────────
     GS05 = the GS of the Oct 2025 monthly sheet (study 6.A.1); its name is not in the study.
     share = share of energy in at GS level (sample). */
  const GS = [
    { code: 'GS05',      kv: '230/115/22 kV', zone: 'z_pp',    share: 0.105, meters: 64, hes: 52, sheet: true },
    { code: 'GS01',      kv: '115/22 kV',     zone: 'z_pp',    share: 0.071, meters: 38, hes: 38 },
    { code: 'GS02',      kv: '115/22 kV',     zone: 'z_pp',    share: 0.064, meters: 34, hes: 30 },
    { code: 'GS09',      kv: '115/22 kV',     zone: 'z_pp',    share: 0.058, meters: 30, hes: 30 },
    { code: 'GS10',      kv: '115/22 kV',     zone: 'z_pp',    share: 0.049, meters: 28, hes: 21 },
    { code: 'GS11',      kv: '115/22 kV',     zone: 'z_pp',    share: 0.052, meters: 30, hes: 30 },
    { code: 'GS12',      kv: '230/115 kV',    zone: 'z_pp',    share: 0.083, meters: 26, hes: 26 },
    { code: 'GS39',      kv: '115/22 kV',     zone: 'z_south', share: 0.021, meters: 22, hes: 14 },
    { code: 'GS78',      kv: '115/22 kV',     zone: 'z_south', share: 0.018, meters: 18, hes: 10 },
    { code: 'GS Takeo',  kv: '230/115/22 kV', zone: 'z_south', share: 0.047, meters: 32, hes: 24 },
    { code: 'GS KDS',    kv: '230/115/22 kV', zone: 'z_pp',    share: 0.056, meters: 34, hes: 34 },
    { code: 'GS KPS',    kv: '115/22 kV',     zone: 'z_west',  share: 0.016, meters: 14, hes: 6,  tcon: true },
  ];
  const ZONES = {
    kv230:   { km: 'ខ្សែ 230 kV', en: '230 kV lines' },
    kv115:   { km: 'ខ្សែ 115 kV', en: '115 kV lines' },
    kv22:    { km: 'ខ្សែ 22 kV',  en: '22 kV lines' },
    z_pp:    { km: 'ភ្នំពេញ និងកណ្តាល', en: 'Phnom Penh & Kandal' },
    z_south: { km: 'ភាគខាងត្បូង',       en: 'South' },
    z_west:  { km: 'ភាគខាងលិច',         en: 'West' },
    z_north: { km: 'ភាគខាងជើង',         en: 'North' },
    z_east:  { km: 'ភាគខាងកើត',         en: 'East' },
  };

  /* ── Months in the department's workbooks (TrnReportData) ──
     Line loss: «Report Line Loss» (each line: sending, receiving, loss).
     Loss inside the GS: «IV. Busbar and transformer» (each GS: transformer import, export, loss).
     Energy in by source: «I. Import Energy». The sample code below stays for months without a workbook. */
  const DOC = () => (typeof TrnReportData !== 'undefined' ? TrnReportData : null);
  function docIdx(m) {
    const D = DOC();
    if (!D || !/^2026-/.test(m || '')) return -1;
    const i = +m.slice(5) - 1;
    return D.years['2026'] && D.years['2026'][i] && D.lines[i] && D.tr[i] ? i : -1;
  }
  const isDoc = m => docIdx(m) >= 0;
  /* the last month in the workbooks: a later month shows this one */
  function docLast() {
    for (let i = 11; i >= 0; i--) { const m = '2026-' + String(i + 1).padStart(2, '0'); if (isDoc(m)) return m; }
    return null;
  }
  const docGs = name => String(name || '').replace(/^GS\s+(\d+)$/i, 'GS$1').replace(/\s+/g, ' ').trim();
  function docLines(m) {
    const D = DOC(), i = docIdx(m);
    return D.lines[i].filter(r => r[3] || r[4]).map(r => {
      const name = String(r[0]).replace(/\s+/g, ' ').trim(), parts = name.split(/\s+To\s+/i);
      const send = r[3], recv = r[4], loss = r[5] != null ? r[5] : send - recv;
      return { id: r[1] ? String(r[1]) : name, name, key: name + '|' + r[2], from: parts[0], to: parts.slice(1).join(' → ') || '—', kv: r[2],
        zone: 'kv' + r[2], send, recv, loss, pct: send ? loss / send * 100 : null, status: 'doc', doc: true };
    });
  }
  function docGsLoss(m) {
    const D = DOC(), i = docIdx(m);
    return D.tr[i].filter(r => r[2] || r[3]).map(r => {
      const loss = r[4] != null ? r[4] : r[2] - r[3];
      return { code: docGs(r[0]), name: docGs(r[1]), kv: '', zone: null, eIn: r[2], eOut: r[3], tr: loss, mv: null, imp: null, bus230: null,
        loss, pct: r[2] ? loss / r[2] * 100 : null, status: 'doc', doc: true };
    });
  }
  /* source groups of «I. Import Energy» (group number in TrnReportData.sources) */
  const DOC_GROUPS = ['src_import', 'src_hydro', 'src_coal', 'src_fuel', 'src_other', 'src_solar', 'src_bess'];
  function docSources(m) {
    const D = DOC(), i = docIdx(m), col = 2 + i;
    const rows = DOC_GROUPS.map((key, g) => {
      const list = D.sources.filter(r => r[0] === g && r[col] != null);
      return { key, n: list.filter(r => r[col]).length, kwh: list.reduce((t, r) => t + (r[col] || 0), 0), status: 'doc', bess: key === 'src_bess',
        list: list.map(r => ({ name: r[1], kwh: r[col] })) };
    });
    const imports = D.sources.filter(r => r[0] === 0).map(r => ({ code: r[1], km: r[1], en: r[1], kwh: r[col], status: 'doc' }));
    return { rows, imports, total: rows.filter(r => !r.bess).reduce((t, r) => t + r.kwh, 0), doc: true };
  }
  /* alerts of a workbook month: a line or a transformer over the limit of Setup › Alert thresholds (1 % by default, as the reports mark in yellow) */
  function docAlerts(m) {
    const lim = k => { const t = typeof SetupData !== 'undefined' && SetupData.thresholds().find(x => x.key === k); return t && Number.isFinite(+t.pct) ? +t.pct : 1; };
    const out = [];
    /* lines with under 1 GWh sent are left out: a few kWh read as a large % */
    docLines(m).filter(r => r.pct != null && r.send >= 1e6 && Math.abs(r.pct) >= lim('trn_line')).forEach(r => out.push({ dept: 'trn', where: r.name + ' · ' + r.kv + ' kV',
      type_km: r.loss < 0 ? 'Loss អវិជ្ជមាន' : 'Line Loss លើសកម្រិត', type_en: r.loss < 0 ? 'Negative loss' : 'Line loss', pct: r.pct, kwh: r.loss, month: m, src: 'study',
      kind: 'line', lim: lim('trn_line'), ein: r.send, eout: r.recv }));
    docGsLoss(m).filter(r => r.pct != null && Math.abs(r.pct) >= lim('trn_tr')).forEach(r => out.push({ dept: 'trn', where: r.code + ' · ' + i18n.L('ត្រង់ស្វូ', 'Transformer'),
      type_km: r.loss < 0 ? 'Loss អវិជ្ជមាន' : 'Loss ត្រង់ស្វូលើសកម្រិត', type_en: r.loss < 0 ? 'Negative loss' : 'Transformer loss', pct: r.pct, kwh: r.loss, month: m, src: 'study',
      kind: 'tr', lim: lim('trn_tr'), ein: r.eIn, eout: r.eOut }));
    return out;
  }

  /* Loss inside each GS for a month (LOSS_RESULT, L2 parts) */
  function gsLoss(m) {
    if (isDoc(m)) return docGsLoss(m);
    const b = DataService.balance(m);
    const f = b.l2.kwh / L2_SUM;
    const rows = GS.map(g => {
      const n = 1 + _noise(g.code + m, 0.35);
      const eIn = b.B * g.share;
      const tr = L2_SPLIT.tr * f * g.share * n;
      const mv = L2_SPLIT.mv * f * g.share * (1 + _noise('mv' + g.code + m, 0.4));
      const imp = L2_SPLIT.imp22 * f * g.share;
      let bus230 = g.kv.startsWith('230') ? eIn * Math.abs(_noise('b' + g.code + m, 0.0006)) : null;
      let status = g.hes === g.meters ? 'measured' : 'manual';
      if (g.code === 'GS05' && m === '2026-10') bus230 = -291954; /* like TF‑06 (Oct 2025) */
      /* a GS with a month-end reading still waiting in Meter data › Manual is partial */
      if ((SetupData.MANUAL_WAIT[m] || []).some(k => k.startsWith('trn|' + g.code + '|') && SetupData.manualWaiting(m, k))) status = 'partial';
      const loss = tr + mv + imp;
      return { code: g.code, kv: g.kv, zone: g.zone, eIn, tr, mv, imp, bus230, loss, pct: loss / eIn * 100, status, tcon: g.tcon };
    });
    const listed = rows.reduce((s, r) => ({ eIn: s.eIn + r.eIn, tr: s.tr + r.tr, mv: s.mv + r.mv, imp: s.imp + r.imp }), { eIn: 0, tr: 0, mv: 0, imp: 0 });
    const tr = L2_SPLIT.tr * f - listed.tr, mv = L2_SPLIT.mv * f - listed.mv, imp = L2_SPLIT.imp22 * f - listed.imp;
    const eIn = b.B - listed.eIn;
    rows.push({ code: 'OTHER', agg: true, n: TOTALS.gs - GS.length, kv: '—', zone: null, eIn, tr, mv, imp, bus230: null, loss: tr + mv + imp, pct: (tr + mv + imp) / eIn * 100, status: 'measured' });
    return rows;
  }

  /* ── Line segments (L1) — 192 segments, sending − receiving ── */
  const SEGMENTS = [
    { id: '272', from: 'GS Takeo', to: 'GS05',  kv: 230, zone: 'z_south', w: 0.060 },
    { id: '273', from: 'GS Takeo', to: 'GS05',  kv: 230, zone: 'z_south', w: 0.058 },
    { id: '274', from: 'GS05',     to: 'GS KDS', kv: 230, zone: 'z_pp',   w: 0.034, since: '2024-06-21' },
    { id: '275', from: 'GS05',     to: 'GS KDS', kv: 230, zone: 'z_pp',   w: 0.033, since: '2024-06-21' },
    { id: '278', from: 'GS12',     to: 'GS05',  kv: 230, zone: 'z_pp',    w: 0.041 },
    { id: '279', from: 'GS05',     to: 'GS12',  kv: 230, zone: 'z_pp',    w: 0.012, reg: '2.8.0' },
    { id: '171', from: 'GS05',     to: 'GS78 · GS KPS (T‑Con)', kv: 115, zone: 'z_west', w: 0.026, tcon: true },
    { id: '172', from: 'GS05',     to: 'GS10',  kv: 115, zone: 'z_pp',    w: 0.022 },
    { id: 'L‑0910', from: 'GS10',  to: 'GS09',  kv: 115, zone: 'z_pp',    w: 0.015 },
    { id: 'L‑0102', from: 'GS01',  to: 'GS02',  kv: 115, zone: 'z_pp',    w: 0.012 },
    { id: 'L‑TK39', from: 'GS Takeo', to: 'GS39', kv: 115, zone: 'z_south', w: 0.018 },
  ];
  function lineLoss(m) {
    if (isDoc(m)) return docLines(m);
    const b = DataService.balance(m);
    const rows = SEGMENTS.map(s => {
      const pct = Math.max(0.3, 2.27 * (1 + _noise(s.id + m, 0.55)));
      const lossShare = b.l1.kwh * s.w;
      const send = lossShare / (pct / 100);
      let recv = send - lossShare;
      let status = 'measured';
      if (s.tcon) status = 'estimated';
      if (s.id === '172' && SetupData.manualWaiting(m, 'trn|GS10|1')) { recv = null; status = 'missing'; }   /* received at GS10, read by hand */
      return { id: s.id, from: s.from, to: s.to, kv: s.kv, zone: s.zone, send, recv,
        loss: recv === null ? null : send - recv, pct: recv === null ? null : pct, status, since: s.since, reg: s.reg, tcon: s.tcon };
    });
    const known = rows.reduce((t, r) => t + (r.loss || 0), 0);
    const missing = rows.filter(r => r.loss === null).length;
    const share172 = SEGMENTS.find(s => s.id === '172').w * b.l1.kwh;
    const otherLoss = b.l1.kwh - known - (missing ? share172 : 0);
    rows.push({ id: 'OTHER', agg: true, n: TOTALS.segments - SEGMENTS.length, loss: otherLoss, status: 'measured' });
    return rows;
  }

  /* By zone (for the monthly letter: high-loss lines by zone) */
  function lossByZone(m) {
    const zones = {};
    lineLoss(m).filter(r => !r.agg && r.loss !== null).forEach(r => {
      zones[r.zone] = zones[r.zone] || { zone: r.zone, send: 0, loss: 0, n: 0, max: null };
      const z = zones[r.zone];
      z.send += r.send; z.loss += r.loss; z.n++;
      if (!z.max || r.pct > z.max.pct) z.max = r;
    });
    return Object.values(zones).map(z => Object.assign(z, { pct: z.loss / z.send * 100 })).sort((a, b) => b.pct - a.pct);
  }

  /* ── Energy in by source (Oct 2026: 48 sources + 6 BESS = 1,781.7 GWh, study 6.A.1) ── */
  const SOURCE_GROUPS = [
    { key: 'src_hydro',   n: 9,  share: 0.312 },
    { key: 'src_coal',    n: 5,  share: 0.402 },
    { key: 'src_fuel',    n: 4,  share: 0.008 },
    { key: 'src_solar',   n: 13, share: 0.038, file: true },
    { key: 'src_bess',    n: 6,  share: 0.004, file: true, bess: true },
    { key: 'src_import',  n: 3,  share: 0.191 },
    { key: 'src_reverse', n: 14, share: 0.009, reverse: true },
    { key: 'src_other',   n: 0,  share: 0, rest: true },
  ];
  const IMPORTS = [
    { code: 'EVN', km: 'វៀតណាម (EVN)', en: 'Vietnam (EVN)', share: 0.68 },
    { code: 'EDL', km: 'ឡាវ (EDL)', en: 'Laos (EDL)', share: 0.32 },
  ];
  function sources(m) {
    if (isDoc(m)) return docSources(m);
    const b = DataService.balance(m);
    let used = 0;
    const rows = SOURCE_GROUPS.map(g => {
      if (g.rest) return { ...g };
      const kwh = b.aTrn * g.share * (1 + _noise(g.key + m, 0.04));
      used += kwh;
      return Object.assign({}, g, { kwh, status: g.key === 'src_reverse' ? 'measured' : 'measured' });
    });
    const rest = rows.find(r => r.rest);
    Object.assign(rest, { kwh: b.aTrn - used, status: 'measured', n: 48 + 6 - SOURCE_GROUPS.filter(g => !g.rest && !g.reverse).reduce((s, g) => s + g.n, 0) });
    const imp = rows.find(r => r.key === 'src_import');
    const imports = IMPORTS.map(i => ({ code: i.code, km: i.km, en: i.en, kwh: imp.kwh * i.share,
      status: 'measured' })); /* HES load profile, or manual entry for an offline meter */
    return { rows, imports, total: b.aTrn };
  }

  /* ── Network changes (NETWORK_CHANGE) — split the month ── */
  const CHANGES_BASE = [
    { id: 'NC‑01', date: '2024-06-21', gs: 'GS05', type: 'ch_newline', obj: '274, 275 → GS KDS', reason_km: 'ខ្សែ 274 និង 275 ភ្ជាប់ទៅ GS KDS', reason_en: 'Lines 274 and 275 connected to GS KDS', src: 'study' },
    { id: 'NC‑02', date: '2025-03-01', gs: 'GS KPS', type: 'ch_tcon', obj: '171', reason_km: 'ខ្សែ 171 «To GS 78, GS KPS T‑Con»', reason_en: 'Line 171 "To GS 78, GS KPS T‑Con"', src: 'study' },
    { id: 'NC‑03', date: '2026-07-09', gs: 'GS39', type: 'ch_mobile', obj: 'TR Mobile 25 MVA', reason_km: 'ជួសជុល TR.1', reason_en: 'TR.1 under repair', src: 'sample', until: '2026-08-02' },
    { id: 'NC‑04', date: '2026-09-18', gs: 'GS Takeo', type: 'ch_cutin', obj: 'L‑TK39 → GS TK‑2 (new)', reason_km: 'ខ្សែកាត់ចូល GS ថ្មី', reason_en: 'Line cut into a new GS', src: 'sample' },
    { id: 'NC‑05', date: '2026-10-14', gs: 'GS12', type: 'ch_mobile', obj: 'TR Mobile 50 MVA', reason_km: 'ថែទាំ TR.232/132', reason_en: 'Maintenance of TR.232/132', src: 'sample', until: '2026-10-27' },
    { id: 'NC‑06', date: '2026-10-22', gs: 'GS KPS', type: 'ch_feeder', obj: 'F7 → GS78', reason_km: 'ផ្លាស់ Feeder F7', reason_en: 'Feeder F7 moved', src: 'sample' },
  ];
  function changes() { return CHANGES_BASE.concat(Storage.get('trn_changes') || []).sort((a, b) => b.date.localeCompare(a.date)); }
  function addChange(c) {
    const list = Storage.get('trn_changes') || [];
    c.id = 'NC‑' + String(CHANGES_BASE.length + list.length + 1).padStart(2, '0');
    c.src = 'sample';
    list.push(c);
    Storage.set('trn_changes', list);
    DataService.logAudit('Network change', c.gs + ' · ' + c.obj, c.date);
  }
  /* Periods of a month split by changes */
  function splitMonth(m, gs) {
    const [y, mo] = m.split('-').map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    const cuts = changes().filter(c => c.gs === gs && (c.date.slice(0, 7) === m || (c.until && c.until.slice(0, 7) === m)))
      .flatMap(c => [c.date.slice(0, 7) === m ? +c.date.slice(8, 10) : null, c.until && c.until.slice(0, 7) === m ? +c.until.slice(8, 10) + 1 : null]) /* until = last day of the change */
      .filter(Boolean).sort((a, b) => a - b);
    const bounds = [1].concat(cuts.filter(d => d > 1 && d <= last)).concat([last + 1]);
    const out = [];
    for (let i = 0; i < bounds.length - 1; i++) if (bounds[i + 1] > bounds[i]) out.push({ from: bounds[i], to: bounds[i + 1] - 1, days: bounds[i + 1] - bounds[i], formula: 'v' + (i + 1) });
    return { last, periods: out };
  }

  /* ── Formulas used today (study 6.A.1, Present GS Loss v5, Apr 2025) ── */
  /* version and start date: Present GS Loss v5, Apr 2025 */
  const FORMULAS = [
    { key: 'f_busbar', expr: '(ΣImport − ΣExport) / ΣImport', ver: 'v5', from: '2025-04', state: 'formula_current' },
    { key: 'f_tr',     expr: '(TR Import − TR Incoming) / TR Import', ver: 'v5', from: '2025-04', state: 'formula_current' },
    { key: 'f_mv',     expr: '(Incoming + Import 22 kV − Outgoing − Aux) / (Incoming + Import 22 kV)', ver: 'v5', from: '2025-04', state: 'formula_current' },
    { key: 'f_gs',     expr: '(Busbar + TR + MV) / ΣBusbar Import', ver: 'v5', from: '2025-04', state: 'formula_current' },
    { key: 'f_line',   expr: '(Sending − Receiving) / Sending', ver: 'v5', from: '2025-04', state: 'formula_current' },
    { key: 'f_system', expr: '(Import HV + 22 kV − Outgoing) / Import', ver: 'v5', from: '2025-04', state: 'formula_current' },
  ];

  /* ── Large customers C, D at the GS (read on day 27 for billing) ──
     K‑Cement and Chip Mong are named in the study; other rows sample. */
  const CD = [
    { code: 'C‑01', name: 'K‑Cement',      cls: 'C', gs: 'GS Takeo', kv: '115 kV', share: 0.31, src: 'study' },
    { code: 'C‑02', name: 'Chip Mong',     cls: 'C', gs: 'GS KPS',   kv: '115 kV', share: 0.22, src: 'study' },
    { code: 'D‑01', name: 'Industrial customer 01', cls: 'D', gs: 'GS KDS', kv: '22 kV', share: 0.27, src: 'sample' },
    { code: 'D‑02', name: 'Industrial customer 02',      cls: 'D', gs: 'GS05',  kv: '22 kV', share: 0.20, src: 'sample' },
  ];
  function cdEnergy(m) {
    const b = DataService.balance(m);
    return CD.map(c => {
      const month = b.CD * c.share;
      const day27 = month * (1 + _noise(c.code + m, 0.05)); /* 28 Jm‑1 00:00 → 27 Jm 24:00 vs 1 → last 24:00 */
      return Object.assign({}, c, { month, day27, diff: day27 - month });
    });
  }

  /* ── 22 kV feeder hand-over E (key: GS code + feeder number) ── */
  const FEEDERS = [
    { key: 'GS01‑F40', gs: 'GS01', f: 'F40', w: 0.0015, pilot: 'Set 1' },
    { key: 'GS11‑F9',  gs: 'GS11', f: 'F9',  w: 0.0013, pilot: 'Set 1' },
    { key: 'GS02‑F33', gs: 'GS02', f: 'F33', w: 0.0030, pilot: 'Set 2' },
    { key: 'GS09‑F8',  gs: 'GS09', f: 'F8',  w: 0.0028, pilot: 'Set 2' },
    { key: 'GS01‑F28', gs: 'GS01', f: 'F28', w: 0.0037, pilot: 'Set 3' },
    { key: 'GS09‑F1',  gs: 'GS09', f: 'F1',  w: 0.0034, pilot: 'Set 3' },
    { key: 'GS09‑F17', gs: 'GS09', f: 'F17', w: 0.0033, pilot: 'Set 3' },
    { key: 'GS02‑F19', gs: 'GS02', f: 'F19', w: 0.0036, pilot: 'Set 3' },
    { key: 'GS39‑F7',  gs: 'GS39', f: 'F7',  w: 0.0018 },
  ];
  function feederE(m) {
    const b = DataService.balance(m);
    const rows = FEEDERS.map(f => ({ key: f.key, gs: f.gs, f: f.f, pilot: f.pilot,
      kwh: b.E * f.w * (1 + _noise(f.key + m, 0.04)),
      status: f.gs === 'GS39' ? 'manual' : (f.gs === 'GS10' && SetupData.manualWaiting(m, 'trn|GS10|1') ? 'partial' : 'measured') }));
    const listed = rows.reduce((s, r) => s + r.kwh, 0);
    rows.push({ key: 'OTHER', agg: true, kwh: b.E - listed, status: 'measured' });
    return rows;
  }

  /* ── Reading completeness at month end 24:00 ── */
  function readings(m) {
    /* a workbook month: Main meters of each GS / Solar / BESS workbook that have energy in the month's sheet */
    if (isDoc(m) && typeof TrnGsSheets !== 'undefined') {
      const E = TrnGsSheets.E[m] || {};
      return TrnGsSheets.GS.map(g => {
        const met = g.bays.filter(b => b.m && b.kind !== 'spare'), got = met.filter(b => (E[g.code] || {})[b.bay]).length;
        return { code: g.code, meters: met.length, hes: 0, offline: met.length, manualIn: got, complete: met.length > 0 && got === met.length, doc: true };
      }).filter(r => r.meters);
    }
    return GS.map(g => {
      const offline = g.meters - g.hes;
      /* readings still waiting in Meter data › Manual (open month: GS05, GS Takeo, GS10) */
      const W = (typeof SetupData !== 'undefined' && SetupData.MANUAL_WAIT[m]) || [];
      const sv = Storage.get('manual_' + m) || {};
      const missing = W.filter(k => k.startsWith('trn|' + g.code + '|') && !sv[k]).length;
      const manualIn = offline - missing;
      return { code: g.code, meters: g.meters, hes: g.hes, offline, manualIn, complete: g.hes + manualIn === g.meters };
    });
  }

  /* ── Single line diagram data for GS05 (from the Oct 2025 sheet) ── */
  function sld(m) {
    const b = DataService.balance(m);
    const gx = gsLoss(m).find(r => r.code === 'GS05');
    const e = gx.eIn;
    const mwh = v => v / 1000;
    const lines230 = [
      { id: '272', dir: 'in',  label: 'GS Takeo', v: e * 0.21 }, { id: '273', dir: 'in', label: 'GS Takeo', v: e * 0.20 },
      { id: '274', dir: 'out', label: 'GS KDS',   v: e * 0.12 }, { id: '275', dir: 'out', label: 'GS KDS', v: e * 0.115 },
      { id: '276', dir: 'spare', label: L2('បម្រុង', 'spare'), v: null }, { id: '277', dir: 'spare', label: L2('បម្រុង', 'spare'), v: null },
      { id: '278', dir: 'in',  label: 'GS 12',    v: e * 0.33 }, { id: '279', dir: 'out', label: 'GS‑12', v: e * 0.04, reg: '2.8.0' },
    ];
    const trs = [
      { id: 'TR.231/131', mva: 200, v: e * 0.17 }, { id: 'TR.232/132', mva: 200, v: e * 0.16 }, { id: 'TR.236/136', mva: 200, v: e * 0.155 },
    ];
    const lines115 = [
      { id: '171', dir: 'out', label: 'GS 78 · GS KPS T‑Con', v: e * 0.09, st: 'estimated' },
      { id: '172', dir: 'out', label: 'GS 10', v: e * 0.08, st: SetupData.manualWaiting(m, 'trn|GS10|1') ? 'missing' : 'measured' },
    ];
    const tr22 = [{ id: 'TR.135', mva: 50, v: e * 0.11 }, { id: 'TR.137', mva: 75, v: e * 0.16 }];
    const inc22 = ['F433 (F5)', 'F434 (F17)', 'F435 (F30)', 'F437'].map((id, i) => ({ id, v: e * (0.065 - i * 0.008) }));
    const out22 = ['F1', 'F2', 'F3', 'F6', 'F7', 'F9', 'F12', 'F15', 'F18', 'F21', 'F24', 'F27', 'F30', 'F33', 'F36']
      .map((id, i) => ({ id, v: e * (0.018 + (i % 4) * 0.004), ipp: id === 'F27' ? 'Vattanac II' : null }));
    const aux = [{ id: 'F4', v: e * 0.0008 }, { id: 'F16', v: e * 0.0007 }];
    return { code: 'GS05', e, gx, lines230, trs, lines115, tr22, inc22, out22, aux, mwh, month: m, b };
  }
  function L2(km, en) { return i18n.L(km, en); }

  /* ── Alerts (Transmission) for the dashboard / bell ── */
  function alerts(m) {
    if (isDoc(m)) {
      const out = docAlerts(m);
      /* like Generation: missing readings are raised only once readings are being entered for the month (the documents carry none) */
      const tr = SetupData.manualRows(m).filter(r => r.dept === 'trn');
      if (tr.some(r => !r.waiting)) tr.filter(r => r.waiting).forEach(r =>
        out.push({ dept: 'trn', where: r.node + ' · ' + r.point, type_km: 'អំណានបាត់', type_en: 'Missing reading', pct: null, kwh: null, month: m, src: 'sample' }));
      return out;
    }
    const out = [];
    const gx = gsLoss(m).find(r => r.code === 'GS05');
    if (gx.bus230 !== null && gx.bus230 < 0) out.push({ dept: 'trn', where: 'GS05 · Busbar 230 kV', type_km: 'Loss អវិជ្ជមាន', type_en: 'Negative loss', pct: gx.bus230 / gx.eIn * 100, kwh: Math.abs(gx.bus230), month: m, src: 'sample' });
    /* offline GS meters whose month-end 24:00 reading is still waiting in Meter data › Manual (once readings are being entered, like Generation) */
    const tr = SetupData.manualRows(m).filter(r => r.dept === 'trn');
    if (tr.some(r => !r.waiting)) tr.filter(r => r.waiting).forEach(r =>
      out.push({ dept: 'trn', where: r.node + ' · ' + r.point, type_km: 'អំណានបាត់', type_en: 'Missing reading', pct: null, kwh: null, month: m, src: 'sample' }));
    return out;
  }

  return {
    isDoc, docLast, TOTALS, GS, ZONES, gsLoss, SEGMENTS, lineLoss, lossByZone, SOURCE_GROUPS, sources,
    changes, addChange, splitMonth, FORMULAS, CD, cdEnergy, FEEDERS, feederE, readings, sld, alerts,
  };
})();
