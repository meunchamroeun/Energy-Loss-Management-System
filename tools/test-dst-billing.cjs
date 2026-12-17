'use strict';
// Run with node tools/test-dst-billing.cjs. Uses no network or persistent storage.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = fs.readFileSync(require.resolve('../js/services/data-dst-billing.js'), 'utf8');
const original = require('../assets/demo/oone-billing.json');
const month = '2026-12';
function service(data, allowed = true) {
  const store = new Map();
  const localStorage = {
    getItem: key => store.get(key), setItem: (key,val) => store.set(key,val), removeItem: key => store.delete(key)
  };
  const ctx = { window: { localStorage }, Access: {canSyncDstBilling: () => allowed},
    setTimeout: cb => cb(), fetch: async () => ({ok:true, json: async () => data}) };
  return vm.runInNewContext(src + '\nDstBilling', ctx);
}
async function main() {
  const d = structuredClone(original);
  const b = service(d);
  assert.equal((await service(d,false).sync()).ok,false);
  assert.equal((await b.sync()).ok,true);
  assert.equal(b.counts().invoices,610);
  assert.equal((await b.sync()).entry.added,0);
  const [one,two,three] = b.compareLoss();
  assert.equal(one.difference,500);
  assert.equal(one.comparable,false);
  assert.equal(one.pct,null);
  assert.equal(two.difference,1800);
  assert.equal(two.gapDays,4);
  assert.equal(two.loss,null);
  assert.equal(three.difference,null);
  assert.equal(b.getMeterAssignments('IN-022',{from:'2026-11-02',to:'2026-11-30'}).length,2);
  assert.equal(b.getCustomerDetail('DEMO-C001','IN-001').consumption.at(-1).kwhBilled,426);
  b.resetDemo();
  await b.sync({datasets:['cabins']});
  assert.equal(b.compareLoss()[0].difference,null);
  assert.equal(b.compareLoss()[0].comparable,false);
  const x = d.invoices.find(i=>i.month===month && i.installationId==='IN-001');
  d.invoices = [x];
  d.installations = [d.installations[0]];
  const chk = d.demoCheckReadings[0];
  Object.assign(chk,{side:'lv',from:x.from,to:x.to,kwh:10000});
  Object.assign(d.networkMappings[0],{status:'verified',elmsCabinCode:'TEST',elmsTransformerCode:'TR1'});
  async function check(){
    const billing = service(d);
    assert.equal((await billing.sync()).ok,true);
    return billing.compareLoss()[0];
  }
  x.kwh=9500;
  assert.equal((await check()).pct,5);
  x.kwh=0;
  assert.equal((await check()).pct,100);
  x.kwh=11000;
  assert.equal((await check()).pct,-10);
  chk.kwh=0;
  assert.equal((await check()).pct,null);
  chk.kwh=10000;
  chk.to='2026-11-30';
  assert.equal((await check()).loss,null);
  chk.to=x.to;
  x.status='void';
  assert.equal((await check()).loss,null);
  x.status='issued';
  d.installations.push({...d.installations[0],id:'IN-X'});
  assert.equal((await check()).loss,null);
  b.resetDemo();
  await b.sync();
  assert.equal(b.getCustomers({q:'DEMO-C001'}).length,2);
  assert.equal(b.getCustomerDetail('DEMO-C001','IN-X').invoices.length,0);
  d.installations.pop();
  d.installationMappings=[{id:'p1',installationId:'IN-001',start:'2026-11-01',end:'2026-11-12',cabinId:'CAB-022'},
    {id:'p2',installationId:'IN-001',start:'2026-11-12',cabinId:'CAB-548'}];
  assert.equal((await check()).difference,null);
  assert((await check()).flags.includes('ambiguous_placement'));
  x.to='2026-11-11';
  x.kwh=400;
  d.invoices.push({...x,id:'TEST-SPLIT',from:'2026-11-12',to:'2026-12-01',kwh:600});
  const split = service(d);
  await split.sync();
  assert.equal(split.getBilledEnergy({month,cabinId:'CAB-022'}),400);
  assert.equal(split.getBilledEnergy({month,cabinId:'CAB-548'}),600);
  // Finding 7: missing cabin & empty month return null (never coerced to 0)
  assert.equal(split.getBilledEnergy({month,cabinId:'CAB-999'}),null);
  assert.equal(split.getBilledEnergy({month:'2025-01',cabinId:'CAB-022'}),null);

  // Finding 1: branch-scoped sync isolates all child datasets (including single-dataset pulls)
  const multi = structuredClone(original);
  const pfx = id => id ? 'OTHER-' + id : id;
  multi.branches.push({ ...multi.branches[0], id: 'PP-OTHER', code: 'PP-OTHER' });
  multi.cabins.push(...original.cabins.map(c => ({ ...c, id: pfx(c.id), code: pfx(c.code), branchId: 'PP-OTHER' })));
  multi.gates.push(...original.gates.map(g => ({ ...g, id: pfx(g.id), cabinId: pfx(g.cabinId) })));
  multi.customers.push(...original.customers.map(c => ({ ...c, id: pfx(c.id), branchId: 'PP-OTHER' })));
  multi.installations.push(...original.installations.map(i => ({ ...i, id: pfx(i.id), customerId: pfx(i.customerId), cabinId: i.cabinId ? pfx(i.cabinId) : null, gateId: i.gateId ? pfx(i.gateId) : null })));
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
  assert(snapData.installations.some(i => i.cabinId == null), 'unassigned PP-WP installation must stay reviewable');
  assert(scoped.getMappingIssues().every(x => x.id !== undefined), 'no undefined cabin codes in mapping issues');
  // Single-dataset branch pull must also filter membership using full source IDs
  const invOnly = service(multi);
  assert.equal((await invOnly.sync({ branch: 'PP-WP', datasets: ['invoices'] })).ok, true);
  assert.equal(invOnly.getSnapshot().data.invoices.some(i => String(i.id).startsWith('OTHER-')), false);
  assert.equal(invOnly.getSnapshot().data.invoices.length, 610);
  // Pulling one dataset preserves earlier snapshot collections
  const prevCabins = scoped.counts().cabins;
  assert.equal((await scoped.sync({ branch: 'PP-WP', datasets: ['invoices'] })).ok, true);
  assert.equal(scoped.counts().cabins, prevCabins);

  // Finding 2: counts().mapped counts distinct customers in cabins (never exceeds customers on multi-IN)
  const multiIn = structuredClone(original);
  multiIn.installations.push({ ...multiIn.installations[0], id: 'IN-MULTI-2' });
  const mSvc = service(multiIn);
  await mSvc.sync();
  assert(mSvc.counts().mapped <= mSvc.counts().customers, 'mapped customers must not exceed total customers');
  assert(mSvc.counts().customers - mSvc.counts().mapped >= 0, 'unmapped count must never be negative');

  // Finding 4: getConsumption returns null when kwhBilled is missing (never 0 or partial sum)
  const missCons = structuredClone(original);
  missCons.consumption.push({ id: 'CS-NULL-1', customerId: 'DEMO-C001', installationId: 'IN-001', month: '2026-01', kwhBilled: null });
  missCons.consumption.push({ id: 'CS-NULL-2', customerId: 'DEMO-C001', installationId: 'IN-001', month: '2026-12', kwhBilled: null });
  const cSvc = service(missCons);
  await cSvc.sync();
  const series = cSvc.getConsumption({ customerId: 'DEMO-C001', year: '2026' }).series;
  assert.equal(series[0], null, 'month with null kwhBilled must be null, not 0');
  assert.equal(series[11], null, 'month with partial finite + null kwhBilled must be null, not partial sum');

  // Finding 6: getMeterAssignments tolerates assignment without start date
  const noStart = structuredClone(original);
  noStart.meterAssignments.push({ id: 'MA-NO-START', meterId: 'M-001', installationId: 'IN-001' });
  const nsSvc = service(noStart);
  await nsSvc.sync();
  assert(nsSvc.getMeterAssignments('IN-001').length >= 1);
  assert(Array.isArray(nsSvc.compareLoss()));

  const before = b.counts().customers;
  delete d.customers;
  assert.equal((await b.sync()).ok,false);
  assert.equal(b.counts().customers,before);
  console.log('Billing V2 checks passed');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
