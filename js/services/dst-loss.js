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
    const difference = energy(input) && energy(output) ? input - output : null;
    if (difference < 0) flags.add('negative_loss');
    if (sale && energy(input) && input > 0 && output === 0) flags.add('zero_sales');
    const verified = flags.size === 0;
    const reviewableDifference = flags.size === 1 && (flags.has('negative_loss') || flags.has('zero_sales'));
    const loss = verified || reviewableDifference ? difference : null;
    return {
      input: energy(input) ? input : null, output: energy(output) ? output : null,
      boundary, loss, pct: (verified || reviewableDifference) && energy(input) && input > 0 ? loss / input * 100 : null,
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
      const base = { ...period, src: 'synthetic_sample', mappingVerified: true };
      const make = (no, specs) => {
        const feeder = 'SIM-F0' + no;
        const transformers = specs.map(([mv, lv, sold, inputPoint], i) => {
          const id = 'TR-' + no + (i + 1);
          const customers = [0.28, 0.32, 0.4].map((fraction, j) => ({
            ...base, id: 'IN-' + id + '-' + (j + 1), kwh: Math.round(sold * fraction)
          }));
          customers[2].kwh = sold - customers[0].kwh - customers[1].kwh;
          return { ...base, ratings, feeder, id, cabin: 'SIM-C' + no + (inputPoint === 'shared' ? 1 : i + 1),
            mvMeterId: energy(mv) ? 'MV-' + id : null, lvMeterId: energy(lv) ? 'LV-' + id : null,
            inputPoint, mv, lv, sales: sold, customers, expectedInstallations: customers.length };
        });
        const f = { ...base, unit: 'SIM-PP', gs: 'SIM-GS01', feeder, input: 100000,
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
  function fromBilling(billing, month, opts = {}) {
    const empty = m => ({
      hasData: false, month: m || '', lossMonth: '', latestMonth: '',
      branches: [], cabins: [], rows: [], filteredRows: [],
      overview: { input: null, output: null, loss: null, pct: null, status: 'pending', flags: [], preliminary: true, preliminaryCheck: null, preliminaryBilled: null, preliminaryDiff: null, preliminaryPct: null, totalBilled: null },
      mv: { input: null, output: null, loss: null, pct: null, status: 'pending', flags: ['incomplete_boundary', 'unknown_side', 'needs_review'], preliminary: true },
      lv: { input: null, output: null, loss: null, pct: null, status: 'pending', flags: [], preliminary: true, preliminaryCheck: null, preliminaryBilled: null, preliminaryDiff: null, preliminaryPct: null, totalBilled: null },
      levels: { mv: { rows: [], filteredRows: [] }, lv: { rows: [], filteredRows: [] } },
      history: [], meterChanges: [], issues: [],
    });
    if (!billing || typeof billing.hasData !== 'function' || !billing.hasData()) {
      return empty(month || '');
    }
    const lossMonth = typeof billing.lossMonth === 'function' ? billing.lossMonth() : '';
    const latestMonth = typeof billing.latestMonth === 'function' ? billing.latestMonth() : lossMonth;
    const targetMonth = month || lossMonth || latestMonth;
    const snap = typeof billing.getSnapshot === 'function' ? billing.getSnapshot() : null;
    const data = (snap && snap.data) || {};
    const branches = data.branches || [];
    const allCabins = data.cabins || [];
    const branchId = opts && opts.branch ? String(opts.branch) : '';
    const cabinId = opts && opts.cabin ? String(opts.cabin) : '';
    const statusFilter = opts && opts.status ? String(opts.status) : '';

    const uniqList = xs => [...new Set(xs)];
    const scopeRows = list => list.filter(r =>
      (!branchId || r.cabin.branchId === branchId) &&
      (!cabinId || r.cabin.id === cabinId)
    );
    /* A cabin whose billing is incomplete is not compared: CHECK − Billing would show missing invoices as loss. */
    const INCOMPLETE = ['partial_billing', 'no_meter', 'ambiguous_placement', 'no_billing', 'period_mismatch'];
    const incomplete = r => (r.flags || []).some(f => INCOMPLETE.includes(f));
    const summarize = list => {
      const matched = list.filter(r => Number.isFinite(r.check) && r.check > 0 && Number.isFinite(r.billed) && !incomplete(r));
      const preliminaryCheck = matched.length ? matched.reduce((s, r) => s + r.check, 0) : null;
      const preliminaryBilled = matched.length ? matched.reduce((s, r) => s + r.billed, 0) : null;
      const preliminaryDiff = matched.length ? preliminaryCheck - preliminaryBilled : null;
      const preliminaryPct = matched.length ? (preliminaryDiff / preliminaryCheck) * 100 : null;
      const billedRows = list.filter(r => Number.isFinite(r.billed));
      const totalBilled = billedRows.length ? billedRows.reduce((s, r) => s + r.billed, 0) : null;
      const checkRows = list.filter(r => Number.isFinite(r.check));
      const totalCheck = checkRows.length ? checkRows.reduce((s, r) => s + r.check, 0) : null;
      const allComparable = list.length > 0 && list.every(r => r.comparable === true);
      const flags = uniqList(list.flatMap(r => r.flags || []));
      return {
        preliminaryCheck, preliminaryBilled, preliminaryDiff, preliminaryPct,
        totalBilled, totalCheck, allComparable, flags,
      };
    };

    /* Each level reads its own slice of Oone Billing:
       MV = customers on MV tariffs (served above the transformer), LV = all other tariffs.
       A cabin's EDC CHECK counts for a level only when its meter side is confirmed for that level,
       or (side unconfirmed) when every billed customer under the cabin is on that level's tariff. */
    const cap = L => L === 'mv' ? 'Mv' : 'Lv';
    const levelRow = (r, L) => {
      const billedL = r['billed' + cap(L)];
      const confirmed = r.side === 'mv' || r.side === 'lv';
      const basis = confirmed ? (r.side === L ? 'confirmed' : 'other') : r.tariffSide === L ? 'tariff' : r.tariffSide === 'mixed' ? 'mixed' : 'none';
      const checkL = (basis === 'confirmed' || basis === 'tariff') && Number.isFinite(r.check) ? r.check : null;
      const diff = checkL > 0 && Number.isFinite(billedL) ? checkL - billedL : null;
      return { ...r, excluded: diff !== null && incomplete(r), levelCheck: checkL, levelBilled: Number.isFinite(billedL) ? billedL : null,
        levelInvoices: r['invoices' + cap(L)] || 0, levelBasis: basis,
        levelDiff: diff, levelDiffPct: diff === null ? null : diff / checkL * 100 };
    };
    const inLevel = (r, L) => r.side === L || ((r.side !== 'mv' && r.side !== 'lv') && (r['invoices' + cap(L)] || 0) > 0);
    const levelRows = (list, L) => list.filter(r => inLevel(r, L)).map(r => levelRow(r, L));
    const summarizeLevel = list => {
      const matched = list.filter(r => Number.isFinite(r.levelDiff) && !r.excluded);
      const total = (xs, k) => xs.length ? xs.reduce((a, r) => a + r[k], 0) : null;
      const preliminaryCheck = total(matched, 'levelCheck');
      const preliminaryBilled = total(matched, 'levelBilled');
      const preliminaryDiff = matched.length ? preliminaryCheck - preliminaryBilled : null;
      return {
        preliminaryCheck, preliminaryBilled, preliminaryDiff,
        preliminaryPct: matched.length && preliminaryCheck > 0 ? preliminaryDiff / preliminaryCheck * 100 : null,
        totalBilled: total(list.filter(r => Number.isFinite(r.levelBilled)), 'levelBilled'),
        totalCheck: total(list.filter(r => Number.isFinite(r.levelCheck)), 'levelCheck'),
        matched: matched.length, cabins: list.length,
        flags: uniqList(list.flatMap(r => r.flags || [])),
      };
    };

    const rawRows = typeof billing.compareLoss === 'function' ? billing.compareLoss({ month: targetMonth }) : [];
    const rows = scopeRows(rawRows).map(r => ({ ...r,
      excluded: Number.isFinite(r.check) && r.check > 0 && Number.isFinite(r.billed) && incomplete(r) }));
    const filteredRows = statusFilter === 'verified'
      ? rows.filter(r => r.comparable === true)
      : statusFilter === 'pending'
        ? rows.filter(r => r.comparable !== true)
        : rows.slice();

    const s = summarize(rows);
    const overview = s.allComparable && Number.isFinite(s.preliminaryCheck) && Number.isFinite(s.totalBilled)
      ? {
          input: s.preliminaryCheck, output: s.totalBilled,
          loss: s.preliminaryCheck - s.totalBilled,
          pct: s.preliminaryCheck > 0 ? ((s.preliminaryCheck - s.totalBilled) / s.preliminaryCheck) * 100 : null,
          status: 'verified', flags: [], preliminary: false,
          preliminaryCheck: null, preliminaryBilled: null, preliminaryDiff: null, preliminaryPct: null,
          totalBilled: s.totalBilled,
        }
      : {
          input: s.totalCheck, output: s.totalBilled,
          loss: null, pct: null, status: 'pending', flags: s.flags, preliminary: true,
          preliminaryCheck: s.preliminaryCheck, preliminaryBilled: s.preliminaryBilled,
          preliminaryDiff: s.preliminaryDiff, preliminaryPct: s.preliminaryPct,
          totalBilled: s.totalBilled,
        };

    const statusOf = list => statusFilter === 'verified' ? list.filter(r => r.comparable === true)
      : statusFilter === 'pending' ? list.filter(r => r.comparable !== true) : list.slice();
    const mvRows = levelRows(rows, 'mv');
    const lvRows = levelRows(rows, 'lv');
    const levels = {
      mv: { rows: mvRows, filteredRows: statusOf(mvRows) },
      lv: { rows: lvRows, filteredRows: statusOf(lvRows) },
    };

    // Verified MV network loss also needs the GS feeder input, which Oone Billing does not hold.
    const mvReady = mvRows.length > 0 && mvRows.every(r =>
      r.comparable === true && r.side === 'mv' &&
      r.mapping && r.mapping.status === 'verified' && r.mapping.elmsFeeder &&
      Number.isFinite(r.feederInput)
    );
    const ms = summarizeLevel(mvRows);
    const mv = mvReady
      ? (() => {
          const input = mvRows.reduce((acc, r) => acc + r.feederInput, 0);
          const output = mvRows.reduce((acc, r) => acc + r.check, 0);
          const loss = input - output;
          return { input, output, loss, pct: input > 0 ? (loss / input) * 100 : null, status: 'verified', flags: [], preliminary: false,
            ...ms, preliminaryCheck: null, preliminaryBilled: null, preliminaryDiff: null, preliminaryPct: null };
        })()
      : { input: ms.totalCheck, output: ms.totalBilled, loss: null, pct: null, status: 'pending', preliminary: true, ...ms,
          flags: uniqList([
            'incomplete_boundary',
            ...(mvRows.some(r => r.side !== 'mv') || !mvRows.length ? ['unknown_side'] : []),
            ...(mvRows.some(r => !r.mapping || r.mapping.status !== 'verified' || !r.mapping.elmsFeeder) || !mvRows.length ? ['needs_review'] : []),
          ]) };

    const ls = summarizeLevel(lvRows);
    const lvReady = lvRows.length > 0 && lvRows.every(r =>
      r.comparable === true && r.side === 'lv' &&
      r.mapping && r.mapping.status === 'verified' && r.mapping.elmsTransformerCode
    );
    const lv = lvReady
      ? {
          input: ls.preliminaryCheck, output: ls.totalBilled,
          loss: ls.preliminaryDiff,
          pct: ls.preliminaryPct,
          status: 'verified', flags: [], preliminary: false,
          ...ls, preliminaryCheck: null, preliminaryBilled: null, preliminaryDiff: null, preliminaryPct: null,
        }
      : {
          input: ls.totalCheck, output: ls.totalBilled,
          loss: null, pct: null, status: 'pending', preliminary: true, ...ls,
          flags: uniqList([
            ...(lvRows.some(r => r.side !== 'lv') ? ['unknown_side'] : []),
            ...(lvRows.some(r => !r.mapping || !r.mapping.elmsTransformerCode) ? ['no_transformer'] : []),
            ...(lvRows.some(r => !r.mapping || r.mapping.status !== 'verified') ? ['needs_review'] : []),
            ...ls.flags,
          ]),
        };

    const [endYear, endMo] = String(targetMonth).split('-').map(Number);
    const hasRawData = Boolean(snap && snap.data);
    const activeMonths = new Set([
      ...(data.demoCheckReadings || []).map(x => x.month),
      ...(data.invoices || []).map(x => x.month),
    ]);
    const history = Number.isFinite(endYear) && Number.isFinite(endMo)
      ? Array.from({ length: 12 }, (_, i) => {
          const hm = new Date(Date.UTC(endYear, endMo - 12 + i, 1)).toISOString().slice(0, 7);
          if (hasRawData && !activeMonths.has(hm)) {
            return {
              month: hm, loss: null, preliminaryDiff: null, preliminaryPct: null,
              preliminaryCheck: null, preliminaryBilled: null, check: null, billed: null,
              mvLoss: null, mvPreliminaryDiff: null, mvPreliminaryPct: null, mvCheck: null, mvBilled: null,
              lvLoss: null, lvPreliminaryDiff: null, lvPreliminaryPct: null, lvCheck: null, lvBilled: null, comparable: false,
            };
          }
          const mRows = hm === targetMonth ? rows : scopeRows(billing.compareLoss({ month: hm }));
          const ms = summarize(mRows);
          const mvSummary = summarizeLevel(levelRows(mRows, 'mv'));
          const lvLevel = levelRows(mRows, 'lv');
          const lvSummary = summarizeLevel(lvLevel);
          const lvLoss = lvLevel.length && lvLevel.every(r => r.side === 'lv' && r.comparable === true)
            ? lvSummary.preliminaryDiff
            : null;
          const loss = ms.allComparable ? ms.preliminaryDiff : null;
          return {
            month: hm,
            loss,
            preliminaryDiff: ms.preliminaryDiff,
            preliminaryPct: ms.preliminaryPct,
            preliminaryCheck: ms.preliminaryCheck,
            preliminaryBilled: ms.preliminaryBilled,
            mvLoss: null,
            mvPreliminaryDiff: mvSummary.preliminaryDiff,
            mvPreliminaryPct: mvSummary.preliminaryPct,
            mvCheck: mvSummary.preliminaryCheck,
            mvBilled: mvSummary.totalBilled,
            lvLoss,
            lvPreliminaryDiff: lvSummary.preliminaryDiff,
            lvPreliminaryPct: lvSummary.preliminaryPct,
            lvCheck: lvSummary.preliminaryCheck,
            lvBilled: lvSummary.totalBilled,
            check: ms.totalCheck,
            billed: ms.totalBilled,
            comparable: ms.allComparable,
          };
        })
      : [];

    const asg = data.meterAssignments || [];
    const firstAsg = new Map();
    asg.forEach(a => {
      if (a.start && (!firstAsg.has(a.installationId) || a.start < firstAsg.get(a.installationId))) {
        firstAsg.set(a.installationId, a.start);
      }
    });
    const validInvFn = typeof billing.validInv === 'function' ? billing.validInv : () => true;
    const monthInv = (data.invoices || []).filter(x => x.month === targetMonth && validInvFn(x));
    const instById = new Map((data.installations || []).map(x => [x.id, x]));
    const cabById = new Map(allCabins.map(x => [x.id, x]));
    const scopedCabIds = new Set(rows.map(r => r.cabin.id));
    const meterChanges = uniqList(
      asg.filter(a => a.start && a.start !== firstAsg.get(a.installationId) &&
        monthInv.some(x => x.installationId === a.installationId && x.from < a.start && a.start <= x.to))
        .map(a => {
          const inst = instById.get(a.installationId);
          return inst && scopedCabIds.has(inst.cabinId) ? cabById.get(inst.cabinId) : null;
        })
        .filter(Boolean)
        .map(c => c.demoCode || c.code)
    );

    const cabLabel = r => r.cabin.demoCode || r.cabin.code;
    const issues = [
      { key: 'period_mismatch', cabins: uniqList(rows.filter(r => r.flags.includes('period_mismatch')).map(cabLabel)) },
      { key: 'non_smart_meter', cabins: null },
      { key: 'load_transfer', cabins: null },
      { key: 'meter_change', cabins: meterChanges },
      { key: 'zero_billing', cabins: uniqList(rows.filter(r => r.flags.includes('zero_billing')).map(cabLabel)) },
      { key: 'unconfirmed_mapping', cabins: uniqList(rows.filter(r => r.flags.includes('needs_review') || r.flags.includes('unknown_side')).map(cabLabel)) },
    ];

    const cabins = branchId ? allCabins.filter(c => c.branchId === branchId) : allCabins.slice();
    return {
      hasData: true,
      month: targetMonth,
      lossMonth,
      latestMonth,
      branches,
      cabins,
      rows,
      filteredRows,
      overview,
      mv,
      lv,
      levels,
      history,
      meterChanges,
      issues,
    };
  }

  return { demo, fromBilling, validatePeriod, validateMapping, calculateMVLoss, calculateTransformerLoss,
    calculateLVLoss, calculateCabinLoss, calculateTotalLoss, estimateTransformerLoss };
})();
