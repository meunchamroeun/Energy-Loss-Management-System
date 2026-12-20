'use strict';
/* ═══════════════════════════════════════════════════════════
   DstBilling — Oone Billing Demo for the Distribution Business Dept
   One-way, read-only sync: assets/demo/oone-billing.json → a snapshot in
   this browser (window.localStorage, key dst_billing_demo_snapshot_v1).
   The key has no elms_ prefix, so Storage never sends it to Neon
   (/api/store) and «Reset data» does not touch it.
   Phase 2 swaps _fetch() for the read-only OMMD endpoints; screens keep
   calling the same functions. Demo figures never feed the Dashboard,
   alerts, letter 1442, P548, K022 or LBP.
   ═══════════════════════════════════════════════════════════ */
const DstBilling = (() => {
  const ISSUE = {
    ambiguous_placement: ['វគ្គវិក្កយបត្រឆ្លងទីតាំង','Unresolved billing location','warning'],
    unknown_side: ['មិនទាន់បញ្ជាក់ទីតាំងវាស់', 'Unknown meter side', 'warning'],
    no_billing: ['ខ្វះ Billing', 'Missing billing', 'warning'],
    partial_billing: ['Billing មិនគ្រប់', 'Partial billing', 'warning'],
    zero_billing: ['Billing សូន្យ', 'Zero billing', 'warning'],
    linked:           ['បានភ្ជាប់', 'Linked', 'success'],
    no_cabin:         ['គ្មានកាប៊ីន', 'No cabin', 'error'],
    no_gate:          ['គ្មានទ្វារចរន្ត', 'No gate', 'warning'],
    no_meter:         ['គ្មាននាឡិកា', 'No meter', 'warning'],
    no_transformer:   ['គ្មានត្រង់ស្វូ', 'No transformer', 'neutral'],
    no_edc_check:     ['គ្មាន EDC CHECK', 'No EDC CHECK', 'warning'],
    period_mismatch:  ['វគ្គស្រង់ខុសគ្នា', 'Period mismatch', 'warning'],
    duplicate:        ['ទិន្នន័យស្ទួន', 'Duplicate', 'info'],
    reading_mismatch: ['អំណានមិនត្រូវគ្នា', 'Reading mismatch', 'error'],
    needs_review:     ['ត្រូវត្រួតពិនិត្យ', 'Needs review', 'warning'],
    negative_loss:    ['Loss អវិជ្ជមាន', 'Negative loss', 'error'],
  };
  const KEY = 'dst_billing_demo_snapshot_v1';
  const SRC = 'assets/demo/oone-billing.json';
  /* bill months in the demo file (the Sync form lists them before the first sync) */
  const MONTHS = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  /* Sync data types → collections of the file */
  const DATASETS = {
    customers:   ['customers', 'installations', 'accounts'],
    cabins:      ['branches', 'cabins', 'gates', 'networkMappings', 'demoCheckReadings', 'installationMappings'],
    meters:      ['meters', 'meterAssignments'],
    readings:    ['readings'],
    consumption: ['consumption'],
    invoices:    ['invoices'],
  };
  /* fields every record needs; a record without one is not saved */
  const REQUIRED = {
    branches: ['id', 'code'], cabins: ['id', 'code', 'branchId'], gates: ['id', 'cabinId', 'no'],
    customers: ['id', 'nameKm', 'status'], installations: ['id', 'customerId'], accounts: ['id', 'customerId', 'installationId'],
    meters: ['id', 'serial', 'mf'], meterAssignments: ['id', 'meterId', 'installationId'], readings: ['id', 'meterId', 'date'],
    consumption: ['id', 'customerId', 'month'], invoices: ['id', 'customerId', 'month', 'status'],
    installationMappings: ['id', 'installationId', 'start', 'cabinId'],
    networkMappings: ['id', 'cabinId'], demoCheckReadings: ['id', 'cabinId', 'month'],
  };
  const SALES = new Set(['issued', 'adjusted', 'paid']);
  const TOL_DAYS = 2; // V1 compatibility only. Any mismatch now prevents verification.

  /* ── snapshot (raw window.localStorage, never Storage.*) ── */
  let _cache, _idx = null;
  function _read() {
    if (_cache !== undefined) return _cache;
    try { _cache = JSON.parse(window.localStorage.getItem(KEY)) || null; } catch (e) { _cache = null; }
    _idx = null;
    return _cache;
  }
  function _write(snap) {
    window.localStorage.setItem(KEY, JSON.stringify(snap));   /* throws when full: the caller keeps the old snapshot */
    _cache = snap; _idx = null;
  }
  const snap = () => _read();
  const data = () => (_read() || {}).data || null;
  function hasData() { const d = data(); return !!(d && d.customers && d.customers.length); }
  function getSnapshot() { return _read(); }
  function getSyncHistory() { return ((_read() || {}).history || []).slice(); }
  function lastResult() { return (_read() || {}).last || null; }
  const list = name => (data() || {})[name] || [];

  /* lookups by id, built once per snapshot */
  function idx() {
    if (_idx) return _idx;
    const by = n => new Map(list(n).map(x => [x.id, x]));
    _idx = {};
    ['branches', 'cabins', 'gates', 'customers', 'installations', 'accounts', 'meters', 'networkMappings'].forEach(n => { _idx[n] = by(n); });
    const group = (name, key) => {
      const map = new Map();
      for (const item of list(name)) {
        if (!map.has(item[key])) map.set(item[key], []);
        map.get(item[key]).push(item);
      }
      return map;
    };
    _idx.instOf = group('installations', 'customerId');
    _idx.acctOf = group('accounts', 'installationId');
    _idx.history = group('installationMappings', 'installationId');
    _idx.assignments = group('meterAssignments', 'installationId');
    _idx.replaced = new Set(list('invoices').filter(x => x.status === 'adjusted').map(x => x.adjustOf).filter(Boolean));
    _idx.metersByIN = group('meters', 'installationId');
    _idx.sales = group('invoices', 'installationId');
    _idx.consOf = group('consumption', 'customerId');
    return _idx;
  }

  /* ── Sync ─────────────────────────────────────────────── */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function _fetch(url) {
    const res = await fetch(url || SRC, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  const monthEnd = m => m + '-31';
  // Resolve ownership from the incoming snapshot even for invoice-only pulls.
  // An unassigned IN belongs to its customer's branch and remains reviewable.
  function branchScope(src, branch) {
    const ids = (rows, accept) => new Set((rows || []).filter(accept).map(r => r.id));
    const owned = r => r.branchId === branch;
    const cabins = ids(src.cabins, owned), customers = ids(src.customers, owned);
    const atCabin = r => cabins.has(r.cabinId);
    const installation = r => customers.has(r.customerId) && (r.cabinId == null || atCabin(r));
    const installations = ids(src.installations, installation);
    const linked = r => installations.has(r.installationId) &&
      (r.customerId == null || customers.has(r.customerId));
    const meters = ids(src.meters, linked);
    const metered = r => meters.has(r.meterId);
    return {
      branches: r => r.id === branch, customers: owned, cabins: owned,
      gates: atCabin, networkMappings: atCabin, demoCheckReadings: atCabin,
      installations: installation, installationMappings: r => linked(r) && atCabin(r),
      accounts: linked, meters: linked, meterAssignments: r => linked(r) && metered(r),
      readings: metered, consumption: linked, invoices: linked
    };
  }
  /* filters: { branch: 'all' | 'PP-WP', month: 'YYYY-MM', datasets: [keys], onProgress(step, pct), url (tests) } */
  async function sync(filters = {}) {
    if (typeof Access !== 'undefined' && !Access.canSyncDstBilling()) return { ok: false, error: 'Access denied' };
    const f = Object.assign({ branch: 'all', month: MONTHS[MONTHS.length - 1], datasets: Object.keys(DATASETS) }, filters);
    const prog = typeof f.onProgress === 'function' ? f.onProgress : () => {};
    const prev = _read();
    const user = (typeof AuthService !== 'undefined' && AuthService.getUser()) || {};
    const entry = { id: 'SY-' + Date.now(), at: new Date().toISOString(), by: user.username || '', branch: f.branch, month: f.month, datasets: f.datasets.slice(),
      received: 0, added: 0, updated: 0, duplicates: 0, issues: 0, status: 'failed', error: '' };
    try {
      if (!f.datasets.length) throw new Error('no data type selected');
      prog('read', 10);
      const src = await _fetch(f.url);
      if (!src || !src.meta || f.datasets.some(key => !DATASETS[key] ||
          DATASETS[key].some(name => name !== 'installationMappings' && !Array.isArray(src[name])))) throw new Error('Invalid Billing snapshot');
      await wait(150);
      prog('check', 35);
      const versionChanged = !prev || !prev.data || prev.meta?.version !== src.meta?.version;
      if (prev?.data && prev.meta?.version !== src.meta?.version) {
        f.datasets = Object.keys(DATASETS);
        entry.datasets = f.datasets.slice();
      }
      const cur = versionChanged ? {} : JSON.parse(JSON.stringify(prev.data));
      const fullScope = f.branch === 'all' && f.month >= ((src.meta?.months || MONTHS).slice(-1)[0] || f.month);
      const result = {};
      const matches = f.branch === 'all' ? null : branchScope(src, f.branch);
      const inScope = (name, x) => {
        if (matches && !matches[name](x)) return false;
        if (['consumption', 'invoices', 'demoCheckReadings'].includes(name) && x.month > f.month) return false;
        if (name === 'readings' && x.date > monthEnd(f.month)) return false;
        return true;
      };
      let done = 0;
      for (const key of f.datasets) {
        for (const name of DATASETS[key] || []) {
          const r = { received: 0, added: 0, updated: 0, duplicates: 0, issues: 0 };
          const rows = (src[name] || []).filter(x => inScope(name, x));
          const seen = new Set(), keep = new Map((cur[name] || []).map(x => [x.id, x]));
          const validRows = [];
          rows.forEach(x => {
            r.received++;
            if ((REQUIRED[name] || ['id']).some(k => x[k] === undefined || x[k] === null || x[k] === '')) { r.issues++; return; }
            if (seen.has(x.id)) { r.duplicates++; return; }   /* the same record twice in one pull */
            seen.add(x.id);
            const old = keep.get(x.id);
            if (!old) r.added++; else if (JSON.stringify(old) !== JSON.stringify(x)) r.updated++;
            keep.set(x.id, x);                                 /* upsert by id: no duplicates on a second sync */
            validRows.push(x);
          });
          cur[name] = fullScope ? validRows : [...keep.values()];
          result[name] = r;   /* one line per collection of the file */
          ['received', 'added', 'updated', 'duplicates', 'issues'].forEach(k => { entry[k] += r[k]; });
        }
        prog('save:' + key, 35 + Math.round(45 * (++done / f.datasets.length)));
        await wait(90);
      }
      prog('links', 85);
      await wait(120);
      Object.assign(entry, { status: 'success' });
      const hist = [entry].concat((prev && prev.history) || []).slice(0, 20);
      _write({ version: 1, key: KEY, syncedAt: entry.at, by: entry.by, meta: src.meta || {}, filters: { branch: f.branch, month: f.month, datasets: f.datasets }, data: cur, last: { at: entry.at, month: f.month, result }, history: hist });
      prog('done', 100);
      return { ok: true, result, entry };
    } catch (e) {
      /* the previous snapshot stays as it was; only the history line is added */
      entry.error = String(e && e.message || e);
      _cache = undefined;
      const keep = _read();
      try {
        if (keep) _write(Object.assign({}, keep, { history: [entry].concat(keep.history || []).slice(0, 20) }));
        else _write({ version: 1, key: KEY, data: null, history: [entry] });
      } catch (e2) { _cache = keep; }
      prog('failed', 100);
      return { ok: false, error: entry.error, entry };
    }
  }
  /* Reset Demo: removes this snapshot only */
  function resetDemo() { if (typeof Access !== 'undefined' && !Access.canSyncDstBilling()) return false; window.localStorage.removeItem(KEY); _cache = null; _idx = null; }

  /* ── reads ────────────────────────────────────────────── */
  function months() { const s = snap(); return (s && s.meta && s.meta.months) || MONTHS; }
  /* month of the demo comparison: the file's loss month, or the synced month when that is earlier */
  function lossMonth() {
    const s = snap() || {}, lm = (s.meta || {}).lossMonth || MONTHS[MONTHS.length - 1], fm = (s.filters || {}).month;
    return fm && fm < lm ? fm : lm;
  }
  /* newest bill month held in the snapshot */
  function latestMonth() { return list('invoices').reduce((m, x) => x.month > m ? x.month : m, '') || lossMonth(); }
  const validInv = x => SALES.has(x.status) && !idx().replaced.has(x.id) && Number.isFinite(x.kwh);
  const sumSales = rows => rows.length ? rows.reduce((s, x) => s + x.kwh, 0) : null;
  const sumKvar = rows => {
    const valid = rows.filter(x => Number.isFinite(x.kvar));
    return valid.length ? valid.reduce((s, x) => s + x.kvar, 0) : null;
  };
  const getInstallations = id => idx().instOf.get(id) || [];
  // A replacement starts on the day the previous assignment ends (exclusive end).
  const overlaps = (x, from, to) => (!from || !x.end || x.end > from) && (!to || !x.start || x.start <= to);
  function getMeterAssignments(id, { from, to } = {}) {
    return (idx().assignments.get(id) || []).filter(x => overlaps(x, from, to)).sort((a,b) => String(a.start || '').localeCompare(String(b.start || '')));
  }
  function placements(i, from, to) {
    const history = idx().history.get(i.id);
    return (history || [i]).filter(x => overlaps(x, from, to));
  }
  // Do not prorate a bill spanning two cabins. Require split records instead.
  function placement(x) {
    const i = idx().installations.get(x.installationId);
    if (!i || !overlaps(i, x.from, x.to)) return null;
    const rows = placements(i, x.from, x.to);
    if (rows.length !== 1) return null;
    const r = rows[0];
    return r.start > x.from || (r.end && r.end <= x.to) ? null : r;
  }
  function getBilledEnergy({ cabinId, installationId, month = latestMonth() } = {}) {
    return sumSales(list('invoices').filter(x => x.month === month && validInv(x) &&
      (!installationId || x.installationId === installationId) && (!cabinId || placement(x)?.cabinId === cabinId)));
  }

  function _custRow(c, inst, month = latestMonth()) {
    const I = idx(), acct = inst && (I.acctOf.get(inst.id) || []).find(a => !a.end || a.status === 'active') || null;
    const cab = inst && I.cabins.get(inst.cabinId), gate = inst && I.gates.get(inst.gateId);
    const m = month || latestMonth();
    const meter = inst && getMeterAssignments(inst.id).filter(a => !a.end).map(a => I.meters.get(a.meterId)).find(Boolean);
    const inv = inst ? (I.sales.get(inst.id) || []).filter(x => x.month === m && validInv(x)) : [];
    return { customer: c, installation: inst, account: acct, cabin: cab, gate, meter, month: m, kwh: sumSales(inv), kvar: sumKvar(inv) };
  }
  /* filters: { month, cabin, gate, routeBook, type, status, q } */
  function getCustomers(f = {}) {
    const q = String(f.q || '').trim().toLowerCase(), m = f.month || latestMonth();
    return list('customers').flatMap(c => {
      const ins = getInstallations(c.id);
      return ins.length ? ins.map(i => _custRow(c, i, m)) : [_custRow(c, null, m)];
    }).filter(r =>
      (!f.cabin || (f.cabin === 'none' ? !r.cabin : r.cabin && r.cabin.id === f.cabin)) &&
      (!f.gate || (r.gate && r.gate.id === f.gate)) &&
      (!f.routeBook || (r.installation && r.installation.routeBook === f.routeBook)) &&
      (!f.type || r.customer.type === f.type) && (!f.status || r.customer.status === f.status) &&
      (!q || [r.customer.id, r.customer.nameKm, r.customer.nameEn, r.installation && r.installation.id, r.account && r.account.id, r.meter && r.meter.id, r.meter && r.meter.serial]
        .filter(Boolean).join(' ').toLowerCase().includes(q)));
  }
  function getCustomerDetail(id, installationId, month) {
    const c = idx().customers.get(id);
    if (!c) return null;
    const installations = getInstallations(id);
    const inst = installationId ? installations.find(i => i.id === installationId) : installations[0];
    if (installationId && !inst) return null;
    const row = _custRow(c, inst, month);
    const at = x => x.customerId === id && x.installationId === inst?.id;
    return Object.assign(row, {
      installations, consumption: list('consumption').filter(at).sort((a, b) => a.month.localeCompare(b.month)),
      meters: inst ? list('meters').filter(m => m.installationId === inst.id).sort((a, b) => String(a.start).localeCompare(String(b.start))) : [],
      assignments: inst ? list('meterAssignments').filter(a => a.installationId === inst.id) : [],
      invoices: list('invoices').filter(at).sort((a, b) => b.month.localeCompare(a.month) || a.id.localeCompare(b.id)),
    });
  }
  function _billed(cabinId, month) {
    return list('invoices').filter(x => x.month === month && validInv(x) && placement(x)?.cabinId === cabinId);
  }
  function getCabins(f = {}) {
    const q = String(f.q || '').trim().toLowerCase(), m = f.month || latestMonth(), I = idx();
    return list('cabins').filter(c => !q || [c.code, c.demoCode, c.location, c.note, c.placeKm, c.placeEn, c.branchId, c.area].filter(Boolean).join(' ').toLowerCase().includes(q)).map(c => {
      const inv = _billed(c.id, m);
      return { cabin: c, branch: I.branches.get(c.branchId) || null, gates: getGates(c.id, m).length,
        customers: new Set(list('installations').filter(x => x.cabinId === c.id).map(i => i.customerId)).size, month: m,
        billed: inv.length ? inv.reduce((s, x) => s + x.kwh, 0) : null,
        mapping: list('networkMappings').find(x => x.cabinId === c.id) || null };
    });
  }
  function getGates(cabinId, month = latestMonth()) {
    const m = month || latestMonth();
    return list('gates').filter(g => g.cabinId === cabinId).sort((a, b) => +a.no - +b.no).map(g => {
      const ins = list('installations').filter(x => x.gateId === g.id);
      const inv = list('invoices').filter(x => x.month === m && validInv(x) && placement(x)?.gateId === g.id);
      return Object.assign({}, g, { customers: new Set(ins.map(i => i.customerId)).size, billed: inv.length ? inv.reduce((s, x) => s + x.kwh, 0) : null });
    });
  }
  /* filters: { month, cabin, status, q } */
  function getMeters(f = {}) {
    const q = String(f.q || '').trim().toLowerCase(), I = idx(), cut = f.month ? monthEnd(f.month) : null;
    return list('meters').map(mt => {
      const inst = I.installations.get(mt.installationId) || null;
      const rd = getReadings(mt.id).filter(x => !cut || x.date <= cut), last = rd[rd.length - 1] || null;
      const asg = list('meterAssignments').find(a => a.meterId === mt.id) || null;
      return { meter: mt, installation: inst, cabin: inst && inst.cabinId ? I.cabins.get(inst.cabinId) : null, gate: inst && inst.gateId ? I.gates.get(inst.gateId) : null,
        last, assignment: asg, replacedBy: list('meterAssignments').find(a => a.replaces === mt.id) || null };
    }).filter(r => (!f.cabin || (f.cabin === 'none' ? !r.cabin : r.cabin && r.cabin.id === f.cabin)) && (!f.status || r.meter.status === f.status) &&
      (!q || [r.meter.id, r.meter.serial, r.installation && r.installation.id, r.installation && r.installation.customerId].filter(Boolean).join(' ').toLowerCase().includes(q)));
  }
  function getReadings(meterId) { return list('readings').filter(r => r.meterId === meterId).sort((a, b) => a.date.localeCompare(b.date)); }
  /* 12 months of one customer (Jan–Dec of the year): a month without a record is null, never 0 */
  function getConsumption(f = {}) {
    const year = f.year || latestMonth().slice(0, 4);
    const recs = (idx().consOf.get(f.customerId) || []).filter(x => !f.installationId || x.installationId === f.installationId);
    const months12 = Array.from({ length: 12 }, (_, i) => year + '-' + String(i + 1).padStart(2, '0'));
    return { months: months12, records: recs.sort((a, b) => a.month.localeCompare(b.month)),
      series: months12.map(m => {
        const rows = recs.filter(x => x.month === m);
        return rows.length && rows.every(x => Number.isFinite(x.kwhBilled))
          ? rows.reduce((v, x) => v + x.kwhBilled, 0) : null;
      }) };
  }
  /* filters: { month, cabin, status, q } */
  function getInvoices(f = {}) {
    const q = String(f.q || '').trim().toLowerCase();
    return list('invoices').filter(x => (!f.month || x.month === f.month) && (!f.status || x.status === f.status) &&
      (!f.cabin || (placement(x)?.cabinId || 'none') === f.cabin) &&
      (!q || [x.no, x.customerId, x.installationId, x.accountId, x.meterId].filter(Boolean).join(' ').toLowerCase().includes(q)))
      .sort((a, b) => b.month.localeCompare(a.month) || a.id.localeCompare(b.id));
  }

  /* ── Loss comparison (demo only) ── */
  const days = (a, b) => Math.round(Math.abs(new Date(a) - new Date(b)) / 864e5);
  const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
  const validPeriod = r => validDate(r?.from) && validDate(r.to) && r.from <= r.to;
  const nextDay = d => new Date(Date.parse(d) + 864e5).toISOString().slice(0,10);
  function covers(assignments, from, to) {
    let cursor = from;
    for (const [n, a] of assignments.entries()) {
      if (!a.start || (n === 0 ? a.start > cursor : a.start !== cursor)) return false;
      cursor = a.end || '9999-12-31';
    }
    return cursor > to;
  }
  // 'mv' when the tariff is a medium-voltage one (label "… - MV …"), otherwise 'lv'.
  function tariffLevel(inst) {
    const label = String(inst?.tariffLabel || '').toUpperCase();
    return /\bMV\b/.test(label) && !/\bLV\b/.test(label) ? 'mv' : 'lv';
  }
  function compareLoss(f = {}) {
    const m = f.month || lossMonth();
    const cabins = f.cabinId == null ? list('cabins') : list('cabins').filter(c => c.id === f.cabinId);
    return cabins.map(c => {
      const checks = list('demoCheckReadings').filter(x => x.cabinId === c.id && x.month === m);
      const chk = checks.length === 1 ? checks[0] : null;
      const check = Number.isFinite(chk?.kwh) ? chk.kwh : null;
      const mappings = list('networkMappings').filter(x => x.cabinId === c.id && overlaps(x, chk?.from, chk?.to));
      const mp = mappings.length === 1 ? mappings[0] : null;
      const side = String(chk?.side || mp?.side || 'unknown').toLowerCase();
      const flags = [];
      if (!(check > 0)) flags.push('no_edc_check');
      if (checks.length > 1 || mappings.length > 1) flags.push('duplicate');
      if (!mp?.elmsCabinCode || mp.status !== 'verified' || (mp.start && mp.start > chk?.from) ||
          (mp.end && mp.end <= chk?.to) || (mp.side && chk?.side && mp.side !== chk.side)) flags.push('needs_review');
      if (!['mv','lv','common','outgoing'].includes(side)) flags.push('unknown_side');
      if (['mv','lv'].includes(side) && !mp?.elmsTransformerCode) flags.push('no_transformer');
      if (side === 'outgoing' && !chk?.gateId) flags.push('needs_review');
      const inBoundary = p => p?.cabinId === c.id && (side !== 'outgoing' || !chk?.gateId || p.gateId === chk.gateId);
      const unresolved = list('invoices').some(x => {
        if (x.month !== m || !validInv(x) || placement(x)) return false;
        const inst = idx().installations.get(x.installationId);
        return inst && placements(inst,x.from,x.to).some(inBoundary);
      });
      if (unresolved) flags.push('ambiguous_placement');
      const inv = _billed(c.id, m).filter(x => inBoundary(placement(x)));
      const billed = sumSales(inv);
      // Split the same invoices by the customer's tariff voltage (MV tariffs U64/U65/U66 are served above the transformer).
      const invMv = inv.filter(x => tariffLevel(idx().installations.get(x.installationId)) === 'mv');
      const invLv = inv.filter(x => !invMv.includes(x));
      const billedMv = sumSales(invMv), billedLv = sumSales(invLv);
      const tariffSide = !inv.length ? null : !invLv.length ? 'mv' : !invMv.length ? 'lv' : 'mixed';
      if (billed === null) flags.push('no_billing');
      const expected = list('installations').filter(i => overlaps(i, chk?.from, chk?.to) &&
        placements(i, chk?.from, chk?.to).some(inBoundary));
      let gap = null;
      if (inv.length && chk) {
        // Compare inclusive local calendar dates exactly, with no tolerance or shifted end date.
        if (!validPeriod(chk) || inv.some(x => !validPeriod(x))) flags.push('period_mismatch');
        else {
          gap = 0;
          const missing = expected.map(i => {
            const parts = placements(i, chk.from, chk.to).filter(inBoundary);
            return parts.map(a => {
              const from = a.start > chk.from ? a.start : chk.from;
              const end = a.end && a.end <= chk.to ? a.end : nextDay(chk.to);
              const bills = inv.filter(x => x.installationId === i.id && placement(x) === a)
                .sort((x,y) => x.from.localeCompare(y.from));
              if (!bills.length) return true;
              let cursor = from;
              for (const b of bills) {
                gap = Math.max(gap, days(cursor,b.from));
                cursor = nextDay(b.to);
                const links = getMeterAssignments(i.id, b);
                if (!covers(links, b.from, b.to) || !links.some(l => l.meterId === b.meterId) ||
                    links.some(l => !idx().meters.has(l.meterId))) flags.push('no_meter');
                if (b.customerId !== i.customerId || !idx().customers.has(i.customerId) ||
                    idx().accounts.get(b.accountId)?.installationId !== i.id ||
                    idx().gates.get(a.gateId)?.cabinId !== c.id) flags.push('needs_review');
              }
              gap = Math.max(gap, days(cursor,end));
              return false;
            }).some(Boolean);
          }).some(Boolean);
          if (missing || !expected.length) flags.push('partial_billing');
          if (gap || inv.some(b => !expected.some(i => i.id === b.installationId))) flags.push('period_mismatch');
        }
      }
      const difference = check > 0 && billed !== null ? check - billed : null;
      const differencePct = difference === null ? null : difference / check * 100;
      if (difference < 0) flags.push('negative_loss');
      if (billed === 0) flags.push('zero_billing');
      const comparable = !flags.length;
      const cycles = [...new Set(inv.map(x => x.from + '|' + x.to))];
      return { cabin: c, month: m, customers: new Set(expected.map(i => i.customerId)).size, invoices: inv.length,
        excluded: list('invoices').filter(x => x.month === m && !validInv(x) && placement(x)?.cabinId === c.id).length,
        check, checkFrom: chk?.from, checkTo: chk?.to, billed, billedMv, billedLv, invoicesMv: invMv.length, invoicesLv: invLv.length,
        tariffSide, gapDays: gap, cycles, mapping: mp, side,
        difference, differencePct, loss: comparable ? difference : null, pct: comparable ? differencePct : null,
        comparable, flags: [...new Set(flags)] };
    });
  }

  function getMappingIssues(month = lossMonth()) {
    if (!data()) return [];
    const I = idx(), out = [], m = latestMonth();
    const push = (status, kind, id, ref, detail, src) => out.push({ status, kind, id, ref, detail, src });
    list('installations').forEach(x => {
      const c = I.customers.get(x.customerId);
      const meter = (I.metersByIN.get(x.id) || []).some(mt => mt.status === 'active');
      if (!x.cabinId) push('no_cabin', 'installation', x.id, x.customerId, { cabin: null }, x.src);
      else if (!x.gateId) push('no_gate', 'installation', x.id, x.customerId, { cabin: (I.cabins.get(x.cabinId) || {}).code }, x.src);
      if (!meter) push('no_meter', 'installation', x.id, x.customerId, { month: m }, x.src);
      if (x.cabinId && x.gateId && meter && c) push('linked', 'installation', x.id, x.customerId, { cabin: (I.cabins.get(x.cabinId) || {}).code, gate: (I.gates.get(x.gateId) || {}).no }, x.src);
    });
    list('consumption').filter(x => x.month === month && Number.isFinite(x.kwhCalc) && Number.isFinite(x.kwhBilled) && x.kwhCalc !== x.kwhBilled).forEach(x =>
      push('reading_mismatch', 'consumption', x.id, x.customerId, { month: x.month, calc: x.kwhCalc, billed: x.kwhBilled }, x.src));
    list('networkMappings').forEach(x => {
      const c = I.cabins.get(x.cabinId) || {};
      if (!x.elmsTransformerCode) push('no_transformer', 'cabin', c.code, x.cabinId, {}, x.src);
      if (!x.elmsCabinCode || x.status !== 'verified') push('needs_review', 'cabin', c.code, x.cabinId, { candidate: x.candidate, status: x.status }, x.src);
    });
    compareLoss({ month }).forEach(r => {
      for (const flag of r.flags.filter(k => !['needs_review','period_mismatch','no_edc_check'].includes(k))) {
        push(flag, 'cabin', r.cabin.code, r.cabin.id, {month: r.month}, 'oone_demo_anonymized');
      }
      if (r.flags.includes('no_edc_check')) push('no_edc_check', 'cabin', r.cabin.code, r.cabin.id, { demo: r.cabin.demoCode }, 'oone_demo_anonymized');
      if (r.flags.includes('period_mismatch')) push('period_mismatch', 'cabin', r.cabin.code, r.cabin.id, { demo: r.cabin.demoCode, gap: r.gapDays, cycles: r.cycles, from: r.checkFrom, to: r.checkTo }, 'oone_demo_anonymized');
    });
    const dup = (lastResult() && lastResult().result) || {};
    const nd = Object.values(dup).reduce((s, r) => s + (r.duplicates || 0), 0);
    if (nd) push('duplicate', 'sync', String(nd), '', { at: lastResult().at }, 'oone_demo_anonymized');
    return out;
  }
  function counts() {
    const d = data() || {};
    const mapped = new Set((d.installations || []).filter(x => idx().cabins.has(x.cabinId) && idx().customers.has(x.customerId))
      .map(x => x.customerId)).size;
    return { customers: (d.customers || []).length, mapped, cabins: (d.cabins || []).length,
      gates: (d.gates || []).length, meters: (d.meters || []).length, readings: (d.readings || []).length, consumption: (d.consumption || []).length,
      invoices: (d.invoices || []).length };
  }

  return { KEY, ISSUE, MONTHS, DATASETS, TOL_DAYS, sync, resetDemo, hasData, getSnapshot, getSyncHistory, lastResult, months, lossMonth, latestMonth, counts,
    validInv, getInstallations, getMeterAssignments, getBilledEnergy, getCustomers, getCustomerDetail, getCabins, getGates, getMeters, getReadings, getConsumption, getInvoices, getMappingIssues, compareLoss, tariffLevel };
})();
