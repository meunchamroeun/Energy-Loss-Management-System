'use strict';
/* ═══════════════════════════════════════════════════════════
   DataService — monthly sample data for the ELMS UI prototype
   ───────────────────────────────────────────────────────────
   Every record carries `src`:
     'study'  → figure taken from ELMS-Study-v4 (section noted)
     'sample' → invented for the UI review, shown with a badge
   Every value carries a data status:
     measured | estimated | manual | missing | partial
   A missing value is null, never 0.
   ═══════════════════════════════════════════════════════════ */
const DataService = (() => {

  /* ── Months (data is monthly) ────────────────────────── */
  /* Jan 2026 up to the current month (at least Oct 2026); months after Oct 2026 have no sample figures yet: they fill as data is entered */
  const MONTHS = (() => { const now = new Date(), cur = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0'), last = cur > '2026-10' ? cur : '2026-10', out = [];
    for (let y = 2026, mo = 1; ; mo++) { if (mo > 12) { y++; mo = 1; } const k = y + '-' + String(mo).padStart(2, '0'); out.push(k); if (k >= last) break; }
    return out; })();
  const DEFAULT_MONTH = MONTHS[MONTHS.length - 1]; /* the current month: every month has figures */

  /* Latest month with figures: the "Latest month" chip opens this one, not an empty month */
  function latestDataMonth() { const ms = MONTHS.filter(m => A_TRN[m] != null); return ms[ms.length - 1] || MONTHS[MONTHS.length - 1]; }

  function isMonth(m) { return typeof m === 'string' && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(m); }
  function yearMonths(m) { return Array.from({ length: 12 }, (_, i) => m.slice(0, 5) + String(i + 1).padStart(2, '0')); }
  function hasSampleMonth(m) { return MONTHS.includes(m); }
  function getMonth() { const m = Storage.get('month'); return isMonth(m) ? m : DEFAULT_MONTH; }
  function setMonth(m) {
    if (!isMonth(m)) return;
    Storage.set('month', m);
    document.dispatchEvent(new CustomEvent('lms:monthchange', { detail: { month: m } }));
  }

  /* Deterministic noise so sample figures stay the same on every load */
  function _noise(seed, spread) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (((h >>> 0) % 10000) / 10000 - 0.5) * 2 * spread;
  }

  /* ════════════════════════════════════════════════════════
     ENERGY BALANCE · levels 1–5
     ════════════════════════════════════════════════════════ */

  /* Energy entering the transmission network (kWh).
     Oct 2026 = 1,781.7 GWh (study 6.A.1, energy in by source). Other months: sample. */
  const A_TRN = {
    '2026-01': 1561.4e6, '2026-02': 1518.9e6, '2026-03': 1842.6e6, '2026-04': 1931.2e6,
    '2026-05': 1902.8e6, '2026-06': 1764.5e6, '2026-07': 1722.1e6, '2026-08': 1709.7e6,
    '2026-09': 1704.3e6, '2026-10': 1781.7e6, '2026-11': 1748.6e6, '2026-12': 1772.3e6,
  };

  /* Transmission loss % (L1 + L2). Jan–Oct 2026 = 2.70% (study, section 2).
     Oct uses the four parts of the Oct letter (study 6.A.1); other months: sample. */
  const TRN_PCT = {
    '2026-01': 2.74, '2026-02': 2.66, '2026-03': 2.76, '2026-04': 2.79, '2026-05': 2.72,
    '2026-06': 2.65, '2026-07': 2.61, '2026-08': 2.68, '2026-09': 2.70, '2026-11': 2.71, '2026-12': 2.69,
  };

  /* October 2026 transmission parts (study 6.A.1, letter to the Director General) */
  const TRN_OCT_PARTS = [
    { key: 'line',     km: 'Line Loss (GS ទៅ GS)',    en: 'Line loss (GS to GS)',          pct: 2.27, kwh: 40430364, level: 1 },
    { key: 'tr',       km: 'ត្រង់ស្វូ HV ដល់ Incoming', en: 'HV transformer to incoming',    pct: 0.28, kwh: 5028200,  level: 2 },
    { key: 'mv',       km: 'Incoming ដល់ 22 kV ចេញ',   en: 'Incoming to 22 kV outgoing',    pct: 0.10, kwh: 1853253,  level: 2 },
    { key: 'imp22',    km: '22 kV Import',             en: '22 kV import',                  pct: 0.03, kwh: 622589,   level: 2 },
  ];
  const TRN_OCT_LETTER_TOTAL = { pct: 2.58, kwh: 45993396 };

  /* Distribution loss % (EDC total, dispatched − sold ÷ dispatched).
     Study 7.A.1: Jan–Sep 2026 = 2.21%, Mar 4.97%, Aug 0.01%, Sep 3.40%, one negative month,
     range −0.4 to 5.0. Other monthly values: sample, chosen to fit those figures.
     October: consumption not uploaded yet → missing. */
  const DST_PCT = {
    '2026-01': 1.60, '2026-02': -0.40, '2026-03': 4.97, '2026-04': 2.70, '2026-05': 2.40,
    '2026-06': 2.20, '2026-07': 2.30, '2026-08': 0.01, '2026-09': 3.40, '2026-10': null, '2026-11': 2.35, '2026-12': 2.48,
  };
  /* any later month (the list runs to the current month): sample figures so every month shows data */
  MONTHS.forEach(m => { if (A_TRN[m] == null) A_TRN[m] = Math.round(1760e6 * (1 + _noise('a' + m, 0.03)));
    if (m !== '2026-10' && TRN_PCT[m] == null) TRN_PCT[m] = +(2.70 + _noise('t' + m, 0.06)).toFixed(2);
    if (DST_PCT[m] === undefined) DST_PCT[m] = +(2.45 + _noise('d' + m, 0.3)).toFixed(2); });
  /* the month whose sample shows the open-month cases (alerts, waiting readings, billing not uploaded): Oct 2026, as before */
  const OPEN_MONTH = '2026-10';
  const DST_STUDY_MONTHS = ['2026-03', '2026-08', '2026-09'];

  const L1_SHARE   = 40430364 / 47934406; /* share of transmission loss on lines (Oct parts) */
  const CD_SHARE   = 0.072;  /* sample: large customers C, D of energy leaving the GS */
  const DIRECT_SHARE = 0.035; /* sample: plants supplying 22/35 kV directly, of A */

  function balance(m) {
    const aTrn = A_TRN[m];
    if (aTrn === undefined) {
      const missing = { kwh: null, pct: null, status: 'missing' };
      return { month: m, A: null, aTrn: null, direct: null, B: null, CD: null, E: null,
        l1: { ...missing }, l2: { ...missing }, trn: { ...missing }, dst: { ...missing, inKwh: null, sold: null, negative: false } };
    }
    let trnLoss, l1, l2;
    if (m === '2026-10') {
      l1 = TRN_OCT_PARTS[0].kwh;
      l2 = TRN_OCT_PARTS.slice(1).reduce((s, p) => s + p.kwh, 0);
      trnLoss = l1 + l2;
    } else {
      trnLoss = aTrn * TRN_PCT[m] / 100;
      l1 = trnLoss * L1_SHARE;
      l2 = trnLoss - l1;
    }
    const B   = aTrn - l1;
    const out = B - l2;                 /* C + D + E */
    const CD  = out * CD_SHARE;
    const E   = out - CD;
    const direct = aTrn * DIRECT_SHARE;
    const A   = aTrn + direct;          /* all plants + imports, incl. direct supply */

    const dPct  = DST_PCT[m];
    const dIn   = E + direct;
    const dLoss = dPct === null ? null : dIn * dPct / 100;
    const sold  = dLoss === null ? null : dIn - dLoss;

    return {
      month: m,
      A, aTrn, direct, B, CD, E,
      l1: { kwh: l1, pct: l1 / aTrn * 100, status: m === '2026-10' ? 'partial' : 'measured' }, /* Oct: line 172 reading missing */
      l2: { kwh: l2, pct: l2 / B * 100,    status: 'measured' },
      trn: { kwh: trnLoss, pct: trnLoss / aTrn * 100, status: m === '2026-10' ? 'partial' : 'measured', src: m === '2026-10' ? 'study' : 'sample' },
      dst: {
        inKwh: dIn, kwh: dLoss, pct: dPct, sold,
        status: dPct === null ? 'missing' : 'measured',
        src: DST_STUDY_MONTHS.includes(m) ? 'study' : 'sample',
        negative: dPct !== null && dPct < 0,
      },
    };
  }

  function ytd(upTo) {
    const ms = MONTHS.filter(month => month.slice(0, 4) === upTo.slice(0, 4) && month <= upTo);
    let aTrn = 0, trnLoss = 0, dIn = 0, dLoss = 0, dMonths = 0;
    ms.forEach(m => {
      const b = balance(m);
      aTrn += b.aTrn; trnLoss += b.trn.kwh;
      if (b.dst.kwh !== null) { dIn += b.dst.inKwh; dLoss += b.dst.kwh; dMonths++; }
    });
    return {
      months: ms.length,
      trnPct: aTrn ? trnLoss / aTrn * 100 : null,
      dstPct: dMonths ? dLoss / dIn * 100 : null,
      dstMonths: dMonths,
    };
  }

  /* L3–L5 on the pilot only (Set 1: GS01‑F40 / GS11‑F9). Sample values. */
  const PILOT_LEVELS = {
    l3: { pct: 1.84, kwh: 61420,  status: 'measured', note_km: 'គូ Feeder GS01‑F40 / GS11‑F9 (សំណុំ ១)', note_en: 'Feeder pair GS01‑F40 / GS11‑F9 (Set 1)' },
    l4: { pct: 3.12, kwh: 18930,  status: 'partial',  note_km: 'កាប៊ីន EDC CHECK លើ GS01‑F40 · Billing រយៈពេលដូចគ្នា', note_en: 'EDC CHECK cabins on GS01‑F40 · billing in the same period' },
    l5: { pct: null, kwh: null,   status: 'missing',  note_km: 'កាប៊ីន EDC CHECK លើ GS11‑F9 · Billing មិនទាន់ស្ថិតក្នុងរយៈពេលដូចគ្នា', note_en: 'EDC CHECK cabins on GS11‑F9 · billing not yet in the same period' },
  };

  const DEPTS = ['gen', 'trn', 'dst'];

  /* ════════════════════════════════════════════════════════
     GENERATION
     ════════════════════════════════════════════════════════ */

  /* Study 5.A.1 — meter inventory (totals re-added in the study) */
  const GEN_INVENTORY = [
    { type: 't_fuel',    plants: 9,  lg: 24,  edmi: 12,  mit: 6, cewe: 0, meters: 42,  codes: 'C2, C3, C5, C6, C7, KEP, CEP, GTS, SNTA' },
    { type: 't_hydro',   plants: 9,  lg: 46,  edmi: 2,   mit: 0, cewe: 2, meters: 50,  codes: 'K1, K3, Kamchay, Atay, LSRC, Tatay, HPLSS2, Sek Sork, KPSP' },
    { type: 't_coal',    plants: 5,  lg: 24,  edmi: 0,   mit: 0, cewe: 0, meters: 24,  codes: 'CEL, CEL‑II, CIIDG, HSPGC, ODMPI' },
    { type: 't_biomass', plants: 3,  lg: 6,   edmi: 0,   mit: 0, cewe: 0, meters: 6,   codes: 'IED, KYSR, PPS' },
    { type: 't_solar',   plants: 22, lg: 102, edmi: 100, mit: 0, cewe: 0, meters: 202, codes: 'SNTF … Tai Seng' },
  ];
  const GEN_TOTALS = { rows: 48, sections: 47, meters: 324, lg: 202, edmi: 114, mit: 6, cewe: 2, threshold: 0.4 };
  const GEN_OFFLINE_METERS = 38; /* sample: "part offline" in the study */

  /* Plants shown in the prototype (codes from the study list; other fields sample).
     outOct = physical energy out, GWh, October 2026 (sample). direct = supplies 22/35 kV directly. */
  const PLANTS = [
    { code: 'HPLSS2',  owner: 'IPP', type: 't_hydro',   kv: '230 kV', lc: 'lc_commercial', meters: 8,  offline: 0, outOct: 190.4, cod: '2018-12-20' },
    { code: 'LSRC',    owner: 'IPP', type: 't_hydro',   kv: '230 kV', lc: 'lc_commercial', meters: 6,  offline: 0, outOct: 168.2, cod: '2015-01-15' },
    { code: 'Tatay',   owner: 'IPP', type: 't_hydro',   kv: '115 kV', lc: 'lc_commercial', meters: 6,  offline: 0, outOct: 92.5,  cod: '2015-03-01' },
    { code: 'Kamchay', owner: 'IPP', type: 't_hydro',   kv: '115 kV', lc: 'lc_commercial', meters: 6,  offline: 0, outOct: 61.3,  cod: '2011-12-07' },
    { code: 'Atay',    owner: 'IPP', type: 't_hydro',   kv: '115 kV', lc: 'lc_commercial', meters: 4,  offline: 2, outOct: 38.7,  cod: '2014-05-01' },
    { code: 'K3',      owner: 'IPP', type: 't_hydro',   kv: '115 kV', lc: 'lc_commercial', meters: 4,  offline: 0, outOct: 9.8,   cod: '2013-01-01' },
    { code: 'K1',      owner: 'IPP', type: 't_hydro',   kv: '22 kV',  lc: 'lc_commercial', meters: 2,  offline: 2, outOct: 3.6,   cod: '2002-05-01', direct: true },
    { code: 'CEL',     owner: 'IPP', type: 't_coal',    kv: '115 kV', lc: 'lc_commercial', meters: 4,  offline: 0, outOct: 142.6, cod: '2014-06-01' },
    { code: 'CEL‑II',  owner: 'IPP', type: 't_coal',    kv: '230 kV', lc: 'lc_commercial', meters: 4,  offline: 0, outOct: 175.9, cod: '2016-07-01' },
    { code: 'CIIDG',   owner: 'IPP', type: 't_coal',    kv: '230 kV', lc: 'lc_commercial', meters: 6,  offline: 0, outOct: 236.4, cod: '2019-08-01' },
    { code: 'HSPGC',   owner: 'IPP', type: 't_coal',    kv: '230 kV', lc: 'lc_commercial', meters: 6,  offline: 0, outOct: 248.1, cod: '2023-03-01' },
    { code: 'ODMPI',   owner: 'IPP', type: 't_coal',    kv: '230 kV', lc: 'lc_trial',      meters: 4,  offline: 0, outOct: 41.2,  cod: '2026-12-01' },
    { code: 'KEP',     owner: 'EDC', type: 't_fuel',    kv: '115 kV', lc: 'lc_commercial', meters: 4,  offline: 2, outOct: 12.4,  cod: '2009-01-01' },
    { code: 'C7',      owner: 'EDC', type: 't_fuel',    kv: '22 kV',  lc: 'lc_commercial', meters: 4,  offline: 4, outOct: -0.12, cod: '2006-01-01', direct: true },
    { code: 'IED',     owner: 'IPP', type: 't_biomass', kv: '22 kV',  lc: 'lc_commercial', meters: 2,  offline: 2, outOct: 2.9,   cod: '2017-04-01', direct: true },
    { code: 'SNTF',    owner: 'IPP', type: 't_solar',   kv: '22 kV',  lc: 'lc_commercial', meters: 10, offline: 0, outOct: 7.8,   cod: '2019-09-01', direct: true },
    { code: 'Tai Seng', owner: 'IPP', type: 't_solar',   kv: '22 kV',  lc: 'lc_commercial', meters: 8,  offline: 0, outOct: 5.1,   cod: '2026-06-15', direct: true },
  ];

  /* Status by date of each source (sample dates; COD from the plant list).
     testing → commercial (COD) → suspended → retired. planned = date given by Planning, not reached yet. */
  const STATUS_EXTRA = {
    'ODMPI':    [{ st: 'st_testing', from: '2026-08-05' }, { st: 'st_commercial', from: '2026-12-01', planned: true }],
    'Tai Seng': [{ st: 'st_testing', from: '2026-04-02' }, { st: 'st_commercial', from: '2026-06-15' }],
    'C7':       [{ st: 'st_commercial', from: '2006-01-01' }, { st: 'st_suspended', from: '2025-07-01' }],
  };
  function _baseStatus(code) {
    if (STATUS_EXTRA[code]) return STATUS_EXTRA[code];
    const x = (Storage.get('gen_sources_extra') || []).find(e => e.code === code);
    if (x) return [{ st: x.status, from: x.from }];
    const p = PLANTS.find(e => e.code === code) || IMPORT_SOURCES.find(e => e.code === code);
    return p ? [{ st: 'st_commercial', from: p.cod }] : [];
  }
  function statusPeriods(code) {
    const added = (Storage.get('gen_status_extra') || {})[code] || [];
    return _baseStatus(code).concat(added).slice().sort((x, y) => x.from.localeCompare(y.from));
  }
  function addStatus(code, st, from) {
    const all = Storage.get('gen_status_extra') || {};
    (all[code] = all[code] || []).push({ st, from });
    Storage.set('gen_status_extra', all);
  }
  function statusAt(code, date) {
    const ps = statusPeriods(code).filter(e => e.from <= date);
    return ps.length ? ps[ps.length - 1] : { st: 'st_none', from: null };
  }
  /* Import sources (energy is one aggregate row in Energy out; meter points sample) */
  const IMPORT_SOURCES = [
    { code: 'EVN', owner: 'import', type: 't_import', country_km: 'វៀតណាម', country_en: 'Vietnam', kv: '230 kV', meters: 4, offline: 0, cod: '2009-12-01' },
    { code: 'EDL', owner: 'import', type: 't_import', country_km: 'ឡាវ', country_en: 'Laos', kv: '115 kV', meters: 2, offline: 0, cod: '2010-01-01' },
  ];

  /* Generation per plant for a month (kWh). Rows: listed plants + aggregate rows so totals match the balance. */
  function genEnergy(m) {
    if (!hasSampleMonth(m)) return [];
    const b = balance(m);
    const fOct = A_TRN[m] / A_TRN['2026-10'];
    const rows = PLANTS.map(p => {
      const n = _noise(p.code + m, 0.06);
      let phys = p.outOct * 1e6 * fOct * (1 + n);
      if (p.code === 'Tai Seng' && m < '2026-06') phys = m < '2026-04' ? null : phys * 0.35; /* trial before COD */
      if (p.code === 'ODMPI' && m < '2026-08') phys = null;                                   /* not energised yet */
      if (p.code === 'C7') phys = p.outOct * 1e6 * (1 + n);                                   /* standby: imports for aux */
      const test = _testEnergy(p.code, m);
      const preCod = (phys !== null && m < p.cod.slice(0, 7)) ? phys - test : 0;
      const billable = phys === null ? null : phys - test; /* energy before COD stays in energy out; shown separately (tariff differs) */
      let status = p.offline === p.meters ? 'manual' : (p.offline > 0 ? 'manual' : 'measured');
      if (p.code === 'Atay' && m === OPEN_MONTH) status = 'estimated';
      if (phys === null) status = (p.code === 'ODMPI' || p.code === 'Tai Seng') ? 'na' : 'missing';
      return { code: p.code, type: p.type, kv: p.kv, direct: !!p.direct, phys, test, preCod, billable, status, src: 'sample' };
    });
    const listedTrn    = rows.filter(r => !r.direct).reduce((s, r) => s + (r.phys || 0), 0);
    const listedDirect = rows.filter(r =>  r.direct).reduce((s, r) => s + (r.phys || 0), 0);
    const imports = 340e6 * fOct;
    rows.push({ code: 'IMPORT', agg: 'imports', type: null, kv: '230/115 kV', direct: false, phys: imports, test: 0, preCod: 0, billable: imports, status: 'measured', src: 'sample' });
    const otherTrn = b.aTrn - listedTrn - imports;
    const otherDirect = b.direct - listedDirect;
    rows.push({ code: 'OTHER', agg: 'other_trn', type: null, kv: '230/115 kV', direct: false, phys: otherTrn, test: 0, preCod: 0, billable: otherTrn, status: 'measured', src: 'sample' });
    rows.push({ code: 'OTHER‑D', agg: 'other_direct', type: null, kv: '22/35 kV', direct: true, phys: otherDirect, test: 0, preCod: 0, billable: otherDirect, status: 'manual', src: 'sample' });
    return rows;
  }

  /* Test periods (sample) */
  const TEST_PERIODS = [
    { id: 'TP‑01', plant: 'Kamchay',  reason: 'test_meter',   start: '2026-03-10 08:00', end: '2026-03-11 17:00', kwh: 412000 },
    { id: 'TP‑02', plant: 'Tai Seng', reason: 'test_machine', start: '2026-04-02 07:00', end: '2026-06-14 24:00', kwh: 1865000 },
    { id: 'TP‑03', plant: 'ODMPI',    reason: 'test_machine', start: '2026-08-05 06:00', end: '2026-10-31 24:00', kwh: 64250000 },
    { id: 'TP‑04', plant: 'CIIDG',    reason: 'test_meter',   start: '2026-09-22 09:00', end: '2026-09-22 15:00', kwh: 1950000 },
  ];
  function _testEnergy(code, m) {
    return TEST_PERIODS.filter(t => t.plant === code && t.start.slice(0, 7) <= m && t.end.slice(0, 7) >= m)
      .reduce((s, t) => {
        const months = _monthSpan(t.start, t.end);
        return s + t.kwh / months;
      }, 0);
  }
  function _monthSpan(a, b) {
    const [ya, ma] = a.split('-').map(Number), [yb, mb] = b.split('-').map(Number);
    return (yb - ya) * 12 + (mb - ma) + 1;
  }

  const COD_TARIFF = [
    { plant: 'ODMPI',    cod: '2026-12-01', tariff: 7.85, from: '2026-12-01', note_km: 'ថ្ងៃ COD ពីនាយកដ្ឋានផែនការ', note_en: 'COD date from the Planning Dept' },
    { plant: 'Tai Seng', cod: '2026-06-15', tariff: 3.88, from: '2026-06-15', note_km: 'អំណានដំបូងគ្រប 2 ខែ (មេសា–មិថុនា)', note_en: 'First reading covers 2 months (Apr–Jun)' },
    { plant: 'HSPGC',    cod: '2023-03-01', tariff: 7.70, from: '2023-03-01' },
    { plant: 'HPLSS2',   cod: '2018-12-20', tariff: 6.95, from: '2019-01-01' },
  ];

  /* Formula versions (BR‑02, BR‑10). HPLSS2 example from the study. */
  const FORMULAS = [
    { plant: 'HPLSS2', ver: 'v1', expr: 'Export − Import − Auxiliary', from: '2018-12-20', ref: '—', state: 'formula_old',
      terms: [['Export', 'HPLSS2‑M1 · 2.8.0', 1], ['Import', 'HPLSS2‑M1 · 1.8.0', 1], ['Auxiliary', 'HPLSS2‑AUX · 1.8.0', 1]] },
    { plant: 'HPLSS2', ver: 'v2', expr: 'Export − Import − Auxiliary − Wheeling', from: '2021-10-13', ref: 'Minutes 13 Oct 2021', state: 'formula_current',
      terms: [['Export', 'HPLSS2‑M1 · 2.8.0', 1], ['Import', 'HPLSS2‑M1 · 1.8.0', 1], ['Auxiliary', 'HPLSS2‑AUX · 1.8.0', 1], ['Wheeling', null, 0]] },
    { plant: 'LSRC', ver: 'v1', expr: 'Export − Import − Auxiliary', from: '2015-01-15', ref: '—', state: 'formula_current',
      terms: [['Export', 'LSRC‑M1 · 2.8.0', 1], ['Import', 'LSRC‑M1 · 1.8.0', 1], ['Auxiliary', 'LSRC‑AUX · 1.8.0', 1]] },
    { plant: 'Tai Seng', ver: 'v1', expr: 'Export − Import', from: '2026-06-15', ref: '—', state: 'formula_current',
      terms: [['Export', 'TSG‑M1 · 2.8.0', 1], ['Import', 'TSG‑M1 · 1.8.0', 1]] },
    { plant: 'CEL‑II', ver: 'v1', expr: 'Export − Import − Auxiliary', from: '2016-07-01', ref: '—', state: 'formula_current',
      terms: [['Export', 'CEL2‑M1 · 2.8.0', 1], ['Import', 'CEL2‑M1 · 1.8.0', 1], ['Auxiliary', 'CEL2‑AUX · 1.8.0', 1]] },
  ];

  function mainBackupPeriod(m, includePractice = false) {
    const period = SetupData.recordedReadingPeriod(m);
    const practice = includePractice && Storage.get('gen_mb_practice_' + m);
    return practice ? { ...period, practice: { ...practice, month: m } } : period;
  }

  function compareMainBackup(m, mainMeter, backupMeter, reg, period = mainBackupPeriod(m), tests = Storage.get('test_extra') || []) {
    const key = meter => 'gen|m|' + meter.id + (meter.regs[0] === reg ? '' : '|' + reg);
    const mainKey = key(mainMeter), backupKey = key(backupMeter);
    const practice = period.practice && !period.current[mainKey] && !period.current[backupKey];
    const readings = practice ? period.practice : period;
    const mainRecord = SetupData.recordedMeterEnergy(readings, mainKey, mainMeter, reg, Number(mainMeter.mult) || 1);
    const backupRecord = SetupData.recordedMeterEnergy(readings, backupKey, backupMeter, reg, Number(backupMeter.mult) || 1);
    if (!mainRecord || !backupRecord || mainRecord.start !== backupRecord.start || mainRecord.end !== backupRecord.end) return null;

    const testEnergy = meter => tests.reduce((total, test) => {
      if (!test.start || !test.end || test.start < mainRecord.start || test.end > mainRecord.end) return total;
      return total + (Number(test.byMeter?.[meter.id]?.[reg]) || 0);
    }, 0);
    const mainTest = testEnergy(mainMeter), backupTest = testEnergy(backupMeter);
    const main = mainRecord.energy - mainTest, backup = backupRecord.energy - backupTest;
    if (main < 0 || backup < 0) return null;
    const limit = SetupData.thresholds().find(t => t.key === 'gen_mb').pct;
    const diff = main ? (main - backup) / main * 100 : backup === 0 ? 0 : null;
    return {
      main, backup, diff, gap: Math.abs(main - backup), over: diff === null || Math.abs(diff) > limit, limit,
      testOut: mainTest + backupTest, practice: !!practice,
    };
  }

  function mainBackup(m, includePractice = false) {
    const period = mainBackupPeriod(m, includePractice);
    const tests = Storage.get('test_extra') || [];
    const acked = Storage.get('mb_ack_' + m) || {};
    const mapped = GenMeter.list().filter(meter => meter.point && meter.plantId);
    const rows = [];
    for (const plant of GenReport.rows()) {
      const meters = mapped.filter(meter => meter.plantId === plant.id);
      for (const main of meters.filter(meter => meter.role === 'Main')) {
        const point = GenMeter.ptKey(main);
        const backup = meters.find(meter => meter.role === 'Backup' && GenMeter.ptKey(meter) === point);
        if (!backup) continue;
        for (const reg of main.regs || []) {
          if (!(backup.regs || []).includes(reg)) continue;
          const mainInstall = GenMeter.regStart(main)[reg]?.install;
          const backupInstall = GenMeter.regStart(backup)[reg]?.install;
          if ([mainInstall, backupInstall].some(date => date && date.slice(0, 7) > m)) continue;
          const figures = compareMainBackup(m, main, backup, reg, period, tests);
          const key = ['mapped', plant.id, main.id, backup.id, reg].join('|');
          const reason = figures?.over && !figures.practice ? acked[key] || '' : '';
          const state = !figures ? 'pending' : figures.over ? (reason ? 'mb_state_ack' : 'mb_state_open') : 'mb_state_ok';
          rows.push({
            main: null, backup: null, diff: null, gap: null, over: false, ...figures,
            key, plant: GenReport.METER_CODE[plant.name] || plant.code || plant.name,
            plantName: plant.name, pair: main.serial + ' / ' + backup.serial, reg, line: main.line,
            reactive: GenConf.reg(reg)?.unit === 'kVar', raise: !!figures?.over, state, reason,
            status: figures ? 'manual' : 'missing',
          });
        }
      }
    }
    return rows;
  }

  function ackMainBackup(m, key, reason) {
    const acked = Storage.get('mb_ack_' + m) || {};
    acked[key] = reason || '—';
    Storage.set('mb_ack_' + m, acked);
    logAudit('Main/Backup', key + ' · ' + m, reason);
  }

  /* ════════════════════════════════════════════════════════
     ALERTS (all departments, ranked by kWh)
     ════════════════════════════════════════════════════════ */
  function alerts(m) {
    return AlertService.collect(m).filter(a => a.state !== 'closed');
  }
  function alertCount() { return alerts(getMonth()).length; }

  /* ── Meter data coverage (dashboard) ─────────────────── */
  const COVERAGE = [
    { dept: 'gen', total: 324, hes: 324 - GEN_OFFLINE_METERS, src: 'sample', label_km: 'នាឡិកាស្ទង់រោងចក្រ', label_en: 'Plant meters' },
    { dept: 'trn', total: 111, hes: 79, src: 'sample', label_km: 'ឯកសារ GS 95 · Solar 13 · BESS 3', label_en: 'GS 95 · Solar 13 · BESS 3' },
    { dept: 'dst', total: 188, hes: 87, src: 'study', label_km: 'EDC CHECK សាកល្បង (៨ កញ្ញា ២០២៦)', label_en: 'EDC CHECK pilot (8 Sep 2026)' },
  ];

  /* ── Audit log (shared, used by Setup › Audit log) ──── */
  function logAudit(what, target, detail, dept) {
    const log = Storage.get('audit') || [];
    const u = (typeof AuthService !== 'undefined' && AuthService.getUser()) || { name: '—' };
    if (!dept && typeof Router !== 'undefined' && Router.current) { const g = (Router.current() || '').split('/')[1]; dept = ['gen', 'trn', 'dst'].includes(g) ? g : ''; }
    log.unshift({ at: new Date().toISOString().replace('T', ' ').slice(0, 16), user: u.name, what, target, detail: detail || '', dept: dept || '' });
    Storage.set('audit', log.slice(0, 200));
  }

  return {
    MONTHS, OPEN_MONTH, latestDataMonth, isMonth, yearMonths, hasSampleMonth, getMonth, setMonth,
    balance, ytd, TRN_OCT_PARTS, TRN_OCT_LETTER_TOTAL, PILOT_LEVELS,
    DEPTS,
    GEN_INVENTORY, GEN_TOTALS, GEN_OFFLINE_METERS, PLANTS, IMPORT_SOURCES, statusPeriods, statusAt, addStatus, genEnergy, TEST_PERIODS, COD_TARIFF, FORMULAS,
    mainBackup, mainBackupPeriod, compareMainBackup, ackMainBackup,
    alerts, alertCount, COVERAGE, logAudit,
  };
})();
