'use strict';
// Run with node tools/test-dst-billing.cjs. Uses no network or persistent storage.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = fs.readFileSync(require.resolve('../js/services/data-dst-billing.js'), 'utf8');
const original = require('../assets/demo/oone-billing.json');
const month = '2026-12';

function service(data, allowed = true, initialSnapshot = null) {
  const store = new Map();
  if (initialSnapshot !== null) store.set('dst_billing_demo_snapshot_v1', JSON.stringify(initialSnapshot));
  const localStorage = {
    getItem: key => store.get(key), setItem: (key, val) => store.set(key, val), removeItem: key => store.delete(key)
  };
  const ctx = { window: { localStorage }, Access: { canSyncDstBilling: () => allowed },
    setTimeout: cb => cb(), fetch: async () => ({ ok: true, json: async () => data }) };
  return vm.runInNewContext(src + '\nDstBilling', ctx);
}

async function main() {
  // 0. Anonymization, strict 100%-real Oone Billing numeric IDs, real names & kVar checks (v10)
  assert.equal(original.meta.version, 10);
  assert.equal(original.customers.length, 500, 'v10 must contain exactly 500 customers');
  const seenCustIds = new Set();
  const FORBIDDEN_PII = ['phone', 'email', 'address', 'dob', 'spouse', 'nationalId', 'attachments'];
  const CHECK_CABINS = new Set([
    'PP-CAK-CAB-068A', 'PP-WP-CAB-621', 'PP-OD-CAB-647',
    'PP-OBK-CAB-661', 'PP-OBK-CAB-642', 'PP-WP-CAB-003A',
  ]);
  const VERIFIED_NAMES = {
    '1572': 'CENTRAL COMMITTEE CABINET',
    '219306': 'DELANO DEVELOPMENT CO,LTD',
    '231997': 'KNITTING FACTORY',
    '234294': 'MONDIAL RESTAURANT',
    '231252': 'CONCRETE MIX FACTORY',
    '159412': 'តុង ហួត',
    '143055': 'OUK SOTHAI',
  };
  const assertNoPlaceholder = (val, label) => {
    if (typeof val !== 'string') return;
    assert.equal(/^(C-|CHECK-)/i.test(val.trim()), false, `${label} must not use C-*/CHECK-* placeholder (${val})`);
    assert.equal(/EDC CHECK METERING/i.test(val), false, `${label} must not include EDC CHECK METERING (${val})`);
    assert.equal(/^TEST$/i.test(val.trim()), false, `${label} must not use TEST placeholder (${val})`);
  };
  for (const c of original.customers) {
    assert.equal(c.src, 'oone_demo_anonymized', `customer ${c.id} must be real Oone Billing data, not ${c.src}`);
    assert.match(c.id, /^\d+$/, `customer ${c.id} must have a numeric Oone id`);
    assert.equal(seenCustIds.has(c.id), false, `duplicate customer id ${c.id}`);
    seenCustIds.add(c.id);
    assert.ok(typeof c.nameKm === 'string' && c.nameKm.trim().length > 0, `customer ${c.id} must have non-empty real nameKm`);
    assertNoPlaceholder(c.id, `customer ${c.id}.id`);
    assertNoPlaceholder(c.nameKm, `customer ${c.id}.nameKm`);
    assertNoPlaceholder(c.nameEn, `customer ${c.id}.nameEn`);
    for (const pii of FORBIDDEN_PII) {
      assert.equal(c[pii] ?? null, null, `PII field ${pii} must be absent/null on ${c.id}`);
    }
  }
  for (const [id, expectedName] of Object.entries(VERIFIED_NAMES)) {
    const c = original.customers.find(x => x.id === id);
    assert.ok(c, `verified customer ${id} must exist`);
    assert.equal(c.nameKm, expectedName, `verified customer ${id} nameKm must match ${expectedName}`);
    assert.equal(c.nameEn, expectedName, `verified customer ${id} nameEn must match ${expectedName}`);
  }
  const MONTHS_11 = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
  for (const id of Object.keys(VERIFIED_NAMES)) {
    const invMonths = original.invoices.filter(x => x.customerId === id).map(x => x.month).sort();
    const consMonths = original.consumption.filter(x => x.customerId === id).map(x => x.month).sort();
    if (id === '143055') {
      assert.equal(invMonths.length, 0);
      assert.equal(consMonths.length, 0);
    } else {
      assert.deepEqual(invMonths, MONTHS_11, `verified customer ${id} must retain full 11-month invoices`);
      assert.deepEqual(consMonths, MONTHS_11, `verified customer ${id} must retain full 11-month consumption`);
    }
  }
  for (const i of original.installations) {
    assert.equal(i.src, 'oone_demo_anonymized', `installation ${i.id} must be real Oone Billing data`);
    assert.match(i.id, /^\d+$/, `installation ${i.id} must have a numeric Oone id`);
    assertNoPlaceholder(i.id, `installation ${i.id}.id`);
    if (CHECK_CABINS.has(i.cabinId)) {
      assert.ok(i.customerId in VERIFIED_NAMES, `6 EDC CHECK cabins must stay isolated to the 7 verified customers (found ${i.customerId} on ${i.cabinId})`);
    }
  }
  for (const a of original.accounts) {
    assert.equal(a.src, 'oone_demo_anonymized', `account ${a.id} must be real Oone Billing data`);
    assert.match(a.id, /^\d+$/, `account ${a.id} must have a numeric Oone id`);
    assertNoPlaceholder(a.id, `account ${a.id}.id`);
  }
  for (const coll of ['meters', 'meterAssignments', 'readings', 'consumption']) {
    for (const row of original[coll]) {
      assert.equal(row.src, 'oone_demo_anonymized', `${coll} ${row.id} must have src oone_demo_anonymized`);
      assertNoPlaceholder(row.id, `${coll} ${row.id}.id`);
    }
  }
  for (const inv of original.invoices) {
    assert.equal(inv.src, 'oone_demo_anonymized', `invoice ${inv.id} must have src oone_demo_anonymized`);
    assertNoPlaceholder(inv.id, `invoice ${inv.id}.id`);
    assert.equal(inv.invoiceTotal ?? null, null, `invoiceTotal must be absent/null on ${inv.id}`);
    assert.equal(inv.amountDue ?? null, null, `amountDue must be absent/null on ${inv.id}`);
    assert.equal(inv.currency ?? null, null, `currency must be absent/null on ${inv.id}`);
    assert.ok(inv.kvar === null || Number.isFinite(inv.kvar), `kvar must be finite number or null on ${inv.id}`);
  }
  const mappingMeterIds = new Set();
  const mappingMetersByCabin = new Map();
  for (const mp of original.networkMappings) {
    assert.equal(mp.src, 'oone_demo_anonymized', `networkMapping ${mp.id} must have src oone_demo_anonymized, not ${mp.src}`);
    assert.ok(Array.isArray(mp.customerInstallationIds) && mp.customerInstallationIds.length > 0, `networkMapping ${mp.id} must have customerInstallationIds`);
    for (const inId of mp.customerInstallationIds) {
      assert.match(String(inId), /^\d+$/, `networkMapping ${mp.id} customerInstallationId ${inId} must be numeric`);
    }
    assert.match(String(mp.checkInstallationId), /^\d+$/, `networkMapping ${mp.id} checkInstallationId ${mp.checkInstallationId} must be numeric`);
    assert.ok(Array.isArray(mp.checkMeters) && mp.checkMeters.length > 0, `networkMapping ${mp.id} must have checkMeters`);
    const cabSet = mappingMetersByCabin.get(mp.cabinId) || new Set();
    for (const cm of mp.checkMeters) {
      assert.equal(String(cm.id).startsWith('CHECK-'), false, `networkMapping ${mp.id} checkMeter ${cm.id} must not use CHECK-* placeholder`);
      mappingMeterIds.add(cm.id);
      cabSet.add(cm.id);
    }
    mappingMetersByCabin.set(mp.cabinId, cabSet);
  }
  const readingMeterIds = new Set();
  const readingMetersByCabin = new Map();
  for (const chk of original.demoCheckReadings) {
    assert.equal(chk.src, 'oone_demo_anonymized', `demoCheckReading ${chk.id} must have src oone_demo_anonymized, not ${chk.src}`);
    const cabSet = readingMetersByCabin.get(chk.cabinId) || new Set();
    for (const reg of chk.registers || []) {
      assert.equal(String(reg.meterId).startsWith('CHECK-'), false, `demoCheckReading ${chk.id} register ${reg.meterId} must not use CHECK-* placeholder`);
      readingMeterIds.add(reg.meterId);
      cabSet.add(reg.meterId);
    }
    readingMetersByCabin.set(chk.cabinId, cabSet);
  }
  assert.deepEqual([...mappingMeterIds].sort(), [...readingMeterIds].sort(), 'networkMappings checkMeters and demoCheckReadings registers must match 1:1');
  for (const [cabinId, mIds] of mappingMetersByCabin) {
    assert.deepEqual([...mIds].sort(), [...(readingMetersByCabin.get(cabinId) || [])].sort(), `checkMeters and register meterIds must match 1:1 for ${cabinId}`);
  }
  for (const cabinId of readingMetersByCabin.keys()) {
    assert.ok(mappingMetersByCabin.has(cabinId), `demoCheckReadings cabin ${cabinId} must have a networkMapping`);
  }

  // 1. Baseline sync & v10 data checks
  const d = structuredClone(original);
  const b = service(d);
  assert.equal(b.MONTHS.length, 12);
  assert.equal(b.MONTHS[0], '2026-01');
  assert.equal(b.MONTHS[11], '2026-12');
  assert.equal((await service(d, false).sync()).ok, false);
  assert.equal((await b.sync()).ok, true);
  assert.deepEqual({ ...b.counts() }, {
    customers: 500, mapped: 500, cabins: 55, gates: 115,
    meters: 48, readings: 437, consumption: 383, invoices: 383
  });
  assert.ok(JSON.stringify(b.getSnapshot()).length < 5 * 1024 * 1024, 'snapshot must stay under 5 MB');
  const resync = await b.sync();
  assert.equal(resync.entry.added, 0);
  assert.equal(resync.entry.updated, 0);

  const mappingIssues = b.getMappingIssues();
  assert.ok(mappingIssues.length > 0, 'expected mapping issues on unverified Oone snapshot');
  for (const m of b.MONTHS) {
    for (const iss of b.getMappingIssues(m)) {
      assert.notEqual(iss.src, 'synthetic_demo', `getMappingIssues(${m}) must not emit synthetic_demo src (${iss.status}:${iss.id})`);
      assert.notEqual(iss.src, 'elms_demo', `getMappingIssues(${m}) must not emit elms_demo src (${iss.status}:${iss.id})`);
    }
  }

  // compareLoss() on v10 lossMonth ('2026-11') & 6 EDC CHECK cabin totals
  const cmp = b.compareLoss();
  const checkRows = cmp.filter(r => CHECK_CABINS.has(r.cabin.id));
  assert.equal(checkRows.length, 6);
  const prelimCheck = checkRows.reduce((s, r) => s + (r.check || 0), 0);
  const prelimBilled = checkRows.reduce((s, r) => s + (r.billed || 0), 0);
  assert.equal(prelimCheck, 375575);
  assert.equal(prelimBilled, 224768);
  assert.equal(prelimCheck - prelimBilled, 150807);
  const cab001 = cmp.find(r => r.cabin.id === 'PP-WP-CAB-001');
  const cab068A = cmp.find(r => r.cabin.id === 'PP-CAK-CAB-068A');
  const cab003A = cmp.find(r => r.cabin.id === 'PP-WP-CAB-003A');
  assert.equal(cab001.difference, null);
  assert.equal(cab001.comparable, false);
  assert.equal(cab001.pct, null);
  assert.equal(cab068A.difference, -1442);
  assert.equal(cab068A.gapDays, 0);
  assert.equal(cab068A.comparable, false);
  assert.equal(cab068A.loss, null);
  assert(cab068A.flags.includes('negative_loss'));
  assert.equal(cab003A.difference, 154842);
  assert.equal(cab003A.comparable, false);
  assert(cab003A.flags.includes('partial_billing'));

  // getCustomerDetail & getCustomers real kWh + kVar checks
  const cust1572 = b.getCustomerDetail('1572', '10570', '2026-11');
  assert.equal(cust1572.month, '2026-11');
  assert.equal(cust1572.kwh, 86880);
  assert.equal(cust1572.kvar, 340);
  const cust231997 = b.getCustomerDetail('231997', '242626', '2026-11');
  assert.equal(cust231997.kwh, 83863);
  assert.equal(cust231997.kvar, 29421);
  const cust234294 = b.getCustomerDetail('234294', '244919', '2026-11');
  assert.equal(cust234294.kwh, 0);
  assert.equal(cust234294.kvar, 0);
  const cust159412 = b.getCustomerDetail('159412', '169647', '2026-11');
  assert.equal(cust159412.kwh, 3592);
  assert.equal(cust159412.kvar, null);
  const cust143055 = b.getCustomerDetail('143055', '153274', '2026-11');
  assert.equal(cust143055.kwh, null);
  assert.equal(cust143055.kvar, null);

  // getCabins() search by placeKm, placeEn, branchId, area
  assert.equal(b.getCabins({ q: 'switch room' }).length, 52);
  assert.equal(b.getCabins({ q: 'ក្នុងបន្ទប់ភ្លើង' }).length, 52);
  assert.equal(b.getCabins({ q: 'PP-TPR' }).length, 24);
  assert.equal(b.getCabins({ q: 'AREA-OD' }).length, 6);

  // Partial dataset pull on empty snapshot
  b.resetDemo();
  await b.sync({ datasets: ['cabins'] });
  assert.equal(b.compareLoss()[0].difference, null);
  assert.equal(b.compareLoss()[0].comparable, false);

  // 2. v1-to-v6 upgrade purge even on partial dataset sync (plus custom-version fixture)
  const staleV1 = {
    version: 1,
    key: 'dst_billing_demo_snapshot_v1',
    meta: { version: 1, months: ['2026-11', '2026-12'], lossMonth: '2026-11' },
    data: {
      customers: [{ id: 'DEMO-C001', nameKm: 'Old', status: 'active', branchId: 'PP-WP' }],
      cabins: [{ id: 'CAB-OLD', code: 'OLD', branchId: 'PP-WP' }],
      invoices: [{ id: 'INV-OLD', customerId: 'DEMO-C001', month: '2026-12', status: 'issued', kwh: 10 }]
    },
    history: []
  };
  const upgraded = service(structuredClone(original), true, staleV1);
  const upRes = await upgraded.sync({ datasets: ['customers'] });
  assert.equal(upRes.ok, true);
  assert.equal(upgraded.getSnapshot().meta.version, 10);
  assert.equal(upgraded.counts().customers, 500);
  assert.equal(upgraded.counts().cabins, 55);
  assert.equal(upgraded.counts().invoices, 383);
  assert.equal(upgraded.getCustomerDetail('DEMO-C001'), null, 'stale v1 customer must be purged');
  assert.equal(upgraded.getSnapshot().data.cabins.some(c => c.id === 'CAB-OLD'), false, 'stale v1 cabin must be purged');
  assert.equal(upgraded.getSnapshot().data.invoices.some(i => i.id === 'INV-OLD'), false, 'stale v1 invoice must be purged');

  // Custom version upgrade fixture (no hardcoded version constant)
  const customV99 = structuredClone(original);
  customV99.meta.version = 99;
  const customV100 = structuredClone(original);
  customV100.meta.version = 100;
  customV100.customers = customV100.customers.filter(c => c.id !== '143055');
  const customSvc = service(customV99);
  assert.equal((await customSvc.sync()).ok, true);
  const customSvc2 = service(customV100, true, customSvc.getSnapshot());
  assert.equal((await customSvc2.sync({ datasets: ['customers'] })).ok, true);
  assert.equal(customSvc2.getSnapshot().meta.version, 100);
  assert.equal(customSvc2.counts().customers, 499);
  assert.equal(customSvc2.counts().invoices, 383);

  // Same-version full-scope sync prunes removed records while preserving added: 0 on identical rows
  const pruneSrc = structuredClone(original);
  const pruneSvc = service(pruneSrc);
  assert.equal((await pruneSvc.sync()).ok, true);
  const prunedInvId = pruneSrc.invoices.pop().id;
  const pruneRes = await pruneSvc.sync();
  assert.equal(pruneRes.ok, true);
  assert.equal(pruneRes.entry.added, 0);
  assert.equal(pruneSvc.counts().invoices, 382);
  assert.equal(pruneSvc.getSnapshot().data.invoices.some(i => i.id === prunedInvId), false);

  // 3. Synthetic loss calculation, period mismatch, void/unbilled installation checks
  const lossFix = structuredClone(original);
  const testMonth = '2026-11';
  const x = lossFix.invoices.find(i => i.month === testMonth && i.installationId === '229890');
  assert.ok(x, 'expected IN 229890 invoice in 2026-11');
  lossFix.meta.lossMonth = testMonth;
  lossFix.invoices = [x];
  lossFix.gates.push({ id: 'PP-WP-CAB-621-G1', cabinId: 'PP-WP-CAB-621', no: '1', src: 'test' });
  lossFix.installations = [{ ...lossFix.installations.find(i => i.id === '229890'), gateId: 'PP-WP-CAB-621-G1', start: '2025-01-01' }];
  lossFix.demoCheckReadings = [{
    id: 'CHK-TEST-621', cabinId: 'PP-WP-CAB-621', demoCode: 'PP-WP / 621', month: testMonth,
    from: x.from, to: x.to, kwh: 10000, side: 'lv', src: 'test'
  }];
  lossFix.networkMappings = [{
    id: 'MAP-TEST-621', cabinId: 'PP-WP-CAB-621', branchId: 'PP-WP', side: 'lv',
    status: 'verified', elmsCabinCode: 'TEST', elmsTransformerCode: 'TR1'
  }];
  async function check() {
    const billing = service(lossFix);
    assert.equal((await billing.sync()).ok, true);
    return billing.compareLoss({ month: testMonth }).find(r => r.cabin.id === 'PP-WP-CAB-621');
  }
  const chk = lossFix.demoCheckReadings[0];
  x.kwh = 9500;
  assert.equal((await check()).pct, 5);
  x.kwh = 0;
  const zeroBilling = await check();
  assert.equal(zeroBilling.comparable, false);
  assert.equal(zeroBilling.pct, null);
  assert.equal(zeroBilling.differencePct, 100);
  assert(zeroBilling.flags.includes('zero_billing'));
  x.kwh = 11000;
  const negativeBilling = await check();
  assert.equal(negativeBilling.comparable, false);
  assert.equal(negativeBilling.pct, null);
  assert.equal(negativeBilling.differencePct, -10);
  assert(negativeBilling.flags.includes('negative_loss'));
  chk.kwh = 0;
  assert.equal((await check()).pct, null);
  chk.kwh = 10000;
  chk.to = '2026-11-20';
  assert.equal((await check()).loss, null);
  chk.to = x.to;
  x.status = 'void';
  assert.equal((await check()).loss, null);
  x.status = 'issued';
  lossFix.installations.push({ ...lossFix.installations[0], id: '999001' });
  assert.equal((await check()).loss, null);
  const twoInSvc = service(lossFix);
  await twoInSvc.sync();
  assert.equal(twoInSvc.getCustomers({ q: '219306' }).filter(r => r.customer.id === '219306').length, 2);
  assert.equal(twoInSvc.getCustomerDetail('219306', '999001').invoices.length, 0);

  // 4. Split-period invoices across cabin placements & missing cabin/month null safety
  lossFix.installations.pop();
  const splitDate = '2026-11-12';
  const dayBefore = '2026-11-11';
  lossFix.installationMappings = [
    { id: 'p1', installationId: '229890', start: x.from, end: splitDate, cabinId: 'PP-WP-CAB-621', gateId: lossFix.installations[0].gateId },
    { id: 'p2', installationId: '229890', start: splitDate, cabinId: 'CAB-022', gateId: null }
  ];
  assert.equal((await check()).difference, null);
  assert((await check()).flags.includes('ambiguous_placement'));
  x.to = dayBefore;
  x.kwh = 400;
  lossFix.invoices.push({ ...x, id: 'TEST-SPLIT', no: 'TEST-SPLIT', from: splitDate, to: chk.to, kwh: 600 });
  const split = service(lossFix);
  await split.sync();
  assert.equal(split.getBilledEnergy({ month: testMonth, cabinId: 'PP-WP-CAB-621' }), 400);
  assert.equal(split.getBilledEnergy({ month: testMonth, cabinId: 'CAB-022' }), 600);
  assert.equal(split.getBilledEnergy({ month: testMonth, cabinId: 'CAB-999' }), null);
  assert.equal(split.getBilledEnergy({ month: '2025-01', cabinId: 'PP-WP-CAB-621' }), null);

  // 5. Mid-cycle meter replacements: contiguous vs gap (using real IN 10570 May 2026 replacement fixture)
  const replFix = structuredClone(original);
  const novInv = replFix.invoices.find(i => i.installationId === '10570' && i.month === '2026-11');
  const inst10570 = { ...replFix.installations.find(i => i.id === '10570'), gateId: 'PP-CAK-CAB-068A-G1' };
  replFix.gates.push({ id: 'PP-CAK-CAB-068A-G1', cabinId: 'PP-CAK-CAB-068A', no: '1', src: 'test' });
  replFix.invoices = [novInv];
  replFix.installations = [inst10570];
  replFix.meters.push({ id: '44407818:1', serial: '44407818:1', installationId: '10570', mf: 10, status: 'replaced', start: '2020-01-01', end: '2026-11-10' });
  replFix.meterAssignments = [
    { id: 'MA-OLD', meterId: '44407818:1', installationId: '10570', start: '2020-01-01', end: '2026-11-10', reason: 'install' },
    { id: 'MA-NEW', meterId: novInv.meterId, installationId: '10570', start: '2026-11-10', end: null, reason: 'replace', replaces: '44407818:1' },
  ];
  replFix.demoCheckReadings = [{
    id: 'CHK-REPL', cabinId: 'PP-CAK-CAB-068A', month: '2026-11',
    from: novInv.from, to: novInv.to, kwh: 90000, side: 'mv', src: 'test'
  }];
  replFix.networkMappings = [{
    id: 'MAP-REPL', cabinId: 'PP-CAK-CAB-068A', branchId: 'PP-CAK', side: 'mv',
    status: 'verified', elmsCabinCode: 'C068A', elmsTransformerCode: 'T068A'
  }];
  const replOk = service(replFix);
  await replOk.sync();
  const rOk = replOk.compareLoss({ month: '2026-11' }).find(r => r.cabin.id === 'PP-CAK-CAB-068A');
  assert.equal(rOk.comparable, true, `contiguous replacement should be comparable, got flags: ${rOk.flags}`);
  // Introduce a 1-day assignment gap during replacement
  replFix.meterAssignments[0].end = '2026-11-09';
  const replGap = service(replFix);
  await replGap.sync();
  const rGap = replGap.compareLoss({ month: '2026-11' }).find(r => r.cabin.id === 'PP-CAK-CAB-068A');
  assert(rGap.flags.includes('no_meter'), 'gap in mid-cycle meter replacement must flag no_meter');

  // 6. Branch-scoped sync isolates all child datasets (including single-dataset pulls)
  const multi = structuredClone(original);
  const pfx = id => id ? 'OTHER-' + id : id;
  multi.branches.push({ ...multi.branches[0], id: 'PP-OTHER', code: 'PP-OTHER' });
  multi.cabins.push(...original.cabins.map(c => ({ ...c, id: pfx(c.id), code: pfx(c.code), branchId: 'PP-OTHER' })));
  multi.gates.push(...original.gates.map(g => ({ ...g, id: pfx(g.id), cabinId: pfx(g.cabinId) })));
  multi.customers.push(...original.customers.map(c => ({ ...c, id: pfx(c.id), branchId: 'PP-OTHER' })));
  multi.installations.push(...original.installations.map(i => ({ ...i, id: pfx(i.id), customerId: pfx(i.customerId), cabinId: i.cabinId ? pfx(i.cabinId) : null, gateId: i.gateId ? pfx(i.gateId) : null })));
  multi.installations.push({ id: '999002', customerId: '219306', cabinId: null, gateId: null, start: '2026-01-01', end: null });
  multi.accounts.push(...original.accounts.map(a => ({ ...a, id: pfx(a.id), customerId: pfx(a.customerId), installationId: pfx(a.installationId) })));
  multi.meters.push(...original.meters.map(m => ({ ...m, id: pfx(m.id), installationId: pfx(m.installationId) })));
  multi.meterAssignments.push(...original.meterAssignments.map(a => ({ ...a, id: pfx(a.id), meterId: pfx(a.meterId), installationId: pfx(a.installationId) })));
  multi.readings.push(...original.readings.map(r => ({ ...r, id: pfx(r.id), meterId: pfx(r.meterId) })));
  multi.consumption.push(...original.consumption.map(c => ({ ...c, id: pfx(c.id), customerId: pfx(c.customerId), installationId: pfx(c.installationId) })));
  multi.invoices.push(...original.invoices.map(i => ({ ...i, id: pfx(i.id), customerId: pfx(i.customerId), installationId: pfx(i.installationId), accountId: pfx(i.accountId), meterId: pfx(i.meterId) })));
  multi.networkMappings.push(...original.networkMappings.map(m => ({ ...m, id: pfx(m.id), cabinId: pfx(m.cabinId) })));
  multi.demoCheckReadings.push(...original.demoCheckReadings.map(r => ({ ...r, id: pfx(r.id), cabinId: pfx(r.cabinId) })));

  const scoped = service(multi);
  assert.equal((await scoped.sync({ branch: 'PP-WP' })).ok, true);
  const snapData = scoped.getSnapshot().data;
  for (const [k, rows] of Object.entries(snapData)) {
    assert.equal(rows.some(r => String(r.id).startsWith('OTHER-') || r.branchId === 'PP-OTHER'), false, `leaked PP-OTHER into ${k}`);
  }
  assert.equal(snapData.customers.length, 126);
  assert.equal(snapData.cabins.length, 6);
  assert(snapData.installations.some(i => i.cabinId == null), 'unassigned PP-WP installation must stay reviewable');
  assert(scoped.getMappingIssues().every(x => x.id !== undefined), 'no undefined cabin codes in mapping issues');

  const invOnly = service(multi);
  assert.equal((await invOnly.sync({ branch: 'PP-WP', datasets: ['invoices'] })).ok, true);
  assert.equal(invOnly.getSnapshot().data.invoices.some(i => String(i.id).startsWith('OTHER-')), false);
  const expectedWpInvoices = original.invoices.filter(i => {
    const cust = original.customers.find(c => c.id === i.customerId);
    return cust && cust.branchId === 'PP-WP';
  }).length;
  assert.equal(invOnly.getSnapshot().data.invoices.length, expectedWpInvoices);

  const prevCabins = scoped.counts().cabins;
  assert.equal((await scoped.sync({ branch: 'PP-WP', datasets: ['invoices'] })).ok, true);
  assert.equal(scoped.counts().cabins, prevCabins);

  // 7. counts().mapped counts distinct customers in cabins (never exceeds customers on multi-IN)
  const multiIn = structuredClone(original);
  multiIn.installations.push({ ...multiIn.installations[0], id: '999003' });
  const mSvc = service(multiIn);
  await mSvc.sync();
  assert(mSvc.counts().mapped <= mSvc.counts().customers, 'mapped customers must not exceed total customers');
  assert(mSvc.counts().customers - mSvc.counts().mapped >= 0, 'unmapped count must never be negative');

  // 8. null vs 0 consumption/energy: null kwhBilled stays null, 0 stays 0
  const missCons = structuredClone(original);
  missCons.consumption = missCons.consumption.filter(c => c.customerId !== '219306');
  missCons.consumption.push({ id: 'CS-NULL-1', customerId: '219306', installationId: '229890', month: '2026-01', kwhBilled: null });
  missCons.consumption.push({ id: 'CS-ZERO-2', customerId: '219306', installationId: '229890', month: '2026-02', kwhBilled: 0 });
  missCons.consumption.push({ id: 'CS-NULL-12', customerId: '219306', installationId: '229890', month: '2026-12', kwhBilled: null });
  const cSvc = service(missCons);
  await cSvc.sync();
  const series = cSvc.getConsumption({ customerId: '219306', year: '2026' }).series;
  assert.equal(series[0], null, 'month with null kwhBilled must be null, not 0');
  assert.equal(series[1], 0, 'month with 0 kwhBilled must be 0, not null');
  assert.equal(series[11], null, 'month with partial finite + null kwhBilled must be null, not partial sum');

  // 9. getMeterAssignments tolerates assignment without start date
  const noStart = structuredClone(original);
  noStart.meterAssignments.push({ id: 'MA-NO-START', meterId: '251805012:1', installationId: '229890' });
  const nsSvc = service(noStart);
  await nsSvc.sync();
  assert(nsSvc.getMeterAssignments('229890').length >= 1);
  assert(Array.isArray(nsSvc.compareLoss()));

  // 10. Failed sync preserves previous snapshot
  const before = b.counts().customers;
  delete d.customers;
  assert.equal((await b.sync()).ok, false);
  assert.equal(b.counts().customers, before);

  // 11. Gate 2 regression assertions: zero :2 reactive meters, 933896 kWh/kVar, 7 replaced meters
  const REACTIVE_TARIFFS = new Set(['RRE', 'RRE1', 'IND2', 'URE', 'URE1', 'EDC2']);
  for (const m of original.meters) {
    assert.equal(String(m.id).endsWith(':2'), false, `meters must not include :2 reactive register (${m.id})`);
    assert.equal(REACTIVE_TARIFFS.has(String(m.tariff || '').toUpperCase()), false, `meters must not include reactive tariff (${m.id}: ${m.tariff})`);
  }
  for (const ma of original.meterAssignments) {
    assert.equal(String(ma.meterId).endsWith(':2'), false, `meterAssignments must not reference :2 reactive register (${ma.meterId})`);
  }
  const c933 = screenSvcForReg => {
    const d933 = screenSvcForReg.getCustomerDetail('933896', '1016499', '2026-11');
    assert.ok(d933, 'customer 933896 (IN 1016499) must exist');
    assert.equal(d933.kwh, 37238);
    assert.equal(d933.kvar, 132);
    assert.equal(d933.meter?.id, '253901444:1');
    assert.equal(d933.meters.some(m => m.id === '253901444:2'), false);
  };
  const screenSvc = service(structuredClone(original));
  assert.equal((await screenSvc.sync()).ok, true);
  c933(screenSvc);
  const custRowsNov = screenSvc.getCustomers({ month: '2026-11' });
  const REPL_CASES = [
    ['134205', '101011695:1'],
    ['137861', '804282409:1'],
    ['137667', '253900336:1'],
    ['137737', '101011211:1'],
    ['137847', '101099968:1'],
    ['137856', '101005742:1'],
    ['350423', '219163098:1'],
  ];
  for (const [inId, expectedActiveMeter] of REPL_CASES) {
    const ms = original.meters.filter(m => m.installationId === inId);
    const removed = ms.filter(m => m.id !== expectedActiveMeter);
    assert.ok(removed.length >= 1, `installation ${inId} must have at least 1 removed meter`);
    for (const rm of removed) {
      assert.equal(rm.status, 'removed', `old meter ${rm.id} on IN ${inId} must be marked removed`);
      assert.ok(rm.end, `old meter ${rm.id} on IN ${inId} must have non-null end date`);
    }
    const row = custRowsNov.find(r => r.installation?.id === inId);
    assert.equal(row?.meter?.id, expectedActiveMeter, `getCustomers() for IN ${inId} must resolve to active meter ${expectedActiveMeter}`);
  }

  // 12. DstBillingScreen: ElmsPager.bind($c), 500-customer pagination, real names & zero surrogate/Demo copy
  const screenSrc = fs.readFileSync(require.resolve('../js/screens/dst-billing.js'), 'utf8');
  assert.match(screenSrc, /ElmsPager\.bind\(\$c\)/, 'DstBillingScreen.mount must call ElmsPager.bind($c)');
  assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(screenSrc), false, 'dst-billing.js must remove surrogate-name phrases');

  let pagerState = {};
  let pagerBindCalls = 0;
  let reloadCount = 0;
  let modalHtml = '';
  const makeEl = (extra = {}) => ({
    innerHTML: '',
    hidden: false,
    disabled: false,
    style: {},
    dataset: {},
    classList: { add() {}, toggle() {} },
    querySelector: () => null,
    querySelectorAll: () => [],
    setAttribute() {},
    appendChild() {},
    addEventListener() {},
    ...extra,
  });
  let customerTriggers = [];
  let showAllButtons = [];
  const rootEl = makeEl({
    querySelector: sel => {
      if (sel === '.filter-bar .filter-controls' || sel === '#dbl-cn-month' || sel === '#dbl-cn-cust' || sel === '#dbl-cn-chart') return makeEl();
      return null;
    },
    querySelectorAll: sel => {
      if (sel === '[data-showall]') return showAllButtons;
      if (sel === '[data-dbl-cust]') return customerTriggers;
      return [];
    },
  });
  const esc = s => String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const num = (v, dec = 0) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)))
    ? '—'
    : Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const ElmsPager = {
    slice: (key, rows, n = 50) => pagerState[key] ? rows : rows.slice(0, n),
    foot: (key, shown, total) => total <= shown ? '' : `<div class="pager-line"><button data-showall="${key}">${shown}/${total}</button></div>`,
    bind: $c => {
      pagerBindCalls++;
      $c.querySelectorAll('[data-showall]').forEach(btn => {
        btn.onclick = () => { pagerState[btn.dataset.showall] = true; Scr.mount({}, '/dst/billing/customers'); reloadCount++; };
      });
    },
    reset: key => { delete pagerState[key]; },
  };
  let curLang = 'km';
  const Scr = vm.runInNewContext(screenSrc + '\nDstBillingScreen', {
    document: { getElementById: id => id === 'content' ? rootEl : null },
    DstBilling: screenSvc,
    ElmsPager,
    SearchKit: { syncKey() {}, query: () => '' },
    DataService: { getMonth: () => '2026-11' },
    Access: { canSyncDstBilling: () => true },
    Router: { current: () => '/dst/billing/customers', go() {}, reload() { reloadCount++; } },
    Chart: { bar() {} },
    i18n: { L: (km, en) => (curLang === 'km' ? (km || en) : (en || km)), t: k => k },
    UI: {
      esc, num,
      lossValue: text => text,
      lossPct: value => num(value, 2) + '%',
      lossColor: () => '',
      icon: () => '',
      titleFor: p => p,
      monthLabel: m => m,
      pageHeader: ({ title = '', sub = '' }) => `<div class="page-header"><h1>${title}</h1><p>${sub}</p></div><div class="filter-bar"><div class="filter-controls"></div></div>`,
      card: ({ title = '', sub = '', body: bd = '' }) => `<div class="card"><div>${title}</div><div>${sub}</div>${bd}</div>`,
      kpi: ({ label = '', value = '', sub = '', status = '' }) => `<div class="kpi"><div>${label}</div><div>${value}</div><div>${sub}</div><div>${status}</div></div>`,
      table: (cols, rows, opts = {}) => {
        const th = cols.map(c => `<th>${c.label || ''}</th>`).join('');
        const tr = rows.length ? rows.map(r => {
          const cells = Array.isArray(r) ? r : r.cells;
          const attrs = !Array.isArray(r) && r.attrs ? ' ' + r.attrs : '';
          return `<tr${attrs}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
        }).join('') : `<tr><td>${opts.empty || ''}</td></tr>`;
        return `<table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
      },
      detailModal: ({ id = '', badge = '', sub = '', sections = [] }) => {
        modalHtml = `${id} ${badge} ${sub} ` + sections.map(s => s.html).join(' ');
        const bd = makeEl({
          close() {},
          querySelector: () => makeEl(),
          querySelectorAll: () => [],
        });
        return bd;
      },
      bindPage() {},
      pinList() {},
    },
  });

  // Mount /dst/billing/customers -> slices 500 customers to 25 rows, then Show all expands to 500
  const refreshButtons = () => {
    showAllButtons = [...rootEl.innerHTML.matchAll(/data-showall="([^"]+)"/g)].map(m => ({ dataset: { showall: m[1] }, onclick: null }));
    customerTriggers = [...rootEl.innerHTML.matchAll(/data-dbl-cust="(\d+)"/g)].map(m => ({
      matches: sel => sel === 'tr',
      getAttribute: attr => attr === 'data-dbl-cust' ? m[1] : null,
      closest: () => null,
      onclick: null,
      onkeydown: null,
    }));
  };
  Scr.mount({}, '/dst/billing/customers');
  assert.equal(pagerBindCalls, 1, 'ElmsPager.bind($c) must be called on mount');
  assert.equal((rootEl.innerHTML.match(/<tr data-record-details/g) || []).length, 25, 'customers table must initially show 25 rows');
  refreshButtons();
  assert.equal(showAllButtons.length, 1);
  // Re-bind via ElmsPager with extracted DOM button and simulate Show all click
  ElmsPager.bind(rootEl);
  showAllButtons[0].onclick();
  assert.equal(reloadCount, 1);
  assert.equal((rootEl.innerHTML.match(/<tr data-record-details/g) || []).length, 500, 'Show all must expand customers table to 500 rows');
  const assertNoMisleadingCopy = (text, label) => {
    const s = String(text || '');
    assert.equal(/គ្មាន\s*PII|no\s*PII|ត្រូវបានលាក់|withheld|Synthetic|ទិន្នន័យសិប្បនិម្មិត/i.test(s), false,
      `${label} must not contain misleading privacy/hiding/synthetic copy`);
  };
  const assertCleanCustomerModalHtml = (html, label) => {
    const FORBIDDEN_LEGACY = [
      'Marital status', 'Spouse', 'Date of birth', 'Attachments',
      'ស្ថានភាព/ឈ្មោះ(ប្តី/ប្រពន្ធ)', 'ភេទ/ថ្ងៃកំណើត', 'ឯកសារភ្ជាប់',
      '<th>ធ្វើដោយ</th>', '<th>Created by</th>',
      '<th>វិក្កយបត្រឌីជីថល</th>', '<th>Digital invoice</th>',
      '<th>ថ្ងៃផុតកំណត់</th>', '<th>Due date</th>',
      '<th>សរុប</th>', '<th>Total</th>',
      '<th>ទឹកប្រាក់ត្រូវទូទាត់</th>', '<th>Amount due</th>',
    ];
    for (const bad of FORBIDDEN_LEGACY) {
      assert.equal(html.includes(bad), false, `${label} must not render legacy WinForms/blank field "${bad}"`);
    }
  };
  const visibleCustomers = rootEl.innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.equal(/demo/i.test(visibleCustomers), false, 'customers page must contain zero user-facing Demo text');
  assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(visibleCustomers), false);
  assertNoMisleadingCopy(rootEl.innerHTML, 'pgCustomers');

  // Open customer detail modal for 1572 and check copy
  refreshButtons();
  const trig1572 = customerTriggers.find(t => t.getAttribute('data-dbl-cust') === '1572');
  assert.ok(trig1572, 'expected customer 1572 row trigger');
  // Re-run mount bindOpen hook by capturing onclick from mount on a fresh mount with populated triggers
  const origQsa = rootEl.querySelectorAll;
  rootEl.querySelectorAll = sel => {
    if (sel === '[data-dbl-cust]') return [trig1572];
    if (sel === '[data-showall]') return [];
    return origQsa(sel);
  };
  Scr.mount({}, '/dst/billing/customers');
  trig1572.onclick({ stopPropagation() {}, target: { closest: () => null } });
  const visibleModal = modalHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.ok(visibleModal.includes('CENTRAL COMMITTEE CABINET'), 'customer detail modal must show real name');
  assert.ok(modalHtml.includes('10570'), 'customer 1572 modal must include IN 10570');
  assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(visibleModal), false, 'modal must not contain alias/surrogate copy');
  assert.equal(/demo/i.test(visibleModal), false, 'modal must not contain user-facing Demo text');
  assertNoMisleadingCopy(modalHtml, 'openCustomer(1572, km)');
  assertCleanCustomerModalHtml(modalHtml, 'openCustomer(1572, km)');
  const ovKmStart = modalHtml.indexOf('data-pane="overview"');
  const invKmStart = modalHtml.indexOf('data-pane="invoices"');
  assert.ok(ovKmStart >= 0 && invKmStart > ovKmStart, 'customer 1572 modal must render overview before invoices pane');
  assert.equal(modalHtml.includes('data-pane="in"') || modalHtml.includes('data-pane="id"'), false, 'customer modal must not render legacy in/id panes');
  const ovPaneKm = modalHtml.slice(ovKmStart, invKmStart);
  assert.ok(ovPaneKm.includes('obu-info-list') && ovPaneKm.includes('<dt>') && ovPaneKm.includes('<dd>'), 'overview pane must render .obu-info-list with <dt>/<dd>');
  assert.equal(ovPaneKm.includes('<table') || ovPaneKm.includes('<th'), false, 'overview pane must not render legacy <table>/<th scope="row">');
  const fKm = ovPaneKm.indexOf('<dt>ទ្វារចរន្ត 22 kV</dt>');
  const trKm = ovPaneKm.indexOf('<dt>ត្រង់ស្វូ</dt>');
  const cabKm = ovPaneKm.indexOf('<dt>កាប៊ីន</dt>');
  const gateKm = ovPaneKm.indexOf('<dt>ទ្វារចរន្ត</dt>');
  assert.ok(fKm >= 0 && trKm > fKm && cabKm > trKm && gateKm > cabKm, 'customer 1572 overview must order ទ្វារចរន្ត 22 kV -> ត្រង់ស្វូ -> កាប៊ីន -> ទ្វារចរន្ត');

  curLang = 'en';
  trig1572.onclick({ stopPropagation() {}, target: { closest: () => null } });
  const visibleModalEn = modalHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.ok(visibleModalEn.includes('CENTRAL COMMITTEE CABINET'), 'en modal must show real name');
  assert.equal(/demo/i.test(visibleModalEn), false, 'en modal must not contain user-facing Demo text');
  assertNoMisleadingCopy(modalHtml, 'openCustomer(1572, en)');
  assertCleanCustomerModalHtml(modalHtml, 'openCustomer(1572, en)');
  const ovEnStart = modalHtml.indexOf('data-pane="overview"');
  const invEnStart = modalHtml.indexOf('data-pane="invoices"');
  assert.ok(ovEnStart >= 0 && invEnStart > ovEnStart, 'en customer 1572 modal must render overview before invoices pane');
  const ovPaneEn = modalHtml.slice(ovEnStart, invEnStart);
  assert.ok(ovPaneEn.includes('obu-info-list') && ovPaneEn.includes('<dt>') && ovPaneEn.includes('<dd>'));
  assert.equal(ovPaneEn.includes('<table') || ovPaneEn.includes('<th'), false);
  const fEn = ovPaneEn.indexOf('<dt>Feeder</dt>');
  const trEn = ovPaneEn.indexOf('<dt>Transformer</dt>');
  const cabEn = ovPaneEn.indexOf('<dt>Cabin</dt>');
  const gateEn = ovPaneEn.indexOf('<dt>Gate</dt>');
  assert.ok(fEn >= 0 && trEn > fEn && cabEn > trEn && gateEn > cabEn, 'customer 1572 en overview must order Feeder -> Transformer -> Cabin -> Gate');
  curLang = 'km';

  // Mount /dst/billing/consumption -> verify 25-row initial slice
  pagerState = {};
  rootEl.querySelectorAll = origQsa;
  Scr.mount({}, '/dst/billing/consumption');
  assert.equal((rootEl.innerHTML.match(/data-dbl-pick=/g) || []).length, 25, 'consumption table must initially slice to 25 rows');

  // 13. /dst/billing/reconciliation: 3-level customer-first hierarchy & Cabin Detail Modal (black-box DOM tests)
  const createMiniDom = () => {
    const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
    const decodeEnt = s => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const encodeEnt = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const toKebab = k => String(k).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
    const toCamel = k => String(k).slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());

    class MiniNode {
      constructor(nodeType, tagName = '') {
        this.nodeType = nodeType;
        this.tagName = tagName ? tagName.toUpperCase() : '';
        this.attrs = new Map();
        this.childNodes = [];
        this.parentNode = null;
        this.style = {};
        this._listeners = new Map();
        this._text = '';
        this._value = undefined;
      }
      get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
      get children() { return this.childNodes.filter(c => c.nodeType === 1); }
      get childElementCount() { return this.children.length; }
      get firstElementChild() { return this.children[0] || null; }
      get id() { return this.attrs.get('id') || ''; }
      set id(v) { this.setAttribute('id', v); }
      get className() { return this.attrs.get('class') || ''; }
      set className(v) { this.setAttribute('class', v); }
      get hidden() { return this.hasAttribute('hidden'); }
      set hidden(v) { if (v) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
      get open() { return this.hasAttribute('open'); }
      set open(v) { if (v) this.setAttribute('open', ''); else this.removeAttribute('open'); }
      get value() { return this._value !== undefined ? this._value : (this.attrs.get('value') || ''); }
      set value(v) { this._value = String(v); }
      getAttribute(n) { const k = String(n).toLowerCase(); return this.attrs.has(k) ? this.attrs.get(k) : null; }
      hasAttribute(n) { return this.attrs.has(String(n).toLowerCase()); }
      setAttribute(n, v) { this.attrs.set(String(n).toLowerCase(), String(v)); }
      removeAttribute(n) { this.attrs.delete(String(n).toLowerCase()); }
      get classList() {
        const self = this;
        const list = () => (self.attrs.get('class') || '').trim().split(/\s+/).filter(Boolean);
        return {
          contains: c => list().includes(c),
          add(...cs) { const s = new Set(list()); cs.forEach(c => c && s.add(c)); self.setAttribute('class', [...s].join(' ')); },
          remove(...cs) { const rm = new Set(cs); self.setAttribute('class', list().filter(c => !rm.has(c)).join(' ')); },
          toggle(c, force) {
            const has = list().includes(c);
            const next = force === undefined ? !has : Boolean(force);
            if (next) this.add(c); else this.remove(c);
            return next;
          },
        };
      }
      get dataset() {
        const self = this;
        return new Proxy({}, {
          get(_, prop) { return self.attrs.get('data-' + toKebab(prop)); },
          set(_, prop, val) { self.attrs.set('data-' + toKebab(prop), String(val)); return true; },
          has(_, prop) { return self.attrs.has('data-' + toKebab(prop)); },
          ownKeys() { return [...self.attrs.keys()].filter(k => k.startsWith('data-')).map(toCamel); },
          getOwnPropertyDescriptor(_, prop) {
            const v = self.attrs.get('data-' + toKebab(prop));
            return v === undefined ? undefined : { enumerable: true, configurable: true, value: v };
          },
        });
      }
      appendChild(node) {
        if (node.parentNode) {
          const idx = node.parentNode.childNodes.indexOf(node);
          if (idx >= 0) node.parentNode.childNodes.splice(idx, 1);
        }
        node.parentNode = this;
        this.childNodes.push(node);
        return node;
      }
      remove() {
        if (!this.parentNode) return;
        const idx = this.parentNode.childNodes.indexOf(this);
        if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
        this.parentNode = null;
      }
      addEventListener(type, fn) {
        if (!this._listeners.has(type)) this._listeners.set(type, []);
        this._listeners.get(type).push(fn);
      }
      get textContent() {
        if (this.nodeType === 3) return this._text;
        return this.childNodes.map(c => c.textContent).join('');
      }
      set textContent(v) {
        this.childNodes = [];
        const t = new MiniNode(3);
        t._text = String(v === undefined || v === null ? '' : v);
        t.parentNode = this;
        this.childNodes.push(t);
      }
      get innerHTML() {
        const ser = n => {
          if (n.nodeType === 3) return encodeEnt(n._text);
          const tag = n.tagName.toLowerCase();
          const attrs = [...n.attrs.entries()].map(([k, v]) => v === '' && (k === 'hidden' || k === 'open' || k === 'disabled' || k === 'checked' || k === 'selected')
            ? ` ${k}` : ` ${k}="${encodeEnt(v)}"`).join('');
          if (VOID_TAGS.has(tag)) return `<${tag}${attrs}>`;
          return `<${tag}${attrs}>${n.childNodes.map(ser).join('')}</${tag}>`;
        };
        return this.childNodes.map(ser).join('');
      }
      set innerHTML(html) {
        this.childNodes = [];
        const str = String(html || '');
        const stack = [this];
        const tokenRe = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^<>]*?)?)(\/?)>|([^<]+)/g;
        let m;
        while ((m = tokenRe.exec(str))) {
          const cur = stack[stack.length - 1];
          if (m[5] !== undefined) {
            const t = new MiniNode(3);
            t._text = decodeEnt(m[5]);
            cur.appendChild(t);
            continue;
          }
          if (m[2] === undefined) continue;
          const isClose = m[1] === '/';
          const tag = m[2].toLowerCase();
          if (isClose) {
            for (let i = stack.length - 1; i >= 1; i--) {
              if (stack[i].tagName.toLowerCase() === tag) { stack.length = i; break; }
            }
            continue;
          }
          const el = new MiniNode(1, tag);
          const attrStr = m[3] || '';
          const attrRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
          let am;
          while ((am = attrRe.exec(attrStr))) {
            const name = am[1].toLowerCase();
            const rawVal = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ''));
            el.attrs.set(name, decodeEnt(rawVal));
          }
          cur.appendChild(el);
          if (!VOID_TAGS.has(tag) && m[4] !== '/') stack.push(el);
        }
      }
      matches(selector, scopeNode = null) {
        return splitTopCommas(selector).some(sel => matchSelectorChain(this, sel.trim(), scopeNode));
      }
      closest(selector) {
        let cur = this;
        while (cur && cur.nodeType === 1) {
          if (cur.matches(selector, this)) return cur;
          cur = cur.parentElement;
        }
        return null;
      }
      querySelectorAll(selector) {
        const out = [];
        const seen = new Set();
        const walk = node => {
          for (const ch of node.children) {
            if (!seen.has(ch) && ch.matches(selector, this)) { seen.add(ch); out.push(ch); }
            walk(ch);
          }
        };
        walk(this);
        return out;
      }
      querySelector(selector) {
        return this.querySelectorAll(selector)[0] || null;
      }
    }

    function splitTopCommas(sel) {
      const res = [];
      let depth = 0, quote = '', buf = '';
      for (const ch of sel) {
        if (quote) { buf += ch; if (ch === quote) quote = ''; continue; }
        if (ch === '"' || ch === "'") { quote = ch; buf += ch; continue; }
        if (ch === '[' || ch === '(') depth++;
        else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
        else if (ch === ',' && depth === 0) { res.push(buf); buf = ''; continue; }
        buf += ch;
      }
      if (buf) res.push(buf);
      return res;
    }

    function matchSimple(el, simple, scopeNode) {
      if (!el || el.nodeType !== 1) return false;
      if (simple === ':scope') return el === scopeNode;
      let rest = simple;
      if (rest.startsWith(':scope')) {
        if (el !== scopeNode) return false;
        rest = rest.slice(6);
        if (!rest) return true;
      }
      const notMatch = rest.match(/:not\(([^)]+)\)/);
      if (notMatch) {
        if (matchSimple(el, notMatch[1], scopeNode)) return false;
        rest = rest.replace(notMatch[0], '');
      }
      const tagMatch = rest.match(/^([a-zA-Z0-9_-]+)/);
      if (tagMatch) {
        if (el.tagName.toLowerCase() !== tagMatch[1].toLowerCase()) return false;
        rest = rest.slice(tagMatch[0].length);
      }
      while (rest.length) {
        if (rest[0] === '#') {
          const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
          if (!m || el.id !== m[1]) return false;
          rest = rest.slice(m[0].length);
        } else if (rest[0] === '.') {
          const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
          if (!m || !el.classList.contains(m[1])) return false;
          rest = rest.slice(m[0].length);
        } else if (rest[0] === '[') {
          const m = rest.match(/^\[([a-zA-Z0-9_-]+)(?:(\$?=)(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
          if (!m) return false;
          const attrName = m[1].toLowerCase();
          if (!el.hasAttribute(attrName)) return false;
          if (m[2]) {
            const expected = m[3] ?? m[4] ?? m[5] ?? '';
            const actual = el.getAttribute(attrName) || '';
            if (m[2] === '=' && actual !== expected) return false;
            if (m[2] === '$=' && !actual.endsWith(expected)) return false;
          }
          rest = rest.slice(m[0].length);
        } else {
          return false;
        }
      }
      return true;
    }

    function tokenizeChain(sel) {
      const tokens = [];
      let i = 0;
      while (i < sel.length) {
        while (i < sel.length && /\s/.test(sel[i])) i++;
        if (i >= sel.length) break;
        if (sel[i] === '>') { tokens.push('>'); i++; continue; }
        let buf = '', depth = 0, quote = '';
        while (i < sel.length) {
          const ch = sel[i];
          if (quote) { buf += ch; if (ch === quote) quote = ''; i++; continue; }
          if (ch === '"' || ch === "'") { quote = ch; buf += ch; i++; continue; }
          if (ch === '[' || ch === '(') { depth++; buf += ch; i++; continue; }
          if (ch === ']' || ch === ')') { depth = Math.max(0, depth - 1); buf += ch; i++; continue; }
          if (depth === 0 && (ch === '>' || /\s/.test(ch))) break;
          buf += ch; i++;
        }
        if (buf) tokens.push(buf);
      }
      return tokens;
    }

    function matchSelectorChain(el, sel, scopeNode) {
      const tokens = tokenizeChain(sel);
      if (!tokens.length) return false;
      const checkAt = (node, idx) => {
        if (!matchSimple(node, tokens[idx], scopeNode)) return false;
        if (idx === 0) return true;
        if (tokens[idx - 1] === '>') return node.parentElement ? checkAt(node.parentElement, idx - 2) : false;
        let p = node.parentElement;
        while (p) {
          if (checkAt(p, idx - 1)) return true;
          p = p.parentElement;
        }
        return false;
      };
      return checkAt(el, tokens.length - 1);
    }

    const emit = (el, type, eventObj = {}) => {
      const ev = {
        type,
        target: eventObj.target || el,
        defaultPrevented: false,
        propagationStopped: false,
        preventDefault() { this.defaultPrevented = true; },
        stopPropagation() { this.propagationStopped = true; },
        ...eventObj,
      };
      const invoke = node => {
        const handler = node['on' + type];
        if (typeof handler === 'function') handler(ev);
        for (const fn of node._listeners.get(type) || []) fn(ev);
      };
      let cur = el;
      while (cur && cur.nodeType === 1) {
        invoke(cur);
        if (ev.propagationStopped || type === 'toggle' || type === 'input') break;
        cur = cur.parentElement;
      }
      return ev;
    };

    const clickEl = (el, target = el) => {
      const ev = emit(el, 'click', { target });
      const sum = el.closest('summary');
      const det = sum && sum.parentElement && sum.parentElement.tagName === 'DETAILS' ? sum.parentElement : null;
      if (det && !ev.defaultPrevented) {
        det.open = !det.open;
        emit(det, 'toggle', { target: det });
      }
      return ev;
    };

    const keydownEl = (el, key) => {
      const ev = emit(el, 'keydown', { key, target: el });
      const sum = el.closest('summary');
      const det = sum && sum.parentElement && sum.parentElement.tagName === 'DETAILS' ? sum.parentElement : null;
      if (det && (key === 'Enter' || key === ' ') && !ev.defaultPrevented) {
        det.open = !det.open;
        emit(det, 'toggle', { target: det });
      }
      return ev;
    };

    const toggleDetails = (detailsEl, open = true) => {
      detailsEl.open = open;
      return emit(detailsEl, 'toggle', { target: detailsEl });
    };

    const inputEl = (el, value) => {
      el.value = value;
      return emit(el, 'input', { target: el });
    };

    return { MiniNode, clickEl, keydownEl, toggleDetails, inputEl };
  };

  const dom = createMiniDom();
  const reconRoot = new dom.MiniNode(1, 'main');
  reconRoot.id = 'content';
  const MONTHS_KM = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const KH_DIGITS = '០១២៣៤៥៦៧៨៩';
  const khDigits = s => String(s).replace(/[0-9]/g, d => KH_DIGITS[d]);
  let reconLang = 'km';
  let reconRoute = '/dst/billing/reconciliation';
  let reconModal = null;
  let reconModalCount = 0;
  const reconPagerState = {};
  const reconScr = vm.runInNewContext(screenSrc + '\nDstBillingScreen', {
    document: { getElementById: id => id === 'content' ? reconRoot : null },
    DstBilling: screenSvc,
    ElmsPager: {
      slice: (key, rows, n = 50) => reconPagerState[key] ? rows : rows.slice(0, n),
      foot: (key, shown, total) => total <= shown ? '' : `<div class="pager-line"><button data-showall="${key}">${shown}/${total}</button></div>`,
      bind() {},
      reset: key => { delete reconPagerState[key]; },
    },
    SearchKit: { syncKey() {}, query: () => '' },
    DataService: { getMonth: () => '2026-11' },
    Access: { canSyncDstBilling: () => true },
    Router: { current: () => reconRoute, go(r) { reconRoute = r; }, reload() { reconScr.mount({}, reconRoute); } },
    Chart: { bar() {} },
    i18n: { L: (km, en) => (reconLang === 'km' ? (km || en) : (en || km)), t: k => k, isKhmer: () => reconLang === 'km' },
    UI: {
      esc, num,
      lossValue: text => text,
      lossPct: value => num(value, 2) + '%',
      lossColor: () => '',
      icon: () => '',
      titleFor: p => p,
      monthLabel: (key, short = false) => {
        const [y, m] = key.split('-').map(Number);
        return reconLang === 'km' ? MONTHS_KM[m - 1] + (short ? '' : ' ' + khDigits(y)) : MONTHS_EN[m - 1] + (short ? '' : ' ' + y);
      },
      pageHeader: ({ title = '', sub = '' }) => `<div class="page-header"><h1>${title}</h1><p>${sub}</p></div><div class="filter-bar"><div class="filter-controls"></div></div>`,
      card: ({ title = '', sub = '', body: bd = '', cls = '' }) => `<div class="card ${cls}"><div>${title}</div><div>${sub}</div>${bd}</div>`,
      kpi: ({ label = '', value = '', sub = '', status = '' }) => `<div class="kpi"><div>${label}</div><div>${value}</div><div>${sub}</div><div>${status}</div></div>`,
      table: (cols, rows, opts = {}) => {
        const th = cols.map(c => `<th>${c.label || ''}</th>`).join('');
        const tr = rows.length ? rows.map(r => {
          const cells = Array.isArray(r) ? r : r.cells;
          const clsAttr = !Array.isArray(r) && r.cls ? ` class="${r.cls}"` : '';
          const attrs = !Array.isArray(r) && r.attrs ? ' ' + r.attrs : '';
          return `<tr${clsAttr}${attrs}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
        }).join('') : `<tr><td colspan="${cols.length}" class="empty-cell">${opts.empty || ''}</td></tr>`;
        return `<div class="table-wrap"><table class="data-table ${opts.cls || ''}"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
      },
      detailModal: ({ id = '', badge = '', sub = '', sections = [] }) => {
        reconModalCount++;
        const bd = new dom.MiniNode(1, 'dialog');
        bd.className = 'fl-modal-backdrop';
        bd.innerHTML = `<div class="fl-modal"><header class="fl-modal-header"><h2 class="fl-modal-id">${id}</h2>${badge}<p class="fl-modal-subtitle">${sub}</p></header><div class="fl-modal-body">${sections.map(s => `<section class="fl-modal-section">${s.title ? `<h3>${s.title}</h3>` : ''}${s.html}</section>`).join('')}</div></div>`;
        bd.close = () => { bd.open = false; };
        reconModal = bd;
        return bd;
      },
      bindPage() {},
      pinList() {},
    },
  });

  // Mount /dst/billing/reconciliation in Khmer
  reconScr.mount({}, '/dst/billing/reconciliation');
  assertNoMisleadingCopy(reconRoot.innerHTML, 'reconciliation billingForm (km)');
  assert.equal(/demo/i.test(reconRoot.textContent), false, 'reconciliation screen (km) must contain zero user-facing Demo text');
  const allOubPanels = reconRoot.querySelectorAll('.dbl-unified details[data-oub]');
  assert.equal(allOubPanels.length, 55, 'reconciliation billingForm must render all 55 cabins');
  assert.equal(reconRoot.querySelectorAll('.dbl-unified .obu-head > span').length, 10, 'Level 1 header must have 10 columns');

  // Level 1: customer counts (.obu-cust-badge) and Cabin detail button on both active and rest cabins
  const LEVEL1_EXPECT = [
    { id: 'CAB-022', badge: '98', inRest: false },
    { id: 'PP-WP-CAB-003A', badge: '2', inRest: false },
    { id: 'PP-CAK-CAB-068A', badge: '1', inRest: false },
    { id: 'PP-CAK-CAB-070', badge: '100', inRest: true },
    { id: 'PP-OBK-CAB-037', badge: '59', inRest: true },
  ];
  for (const exp of LEVEL1_EXPECT) {
    const det = reconRoot.querySelector(`details[data-oub="${exp.id}"]`);
    assert.ok(det, `Level 1 must render details[data-oub="${exp.id}"]`);
    assert.equal(Boolean(det.closest('.obu-rest')), exp.inRest, `${exp.id} rest placement mismatch`);
    const badge = det.querySelector('summary .obu-cust-badge');
    assert.ok(badge, `${exp.id} Level 1 row must render .obu-cust-badge`);
    assert.equal(badge.textContent.trim(), exp.badge, `${exp.id} .obu-cust-badge must show ${exp.badge}`);
    const detailBtn = det.querySelector('summary [data-oub-detail]');
    assert.ok(detailBtn, `${exp.id} Level 1 row must render [data-oub-detail] button`);
    assert.equal(detailBtn.dataset.oubDetail, exp.id);
    assert.equal(detailBtn.textContent.trim(), 'លម្អិតកាប៊ីន');
  }

  // Clicking [data-oub-detail] calls preventDefault() + stopPropagation(), opens Cabin Detail Modal WITHOUT toggling <details>
  const det022 = reconRoot.querySelector('details[data-oub="CAB-022"]');
  const btn022 = det022.querySelector('[data-oub-detail="CAB-022"]');
  assert.equal(det022.open, false);
  const countBefore = reconModalCount;
  const evClick022 = dom.clickEl(btn022);
  assert.equal(evClick022.defaultPrevented, true, '[data-oub-detail] click must call preventDefault()');
  assert.equal(evClick022.propagationStopped, true, '[data-oub-detail] click must call stopPropagation()');
  assert.equal(det022.open, false, 'clicking [data-oub-detail] must NOT toggle <details data-oub>');
  assert.equal(reconModalCount, countBefore + 1, 'clicking [data-oub-detail] must open Cabin Detail Modal once');

  // Keyboard activation (Enter and Space) on [data-oub-detail] also does NOT toggle <details> and opens modal once
  const evEnter022 = dom.keydownEl(btn022, 'Enter');
  assert.equal(evEnter022.defaultPrevented, true);
  assert.equal(evEnter022.propagationStopped, true);
  assert.equal(det022.open, false);
  assert.equal(reconModalCount, countBefore + 2);
  const evSpace022 = dom.keydownEl(btn022, ' ');
  assert.equal(evSpace022.defaultPrevented, true);
  assert.equal(evSpace022.propagationStopped, true);
  assert.equal(det022.open, false);
  assert.equal(reconModalCount, countBefore + 3);

  // Helper to verify strict Level 2 exclusions inside .obu-body
  const assertStrictLevel2Only = (box, cabinId) => {
    assert.ok(box.querySelector('.obu-cust-scroll'), `${cabinId} .obu-body must render .obu-cust-scroll`);
    assert.ok(box.querySelector('.obu-cust-list'), `${cabinId} .obu-body must render .obu-cust-list`);
    assert.equal(box.querySelectorAll('.obu-cust-title').length, 0, `${cabinId} .obu-body must NOT render redundant .obu-cust-title`);
    assert.equal(box.querySelectorAll('.obu-cust-table').length, 0, `${cabinId} .obu-body must NOT render legacy .obu-cust-table`);
    assert.equal(box.querySelectorAll('.dbl-tabs').length, 0, `${cabinId} .obu-body must have zero .dbl-tabs`);
    assert.equal(box.querySelectorAll('.obu-cabin').length, 0, `${cabinId} .obu-body must have zero cabinFields (.obu-cabin)`);
    assert.equal(box.querySelectorAll('.obu-periods').length, 0, `${cabinId} .obu-body must have zero .obu-periods`);
    assert.equal(box.querySelectorAll('.obu-period').length, 0, `${cabinId} .obu-body must have zero .obu-period`);
    assert.equal(box.querySelectorAll('.obu-fields').length, 0, `${cabinId} .obu-body must have zero .obu-fields`);
    assertNoMisleadingCopy(box.innerHTML, `${cabinId} Level 2`);
    const txt = box.textContent;
    assert.equal(/demo/i.test(txt), false, `${cabinId} Level 2 must not contain Demo copy`);
    for (const forbidden of ['អំណាន និងវិក្កយបត្រ', 'Readings and invoices', 'នាឡិកាស្ទង់ និង EDC CHECK', 'Meters and EDC CHECK', 'ELMS · Mapping', 'ព័ត៌មានទូទៅកាប៊ីន', 'Cabin info']) {
      assert.equal(txt.includes(forbidden), false, `${cabinId} .obu-body must NOT contain "${forbidden}"`);
    }
  };

  // Level 2: expand 003A (2 customers) — modern customer-first list
  const det003A = reconRoot.querySelector('details[data-oub="PP-WP-CAB-003A"]');
  dom.toggleDetails(det003A, true);
  const box003A = det003A.querySelector('.obu-body');
  assertStrictLevel2Only(box003A, 'PP-WP-CAB-003A');
  assert.equal(box003A.querySelector('.obu-cust-bar'), null, '003A (2 customers) must not render .obu-cust-bar');
  assert.equal(box003A.querySelector('[data-oub-search]'), null, '003A (2 customers) must not render inline search');
  const items003A = box003A.querySelectorAll('.obu-cust-list .obu-cust-item[data-dbl-cust]');
  assert.equal(items003A.length, 2, '003A must render 2 .obu-cust-item buttons');
  for (const item of items003A) {
    assert.equal(item.tagName, 'BUTTON', 'Level 2 customer item must be a native <button>');
    assert.equal(item.getAttribute('role'), null, 'native <button> .obu-cust-item must not override role="listitem"');
    assert.equal(item.dataset.dblMonth, '2026-11', 'Level 2 customer item must carry data-dbl-month');
    const main = item.querySelector('.obu-cust-main');
    assert.ok(main && main.firstElementChild && main.firstElementChild.classList.contains('obu-cust-name'),
      'Real Customer Name (.obu-cust-name) must appear first inside .obu-cust-main');
    assert.ok(main.querySelector('.obu-cust-meta'), 'compact metadata (.obu-cust-meta) must be rendered');
    assert.ok(item.querySelector('.obu-cust-aside .obu-cust-chev'), 'item must render .obu-cust-chev');
  }
  const item159412 = box003A.querySelector('.obu-cust-item[data-dbl-cust="159412"]');
  assert.ok(item159412, 'expected .obu-cust-item for 159412');
  assert.equal(item159412.querySelector('.obu-cust-name').textContent.trim(), 'តុង ហួត');
  const meta159412 = item159412.querySelector('.obu-cust-meta').textContent;
  assert.ok(meta159412.includes('159412') && meta159412.includes('169647'), '003A item metadata must include ID and IN');
  assert.equal(item159412.querySelector('.obu-pill-kwh').textContent.trim(), '3,592 kWh');
  assert.equal(item159412.querySelector('.obu-pill-kvar'), null, '159412 has null kVar in 2026-11');
  const item143055 = box003A.querySelector('.obu-cust-item[data-dbl-cust="143055"]');
  assert.ok(item143055 && item143055.querySelector('.obu-cust-name').textContent.trim() === 'OUK SOTHAI');
  assert.ok(item143055.querySelector('.obu-cust-unbilled'), 'unbilled customer 143055 must render .obu-cust-unbilled');

  // Level 2: expand 068A (1 customer with both kWh and kVar pills)
  const det068A = reconRoot.querySelector('details[data-oub="PP-CAK-CAB-068A"]');
  dom.toggleDetails(det068A, true);
  const box068A = det068A.querySelector('.obu-body');
  assertStrictLevel2Only(box068A, 'PP-CAK-CAB-068A');
  const item1572 = box068A.querySelector('.obu-cust-item[data-dbl-cust="1572"]');
  assert.ok(item1572, '068A must render .obu-cust-item for 1572');
  assert.equal(item1572.querySelector('.obu-pill-kwh').textContent.trim(), '86,880 kWh');
  assert.equal(item1572.querySelector('.obu-pill-kvar').textContent.trim(), '340 kVar');

  // Level 2: expand 022 (98 customers) + inline [data-oub-search] filtering
  dom.toggleDetails(det022, true);
  const box022 = det022.querySelector('.obu-body');
  assertStrictLevel2Only(box022, 'CAB-022');
  const count022 = box022.querySelector('[data-oub-count]');
  const search022 = box022.querySelector('[data-oub-search]');
  const empty022 = box022.querySelector('.obu-cust-empty');
  assert.equal(count022.textContent.trim(), '98');
  assert.ok(search022, '022 (98 customers) must render [data-oub-search]');
  assert.ok(empty022 && empty022.hidden, '022 .obu-cust-empty must start hidden');
  const items022 = box022.querySelectorAll('.obu-cust-list .obu-cust-item[data-search]');
  assert.equal(items022.length, 98, '022 must render all 98 .obu-cust-item rows');

  dom.inputEl(search022, '10159');
  const visMatch022 = items022.filter(r => !r.hidden);
  assert.ok(visMatch022.length >= 1 && visMatch022.length < 98, 'search for 10159 on 022 must filter to subset');
  assert.equal(count022.textContent.trim(), `${visMatch022.length} / 98`);
  assert.equal(empty022.hidden, true, '.obu-cust-empty must remain hidden when matches exist');

  dom.inputEl(search022, '__NO_SUCH_CUSTOMER_99999__');
  assert.equal(items022.filter(r => !r.hidden).length, 0);
  assert.equal(count022.textContent.trim(), '0 / 98');
  assert.equal(empty022.hidden, false, '.obu-cust-empty must become visible when search matches 0 items');

  dom.inputEl(search022, '');
  assert.equal(items022.filter(r => !r.hidden).length, 98);
  assert.equal(count022.textContent.trim(), '98');
  assert.equal(empty022.hidden, true);

  // Level 2: expand 070 (100 customers inside rest)
  const det070 = reconRoot.querySelector('details[data-oub="PP-CAK-CAB-070"]');
  dom.toggleDetails(det070, true);
  const box070 = det070.querySelector('.obu-body');
  assertStrictLevel2Only(box070, 'PP-CAK-CAB-070');
  assert.equal(box070.querySelector('[data-oub-count]').textContent.trim(), '100');
  assert.ok(box070.querySelector('[data-oub-search]'), '070 (100 customers) must render [data-oub-search]');
  assert.equal(box070.querySelectorAll('.obu-cust-list .obu-cust-item[data-search]').length, 100, '070 must render all 100 .obu-cust-item rows');

  // Level 3: clicking a customer item opens modern Web App openCustomer modal (.obu-cust-modal)
  dom.clickEl(item159412.querySelector('.obu-cust-name'), item159412.querySelector('.obu-cust-name'));
  assert.ok(reconModal.classList.contains('dbl-modal'));
  assert.ok(reconModal.classList.contains('obu-cust-modal'), 'openCustomer modal must have .obu-cust-modal class');
  assert.equal(reconModal.classList.contains('obu-cabin-modal'), false);
  assertNoMisleadingCopy(reconModal.innerHTML, 'recon openCustomer(159412, km)');
  assert.equal(/demo/i.test(reconModal.textContent), false, 'openCustomer modal must contain zero Demo text');
  assertCleanCustomerModalHtml(reconModal.innerHTML, 'recon openCustomer(159412, km)');

  assert.equal(reconModal.querySelector('.fl-modal-id').textContent.trim(), 'តុង ហួត', 'modal header must show Real Customer Name');
  assert.ok(reconModal.querySelector('.fl-modal-header .dbl-src-oone')?.textContent.includes('Oone Billing'), 'modal header must show Oone Billing badge');
  assert.ok(reconModal.querySelector('.fl-modal-header').textContent.includes('159412'), 'modal header must show Customer ID');
  const sub159412 = reconModal.querySelector('.fl-modal-subtitle').textContent;
  assert.ok(sub159412.includes('PP-WP') && sub159412.includes('›') && sub159412.includes('003A') && sub159412.includes('ទ្វារ'), 'modal subtitle must show Branch › Cabin › Gate breadcrumb');

  const custWrap = reconModal.querySelector('.obu-customer');
  assert.ok(custWrap, 'modal must contain .obu-customer');
  const statCards = custWrap.querySelectorAll('.obu-stat-grid .obu-stat-card');
  assert.equal(statCards.length, 4, 'openCustomer modal must render 4 stat cards in .obu-stat-grid');
  assert.ok(custWrap.querySelector('.obu-stat-grid').textContent.includes('3,592 kWh'), 'stat card must show 2026-11 kWh');
  assert.ok(custWrap.querySelector('.obu-stat-grid').textContent.includes('វិច្ឆិកា ២០២៦'), 'stat card must show 2026-11 month label');

  const custTabs = custWrap.querySelectorAll(':scope > .dbl-tabs > [data-dbl-tab]');
  assert.deepEqual(custTabs.map(b => b.dataset.dblTab), ['overview', 'invoices', 'history', 'meters']);
  const ovPane = custWrap.querySelector(':scope > [data-pane="overview"]');
  const invPane = custWrap.querySelector(':scope > [data-pane="invoices"]');
  const histPane = custWrap.querySelector(':scope > [data-pane="history"]');
  assert.equal(ovPane.hidden, false);
  assert.equal(invPane.hidden, true);
  assert.equal(histPane.hidden, true);
  const ovDts = ovPane.querySelectorAll('.obu-info-list .obu-info-row dt').map(x => x.textContent.trim());
  const fIdx = ovDts.indexOf('ទ្វារចរន្ត 22 kV');
  const trIdx = ovDts.indexOf('ត្រង់ស្វូ');
  const cabIdx = ovDts.indexOf('កាប៊ីន');
  const gIdx = ovDts.indexOf('ទ្វារចរន្ត');
  assert.ok(fIdx >= 0 && trIdx > fIdx && cabIdx > trIdx && gIdx > cabIdx, 'overview pane must order ទ្វារចរន្ត 22 kV -> ត្រង់ស្វូ -> កាប៊ីន -> ទ្វារចរន្ត');
  assert.equal(ovPane.querySelectorAll('table').length, 0, 'overview pane must not use legacy tables');

  // Switch to invoices tab & check 7 clean columns
  dom.clickEl(custTabs[1]);
  assert.equal(ovPane.hidden, true);
  assert.equal(invPane.hidden, false);
  assert.equal(histPane.hidden, true);
  assert.deepEqual(
    invPane.querySelectorAll('thead th').map(th => th.textContent.trim()),
    ['ខែវិក្កយបត្រ', 'លេខវិក្កយបត្រ', 'វគ្គស្រង់', 'នាឡិកាស្ទង់', 'kWh', 'kVar', 'ស្ថានភាព']
  );

  // Switch to history tab & check 12-month chart trigger
  dom.clickEl(custTabs[2]);
  assert.equal(ovPane.hidden, true);
  assert.equal(invPane.hidden, true);
  assert.equal(histPane.hidden, false);
  assert.ok(histPane.querySelector('[data-dbl-cons="159412"]'), 'history pane must include 12-month chart button');

  const metersPane = custWrap.querySelector(':scope > [data-pane="meters"]');
  assert.equal(metersPane.hidden, true);
  assert.equal(histPane.querySelectorAll('table').length, 1);
  dom.clickEl(custTabs[3]);
  assert.equal(histPane.hidden, true);
  assert.equal(metersPane.hidden, false);
  assert.ok(metersPane.querySelector('.obu-grid'));
  assert.equal(metersPane.querySelector('[data-dbl-cons]'), null);

  // Level 3 also works inside rest cabin 070
  const item070First = box070.querySelector('.obu-cust-item[data-dbl-cust]');
  assert.ok(item070First);
  const beforeRestClick = reconModalCount;
  dom.clickEl(item070First);
  assert.equal(reconModalCount, beforeRestClick + 1);
  assert.ok(reconModal.classList.contains('obu-cust-modal'));

  // Month propagation: switching reconciliation month to 2026-10 propagates into Level 2 data-dbl-month and openCustomer stat cards
  const recMonthSel = reconRoot.querySelector('#dbl-rec-month');
  assert.ok(recMonthSel, 'expected #dbl-rec-month selector');
  recMonthSel.onchange({ target: { value: '2026-10' } });
  const det068AOct = reconRoot.querySelector('details[data-oub="PP-CAK-CAB-068A"]');
  dom.toggleDetails(det068AOct, true);
  const item1572Oct = det068AOct.querySelector('.obu-cust-item[data-dbl-cust="1572"]');
  assert.ok(item1572Oct, '068A must render customer 1572 in 2026-10');
  assert.equal(item1572Oct.dataset.dblMonth, '2026-10', 'customer item must carry selected month 2026-10');
  const d1572Oct = screenSvc.getCustomerDetail('1572', '10570', '2026-10');
  dom.clickEl(item1572Oct);
  assert.ok(reconModal.classList.contains('obu-cust-modal'));
  const statTextOct = reconModal.querySelector('.obu-stat-grid').textContent;
  assert.ok(statTextOct.includes('តុលា ២០២៦'), 'openCustomer stat cards must reflect propagated month 2026-10');
  assert.ok(statTextOct.includes(num(d1572Oct.kwh) + ' kWh'), 'openCustomer stat cards must show 2026-10 kWh');
  reconRoot.querySelector('#dbl-rec-month').onchange({ target: { value: '2026-11' } });
  const det003ARestored = reconRoot.querySelector('details[data-oub="PP-WP-CAB-003A"]');
  const det070Restored = reconRoot.querySelector('details[data-oub="PP-CAK-CAB-070"]');

  // Cabin Detail Modal: clicking [data-oub-detail] on 003A opens .obu-cabin-modal with Cabin Info, 11-month pills, Readings & Invoices, Meters & EDC CHECK, ELMS · Mapping
  const btn003A = det003ARestored.querySelector('[data-oub-detail="PP-WP-CAB-003A"]');
  dom.clickEl(btn003A);
  assert.ok(reconModal.classList.contains('dbl-modal'));
  assert.ok(reconModal.classList.contains('obu-cabin-modal'), 'Cabin detail modal must have .obu-cabin-modal class');
  assertNoMisleadingCopy(reconModal.innerHTML, 'Cabin detail modal (km)');
  const cabDetail = reconModal.querySelector('.obu-cabin-detail');
  assert.ok(cabDetail, 'Cabin detail modal must contain .obu-cabin-detail');
  const cabTabs = cabDetail.querySelectorAll(':scope > .dbl-tabs > [data-dbl-tab]');
  assert.equal(cabTabs.length, 2, 'Cabin detail modal must have 2 tabs');
  const periods003A = cabDetail.querySelectorAll('.obu-periods [data-period]');
  assert.equal(periods003A.length, 11, '003A Cabin detail modal must display 11 month pills');
  const novPill = periods003A.find(p => p.dataset.period === '2026-11');
  const octPill = periods003A.find(p => p.dataset.period === '2026-10');
  assert.equal(novPill.getAttribute('aria-pressed'), 'true');
  const periodBox = cabDetail.querySelector('.obu-period');
  assert.ok(periodBox.textContent.includes('វិច្ឆិកា ២០២៦ · kWh'), 'Cabin detail modal must render monthly kWh summary');
  assert.ok(periodBox.textContent.includes('អំណាន និងវិក្កយបត្រ'));
  assert.ok(periodBox.textContent.includes('នាឡិកាស្ទង់ និង EDC CHECK'));
  assert.ok(periodBox.textContent.includes('ELMS · Mapping'));

  // Switch month pill to 2026-10
  dom.clickEl(octPill);
  assert.equal(octPill.getAttribute('aria-pressed'), 'true');
  assert.equal(novPill.getAttribute('aria-pressed'), 'false');
  assert.ok(periodBox.textContent.includes('តុលា ២០២៦ · kWh'), 'switching month pill must update .obu-period');

  // Switch to Cabin Info tab
  const genTabBtn = cabTabs.find(b => b.dataset.dblTab === 'general');
  dom.clickEl(genTabBtn);
  const genPane = cabDetail.querySelector('[data-pane="general"]');
  const readPane = cabDetail.querySelector('[data-pane="readings"]');
  assert.equal(genPane.hidden, false, 'Cabin Info pane must become visible when selected');
  assert.equal(readPane.hidden, true, 'Readings pane must hide when Cabin Info tab selected');
  assert.ok(genPane.querySelector('.obu-cabin'), 'Cabin Info pane must render cabinFields (.obu-cabin)');

  // Cabin Detail Modal also works on rest cabin 070 without toggling details
  const det070OpenBefore = det070Restored.open;
  dom.clickEl(det070Restored.querySelector('[data-oub-detail="PP-CAK-CAB-070"]'));
  assert.equal(det070Restored.open, det070OpenBefore, 'clicking [data-oub-detail] on rest cabin must not toggle details');
  assert.ok(reconModal.classList.contains('obu-cabin-modal'));

  // English (en) verification & zero Demo / misleading copy on reconciliation screen + modals
  reconLang = 'en';
  reconScr.mount({}, '/dst/billing/reconciliation');
  assertNoMisleadingCopy(reconRoot.innerHTML, 'reconciliation billingForm (en)');
  const enBtn022 = reconRoot.querySelector('[data-oub-detail="CAB-022"]');
  assert.equal(enBtn022.textContent.trim(), 'Cabin detail');
  const enDet022 = reconRoot.querySelector('details[data-oub="CAB-022"]');
  dom.toggleDetails(enDet022, true);
  assert.ok(enDet022.querySelector('.obu-cust-bar [data-oub-search]'));
  assert.ok(enDet022.querySelector('.obu-cust-list .obu-cust-item[data-dbl-cust]'), 'en Level 2 must render .obu-cust-item buttons');
  assertNoMisleadingCopy(enDet022.innerHTML, 'CAB-022 Level 2 (en)');
  assert.equal(/demo/i.test(reconRoot.textContent), false, 'reconciliation screen (en) must contain zero user-facing Demo text');

  const enDet003A = reconRoot.querySelector('details[data-oub="PP-WP-CAB-003A"]');
  dom.toggleDetails(enDet003A, true);
  const enItem159412 = enDet003A.querySelector('.obu-cust-item[data-dbl-cust="159412"]');
  assert.ok(enItem159412, 'en 003A must render 159412 .obu-cust-item');
  dom.clickEl(enItem159412);
  assert.ok(reconModal.classList.contains('obu-cust-modal'));
  assertNoMisleadingCopy(reconModal.innerHTML, 'recon openCustomer(159412, en)');
  assertCleanCustomerModalHtml(reconModal.innerHTML, 'recon openCustomer(159412, en)');
  assert.equal(/demo/i.test(reconModal.textContent), false, 'openCustomer Modal (en) must contain zero user-facing Demo text');
  assert.equal(reconModal.querySelectorAll('.obu-stat-grid .obu-stat-card').length, 4);
  const enTabs = reconModal.querySelectorAll('.obu-customer > .dbl-tabs > [data-dbl-tab]');
  assert.deepEqual(enTabs.map(b => b.dataset.dblTab), ['overview', 'invoices', 'history', 'meters']);
  const enOvDts = reconModal.querySelectorAll('[data-pane="overview"] .obu-info-list .obu-info-row dt').map(x => x.textContent.trim());
  const fEn2 = enOvDts.indexOf('Feeder');
  const trEn2 = enOvDts.indexOf('Transformer');
  const cabEn2 = enOvDts.indexOf('Cabin');
  const gEn2 = enOvDts.indexOf('Gate');
  assert.ok(fEn2 >= 0 && trEn2 > fEn2 && cabEn2 > trEn2 && gEn2 > cabEn2, 'en overview pane must order Feeder -> Transformer -> Cabin -> Gate');
  dom.clickEl(enTabs[1]);
  assert.deepEqual(
    reconModal.querySelectorAll('[data-pane="invoices"] thead th').map(th => th.textContent.trim()),
    ['Bill month', 'Invoice no.', 'Reading cycle', 'Meter', 'kWh', 'kVar', 'Status']
  );

  dom.clickEl(reconRoot.querySelector('[data-oub-detail="PP-WP-CAB-003A"]'));
  assert.ok(reconModal.textContent.includes('Readings and invoices'));
  assert.ok(reconModal.textContent.includes('Meters and EDC CHECK'));
  assert.ok(reconModal.textContent.includes('ELMS · Mapping'));
  assert.ok(reconModal.textContent.includes('Cabin info'));
  assertNoMisleadingCopy(reconModal.innerHTML, 'Cabin Detail Modal (en)');
  assert.equal(/demo/i.test(reconModal.textContent), false, 'Cabin Detail Modal (en) must contain zero user-facing Demo text');

  const gridSrc = fs.readFileSync(require.resolve('../js/components/dst-grid.js'), 'utf8');
  const gridContext = {
    DstGridDoc: { cab: [], lbs: [], gs: [], paths: [], idle: [], fd: [] },
    DstData: {},
    DstLbp: { DP: { gs: [], src: [], updated: '2026-12-01', by: '' }, LAST: '2026-12', months: () => [], upTo: () => null },
    i18n: { L: (km, en) => en },
    UI: {
      esc: s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])),
      icon: () => '',
      num: n => String(n),
      monthLabel: m => m,
    },
    Access: { canRoute: () => false },
    DstBilling: {
      hasData: () => true,
      latestMonth: () => '2026-12',
      getCabins: ({ month }) => [{
        cabin: { id: 'CAB-1', code: '003A', branchId: 'PP-WP' },
        branch: { nameKm: 'សាខាវត្តភ្នំ', nameEn: 'Wat Phnom Branch' },
        month,
        billed: 600,
      }],
      getCustomers: () => [
        { cabin: { id: 'CAB-1' }, customer: { id: 'C-1', nameKm: 'អតិថិជន ១', nameEn: 'Customer 1' }, kwh: 100 },
        { cabin: { id: 'CAB-1' }, customer: { id: 'C-1', nameKm: 'អតិថិជន ១', nameEn: 'Customer 1' }, kwh: 50 },
        { cabin: { id: 'CAB-1' }, customer: { id: 'C-2', nameKm: 'អតិថិជន ២', nameEn: 'Customer 2' }, kwh: 300 },
        { cabin: { id: 'CAB-1' }, customer: { id: 'C-3', nameKm: 'អតិថិជន ៣', nameEn: '<img src=x onerror=alert(1)>' }, kwh: 150 },
      ],
    },
  };
  const gridMock = vm.runInNewContext(gridSrc + '\nDstGrid', gridContext);
  const billingGroups = gridMock.billingGroups();
  assert.equal(billingGroups.month, '2026-12', 'cabin/customer view must use the latest Billing month');
  assert.equal(billingGroups.rows[0].customers.length, 3, 'customer installations must be grouped by unique customer');
  assert.equal(billingGroups.rows[0].customers.find(c => c.id === 'C-1').kwh, 150, 'customer kWh must aggregate across installations');
  assert.equal(billingGroups.rows[0].preview.length, 2, 'cabin preview must show at most two customer homes');
  assert.equal(billingGroups.rows[0].moreCount, 1, 'cabin preview must signal additional customers');
  const gridHtml = gridMock.html();
  const stageStart = gridHtml.indexOf('<div class="gg-stage"');
  const panelStart = gridHtml.indexOf('<section id="dg-billing-panel"');
  assert.ok(panelStart >= 0 && stageStart > panelStart, 'Billing panel must stay outside the map stage so it does not cover the map');
  assert.match(gridHtml, /<section id="dg-billing-panel" class="dg-billing-panel" hidden>/, 'Billing panel must be hidden until requested');
  assert.match(gridHtml, /data-dg-billing-toggle aria-expanded="false"/, 'Billing toolbar toggle must initially report the hidden panel');
  assert.match(gridHtml, /not mapped to DP plan locations or included in official Loss totals/, 'panel must disclose that Billing is neither geographically mapped nor part of official Loss totals');
  const cabinMarkup = gridHtml.match(/<details class="dg-billing-cabin"[\s\S]*?<\/details>/)?.[0] || '';
  const cabinSummary = cabinMarkup.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || '';
  assert.equal((cabinSummary.match(/class="dg-billing-home"/g) || []).length, 2, 'cabin summary must render no more than two customer-home previews');
  assert.equal((cabinMarkup.match(/class="dg-billing-customer"/g) || []).length, 3, 'expansion must include every unique customer');
  assert.match(cabinMarkup, /ID C-1[\s\S]*?150 kWh/, 'expanded customers must show customer IDs and aggregated billed kWh');
  assert.match(cabinMarkup, /ID C-2[\s\S]*?300 kWh/, 'expanded customers must retain each customer billed kWh');
  assert.match(gridHtml, /&lt;img src=x onerror=alert\(1\)&gt;/, 'dynamic Billing names must be HTML-escaped');

  gridContext.DstBilling.hasData = () => false;
  const emptyGridHtml = gridMock.html();
  assert.match(emptyGridHtml, /Billing has not been synced/, 'Billing panel must provide an unsynced empty state');
  assert.doesNotMatch(emptyGridHtml, /href="#\/dst\/billing\/sync"/, 'sync link must be omitted when routing is not permitted');
  gridContext.Access.canRoute = () => true;
  assert.match(gridMock.html(), /href="#\/dst\/billing\/sync"/, 'sync link must appear when routing is permitted');

  console.log('Billing V10 real-data (500 customers) + kVar + ElmsPager + 3-level reconciliation checks passed');
}

main().catch(e => { console.error(e); process.exitCode = 1; });
