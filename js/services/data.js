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

  /* Transmission months in the department's workbooks (TrnReportData, «VI. Monthly Loss 2026» and
     «II.115-230kV.2026»): energy in (A), sold and loss; L1 = A − energy into the GS at HV, L2 = the rest. */
  function _trnDoc(m) {
    if (typeof TrnReportData === 'undefined' || !/^2026-/.test(m)) return null;
    const i = +m.slice(5) - 1, y = TrnReportData.years['2026'] && TrnReportData.years['2026'][i], hv = TrnReportData.hvTotal[i];
    return y && y[0] != null && hv != null ? { aTrn: y[0], sold: y[1], loss: y[2], hv } : null;
  }

  function _dstDoc(m) {
    if (typeof DstLbp === 'undefined') return null;
    return DstLbp.month('edc', m.slice(0, 4), +m.slice(5) - 1);
  }

  function balance(m) {
    const doc = _trnDoc(m);
    /* only months in the Transmission documents (to October 2026): a later month has no sample figure */
    const aTrn = doc ? doc.aTrn : m === '2026-10' ? A_TRN[m] : undefined;
    if (aTrn === undefined) {
      const missing = { kwh: null, pct: null, status: 'missing' };
      return { month: m, A: null, aTrn: null, direct: null, B: null, CD: null, E: null,
        l1: { ...missing }, l2: { ...missing }, trn: { ...missing }, dst: { ...missing, inKwh: null, sold: null, negative: false } };
    }
    let trnLoss, l1, l2;
    if (doc) {
      trnLoss = doc.loss;
      l1 = doc.aTrn - doc.hv;
      l2 = trnLoss - l1;
    } else if (m === '2026-10') {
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

    /* Distribution: the EDC row of LBP 09-2026 (dispatch − sales) when the document has the month; no sample after it */
    const lb = _dstDoc(m);
    const dPct  = lb ? lb.pct : null;
    const dIn   = lb ? lb.d : null;
    const dLoss = lb ? lb.loss : null;
    const sold  = lb ? lb.s : null;

    return {
      month: m,
      A, aTrn, direct, B, CD, E,
      l1: { kwh: l1, pct: l1 / aTrn * 100, status: doc ? 'doc' : m === '2026-10' ? 'partial' : 'measured' }, /* Oct sample: line 172 reading missing */
      l2: { kwh: l2, pct: l2 / B * 100,    status: doc ? 'doc' : 'measured' },
      trn: { kwh: trnLoss, pct: trnLoss / aTrn * 100, status: doc ? 'doc' : m === '2026-10' ? 'partial' : 'measured', src: doc || m === '2026-10' ? 'study' : 'sample', doc: !!doc },
      dst: {
        inKwh: dIn, kwh: dLoss, pct: dPct, sold,
        status: lb ? 'doc' : 'missing',
        src: lb ? 'study' : 'missing', doc: !!lb,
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
    l3: { pct: 1.84, kwh: 61420,  status: 'measured', note_km: 'គូទ្វារចរន្ត GS01‑F40 / GS11‑F9 (សំណុំ ១)', note_en: 'Feeder pair GS01‑F40 / GS11‑F9 (Set 1)' },
    l4: { pct: 3.12, kwh: 18930,  status: 'partial',  note_km: 'ត្រង់ស្វូ → កាប៊ីន EDC CHECK លើ GS01‑F40 · Billing រយៈពេលដូចគ្នា', note_en: 'Transformer → EDC CHECK cabins on GS01‑F40 · billing in the same period' },
    l5: { pct: null, kwh: null,   status: 'missing',  note_km: 'ត្រង់ស្វូ → កាប៊ីន EDC CHECK លើ GS11‑F9 · Billing មិនទាន់ស្ថិតក្នុងរយៈពេលដូចគ្នា', note_en: 'Transformer → EDC CHECK cabins on GS11‑F9 · billing not yet in the same period' },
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
  const typeKey = p => GenReport.kindOf(p) === 'import' ? 't_import' : 't_' + p.type.toLowerCase();
  function sources(imports) {
    const meters = GenMeter.list();
    return GenReport.meterPlants().filter(p => (GenReport.kindOf(p) === 'import') === imports).map(p => {
      const ms = meters.filter(x => x.plantId === p.id);
      return { code: p.code || p.id, name: p.name, type: typeKey(p), owner: imports ? 'import' : p.src === 'EDC' ? 'EDC' : 'IPP',
        kv: p.kv ? p.kv + ' kV' : '—', direct: p.direct === 'yes', meters: ms.length,
        offline: ms.filter(x => x.data === 'manual').length, cod: p.cod || '' };
    });
  }
  function _baseStatus(code) {
    const x = (Storage.get('gen_sources_extra') || []).find(e => e.code === code);
    if (x) return [{ st: x.status, from: x.from }];
    const p = GenReport.rows().find(r => r.code === code || r.name === code);
    return p?.cod ? [{ st: 'st_commercial', from: p.cod }] : [];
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
  // Tab 2 records net dispatch. It does not establish settlement or GS readings.
  function genEnergy(m) {
    return GenReport.rows().map(p => {
      const phys = GenReport.value(p, m);
      const entered = GenReport.entered(p, m);
      return { id: p.id, month: m, code: p.code || p.id, name: p.name, owner: p.src, type: typeKey(p), kind: p.type, kv: p.kv ? p.kv + ' kV' : '—',
        direct: p.direct === 'yes' ? true : p.direct === 'no' ? false : null,
        phys, test: null, preCod: null, billable: null,
        status: phys == null ? 'missing' : entered ? 'manual' : 'doc',
        src: phys == null ? '' : entered ? 'ELMS' : 'Tab 2 · 2026-09' };
    });
  }
  function dispatchTotal(rows) {
    const values = rows.map(r => r.phys).filter(Number.isFinite);
    if (!values.length) return null;

    const month = rows[0].month, monthIndex = GenReport.MONTHS.indexOf(month);
    if (monthIndex >= 0 && rows.every(r => r.month === month)) {
      const ids = new Set(rows.map(r => r.id));
      const reportedOwnerTotal = owner => {
        const source = GenReport.rows().filter(p => p.src === owner);
        const selected = rows.filter(r => r.owner === owner);
        if (selected.length !== source.length || source.some(p => !ids.has(p.id)) ||
            !GenReport.unchangedSource(source, owner, month)) return null;
        const total = GenReport.TOTALS[owner]?.m?.[monthIndex];
        return Number.isFinite(total) ? total : null;
      };
      const owners = [...new Set(rows.map(r => r.owner))];
      if (owners.length === 1 && (owners[0] === 'EDC' || owners[0] === 'IPPs')) {
        const total = reportedOwnerTotal(owners[0]);
        if (total !== null) return total;
      }
      if (owners.length === 2 && ['EDC', 'IPPs'].every(owner => owners.includes(owner)) &&
          ['EDC', 'IPPs'].every(owner => reportedOwnerTotal(owner) !== null)) {
        const total = GenReport.TOTALS.grand.m[monthIndex];
        if (Number.isFinite(total)) return total;
      }
    }

    return Math.round(values.reduce((s, v) => s + v, 0) * 100) / 100;
  }
  const TEST_PERIODS = [], COD_TARIFF = [];
  const FORMULAS = [{ plant: 'HPLSS2', expr: 'A⁺ + B⁺ + C⁺ − A⁻ − B⁻ − C⁻', from: '2021-09-01',
    ref: 'MoM EDC–HPLSS2 13-10-2021', state: 'formula_current' }];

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
      main, backup, diff, gap: Math.abs(main - backup), limit,
      // Review starts at the limit. Alerts retain the existing strict exceedance rule.
      needsReview: diff !== null && Math.abs(diff) >= limit,
      over: diff === null || Math.abs(diff) > limit,
      testOut: mainTest + backupTest, practice: !!practice,
    };
  }

  function mainBackup(m, includePractice = false) {
    const period = mainBackupPeriod(m, includePractice);
    const tests = Storage.get('test_extra') || [];
    const mapped = GenMeter.list().filter(meter => meter.point && meter.plantId);
    const rows = [];
    for (const plant of GenReport.meterPlants()) {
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
          const state = !figures ? 'pending' : figures.over ? 'mb_state_open' : 'mb_state_ok';
          rows.push({
            main: null, backup: null, diff: null, gap: null, over: false, ...figures,
            key, plant: GenReport.METER_CODE[plant.name] || plant.code || plant.name,
            plantName: plant.name, pair: main.serial + ' / ' + backup.serial, reg, line: main.line,
            reactive: GenConf.reg(reg)?.unit === 'kVar', raise: !!figures?.over, state,
            status: figures ? 'manual' : 'missing',
          });
        }
      }
    }
    return rows;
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
    { dept: 'gen', get total() { return GenMeter.list().length; }, get hes() { return GenMeter.list().filter(x => x.data === 'HES').length; }, src: 'ELMS', label_km: 'នាឡិកាស្ទង់រោងចក្រ', label_en: 'Plant meters' },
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
    GEN_INVENTORY, GEN_TOTALS, get GEN_OFFLINE_METERS() { return GenMeter.list().filter(x => x.data === 'manual').length; },
    get PLANTS() { return sources(false); }, get IMPORT_SOURCES() { return sources(true); }, dispatchTotal, statusPeriods, statusAt, addStatus, genEnergy, TEST_PERIODS, COD_TARIFF, FORMULAS,
    mainBackup, mainBackupPeriod, compareMainBackup,
    alerts, alertCount, COVERAGE, logAudit,
  };
})();
