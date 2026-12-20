'use strict';
/* ═══════════════════════════════════════════════════════════
   DstData — Distribution Business Dept (study section 7, 7.A)
   ERD 7.A.6: NODE, ENERGY_IN (E), METER (Feeder / EDC CHECK),
   READING, CUSTOMER (C, D, other), MONTHLY_CONSUMPTION,
   LOSS_RESULT, ALERT, NETWORK_CHANGE.
   E comes from TrnData.feederE (Transmission hand-over).
   ═══════════════════════════════════════════════════════════ */
const DstData = (() => {

  function _noise(seed, spread) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (((h >>> 0) % 10000) / 10000 - 0.5) * 2 * spread;
  }
  const _u = seed => (_noise(seed, 1) + 1) / 2; /* 0..1 */

  /* ── Middleware pilot, Phnom Penh, 8 Sep 2026 (study 7.A.1) ── */
  const SETS = [
    { id: 1, feeders: ['GS01‑F40', 'GS11‑F9'], meters: 25, edmi: 18, lg: 7, other: 0, connected: 25, rows: 25, mv: 14, lv: 7, check: 4, none: 0, comm: '22 × 4G modem · 3 × Angkor AE&C gateway' },
    { id: 2, feeders: ['GS02‑F33', 'GS09‑F8'], meters: 53, edmi: 35, lg: 17, other: 1, connected: 0, rows: 56, mv: 26, lv: 5, check: 22, none: 3, comm: '—' },
    { id: 3, feeders: ['GS01‑F28', 'GS09‑F1', 'GS09‑F17', 'GS02‑F19'], meters: 110, edmi: 70, lg: 40, other: 0, connected: 62, rows: 112, mv: 56, lv: 35, check: 16, none: 5, comm: '4G modem · gateway' },
  ];
  const PILOT_TOTAL = { meters: 188, connected: 87, pct: 46, rows: 193, mv: 96, lv: 47, check: 42, none: 8, feeders: 8 };

  /* Feeder pairs with an Open point. Set 1 and 2 pairs from the study; the two Set 3 pairs are sample (to confirm). */
  const PAIRS = [
    { id: 'P1', set: 1, a: 'GS01‑F40', b: 'GS11‑F9',  src: 'study' },
    { id: 'P2', set: 2, a: 'GS02‑F33', b: 'GS09‑F8',  src: 'study' },
    { id: 'P3', set: 3, a: 'GS01‑F28', b: 'GS09‑F1',  src: 'sample' },
    { id: 'P4', set: 3, a: 'GS09‑F17', b: 'GS02‑F19', src: 'sample' },
  ];

  /* Open point moves (NETWORK_CHANGE: Open point / load transfer), sample */
  const OPEN_POINT_LOG = [
    { id: 'OP‑01', pair: 'P1', date: '2026-06-03', from: 13, to: 14, note_km: 'ស្ថានភាពដើម', note_en: 'Initial state' },
    { id: 'OP‑02', pair: 'P1', date: '2026-09-16', from: 14, to: 11, note_km: 'ផ្ទេរបន្ទុក ៣ កាប៊ីនទៅ GS11‑F9 (ជួសជុលខ្សែ)', note_en: '3 cabins moved to GS11‑F9 (line repair)' },
    { id: 'OP‑03', pair: 'P3', date: '2026-08-21', from: 24, to: 27, note_km: 'ផ្ទេរបន្ទុកទៅ GS01‑F28', note_en: 'Load moved to GS01‑F28' },
    { id: 'OP‑04', pair: 'P2', date: '2026-10-08', from: 30, to: 26, note_km: 'ផ្ទេរបន្ទុកទៅ GS09‑F8', note_en: 'Load moved to GS09‑F8' },
  ];

  /* ── Cabin rows (NODE + METER), generated to match the study counts ── */
  const TYPES_ORDER = ['mv', 'lv', 'check', 'none'];
  let _cabins = null;
  function cabins() {
    if (_cabins) return _cabins;
    const out = [];
    let seq = 0;
    SETS.forEach(s => {
      const raw = [];
      TYPES_ORDER.forEach(t => { for (let i = 0; i < s[t]; i++) raw.push({ t, k: _u(s.id + '-' + t + '-' + i) }); });
      /* mix types so each feeder gets some of each (deterministic) */
      const list = raw.sort((x, y) => x.k - y.k).map(x => x.t);
      const pairs = PAIRS.filter(p => p.set === s.id);
      let connLeft = s.connected;
      list.forEach((t, i) => {
        seq++;
        const pair = pairs[i % pairs.length];
        const idxInPair = Math.floor(i / pairs.length);
        const brand = _u('b' + seq) < s.edmi / s.meters ? 'EDMI' : (s.other && i === 3 ? 'AVS TECH' : 'L+G');
        const hasMeter = t !== 'none';
        let comm = 'none';
        if (hasMeter && connLeft > 0 && (s.id === 1 || _u('c' + seq) < 0.6)) { comm = s.id === 1 && seq > 22 ? 'gateway' : '4g'; connLeft--; }
        const kva = t === 'mv' ? [630, 1000, 1600, 2000][seq % 4] : [250, 400, 630, 1000][seq % 4];
        out.push({
          id: 'C' + String(seq).padStart(3, '0'),
          dp: 'P' + (100 + ((seq * 37) % 800)),
          set: s.id, pair: pair.id, idx: idxInPair, type: t,
          level: t === 'mv' ? 'MV' : (t === 'none' ? '—' : 'LV'),
          role: t === 'check' ? 'EDC CHECK' : (t === 'none' ? '—' : 'Main'),
          brand: hasMeter ? brand : '—', kva, ct: t === 'mv' ? '200/5A' : (kva >= 1000 ? '2500/5A' : '1500/5A'),
          comm, hasMeter,
        });
      });
    });
    _cabins = out;
    return out;
  }

  function openPointLog() { return OPEN_POINT_LOG.concat(Storage.get('dst_op') || []).sort((a, b) => a.date.localeCompare(b.date)); }
  function addOpenPoint(o) {
    const list = Storage.get('dst_op') || [];
    o.id = 'OP‑' + String(OPEN_POINT_LOG.length + list.length + 1).padStart(2, '0');
    list.push(o); Storage.set('dst_op', list);
    Object.keys(_cache).forEach(k => delete _cache[k]);
    DataService.logAudit('Open point', o.pair, o.date + ' · ' + o.from + ' → ' + o.to);
  }

  /* Open point position for a pair on a given day (cabins with idx < pos are on feeder a) */
  function openPointAt(pairId, dateStr) {
    const log = openPointLog().filter(o => o.pair === pairId && o.date <= dateStr).sort((a, b) => a.date.localeCompare(b.date));
    if (log.length) return log[log.length - 1].to;
    const n = cabins().filter(c => c.pair === pairId).length;
    return Math.round(n / 2);
  }
  function _monthEnd(m) { const [y, mo] = m.split('-').map(Number); return m + '-' + String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, '0'); }
  function feederOf(c, m) { const p = PAIRS.find(x => x.id === c.pair); return c.idx < openPointAt(c.pair, _monthEnd(m)) ? p.a : p.b; }

  /* ── Billing routes (MONTHLY_CONSUMPTION cycle dates) ──
     R1: automatic billing at month end 24:00 (new Oone Billing function) → same period
     R2: reading cycle 20th → 19th → not the same period as EDC CHECK */
  function route(c) {
    if (c.set === 1) return c.idx < 11 ? 'R1' : 'R2'; /* GS01‑F40 side: automatic billing; GS11‑F9 side: cycle 20 → 19 */
    return _u('r' + c.id) < 0.55 ? 'R1' : 'R2';
  }

  /* ── Monthly results per pair (L3) and per cabin ───── */
  const _cache = {};
  function month(m) {
    if (_cache[m]) return _cache[m];
    const fe = TrnData.feederE(m);
    const E = k => (fe.find(f => f.key === k) || {}).kwh || null;
    const billingUploaded = m !== DataService.OPEN_MONTH;
    const pairs = PAIRS.map(p => {
      const e = E(p.a) + E(p.b);
      const set = SETS.find(s => s.id === p.set);
      let pct = p.set === 1 ? 1.84 + _noise('l3' + p.id + m, 0.25) : 2.6 + _noise('l3' + p.id + m, 0.5);
      let status = p.set === 1 ? 'measured' : 'partial';
      if (set.connected === 0) { pct = null; status = 'missing'; }
      return { id: p.id, set: p.set, a: p.a, b: p.b, ea: E(p.a), eb: E(p.b), e, pct, loss: pct === null ? null : e * pct / 100, out: pct === null ? null : e * (1 - pct / 100), status, src: p.src };
    });
    const W = { mv: 1, lv: 0.15, check: 0.08, none: 0 };
    /* a few cabins with notable results (sample): high loss, and one negative month */
    const chk = cabins().filter(c => c.type === 'check' && route(c) === 'R1');
    const s1 = chk.filter(c => c.set === 1), s3 = chk.filter(c => c.set === 3);
    const SPECIAL = {};
    if (s3[0]) SPECIAL[s3[0].id] = 11.4;
    if (s3[1]) SPECIAL[s3[1].id] = 8.7;
    if (s3[3]) SPECIAL[s3[3].id] = -2.3;
    const list = cabins().map(c => {
      const pr = pairs.find(p => p.id === c.pair);
      const tot = cabins().filter(x => x.pair === c.pair).reduce((s, x) => s + W[x.type], 0);
      const base = pr.e * (1 - (pr.pct === null ? 2.5 : pr.pct) / 100) * W[c.type] / tot * (1 + _noise('k' + c.id + m, 0.12));
      let status = !c.hasMeter ? 'na' : (c.comm !== 'none' ? 'measured' : (c.set === 2 ? 'missing' : 'manual'));
      if (c.set === 3 && c.comm === 'none' && _u('mm' + c.id + m) < 0.2) status = 'missing';
      const kwh = status === 'missing' || status === 'na' ? null : base;
      const r = { ...c, feeder: feederOf(c, m), kwh, status, route: route(c) };
      if (c.type === 'check') {
        let lp = 1.5 + _u('lp' + c.id) * 4.5;
        if (SPECIAL[c.id] !== undefined) lp = SPECIAL[c.id];
        const same = r.route === 'R1';
        r.check = kwh;
        r.sale = !billingUploaded || kwh === null ? null : kwh * (1 - lp / 100);
        r.samePeriod = same;
        if (!billingUploaded) { r.lossPct = null; r.lossStatus = 'missing'; r.reason = 'billing'; }
        else if (kwh === null) { r.lossPct = null; r.lossStatus = 'missing'; r.reason = 'check'; }
        else if (!same) { r.lossPct = null; r.lossStatus = 'missing'; r.reason = 'period'; }
        else { r.lossPct = lp; r.lossKwh = kwh - r.sale; r.lossStatus = status === 'manual' ? 'manual' : 'measured'; }
      }
      return r;
    });
    _cache[m] = { pairs, cabins: list, billingUploaded };
    return _cache[m];
  }

  /* Pilot L3–L5 for the dashboard: L3 = pair P1; L4 = EDC CHECK cabins on GS01‑F40 side; L5 = on GS11‑F9 side */
  function pilotLevels(m) {
    const d = month(m);
    const p1 = d.pairs[0];
    const agg = side => {
      const cs = d.cabins.filter(c => c.pair === 'P1' && c.type === 'check' && (side === 'a' ? c.feeder === p1.a : c.feeder === p1.b));
      const ok = cs.filter(c => c.lossPct !== null);
      if (!ok.length) return { pct: null, kwh: null, status: 'missing', reason: cs.length ? cs[0].reason : 'check' };
      const chk = ok.reduce((s, c) => s + c.check, 0), sale = ok.reduce((s, c) => s + c.sale, 0);
      return { pct: (chk - sale) / chk * 100, kwh: chk - sale, status: ok.length < cs.length ? 'partial' : 'measured' };
    };
    return { l3: { pct: p1.pct, kwh: p1.loss, status: p1.status }, l4: agg('a'), l5: agg('b') };
  }

  /* ── Alerts to provinces (DFR‑08): % and kWh thresholds, ranked by kWh, severity kWh × % ── */
  /* cabin limit from Configuration › Thresholds (dst_cab); 5% and 1,000 kWh until it is changed there */
  const _cab = () => (typeof SetupData !== 'undefined' && SetupData.thresholds().find(t => t.key === 'dst_cab')) || { pct: 5, kwh: 1000 };
  const THRESHOLD = { get pct() { return _cab().pct; }, get kwh() { return _cab().kwh; } };
  /* Letter 1442 (Loss Management Office → Kampong Cham, 08-09-2026): 14 cabins of August 2026, as written in the letter.
     pct / kwh null = «#DIV/0!» or a figure the letter does not give. Customer names are not kept. */
  const LETTER_1442 = [
    { no: 1,  cabin: 'P‑54',   grp: 'r_up_meter', pct: 90.21, kwh: 147678, other: 'mdrive', high: true },
    { no: 2,  cabin: 'S155',   grp: 'r_up_meter', pct: 0.30,  kwh: 1830,   other: 'mdrive' },
    { no: 3,  cabin: 'S136',   grp: 'r_up',       pct: 0.41,  kwh: 1730,   other: 'mdrive' },
    { no: 4,  cabin: 'PK17',   grp: 'r_up_meter', pct: 0.10,  kwh: 660,    other: 'mdrive' },
    { no: 5,  cabin: 'PS13',   grp: 'r_up_meter', pct: 0.16,  kwh: 620,    other: 'mdrive' },
    { no: 6,  cabin: 'PS08‑1 PS08', grp: 'r_overload', pct: null, kwh: null, use: 28648, note: '1Phx63A' },
    { no: 7,  cabin: 'PT30',   grp: 'r_abnormal', pct: 0.00,  kwh: 2 },
    { no: 8,  cabin: 'PC18',   grp: 'r_reactive', pct: 0.07,  kwh: 55 },
    { no: 9,  cabin: 'PT13',   grp: 'r_reactive', pct: 0.21,  kwh: 10 },
    { no: 10, cabin: 'PT29',   grp: 'r_reactive', pct: -0.12, kwh: -11 },
    { no: 11, cabin: 'PT15',   grp: 'r_reactive', pct: null,  kwh: null,   div0: true },
    { no: 12, cabin: 'PC10',   grp: 'r_plant',    pct: -0.30, kwh: -795 },
    { no: 13, cabin: 'P110',   grp: 'r_plant',    pct: -0.41, kwh: -987 },
    { no: 14, cabin: 'P‑43',   grp: 'r_use',      pct: null,  kwh: null,   div0: true },
  ];
  const KC = LETTER_1442.map(k => Object.assign({ src: 'study' }, k));

  function alerts(m) {
    const st = Storage.get('dst_alert_state') || {};
    const out = [];
    /* only the cabins of the documents (letter 1442); the pilot and sample cabins raise no alert */
    KC.forEach(k => out.push({ key: '2026-08' + k.cabin, province: 'kc', cabin: k.cabin, feeder: '—', month: '2026-08', pct: k.pct, kwh: k.kwh, grp: k.grp, src: k.src, div0: k.div0, use: k.use, other: k.other, letter: k.no }));
    out.forEach(a => {
      a.negative = a.pct !== null && a.pct < 0;
      a.noData = a.pct === null && a.kwh === null;
      a.pctOk = a.pct === null ? a.kwh >= THRESHOLD.kwh * 10 : a.pct >= THRESHOLD.pct;
      /* a cabin of letter 1442 is a request to inspect: it stays an alert whatever its size (a negative one stays «Loss អវិជ្ជមាន») */
      a.raised = !a.negative && (a.letter ? true : !a.noData && a.kwh !== null && a.kwh >= THRESHOLD.kwh && a.pctOk);
      a.severity = a.raised ? (a.kwh || a.use || 0) * (a.pct === null ? 1 : a.pct) : null;
      a.state = st[a.key] || (a.raised ? 'new' : null);
    });
    return out.sort((x, y) => (y.raised - x.raised) || ((Math.abs(y.kwh || 0)) - (Math.abs(x.kwh || 0))));
  }
  function setAlertState(key, state, note) {
    const st = Storage.get('dst_alert_state') || {};
    st[key] = state;
    Storage.set('dst_alert_state', st);
    DataService.logAudit('Distribution alert', key, state + (note ? ' · ' + note : ''));
  }

  /* ── Loss by province against the plan (study 7.A.1, LBP 09‑2026) ── */
  const PROVINCES = [
    { km: 'សៀមរាប',        en: 'Siem Reap', ab: 'SR',               plan: 6.20, y24: 4.21, y25: 4.19, y26: 2.99, neg: 2, sub: 2.5 },
    { km: 'ព្រះសីហនុ',      en: 'Sihanoukville', ab: 'SHV',           plan: 5.10, y24: 1.89, y25: 1.38, y26: -0.89, neg: 6 },
    { km: 'កំពង់ចាម',       en: 'Kampong Cham', ab: 'KC',            plan: 5.00, y24: 2.76, y25: 2.77, y26: 2.86, neg: 1 },
    { km: 'ត្បូងឃ្មុំ (រួមសាខា)', en: 'Tbong Khmum (with branches)', ab: 'TBK', plan: 5.90, y24: 5.13, y25: 4.65, y26: 4.76, neg: 0 },
    { km: 'តាកែវ',          en: 'Takeo', ab: 'TK',                   plan: 5.60, y24: 4.17, y25: 3.75, y26: 4.08, neg: 2 },
    { km: 'បាត់ដំបង',       en: 'Battambang', ab: 'BB',              plan: 6.50, y24: 4.56, y25: 5.32, y26: 4.01, neg: 1, sub: 1 },
    { km: 'កំពត',           en: 'Kampot', ab: 'KP',                  plan: 5.65, y24: 4.95, y25: 4.72, y26: 4.33, neg: 1 },
    { km: 'ព្រៃវែង',         en: 'Prey Veng', ab: 'PV',               plan: 5.00, y24: 3.68, y25: 2.97, y26: 2.71, neg: 1, sub: 2.5 },
    { km: 'បន្ទាយមានជ័យ',    en: 'Banteay Meanchey', ab: 'BMC',        plan: 6.15, y24: 4.73, y25: 2.68, y26: 3.50, neg: 1 },
    { km: 'ស្ទឹងត្រែង (រួមសាខា)', en: 'Stung Treng (with branch)', ab: 'ST', plan: 5.80, y24: 4.61, y25: 4.64, y26: 3.93, neg: 1, sub: 3 },
    { km: 'រតនគិរី',         en: 'Ratanakiri', ab: 'RK',              plan: 5.80, y24: 3.72, y25: 3.06, y26: 2.38, neg: 4, sub: 2.5 },
    { km: 'ស្វាយរៀង',        en: 'Svay Rieng', ab: 'SVR',              plan: 5.70, y24: 4.24, y25: 3.87, y26: 3.07, neg: 1, sub: 1.5 },
    { km: 'មណ្ឌលគិរី (រួមសាខា)', en: 'Mondulkiri (with branches)', ab: 'MK', plan: 6.10, y24: 5.02, y25: 5.26, y26: 5.02, neg: 0 },
    { km: 'កំពង់ស្ពឺ',        en: 'Kampong Speu', ab: 'KS',            plan: 5.50, y24: 3.27, y25: 2.59, y26: 2.96, neg: 0 },
    { km: 'ក្រចេះ (រួមសាខា)',  en: 'Kratie (with branch)', ab: 'KT',     plan: 5.80, y24: 4.32, y25: 4.25, y26: 3.85, neg: 1 },
  ];
  const PROV_TOTAL = { km: '១៥ ខេត្ត', en: '15 provinces', plan: 5.65, y24: 3.51, y25: 3.16, y26: 2.25 };
  const UNITS_2026 = [
    { km: 'សរុប EDC', en: 'EDC total', plan: 5.6, y26: 2.21, neg: 1, range: '−0.4 … 5.0' },
    { km: 'ភ្នំពេញ', en: 'Phnom Penh', plan: 5.58, y26: 2.19, neg: 2, range: '−0.9 … 4.3' },
    { km: 'សៀមរាប', en: 'Siem Reap', plan: 6.2, y26: 2.99, neg: 2, range: '−4.0 … 9.7' },
    { km: 'ព្រះសីហនុ', en: 'Sihanoukville', plan: 5.1, y26: -0.89, neg: 6, range: '−6.1 … 5.5' },
    { km: 'តាកែវ', en: 'Takeo', plan: 5.6, y26: 4.08, neg: 2, range: '−2.8 … 9.1' },
  ];
  const EDC_PLAN = [
    { year: '2024', plan: 7.21, actual: 2.51, march: 5.97 },
    { year: '2025', plan: 6.81, actual: 2.26, march: 6.90 },
    { year: '2026', plan: 5.60, actual: 2.21, march: 4.97, ytd: true },
  ];

  /* P210 history from the cabin loss reports (study 7.A.1) */
  const P210 = [
    { m: '2025-01', check: 0, sale: 14200, oldPct: 0.00 },
    { m: '2025-03', check: 0, sale: 17600, oldPct: 0.00 },
    { m: '2025-06', check: 0, sale: 19800, oldPct: 0.00 },
    { m: '2025-07', check: 7613, sale: 17950, oldPct: -135.78, partial: true },
    { m: '2026-03', check: 20180, sale: 19741, oldPct: 2.18 },
  ];

  /* Cabin Bill vs EDC Check by month, from the Distribution documents P548.pdf and k022.pdf
     (Jan … Dec; null = «-» in the document, no figure). Loss % = (EDC Check − Sales) ÷ EDC Check, as in those sheets. */
  const _ = null;
  const CABIN_HIST = {
    P548: { cust: { 2024: 1, 2025: 1, 2026: 18 }, years: {
      2024: { sale: [216372, 266646, 338756, 308860, 307285, 198946, 163587, 145294, 116764, 199862, 318479, 328438],
              check: [_, _, _, _, _, _, 119600, 145160, 116650, 199590, 317970, 327890] },
      2025: { sale: [319543, 351396, 413470, 472184, 605665, 571742, 312180, 199500, 244020, 479790, 713320, 654960],
              check: [318870, 350810, 412710, 471570, 605000, 572160, 313420, 200290, 244840, 481670, 715560, 657020] },
      2026: { sale: [723990, 834660, _, _, _, _, _, _, _, _, _, _], check: [726190, 836760, _, _, _, _, _, _, _, _, _, _] } } },
    K022: { cust: { 2024: 1, 2025: 1, 2026: 4 }, years: {
      2024: { sale: [17714, 19188, 21036, 22152, 24715, 23855, 15925, 17325, 17394, 13045, 24001, 24321],
              check: [_, _, _, _, _, _, 15880, 17278, 17346, 13010, 23933, 24253] },
      2025: { sale: [14419, 15651, 18157, 17411, 20834, 19932, 12643, 10888, _, _, _, _],
              check: [14378, 15607, 18109, 17368, 20780, 19884, 12610, 10725, _, _, _, _] },
      2026: { sale: Array(12).fill(_), check: Array(12).fill(_) } } },
  };

  /* Read-only Oone Billing preview (isolated from LETTER_1442, P548/K022, PROVINCES, and alerts) */
  function billingPreview(req, branch = 'all') {
    if (typeof DstBilling === 'undefined' || typeof DstBilling.hasData !== 'function' || !DstBilling.hasData()) {
      return {
        hasData: false,
        month: req || null,
        requestedMonth: req || null,
        fallback: false,
        preliminary: true,
        labelKm: 'គម្លាតបឋម',
        counts: { branches: 0, cabins: 0, gates: 0, customers: 0, checkCabins: 0, verifiedMappings: 0 },
        totals: { check: null, matchedBilled: null, totalBilled: null, difference: null, differencePct: null },
        cycles: [],
        rows: [],
      };
    }
    const lossM = typeof DstBilling.lossMonth === 'function' ? DstBilling.lossMonth() : null;
    const reqMonth = req || lossM || (typeof DstBilling.latestMonth === 'function' ? DstBilling.latestMonth() : null);
    let targetMonth = reqMonth;
    let comp = DstBilling.compareLoss({ month: targetMonth });
    if (lossM && targetMonth && targetMonth > lossM && !comp.some(r => Number.isFinite(r.check))) {
      targetMonth = lossM;
      comp = DstBilling.compareLoss({ month: targetMonth });
    }
    const snapData = (typeof DstBilling.getSnapshot === 'function' && DstBilling.getSnapshot()?.data) || {};
    const cnt = typeof DstBilling.counts === 'function' ? { ...DstBilling.counts() } : {};
    // Choose the effective month once, so changing branches keeps the same period.
    if (branch !== 'all') {
      comp = comp.filter(r => r.cabin.branchId === branch);
      const ids = new Set(comp.map(r => r.cabin.id));
      cnt.cabins = comp.length;
      cnt.gates = (snapData.gates || []).filter(g => ids.has(g.cabinId)).length;
      cnt.customers = (snapData.customers || []).filter(c => c.branchId === branch).length;
    }
    const branchMap = new Map((snapData.branches || []).map(b => [b.id, b]));
    const L = (km, en) => (typeof i18n !== 'undefined' && typeof i18n.L === 'function') ? i18n.L(km, en) : (km || en);
    const matched = comp.filter(r => Number.isFinite(r.check) && r.check > 0 && Number.isFinite(r.billed));
    const billedRows = comp.filter(r => Number.isFinite(r.billed));
    const check = matched.length ? matched.reduce((s, r) => s + r.check, 0) : null;
    const matchedBilled = matched.length ? matched.reduce((s, r) => s + r.billed, 0) : null;
    const totalBilled = billedRows.length ? billedRows.reduce((s, r) => s + r.billed, 0) : null;
    const difference = check !== null && matchedBilled !== null ? check - matchedBilled : null;
    const differencePct = difference !== null && check > 0 ? (difference / check) * 100 : null;
    // Only reconciled cabins contribute to loss. Weight the percentage by input energy.
    const verified = matched.filter(r => r.comparable && Number.isFinite(r.loss));
    const verifiedCheck = verified.reduce((sum, r) => sum + r.check, 0);
    const loss = verified.length ? verified.reduce((sum, r) => sum + r.loss, 0) : null;
    const pct = verifiedCheck > 0 ? loss / verifiedCheck * 100 : null;
    const cycleSet = new Set();
    const rows = comp.map(r => {
      const cab = r.cabin || {};
      const mp = r.mapping || null;
      const br = branchMap.get(cab.branchId) || null;
      const branchCode = br ? br.code : (cab.branchId || '');
      const branchName = br ? L(br.nameKm, br.nameEn || br.nameKm) : branchCode;
      const cy = Array.isArray(r.cycles) ? r.cycles.slice() : [];
      cy.forEach(c => cycleSet.add(c));
      return {
        cabin: cab,
        demoCode: cab.demoCode || (branchCode && cab.code ? branchCode + ' / ' + cab.code : cab.code || ''),
        branchCode,
        branchName,
        candidate: mp && mp.candidate ? mp.candidate : null,
        side: r.side || 'unknown',
        status: mp ? mp.status : 'needs_review',
        check: r.check,
        checkFrom: r.checkFrom || null,
        checkTo: r.checkTo || null,
        billed: r.billed,
        difference: r.difference,
        differencePct: r.differencePct,
        loss: r.loss,
        pct: r.pct,
        comparable: !!r.comparable,
        preliminary: !r.comparable,
        labelKm: r.comparable ? 'ផ្ទៀងផ្ទាត់បាន' : 'គម្លាតបឋម',
        cycles: cy,
        gapDays: r.gapDays,
        customers: r.customers,
        invoices: r.invoices,
        flags: Array.isArray(r.flags) ? r.flags.slice() : [],
        mapping: mp,
      };
    });
    return {
      hasData: true,
      month: targetMonth,
      requestedMonth: reqMonth,
      fallback: targetMonth !== reqMonth,
      preliminary: true,
      labelKm: 'គម្លាតបឋម',
      counts: {
        branches: branch === 'all' ? branchMap.size : Number(branchMap.has(branch)),
        cabins: cnt.cabins != null ? cnt.cabins : comp.length,
        gates: cnt.gates != null ? cnt.gates : (Array.isArray(snapData.gates) ? snapData.gates.length : 0),
        customers: cnt.customers != null ? cnt.customers : (Array.isArray(snapData.customers) ? snapData.customers.length : 0),
        comparable: verified.length,
        matched: matched.length,
        checkCabins: comp.filter(r => Number.isFinite(r.check)).length,
        verifiedMappings: comp.filter(r => r.mapping && r.mapping.status === 'verified' && r.mapping.elmsCabinCode).length,
      },
      totals: { check, matchedBilled, totalBilled, difference, differencePct, loss, pct },
      cycles: [...cycleSet],
      rows,
    };
  }

  return {
    CABIN_HIST,
    SETS, PILOT_TOTAL, PAIRS, openPointLog, addOpenPoint, cabins, openPointAt, route, month, pilotLevels,
    /* a letter row with no Loss %: why, in words (the letter shows «#DIV/0!» or the meter size «1Phx63A») */
    cabinWhy: k => k.pct !== null ? '' : k.use
      ? i18n.L('ប្រើ ', 'Used ') + Math.round(k.use).toLocaleString('en-US') + ' kWh' + (k.note === '1Phx63A' ? i18n.L(' · នាឡិកាស្ទង់ 1 ហ្វា 63A · មិនគណនា Loss', ' · single-phase 63 A meter · no loss computed') : '')
      : i18n.L('គ្មានថាមពល EDC Check ក្នុងលិខិត · មិនអាចគណនា Loss %', 'No EDC Check energy in the letter · loss % cannot be computed'),
    THRESHOLD, alerts, setAlertState, LETTER_1442, PROVINCES, PROV_TOTAL, UNITS_2026, EDC_PLAN, P210, billingPreview,
  };
})();
