'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const service = require.resolve('../js/services/dst-loss.js');
const D = vm.runInNewContext(fs.readFileSync(service, 'utf8') + '\nDstLoss');
const cases = D.demo();
const [main, primary, secondary, shared, gap, unknown] = cases;
assert.equal(cases.filter(x => x.feeder === 'DEMO-F01').length, 12);
for (const row of cases.filter(x => x.feeder === 'DEMO-F01')) {
  const total = D.calculateTotalLoss(row);
  const mv = D.calculateMVLoss(row);
  const downstream = row.transformers.reduce((s, t) =>
    s + D.calculateTransformerLoss(t).loss + D.calculateLVLoss(t).loss, 0);
  assert.equal(total.status, 'verified');
  assert.equal(mv.loss + downstream, total.loss);
}
assert.equal(D.calculateMVLoss(main).loss, 3000);
assert.equal(D.calculateTotalLoss(main).loss, 9000);
assert.equal(D.calculateTotalLoss(main).pct, 9);
const [t] = main.transformers;
assert.equal(D.calculateTransformerLoss(t).loss, 600);
assert.equal(D.calculateLVLoss(t).loss, 2000);
assert.equal(D.calculateCabinLoss([t]).loss, 2600);
assert.equal(D.calculateCabinLoss(primary.transformers).loss, 6000);
assert.equal(D.calculateCabinLoss(secondary.transformers).loss, 4500);
assert.equal(D.calculateCabinLoss(shared.transformers).loss, 4500);
assert.equal(D.calculateCabinLoss(shared.transformers).input, 95500);
function pending(r, reason) {
  assert.equal(r.status, 'pending');
  assert.equal(r.loss, null);
  assert.equal(r.pct, null);
  assert(r.flags.includes(reason), JSON.stringify(r));
}
pending(D.calculateLVLoss(primary.transformers[0]), 'missing_secondary');
pending(D.calculateMVLoss(secondary), 'missing_primary');
pending(D.calculateCabinLoss([shared.transformers[0]]), 'incomplete_boundary');
pending(D.calculateLVLoss(shared.transformers[0]), 'shared_meter');
pending(D.calculateTotalLoss(gap), 'period_mismatch');
pending(D.calculateCabinLoss(unknown.transformers), 'unknown_side');
pending(D.calculateTotalLoss(unknown), 'needs_review');
pending(D.calculateTotalLoss({ ...main, input: 0 }), 'zero_input');
// Finding 7: calculateMVLoss also flags zero_input
pending(D.calculateMVLoss({ ...main, input: 0 }), 'zero_input');
// Finding 3: direct-MV float tolerance accepts 0.1 + 0.2 === 0.3 and rejects null totals
const decDirect = { ...main, directMV: 0.3, directCustomers: [
  { ...t.customers[0], id: 'DMV-1', kwh: 0.1 },
  { ...t.customers[0], id: 'DMV-2', kwh: 0.2 },
]};
assert.equal(D.calculateTotalLoss(decDirect).status, 'verified');
assert.equal(D.calculateMVLoss(decDirect).status, 'verified');
pending(D.calculateTotalLoss({ ...decDirect, directCustomers: [{ ...t.customers[0], id: 'DMV-NULL', kwh: null }] }), 'incomplete_boundary');
pending(D.calculateMVLoss({ ...decDirect, directMV: null }), 'incomplete_boundary');
pending(D.calculateMVLoss({ ...main, transformers: [t] }), 'incomplete_boundary');
pending(D.calculateTotalLoss({ ...main, transformers: [t, t] }), 'duplicate');
pending(D.calculateLVLoss({ ...t, customers: [] }), 'missing_billing');
pending(D.calculateLVLoss({ ...t, customers: t.customers.slice(1) }), 'incomplete_billing');
pending(D.calculateLVLoss({ ...t, until: t.from }), 'needs_review');
pending(D.calculateTransformerLoss({ ...t, lvPeriod: { from: t.from, to: '2026-12-29' } }), 'period_mismatch');
const zero = D.calculateLVLoss({ ...t, sales: 0, customers: t.customers.map(x => ({ ...x, kwh: 0 })) });
assert.equal(zero.pct, 100);
assert(zero.flags.includes('zero_sales'));
const negative = D.calculateLVLoss({ ...t, lv: t.sales - 12 });
assert.equal(negative.loss, -12);
assert(negative.flags.includes('negative_loss'));
const transfer = { ...main, transferIn: 500, transferOut: 200, directMV: 100,
  directCustomers: [{...t.customers[0], id:'DIRECT-MV-1', kwh:100}] };
