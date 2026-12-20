'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const service = require.resolve('../js/services/dst-loss.js');
const billingSrc = fs.readFileSync(require.resolve('../js/services/data-dst-billing.js'), 'utf8');
const billingData = require('../assets/demo/oone-billing.json');
const D = vm.runInNewContext(fs.readFileSync(service, 'utf8') + '\nDstLoss');
const cases = D.demo();
const [main, primary, secondary, shared, gap, unknown] = cases;
assert.equal(cases.filter(x => x.feeder === 'SIM-F01').length, 12);
for (const row of cases.filter(x => x.feeder === 'SIM-F01')) {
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
assert.equal(zero.status, 'pending');
assert.equal(zero.pct, 100);
assert(zero.flags.includes('zero_sales'));
const negative = D.calculateLVLoss({ ...t, lv: t.sales - 12 });
assert.equal(negative.status, 'pending');
assert.equal(negative.loss, -12);
assert(negative.pct < 0);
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

function makeScreen(billing, monthVal, lang = 'km') {
  const screenSrc = fs.readFileSync(require.resolve('../js/screens/dst-loss.js'), 'utf8');
  let curMonth = monthVal;
  let detailButtons = [];
  let modalCapture = null;
  const body = {
    innerHTML: '',
    querySelector: () => null,
    querySelectorAll: sel => {
      if (sel === '[data-detail]') {
        detailButtons = [...body.innerHTML.matchAll(/data-detail="(\d+)"/g)].map(m => ({
          dataset: { detail: m[1] },
          onclick: null,
        }));
        return detailButtons;
      }
      return [];
    },
  };
  const form = { innerHTML: '', onchange: null };
  const fc = { insertAdjacentHTML: () => {} };
  const dlv = { insertAdjacentHTML: () => {} };
  const root = {
    innerHTML: '',
    querySelector: sel => {
      if (sel === '.filter-bar .filter-controls') return fc;
      if (sel === '.dlv') return dlv;
      if (sel === '.dlv-filters') return form;
      if (sel === '.dlv-body') return body;
      return null;
    },
    querySelectorAll: () => [],
  };
  const MONTHS_KM = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const KH = '០១២៣៤៥៦៧៨៩';
  const khD = s => String(s).replace(/[0-9]/g, d => KH[d]);
  const esc = s => String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const num = (v, dec = 0) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)))
    ? '—'
    : Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const ctx = {
    document: { getElementById: () => root },
    DstLoss: D,
    DstBilling: billing,
    DstMaster: { list: () => [], cause: () => null, lab: (_, s) => s || '', INSP_STATUS: [] },
    SetupData: { thresholds: () => [{ key: 'dst_fd', pct: 4 }, { key: 'dst_cab', pct: 5 }] },
    DataService: { getMonth: () => curMonth, setMonth: m => { curMonth = m; } },
    Access: { canSyncDstBilling: () => true },
    Router: { go: () => {}, reload: () => {} },
    i18n: {
      L: (km, en) => (lang === 'km' ? (km || en) : (en || km)),
      t: k => k,
    },
    UI: {
      num,
      esc,
      icon: () => '',
      rankRows: (rows, empty) => rows.length ? rows.map(r => `<div class="fl-rank-row" data-detail="${r.key}"><span>${r.id}</span><span>${r.sub || ''}</span><span>${r.val}</span><span>${r.right || ''}</span></div>`).join('') : `<div class="empty-cell">${empty || ''}</div>`,
      attention: (items, empty) => items.length ? items.map(a => `<div class="fl-crit-item"${a.key ? ` data-detail="${a.key}"` : ''}><span>${a.id}</span><span class="badge badge-${a.sev || 'warning'}">${a.val}</span><div>${a.sub || ''}</div></div>`).join('') : `<div>${empty || ''}</div>`,
      monthLabel: m => {
        if (!m || !/^\d{4}-\d{2}$/.test(m)) return m || '';
        const [y, mo] = m.split('-').map(Number);
        return lang === 'km' ? `${MONTHS_KM[mo - 1]} ${khD(y)}` : `${MONTHS_EN[mo - 1]} ${y}`;
      },
      pageHeader: ({ title = '', sub = '', actions = '' }) => `<div class="page-header"><h1>${title}</h1><p>${sub}</p>${actions}</div><div class="filter-bar"><div class="filter-controls"></div></div>`,
      card: ({ title = '', sub = '', right = '', body: b = '', cls = '' }) => `<div class="card ${cls}"><div class="card-header"><div class="card-title">${title}</div><div class="card-sub">${sub}</div>${right}</div><div class="card-body">${b}</div></div>`,
      kpi: ({ label = '', value = '', sub = '', status = '' }) => `<div class="kpi-card elms-kpi"><div>${label}</div><div>${value}</div><div>${sub}</div><div>${status}</div></div>`,
      table: (cols, rows, opts = {}) => {
        const th = cols.map(c => `<th>${c.label || ''}</th>`).join('');
        const tr = rows.length
          ? rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')
          : `<tr><td colspan="${cols.length}">${opts.empty || ''}</td></tr>`;
        return `<table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
      },
      detailModal: opts => { modalCapture = opts; },
      bindPage: () => {},
      drawRings: () => {},
    },
    Sidebar: { findItem: path => ({ label: path.split('/').pop() }) },
  };
  const Screen = vm.runInNewContext(screenSrc + '\nDstLossScreen', ctx);
  return { Screen, root, body, form, getDetailButtons: () => detailButtons, getModal: () => modalCapture };
}

async function runBillingAndScreenTests() {
  // 1. Unsynced billing state
  const emptyBilling = makeBilling(structuredClone(billingData));
  const emptyModel = D.fromBilling(emptyBilling, '2026-11');
  assert.equal(emptyModel.hasData, false);
  assert.equal(emptyModel.overview.loss, null);
  assert.equal(emptyModel.overview.pct, null);
  assert.equal(emptyModel.overview.preliminaryCheck, null);
  assert.equal(emptyModel.overview.preliminaryBilled, null);
  assert.equal(emptyModel.overview.preliminaryDiff, null);
  assert.equal(emptyModel.overview.preliminaryPct, null);
  assert.equal(emptyModel.overview.totalBilled, null);
  assert.equal(emptyModel.mv.loss, null);
  assert.equal(emptyModel.lv.loss, null);

  // 2. Synced Oone Billing v10: 2026-11
  const billing = makeBilling(structuredClone(billingData));
  assert.equal((await billing.sync()).ok, true);

  const nov = D.fromBilling(billing, '2026-11');
  assert.equal(nov.hasData, true);
  assert.equal(nov.month, '2026-11');
  assert.equal(nov.overview.preliminaryCheck, 217141);
  assert.equal(nov.overview.preliminaryBilled, 221176);
  assert.equal(nov.overview.totalBilled, 597803);
  assert.equal(nov.overview.preliminaryDiff, -4035);
  assert.ok(Math.abs(nov.overview.preliminaryPct - (-4035 / 217141) * 100) < 1e-9);
  assert.equal(nov.overview.loss, null);
  assert.equal(nov.overview.pct, null);
  assert.equal(nov.overview.status, 'pending');
  assert.equal(nov.mv.status, 'pending');
  assert.equal(nov.mv.loss, null);
  assert.equal(nov.mv.pct, null);
  assert.equal(nov.lv.status, 'pending');
  assert.equal(nov.lv.loss, null);
  assert.equal(nov.lv.pct, null);
  // Each level reads its own slice of billing (MV tariffs U64/U65/U66 vs all other tariffs).
  assert.equal(nov.lv.preliminaryCheck, 134631);
  assert.equal(nov.lv.preliminaryBilled, 137313);
  assert.equal(nov.lv.preliminaryDiff, -2682);
  assert.equal(nov.lv.totalBilled, 190582);
  assert.equal(nov.mv.preliminaryCheck, 82510);
  assert.equal(nov.mv.preliminaryBilled, 83863);
  assert.equal(nov.mv.preliminaryDiff, -1353);
  assert.equal(nov.mv.totalBilled, 407221);
  // PP-WP-CAB-003A has partial billing (one of two installations billed): it is left out of the variance, not counted as loss.
  assert.equal(nov.levels.lv.rows.find(r => r.cabin.id === 'PP-WP-CAB-003A').excluded, true);
  assert.equal(nov.rows.find(r => r.cabin.id === 'PP-WP-CAB-003A').excluded, true);
  assert.equal(nov.mv.totalBilled + nov.lv.totalBilled, nov.overview.totalBilled, 'MV + LV billing must equal overview billing');
  assert.equal(nov.mv.preliminaryDiff + nov.lv.preliminaryDiff, nov.overview.preliminaryDiff, 'MV + LV variance must equal overview variance');
  assert.ok(nov.levels.mv.rows.every(r => r.levelInvoices > 0), 'MV tab lists only cabins with MV-tariff billing');
  assert.equal(nov.levels.mv.rows.find(r => r.levelBasis === 'mixed').levelCheck, null, 'mixed MV+LV cabin CHECK must not be attributed to one level');

  // Status filter 'verified' filters only detail rows while keeping KPIs and 12-month history intact
  const novVerified = D.fromBilling(billing, '2026-11', { status: 'verified' });
  assert.equal(novVerified.filteredRows.length, 0);
  assert.equal(novVerified.overview.preliminaryDiff, -4035);
  assert.equal(novVerified.history.length, 12);

  // 3. 2026-12 empty-check / no_edc_check zero-matched-row null invariant
  const dec = D.fromBilling(billing, '2026-12');
  assert.equal(dec.overview.preliminaryCheck, null);
  assert.equal(dec.overview.preliminaryBilled, null);
  assert.equal(dec.overview.preliminaryDiff, null);
  assert.equal(dec.overview.preliminaryPct, null);
  assert.equal(dec.overview.totalBilled, null);
  assert.equal(dec.lv.preliminaryCheck, null);
  assert.equal(dec.lv.preliminaryBilled, null);
  assert.equal(dec.lv.preliminaryDiff, null);
  assert.equal(dec.lv.preliminaryPct, null);
  assert.equal(dec.lv.totalBilled, null);

  // 4. PP-OBK-CAB-661 (check: 0, billed: 0) zero-matched-row null invariant
  const cab661 = D.fromBilling(billing, '2026-11', { cabin: 'PP-OBK-CAB-661' });
  assert.equal(cab661.overview.preliminaryCheck, null);
  assert.equal(cab661.overview.preliminaryBilled, null);
  assert.equal(cab661.overview.preliminaryDiff, null);
  assert.equal(cab661.overview.preliminaryPct, null);
  assert.equal(cab661.overview.totalBilled, 0);

  // 5. DstLossScreen.mount: unsynced empty state
  const unsyncedScr = makeScreen(emptyBilling, '2026-11', 'km');
  unsyncedScr.Screen.mount({}, '/dst/loss/overview');
  assert.ok(unsyncedScr.body.innerHTML.includes('មិនមានទិន្នន័យ'));
  assert.equal(unsyncedScr.body.innerHTML.includes('/dst/billing/sync'), false);
  assert.equal(unsyncedScr.body.innerHTML.includes('<button'), false);
  assert.equal(/demo/i.test(visibleText(unsyncedScr.root.innerHTML + unsyncedScr.body.innerHTML)), false);

  // 6. DstLossScreen.mount: synced 2026-11 across /dst/loss/overview, /dst/loss/mv, /dst/loss/lv
  const lossScreenSrc = fs.readFileSync(require.resolve('../js/screens/dst-loss.js'), 'utf8');
  assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(lossScreenSrc), false, 'dst-loss.js must remove surrogate-name copy');
  for (const route of ['/dst/loss/overview', '/dst/loss/mv', '/dst/loss/lv']) {
    const scr = makeScreen(billing, '2026-11', 'km');
    scr.Screen.mount({}, route);
    const fullHtml = scr.root.innerHTML + scr.form.innerHTML + scr.body.innerHTML;
    const textKm = visibleText(fullHtml);
    assert.equal(/demo/i.test(textKm), false, `user-facing UI on ${route} must not contain "Demo"`);
    assert.equal(/ឈ្មោះជាឈ្មោះជំនួស|ជាតម្លៃជំនួស|ឈ្មោះជំនួស/.test(textKm), false, `user-facing UI on ${route} must not contain surrogate-name copy`);
    assert.equal(/កាប៊ីន\s*\/\s*ត្រង់ស្វូ|cabin\s*\/\s*transformer|កាប៊ីន\s*→\s*ត្រង់ស្វូ|Cabin\s*→\s*Transformer/i.test(textKm), false, `${route} km must not contain old cabin/transformer copy`);
    assert.equal((scr.body.innerHTML.match(/data-dlv-kpi="/g) || []).length, 3, `${route} must render all three level KPIs`);
    assert.equal((scr.body.innerHTML.match(/data-dlv-tab="/g) || []).length, 3, `${route} must render the level tab strip`);
    assert.ok(scr.body.innerHTML.includes(`data-dlv-tab="${route}"`) && /class="view-btn active"[^>]*data-dlv-tab="([^"]+)"/.exec(scr.body.innerHTML)[1] === route, `${route} tab must be active`);
    assert.equal(textKm.includes('ពេលប្រើ រូបមន្ត និងទិន្នន័យត្រូវការ'), false, `${route} km must not render the explanatory panel`);
    assert.equal(textKm.includes('សញ្ញា «—» សម្រាប់ Loss'), false, `${route} km must not render the dash explanation`);
    if (route === '/dst/loss/overview') {
      assert.ok(fullHtml.includes('អនុស្ថានីយ៍ (GS) → ទ្វារចរន្ត 22 kV → ត្រង់ស្វូ → កាប៊ីន → អតិថិជន'));
      assert.ok(textKm.includes('គម្លាត EDC CHECK − Billing'), 'overview km title must name the actual boundary');
      assert.ok(textKm.includes('គម្លាតបឋមមិនមែនជា Loss ផ្លូវការទេ'));
      assert.ok(textKm.includes('បញ្ហាទិន្នន័យដែលប៉ះពាល់ Loss'));
      assert.ok(textKm.includes('-4,035'));
    } else if (route === '/dst/loss/mv') {
      assert.ok(textKm.includes('EDC CHECK (MV) − Billing អតិថិជន MV'), 'MV km must name its measured boundary');
      assert.ok(textKm.includes('តុល្យភាពថាមពលខាង MV'));
      assert.ok(textKm.includes('407,221'), 'MV must show MV-tariff billing');
      assert.ok(textKm.includes('-1,353'), 'MV must show its own preliminary variance');
      assert.equal(textKm.includes('បញ្ហាទិន្នន័យដែលប៉ះពាល់ Loss'), false);
    } else {
      assert.ok(textKm.includes('EDC CHECK (LV) − Billing អតិថិជន LV'), 'LV km must name its measured boundary');
      assert.ok(textKm.includes('តុល្យភាពថាមពលខាង LV'));
      assert.ok(textKm.includes('គម្លាតបឋមមិនមែនជា Loss ផ្លូវការទេ'));
      assert.ok(textKm.includes('-2,682'), 'LV must show its own preliminary variance');
      assert.ok(textKm.includes('190,582'), 'LV must show LV-tariff billing');
      assert.equal(textKm.includes('បញ្ហាទិន្នន័យដែលប៉ះពាល់ Loss'), false);
    }
    const cols = [...scr.body.innerHTML.matchAll(/<div class="dlv-col" title="(\d{4}-\d{2}) · ([^"]+) kWh">/g)];
    assert.equal(cols.length, 12, `${route} chart must always show 12 consecutive month slots`);
    assert.equal(cols[0][1], '2025-12');
    assert.equal(cols[11][1], '2026-11');
    assert.equal(cols[0][2], '—', `${route} missing month 2025-12 must render as — gap`);
    if (route === '/dst/loss/overview') {
      assert.ok(scr.body.innerHTML.includes('217,141'), `${route} must display 217,141`);
      assert.ok(scr.body.innerHTML.includes('221,176'), `${route} must display 221,176`);
      assert.ok(scr.body.innerHTML.includes('-4,035'), `${route} must display -4,035`);
    } else if (route === '/dst/loss/mv') {
      assert.equal(cols[11][2], '-1,353', '/dst/loss/mv chart must plot the MV preliminary variance');
    } else {
      assert.equal(cols[11][2], '-2,682', '/dst/loss/lv chart must plot the LV preliminary variance');
    }

    if (route === '/dst/loss/overview') {
      const negativeRow = scr.body.innerHTML.split(/(?=<tr>)/).find(row => row.includes('គម្លាតអវិជ្ជមាន'));
      assert.ok(negativeRow, 'overview must render the negative-difference cabin row');
      assert.match(negativeRow, /badge-warning/);
      assert.doesNotMatch(negativeRow, /badge-success/);
      assert.ok(negativeRow.includes('គម្លាតអវិជ្ជមាន'), 'negative difference must be labeled for review');
      const btnsKm = scr.getDetailButtons();
      assert.ok(btnsKm.length > 0, '/dst/loss/overview km must render detail triggers');
      btnsKm[0].onclick();
      const metersKm = scr.getModal()?.sections?.[0]?.html || '';
      const fIdxKm = metersKm.indexOf('ទ្វារចរន្ត ELMS');
      const trIdxKm = metersKm.indexOf('ត្រង់ស្វូ ELMS');
      const cabIdxKm = metersKm.indexOf('កាប៊ីន ELMS');
      assert.ok(fIdxKm >= 0 && trIdxKm > fIdxKm && cabIdxKm > trIdxKm, 'DstLossScreen km detail modal must order ទ្វារចរន្ត ELMS -> ត្រង់ស្វូ ELMS -> កាប៊ីន ELMS');
    }

    const scrEn = makeScreen(billing, '2026-11', 'en');
    scrEn.Screen.mount({}, route);
    const fullHtmlEn = scrEn.root.innerHTML + scrEn.form.innerHTML + scrEn.body.innerHTML;
    const textEn = visibleText(fullHtmlEn);
    assert.equal(/demo/i.test(textEn), false, `user-facing UI on ${route} en must not contain "Demo"`);
    assert.equal(/កាប៊ីន\s*\/\s*ត្រង់ស្វូ|cabin\s*\/\s*transformer|កាប៊ីន\s*→\s*ត្រង់ស្វូ|Cabin\s*→\s*Transformer/i.test(textEn), false, `${route} en must not contain old cabin/transformer copy`);
    assert.equal(textEn.includes('When to use, formula, and required data'), false, `${route} en must not render the explanatory panel`);
    assert.equal(textEn.includes('A dash for Loss means'), false, `${route} en must not render the dash explanation`);
    assert.equal((scrEn.body.innerHTML.match(/data-dlv-kpi="/g) || []).length, 3, `${route} en must render all three level KPIs`);
    if (route === '/dst/loss/overview') {
      assert.ok(fullHtmlEn.includes('Substation (GS) → Feeder 22 kV → Transformer → Cabin → Customer'));
      assert.ok(textEn.includes('EDC CHECK − Billing'), 'overview en title must name the actual boundary');
      assert.ok(textEn.includes('preliminary variance is not verified loss'));
      assert.ok(textEn.includes('Data problems that affect loss'));
      assert.ok(textEn.includes('-4,035'));
    } else if (route === '/dst/loss/mv') {
      assert.ok(textEn.includes('EDC CHECK (MV) − MV customer billing'), 'MV en must name its measured boundary');
      assert.ok(textEn.includes('MV energy balance'));
      assert.ok(textEn.includes('full MV network loss needs GS readings'));
      assert.equal(textEn.includes('Data problems that affect loss'), false);
    } else {
      assert.ok(textEn.includes('EDC CHECK (LV) − LV customer billing'), 'LV en must name its measured boundary');
      assert.ok(textEn.includes('LV energy balance'));
      assert.ok(textEn.includes('preliminary variance is not verified loss'));
      assert.ok(textEn.includes('-2,682'));
      assert.equal(textEn.includes('Data problems that affect loss'), false);
    }
    if (route === '/dst/loss/overview') {
      const btnsEn = scrEn.getDetailButtons();
      assert.ok(btnsEn.length > 0, '/dst/loss/overview en must render detail triggers');
      btnsEn[0].onclick();
      const metersEn = scrEn.getModal()?.sections?.[0]?.html || '';
      const fIdxEn = metersEn.indexOf('Feeder ELMS');
      const trIdxEn = metersEn.indexOf('ELMS TR');
      const cabIdxEn = metersEn.indexOf('ELMS cabin');
      assert.ok(fIdxEn >= 0 && trIdxEn > fIdxEn && cabIdxEn > trIdxEn, 'DstLossScreen en detail modal must order Feeder ELMS -> ELMS TR -> ELMS cabin');
    }
  }

  // 7. DstLossScreen.mount: synced 2026-12 + 2026-06 gap rendering as —
  const gappedData = structuredClone(billingData);
  gappedData.demoCheckReadings = gappedData.demoCheckReadings.filter(x => x.month !== '2026-06');
  gappedData.invoices = gappedData.invoices.filter(x => x.month !== '2026-06');
  const gappedBilling = makeBilling(gappedData);
  assert.equal((await gappedBilling.sync()).ok, true);
  const decScr = makeScreen(gappedBilling, '2026-12', 'km');
  decScr.Screen.mount({}, '/dst/loss/overview');
  assert.ok(decScr.body.innerHTML.includes('data-dlv-jump-month="2026-11"'), '2026-12 must show switch-to-2026-11 notice');
  const cols = [...decScr.body.innerHTML.matchAll(/<div class="dlv-col" title="(\d{4}-\d{2}) · ([^"]+) kWh">/g)];
  assert.equal(cols.length, 12, 'chart must always show 12 consecutive month slots');
  assert.equal(cols[0][1], '2026-01');
  assert.equal(cols[11][1], '2026-12');
  const jun = cols.find(m => m[1] === '2026-06');
  assert(jun && jun[2] === '—', 'missing month 2026-06 must render as — gap');
  assert.equal(cols[11][2], '—', '2026-12 with zero EDC CHECK must render as — gap');
  assert.equal(/demo/i.test(visibleText(decScr.root.innerHTML + decScr.body.innerHTML)), false);

  console.log('PASS: synthetic distribution balances, Oone Billing preliminary variance, 12-month slots and screen checks');
}

runBillingAndScreenTests().catch(e => { console.error(e); process.exitCode = 1; });
