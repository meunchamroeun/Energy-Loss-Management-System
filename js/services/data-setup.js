'use strict';
/* ═══════════════════════════════════════════════════════════
   SetupData — Setup, Meter data and Billing data menus
   ───────────────────────────────────────────────────────────
   Network links (SYS-01), meter locations and multipliers,
   meter replacement log (SYS-06), alert thresholds per department,
   audit trail (SYS-08), HES status, manual entry of offline meters,
   monthly customer consumption upload (study section 8) and
   customer code links OMMD ↔ Oone Billing.
   Figures from the study: 324 plant meters, 95 GS, 188 pilot meters
   (87 connected), Main/Backup 0.4%, cabin alert 5% / 1,000 kWh.
   Everything else here is sample data for the UI review.
   ═══════════════════════════════════════════════════════════ */
const SetupData = (() => {

  /* deterministic 0..1 from a string */
  function _u(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000003) / 1000003; }
  const pad = (n, w) => String(n).padStart(w, '0');

  /* ── 1. Network links (NODE + link with dates) ─────── */
  function links() {
    const rows = [];
    /* every plant of the Generation list: a plant created in the plant form shows here until it is linked */
    const saved = Storage.get('setup_links') || [];
    if (typeof GenReport !== 'undefined') GenReport.meterPlants().slice().reverse().forEach(r => {   /* newest first */
      const code = GenReport.METER_CODE[r.name] || r.name;
      const linked = saved.some(l => (l.lv === 'plant_gs' || l.lv === 'plant_fd') && (l.from === r.name || l.from === code));
      if (!linked) rows.push({ lv: r.direct === 'yes' ? 'plant_fd' : 'plant_gs', from: r.name, to: '', via: '', since: '', kv: r.kv ? r.kv + ' kV' : '', pid: r.id, unlinked: true });
    });
    TrnData.SEGMENTS.forEach(s => rows.push({ lv: 'gs_gs', from: s.from, to: s.to, via: 'Line ' + s.id, since: s.since || '2012-01-01', kv: s.kv + ' kV' }));
    TrnData.CD.forEach(c => rows.push({ lv: 'gs_cd', from: c.gs, to: c.name, via: c.code, since: '2019-01-01', kv: c.kv }));
    TrnData.FEEDERS.forEach(f => rows.push({ lv: 'gs_fd', from: f.gs, to: f.key, via: f.f, since: '2016-01-01', kv: '22 kV' }));
    const m = DataService.getMonth();
    DstData.month(m).cabins.forEach(c => rows.push({ lv: 'fd_cab', from: c.feeder, to: c.dp, via: c.type === 'check' ? 'EDC CHECK' : (c.hasMeter ? c.role : '—'), since: '2026-' + pad(1 + Math.floor(_u('cs' + c.id) * 6), 2) + '-01', kv: c.type === 'lv' ? '0.4 kV' : '22 kV' }));
    const byCab = {};
    customers().forEach(x => { if (x.cabin) byCab[x.cabin] = (byCab[x.cabin] || 0) + 1; });
    Object.keys(byCab).forEach(cab => rows.push({ lv: 'cab_cust', from: cab, to: byCab[cab] + ' ' + (i18n.getLang() === 'km' ? 'អតិថិជន' : 'customers'), via: 'Oone Billing', since: '2026-01-01', kv: '0.4 kV' }));
    return rows.concat(Storage.get('setup_links') || []);
  }
  function addLink(r) { const l = Storage.get('setup_links') || []; l.push(r); Storage.set('setup_links', l); }

  /* Changes with dates from Transmission and Distribution (open points) */
  function linkChanges() {
    /* Transmission network changes are hidden with /trn/changes (2026-12-15: demo data, not in the documents) */
    const t = [];  /* was: TrnData.changes().map(c => ({ date: c.date, until: c.until || '', dept: 'trn', what: c.type ? i18n.t(c.type) : '', obj: (c.gs ? c.gs + ' · ' : '') + (c.obj || ''), note: c.reason_km ? i18n.L(c.reason_km, c.reason_en) : (c.reason || '') })); */
    const d = DstData.openPointLog().map(o => ({ date: o.date, until: '', dept: 'dst', what: 'Open point', obj: o.pair + ' · ' + o.from + ' → ' + o.to, note: o.note_km ? i18n.L(o.note_km, o.note_en) : (o.note || '') }));
    return t.concat(d).sort((a, b) => b.date.localeCompare(a.date));
  }

  /* ── 2. Meter locations and multipliers (MEASURING_POINT, METER) ── */
  const VT = { '230 kV': [230000, 110], '115 kV': [115000, 110], '22 kV': [22000, 110], '0.4 kV': null };
  function mult(ct, kv) {
    const [p, s] = ct.split('/').map(x => parseFloat(x));
    const v = VT[kv];
    return Math.round(p / s * (v ? v[0] / v[1] : 1));
  }
  let _points = null;
  /* meters mapped to a plant in the plant form (Generation › Meters), including plants in the meter register only */
  function genExtra() {
    if (typeof GenMeter === 'undefined' || typeof GenReport === 'undefined') return [];
    return GenMeter.list().filter(m => m.plantId).map(m => {
      const r = GenReport.find(m.plantId); if (!r) return null;
      return { id: 'GM‑' + m.id, dept: 'gen', node: r.name, point: GenMeter.pointName(GenMeter.ptKey(m)) + ' · ' + m.role, role: m.role, meter: m.brand + ' ' + m.serial, brand: m.brand,
        kv: r.kv ? r.kv + ' kV' : '—', ct: '—', mult: m.mult || 1, dir: 'exp', type: m.data === 'HES' ? 'hes' : 'offline', since: m.install, reg: (m.regs || [])[0] || '' };
    }).filter(Boolean);
  }
  function points() {
    if (_points) return applyEdits(_points.concat(genExtra()));
    const P = [];
    const brandOf = s => ['Landis+Gyr', 'EDMI', 'Landis+Gyr', 'Mitsubishi'][Math.floor(_u(s) * 4)];
    TrnData.GS.forEach(g => {
      const kvs = g.kv.split('/');
      const hv = kvs[0] + (kvs[0].includes('kV') ? '' : ' kV');
      const n = Math.min(g.meters, 6);
      for (let i = 1; i <= n; i++) {
        const role = i <= 2 ? 'Line' : i <= 4 ? 'Transformer' : 'Feeder';
        const kv = role === 'Feeder' ? '22 kV' : role === 'Transformer' ? (kvs.length > 2 ? '115 kV' : '22 kV') : hv.replace(' kV kV', ' kV');
        const ct = kv === '230 kV' ? '800/1' : kv === '115 kV' ? '400/1' : '400/5';
        const offline = i > n - Math.round((g.meters - g.hes) / g.meters * n);
        P.push({ id: 'T‑' + g.code.replace(' ', '') + '‑' + i, dept: 'trn', node: g.code, point: role + ' ' + i, role, meter: brandOf(g.code + i) + ' ' + (31500000 + Math.floor(_u('tm' + g.code + i) * 99999)),
          brand: brandOf(g.code + i), kv, ct, dir: g.code === 'GS05' && i === 2 ? 'rev' : 'exp', type: offline ? 'offline' : 'hes', since: '2018-01-01', reg: g.code === 'GS05' && i === 2 ? '2.8.0' : '1.8.0' });
      }
    });
    DstData.month(DataService.getMonth()).cabins.filter(c => c.hasMeter).forEach(c => {
      const kv = c.type === 'mv' ? '22 kV' : '0.4 kV';
      P.push({ id: 'D‑' + c.dp, dept: 'dst', node: c.dp, point: c.type === 'check' ? 'EDC CHECK' : c.role, role: c.type === 'check' ? 'EDC CHECK' : c.role, meter: c.brand + ' ' + (41200000 + Math.floor(_u('dm' + c.id) * 99999)),
        brand: c.brand, kv, ct: c.ct, dir: 'exp', type: c.comm !== 'none' ? 'hes' : 'offline', since: '2026-0' + (3 + c.set) + '-01', reg: '1.8.0' });
    });
    P.forEach(p => { p.mult = mult(p.ct, p.kv); });
    _points = P;
    return applyEdits(P.concat(genExtra()));
  }
  function applyEdits(P) {
    const ed = Storage.get('setup_mult') || {};
    return P.map(p => ed[p.id] ? Object.assign({}, p, ed[p.id].v) : p);
  }
  function editPoint(id, v, date, reason) {
    const ed = Storage.get('setup_mult') || {};
    const old = points().find(p => p.id === id);
    ed[id] = { v: Object.assign({}, (ed[id] || {}).v, v) };
    Storage.set('setup_mult', ed);
    const log = Storage.get('setup_mlog') || [];
    log.unshift({ date, id, node: old.node, what: 'mult', from: old.ct + ' · ×' + UI.num(old.mult), to: (v.ct || old.ct) + ' · ×' + UI.num(v.mult || old.mult), note: reason });
    Storage.set('setup_mlog', log);
  }
  /* Meter replacement and multiplier changes (SYS-06): marks the affected month */
  const REPLACE_BASE = [
    { date: '2026-10-14', id: 'T‑GS10‑5', node: 'GS10', what: 'replace', from: 'Mitsubishi 31512044', to: 'EDMI 31588210', note: 'meter_fault' },
    { date: '2026-08-03', id: 'D‑P415', node: 'P415', what: 'mult', from: '1500/5 · ×300', to: '2500/5 · ×500', note: 'tr_upgrade' },
    { date: '2026-06-21', id: 'G‑Atay‑2', node: 'Atay', what: 'replace', from: 'Landis+Gyr 21803311', to: 'Landis+Gyr 21869902', note: 'meter_fault' },
    { date: '2026-03-11', id: 'T‑GS05‑2', node: 'GS05', what: 'dir', from: 'Export', to: 'Import (reverse)', note: 'wiring' },
  ];
  function meterLog() { return (Storage.get('setup_mlog') || []).concat(REPLACE_BASE); }

  /* ── 3. Alert thresholds per department ──────────────── */
  const THRESH_BASE = [
    { key: 'gen_mb',   dept: 'gen', alert: 'al_mb',       pct: 0.4, /* Generation: 0.4% only, no minimum kWh (study: only 0.4% requested) */ to: 'role_gen', ch: 'ch_inapp', since: '2026-01-01' },
    { key: 'gen_miss', dept: 'gen', alert: 'al_missing',  days: 2, to: 'role_gen', ch: 'ch_inapp', since: '2026-01-01' },
    /* no trn_mb: Main vs Backup 0.4% was asked by the Generation Dept (minutes 16-11-2026); the Transmission Dept did not ask for it (minutes 18-11-2026) */
    { key: 'trn_miss', dept: 'trn', alert: 'al_missing',  days: 2, to: 'role_trn', ch: 'ch_inapp', since: '2026-01-01' },
    { key: 'trn_neg',  dept: 'trn', alert: 'al_negative', to: 'role_trn', ch: 'ch_inapp', since: '2026-01-01' },
    /* Transmission reports mark a line or transformer above 1 % in yellow (Report Line Loss, Busbar and TR) */
    { key: 'trn_line', dept: 'trn', alert: 'al_line',     pct: 1, to: 'role_trn', ch: 'ch_inapp', since: '2026-01-01' },
    { key: 'trn_tr',   dept: 'trn', alert: 'al_tr',       pct: 1, to: 'role_trn', ch: 'ch_inapp', since: '2026-01-01' },
    { key: 'dst_cab',  dept: 'dst', alert: 'al_cabin',    pct: 5, kwh: 1000, to: 'role_prov', ch: 'ch_inapp_mail', since: '2026-01-01' },
    { key: 'dst_fd',   dept: 'dst', alert: 'al_feeder',   pct: 4, kwh: 20000, to: 'role_dst', ch: 'ch_inapp', since: '2026-01-01' },
    { key: 'dst_neg',  dept: 'dst', alert: 'al_negative', to: 'role_dst', ch: 'ch_inapp', since: '2026-01-01' },
    { key: 'dst_miss', dept: 'dst', alert: 'al_nocheck',  days: 3, to: 'role_dst', ch: 'ch_inapp', since: '2026-01-01' },
  ];
  function thresholds() {
    const ed = Storage.get('setup_thresh') || {};
    return THRESH_BASE.map(t => { const x = ed[t.key] ? Object.assign({}, t, ed[t.key]) : t; if (x.key === 'gen_mb' && x.kwh !== undefined) { const y = Object.assign({}, x); delete y.kwh; return y; } return x; });
  }
  function saveThreshold(key, v) {
    const ed = Storage.get('setup_thresh') || {};
    ed[key] = Object.assign({}, ed[key], v);
    Storage.set('setup_thresh', ed);
  }

  /* ── 4. Audit log (SYS-08): seeded entries + entries made in this browser ── */
  const AUDIT_BASE = [
    ['2026-11-18 09:12', 'Sophea · EDC‑ICT', 'au_upload', 'Phnom Penh · 2026-10', 'au_d_rows', 'dst'],
    ['2026-11-17 16:40', 'Dara', 'au_manual', 'GS39 · Transformer 4', 'au_d_reading', 'trn'],
    ['2026-11-12 14:22', 'System', 'au_recalc', ['2026-10 · Loss បញ្ជូន', '2026-10 · Transmission loss'], 'au_d_recalc', 'trn'],
    ['2026-10-14 11:02', 'Dara', 'au_meter', 'GS10 · Feeder 5', 'au_d_replace', 'trn'],
    ['2026-09-02 10:10', 'Sophea · EDC‑ICT', 'au_thresh', 'dst_cab', 'au_d_thresh', 'dst'],
    ['2026-08-03 13:15', 'Sophea · EDC‑ICT', 'au_mult', 'P415', 'au_d_mult', 'dst'],
  ].map(r => ({ at: r[0], user: r[1], what: r[2], get target() { return Array.isArray(r[3]) ? i18n.L(r[3][0], r[3][1]) : r[3]; }, detail: r[4], dept: r[5], seed: true }))
  /* Generation Dept: the kinds of change seen in the study, each with what it was before, what it became, the reason and the reference */
  .concat([
    { at: '2026-11-19 09:40', user: 'Vanna', what: ['បញ្ចូលអំណានដោយដៃ', 'Manual reading'], target: ['Kirirom III · M1 · 2026-10', 'Kirirom III · M1 · 2026-10'],
      before: ['បាត់អំណាន ២ ថ្ងៃ (HES)', 'Missing 2 days (HES)'], after: ['Export 2.8.0 = 12,451,020 kWh', 'Export 2.8.0 = 12,451,020 kWh'], reason: ['HES មិនបានទាញអំណានថ្ងៃ ៣០–៣១', 'HES did not read on the 30th and 31st'], ref: ['សន្លឹកអំណានរោងចក្រ', 'Plant reading sheet'] },
    { at: '2026-11-10 10:30', user: 'Chanthou', what: ['កែប្រែផែនការ', 'Plan changed'], target: ['LSCR · ផែនការ ២០២៦', 'LSCR · 2026 plan'],
      before: ['1,250,000,000 kWh', '1,250,000,000 kWh'], after: ['1,180,000,000 kWh', '1,180,000,000 kWh'], reason: ['រដូវប្រាំង ទឹកតិច', 'Dry season, low water'], ref: ['BR‑12', 'BR‑12'] },
    { at: '2026-11-03 08:45', user: 'System', what: ['គណនាថាមពលចេញ', 'Energy out calculated'], target: ['2026-10 · រោងចក្រ ៤៨', '2026-10 · 48 plants'],
      before: ['—', '—'], after: ['1,764,000 MWh', '1,764,000 MWh'], reason: ['អំណាន OMMD ម៉ោង 24:00 ថ្ងៃចុងខែ', 'OMMD readings at 24:00 on the last day'], ref: ['OMMD'] },
    { at: '2026-10-28 16:20', user: 'Vanna', what: ['កែប្រែតារាងតម្លៃ', 'Tariff changed'], target: ['IPP-HYD · LSCR', 'IPP-HYD · LSCR'],
      before: ['0.0750 USD/kWh', '0.0750 USD/kWh'], after: ['0.0745 USD/kWh ចាប់ពី 2026-11-01', '0.0745 USD/kWh from 2026-11-01'], reason: ['កែតម្រូវអត្រា', 'Rate change'], ref: ['—'] },
    { at: '2026-10-20 09:00', user: 'Vanna', what: ['បង្កើតរោងចក្រ', 'New plant'], target: ['Prime Solar (Tai Seng) 5MW', 'Prime Solar (Tai Seng) 5MW'],
      before: ['—', '—'], after: ['IPP · Solar · រូបមន្ត Export − Import · COD 2026-10-15', 'IPP · Solar · formula Export − Import · COD 2026-10-15'], reason: ['COD', 'COD'], ref: ['—'] },
    { at: '2026-10-02 13:30', user: 'Vanna', what: ['បន្ថែម Register', 'Add register'], target: ['4.8.0', '4.8.0'],
      before: ['—', '—'], after: ['Export varh · kVarh', 'Export varh · kVarh'], reason: ['IPP ថ្មីវាស់ kVarh', 'A new IPP measures kVarh'], ref: [''] },
    { at: '2026-01-02 09:00', user: 'Sophea · EDC‑ICT', what: ['កែប្រែកម្រិតជូនដំណឹង', 'Alert threshold changed'], target: ['Main ធៀប Backup', 'Main vs Backup'],
      before: ['0.5% · 10,000 kWh', '0.5% · 10,000 kWh'], after: ['0.4% · 10,000 kWh ចាប់ពី 2026-01-01', '0.4% · 10,000 kWh from 2026-01-01'], reason: ['តាមការស្នើរបស់នាយកដ្ឋានផលិតកម្ម', 'Requested by the Generation Dept'], ref: [''] },
  ].map(r => {
    const t = x => Array.isArray(x) ? (x.length > 1 ? i18n.L(x[0], x[1]) : x[0]) : x;
    return { at: r.at, user: r.user, dept: 'gen', seed: true, rich: true,
      get what() { return t(r.what); }, get target() { return t(r.target); }, get before() { return t(r.before); }, get after() { return t(r.after); },
      get reason() { return t(r.reason); }, get ref() { return t(r.ref); }, get detail() { return t(r.before) + ' → ' + t(r.after) + (t(r.reason) ? ' · ' + t(r.reason) : ''); } };
  }));
  function audit() {
    const mine = (Storage.get('audit') || []).map(a => Object.assign({ dept: '' }, a));
    /* only changes really made in ELMS: the seeded study examples (AUDIT_BASE) are not records of real actions */
    return mine.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  }

  /* ── 5. HES status (meter_type = Smart Meter HES / Offline) ── */
  function silentHesPoints(pts, m) {
    return pts.filter(p => p.type === 'hes' && _u('sil' + p.id + m) < (m === DataService.OPEN_MONTH ? 0.035 : 0.015)).slice(0, 12).map(p => {
      const days = 1 + Math.floor(_u('sd' + p.id + m) * 9);
      return { ...p, last: m + '-' + pad(30 - days, 2) + ' ' + pad(Math.floor(_u('h' + p.id) * 24), 2) + ':00', days };
    });
  }

  function hesStatus(m) {
    const pts = points();
    const trnR = TrnData.readings(m);
    const gsMeters = trnR.reduce((s, r) => s + r.meters, 0), gsHes = trnR.reduce((s, r) => s + r.hes, 0);
    const meters = GenMeter.list();
    const registry = new Map(GenReport.meterPlants().map(plant => [plant.id, plant]));
    const byPlant = new Map();
    meters.forEach(meter => {
      const plant = registry.get(meter.plantId);
      const id = plant?.id || 'unmapped';
      if (!byPlant.has(id)) byPlant.set(id, { id, name: plant?.name || i18n.L('នាឡិកាស្ទង់មិនទាន់ភ្ជាប់រោងចក្រ', 'Unmapped meters'),
        total: 0, hes: 0, unmapped: !plant, context: plant?.code || '' });
      const entry = byPlant.get(id);
      entry.total++;
      if (meter.data === 'HES') entry.hes++;
    });
    const stations = trnR.map(r => ({ id: r.code, name: r.code, total: r.meters, hes: r.hes, manualIn: r.manualIn }));
    const sets = DstData.SETS.map(s => ({
      id: String(s.id), name: i18n.L('ក្រុមសាកល្បង ', 'Pilot set ') + s.id, total: s.meters, hes: s.connected,
      context: s.feeders.join(' · '), feeders: s.feeders,
    }));
    const silent = silentHesPoints(pts, m).filter(p => p.dept !== 'gen');
    const groups = [
      { dept: 'gen', label: ['នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'], total: meters.length,
        hes: meters.filter(meter => meter.data === 'HES').length, locations: [...byPlant.values()], nodata: 0 },
      { dept: 'trn', label: ['នាឡិកាស្ទង់ GS (១២ GS ក្នុងបញ្ជី)', 'GS meters (12 GS listed)'], total: gsMeters, hes: gsHes, locations: stations, nodata: silent.filter(x => x.dept === 'trn').length },
      { dept: 'dst', label: ['EDC CHECK សាកល្បង', 'EDC CHECK pilot'], total: DstData.PILOT_TOTAL.meters, hes: DstData.PILOT_TOTAL.connected, locations: sets, nodata: silent.filter(x => x.dept === 'dst').length },
    ];
    return { groups, silent, pts };
  }

  /* ── 6. Manual entry for offline meters (levels 1, 2) ──
     Offline meters come in Main / Backup pairs (Main odd, Backup even); an odd last meter has no Backup.
     In the open month (Oct 2026) six readings are left waiting so the entry flow can be shown:
     three plant meters and three GS meters (GS05 Line 1, GS Takeo Line 272, Line 172 → GS 10). */
  const MANUAL_WAIT = { [DataService.OPEN_MONTH]: ['gen|K1|1', 'gen|C7|1', 'gen|IED|1', 'trn|GS05|1', 'trn|GS Takeo|1', 'trn|GS10|1'] };
  const READ_DAYS = 2;   /* reading window after month end 24:00 (Configuration › Thresholds, missing reading) */
  function trnPairName(code, p) {
    if (code === 'GS Takeo' && p === 1) return 'Line 272';
    if (code === 'GS10' && p === 1) return 'Line 172 → GS 10';
    return p <= 2 ? 'Line ' + p : p <= 4 ? 'Transformer ' + (p - 2) : 'Feeder ' + (p - 4);
  }
  function monthEnd(m) {
    const [year, month] = m.split('-').map(Number);
    const date = new Date(0);
    date.setUTCFullYear(year, month, 0);
    return m + '-' + pad(date.getUTCDate(), 2);
  }
  function nextMonth(m) { const [y, mo] = m.split('-').map(Number); return mo === 12 ? pad(y + 1, 4) + '-01' : m.slice(0, 4) + '-' + pad(mo + 1, 2); }
  function previousMonth(m) { const [y, mo] = m.split('-').map(Number); return mo === 1 ? pad(y - 1, 4) + '-12' : m.slice(0, 4) + '-' + pad(mo - 1, 2); }
  function manualWaiting(m, key) { return (MANUAL_WAIT[m] || []).includes(key) && !(Storage.get('manual_' + m) || {})[key]; }

  function manualRows(m) {
    const saved = Storage.get('manual_' + m) || {};
    const prevM = previousMonth(m);
    const sample = DataService.hasSampleMonth(m);
    const [year, month] = m.split('-').map(Number);
    const idx = (year - 2026) * 12 + month - 1;
    const W = MANUAL_WAIT[m] || [];
    const rows = [];
    /* Generation: every plant meter in ELMS whose data is entered by hand (Generation › Meters), mapped to a plant */
    /* one line per reading code of the meter (kWh and kVar alike); Main and Backup are paired per line and per code */
    if (typeof GenMeter !== 'undefined') GenMeter.list().filter(x => x.data === 'manual' && x.plantId).forEach(x => {
      const p = (typeof GenReport !== 'undefined' && GenReport.find(x.plantId)) || {}, pk = GenMeter.ptKey(x), role = x.role || 'Main';
      /* a meter is listed only from the month it was installed (install date in the plant form) */
      const inst = (Object.values(GenMeter.regStart(x)).find(o => o.install) || {}).install || x.install || '';
      if (inst && inst.slice(0, 7) > m) return;
      (x.regs && x.regs.length ? x.regs : ['2.8.0']).forEach((c, j) => {
        const g = typeof GenConf !== 'undefined' && GenConf.reg(c), unit = g ? g.unit : 'kWh';
        rows.push({ key: 'gen|m|' + x.id + (j ? '|' + c : ''), dept: 'gen', node: p.name || x.plantId, code: p.code || '', name: x.serial, role, pair: 'gen|' + x.plantId + '|' + pk + '|' + c,
          point: x.serial + ' · ' + c + ' (' + unit + ') · ' + GenMeter.pointName(pk) + ' · ' + role, kv: p.kv ? p.kv + ' kV' : '', gm: x, reg: c, unit });
      });
    });
    TrnMeter.manualMeters(monthEnd(m)).forEach(({ meter, bay, site }) => {
      for (const reg of meter.regs || []) {
        if (meter.regStart?.[reg]?.install > monthEnd(m)) continue;
        const unit = GenConf.reg(reg)?.unit || 'kWh';
        rows.push({ key: TrnMeter.readingKey(meter.id, reg), dept: 'trn', node: site.code, code: site.code,
          name: meter.serial, role: meter.role, bayName: bay.bay, pair: 'trn|feeder|' + bay.id + '|' + reg,
          point: [meter.serial, bay.bay, reg + ' (' + unit + ')', meter.role].join(' · '), kv: bay.kv + ' kV', tm: meter, reg, unit });
      }
    });
    /* Transmission: only the meters mapped in «បង្កើតទីតាំង» (above); no generated GS pairs or readings (they were not from the documents) */
    const nm = nextMonth(m);
    /* read once, not per row: points() goes through every plant meter (slow with the 324 meters of the document) */
    const pts = rows.some(r => !r.gm && !r.tm) ? points() : [];
    const savedPrev = Storage.get('manual_' + prevM) || {}, savedPrev2 = Storage.get('manual_' + previousMonth(prevM)) || {};
    /* Transmission: month-end readings of the workbooks (data-trn-readings.js); a reading entered in ELMS comes first */
    const TR = typeof TrnReadings !== 'undefined' ? TrnReadings : null;
    const docOf = (mm, ser, reg) => TR && TR.R[mm] && TR.R[mm][ser] ? TR.R[mm][ser][reg] || null : null;
    const docLast = (ser, reg) => { if (!TR) return null; for (let i = TR.MONTHS.length - 1; i >= 0; i--) { const mm = TR.MONTHS[i]; if (mm < m) { const d = docOf(mm, ser, reg); if (d) return { v: d[0], date: monthEnd(mm) }; } } return null; };
    const DOC_BY = i18n.L('ឯកសារនាយកដ្ឋានបញ្ជូន', 'Transmission workbook');
    return rows.map(r => {
      const meter = r.gm || r.tm;
      if (meter) {
        const doc = r.tm ? docOf(m, meter.serial, r.reg) : null;
        if (doc && !saved[r.key]) {
          const prevAt = savedPrev[r.key];
          const prior = prevAt ? +prevAt.value : doc[1];
          return Object.assign(r, { prev: prior, prevDate: prevAt ? prevAt.date : monthEnd(prevM), cur: doc[0], curDate: monthEnd(m), by: DOC_BY, reader: DOC_BY, at: '', src: 'doc', file: '',
            mult: doc[2] || +meter.mult || 1, multCfg: +meter.mult || 1, digits: parseInt(meter.digits, 10) || 0, dec: parseInt(meter.dec, 10) || 0, step: 0, expect: null,
            kwh: doc[3] != null ? doc[3] : prior != null ? (doc[0] - prior) * (doc[2] || 1) : null, saved: true, waiting: false });
        }
        const st = r.gm ? GenMeter.regStart(meter)[r.reg] || {} :
          meter.regStart?.[r.reg]?.install?.slice(0, 7) === m ? meter.regStart[r.reg] : {};
        const ps = r.tm && st.install ? null : savedPrev[r.key], pps = savedPrev2[r.key], s0 = saved[r.key];
        const dl = r.tm && !ps ? docLast(meter.serial, r.reg) : null;
        const prior = ps ? +ps.value : dl ? dl.v : st.first === '' || st.first == null ? null : +st.first;
        const configured = +meter.mult || 1, mult = s0?.mult || configured;
        const lastStep = ps && pps ? +ps.value - +pps.value : 0;
        return Object.assign(r, { prev: prior, prevDate: ps ? ps.date : dl ? dl.date + ' · ' + DOC_BY : (st.install ? st.install + ' · ' + i18n.L('អំណានចាប់ផ្តើម', 'start reading') : '—'),
          cur: s0 ? s0.value : null, curDate: s0 ? s0.date : null, by: s0 ? s0.by : '', reader: s0 ? (s0.reader || s0.by) : '', at: s0 ? s0.at : '', src: s0 ? (s0.src || 'hand') : '', file: s0 ? s0.file || '' : '',
          mult, multCfg: configured, digits: parseInt(meter.digits, 10) || 0, dec: parseInt(meter.dec, 10) || 0, step: lastStep > 0 ? lastStep : 0, expect: null,
          kwh: s0 && prior != null ? (s0.value - prior) * mult : null, saved: !!s0, waiting: !s0 });
      }
      const pt = pts.find(p => p.dept === r.dept && p.node === r.node) || { mult: 1 };
      const g = TrnData.GS.find(x => x.code === r.node) || { share: 0.01 };
      const target = 1.5e6 + g.share * 60e6 * (0.6 + _u('t' + r.key));
      const step = Math.round(target / pt.mult * (0.92 + _u('s' + r.key + m) * 0.16) * 100) / 100;
      const step0 = target / pt.mult;
      const old = savedPrev[r.key];
      const prev = sample ? Math.round(Math.max(0, step0 * (40 + _u('b' + r.key) * 300) + step0 * idx) * 100) / 100 : (old?.value ?? null);
      const s = saved[r.key];
      const wait = !sample || W.includes(r.key);
      const cur = s ? s.value : wait ? null : Math.round((prev + step) * 100) / 100;
      const mult = s && s.mult ? s.mult : pt.mult;
      /* seeded entries: entered on the 1st of the next month in the morning; a few after the reading window */
      const late = _u('lt' + r.key + m) < 0.012;
      const seedAt = nm + '-' + (late ? '0' + (4 + Math.floor(_u('ld' + r.key) * 3)) : '01') + ' ' + pad(8 + Math.floor(_u('eh' + r.key + m) * 3), 2) + ':' + pad(Math.floor(_u('em' + r.key + m) * 60), 2);
      const who = r.dept === 'gen' ? 'Vanna' : 'Dara';
      return Object.assign(r, { prev, prevDate: sample ? monthEnd(prevM) + ' 24:00' : (old?.date || '—'), cur, curDate: s ? s.date : (cur === null ? null : monthEnd(m) + ' 24:00'),
        by: s ? s.by : (cur === null ? '' : who), reader: s ? (s.reader || s.by) : (cur === null ? '' : who), at: s ? s.at : (cur === null ? '' : seedAt), src: s ? (s.src || 'hand') : (cur === null ? '' : 'hand'), file: s ? s.file || '' : '',
        mult, multCfg: pt.mult, step: sample ? step0 : 0, expect: sample ? Math.round((prev + step) * 100) / 100 : null,
        kwh: cur === null || prev === null ? null : (cur - prev) * mult, saved: !!s, waiting: cur === null });
    });
  }
  function recordedReadingPeriod(m) {
    return { month: m, current: Storage.get('manual_' + m) || {}, previous: Storage.get('manual_' + previousMonth(m)) || {} };
  }

  function recordedMeterEnergy(period, key, meter, reg, multiplier = 1) {
    const current = period.current[key];
    const configured = meter?.regStart?.[reg];
    const first = configured?.install?.slice(0, 7) === period.month
      ? { value: configured.first, date: configured.install } : null;
    const previous = first || period.previous[key];
    const numeric = value => value !== null && value !== undefined && String(value).trim() !== '' && Number.isFinite(Number(value));
    if (!numeric(current?.value) || !numeric(previous?.value)) return null;
    const start = String(previous.date || '').replace('T', ' ');
    const end = String(current.date || '').replace('T', ' ');
    if (!start || !end || start >= end) return null;
    const mult = Number(current.mult ?? multiplier);
    if (!Number.isFinite(mult) || mult <= 0 || (previous.mult != null && Number(previous.mult) !== mult)) return null;

    const from = Number(previous.value), to = Number(current.value);
    if (from < 0 || to < 0) return null;
    let delta = to - from;
    if (delta < 0) {
      const max = meter && GenMeter.rollover(meter.digits, meter.dec);
      if (!Number.isFinite(max) || from > max || to > max) return null;
      delta += max + 10 ** -(Number(meter.dec) || 0);
    }
    const energy = delta * mult;
    return Number.isFinite(energy) ? { energy, start, end } : null;
  }

  /* d: { value, date, by, reader, mult, src ('hand' | 'import'), file } */
  function saveManual(m, key, value, date, by, wasWaiting, d) {
    const s = Storage.get('manual_' + m) || {};
    const at = new Date().toISOString().replace('T', ' ').slice(0, 16);
    s[key] = Object.assign({ value, date, by, w: !!(wasWaiting || (s[key] && s[key].w)), at, src: 'hand' }, d || {});
    Storage.set('manual_' + m, s);
  }

  /* Main / Backup check of one pair, run when a reading is saved; the result is kept for Monitoring › Alerts */
  function manualCheck(m, key) {
    const rows = manualRows(m);
    const r = rows.find(x => x.key === key);
    if (!r) return null;
    /* only a department with a Main vs Backup limit compares its pair (Generation); Transmission has none */
    if (!thresholds().some(x => x.key === r.dept + '_mb')) return null;
    const mate = rows.find(x => x.pair === r.pair && x.key !== r.key);
    const out = { r, mate, dept: r.dept, node: r.node, name: r.name };
    if (!mate) return Object.assign(out, { state: 'single' });
    const main = r.role === 'Main' ? r : mate, bk = r.role === 'Main' ? mate : r;
    Object.assign(out, { main, bk });
    if (main.kwh === null || bk.kwh === null) return Object.assign(out, { state: 'pending' });
    const t = thresholds().find(x => x.key === r.dept + '_mb');
    const diff = main.kwh ? (main.kwh - bk.kwh) / main.kwh * 100 : 0, gap = Math.abs(main.kwh - bk.kwh);
    const raise = Math.abs(diff) > t.pct && (t.kwh === undefined || gap >= t.kwh);
    const all = Storage.get('mb_manual_' + m) || {};
    all[r.pair] = { dept: r.dept, node: r.node, name: r.name, diff, gap, raise };
    Storage.set('mb_manual_' + m, all);
    return Object.assign(out, { state: raise ? 'raise' : 'ok', diff, gap, t });
  }
  function manualChecks(m) { return Storage.get('mb_manual_' + m) || {}; }

  /* Reading calendar: the month-end 24:00 reading of each plant and GS with offline meters.
     entered (within the reading window) · late (entered after it) · missed (not entered, window passed) ·
     due (the next month end, not read yet). */
  function readingCalendar() {
    const months = DataService.MONTHS;
    /* each month's rows are built once (building them reads every meter): they are used three times below */
    const rowsOf = new Map(months.map(m => [m, manualRows(m)]));
    const locs = [], seen = new Set();
    months.forEach(m => rowsOf.get(m).forEach(r => { const k = r.dept + '|' + r.node; if (!seen.has(k)) { seen.add(k); locs.push({ dept: r.dept, node: r.node }); } }));
    const th = thresholds();
    const cells = {};
    months.forEach(m => {
      const rows = rowsOf.get(m);
      /* the reading window of each department: its «Missing reading» days (Configuration › Thresholds), else READ_DAYS */
      const winOf = d => { const t = th.find(x => x.key === d + '_miss'), w = new Date(monthEnd(m) + 'T00:00:00'); w.setDate(w.getDate() + 1 + (t && +t.days >= 0 ? +t.days : READ_DAYS)); return w; };
      const byLoc = new Map(), wins = {};
      rows.forEach(r => { const k = r.dept + '|' + r.node; if (!byLoc.has(k)) byLoc.set(k, []); byLoc.get(k).push(r); });
      locs.forEach(l => {
        const win = wins[l.dept] || (wins[l.dept] = winOf(l.dept));
        const rs = byLoc.get(l.dept + '|' + l.node) || [];
        const miss = rs.filter(r => r.waiting).length;
        const lateN = rs.filter(r => !r.waiting && r.at && new Date(r.at.replace(' ', 'T')) > win).length;
        cells[l.dept + '|' + l.node + '|' + m] = { st: miss ? 'missed' : lateN ? 'late' : 'entered', n: rs.length, miss, late: lateN };
      });
    });
    const due = nextMonth(months[months.length - 1]);
    const lastRows = rowsOf.get(months[months.length - 1]);
    locs.forEach(l => { cells[l.dept + '|' + l.node + '|' + due] = { st: 'due', n: lastRows.filter(r => r.dept === l.dept && r.node === l.node).length }; });
    return { months: months.concat([due]), due, dueAt: monthEnd(due) + ' 24:00', locs, cells, days: READ_DAYS };
  }

  /* ── 7. Units and monthly customer consumption uploads (study section 8) ── */
  function units() {
    return [{ km: 'ភ្នំពេញ', en: 'Phnom Penh', ab: 'PP', cust: 742000 }].concat(DstData.PROVINCES.map(p => ({ km: p.km, en: p.en, ab: p.ab, cust: 18000 + Math.floor(_u('cu' + p.ab) * 120000) })));
  }
  /* cycle: R1 = automatic billing at month end 24:00; R2 = reading cycle 20th → 19th */
  function cycleOf(u) { return u.ab === 'PP' || _u('cy' + u.ab) < 0.35 ? 'R1' : 'R2'; }
  function uploads(m) {
    const us = units();
    const extra = (Storage.get('bill_up') || []).filter(x => x.m === m);
    const oct = m === DataService.OPEN_MONTH;
    const sample = DataService.hasSampleMonth(m);
    return us.map((u, i) => {
      const cyc = cycleOf(u);
      const start = cyc === 'R1' ? m + '-01' : previousMonth(m) + '-20';
      const end = cyc === 'R1' ? monthEnd(m) : m + '-19';
      const added = extra.findLast(x => x.unit === u.ab);
      const done = added || (sample && (!oct || i % 3 === 0));
      const rows = added?.rows ?? Math.round(u.cust * (1 + _u('gr' + u.ab + m) * 0.01));
      const unmatched = added?.unmatched ?? Math.round(rows * (0.0005 + _u('um' + u.ab + m) * 0.004));
      const day = 3 + Math.floor(_u('ud' + u.ab + m) * 10);
      const nm = nextMonth(m);
      return { unit: u, ab: u.ab, cycle: cyc, start: added?.start || start, end: added?.end || end, done: !!done,
        file: added?.file || (done ? 'Consumption_' + u.ab + '_' + m.replace('-', '') + '.xlsx' : null),
        rows: done ? rows : null, kwh: done ? rows * (95 + _u('kw' + u.ab) * 160) : null, unmatched: done ? unmatched : null,
        at: added ? added.at : (done ? nm + '-' + pad(day, 2) + ' ' + pad(8 + Math.floor(_u('uh' + u.ab + m) * 9), 2) + ':' + pad(Math.floor(_u('um2' + u.ab) * 60), 2) : null),
        by: added ? added.by : (done ? 'Sophea · EDC‑ICT' : null) };
    });
  }
  function addUpload(r) { const l = Storage.get('bill_up') || []; l.push(r); Storage.set('bill_up', l); }

  /* ── 8. Customer code links OMMD ↔ Oone Billing (under pilot EDC CHECK cabins) ── */
  let _cust = null;
  function customers() {
    if (_cust) return applyLinks(_cust);
    const cabs = DstData.month('2026-09').cabins.filter(c => c.type === 'check');
    const out = [];
    const cls = ['Residential', 'Residential', 'Residential', 'Commercial', 'Residential', 'Industry', 'Public'];
    cabs.forEach(c => {
      const n = 6 + Math.floor(_u('nc' + c.id) * 14);
      for (let i = 0; i < n; i++) {
        const seed = c.dp + '|' + i;
        const code = '1' + pad(Math.floor(_u('cc' + seed) * 1e4), 4) + pad(Math.floor(_u('cd' + seed) * 1e4), 4);
        const r = _u('lk' + seed);
        let link = 'linked', cabin = c.dp, meter = 'M' + pad(Math.floor(_u('mm' + seed) * 1e3), 3) + pad(Math.floor(_u('mn' + seed) * 1e4), 4), acct = 'active';
        if (r < 0.035) { link = 'no_cabin'; cabin = null; }
        else if (r < 0.06) { link = 'no_meter'; meter = null; }
        else if (r < 0.08) { acct = 'closed'; link = 'closed'; }
        else if (r < 0.09) { acct = 'suspended'; }
        out.push({ code, name: (i18n.getLang() === 'km' ? 'អតិថិជន ' : 'Customer ') + code.slice(-4), cls: cls[Math.floor(_u('cl' + seed) * cls.length)],
          meter, cabin, home: c.dp, feeder: c.feeder, link, acct, since: '20' + (15 + Math.floor(_u('sy' + seed) * 11)) + '-' + pad(1 + Math.floor(_u('sm' + seed) * 12), 2) });
      }
    });
    _cust = out;
    return applyLinks(out);
  }
  function applyLinks(list) {
    const ed = Storage.get('bill_links') || {};
    return list.map(c => ed[c.code] ? Object.assign({}, c, ed[c.code]) : c);
  }
  function setLink(code, v) {
    const ed = Storage.get('bill_links') || {};
    ed[code] = Object.assign({}, ed[code], v);
    Storage.set('bill_links', ed);
  }

  /* ── 9. Data status per department and month (SYS-03, SYS-05) ── */
  function dataStatus(m) {
    const genManual = DataService.GEN_OFFLINE_METERS;
    const genEst = DataService.genEnergy(m).filter(r => r.status === 'estimated').length * 2;
    const genMiss = silentHesPoints(points(), m).filter(p => p.dept === 'gen').length;
    const r = TrnData.readings(m);
    const trnManual = r.reduce((s, x) => s + x.manualIn, 0);
    const trnMiss = r.reduce((s, x) => s + (x.offline - x.manualIn), 0) + (m === DataService.OPEN_MONTH ? 2 : 0);
    const d = DstData.month(m);
    const pilot = d.cabins.filter(c => c.hasMeter);
    const cnt = st => pilot.filter(c => c.status === st).length;
    const mk = (tot, manual, est, miss) => ({ total: tot, manual, est, miss, measured: tot - manual - est - miss });
    return {
      gen: mk(GenMeter.list().length, genManual, genEst, genMiss),
      trn: mk(r.reduce((s, x) => s + x.meters, 0), trnManual, m === DataService.OPEN_MONTH ? 3 : 1, trnMiss),
      dst: mk(pilot.length, cnt('manual'), 0, cnt('missing')),
    };
  }


  /* ── 10. Users and roles ─────────────────────────────
     Users sign in with OMMD (ELMS does not rebuild user management);
     this sets what each role can do in Loss Management. Sample users. */
  const PERMS = ['view', 'enter', 'thresh'];
  const ROLE_BASE = [
    { role: 'role_gen',  dept: 'gen', view: true, enter: true, thresh: true,  menus: ['gen', 'meter', 'bal'] },
    { role: 'role_trn',  dept: 'trn', view: true, enter: true, thresh: true,  menus: ['trn', 'meter', 'bal'] },
    { role: 'role_dst',  dept: 'dst', view: true, enter: true, thresh: true,  menus: ['dst', 'meter', 'bill', 'bal'] },
    /* Loss Management Office: an office inside the Distribution Business Dept (minutes 19-11-2026, LBP 09-2026);
       reviews every province and cabin loss (view only) and records site inspections. Distribution data only. */
    { role: 'role_loss', dept: 'dst', view: true, enter: false, thresh: false, menus: ['dst', 'bal'], pages: ['/dst/province', '/dst/cabin', '/dst/alerts', '/dst/inspect', '/dst/lbp-entry'], setupPages: ['/setup/thresholds'] },
    { role: 'role_prov', dept: 'dst', view: true, enter: false, thresh: false, menus: ['dst'], own: true, pages: ['/dst/alerts', '/dst/province'] },
    { role: 'role_mgmt', dept: '',    view: true, enter: false, thresh: false, menus: ['bal'] },
    { role: 'role_ict',  dept: '',    view: true, enter: true, thresh: true,  menus: ['setup', 'meter', 'bill'] },
  ];
  /* Where each right applies, by role and menu. View follows ROLE_BASE.menus. */
  const RIGHTS = {
    enter:   { role_gen: ['gen', 'meter'], role_trn: ['trn', 'meter'], role_dst: ['dst', 'meter', 'bill'], role_prov: ['dst'], role_loss: ['dst'], role_mgmt: [], role_ict: ['setup', 'meter', 'bill'] },
    thresh:  { role_gen: ['gen'], role_trn: ['trn'], role_dst: ['dst'], role_prov: [], role_loss: ['dst'], role_mgmt: [], role_ict: ['gen', 'trn', 'dst'] },
  };
  function roles() {
    const ed = Storage.get('setup_roles') || {};
    return ROLE_BASE.map(r => ed[r.role] ? Object.assign({}, r, ed[r.role]) : r);
  }
  function setPerm(role, perm, on) {
    const ed = Storage.get('setup_roles') || {};
    ed[role] = Object.assign({}, ed[role], { [perm]: on });
    if (perm === 'view' && !on) Object.assign(ed[role], { enter: false, thresh: false });
    if (perm !== 'view' && on) ed[role].view = true;
    Storage.set('setup_roles', ed);
  }
  const USER_BASE = [
    /* the five accounts of the sample EDC-LMS (v1), mapped to ELMS roles */
    ['admin',     'Dara Sokha',  'role_ict',  'HQ',  '2026-12-02 08:15', true],
    ['manager',   'Virak Seng',  'role_mgmt', 'HQ',  '2026-12-01 17:20', true],
    ['operator',  'Chanda Vong', 'role_trn',  'HQ',  '2026-12-02 07:48'],
    ['analyst',   'Sophea Chan', 'role_loss', 'HQ',  '2026-11-30 10:35'],
    ['viewer',    'Ratana Khem', 'role_prov', 'SR',  '2026-11-28 09:05'],
    /* demo login for the Generation Dept (operator is the Transmission Dept account) */
    ['generation',   'Vanna Kim',  'role_gen', 'HQ', '2026-12-02 08:05'],
    /* demo login for the Distribution Business Dept (analyst is the Loss Management Office account) */
    ['distribution', 'Sokha Meas', 'role_dst', 'HQ', '2026-12-02 08:10'],
    ['vanna.k',   'Vanna',     'role_gen',  'HQ',  '2026-11-28 08:40'],
    ['sreymom.p', 'Sreymom',   'role_gen',  'HQ',  '2026-11-21 14:05'],
    ['dara.s',    'Dara',      'role_trn',  'HQ',  '2026-12-01 16:12'],
    ['piseth.n',  'Piseth',    'role_trn',  'GS Takeo', '2026-11-30 09:30'],
    ['sokha.m',   'Sokha',     'role_dst',  'HQ',  '2026-12-02 07:55'],
    ['bopha.r',   'Bopha',     'role_dst',  'PP',  '2026-11-27 10:20'],
    ['kimheng.t', 'Kim Heng',  'role_prov', 'KC',  '2026-11-25 15:45'],
    ['chantha.l', 'Chantha',   'role_prov', 'SR',  '2026-11-19 11:02'],
    ['rithy.v',   'Rithy',     'role_loss', 'HQ',  '2026-11-29 13:18'],
    ['sovann.h',  'Sovann',    'role_mgmt', 'HQ',  '2026-11-26 17:40'],
    ['sophea.c',  'Sophea',    'role_ict',  'HQ',  '2026-12-02 08:05'],
    ['oone.ops',  'Oone support', 'role_ict', 'Oone', '2026-11-30 19:22'],
  ];
  function users() {
    const base = USER_BASE.map(u => ({ login: u[0], name: u[1], role: u[2], unit: u[3], last: u[4], active: true, admin: !!u[5] }));
    const ed = Storage.get('setup_users') || {};
    const extra = (Storage.get('setup_users_new') || []);
    return base.concat(extra).map(u => ed[u.login] ? Object.assign({}, u, ed[u.login]) : u);
  }
  function addUser(u) { const l = Storage.get('setup_users_new') || []; l.push(u); Storage.set('setup_users_new', l); }
  function setUser(login, v) { const ed = Storage.get('setup_users') || {}; ed[login] = Object.assign({}, ed[login], v); Storage.set('setup_users', ed); }

  /* ── EDC CHECK cabin meters not on HES (pilot: 101 of 188): read by hand or Handheld ──
     Register values are sample values, sized from the cabin energy and the CT ratio. */
  function checkRows(m) {
    const saved = Storage.get('chk_' + m) || {};
    const prevM = previousMonth(m);
    const previous = Storage.get('chk_' + prevM) || {};
    const sample = DataService.hasSampleMonth(m);
    const endOf = x => monthEnd(x) + ' 24:00';
    const mc = sample ? DstData.month(m).cabins : [];
    const latest = m === DataService.MONTHS[DataService.MONTHS.length - 1];
    return DstData.cabins().filter(c => c.hasMeter && c.comm === 'none').map(c => {
      const x = mc.find(k => k.id === c.id) || {};
      const mult = +((c.ct.match(/^(\d+)/) || [0, 5])[1]) / 5;
      const kwh0 = x.kwh || (c.kva * 0.35 * 720);
      const step = Math.round(kwh0 / mult * (0.95 + _u('s' + c.id + m) * 0.1) * 100) / 100;
      const idx = DataService.MONTHS.indexOf(m);
      const key = 'chk|' + c.id;
      const prev = sample ? Math.round((kwh0 / mult * (30 + _u('b' + c.id) * 200) + kwh0 / mult * idx) * 100) / 100 : (previous[key]?.value ?? null);
      const sv = saved[key];
      const waiting = !sv && (!sample || (latest && _u('w' + c.id) < 0.35));
      const cur = sv ? sv.value : waiting ? null : Math.round((prev + step) * 100) / 100;
      return { key, id: c.id, dp: c.dp, feeder: x.feeder || '—', set: c.set, type: c.type, brand: c.brand, ct: c.ct, mult,
        serial: (c.brand === 'EDMI' ? 'E' : 'L') + String(41000000 + Math.floor(_u('n' + c.id) * 899999)), prev, prevDate: sample ? endOf(prevM) : (previous[key]?.date || '—'),
        cur, curDate: sv ? sv.date : cur === null ? null : endOf(m), by: sv ? sv.by : cur === null ? '' : 'Handheld', how: sv ? sv.how : cur === null ? '' : 'handheld',
        step: sample ? kwh0 / mult : 0, kwh: cur === null || prev === null ? null : (cur - prev) * mult, waiting: cur === null };
    });
  }
  function saveCheck(m, key, value, date, by, how) {
    const s = Storage.get('chk_' + m) || {};
    s[key] = { value, date, by, how };
    Storage.set('chk_' + m, s);
  }

  /* ── Plans (System Configuration › Plans) ── */
  const GEN_PLAN_MONTHS = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  const _planBase = {};
  function _applyPlans() {
    const p = Storage.get('plans') || {};
    DstData.PROVINCES.forEach(x => {
      if (!(x.ab in _planBase)) _planBase[x.ab] = x.plan;
      x.plan = p.dst && p.dst[x.ab] !== undefined ? p.dst[x.ab] : _planBase[x.ab];
    });
  }
  function plans() {
    _applyPlans();
    const p = Storage.get('plans') || {};
    return {
      edc: p.dst && p.dst.EDC !== undefined ? p.dst.EDC : 5.60,
      /* Phnom Penh and the «15 provinces» total: Budget % of LBP 09-2026 (pages 4 and 6) */
      pp: p.dst && p.dst.PP !== undefined ? p.dst.PP : 5.58,
      p15: p.dst && p.dst['15P'] !== undefined ? p.dst['15P'] : 5.65,
      provinces: DstData.PROVINCES.map(x => ({ ab: x.ab, km: x.km, en: x.en, plan: x.plan })),
      gen: GEN_PLAN_MONTHS.map(m => ({ m, gwh: p.gen && p.gen[m] !== undefined ? p.gen[m] : null })),
      log: (Storage.get('plan_log') || []).slice().reverse(),
    };
  }
  function setPlan(kind, key, value, date, reason, by) {
    const p = Storage.get('plans') || {};
    p[kind] = p[kind] || {};
    const old = kind === 'gen' ? (p.gen[key] !== undefined ? p.gen[key] : null) : (p.dst && p.dst[key] !== undefined ? p.dst[key] : key === 'EDC' ? 5.60 : key === 'PP' ? 5.58 : key === '15P' ? 5.65 : (_planBase[key] !== undefined ? _planBase[key] : null));
    if (value === null) delete p[kind][key]; else p[kind][key] = value;
    Storage.set('plans', p);
    const log = Storage.get('plan_log') || [];
    log.push({ kind, key, old, value, date, reason, by, at: new Date().toISOString().replace('T', ' ').slice(0, 16) });
    Storage.set('plan_log', log);
    _applyPlans();
  }
  function genPlan(m) { const p = (Storage.get('plans') || {}).gen || {}; return p[m] !== undefined ? p[m] : null; }

  /* ── Loss history files imported on Trend Analysis ── */
  function histImports() { return Storage.get('hist_imports') || []; }
  function addHistImport(x) { const l = histImports(); l.push(x); Storage.set('hist_imports', l); }

  return { PERMS, RIGHTS, roles, setPerm, users, addUser, setUser, links, addLink, linkChanges, points, editPoint, meterLog, thresholds, saveThreshold, audit,
    MANUAL_WAIT, hesStatus, monthEnd, nextMonth, manualRows, recordedReadingPeriod, recordedMeterEnergy, saveManual, manualCheck, manualChecks, manualWaiting, readingCalendar, units, cycleOf, uploads, addUpload, customers, setLink, dataStatus,
    checkRows, saveCheck, plans, setPlan, genPlan, histImports, addHistImport };
})();