pending(D.calculateTotalLoss({...transfer,directCustomers:[]}), 'incomplete_boundary');
pending(D.calculateTotalLoss({...transfer,directCustomers:[{...t.customers[0],kwh:100}]}), 'duplicate');
pending(D.calculateCabinLoss([t,{...main.transformers[1],cabin:t.cabin,inputPoint:'secondary'}]), 'mixed_boundary');
pending(D.calculateTransformerLoss({...t,lvMeterId:null}), 'needs_review');
assert.equal(D.validateMapping({mappingVerified:true}),false);
assert.equal(D.calculateMVLoss(transfer).loss, 3200);
assert.equal(D.calculateTotalLoss(transfer).loss, 9200);
pending(D.calculateMVLoss({ ...transfer, transferInPeriod: { from: '2026-12-02', to: main.to } }), 'period_mismatch');
pending(D.calculateTransformerLoss({ ...t, lvMeterId: t.mvMeterId }), 'duplicate');
const estimate = { noLoadW: 400, ratedLoadW: 2000, ratedKva: 500, hours: 10,
  intervals: [{ kva: 250, hours: 6 }, { kva: 500, hours: 4 }] };
assert.equal(D.estimateTransformerLoss(estimate).noLoad, 4);
assert.equal(D.estimateTransformerLoss(estimate).load, 11);
assert.equal(D.estimateTransformerLoss(estimate).total, 15);
assert.equal(D.estimateTransformerLoss({ ...estimate, hours: 12 }).total, null);
assert.equal(D.estimateTransformerLoss({ ...estimate, ratedKva: 0 }).total, null);
assert(!D.validatePeriod({ from: '2026-02-30', to: '2026-03-01' }));

// Finding 5: chart renders 12 consecutive calendar-month slots ending selected month, preserving gaps as "—"
const screenSrc = fs.readFileSync(require.resolve('../js/screens/dst-loss.js'), 'utf8');
const gapped = cases.filter(x => !(x.feeder === 'DEMO-F01' && x.month === '2026-06'));
const body = { innerHTML: '', querySelectorAll: () => [] };
const form = { innerHTML: '', onchange: null };
const root = { innerHTML: '', querySelector: sel => sel === '.dlv-filters' ? form : body };
const screenCtx = {
  document: { getElementById: () => root },
  DstLoss: { ...D, demo: () => gapped },
  i18n: { L: (k, e) => e, t: k => k },
  UI: { num: v => String(v), esc: s => String(s), pageHeader: () => '', table: () => '', detailModal: () => {} },
  Sidebar: { findItem: () => ({ label: 'Overview' }) },
};
const Screen = vm.runInNewContext(screenSrc + '\nDstLossScreen', screenCtx);
Screen.mount({}, '/dst/loss/overview');
const cols = [...body.innerHTML.matchAll(/<div class="dlv-col" title="(\d{4}-\d{2}) · ([^"]+) kWh">/g)];
assert.equal(cols.length, 12, 'chart must always show 12 consecutive month slots');
assert.equal(cols[0][1], '2026-01');
assert.equal(cols[11][1], '2026-12');
const jun = cols.find(m => m[1] === '2026-06');
assert(jun && jun[2] === '—', 'missing month 2026-06 must render as — gap');
console.log('PASS: synthetic distribution balances, 12 months, 6 feeder scenarios, controls and estimates');
