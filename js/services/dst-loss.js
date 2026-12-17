'use strict';
/* Distribution pilot only. All flows are kWh in the declared direction.
   Periods are inclusive Cambodia calendar dates. Each circuit holds the
   final billed total per installation (IN), not raw invoice revisions.
   No lookup by cabin name, no shared storage and no official report writes. */
const DstLoss = (() => {
  const energy = x => Number.isFinite(x) && x >= 0;
  const sum = xs => xs.length && xs.every(energy) ? xs.reduce((a, b) => a + b, 0) : null;
  const unique = xs => xs.every(x => x === 0 || !!x) && new Set(xs).size === xs.length;
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  function validatePeriod(a, b = a) {
    return !!(a && b && validDate(a.from) && validDate(a.to) && a.from <= a.to &&
      a.from === b.from && a.to === b.to);
  }
  function validateMapping(row) {
    return validatePeriod(row) && row.mappingVerified === true &&
      (!row.since || (validDate(row.since) && row.since <= row.from)) &&
      (!row.until || (validDate(row.until) && row.until >= row.to));
  }

  function balance(input, output, boundary, errors, sale = false) {
    const flags = new Set(errors);
    if (!energy(input)) flags.add('missing_input');
    else if (!input) flags.add('zero_input');
    if (!energy(output)) flags.add(sale ? 'missing_billing' : 'missing_output');
    const verified = flags.size === 0;
    const loss = verified ? input - output : null;
    if (loss < 0) flags.add('negative_loss');
    if (verified && sale && output === 0) flags.add('zero_sales');
    return {
      input: energy(input) ? input : null, output: energy(output) ? output : null,
      boundary, loss, pct: verified ? loss / input * 100 : null,
      flags: [...flags], status: verified ? 'verified' : 'pending',
    };
  }

  // Check that a selected list contains each physical circuit once.
  function inspect(rows, period, flags) {
    if (!rows.length || rows.some(t => !t.cabin)) flags.push('incomplete_boundary');
    if (!unique(rows.map(t => t.id))) flags.push('duplicate');
    const pointIds = rows.flatMap(t => [t.mvMeterId, t.lvMeterId].filter(Boolean));
    if (!unique(pointIds)) flags.push('duplicate');
    for (const t of rows) {
      if (!validatePeriod(period, t)) flags.push('period_mismatch');
      if (!validateMapping(t)) flags.push('needs_review');
    }
  }
  function sales(rows, flags) {
    const ids = [];
    const totals = rows.map(t => {
      const entries = t.customers || [];
      if (!entries.length || !energy(t.sales)) flags.push('missing_billing');
      if (entries.length !== t.expectedInstallations) flags.push('incomplete_billing');
      for (const x of entries) {
        ids.push(x.id);
        if (!validatePeriod(t, x)) flags.push('period_mismatch');
        if (!validateMapping(x)) flags.push('needs_review');
      }
      const total = sum(entries.map(x => x.kwh));
      if (total === null || Math.abs(total - t.sales) > 1e-6) flags.push('incomplete_billing');
      return total;
    });
    if (!unique(ids)) flags.push('duplicate');
    return sum(totals);
  }

  function side(t, key, flags) {
    const primary = key === 'mv';
    if (t.inputPoint === 'shared') flags.push('shared_meter');
    else if (!['primary', 'secondary'].includes(t.inputPoint)) flags.push('unknown_side');
    if (energy(t[key]) && !t[key+'MeterId']) flags.push('needs_review');
    if (!energy(t[key])) flags.push(primary ? 'missing_primary' : 'missing_secondary');
    if (t[key + 'Period'] && !validatePeriod(t, t[key + 'Period'])) flags.push('period_mismatch');
    return t[key];
  }
  function calculateTransformerLoss(t) {
    const flags = [];
    inspect([t], t, flags);
    return balance(side(t, 'mv', flags), side(t, 'lv', flags), 'transformer', flags);
  }
  function calculateLVLoss(t) {
    const flags = [];
    inspect([t], t, flags);
    return balance(side(t, 'lv', flags), sales([t], flags), 'secondary', flags, true);
  }

  function calculateCabinLoss(rows) {
    const flags = [], first = rows[0] || {};
    inspect(rows, first, flags);
    if (rows.some(t => t.cabin !== first.cabin)) flags.push('incomplete_boundary');
    const output = sales(rows, flags);
    if (rows.some(t => t.inputPoint === 'shared')) {
      // Every linked TR references the same common point. Do not prorate it.
      if (!first.commonId || rows.some(t => t.inputPoint !== 'shared' ||
          t.commonId !== first.commonId || t.common !== first.common ||
          t.commonCount !== rows.length)) flags.push('incomplete_boundary');
      if (rows.some(t=>t.commonPeriod && !validatePeriod(t,t.commonPeriod))) flags.push('period_mismatch');
      return balance(first.common, output, 'shared', flags, true);
    }
    const boundaries = rows.map(t => t.inputPoint);
    if (new Set(boundaries).size > 1) flags.push('mixed_boundary');
    const inputs = rows.map(t => {
      if (t.inputPoint === 'primary') return side(t, 'mv', flags);
      if (t.inputPoint === 'secondary') return side(t, 'lv', flags);
      flags.push('unknown_side');
      return null;
    });
    return balance(sum(inputs), output, new Set(boundaries).size > 1 ? 'mixed' :
      first.inputPoint || 'unknown', flags, true);
  }

  function feederBalance(f, total) {
    const flags = [], rows = f.transformers || [];
    inspect(rows, f, flags);
    if (!validateMapping(f)) flags.push('needs_review');
    for (const flow of ['input', 'transferIn', 'transferOut', 'directMV']) {
      if (f[flow + 'Period'] && !validatePeriod(f, f[flow + 'Period'])) flags.push('period_mismatch');
    }
    if (rows.length !== f.expectedTransformers || rows.some(t => t.feeder !== f.feeder)) flags.push('incomplete_boundary');
    // Direct MV accounts and net transfers must be disjoint from downstream IN.
    // Direct MV energy must be traceable to its own installations.
    if (f.directMV > 0 || f.directCustomers?.length) {
      const direct = f.directCustomers || [];
      const ids = direct.concat(rows.flatMap(t => t.customers || [])).map(c=>c.id);
      if (!unique(ids)) flags.push('duplicate');
      if (direct.some(c => !validatePeriod(f,c))) flags.push('period_mismatch');
      if (direct.some(c => !validateMapping(c))) flags.push('needs_review');
      const billed = sum(direct.map(c=>c.kwh));
      if (billed === null || !energy(f.directMV) || Math.abs(billed - f.directMV) >= 1e-6) flags.push('incomplete_boundary');
    }
    const downstream = total ? sales(rows, flags) : sum(rows.map(t => side(t, 'mv', flags)));
    return balance(sum([f.input, f.transferIn]), sum([f.transferOut, f.directMV, downstream]),
      total ? 'total' : 'mv', flags);
  }
  const calculateMVLoss = f => feederBalance(f, false);
  const calculateTotalLoss = f => feederBalance(f, true);

  function estimateTransformerLoss({ noLoadW, hours, ratedLoadW, ratedKva, intervals = [] }) {
    const noLoad = energy(noLoadW) && energy(hours) ? noLoadW * hours / 1000 : null;
    const complete = energy(ratedLoadW) && energy(ratedKva) && ratedKva > 0 &&
      energy(hours) && intervals.length && intervals.every(x => energy(x.kva) && energy(x.hours)) &&
      Math.abs(sum(intervals.map(x => x.hours)) - hours) < 1e-6;
    const load = complete ? intervals.reduce((s, x) =>
      s + ratedLoadW * (x.kva / ratedKva) ** 2 * x.hours / 1000, 0) : null;
    return { noLoad, load, total: sum([noLoad, load]) };
  }

  // Fully isolated synthetic circuits. Numbers do not assert a real EDC mapping.
  function demo() {
    const records = [];
    for (let m = 12; m >= 1; m--) {
      const month = '2026-' + String(m).padStart(2, '0');
      const period = { month, from: month + '-01', to: new Date(Date.UTC(2026, m, 0)).toISOString().slice(0, 10) };
      const hours = Number(period.to.slice(-2))*24;
      const ratings = {noLoadW:400,ratedLoadW:2000,ratedKva:500,hours,
        intervals:[{kva:250,hours:hours/2},{kva:125,hours:hours/2}]};
      const base = { ...period, src: 'synthetic_demo', mappingVerified: true };
      const make = (no, specs) => {
        const feeder = 'DEMO-F0' + no;
        const transformers = specs.map(([mv, lv, sold, inputPoint], i) => {
          const id = 'TR-' + no + (i + 1);
          const customers = [0.28, 0.32, 0.4].map((fraction, j) => ({
            ...base, id: 'IN-' + id + '-' + (j + 1), kwh: Math.round(sold * fraction)
          }));
          customers[2].kwh = sold - customers[0].kwh - customers[1].kwh;
          return { ...base, ratings, feeder, id, cabin: 'DEMO-C' + no + (inputPoint === 'shared' ? 1 : i + 1),
            mvMeterId: energy(mv) ? 'MV-' + id : null, lvMeterId: energy(lv) ? 'LV-' + id : null,
            inputPoint, mv, lv, sales: sold, customers, expectedInstallations: customers.length };
        });
        const f = { ...base, unit: 'DEMO-PP', gs: 'DEMO-GS01', feeder, input: 100000,
          directMV: 0, transferIn: 0, transferOut: 0, transformers, expectedTransformers: transformers.length };
        records.push(f);
        return f;
      };
      const delta = [-1500, -800, -1100, 500, 1300, 1900, 400, -900, 1800, 1100, 350, 0][m - 1];
      const main = make(1, [[40000, 39400, 37400, 'primary'],
        [57000 + delta, 56100 + delta, 53600 + delta + (m - 12) * 40, 'primary']]);
      main.input += delta + (12 - m) * 50;
      if (m !== 12) continue;
      make(2, [[97000, null, 91000, 'primary']]);
      make(3, [[null, 95500, 91000, 'secondary']]);
      const shared = make(4, [[null, null, 37400, 'shared'], [null, null, 53600, 'shared']]);
      shared.transformers.forEach(t => Object.assign(t, { common: 95500, commonId: 'CHECK-C41', commonCount: 2 }));
      make(5, [[97000, 95500, 91000, 'primary']]).transformers[0].customers[0].from = month + '-03';
      const unknown = make(6, [[null, null, 91000, 'unknown']]);
      unknown.transformers[0].mappingVerified = false;
    }
    return records;
  }
  return { demo, validatePeriod, validateMapping, calculateMVLoss, calculateTransformerLoss,
    calculateLVLoss, calculateCabinLoss, calculateTotalLoss, estimateTransformerLoss };
})();
