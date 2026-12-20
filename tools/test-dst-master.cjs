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
    cabinWhy: k => k.pct !== null ? '' : k.use
      ? 'Used ' + Math.round(k.use).toLocaleString('en-US') + ' kWh'
      : 'No EDC Check energy in the letter · loss % cannot be computed',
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

// 5. Inspections: L1442-6 kwh is '' (not customer consumption 28,648) — both with DstData.cabinWhy and fallback without cabinWhy
const insp6 = M.list('insp').find(x => x.id === 'L1442-6');
assert.equal(insp6.kwh, '');
assert.ok(insp6.detail.includes('28,648'));

const noWhyDb = {};
const noWhyCtx = {
  ...ctx,
  Storage: {
    get: key => structuredClone(noWhyDb[key]),
    set(key, value) { noWhyDb[key] = structuredClone(value); return true; },
    remove(key) { delete noWhyDb[key]; },
    batch(fn) { return fn(); },
  },
  DstData: {
    LETTER_1442: structuredClone(ctx.DstData.LETTER_1442),
    CABIN_HIST: { P548: [], K022: [] },
  },
};
const MNoWhy = vm.runInNewContext(
  fs.readFileSync(require.resolve('../js/services/data-dst-master.js'), 'utf8') + '\nDstMaster',
  noWhyCtx
);
const insp6Fallback = MNoWhy.list('insp').find(x => x.id === 'L1442-6');
assert.equal(insp6Fallback.kwh, '');
assert.ok(insp6Fallback.detail.includes('28,648'));

// 6. Oone Billing integration & screen checks (real official datasets + v10 oone-billing.json)
const billingSrc = fs.readFileSync(require.resolve('../js/services/data-dst-billing.js'), 'utf8');
const billingData = require('../assets/demo/oone-billing.json');

function makeBilling(data) {
  const store = new Map();
  const localStorage = {
    getItem: k => store.get(k),
    setItem: (k, v) => store.set(k, v),
    removeItem: k => store.delete(k),
  };
  return vm.runInNewContext(billingSrc + '\nDstBilling', {
    window: { localStorage },
    Access: { canSyncDstBilling: () => true },
    setTimeout: cb => cb(),
    fetch: async () => ({ ok: true, json: async () => data }),
  });
}

