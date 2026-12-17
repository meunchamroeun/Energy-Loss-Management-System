// Run with node tools/test-dst-master.cjs. No network or shared storage.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const db = {};
const planCalls = [];
let role = 'role_dst';

const ctx = {
  i18n: { L: (_, en) => en, t: k => k },
  Access: { isAdmin: () => false, role: () => ({ role }), me: () => ({ name: 'Tester' }), province: () => '' },
  DataService: { logAudit() {} },
  Storage: {
    get: key => structuredClone(db[key]),
    set(key, value) { db[key] = structuredClone(value); return true; },
    remove(key) { delete db[key]; },
    batch(fn) { return fn(); },
  },
  SetupData: {
    plans: () => ({ edc: 5.60, pp: 5.58, provinces: [{ ab: 'KC', plan: 5.65 }, { ab: 'SR', plan: 5.70 }] }),
    setPlan(...args) { planCalls.push(args); },
    units: () => [{ ab: 'PP', km: 'ភ្នំពេញ', en: 'Phnom Penh' }],
  },
  DstLbp: {
    UNITS: [
      { id: 'edc', km: 'EDC', en: 'EDC', parent: '', ab: 'EDC' },
      { id: 'p15', km: '15P', en: '15P', parent: '', ab: '15P' },
      { id: 'pp', km: 'ក្រុងភ្នំពេញ', en: 'Phnom Penh', parent: '', ab: 'PP' },
      { id: 'kc', km: 'កំពង់ចាម', en: 'Kampong Cham', parent: '', ab: 'KC' },
      { id: 'tbk', km: 'ត្បូងឃ្មុំ', en: 'Tbong Khmum', parent: '', ab: 'TBK' },
      { id: 'tbk_hq', km: 'ត្បូងឃ្មុំ (HQ)', en: 'Tbong Khmum (HQ)', parent: 'tbk', ab: '' },
    ],
    year: (id, y) => (id === 'pp' && y === '2026' ? { bd: 16578328135, bs: 15653257425 } : null),
  },
  DstGridDoc: {
    gs: [['GS01'], ['GS08']],
    fd: [['F1', '300A', 0], ['F1', '300A', 0], ['F2', '0A', 1]],
    cab: [['S155', 0, 0, 0], ['P110', 0, 0, 0], ['P548', 0, 0, 1]],
  },
  DstDpText: { items: [['S155', 'cab', 0, 0, 0, 0, 'Schneider']] },
  TrnGridDoc: { NODES: [['GS1', '', 'GS01'], ['GS8', '', 'GS08']] },
  DstData: {
    LETTER_1442: [
      { no: 1, cabin: 'S155', pct: 0.30, kwh: 1830, grp: 'r_up' },
      { no: 2, cabin: 'P110', pct: 1.20, kwh: 500, grp: 'r_up' },
      { no: 6, cabin: 'PS08‑1 PS08', pct: null, kwh: null, use: 28648, note: 'no check', grp: 'r_use' },
    ],
    CABIN_HIST: { P548: [], K022: [] },
  },
};

const M = vm.runInNewContext(
  fs.readFileSync(require.resolve('../js/services/data-dst-master.js'), 'utf8') + '\nDstMaster',
  ctx
);

// 1. Only 5 document-backed kinds exist (pair, xfer, transformer, meter removed)
assert.deepEqual([...M.KINDS], ['unit', 'feeder', 'cabin', 'plan', 'insp']);
assert.ok(M.save('transformer', { code: 'TR1' }).errors.length > 0);
assert.ok(M.save('pair', { code: 'P1' }).errors.length > 0);

// 2. Units seeded from DstLbp.UNITS (including branches, excluding edc/p15)
const units = M.list('unit');
assert.equal(units.length, 4);
const branch = units.find(u => u.code === 'TBK-HQ');
assert.equal(branch.type, 'branch');
assert.equal(branch.parent, 'TBK');
assert.ok(M.save('unit', { code: 'KC-B1', km: 'សាខា', type: 'branch', parent: '' }).errors.length > 0);
assert.equal(M.save('unit', { code: 'KC-B1', km: 'សាខា', type: 'branch', parent: 'KC' }).errors.length, 0);

// 3. Cabins: Letter 1442 PS08-1 PS08 not split; S155 & P110 exist in BOTH KC and PP; P548 keeps GS08 + Bill vs EDC Check; K022 has empty unit
const cabins = M.list('cabin');
assert.ok(cabins.some(c => c.code === 'PS08‑1 PS08' && c.unit === 'KC'));
assert.ok(cabins.some(c => c.code === 'S155' && c.unit === 'KC'));
assert.ok(cabins.some(c => c.code === 'S155' && c.unit === 'PP' && c.note.includes('Schneider')));
assert.ok(cabins.some(c => c.code === 'P110' && c.unit === 'KC'));
assert.ok(cabins.some(c => c.code === 'P110' && c.unit === 'PP'));
const p548 = cabins.find(c => c.code === 'P548');
assert.ok(p548.note.includes('GS08') && p548.note.includes('Bill vs EDC Check'));
const k022 = cabins.find(c => c.code === 'K022');
assert.equal(k022.unit, '');
// Duplicate cabin in same unit rejected; same code in different unit allowed
assert.ok(M.save('cabin', { code: 'S155', unit: 'KC', note: 'dup' }).errors.length > 0);
assert.equal(M.save('cabin', { code: 'S155', unit: 'TBK', note: 'ok' }).errors.length, 0);

// 4. Plans: PP is seeded with LBP budget and syncs on edit
const plans = M.plans();
const ppPlan = plans.find(p => p.unit === 'PP');
assert.ok(ppPlan);
assert.equal(ppPlan.pct, 5.58);
assert.equal(ppPlan.budget, '16578328135');
assert.equal(M.save('plan', { year: '2026', unit: 'PP', sales: '15653257425', budget: '16578328135', pct: '5.50', reason: 'test' }, ppPlan.id).errors.length, 0);
assert.equal(planCalls.length, 1);
assert.equal(planCalls[0][1], 'PP');

// 5. Inspections: L1442-6 kwh is '' (not customer consumption 28648)
const insp6 = M.list('insp').find(x => x.id === 'L1442-6');
assert.equal(insp6.kwh, '');
assert.ok(insp6.detail.includes('28648'));

console.log('Distribution master document-backed validation passed');