function visibleText(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

async function runIntegrationAndScreenTests() {
  const MONTHS_KM = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const KH = '០១២៣៤៥៦៧៨៩';
  const khD = s => String(s).replace(/[0-9]/g, d => KH[d]);
  const esc = s => String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const num = (v, dec = 0) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)))
    ? '—'
    : Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const unsyncedBilling = makeBilling(structuredClone(billingData));
  const syncedBilling = makeBilling(structuredClone(billingData));
  assert.equal((await syncedBilling.sync()).ok, true);

  let storageWrites = 0;
  let countWrites = false;
  const fullDb = {};
  const dict = {};
  let curMonth = '2026-12';
  let curLang = 'km';
  const infoButton = {};
  let infoDialog;
  const contentEl = {
    innerHTML: '',
    querySelector: selector => selector === '#dm-info-btn' && contentEl.innerHTML.includes('id="dm-info-btn"') ? infoButton : null,
    querySelectorAll: () => [],
  };

  const fullCtx = {
    document: { getElementById: id => (id === 'content' ? contentEl : null) },
    i18n: {
      L: (km, en) => (curLang === 'km' ? (km || en) : (en || km)),
      t: k => {
        const entry = dict[k];
        if (entry && typeof entry === 'object') return entry[curLang] || entry.km || entry.en || k;
        return entry || k;
      },
      add: obj => Object.assign(dict, obj),
      isKhmer: () => curLang === 'km',
    },
    Access: {
      isAdmin: () => true,
      role: () => ({ role: 'admin' }),
      me: () => ({ name: 'Tester' }),
      province: () => '',
      canEditPlan: () => true,
      canRoute: () => true,
    },
    Storage: {
      get: key => structuredClone(fullDb[key]),
      set(key, value) {
        if (countWrites) storageWrites++;
        fullDb[key] = structuredClone(value);
        return true;
      },
      remove(key) {
        if (countWrites) storageWrites++;
        delete fullDb[key];
      },
      batch(fn) { return fn(); },
    },
    DataService: {
      MONTHS: ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'],
      OPEN_MONTH: '2026-10',
      getMonth: () => curMonth,
      setMonth: m => { curMonth = m; },
      logAudit() {},
    },
    SetupData: {
      plans: () => ({ edc: 5.60, pp: 5.58, provinces: [] }),
      thresholds: () => [{ key: 'dst_fd', pct: 4 }, { key: 'dst_cab', pct: 5 }],
      setPlan() {},
      units: () => [{ ab: 'PP', km: 'ភ្នំពេញ', en: 'Phnom Penh' }],
    },
    TrnData: {
      feederE: () => [],
    },
    Chart: {
      line() {},
      bar() {},
      miniDonut() {},
    },
    Router: { go() {}, reload() {} },
    Sidebar: {
      PAGES: [
        { route: '/dst/master', dstKind: 'unit' },
        { route: '/dst/master/feeder', dstKind: 'feeder' },
        { route: '/dst/master/cabin', dstKind: 'cabin' },
        { route: '/dst/master/plan', dstKind: 'plan' },
      ],
      groupItems: () => [],
      findItem: r => ({ label: r }),
    },
    UI: {
      num,
      esc,
      kwh: (v, dec = 0) => num(v, dec),
      mwh: (v, dec = 1) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : num(v / 1e3, dec)),
      pct: (v, dec = 2) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : num(v, dec) + '%'),
      icon: () => '',
      noData: () => '—',
      sampleBadge: () => '',
      studyBadge: () => '',
      status: s => `<span>${s}</span>`,
      lossValue: text => text,
      lossPct: v => v === null ? '—' : num(v, 2) + '%',
      titleFor: p => p,
      monthLabel: (m, short = false) => {
        if (!m || !/^\d{4}-\d{2}$/.test(m)) return m || '';
        const [y, mo] = m.split('-').map(Number);
        return curLang === 'km'
          ? MONTHS_KM[mo - 1] + (short ? '' : ' ' + khD(y))
          : MONTHS_EN[mo - 1] + (short ? '' : ' ' + y);
      },
      pageHeader: ({ title = '', sub = '', actions = '' }) => `<div class="page-header"><h1>${title}</h1><p>${sub}</p>${actions}</div>`,
      card: ({ title = '', sub = '', right = '', body = '', cls = '' }) => `<div class="card ${cls}"><div class="card-header"><div class="card-title">${title}</div><div class="card-sub">${sub}</div>${right}</div><div class="card-body">${body}</div></div>`,
      kpi: ({ label = '', value = '', sub = '', status = '' }) => `<div class="kpi-card elms-kpi"><div>${label}</div><div>${value}</div><div>${sub}</div><div>${status}</div></div>`,
      table: (cols, rows, opts = {}) => {
        const th = cols.map(c => `<th>${c.label || ''}</th>`).join('');
        const tr = rows.length
          ? rows.map(r => {
              const cells = Array.isArray(r) ? r : r.cells;
              return `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
            }).join('')
          : `<tr><td colspan="${cols.length}">${opts.empty || ''}</td></tr>`;
        return `<table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
      },
      detailModal(options) { infoDialog = options; },
      bindPage() {},
      pinList() {},
    },
    DstBilling: unsyncedBilling,
  };

  const loadInto = (relPath, exportName) => {
    const src = fs.readFileSync(require.resolve(relPath), 'utf8');
    fullCtx[exportName] = vm.runInNewContext(`${src}\n${exportName}`, fullCtx);
  };

  loadInto('../js/services/data-dst-lbp.js', 'DstLbp');
  loadInto('../js/services/data-dst-grid.js', 'DstGridDoc');
  loadInto('../js/services/data-dst-dp-text.js', 'DstDpText');
  loadInto('../js/services/data-trn-grid.js', 'TrnGridDoc');
  loadInto('../js/services/data-distribution.js', 'DstData');
  loadInto('../js/services/data-dst-master.js', 'DstMaster');
  loadInto('../js/screens/dst-master.js', 'DstMasterScreen');
  loadInto('../js/screens/distribution.js', 'DistributionScreen');

  // Seed official records before counting read-only writes
  const officialUnits = fullCtx.DstMaster.list('unit');
  const officialFeeders = fullCtx.DstMaster.list('feeder');
  const officialCabins = fullCtx.DstMaster.list('cabin');
  assert.equal(officialUnits.length, 28, 'official LBP units must be 28');
  assert.equal(officialFeeders.length, 152, 'official DP feeders must be 152');
  assert.equal(officialCabins.length, 5066, 'official DP + L1442 + K022 cabins must be 5,066');
  const cabinSnapshotBefore = JSON.stringify(officialCabins);

  // Unsynced checks
  countWrites = true;
  assert.equal(fullCtx.DstMaster.billingOverview('2026-11').hasData, false);
  assert.equal(fullCtx.DstData.billingPreview('2026-11').hasData, false);
  assert.equal(storageWrites, 0, 'unsynced billingOverview must not write Storage');

  // Synced DstMaster.billingOverview('2026-11') and '2026-12' fallback
  fullCtx.DstBilling = syncedBilling;
  storageWrites = 0;
  const ovNov = fullCtx.DstMaster.billingOverview('2026-11');
  const ovDec = fullCtx.DstMaster.billingOverview('2026-12');
  assert.equal(storageWrites, 0, 'billingOverview must never write Storage');
  assert.equal(JSON.stringify(fullCtx.DstMaster.list('cabin')), cabinSnapshotBefore, 'billingOverview must never mutate DstMaster.list(cabin)');
  for (const ov of [ovNov, ovDec]) {
    assert.equal(ov.hasData, true);
    assert.equal(ov.month, '2026-11');
    assert.equal(ov.branches, 5);
    assert.equal(ov.cabins, 55);
    assert.equal(ov.gates, 115);
    assert.equal(ov.customers, 500);
    assert.equal(ov.verifiedMappings, 0);
    assert.equal(ov.totalCheck, 375575);
    assert.equal(ov.matchedBilled, 224768);
    assert.equal(ov.totalBilled, 597803);
    assert.equal(ov.preliminaryDiff, 150807);
    assert.ok(Math.abs(ov.preliminaryPct - (150807 / 375575) * 100) < 1e-9);
    assert.equal(ov.preliminary, true);
    assert.equal(ov.labelKm, 'គម្លាតបឋម');
  }
  assert.equal(ovNov.fallback, false);
  assert.equal(ovDec.fallback, true);

  // Synced DstData.billingPreview('2026-11') and '2026-12' fallback
  const pvNov = fullCtx.DstData.billingPreview('2026-11');
  const pvDec = fullCtx.DstData.billingPreview('2026-12');
  for (const pv of [pvNov, pvDec]) {
    assert.equal(pv.hasData, true);
    assert.equal(pv.month, '2026-11');
    assert.equal(pv.counts.branches, 5);
    assert.equal(pv.counts.cabins, 55);
    assert.equal(pv.counts.gates, 115);
    assert.equal(pv.counts.customers, 500);
    assert.equal(pv.counts.verifiedMappings, 0);
    assert.equal(pv.totals.check, 375575);
    assert.equal(pv.totals.matchedBilled, 224768);
    assert.equal(pv.totals.totalBilled, 597803);
    assert.equal(pv.totals.difference, 150807);
    assert.ok(Math.abs(pv.totals.differencePct - (150807 / 375575) * 100) < 1e-9);
  }
  assert.equal(pvNov.fallback, false);
  assert.equal(pvDec.fallback, true);

  // Zero-matched-row null invariant on both billingOverview and billingPreview
  const zeroMatchData = structuredClone(billingData);
  zeroMatchData.meta.lossMonth = '2026-12';
  zeroMatchData.demoCheckReadings = [];
  const zeroMatchBilling = makeBilling(zeroMatchData);
  assert.equal((await zeroMatchBilling.sync()).ok, true);
  fullCtx.DstBilling = zeroMatchBilling;
  const ovZero = fullCtx.DstMaster.billingOverview('2026-12');
  const pvZero = fullCtx.DstData.billingPreview('2026-12');
  assert.equal(ovZero.totalCheck, null);
  assert.equal(ovZero.matchedBilled, null);
  assert.equal(ovZero.preliminaryDiff, null);
  assert.equal(ovZero.preliminaryPct, null);
  assert.equal(ovZero.totalBilled, null);
  assert.equal(pvZero.totals.check, null);
  assert.equal(pvZero.totals.matchedBilled, null);
  assert.equal(pvZero.totals.difference, null);
  assert.equal(pvZero.totals.differencePct, null);
  assert.equal(pvZero.totals.totalBilled, null);

  // Restore full syncedBilling for screen mount checks
  fullCtx.DstBilling = syncedBilling;

  // DstMasterScreen.mount: official counts + isolated read-only Oone Billing card + zero "Demo" / surrogate copy
  for (const route of ['/dst/master', '/dst/master/cabin']) {
    fullCtx.DstMasterScreen.mount({}, route);
    const html = contentEl.innerHTML;
    assert.equal(/demo/i.test(visibleText(html)), false, `${route} user-facing text must not contain "Demo"`);
    assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(visibleText(html)), false, `${route} must not contain surrogate-name copy`);
    assert.ok(html.includes('>28<'), `${route} must show 28 official units`);
    assert.ok(html.includes('>152<'), `${route} must show 152 official feeders`);
    assert.ok(html.includes('>5066<'), `${route} must show 5066 official cabins KPI`);
    if (route === '/dst/master/cabin') {
      assert.ok(html.includes('5,066'), `${route} pager must show 5,066 official cabins`);
    }
    assert.ok(html.includes('គម្លាតបឋម'), `${route} must label Oone Billing as គម្លាតបឋម`);
    assert.ok(html.includes('វិច្ឆិកា ២០២៦'), `${route} must label effective month វិច្ឆិកា ២០២៦`);
    assert.ok(html.includes('375,575') && html.includes('224,768') && html.includes('150,807'));
  }

  // Help is opened on demand. It should never become the first searchable or exportable table.
  for (const lang of ['km', 'en']) {
    curLang = lang;
    for (const { route } of fullCtx.Sidebar.PAGES) {
      infoDialog = null;
      infoButton.onclick = null;
      fullCtx.DstMasterScreen.mount({}, route);
      const html = contentEl.innerHTML;
      assert.equal(/demo/i.test(visibleText(html)), false, `${route} ${lang} must not contain "Demo"`);
      assert.equal(infoDialog, null);
      assert.equal(html.includes('dm-chain'), false);
      assert.equal(html.includes('dm-src'), false);
      assert.equal((html.match(/id="dm-info-btn"/g) || []).length, 1);
      assert.equal(typeof infoButton.onclick, 'function');
      infoButton.onclick();
      assert.equal(infoDialog.trigger, infoButton);
      assert.equal(infoDialog.id, lang === 'km' ? 'អំពីផ្ទាំងនេះ' : 'About this tab');
      assert.equal(infoDialog.sections.length, 3);
      const [network, sources, permissions] = infoDialog.sections;
      const steps = [...network.html.matchAll(/<span class="dm-step[^"]*"[^>]*>([^<]+)<\/span>/g)].map(m => m[1]);
      assert.deepEqual(steps, lang === 'km'
        ? ['អនុស្ថានីយ៍ (GS)', 'ទ្វារចរន្ត 22 kV', 'ត្រង់ស្វូ', 'កាប៊ីន', 'អតិថិជន']
        : ['Substation (GS)', 'Feeder 22 kV', 'Transformer', 'Cabin', 'Customer'], `${route} ${lang} hierarchy`);
      assert.doesNotMatch(network.html, /GIS/i);
      assert.match(network.html, /mapping/i);
      assert.match(sources.html, /P548/);
      assert.match(sources.html, /Oone Billing/);
      assert.ok(visibleText(permissions.html).trim());
      assert.equal(contentEl.innerHTML, html, 'Opening help leaves the list unchanged');
    }
  }
  curLang = 'km';

  // DistributionScreen.mount: /dst/feeders, /dst/cabin, /dst/period, /dst/check (falling back from 2026-12 to វិច្ឆិកា ២០២៦)
  curMonth = '2026-12';
  for (const route of ['/dst/feeders', '/dst/cabin', '/dst/period', '/dst/check']) {
    curLang = 'km';
    fullCtx.DistributionScreen.mount({}, route);
    const htmlKm = contentEl.innerHTML;
    const textKm = visibleText(htmlKm);
    assert.equal(/demo/i.test(textKm), false, `${route} user-facing text must not contain "Demo"`);
    assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(textKm), false, `${route} must not contain surrogate-name copy`);
    assert.equal(/កាប៊ីន\s*\/\s*ត្រង់ស្វូ|cabin\s*\/\s*transformer/i.test(textKm), false, `${route} km must not contain old cabin / transformer copy`);
    const subKm = (htmlKm.match(/<div class="page-header">[\s\S]*?<p>([\s\S]*?)<\/p>/) || [])[1] || '';
    const trIdxKm = subKm.indexOf('ត្រង់ស្វូ');
    const cabIdxKm = subKm.indexOf('កាប៊ីន');
    assert.ok(trIdxKm >= 0 && cabIdxKm > trIdxKm, `${route} km dst_sub must place ត្រង់ស្វូ before កាប៊ីន`);
    if (route === '/dst/feeders') {
      const treeKm = (htmlKm.match(/<div class="net-tree">[\s\S]*?<\/div>\s*<div class="st-legend"/) || [])[0] || '';
      assert.ok(treeKm.includes('net-tr') && treeKm.includes('net-cabins'), '/dst/feeders km .net-tree must include transformer and cabin nodes');
      assert.ok(treeKm.indexOf('net-tr') < treeKm.indexOf('net-cabins'), '/dst/feeders km .net-tree must render ត្រង់ស្វូ before កាប៊ីន');
      assert.ok(treeKm.indexOf('ត្រង់ស្វូ') >= 0 && treeKm.indexOf('ត្រង់ស្វូ') < treeKm.indexOf('net-cabins'), '/dst/feeders km .net-tree text must put ត្រង់ស្វូ before cabins');
    } else {
      assert.ok(htmlKm.includes('គម្លាតបឋម'), `${route} must show គម្លាតបឋម card`);
      assert.ok(htmlKm.includes('វិច្ឆិកា ២០២៦'), `${route} must explicitly label effective month វិច្ឆិកា ២០២៦`);
      assert.ok(htmlKm.includes('375,575') && htmlKm.includes('224,768') && htmlKm.includes('150,807'));
      if (route === '/dst/cabin') {
        assert.ok(htmlKm.includes('d-hcab') && htmlKm.includes('003A'), 'Show synced Billing history');
        assert.doesNotMatch(htmlKm, /P548|K022|PS08‑1 PS08|១៤៤២|LETTER_1442/);
      }
    }

    curLang = 'en';
    fullCtx.DistributionScreen.mount({}, route);
    const htmlEn = contentEl.innerHTML;
    const textEn = visibleText(htmlEn);
    assert.equal(/demo/i.test(textEn), false, `${route} en user-facing text must not contain "Demo"`);
    assert.equal(/កាប៊ីន\s*\/\s*ត្រង់ស្វូ|cabin\s*\/\s*transformer/i.test(textEn), false, `${route} en must not contain old cabin / transformer copy`);
    const subEn = (htmlEn.match(/<div class="page-header">[\s\S]*?<p>([\s\S]*?)<\/p>/) || [])[1] || '';
    const trIdxEn = subEn.toLowerCase().indexOf('transformer');
    const cabIdxEn = subEn.toLowerCase().indexOf('cabin');
    assert.ok(trIdxEn >= 0 && cabIdxEn > trIdxEn, `${route} en dst_sub must place transformer before cabin`);
    if (route === '/dst/feeders') {
      const treeEn = (htmlEn.match(/<div class="net-tree">[\s\S]*?<\/div>\s*<div class="st-legend"/) || [])[0] || '';
      assert.ok(treeEn.indexOf('net-tr') >= 0 && treeEn.indexOf('net-tr') < treeEn.indexOf('net-cabins'), '/dst/feeders en .net-tree must render Transformer before Cabin');
      assert.ok(treeEn.indexOf('Transformer') >= 0 && treeEn.indexOf('Transformer') < treeEn.indexOf('net-cabins'), '/dst/feeders en .net-tree text must put Transformer before cabins');
    }
  }
  curLang = 'km';

  console.log('Distribution master document-backed validation and Oone Billing read-only checks passed');
}

runIntegrationAndScreenTests().catch(e => { console.error(e); process.exitCode = 1; });
