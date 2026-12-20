'use strict';
/* ═══════════════════════════════════════════════════════════
   DstBillingScreen — Oone Billing (Distribution Business Dept)
   /dst/billing/sync            pull the demo data (one-way) and the sync history
   /dst/billing/customers       customers, IN and ID (detail in tabs)
   /dst/billing/cabins          cabins and gates, ELMS mapping, demo loss
   /dst/billing/meters          customer meters (not EDC CHECK meters)
   /dst/billing/consumption     12-month history and reading check
   /dst/billing/invoices        loss-relevant invoice fields
   /dst/billing/reconciliation  data problems and the loss comparison
   Read only: nothing here creates, edits or deletes Billing data.
   Sync: Distribution Dept and administrators; the Loss Office views only.
   ═══════════════════════════════════════════════════════════ */

const DstBillingScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  const B = () => DstBilling;
  const esc = v => UI.esc(v === undefined || v === null ? '' : String(v));
  const DASH = '<span class="muted-sm">—</span>';
  const n0 = v => v === undefined || v === null || !Number.isFinite(+v) ? DASH : UI.num(+v, 0);
  const dmy = s => s ? String(s).slice(0, 10).split('-').reverse().join('/') : DASH;
  const chip = (t, tone) => `<span class="badge badge-${tone || 'neutral'}">${t}</span>`;
  const canSync = () => Access.canSyncDstBilling();

  /* state kept while moving between pages and after a detail closes */
  const _f = { cu: { month: '', cabin: '', gate: '', routeBook: '', type: '', status: '', q: '' }, cab: { month: '', branch: '', q: '' },
    mt: { month: '', cabin: '', status: '', q: '' }, cn: { month: '' },
    inv: { month: '', cabin: '', status: '', q: '' }, rec: { month: '', status: '' } };
  let _lastPm = null;
  let _lastQ = '';
  let _cab = 'CAB-022', _cabTab = 'general', _cust = '', _busy = false;

  /* ── labels ── */
  const TYPE = { industrial: ['ឧស្សាហកម្ម', 'Industrial'], residential: ['លំនៅដ្ឋាន', 'Residential'], commercial: ['ពាណិជ្ជកម្ម', 'Commercial'], public: ['សាធារណៈ', 'Public'] };
  const CST = { active: ['កំពុងប្រើ', 'Active', 'success'], closed: ['បិទ', 'Closed', 'neutral'] };
  const MST = { active: ['កំពុងប្រើ', 'In use', 'success'], removed: ['ឈប់ប្រើ', 'Removed', 'neutral'] };
  const INV = { issued: ['បានចេញ', 'Issued', 'success'], adjusted: ['កែតម្រូវ', 'Adjusted', 'info'], replaced: ['ត្រូវបានជំនួស', 'Replaced', 'neutral'], void: ['លុបចោល', 'Void', 'neutral'] };
  const ISSUE = DstBilling.ISSUE;
  const lab = (map, k) => map[k] ? L(map[k][0], map[k][1]) : esc(k);
  const tag = (map, k) => chip(lab(map, k), map[k] ? map[k][2] : 'neutral');
  const DS = {
    customers:   ['អតិថិជន និងទីតាំងប្រើប្រាស់', 'Customers and installations', '/dst/billing/customers'],
    cabins:      ['កាប៊ីន និងទ្វារចរន្ត', 'Cabins and gates', '/dst/billing/cabins'],
    meters:      ['នាឡិកាស្ទង់', 'Meters', '/dst/billing/meters'],
    readings:    ['ប្រវត្តិអំណាន', 'Reading history', '/dst/billing/meters'],
    consumption: ['ប្រវត្តិប្រើប្រាស់', 'Consumption history', '/dst/billing/consumption'],
    invoices:    ['វិក្កយបត្រ', 'Invoices', '/dst/billing/invoices'],
  };
  /* collections of the file, as shown in the sync result */
  const COLL = {
    branches: ['សាខា', 'Branches', '/dst/billing/cabins'], cabins: ['កាប៊ីន', 'Cabins', '/dst/billing/cabins'], gates: ['ទ្វារចរន្ត', 'Gates', '/dst/billing/cabins'],
    customers: ['អតិថិជន', 'Customers', '/dst/billing/customers'], installations: ['ទីតាំងប្រើប្រាស់ (IN)', 'Installations (IN)', '/dst/billing/customers'],
    accounts: ['គណនីប្រើប្រាស់ (ID)', 'Accounts (ID)', '/dst/billing/customers'], meters: ['នាឡិកាស្ទង់', 'Meters', '/dst/billing/meters'],
    meterAssignments: ['ប្រវត្តិដំឡើង និងប្តូរនាឡិកា', 'Meter installs and changes', '/dst/billing/meters'], readings: ['ប្រវត្តិអំណាន', 'Readings', '/dst/billing/meters'],
    consumption: ['ប្រវត្តិប្រើប្រាស់', 'Consumption', '/dst/billing/consumption'], invoices: ['វិក្កយបត្រ', 'Invoices', '/dst/billing/invoices'],
    networkMappings: ['Mapping ទៅ ELMS', 'Mapping to ELMS', '/dst/billing/reconciliation'], demoCheckReadings: ['EDC CHECK', 'EDC CHECK', '/dst/billing/reconciliation'],
  };
  const srcTag = s => s === 'oone_demo_anonymized'
    ? `<span class="dbl-src dbl-src-oone" title="Oone Billing">Oone Billing</span>`
    : `<span class="dbl-src dbl-src-syn" title="${esc(s || 'Oone Billing')}">${esc(s || 'Oone Billing')}</span>`;
  const cabName = c => c ? `<strong>${esc(c.code)}</strong>` : chip(lab(ISSUE, 'no_cabin'), 'error');
  const typeLab = t => lab(TYPE, t);

  function badges() {
    return `<span class="dbl-badges"><span class="dbl-badge dbl-badge-demo">${UI.icon('database')} Oone Billing</span>` +
      `<span class="dbl-badge dbl-badge-ro">${UI.icon('lock')} ${L('សម្រាប់តែមើល', 'Read-only')}</span></span>`;
  }
  const kv = rows => `<table class="dt-kv"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v === undefined || v === null || v === '' ? DASH : v}</td></tr>`).join('')}</tbody></table>`;
  const sel = (id, opts, cur, all) => `<select class="filter-select" id="${id}">${all ? `<option value="">${all}</option>` : ''}${opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(cur) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
  /* one search only: the box in the page filter bar (SearchKit) filters every record, not just the page shown */
  const search = () => '<span hidden data-srch-server></span>';
  const cols = list => list.map(c => { const [km, en, r] = c.split('|'); return { label: c ? L(km, en) : '', align: r ? 'r' : '' }; });
  const viewBtn = (attr, id) => `<button type="button" class="btn btn-ghost btn-sm" ${attr}="${esc(id)}">${L('មើល', 'View')}</button>`;
  const cabinOpts = () => (B().getCabins() || []).map(r => [r.cabin.id, esc(r.cabin.code) + ' · ' + esc(r.cabin.demoCode)]).concat([['none', lab(ISSUE, 'no_cabin')]]);
  const monthOpts = (allOpt = false) => { const ms = B().months().filter(m => m <= B().latestMonth()).slice().reverse().map(m => [m, UI.monthLabel(m)]); return allOpt ? [['all', L('គ្រប់ខែ', 'All months')]].concat(ms) : ms; };

  function empty() {
    return UI.card({ cls: 'dbl-empty', body: `<div class="next-step">
      <div class="next-step-title">${L('មិនមានទិន្នន័យ', 'No data')}</div>
    </div>` });
  }

  /* ═══ 1. Sync ═══════════════════════════════════════════ */
  function pgSync() {
    const s = B().getSnapshot(), has = B().hasData(), last = B().lastResult(), hist = B().getSyncHistory();
    const c = B().counts(), ok = canSync();
    const fs = (s && s.filters) || {};
    /* the month to pull follows the page date presets, like the other tabs */
    const pm = DataService.getMonth(), bm = B().months();
    const month = bm.includes(pm) ? pm : (fs.month || B().MONTHS[B().MONTHS.length - 1]);
    const okHist = hist.find(h => h.status === 'success');
    const info = kv([
      [L('ប្រភពទិន្នន័យ', 'Data source'), `Oone Billing`],
      [L('ទាញចុងក្រោយ', 'Last sync'), okHist ? esc(new Date(okHist.at).toLocaleString('en-GB')) + ' · ' + esc(okHist.by) : L('មិនទាន់បានទាញ', 'Not synced yet')],
      [L('សាខា', 'Branch'), 'PP-WP · PP-CAK · PP-OBK · PP-OD · PP-TPR'],
    ]);
    const form = ok ? `
      <div class="dbl-form">
        <div class="dbl-form-row">
          <label class="form-label">${L('អង្គភាព', 'Unit')}${sel('dbl-sy-branch', [['all', L('ទាំងអស់', 'All')], ['PP-WP', 'PP-WP · ' + L('សាខាវត្តភ្នំ', 'Wat Phnom Branch')], ['PP-CAK', 'PP-CAK · ' + L('សាខាចាក់អង្រែក្រោម', 'Chak Angre Krom Branch')], ['PP-OBK', 'PP-OBK · ' + L('សាខាអូរបែកក្អម', 'Ou Baek K’am Branch')], ['PP-OD', 'PP-OD · ' + L('សាខាអូរឌឹម', 'Ou Dym Branch')], ['PP-TPR', 'PP-TPR · ' + L('សាខាទួលពង្រ', 'Tuol Pongro Branch')]], fs.branch || 'all')}</label>
          <label class="form-label">${L('ខែ', 'Month')}${sel('dbl-sy-month', B().months().slice().reverse().map(m => [m, UI.monthLabel(m)]), month)}</label>
        </div>
        <div class="form-label">${L('ប្រភេទទិន្នន័យ', 'Data types')}</div>
        <div class="dbl-checks">${Object.keys(DS).map(k => `<label class="dbl-check"><input type="checkbox" value="${k}"${!fs.datasets || fs.datasets.includes(k) ? ' checked' : ''}> ${L(DS[k][0], DS[k][1])}</label>`).join('')}</div>
        <div class="dbl-actions">
          <button type="button" class="btn btn-primary" id="dbl-sync">${UI.icon('download')} ${L('ទាញទិន្នន័យពី Billing', 'Sync from Billing')}</button>
          ${has ? `<button type="button" class="btn btn-ghost" id="dbl-reset">${UI.icon('x')} ${L('លុបច្បាប់ចម្លង', 'Clear local copy')}</button>` : ''}
        </div>
        <div class="dbl-progress" id="dbl-prog" hidden><div class="dbl-progress-track"><span></span></div><div class="dbl-progress-step"></div></div>
      </div>`
      : `<div class="dbl-note">${UI.icon('lock')} ${L('ការិយាល័យបាត់បង់មើលបានតែប៉ុណ្ណោះ · មិនអាចទាញ ឬ Reset ទិន្នន័យទេ។', 'The Loss Office views only · it cannot sync or reset the data.')}</div>`;
    const kpis = has ? `<div class="kpi-grid">
        ${UI.kpi({ label: L('អតិថិជន', 'Customers'), value: UI.num(c.mapped), sub: L(`+${c.customers - c.mapped} គ្មានកាប៊ីន · មិនរាប់ក្នុងកាប៊ីន`, `+${c.customers - c.mapped} without a cabin · not in any cabin`), icon: 'users', status: L('ក្នុងកាប៊ីន', 'in cabins'), go: '/dst/billing/customers' })}
        ${UI.kpi({ label: L('កាប៊ីន', 'Cabins'), value: UI.num(c.cabins), sub: UI.num(c.gates) + ' ' + L('ទ្វារចរន្ត', 'gates'), icon: 'layers', status: 'Oone Billing', go: '/dst/billing/cabins' })}
        ${UI.kpi({ label: L('នាឡិកាស្ទង់អតិថិជន', 'Customer meters'), value: UI.num(c.meters), sub: UI.num(c.readings) + ' ' + L('អំណាន', 'readings'), icon: 'gauge', status: L('រួមទាំងការប្តូរនាឡិកា', 'incl. meter changes'), go: '/dst/billing/meters' })}
        ${UI.kpi({ label: L('វិក្កយបត្រ', 'Invoices'), value: UI.num(c.invoices), sub: UI.num(c.consumption) + ' ' + L('កំណត់ត្រាប្រើប្រាស់', 'consumption records'), icon: 'file-text', status: UI.monthLabel(B().latestMonth()), go: '/dst/billing/invoices' })}
      </div>` : '';
    const sum = last && last.result ? UI.card({ title: L('លទ្ធផល Sync ចុងក្រោយ', 'Last sync result'), sub: esc(new Date(last.at).toLocaleString('en-GB')) + ' · ' + UI.monthLabel(last.month),
      body: UI.table(cols(['ទិន្នន័យ|Data', 'ទទួលបាន|Received|r', 'ថ្មី|New|r', 'កែប្រែ|Updated|r', 'ស្ទួន|Duplicates|r', 'ត្រូវពិនិត្យ|To review|r', '']),
        Object.keys(last.result).filter(k => COLL[k]).map(k => { const r = last.result[k]; return { attrs: 'data-record-details', cells: [L(COLL[k][0], COLL[k][1]), UI.num(r.received), UI.num(r.added), UI.num(r.updated), r.duplicates ? chip(UI.num(r.duplicates), 'info') : '0', r.issues ? chip(UI.num(r.issues), 'warning') : '0',
          `<button type="button" class="btn btn-ghost btn-sm" data-go="${COLL[k][2]}">${L('មើល', 'View')} ${UI.icon('arrow-right', { cls: 'ic-inline' })}</button>`] }; })),
      cls: 'mb-md' }) : '';
    const histT = UI.card({ title: L('ប្រវត្តិ Sync', 'Sync history'), sub: L('Sync ម្តងទៀតប្រើ ID ដើម្បី Update ឬ Insert · មិនបង្កើតទិន្នន័យស្ទួន', 'A new sync updates or inserts by ID · no duplicates'),
      body: UI.table(cols(['ថ្ងៃម៉ោង|Date, time', 'អ្នកទាញ|By', 'អង្គភាព|Unit', 'ខែ|Month', 'ប្រភេទទិន្នន័យ|Data types', 'ទទួលបាន|Received|r', 'ថ្មី|New|r', 'ស្ទួន|Duplicates|r', 'មានបញ្ហា|Problems|r', 'ស្ថានភាព|Status']),
        hist.map(h => [`<span class="nw">${esc(new Date(h.at).toLocaleString('en-GB'))}</span>`, esc(h.by), h.branch === 'all' ? L('ទាំងអស់', 'All') : esc(h.branch), UI.monthLabel(h.month),
          `<span class="muted-sm">${h.datasets.map(k => DS[k] ? L(DS[k][0], DS[k][1]) : esc(k)).join(', ')}</span>`, UI.num(h.received), UI.num(h.added), UI.num(h.duplicates), UI.num(h.issues),
          h.status === 'success' ? chip(L('ជោគជ័យ', 'Success'), 'success') : chip(L('បរាជ័យ', 'Failed'), 'error') + (h.error ? `<div class="muted-sm">${esc(h.error)}</div>` : '')]),
        { empty: L('មិនទាន់មាន Sync', 'No sync yet') }) });
    return {
      html: kpis + `<div class="dashboard-grid-2 mb-md">
          ${UI.card({ title: L('ប្រភពទិន្នន័យ', 'Data source'), body: info })}
          ${UI.card({ title: L('ទាញទិន្នន័យពី Billing', 'Sync from Billing'), sub: L('ជ្រើសអង្គភាព ខែ និងប្រភេទទិន្នន័យ', 'Choose the unit, month and data types'), body: form })}
        </div>` + sum + histT,
      bind($c) {
        const run = $c.querySelector('#dbl-sync');
        if (run) run.onclick = () => doSync($c);
        const rs = $c.querySelector('#dbl-reset');
        if (rs) rs.onclick = () => Modal.confirm({
          title: `<span class="dbl-reset-title">${UI.icon('alert-triangle')} ${L('លុបច្បាប់ចម្លង Oone Billing?', 'Clear local Oone Billing data?')}</span>`,
          message: L('លុបតែច្បាប់ចម្លងក្នុង Browser នេះ។ ទិន្នន័យដើមនៅ Oone និងទិន្នន័យ ELMS ផ្សេងទៀតនៅដដែល។', 'Only the copy in this browser will be removed. Oone records and other ELMS data will stay unchanged.'),
          confirmText: L('លុប', 'Clear'), confirmClass: 'btn-danger',
          onConfirm: () => { B().resetDemo(); Toast.show(L('បានលុបច្បាប់ចម្លងក្នុង Browser', 'Local copy cleared'), 'success'); Router.reload(); },
        });
      },
    };
  }
  const STEP = {
    read:  ['កំពុងអានទិន្នន័យពី Oone Billing', 'Reading the Oone Billing snapshot'],
    check: ['ពិនិត្យ Field ចាំបាច់ និងទិន្នន័យស្ទួន', 'Checking required fields and duplicates'],
    links: ['ផ្ទៀងផ្ទាត់ទំនាក់ទំនងរវាងទិន្នន័យ', 'Checking the links between records'],
    done:  ['រួចរាល់', 'Done'],
    failed: ['បរាជ័យ · ទិន្នន័យមុននៅដដែល', 'Failed · the previous data is kept'],
  };
  async function doSync($c) {
    if (_busy) return;
    const ds = [...$c.querySelectorAll('.dbl-checks input:checked')].map(i => i.value);
    if (!ds.length) { Toast.show(L('សូមជ្រើសប្រភេទទិន្នន័យយ៉ាងតិចមួយ', 'Choose at least one data type'), 'warning'); return; }
    _busy = true;
    const btn = $c.querySelector('#dbl-sync'), pg = $c.querySelector('#dbl-prog');
    btn.disabled = true; pg.hidden = false;
    const res = await B().sync({ branch: $c.querySelector('#dbl-sy-branch').value, month: $c.querySelector('#dbl-sy-month').value, datasets: ds,
      onProgress(step, pct) {
        const k = step.split(':');
        pg.querySelector('.dbl-progress-track span').style.width = pct + '%';
        pg.querySelector('.dbl-progress-step').textContent = k[0] === 'save' ? L('រក្សាទុក ', 'Saving ') + L(DS[k[1]][0], DS[k[1]][1]) : L(...(STEP[k[0]] || [step, step]));
      } });
    _busy = false;
    Toast.show(res.ok ? L('ទាញទិន្នន័យរួចរាល់', 'Sync complete') : L('Sync បរាជ័យ · ទិន្នន័យមុននៅដដែល', 'Sync failed · the previous data is kept'), res.ok ? 'success' : 'error', res.ok ? 3000 : 5000);
    if (Router.current() === '/dst/billing/sync') Router.reload();
  }

  /* ═══ 2. Customers ══════════════════════════════════════ */
  function pgCustomers() {
    const f = _f.cu, m = f.month || B().latestMonth(), all = B().getCustomers({ month: m }), rows = B().getCustomers(Object.assign({}, f, { month: m }));
    const shown = ElmsPager.slice('dbl-cu', rows, 25);
    const inst = all.map(r => r.installation).filter(Boolean);
    const gates = f.cabin && f.cabin !== 'none' ? B().getGates(f.cabin).map(g => [g.id, L('ទ្វារ ', 'Gate ') + esc(g.no)]) : [];
    const books = [...new Set(inst.map(i => i.routeBook).filter(Boolean))].sort().map(b => [b, esc(b)]);
    const mapped = new Set(all.filter(r => r.cabin).map(r => r.customer.id)).size;
    const customerCount = new Set(all.map(r => r.customer.id)).size;
    const total = all.reduce((s, r) => s + (r.cabin && r.kwh ? r.kwh : 0), 0);
    const hasKvar = all.some(r => r.cabin && Number.isFinite(r.kvar));
    const totalKvar = all.reduce((s, r) => s + (r.cabin && Number.isFinite(r.kvar) ? r.kvar : 0), 0);
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('អតិថិជនក្នុងកាប៊ីន', 'Customers in cabins'), value: UI.num(mapped), sub: L(`+${customerCount - mapped} គ្មានកាប៊ីន`, `+${customerCount - mapped} without a cabin`), icon: 'users', status: 'Oone Billing' })}
          ${UI.kpi({ label: L('ទីតាំងប្រើប្រាស់ (IN)', 'Installations (IN)'), value: UI.num(inst.length), sub: L('គណនី (ID) ', 'Accounts (ID) ') + UI.num(all.filter(r => r.account).length), icon: 'map-pin', status: L('ពី Billing', 'from Billing') })}
          ${UI.kpi({ label: L('ថាមពលបានចេញវិក្កយបត្រ', 'Billed energy'), value: all.some(r => r.cabin && r.kwh !== null) ? UI.num(total) + ' kWh' : '—', sub: hasKvar ? 'kVar: ' + UI.num(totalKvar) + ' kVar' : L('អតិថិជនក្នុងកាប៊ីន', 'customers in cabins'), icon: 'zap', status: UI.monthLabel(m) })}
          ${UI.kpi({ label: L('ត្រូវពិនិត្យ', 'To review'), value: UI.num(all.filter(r => !r.cabin || !r.gate || !r.meter).length), sub: L('គ្មានកាប៊ីន ទ្វារ ឬនាឡិកា', 'no cabin, gate or meter'), icon: 'alert-triangle', tone: 'warn', go: '/dst/billing/reconciliation' })}
        </div>
        <div class="dbl-filters">
          ${sel('dbl-cu-month', monthOpts(), m)}
          ${sel('dbl-cu-cabin', cabinOpts(), f.cabin, L('កាប៊ីនទាំងអស់', 'All cabins'))}
          ${sel('dbl-cu-gate', gates, f.gate, L('ទ្វារចរន្តទាំងអស់', 'All gates'))}
          ${sel('dbl-cu-rb', books, f.routeBook, L('ដុំស្រង់ទាំងអស់', 'All route books'))}
          ${sel('dbl-cu-type', Object.keys(TYPE).map(k => [k, typeLab(k)]), f.type, L('ប្រភេទទាំងអស់', 'All types'))}
          ${sel('dbl-cu-st', Object.keys(CST).map(k => [k, lab(CST, k)]), f.status, L('ស្ថានភាពទាំងអស់', 'All statuses'))}
          ${search('dbl-cu-q', f.q)}
        </div>` +
        UI.card({ title: L('បញ្ជីអតិថិជន', 'Customers'), sub: L('ទិន្នន័យពិតពី Oone Billing · អត្តលេខ ឈ្មោះអតិថិជន លេខទីតាំង (IN) គណនី (ID) និងនាឡិកាស្ទង់', 'Verified Oone Billing records · Customer ID, name, Installation (IN), Account (ID) and meter') + ' · kWh & kVar ' + UI.monthLabel(m),
          body: UI.table(cols(['អត្តលេខអតិថិជន|Customer ID', 'ឈ្មោះអតិថិជន|Customer name', 'លេខទីតាំង (IN)|Installation no. (IN)', 'លេខគណនី (ID)|Account (ID)', 'កាប៊ីន|Cabin', 'ទ្វារចរន្ត|Gate', 'នាឡិកាស្ទង់|Meter', 'kWh|kWh|r', 'kVar|kVar|r', 'ស្ថានភាព|Status', '']),
            shown.map(r => ({ attrs: `data-record-details data-dbl-in="${esc(r.installation?.id)}" data-dbl-cust="${esc(r.customer.id)}" data-dbl-month="${esc(m)}" tabindex="0"`, cells: [`<strong>${esc(r.customer.id)}</strong>`, esc(L(r.customer.nameKm, r.customer.nameEn)),
              r.installation ? esc(r.installation.id) : DASH, r.account ? esc(r.account.id) : DASH, cabName(r.cabin), r.gate ? esc(r.gate.no) : (r.cabin ? chip(lab(ISSUE, 'no_gate'), 'warning') : DASH),
              r.meter ? esc(r.meter.id) : chip(lab(ISSUE, 'no_meter'), 'warning'), n0(r.kwh), n0(r.kvar), tag(CST, r.customer.status), viewBtn('data-dbl-cust', r.customer.id)] })),
            { empty: L('រកមិនឃើញអតិថិជន', 'No customer found') }) + ElmsPager.foot('dbl-cu', shown.length, rows.length), cls: 'pin-list' }),
      bind($c) {
        const set = (id, k, also) => { const el = $c.querySelector(id); if (el) el.onchange = () => { f[k] = el.value; if (also) also(); ElmsPager.reset('dbl-cu'); Router.reload(); }; };
        set('#dbl-cu-month', 'month');
        set('#dbl-cu-cabin', 'cabin', () => { f.gate = ''; });
        set('#dbl-cu-gate', 'gate'); set('#dbl-cu-rb', 'routeBook'); set('#dbl-cu-type', 'type'); set('#dbl-cu-st', 'status');
        bindSearch($c, '#dbl-cu-q', v => { f.q = v; ElmsPager.reset('dbl-cu'); });
        bindOpen($c, 'data-dbl-cust', openCustomer);
      },
    };
  }
  function bindSearch($c, id, set) {
    const q = $c.querySelector(id);
    if (!q) return;
    q.onchange = () => { set(q.value.trim()); Router.reload(); };
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); q.onchange(); } };
  }
  /* a row or its «View» button opens the detail; the page stays as it was */
  function bindOpen($c, attr, open) {
    $c.querySelectorAll(`[${attr}]`).forEach(el => {
      const go = e => { e.stopPropagation(); open(el.getAttribute(attr), el); };
      if (el.matches('tr')) {
        el.onclick = e => { if (!e.target.closest('button, a, select, input')) go(e); };
        el.onkeydown = e => { if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(e); } };
      } else el.onclick = go;
    });
  }
  /* tabs inside a detail: buttons [data-dbl-tab] show the pane [data-pane] of the same key */
  const tabs = (list, cur) => `<div class="dbl-tabs" role="tablist">${list.map(([k, t]) => `<button type="button" class="dbl-tab${k === cur ? ' active' : ''}" role="tab" aria-selected="${k === cur}" data-dbl-tab="${k}">${t}</button>`).join('')}</div>`;
  function bindTabs(root, onPick) {
    root.querySelectorAll(':scope > .dbl-tabs > [data-dbl-tab]').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll(':scope > .dbl-tabs > [data-dbl-tab]').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', on); });
      root.querySelectorAll(':scope > [data-pane]').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.dblTab; });
      if (onPick) onPick(b.dataset.dblTab);
    }));
  }

  function consTable(recs) {
    return UI.table(cols(['ខ្នាតនាឡិកា|Meter unit', 'ចាប់ពី|From', 'ដល់|To', 'ចំនួនថ្ងៃ|Days|r', 'សរុបការប្រើប្រាស់|Total usage|r', 'ជាមធ្យម(ក្នុងមួយថ្ងៃ)|Daily average|r', 'ខែវិក្កយបត្រ|Bill month', 'អំណានចាស់|Previous|r', 'អំណានថ្មី|Current|r', 'មេគុណ|MF|r', 'Billing kWh|Billed kWh|r', 'kVar|kVar|r', 'ផ្ទៀងផ្ទាត់|Check']),
      recs.map(r => {
        const seg = r.segments || [], one = (k) => seg.map(s => (seg.length > 1 ? `<span class="muted-sm">${esc(s.meterId)}</span> ` : '') + UI.num(s[k])).join('<br>');
        const okc = !Number.isFinite(r.kwhBilled) ? DASH : !Number.isFinite(r.kwhCalc) ? chip(L('ប៉ាន់ស្មាន · គ្មាននាឡិកា', 'Estimated · no meter'), 'warning')
          : r.kwhCalc === r.kwhBilled ? chip(L('ត្រូវគ្នា', 'Matches'), 'success') : chip(lab(ISSUE, 'reading_mismatch') + ' ' + UI.num(r.kwhBilled - r.kwhCalc), 'error');
        // Oone can show separate usage lines for a single invoice after a meter change.
        const parts = r.usageBreakdown;
        const used = parts?.length ? parts.map(x => n0(x.kwh)).join('<br>') : n0(r.kwhCalc);
        const daily = v => Number.isFinite(v) ? UI.num(v, 2) : DASH;
        const averages = parts?.length ? parts.map(x => daily(x.dailyAverage)).join('<br>') : daily(r.dailyAverage);
        return ['kWh', dmy(r.from), dmy(r.to), n0(r.days), used, averages, UI.monthLabel(r.month), seg.length ? one('prev') : DASH, seg.length ? one('curr') : DASH, seg.length ? seg.map(s => UI.num(s.mf)).join('<br>') : DASH,
          `<strong>${Number.isFinite(r.kwhBilled) ? UI.num(r.kwhBilled) : DASH}</strong>`, n0(r.kvarBilled), okc];
      }), { empty: L('គ្មានប្រវត្តិ', 'No history'), cls: 'obu-grid' });
  }
  function invTable(list, short) {
    const headers = [
      'ខែវិក្កយបត្រ|Bill month',
      'លេខវិក្កយបត្រ|Invoice no.',
      'វគ្គស្រង់|Reading cycle',
      'នាឡិកាស្ទង់|Meter',
      'kWh|kWh|r',
      'kVar|kVar|r',
      'ស្ថានភាព|Status',
    ];
    if (!short) headers.push('លេខទីតាំង (IN)|Installation (IN)', 'គណនីប្រើប្រាស់ (ID)|Account (ID)');
    return UI.table(cols(headers), list.map(x => {
      const adj = x.adjustOf ? L('ជំនួស ', 'Replaces ') + esc(x.adjustOf)
        : x.status === 'replaced' ? L('ត្រូវបានជំនួសដោយវិក្កយបត្រកែតម្រូវ · មិនរាប់', 'Replaced by the adjusted bill · not counted') : '';
      const statusNotes = [adj, x.note ? esc(x.note) : ''].filter(Boolean).join(' · ');
      const meterHtml = (x.meterIds || (x.meterId ? [x.meterId] : [])).filter(Boolean).map(esc).join('<br>') || DASH;
      const cells = [
        UI.monthLabel(x.month),
        `<strong>${esc(x.no)}</strong>`,
        `<span class="nw">${dmy(x.from)} → ${dmy(x.to)}</span>`,
        meterHtml,
        !B().validInv(x) ? `<s class="muted-sm">${n0(x.kwh)}</s>` : n0(x.kwh),
        n0(x.kvar),
        tag(INV, x.status) + (statusNotes ? `<div class="muted-sm">${statusNotes}</div>` : ''),
      ];
      if (!short) cells.push(esc(x.installationId) || DASH, esc(x.accountId) || DASH);
      return cells;
    }), { empty: L('គ្មានវិក្កយបត្រ', 'No invoice'), cls: 'obu-grid' });
  }

  function meterHeaders() {
    return cols(['លេខកូដនាឡិកាស្ទង់|Meter code', 'ប្រើតាមពេល Register|Time of use register', 'តារាងតម្លៃ|Tariff',
      'អំណានចុងក្រោយ|Last reading|r', 'ខ្នាតនាឡិកា|Meter unit', 'មេគុណ|MF|r', 'ថ្ងៃចាប់ផ្តើមប្រើ|Start',
      'ថ្ងៃឈប់ប្រើ|End', 'ស្ថានភាព|Status', 'ចេញវិក្ក.|Billing', 'ចំណាំ/សម្គាល់|Remarks', 'លេខសេរី|Serial']);
  }
  function meterCells({ meter: mt, last, replacedBy, check }) {
    return [`<strong>${esc(mt.id)}</strong>`, esc(mt.register) || DASH, esc(mt.tariff) || DASH,
      last ? UI.num(last.value) : DASH,
      esc(mt.unit) || DASH, mt.mf == null ? DASH : UI.num(mt.mf), dmy(mt.start), dmy(mt.end),
      check ? 'EDC CHECK' : tag(MST, mt.status) + (replacedBy ? ` <span class="muted-sm">→ ${esc(replacedBy.meterId)}</span>` : ''),
      DASH, esc(mt.note) || DASH, esc(mt.serial) || DASH];
  }

  const obuField = (label, value, wide = false) =>
    `<div${wide ? ' class="obu-wide"' : ''}><dt>${label}</dt><dd>${value || DASH}</dd></div>`;
  function installationSummary(d) {
    const i = d.installation, a = d.account;
    if (!i) return DASH;
    return `<dl class="obu-cabin">
      ${obuField(L('លេខទីតាំងប្រើប្រាស់ (IN)', 'Installation no. (IN)'), esc(i.id))}
      ${obuField(L('គណនីប្រើប្រាស់ (ID)', 'Account (ID)'), esc(a?.id))}
      ${obuField(L('ទីតាំងប្រើប្រាស់ (Location)', 'Location'), esc(i.location))}
      ${obuField(L('ប្រភេទអតិថិជន', 'Customer type'), esc(i.tariffLabel) || [esc(a?.tariff), typeLab(a?.customerType || d.customer.type)].filter(Boolean).join(' · '))}
      ${obuField(L('ដុំស្រង់ / ថ្ងៃស្រង់បន្ទាប់', 'Route / Next reading'), (esc(i.routeBook) || DASH) + ' / ' + dmy(i.nextReading))}
      ${obuField(L('ថ្ងៃចាប់ផ្តើមប្រើ / ប្រើតាមពេល', 'Start / Time of use'), dmy(i.start) + ' / ' + (esc(i.timeOfUse) || DASH))}
      ${i.usageType ? obuField(L('ប្រភេទប្រើប្រាស់', 'Usage type'), esc(i.usageType)) : ''}
      ${i.status ? obuField(L('ស្ថានភាពទីតាំង', 'Installation status'), tag(CST, i.status)) : ''}
    </dl>`;
  }
  function custMeterHeaders() {
    return cols([
      'លេខកូដនាឡិកាស្ទង់|Meter code', 'ប្រើតាមពេល Register|Time of use register', 'តារាងតម្លៃ|Tariff',
      'អំណានចុងក្រោយ|Last reading|r', 'ខ្នាតនាឡិកា|Meter unit', 'មេគុណ|MF|r', 'ថ្ងៃចាប់ផ្តើមប្រើ|Start',
      'ថ្ងៃឈប់ប្រើ|End', 'ស្ថានភាព|Status', 'ហេតុផល|Reason', 'លេខសេរី|Serial',
    ]);
  }
  function custMeterCells(r) {
    const mt = r.meter, last = r.last, replacedBy = r.replacedBy;
    const reason = r.assignment?.reason === 'replace'
      ? L('ប្តូរជំនួស ', 'Replaces ') + esc(r.assignment.replaces)
      : L('ដំឡើង', 'Installed');
    return [
      `<strong>${esc(mt.id)}</strong>`, esc(mt.register) || DASH, esc(mt.tariff) || DASH,
      last ? UI.num(last.value) : DASH,
      esc(mt.unit) || DASH, mt.mf == null ? DASH : UI.num(mt.mf), dmy(mt.start), dmy(mt.end),
      tag(MST, mt.status) + (replacedBy ? ` <span class="muted-sm">→ ${esc(replacedBy.meterId)}</span>` : ''),
      reason, esc(mt.serial) || DASH,
    ];
  }
  function openCustomer(id, trigger, opt = {}) {
    const inId = opt.inId || trigger?.closest('[data-dbl-in]')?.dataset.dblIn;
    const m = opt.month || trigger?.closest('[data-dbl-month]')?.dataset.dblMonth || _f.cu.month || B().latestMonth();
    const d = B().getCustomerDetail(id, inId, m);
    if (!d) return;
    const c = d.customer, i = d.installation, a = d.account;
    const data = B().getSnapshot()?.data || {};
    const branch = (data.branches || []).find(x => x.id === c.branchId);
    const branchLabel = [c.branchId, branch && L(branch.nameKm, branch.nameEn)].filter(Boolean).join(' · ');
    const mp = d.cabin ? (data.networkMappings || []).find(x => x.cabinId === d.cabin.id) : null;
    const unmapped = val => {
      if (val) return esc(val) + (mp?.status === 'needs_review' ? ' ' + chip(lab(ISSUE, 'needs_review'), 'warning') : '');
      if (mp?.candidate) return chip(lab(ISSUE, 'needs_review'), 'warning') + ` <span class="muted-sm">${L(`មិនទាន់ភ្ជាប់ (${esc(mp.candidate)})`, `Not linked yet (${esc(mp.candidate)})`)}</span>`;
      return `<span class="muted-sm">${L('មិនទាន់មាន Mapping ដែលបានបញ្ជាក់', 'No confirmed mapping yet')}</span>`;
    };
    const pane = (k, html, on) => `<div class="dbl-pane" data-pane="${k}"${on ? '' : ' hidden'}>${html}</div>`;
    const infoRow = (label, value) => `<div class="obu-info-row"><dt>${label}</dt><dd>${value || DASH}</dd></div>`;
    const accts = i ? (data.accounts || []).filter(x => x.installationId === i.id) : (a ? [a] : []);
    const acctVal = a
      ? esc(a.id) + (accts.length > 1 ? ` <span class="muted-sm">(${accts.filter(x => x.id !== a.id).map(x => esc(x.id)).join(', ')})</span>` : '')
      : (accts.length ? accts.map(x => esc(x.id)).join(', ') : DASH);
    const custName = esc(L(c.nameKm, c.nameEn));
    const customerCard = `<section class="obu-info-card"><h4>${L('អតិថិជន និងគណនី', 'Customer & Account')}</h4><dl class="obu-info-list">` +
      infoRow(L('អត្តលេខអតិថិជន', 'Customer ID'), `<strong>${esc(c.id)}</strong>`) +
      infoRow(L('ឈ្មោះអតិថិជន', 'Customer name'), custName) +
      (c.nameEn && c.nameEn !== c.nameKm ? infoRow(L('ឈ្មោះ (ឡាតាំង)', 'Latin name'), esc(c.nameEn)) : '') +
      infoRow(L('ប្រភេទអតិថិជន', 'Customer type'), typeLab(c.type)) +
      infoRow(L('ស្ថានភាព', 'Status'), tag(CST, c.status)) +
      infoRow(L('សាខា', 'Branch'), esc(branchLabel)) +
      infoRow(L('ប្រភពទិន្នន័យ', 'Data source'), srcTag(c.src)) +
      infoRow(L('លេខទីតាំង (IN)', 'Installation (IN)'), i ? esc(i.id) : DASH) +
      infoRow(L('គណនីប្រើប្រាស់ (ID)', 'Account (ID)'), acctVal) +
      infoRow(L('តារាងតម្លៃ', 'Tariff'), esc(i?.tariffLabel || a?.tariff) || DASH) +
      (i?.routeBook ? infoRow(L('ដុំស្រង់', 'Route book'), esc(i.routeBook)) : '') +
      (i?.location ? infoRow(L('ទីតាំង', 'Location'), esc(i.location)) : '') +
      (i?.start ? infoRow(L('ថ្ងៃចាប់ផ្តើម', 'Start date'), dmy(i.start)) : '') +
      (i?.nextReading ? infoRow(L('ថ្ងៃស្រង់បន្ទាប់', 'Next reading'), dmy(i.nextReading)) : '') +
      `</dl></section>`;
    const cabinVal = d.cabin
      ? cabName(d.cabin) + ((d.cabin.placeKm || d.cabin.placeEn) ? ` <span class="muted-sm">· ${esc(L(d.cabin.placeKm, d.cabin.placeEn))}</span>` : '')
      : cabName(null);
    const gateVal = d.gate ? esc(d.gate.no) : (d.cabin ? chip(lab(ISSUE, 'no_gate'), 'warning') : DASH);
    const networkCard = `<section class="obu-info-card"><h4>${L('ទីតាំងបណ្តាញ ELMS', 'ELMS Network Hierarchy')}</h4><dl class="obu-info-list">` +
      infoRow(L('ទ្វារចរន្ត 22 kV', 'Feeder'), unmapped(mp?.elmsFeeder)) +
      infoRow(L('ត្រង់ស្វូ', 'Transformer'), unmapped(mp?.elmsTransformerCode)) +
      infoRow(L('កាប៊ីន', 'Cabin'), cabinVal) +
      infoRow(L('ទ្វារចរន្ត', 'Gate'), gateVal) +
      (mp?.elmsCabinCode ? infoRow(L('កាប៊ីន ELMS', 'ELMS cabin'), esc(mp.elmsCabinCode)) : '') +
      `</dl></section>`;
    const overviewHtml = `<div class="obu-card-grid">${customerCard}${networkCard}</div>`;
    const meters = B().getMeters().filter(r => i && r.meter.installationId === i.id);
    const historyHtml = `<div class="obu-hist-section">` +
        `<h4>${L('ប្រវត្តិប្រើប្រាស់ និងផ្ទៀងផ្ទាត់អំណាន', 'Consumption & reading check')}</h4>` +
        consTable(d.consumption.slice().reverse()) +
        `<div class="dbl-actions"><button type="button" class="btn btn-ghost btn-sm" data-dbl-cons="${esc(c.id)}">${L('មើល Chart ១២ ខែ', 'Open the 12-month chart')} ${UI.icon('arrow-right', { cls: 'ic-inline' })}</button></div>` +
      `</div>`;
    const metersHtml = `<div class="obu-hist-section">` +
        `<h4>${L('នាឡិកាស្ទង់ និងប្រវត្តិប្តូរនាឡិកា', 'Meters & replacement history')}</h4>` +
        UI.table(custMeterHeaders(), meters.map(custMeterCells), { empty: chip(lab(ISSUE, 'no_meter'), 'warning'), cls: 'obu-grid' }) +
      `</div>`;
    const statCard = (label, value, sub, cls = '') =>
      `<div class="obu-stat-card${cls ? ' ' + cls : ''}"><div class="obu-stat-label">${label}</div><div class="obu-stat-val">${value}</div><div class="obu-stat-sub">${sub}</div></div>`;
    const statsHtml = `<div class="obu-stat-grid">` +
      statCard(L('ថាមពលខែចុងក្រោយ', 'Latest kWh'), d.kwh !== null ? `${UI.num(d.kwh)} <span class="unit">kWh</span>` : '—', UI.monthLabel(m), 'is-kwh') +
      statCard(L('ថាមពលប្រតិកម្ម (kVar)', 'Latest kVar'), d.kvar !== null ? `${UI.num(d.kvar)} <span class="unit">kVar</span>` : '—', UI.monthLabel(m), 'is-kvar') +
      statCard(L('នាឡិកាសកម្ម', 'Active meter'), d.meter ? esc(d.meter.id) : chip(lab(ISSUE, 'no_meter'), 'warning'),
        d.meter ? 'MF ' + UI.num(d.meter.mf) + (d.meter.tariff ? ' · ' + esc(d.meter.tariff) : '') : L('មិនមាននាឡិកា', 'No active meter')) +
      statCard(L('ស្ថានភាព', 'Status'), tag(CST, c.status), typeLab(c.type)) +
      `</div>`;
    const inSwitcher = d.installations.length > 1
      ? `<div class="obu-in-switcher" role="group" aria-label="${esc(L('ទីតាំងប្រើប្រាស់ (IN)', 'Installations (IN)'))}">${d.installations.map(x => `<button type="button" class="obu-in-chip${x.id === i?.id ? ' active' : ''}" data-dbl-switch-in="${esc(x.id)}">IN ${esc(x.id)}</button>`).join('')}</div>`
      : '';
    const tabMap = { gen: 'overview', in: 'overview', id: 'overview', overview: 'overview', invoices: 'invoices', history: 'history', meters: 'meters' };
    const initTab = tabMap[opt.tab] || 'overview';
    const html = `<div class="obu-customer">${statsHtml}${inSwitcher}` +
      tabs([
        ['overview', L('ព័ត៌មានទូទៅ & ទីតាំង', 'Overview & Installation')],
        ['invoices', L('វិក្កយបត្រ & ថាមពល', 'Invoices & Energy')],
        ['history', L('ប្រវត្តិប្រើប្រាស់', 'Consumption history')],
        ['meters', L('នាឡិកាស្ទង់', 'Meters')],
      ], initTab) +
      pane('overview', overviewHtml, initTab === 'overview') +
      pane('invoices', invTable(d.invoices, true), initTab === 'invoices') +
      pane('history', historyHtml, initTab === 'history') +
      pane('meters', metersHtml, initTab === 'meters') +
      '</div>';
    const subBread = [branchLabel, d.cabin ? L('កាប៊ីន ', 'Cabin ') + esc(d.cabin.code) : lab(ISSUE, 'no_cabin'), d.gate ? L('ទ្វារ ', 'Gate ') + esc(d.gate.no) : null].filter(Boolean).join(' › ');
    const bd = UI.detailModal({
      id: custName,
      badge: `${srcTag(c.src)}<span class="badge badge-neutral">ID ${esc(c.id)}</span>${tag(CST, c.status)}`,
      sub: subBread,
      sections: [{ title: '', html }],
      trigger,
    });
    bd.classList.add('dbl-modal', 'obu-cust-modal');
    bindTabs(bd.querySelector('.obu-customer'));
    bd.querySelectorAll('[data-dbl-switch-in]').forEach(b => b.onclick = () => {
      const curTab = bd.querySelector('.obu-customer > .dbl-tabs > [data-dbl-tab].active')?.dataset.dblTab || 'overview';
      bd.close();
      openCustomer(c.id, trigger, { inId: b.dataset.dblSwitchIn, month: m, tab: curTab });
    });
    bd.querySelectorAll('[data-dbl-cons]').forEach(b => b.onclick = () => { _cust = i?.id || b.dataset.dblCons; bd.close(); Router.go('/dst/billing/consumption'); });
  }

  /* ── Shared Level-2 tree-line customer dropdown builder ── */
  function buildCabinLookup(data) {
    const list = key => data[key] || [];
    const insByCabin = new Map();
    for (const i of list('installations')) {
      if (!i.cabinId) continue;
      if (!insByCabin.has(i.cabinId)) insByCabin.set(i.cabinId, []);
      insByCabin.get(i.cabinId).push(i);
    }
    const custById = new Map(list('customers').map(x => [x.id, x]));
    const metersByIn = new Map();
    for (const mt of list('meters')) {
      if (!metersByIn.has(mt.installationId)) metersByIn.set(mt.installationId, []);
      metersByIn.get(mt.installationId).push(mt.id);
    }
    const acctsByIn = new Map();
    for (const ac of list('accounts')) {
      if (!acctsByIn.has(ac.installationId)) acctsByIn.set(ac.installationId, []);
      acctsByIn.get(ac.installationId).push(ac);
    }
    return { list, insByCabin, custById, metersByIn, acctsByIn };
  }
  function renderCabinCustomerDropdown(box, cabinId, month, lk) {
    const ins = lk.insByCabin.get(cabinId) || [];
    const bills = B().getInvoices({ cabin: cabinId });
    const gateById = new Map(lk.list('gates').filter(g => g.cabinId === cabinId).map(g => [g.id, g]));
    const custItemsHtml = ins.map(i => {
      const cu = lk.custById.get(i.customerId);
      const gate = gateById.get(i.gateId);
      const ids = lk.metersByIn.get(i.id) || [];
      const ac = (lk.acctsByIn.get(i.id) || [])[0] || {};
      const mBills = bills.filter(x => x.installationId === i.id && x.month === month && B().validInv(x));
      const kwh = mBills.length ? mBills.reduce((s, x) => s + x.kwh, 0) : null;
      const kvarBills = mBills.filter(x => Number.isFinite(x.kvar));
      const kvar = kvarBills.length ? kvarBills.reduce((s, x) => s + x.kvar, 0) : null;
      const searchHaystack = [cu?.nameKm, cu?.nameEn, cu?.id, i.id, ac.id, gate?.no, ids.join(' ')].filter(Boolean).join(' ').toLowerCase();
      const metaParts = [
        cu ? `<span>ID: ${esc(cu.id)}</span>` : '',
        `<span>IN: ${esc(i.id)}</span>`,
        ac.id ? `<span>Acc: ${esc(ac.id)}</span>` : '',
        gate ? `<span>${L('ទ្វារ', 'Gate')} ${esc(gate.no)}</span>` : '',
        ids.length ? `<span>${L('នាឡិកា', 'Meter')}: ${ids.map(esc).join(', ')}</span>` : '',
      ].filter(Boolean).join('');
      const energyHtml = (kwh !== null || kvar !== null)
        ? `<div class="obu-cust-energy">` +
            (kwh !== null ? `<span class="obu-pill obu-pill-kwh">${UI.num(kwh)} kWh</span>` : '') +
            (kvar !== null ? `<span class="obu-pill obu-pill-kvar">${UI.num(kvar)} kVar</span>` : '') +
          `</div>`
        : `<span class="obu-cust-unbilled">${L('គ្មានវិក្កយបត្រខែនេះ', 'No bill this month')}</span>`;
      const statusHtml = cu ? tag(CST, cu.status) : (ac.status ? tag(CST, ac.status) : '');
      const mainName = cu
        ? esc(L(cu.nameKm, cu.nameEn))
        : `${L('អតិថិជនមិនស្គាល់', 'Unknown customer')} (${esc(i.customerId || i.id)})`;
      const innerHtml = `<div class="obu-cust-main">` +
          `<div class="obu-cust-name">${mainName}</div>` +
          `<div class="obu-cust-meta">${metaParts}</div>` +
        `</div>` +
        `<div class="obu-cust-aside">` +
          energyHtml +
          statusHtml +
          (cu ? `<span class="obu-cust-chev" aria-hidden="true">${UI.icon('chevron-right')}</span>` : '') +
        `</div>`;
      return cu
        ? `<button type="button" class="obu-cust-item" data-record-details data-dbl-cust="${esc(cu.id)}" data-dbl-in="${esc(i.id)}" data-dbl-month="${esc(month)}" data-search="${esc(searchHaystack)}">${innerHtml}</button>`
        : `<div class="obu-cust-item is-unlinked" data-search="${esc(searchHaystack)}">${innerHtml}</div>`;
    }).join('');
    const hasSearch = ins.length > 10;
    const listHtml = ins.length
      ? `<div class="obu-cust-list">${custItemsHtml}</div><div class="obu-cust-empty" hidden>${L('រកមិនឃើញអតិថិជន', 'No matching customers')}</div>`
      : `<div class="obu-cust-empty">${L('គ្មានអតិថិជនក្រោមកាប៊ីននេះ', 'No customers under this cabin')}</div>`;
    box.innerHTML = (hasSearch
        ? `<div class="obu-cust-bar">` +
            `<input type="search" class="form-input obu-cust-search" data-oub-search placeholder="${esc(L('ស្វែងរកឈ្មោះ, ID, IN, នាឡិកា…', 'Filter name, ID, IN, meter…'))}" aria-label="${esc(L('ស្វែងរកអតិថិជន', 'Filter customers'))}">` +
            `<span class="badge badge-neutral" data-oub-count>${ins.length}</span>` +
          `</div>`
        : '') +
      `<div class="obu-cust-scroll">${listHtml}</div>`;
    if (hasSearch) {
      const searchInput = box.querySelector('[data-oub-search]');
      const dataItems = [...box.querySelectorAll('.obu-cust-item[data-search]')];
      const countEl = box.querySelector('[data-oub-count]');
      const emptyEl = box.querySelector('.obu-cust-empty');
      if (searchInput) {
        searchInput.addEventListener('input', () => {
          const q = searchInput.value.trim().toLowerCase();
          let visible = 0;
          for (const item of dataItems) {
            const hit = !q || (item.dataset.search || '').includes(q);
            item.hidden = !hit;
            if (hit) visible++;
          }
          if (countEl) countEl.textContent = q ? `${visible} / ${ins.length}` : String(ins.length);
          if (emptyEl) emptyEl.hidden = visible > 0;
        });
      }
    }
    bindOpen(box, 'data-dbl-cust', openCustomer);
  }

  /* ═══ 3. Cabins and gates ═══════════════════════════════ */
  function pgCabins() {
    const f = _f.cab, m = f.month || B().latestMonth();
    const all = B().getCabins({ month: m });
    const branchOpts = [...new Map(all.map(r => [r.cabin.branchId, r.branch ? `${r.cabin.branchId} · ${L(r.branch.nameKm, r.branch.nameEn)}` : r.cabin.branchId])).entries()];
    const rows = B().getCabins({ month: m, q: f.q }).filter(r => !f.branch || r.cabin.branchId === f.branch);
    const shown = ElmsPager.slice('dbl-cab', rows, 20);
    const withGates = all.filter(r => r.gates > 0).length;
    const totalCust = all.reduce((s, r) => s + r.customers, 0);
    const totalGates = all.reduce((s, r) => s + r.gates, 0);
    const linkedCount = all.filter(r => r.mapping && r.mapping.elmsCabinCode && r.mapping.status === 'verified').length;
    const mapTag = mp => !mp || !mp.elmsCabinCode || mp.status !== 'verified'
      ? chip(lab(ISSUE, 'needs_review'), 'warning')
      : chip(esc(mp.elmsCabinCode), 'success');
    const headings = cols([
      'កាប៊ីន|Cabin', 'សាខា|Branch', 'ទីតាំងកាប៊ីន|Cabin place',
      'ទ្វារចរន្ត|Gates|r', 'អតិថិជន|Customers|r', 'ថាមពលលក់ kWh|Sold kWh|r',
      'Mapping ELMS|ELMS mapping', '',
    ]);
    const grid = cells => cells.map((v, i) => `<span data-label="${esc(headings[i].label)}">${v}</span>`).join('');
    const cabRowsHtml = shown.length ? shown.map(r => {
      const place = L(r.cabin.placeKm, r.cabin.placeEn);
      return `<details data-cab-drop="${esc(r.cabin.id)}"><summary>${grid([
        `<strong>${esc(r.cabin.code)}</strong>`,
        `<span title="${esc(r.branch ? L(r.branch.nameKm, r.branch.nameEn) : r.cabin.branchId)}">${esc(r.cabin.branchId)}</span>`,
        place ? esc(place) : DASH,
        UI.num(r.gates),
        `<span class="obu-cust-badge">${UI.num(r.customers)}</span>`,
        n0(r.billed),
        mapTag(r.mapping),
        `<button type="button" class="btn btn-ghost btn-sm obu-detail-btn" data-cab-modal="${esc(r.cabin.id)}">${L('លម្អិត', 'Detail')}</button>`,
      ])}</summary><div class="obu-body"></div></details>`;
    }).join('') : `<div class="empty-cell">${L('រកមិនឃើញកាប៊ីន', 'No cabin found')}</div>`;

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('កាប៊ីន', 'Cabins'), value: UI.num(all.length), sub: L(`${branchOpts.length} សាខា · Oone Billing`, `${branchOpts.length} branches · Oone Billing`), icon: 'layers', status: L('ពី Billing', 'from Billing') })}
          ${UI.kpi({ label: L('ទ្វារចរន្ត', 'Gates'), value: UI.num(totalGates), sub: L(`មានទ្វារចរន្ត ${withGates} / ${all.length} កាប៊ីន`, `${withGates} / ${all.length} cabins with gates`), icon: 'feeder', status: L('គណនាពី Billing', 'counted from Billing') })}
          ${UI.kpi({ label: L('អតិថិជន', 'Customers'), value: UI.num(totalCust), sub: L('ចុចកាប៊ីនដើម្បីមើលឈ្មោះអតិថិជន', 'Expand a cabin to view customers'), icon: 'users', status: UI.monthLabel(m) })}
          ${UI.kpi({ label: L('ភ្ជាប់ទៅ ELMS', 'Linked to ELMS'), value: linkedCount + ' / ' + all.length, sub: L('មិនភ្ជាប់ដោយស្វ័យប្រវត្តិ', 'never linked automatically'), icon: 'alert-triangle', tone: 'warn' })}
        </div>
        <div class="dbl-filters">${sel('dbl-cab-month', monthOpts(), m)}${sel('dbl-cab-branch', branchOpts, f.branch || '', L('សាខាទាំងអស់', 'All branches'))}${search('dbl-cab-q', f.q)}</div>` +
        UI.card({
          title: L('កាប៊ីនពី Billing', 'Cabins from Billing'),
          sub: L('ចុច › លើកាប៊ីនដើម្បីបង្ហាញបញ្ជីអតិថិជននៅខាងក្រោម · ចុច «លម្អិត» សម្រាប់ព័ត៌មានកាប៊ីនពេញលេញ', 'Expand › on a cabin to view customers under it · click Detail for full cabin info'),
          cls: 'mb-md dbl-unified dbl-cab-tree',
          body: (shown.length ? `<div class="obu-head">${grid(headings.map(x => x.label))}</div>` : '') + cabRowsHtml + ElmsPager.foot('dbl-cab', shown.length, rows.length),
        }),
      bind($c) {
        const lk = buildCabinLookup(B().getSnapshot()?.data || {});
        $c.querySelector('#dbl-cab-month').onchange = e => { f.month = e.target.value; ElmsPager.reset('dbl-cab'); Router.reload(); };
        const brSel = $c.querySelector('#dbl-cab-branch');
        if (brSel) brSel.onchange = () => { f.branch = brSel.value; ElmsPager.reset('dbl-cab'); Router.reload(); };
        bindSearch($c, '#dbl-cab-q', v => { f.q = v; ElmsPager.reset('dbl-cab'); });
        $c.querySelectorAll('[data-cab-modal]').forEach(btn => {
          btn.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            const id = btn.dataset.cabModal;
            _cab = id;
            openCabinModal(id, btn);
          });
          btn.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              const id = btn.dataset.cabModal;
              _cab = id;
              openCabinModal(id, btn);
            }
          });
        });
        $c.querySelectorAll('details[data-cab-drop]').forEach(panel => {
          panel.ontoggle = () => {
            const box = panel.querySelector('.obu-body');
            if (!panel.open || box.childElementCount) return;
            renderCabinCustomerDropdown(box, panel.dataset.cabDrop, m, lk);
          };
        });
      },
    };
  }
  function openCabinModal(id, trigger) {
    const cm = _f.cab.month || B().latestMonth();
    const r = B().getCabins({ month: cm }).find(x => x.cabin.id === id);
    if (!r) return;
    const c = r.cabin;
    const html = cabinDetail(id, true);
    const bd = UI.detailModal({
      id: L('កាប៊ីន ', 'Cabin ') + esc(c.code),
      badge: srcTag(c.src),
      sub: esc(c.demoCode || c.branchId) + ' · ' + L('ទិន្នន័យពី Billing · មើលតែប៉ុណ្ណោះ', 'Data pulled from Billing · view only'),
      sections: [{ title: '', html }],
      trigger,
    });
    bd.classList.add('dbl-modal', 'obu-cabin-modal');
    const body = bd.querySelector('.obu-cab-modal-body');
    if (body) bindCabin(bd, body);
  }
  function cabMonthly(cabinId) {
    const year = B().latestMonth().slice(0, 4), ms = Array.from({ length: 12 }, (_, i) => year + '-' + String(i + 1).padStart(2, '0'));
    return { ms, vals: ms.map(month => B().getBilledEnergy({ cabinId, month })) };
  }
  function lossBlock(r) {
    if (!r) return DASH;
    return kv([
      [L('ខែវិក្កយបត្រ', 'Bill month'), UI.monthLabel(r.month)],
      ['EDC CHECK', r.check === null ? chip(lab(ISSUE, 'no_edc_check'), 'warning') : UI.num(r.check) + ' kWh · ' + dmy(r.checkFrom) + ' → ' + dmy(r.checkTo) + ' 24:00'],
      [L('Billing (Σ វិក្កយបត្រ)', 'Billing (Σ invoices)'), n0(r.billed) + ' kWh · ' + r.invoices + L(' វិក្កយបត្រ', ' invoices') + (r.excluded ? ` <span class="muted-sm">(${L('មិនរាប់ ', 'left out ')}${r.excluded} ${L('ជំនួស/លុប', 'replaced/void')})</span>` : '')],
      [L('វគ្គស្រង់ Billing', 'Billing cycle'), r.cycles.map(c => c.split('|').map(dmy).join(' → ')).join('<br>') || DASH],
      [L('ទីតាំងវាស់', 'Meter side'), r.side === 'unknown' ? lab(ISSUE,'unknown_side') : esc(r.side.toUpperCase())],
      [L('គម្លាតបឋម', 'Provisional difference'), provisional(r)],
      ['Loss kWh', r.loss === null ? DASH : UI.lossValue(UI.num(r.loss), r.pct)],
      ['Loss %', r.pct === null ? DASH : UI.lossPct(r.pct)],
      [L('ស្ថានភាព', 'Status'), flagChips(r)],
    ]) + `<div class="dbl-note">${UI.icon('function')} Loss = EDC CHECK − Σ Billing kWh · Loss % = Loss ÷ EDC CHECK × 100 · ${L('ទិន្នន័យដោយឡែក មិនបញ្ចូលក្នុង P548, K022 ឬ LBP', 'Separate snapshot, not in P548, K022 or LBP')}</div>`;
  }
  const provisional = r => r.comparable || r.difference === null ? DASH :
    UI.lossValue(UI.num(r.difference) + ' kWh · ' + UI.num(r.differencePct, 2) + '%', r.differencePct);
  const flagChips = r => (r.comparable ? ['ok'] : []).concat(r.flags).map(k => k === 'ok' ? chip(L('ប្រៀបធៀបបាន', 'Comparable'), 'success') : tag(ISSUE, k)).join(' ');
  // Keep the two Oone views in the same order on both Billing pages.
  const cabinTabs = () => [
    ['general', L('ព័ត៌មានទូទៅ', 'General')],
    ['customers', L('ទីតាំងប្រើប្រាស់ចរន្ត (IN)', 'Installations (IN)')]
  ];
  function cabinFields(c, branch) {
    const field = (label, value, wide = false) =>
      `<div${wide ? ' class="obu-wide"' : ''}><dt>${label}</dt><dd>${value == null || value === '' ? DASH : esc(value)}</dd></div>`;
    const name = branch && L(branch.nameKm, branch.nameEn);
    return `<dl class="obu-cabin">
      ${field(L('លេខកូដ', 'Code'), c.code)}
      ${field(L('សាខា', 'Branch'), [c.branchId, name].filter(Boolean).join(' '))}
      ${field(L('ម៉ាកកាប៊ីន', 'Cabin brand'), c.brand)}
      ${field(L('តំបន់', 'Area'), c.area)}
      ${field(L('ហ្វា', 'Phase'), c.phase)}
      ${field(L('ប្រភេទ', 'Type'), c.type)}
      ${field(L('វ៉ុល (Primary Voltage)', 'Primary Voltage'), c.primaryVoltageKv == null ? null : c.primaryVoltageKv + ' kV')}
      ${field(L('ទីតាំងកាប៊ីន', 'Cabin place'), L(c.placeKm, c.placeEn))}
      ${field(L('កម្លាំង', 'Capacity'), c.kva == null ? null : c.kva + ' kVA')}
      ${field(L('ថ្ងៃចាប់ផ្តើម', 'Start date'), c.start && dmy(c.start))}
      ${field(L('ជាកម្មសិទ្ធិ', 'Owned'), c.owned == null ? null : c.owned ? L('បាទ', 'Yes') : L('ទេ', 'No'))}
      ${field(L('ដល់ថ្ងៃទី', 'End date'), c.end && dmy(c.end))}
      ${field(L('ទីតាំង', 'Location'), c.location, true)}
      ${field(L('ចំណាំ/សម្គាល់', 'Remarks'), c.note, true)}
    </dl>`;
  }
  const installationHeaders = () => cols([
    'លេខទីតាំង (IN)|Installation no. (IN)', 'ឈ្មោះអតិថិជន|Customer name', 'ស្ថានភាព|Status',
    'ទ្វារចរន្ត|Gate', 'ដុំស្រង់|Route book', 'ប្រភេទអតិថិជន|Customer type',
    'ប្រភេទប្រើប្រាស់|Usage type', 'នាឡិកាស្ទង់|Meter', 'អត្តលេខអតិថិជន|Customer ID', 'លេខប្រអប់|Box no.'
  ]);
  function installationCells(i, customer, gate, meterIds) {
    const value = v => esc(v) || DASH;
    return [value(i.id), customer ? value(L(customer.nameKm, customer.nameEn)) : DASH,
      i.status ? tag(CST, i.status) : DASH, value(gate?.no), value(i.routeBook),
      customer?.type ? typeLab(customer.type) : DASH, value(i.usageType),
      meterIds.map(value).join('<br>') || DASH, value(i.customerId), value(i.boxNo)];
  }

  function cabinDetail(id, asModal = false) {
    const cm = _f.cab.month || B().latestMonth();
    const r = B().getCabins({ month: cm }).find(x => x.cabin.id === id);
    if (!r) return '';
    const c = r.cabin, mp = r.mapping || {}, gates = B().getGates(id, cm), cust = B().getCustomers({ cabin: id, month: cm }), meters = B().getMeters({ cabin: id, month: cm });
    const loss = B().compareLoss({ month: cm }).find(x => x.cabin.id === id);
    const pane = (k, html) => `<div class="dbl-pane" data-pane="${k}"${k === _cabTab ? '' : ' hidden'}>${html}</div>`;
    const data = B().getSnapshot()?.data || {};
    const branch = (data.branches || []).find(x => x.id === c.branchId);
    const chk = (data.demoCheckReadings || []).find(x => x.cabinId === id && x.month === cm);
    const chkSrc = chk ? (chk.src === 'oone_demo_anonymized' ? 'Oone Billing' : srcTag(chk.src)) : '';
    const html = tabs([...cabinTabs(), ['gates', L('ទ្វារចរន្ត', 'Gates')], ['meters', L('នាឡិកាស្ទង់', 'Meters')],
        ['consumption', L('ថាមពលប្រើប្រាស់', 'Consumption')], ['loss', L('ប្រៀបធៀប Loss', 'Loss comparison')]], _cabTab) +
      pane('general', cabinFields(c, branch) + kv([
        [L('ថ្ងៃស្រង់', 'Reading day'), esc(c.readDay)],
        [L('ចំនួនទ្វារចរន្ត', 'Gates'), UI.num(r.gates)], [L('ចំនួនអតិថិជន', 'Customers'), UI.num(r.customers)], [L('ថាមពលលក់សរុប', 'Energy sold'), n0(r.billed) + ' kWh · ' + UI.monthLabel(r.month)],
        [L('ទ្វារចរន្ត 22 kV', 'Feeder'), mp.elmsFeeder
          ? esc(mp.elmsFeeder) + (mp.status === 'needs_review' ? ' ' + chip(lab(ISSUE, 'needs_review'), 'warning') : '')
          : mp.candidate
            ? chip(lab(ISSUE, 'needs_review'), 'warning') + ` <span class="muted-sm">${L('មិនទាន់ភ្ជាប់', 'Not linked yet')} (${esc(mp.candidate)})</span>`
            : `<span class="muted-sm">${L('ELMS · មិនទាន់ភ្ជាប់', 'ELMS · not linked yet')}</span>`],
        [L('ត្រង់ស្វូ', 'Transformer'), mp.elmsTransformerCode ? esc(mp.elmsTransformerCode) : chip(lab(ISSUE, 'no_transformer'), 'neutral') + ` <span class="muted-sm">${L('មិនទាន់មានទិន្នន័យបញ្ជាក់', 'confirmation data unavailable')}</span>`],
        ['EDC CHECK', loss && loss.check !== null ? UI.num(loss.check) + ' kWh' + (chkSrc ? ` <span class="muted-sm">(${chkSrc})</span>` : '') : chip(lab(ISSUE, 'no_edc_check'), 'warning')],
        [L('កាប៊ីន ELMS', 'ELMS cabin'), mp.elmsCabinCode ? esc(mp.elmsCabinCode) : chip(lab(ISSUE, 'needs_review'), 'warning') + ' ' + (mp.candidate
          ? L(`មិនភ្ជាប់ទៅ ${esc(mp.candidate)} ដោយស្វ័យប្រវត្តិ · មិនទាន់មានភស្តុតាងថាជាកាប៊ីនដូចគ្នា`, `Not linked to ${esc(mp.candidate)} automatically · no proof yet that it is the same cabin`)
          : L('រកមិនឃើញកាប៊ីន ELMS', 'No ELMS cabin found'))],
        [L('ប្រភព', 'Source'), srcTag(c.src)],
      ])) +
      pane('gates', UI.table(cols(['ទ្វារចរន្ត|Gate', 'អតិថិជន|Customers|r', 'kWh|kWh|r']), gates.map(g => [`<strong>${L('ទ្វារចរន្ត ', 'Gate ')}${esc(g.no)}</strong>`, UI.num(g.customers), n0(g.billed)]),
        { foot: [L('សរុប', 'Total'), UI.num(gates.reduce((s, g) => s + g.customers, 0)), n0(gates.reduce((s, g) => s + (g.billed || 0), 0))] }) +
        (cust.some(x => !x.gate) ? `<div class="dbl-note">${UI.icon('alert-triangle')} ${cust.filter(x => !x.gate).length} ${L('អតិថិជនគ្មានទ្វារចរន្ត (រាប់ក្នុងកាប៊ីន តែមិននៅក្នុងទ្វារណាមួយ)', 'customer(s) without a gate (in the cabin total, in no gate)')}</div>` : '')) +
      pane('customers', UI.table([...installationHeaders(), ...cols(['kWh|kWh|r'])],
        cust.map(x => ({ attrs: `data-record-details data-dbl-in="${esc(x.installation?.id)}" data-dbl-cust="${esc(x.customer.id)}" data-dbl-month="${esc(cm)}" tabindex="0"`,
          cells: [...installationCells(x.installation, x.customer, x.gate, x.meter ? [x.meter.id] : []), n0(x.kwh)] })),
        { foot: [L('សរុប', 'Total'), ...Array(installationHeaders().length - 1).fill(''), n0(cust.reduce((s, x) => s + (x.kwh || 0), 0))] })) +
      pane('meters', UI.table([...meterHeaders(), ...cols(['លេខទីតាំងប្រើប្រាស់ (IN)|Installation no. (IN)', 'ទ្វារចរន្ត|Gate'])],
        meters.map(x => [...meterCells(x), esc(x.meter.installationId), x.gate ? esc(x.gate.no) : DASH]), {cls:'obu-grid'})) +
      pane('consumption', `<div id="dbl-cab-chart" class="dbl-chart"></div>`) +
      pane('loss', lossBlock(loss));
    if (asModal) {
      return `<div class="obu-cab-modal-body">${html}</div>`;
    }
    return UI.card({ title: L('កាប៊ីន ', 'Cabin ') + esc(c.code) + ' · ' + esc(c.demoCode), sub: L('ទិន្នន័យដែលបានទាញពី Billing · មើលតែប៉ុណ្ណោះ', 'Data pulled from Billing · view only'),
      body: html, cls: 'dbl-detail' });
  }
  function bindCabin($c, box) {
    if (!box || !box.firstElementChild) return;
    const draw = () => {
      const el = box.querySelector('#dbl-cab-chart');
      if (!el || el.closest('[hidden]') || el.dataset.drawn) return;
      const s = cabMonthly(_cab);
      Chart.bar(el, [{ label: L('ថាមពលលក់', 'Energy sold'), data: s.vals, color: 'var(--c-primary)' }], s.ms.map(m => UI.monthLabel(m, true)), { unit: 'kWh', pointLabels: s.ms.map(m => UI.monthLabel(m)) });
      el.dataset.drawn = '1';
    };
    bindTabs(box.querySelector('.dbl-tabs').parentElement, k => { _cabTab = k; draw(); });
    draw();
    bindOpen(box, 'data-dbl-cust', openCustomer);
    bindGo(box);
    if (typeof Access !== 'undefined') Access.apply(box);
  }

  /* ═══ 4. Customer meters ════════════════════════════════ */
  function pgMeters() {
    const f = _f.mt, mtMonth = f.month && f.month !== 'all' ? f.month : '', all = B().getMeters({ month: mtMonth }), rows = B().getMeters(Object.assign({}, f, { month: mtMonth })), shown = ElmsPager.slice('dbl-mt', rows, 25);
    const repl = all.filter(r => r.replacedBy).length;
    const activeMeters = all.filter(r => r.meter.status === 'active');
    const activeMfs = [...new Set(activeMeters.map(r => r.meter.mf).filter(v => v != null))].sort((a, b) => a - b);
    const allMfs = [...new Set(all.map(r => r.meter.mf).filter(v => v != null))].sort((a, b) => a - b);
    const mfSub = (activeMfs.length ? 'kWh · MF ' + activeMfs.join(', ') : 'kWh') +
      (allMfs.some(v => !activeMfs.includes(v)) ? ` (${L('ឈប់ប្រើ MF ', 'removed MF ')}${allMfs.filter(v => !activeMfs.includes(v)).join(', ')})` : '');
    const allCust = B().getCustomers();
    const activeNoMeter = allCust.filter(r => !r.meter && r.customer.status === 'active').length;
    const closedNoMeter = allCust.filter(r => !r.meter && r.customer.status === 'closed').length;
    return {
      html: `<div class="dbl-note dbl-note-box">${UI.icon('gauge')} ${L('នាឡិកាស្ទង់អតិថិជន (Billing) ខុសពីនាឡិកា EDC CHECK ដែលវាស់ថាមពលចូលកាប៊ីន។ EDC CHECK នៅ ទិន្នន័យមេចែកចាយ › EDC CHECK។', 'Customer meters (Billing) are not the EDC CHECK meters that measure the energy into a cabin. EDC CHECK meters are in Distribution master data › EDC CHECK.')}</div>
        <div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់អតិថិជន', 'Customer meters'), value: UI.num(all.length), sub: L('រួមទាំងនាឡិកាដែលបានប្តូរ', 'incl. replaced meters'), icon: 'gauge', status: L('ពី Billing', 'from Billing') })}
          ${UI.kpi({ label: L('កំពុងប្រើ', 'In use'), value: UI.num(activeMeters.length), sub: mfSub, icon: 'check-circle', status: L('សកម្ម', 'active') })}
          ${UI.kpi({ label: L('ប្តូរនាឡិកាកណ្តាលខែ', 'Changed mid-cycle'), value: UI.num(repl), sub: L('អំណាននាឡិកាទាំងពីរ', 'both meters read'), icon: 'arrow-left-right', status: L('ត្រូវផ្ទៀងផ្ទាត់', 'to check') })}
          ${UI.kpi({ label: L('អតិថិជនសកម្មគ្មាននាឡិកា', 'Active customers without a meter'), value: UI.num(activeNoMeter), sub: closedNoMeter ? L(`+${closedNoMeter} ឈប់ប្រើ · មិនរាប់ជាប៉ាន់ស្មាន`, `+${closedNoMeter} closed · not estimated`) : L('ចេញវិក្កយបត្រតាមការប៉ាន់ស្មាន', 'billed on an estimate'), icon: 'alert-triangle', tone: activeNoMeter ? 'warn' : undefined, go: '/dst/billing/reconciliation' })}
        </div>
        <div class="dbl-filters">
          ${sel('dbl-mt-month', monthOpts(true), f.month || 'all')}
          ${sel('dbl-mt-cabin', cabinOpts(), f.cabin, L('កាប៊ីនទាំងអស់', 'All cabins'))}
          ${sel('dbl-mt-st', Object.keys(MST).map(k => [k, lab(MST, k)]), f.status, L('ស្ថានភាពទាំងអស់', 'All statuses'))}
          ${search('dbl-mt-q', f.q)}
        </div>` +
        UI.card({ title: L('នាឡិកាស្ទង់អតិថិជន', 'Customer meters'), sub: L('ចុចជួរដើម្បីមើលប្រវត្តិអំណាន និងការប្តូរនាឡិកា', 'Click a row to see the readings and meter changes'),
          body: UI.table([...meterHeaders(), ...cols(['លេខទីតាំងប្រើប្រាស់ (IN)|Installation no. (IN)', 'កាប៊ីន / ទ្វារ|Cabin / gate', ''])],
            shown.map(r => ({ attrs: `data-record-details data-dbl-meter="${esc(r.meter.id)}" tabindex="0"`, cells: [...meterCells(r),
              r.installation ? esc(r.installation.id) : DASH, r.cabin ? `${cabName(r.cabin)} / ${r.gate ? esc(r.gate.no) : DASH}` : cabName(null), viewBtn('data-dbl-meter', r.meter.id)] })),
            { cls: 'obu-grid', empty: L('រកមិនឃើញនាឡិកា', 'No meter found') }) + ElmsPager.foot('dbl-mt', shown.length, rows.length), cls: 'pin-list' }),
      bind($c) {
        $c.querySelector('#dbl-mt-month').onchange = e => { f.month = e.target.value === 'all' ? '' : e.target.value; ElmsPager.reset('dbl-mt'); Router.reload(); };
        ['cabin', 'status'].forEach(k => { const el = $c.querySelector(k === 'cabin' ? '#dbl-mt-cabin' : '#dbl-mt-st'); el.onchange = () => { f[k] = el.value; ElmsPager.reset('dbl-mt'); Router.reload(); }; });
        bindSearch($c, '#dbl-mt-q', v => { f.q = v; ElmsPager.reset('dbl-mt'); });
        bindOpen($c, 'data-dbl-meter', openMeter);
      },
    };
  }
  function openMeter(id, trigger) {
    const r = B().getMeters().find(x => x.meter.id === id);
    if (!r) return;
    const mt = r.meter, rd = B().getReadings(id);
    const repl = r.replacedBy ? L(`ប្តូរដោយ ${esc(r.replacedBy.meterId)} ថ្ងៃ ${dmy(r.replacedBy.start)}`, `Replaced by ${esc(r.replacedBy.meterId)} on ${dmy(r.replacedBy.start)}`)
      : r.assignment && r.assignment.reason === 'replace' ? L(`ជំនួស ${esc(r.assignment.replaces)} ថ្ងៃ ${dmy(r.assignment.start)}`, `Replaces ${esc(r.assignment.replaces)} on ${dmy(r.assignment.start)}`) : '';
    const modal = UI.detailModal({ id: esc(mt.id), badge: srcTag(mt.src), sub: L('នាឡិកាស្ទង់អតិថិជន', 'Customer meter') + ' · ' + esc(mt.installationId) + ' · ' + (r.cabin ? L('កាប៊ីន ', 'Cabin ') + esc(r.cabin.code) : lab(ISSUE, 'no_cabin')), trigger,
      sections: [
        { title: L('នាឡិកាស្ទង់','Meters'), html: UI.table(meterHeaders(), [meterCells(r)], {cls:'obu-grid'}) +
          kv([[L('អត្តលេខអតិថិជន','Customer ID'),esc(mt.customerId)]].concat(repl ? [[L('ប្តូរនាឡិកា','Meter change'),repl]] : [])) },
        { title: L('ប្រវត្តិអំណាន', 'Reading history'), html: UI.table(cols(['ថ្ងៃ|Date', 'អំណាន|Reading|r', 'ប្រើ kWh|Used kWh|r', 'ចំណាំ|Note']),
          rd.slice().reverse().map((x, i, a) => { const p = a[i + 1]; return [dmy(x.date), UI.num(x.value), p && x.note !== 'installed' ? UI.num((x.value - p.value) * mt.mf) : DASH, x.note === 'removed' ? L('អំណានចុងក្រោយ ពេលដក', 'Final reading at removal') : x.note === 'installed' ? L('អំណានដំបូង ពេលដំឡើង', 'First reading at install') : esc(x.note)]; })) },
      ] });
    modal.classList.add('dbl-modal');
  }

  /* ═══ 5. Consumption ════════════════════════════════════ */
  function pgConsumption() {
    const all = B().getCustomers();
    const key = r => r.installation?.id || r.customer.id;
    const current = all.find(r => key(r) === _cust) || all[0];
    /* no data pulled yet: same layout as with data, every figure empty */
    if (!current) {
      const none = L('គ្មានទិន្នន័យ', 'No data');
      return { html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('មធ្យមប្រើប្រាស់ប្រចាំខែ', 'Monthly average'), value: '—', sub: '0 / 12 ' + L('ខែមានទិន្នន័យ', 'months with data'), icon: 'activity', status: L('ពី Billing', 'From Billing') })}
          ${UI.kpi({ label: L('ខែចុងក្រោយ', 'Latest month'), value: '—', sub: none, icon: 'zap', status: UI.monthLabel(DataService.getMonth()) })}
          ${UI.kpi({ label: L('ប្រែប្រួលធៀបខែមុន', 'Change from last month'), value: '—', sub: none, icon: 'trend-down', status: L('ធៀបខែមុន', 'vs previous month') })}
          ${UI.kpi({ label: L('ផ្ទៀងផ្ទាត់អំណាន', 'Reading check'), value: '—', sub: L('ខែដែលអំណានត្រូវនឹង Billing', 'months where readings match billing'), icon: 'check-circle', status: L('ត្រូវគ្នា', 'match') })}
        </div>` +
        UI.card({ title: L('បញ្ជីអតិថិជន', 'Customers'), sub: L('ចុចជួរដើម្បីមើលប្រវត្តិ ១២ ខែ និងការផ្ទៀងផ្ទាត់អំណាន', 'Click a row to see the 12-month history and the reading check'), cls: 'mb-md pin-list',
          body: UI.table(cols(['អត្តលេខអតិថិជន|Customer ID', 'ឈ្មោះអតិថិជន|Customer name', 'លេខទីតាំង (IN)|Installation no. (IN)', 'លេខគណនី (ID)|Account (ID)', 'កាប៊ីន|Cabin', 'ខែចុងក្រោយ kWh|Latest kWh|r', 'មធ្យម kWh|Average kWh|r', 'ផ្ទៀងផ្ទាត់អំណាន|Reading check']), [], { empty: none }) }) +
        UI.card({ title: L('ប្រវត្តិប្រើប្រាស់ ១២ ខែ', '12-month consumption'), sub: L('Billing kWh តាមខែវិក្កយបត្រ', 'Billed kWh by bill month'), cls: 'mb-md', body: `<div class="empty-cell">${none}</div>` }) +
        UI.card({ title: L('ផ្ទៀងផ្ទាត់អំណាន', 'Reading check'), sub: L('ប្រើ Billing kWh ជាតម្លៃលក់ · ប្រើការគណនាពីអំណានសម្រាប់ផ្ទៀងផ្ទាត់', 'Billed kWh is the sale · the reading calculation is the check'),
          body: `<div class="dbl-formula">Consumption = (Current Reading − Previous Reading) × MF</div><div class="empty-cell">${none}</div>` }) };
    }
    _cust = key(current);
    const s = B().getConsumption({ customerId: current.customer.id, installationId: current.installation?.id });
    const cf = _f.cn, cm = cf.month && cf.month !== 'all' ? cf.month : '';
    const vals = s.series.filter(v => v !== null), recs = cm ? s.records.filter(r => r.month === cm) : s.records;
    const last = recs[recs.length - 1] || null;
    const allIdx = last ? s.records.findIndex(r => r.month === last.month) : -1;
    const prev = allIdx > 0 ? s.records[allIdx - 1] : null;
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const delta = Number.isFinite(last?.kwhBilled) && Number.isFinite(prev?.kwhBilled) && prev.kwhBilled !== 0 ? (last.kwhBilled - prev.kwhBilled) / prev.kwhBilled * 100 : null;
    const seg = last && last.segments?.length === 1 ? last.segments[0] : null;
    const cnShown = ElmsPager.slice('dbl-cn', all, 25);
    return {
      html: `<div class="dbl-filters">
          ${sel('dbl-cn-month', monthOpts(true), cf.month || 'all')}
          <label class="dbl-inline">${L('អតិថិជន', 'Customer')} ${sel('dbl-cn-cust', all.map(r => [key(r), esc(r.customer.id) + ' · ' + esc(L(r.customer.nameKm, r.customer.nameEn)) + ' · ' + (r.installation ? esc(r.installation.id) : '') + ' · ' + (r.cabin ? esc(r.cabin.code) : lab(ISSUE, 'no_cabin'))]), _cust)}</label>
          <button type="button" class="btn btn-ghost btn-sm" data-dbl-in="${esc(current.installation?.id)}" data-dbl-cust="${esc(current.customer.id)}" data-dbl-month="${esc(cm || B().latestMonth())}">${L('ព័ត៌មានអតិថិជន', 'Customer details')}</button>
        </div>
        <div class="kpi-grid">
          ${UI.kpi({ label: L('មធ្យមប្រើប្រាស់ប្រចាំខែ', 'Monthly average'), value: avg === null ? '—' : UI.num(avg) + ' kWh', sub: vals.length + ' / 12 ' + L('ខែមានទិន្នន័យ', 'months with data'), icon: 'activity', status: s.months[0].slice(0, 4) })}
          ${UI.kpi({ label: L('ខែចុងក្រោយ', 'Latest month'), value: Number.isFinite(last?.kwhBilled) ? UI.num(last.kwhBilled) + ' kWh' : '—', sub: last ? dmy(last.from) + ' → ' + dmy(last.to) : '', icon: 'zap', status: last ? UI.monthLabel(last.month) : '' })}
          ${UI.kpi({ label: L('ប្រែប្រួលធៀបខែមុន', 'Change from last month'), value: delta === null ? '—' : (delta > 0 ? '+' : '') + UI.num(delta, 1) + '%', sub: Number.isFinite(prev?.kwhBilled) ? UI.num(prev.kwhBilled) + ' kWh · ' + UI.monthLabel(prev.month) : '', icon: 'trend-down', ring: null, status: L('ធៀបខែមុន', 'vs previous month') })}
          ${UI.kpi({ label: L('ផ្ទៀងផ្ទាត់អំណាន', 'Reading check'), value: recs.filter(r => Number.isFinite(r.kwhBilled) && r.kwhCalc === r.kwhBilled).length + ' / ' + recs.length + ' ' + L('ខែ', 'mo'), sub: L('ខែដែលអំណានត្រូវនឹង Billing', 'months where readings match billing'), icon: 'check-circle', status: L('ត្រូវគ្នា', 'match') })}
        </div>` +
        /* every customer as a list, like the other tabs; a row shows that customer's history below */
        UI.card({ title: L('បញ្ជីអតិថិជន', 'Customers'), sub: L('ចុចជួរដើម្បីមើលប្រវត្តិ ១២ ខែ និងការផ្ទៀងផ្ទាត់អំណាន', 'Click a row to see the 12-month history and the reading check') + (cm ? ' · ' + UI.monthLabel(cm) : ''), cls: 'mb-md pin-list',
          body: UI.table(cols(['អត្តលេខអតិថិជន|Customer ID', 'ឈ្មោះអតិថិជន|Customer name', 'លេខទីតាំង (IN)|Installation no. (IN)', 'លេខគណនី (ID)|Account (ID)', 'កាប៊ីន|Cabin', 'ខែចុងក្រោយ kWh|Latest kWh|r', 'មធ្យម kWh|Average kWh|r', 'ផ្ទៀងផ្ទាត់អំណាន|Reading check']),
            cnShown.map(r => { const k = key(r), c = B().getConsumption({ customerId: r.customer.id, installationId: r.installation?.id });
              const rr = cm ? c.records.filter(x => x.month === cm) : c.records, lr = rr[rr.length - 1], v = c.series.filter(x => x !== null);
              const ok = rr.filter(x => Number.isFinite(x.kwhBilled) && x.kwhCalc === x.kwhBilled).length;
              return { cls: k === _cust ? 'row-hl' : '', attrs: `data-dbl-pick="${esc(k)}" tabindex="0" role="button" style="cursor:pointer"`, cells: [`<strong>${esc(r.customer.id)}</strong>`, esc(L(r.customer.nameKm, r.customer.nameEn)), esc(r.installation?.id || '—'),
                r.account ? esc(r.account.id) : DASH, r.cabin ? esc(r.cabin.code) : lab(ISSUE, 'no_cabin'), lr && Number.isFinite(lr.kwhBilled) ? UI.num(lr.kwhBilled) : DASH, v.length ? UI.num(v.reduce((a, b) => a + b, 0) / v.length) : DASH,
                rr.length ? chip(ok + ' / ' + rr.length, ok === rr.length ? 'success' : 'warning') : DASH] }; }), { empty: L('គ្មានទិន្នន័យ', 'No data') }) + ElmsPager.foot('dbl-cn', cnShown.length, all.length) }) +
        UI.card({ title: L('ប្រវត្តិប្រើប្រាស់ ១២ ខែ', '12-month consumption') + ' · ' + esc(_cust), sub: L('Billing kWh តាមខែវិក្កយបត្រ · ខែគ្មានទិន្នន័យបង្ហាញ «—»', 'Billed kWh by bill month · a month without data shows «—»'),
          body: installationSummary(current) + '<div id="dbl-cn-chart" class="dbl-chart"></div>', cls: 'mb-md' }) +
        UI.card({ title: L('ផ្ទៀងផ្ទាត់អំណាន', 'Reading check'), sub: L('ប្រើ Billing kWh ជាតម្លៃលក់ · ប្រើការគណនាពីអំណានសម្រាប់ផ្ទៀងផ្ទាត់', 'Billed kWh is the sale · the reading calculation is the check'),
          body: `<div class="dbl-formula">Consumption = (Current Reading − Previous Reading) × MF${seg ? ` <span class="muted-sm">·</span> <strong>${UI.num(last.kwhCalc)} kWh = (${UI.num(seg.curr)} − ${UI.num(seg.prev)}) × ${UI.num(seg.mf)}</strong>` : ''}</div>` + consTable(recs.slice().reverse()) }),
      bind($c) {
        $c.querySelector('#dbl-cn-month').onchange = e => { cf.month = e.target.value === 'all' ? '' : e.target.value; ElmsPager.reset('dbl-cn'); Router.reload(); };
        $c.querySelector('#dbl-cn-cust').onchange = e => { _cust = e.target.value; Router.reload(); };
        $c.querySelectorAll('[data-dbl-pick]').forEach(tr => { const go = () => { _cust = tr.dataset.dblPick; Router.reload(); }; tr.onclick = go; tr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
        bindOpen($c, 'data-dbl-cust', openCustomer);
        Chart.bar($c.querySelector('#dbl-cn-chart'), [{ label: 'kWh', data: s.series, color: 'var(--c-primary)' }], s.months.map(m => UI.monthLabel(m, true)), { unit: 'kWh', pointLabels: s.months.map(m => UI.monthLabel(m)) });
      },
    };
  }

  /* ═══ 6. Invoices ═══════════════════════════════════════ */
  function pgInvoices() {
    const f = _f.inv, ms = B().months().filter(m => B().getInvoices({ month: m }).length);
    if (f.month === '') f.month = B().latestMonth();
    const rows = B().getInvoices(f), shown = ElmsPager.slice('dbl-inv', rows, 25);
    const mo = f.month ? B().getInvoices({ month: f.month }) : B().getInvoices();
    const valid = mo.filter(B().validInv);
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('វិក្កយបត្រ', 'Invoices'), value: UI.num(mo.length), sub: f.month ? UI.monthLabel(f.month) : L('គ្រប់ខែ', 'all months'), icon: 'file-text', status: L('ពី Billing', 'from Billing') })}
          ${UI.kpi({ label: L('ថាមពលបានចេញវិក្កយបត្រ', 'Billed energy'), value: valid.length ? UI.num(valid.reduce((s, x) => s + x.kwh, 0)) + ' kWh' : '—', sub: L('មិនរាប់វិក្កយបត្រជំនួស ឬលុប', 'replaced or void bills left out'), icon: 'zap', status: UI.num(valid.length) + L(' វិក្កយបត្ររាប់', ' counted') })}
          ${UI.kpi({ label: L('មិនរាប់', 'Left out'), value: UI.num(mo.length - valid.length), sub: L('ត្រូវបានជំនួស ឬលុបចោល', 'replaced or void'), icon: 'minus', status: L('មិនចូល Loss', 'not in loss') })}
          ${UI.kpi({ label: L('កែតម្រូវ', 'Adjusted'), value: UI.num(mo.filter(x => x.status === 'adjusted').length), sub: L('មានប្រវត្តិកែតម្រូវ', 'with adjustment history'), icon: 'clock', status: L('រាប់តែវិក្កយបត្រថ្មី', 'new bill counted') })}
        </div>
        <div class="dbl-filters">
          ${sel('dbl-inv-month', ms.slice().reverse().map(m => [m, UI.monthLabel(m)]).concat([['all', L('គ្រប់ខែ', 'All months')]]), f.month || 'all')}
          ${sel('dbl-inv-cabin', cabinOpts(), f.cabin, L('កាប៊ីនទាំងអស់', 'All cabins'))}
          ${sel('dbl-inv-st', Object.keys(INV).map(k => [k, lab(INV, k)]), f.status, L('ស្ថានភាពទាំងអស់', 'All statuses'))}
          ${search('dbl-inv-q', f.q)}
        </div>` +
        UI.card({ title: L('វិក្កយបត្រ', 'Invoices'), sub: L('តែព័ត៌មានសម្រាប់គណនា Loss · គ្មានការចេញវិក្កយបត្រ ទទួលប្រាក់ កែប្រែ ឬលុប', 'Only the fields for loss · no billing, payment, edit or delete'),
          body: invTable(shown) + ElmsPager.foot('dbl-inv', shown.length, rows.length), cls: 'pin-list' }),
      bind($c) {
        const m = $c.querySelector('#dbl-inv-month'); m.onchange = () => { f.month = m.value === 'all' ? null : m.value; ElmsPager.reset('dbl-inv'); Router.reload(); };
        [['#dbl-inv-cabin', 'cabin'], ['#dbl-inv-st', 'status']].forEach(([id, k]) => { const el = $c.querySelector(id); el.onchange = () => { f[k] = el.value; ElmsPager.reset('dbl-inv'); Router.reload(); }; });
        bindSearch($c, '#dbl-inv-q', v => { f.q = v; ElmsPager.reset('dbl-inv'); });
      },
    };
  }

  /* ═══ 7. Reconciliation and the loss comparison ════ */
  function issueText(x) {
    const d = x.detail || {};
    switch (x.status) {
      case 'linked': return L(`កាប៊ីន ${esc(d.cabin)} · ទ្វារ ${esc(d.gate)} · មាននាឡិកា`, `Cabin ${esc(d.cabin)} · gate ${esc(d.gate)} · has a meter`);
      case 'no_cabin': return L('IN មិនមានកាប៊ីន · មិនរាប់ក្នុងសរុបកាប៊ីនណាមួយ', 'The IN has no cabin · not in any cabin total');
      case 'no_gate': return L(`កាប៊ីន ${esc(d.cabin)} · គ្មាន Mapping ទ្វារចរន្ត`, `Cabin ${esc(d.cabin)} · no gate mapping`);
      case 'no_meter': return L('មិនអាចផ្ទៀងផ្ទាត់នាឡិកាក្នុងវគ្គនេះ', 'Meter coverage could not be confirmed for the period');
      case 'no_transformer': return L('មិនទាន់មានទិន្នន័យត្រង់ស្វូក្នុងទិន្នន័យមេចែកចាយ', 'Transformer data is not available in Distribution master data');
      case 'needs_review': return d.candidate ? L(`មិនភ្ជាប់ទៅ ${esc(d.candidate)} ដោយស្វ័យប្រវត្តិ · ត្រូវនាយកដ្ឋានបញ្ជាក់`, `Not linked to ${esc(d.candidate)} automatically · the department must confirm`) : L('រកមិនឃើញកាប៊ីន ELMS', 'No ELMS cabin found');
      case 'no_edc_check': return L(`${esc(d.demo)} · គ្មានទិន្នន័យថាមពលចូល · មិនគណនា Loss`, `${esc(d.demo)} · no input energy · no loss computed`);
      case 'period_mismatch': return d.gap == null ? lab(ISSUE,x.status) : L(`ខុស ${d.gap} ថ្ងៃ`, `${d.gap} days apart`);
      case 'reading_mismatch': return L(`${UI.monthLabel(d.month)} · គណនា ${UI.num(d.calc)} kWh ធៀប Billing ${UI.num(d.billed)} kWh`, `${UI.monthLabel(d.month)} · calculated ${UI.num(d.calc)} kWh vs billed ${UI.num(d.billed)} kWh`);
      case 'duplicate': return L(`${esc(x.id)} Record ស្ទួនក្នុង Sync ចុងក្រោយ · មិនរក្សាទុកពីរដង`, `${esc(x.id)} duplicate record(s) in the last sync · not saved twice`);
      default: return lab(ISSUE, x.status);
    }
  }
  const KIND = { installation: ['ទីតាំងប្រើប្រាស់', 'Installation'], consumption: ['ប្រើប្រាស់', 'Consumption'], cabin: ['កាប៊ីន', 'Cabin'], sync: ['Sync', 'Sync'] };
  // Read-only projection of the current snapshot. All comparisons come from compareLoss.
  const CABIN_SUMMARY_COLS = [
    'សាខា|Branch', 'កាប៊ីន|Cabin', 'អតិថិជន|Customers|r',
    'ចាប់ពី|From', 'ដល់|To', 'EDC CHECK|EDC CHECK|r',
    'លក់|Billed|r', 'គម្លាត|Difference|r', 'គម្លាត %|Diff. %|r',
  ];
  function buildCabinSummaryRow(r, custCount) {
    const val = v => v === null || v === undefined || v === '' ? DASH : esc(v);
    const pct = v => v == null ? DASH : UI.num(v, 2) + '%';
    const cycle = r.check == null && r.cycles.length === 1 ? r.cycles[0].split('|') : [];
    return [
      val(r.cabin.branchId),
      val(r.cabin.code),
      `<span class="obu-cust-badge">${UI.num(custCount)}</span>`,
      dmy(r.checkFrom || cycle[0]),
      dmy(r.checkTo || cycle[1]),
      n0(r.check),
      r.invoices ? n0(r.billed) : DASH,
      n0(r.difference),
      pct(r.differencePct),
    ];
  }

  function openCabinDetail(id, initialMonth, trigger) {
    const data = B().getSnapshot()?.data || {};
    const list = key => data[key] || [];
    const val = v => v === null || v === undefined || v === '' ? DASH : esc(v);
    const fields = pairs => `<dl class="obu-fields">${pairs.map(([k, v, color]) => `<div><dt>${k}</dt><dd${color ? ` style="color:${color}"` : ''}>${val(v)}</dd></div>`).join('')}</dl>`;
    const section = (title, content) => `<h4>${title}</h4>${content}`;
    const curMonth = initialMonth || _f.rec.month || B().lossMonth();
    const cache = new Map([[curMonth, B().compareLoss({ month: curMonth })]]);
    const initR = cache.get(curMonth).find(x => x.cabin.id === id);
    if (!initR) return;
    const c = initR.cabin;
    const branch = list('branches').find(x => x.id === c.branchId);
    const custCount = list('installations').filter(i => i.cabinId === id).length;
    const bills = B().getInvoices({ cabin: id });
    const checks = list('demoCheckReadings').filter(x => x.cabinId === id);
    const periods = [...new Set([curMonth, ...checks.map(x => x.month), ...bills.map(x => x.month)])].sort().reverse();
    const summaryHeadings = cols(CABIN_SUMMARY_COLS);
    const readingsHtml = `<div class="obu-periods">${periods.map(m => `<button type="button" data-period="${esc(m)}" aria-pressed="${m === curMonth}">${UI.monthLabel(m)}</button>`).join('')}</div><div class="obu-period"></div>`;
    const generalHtml = cabinFields(c, branch) + kv([
      [L('ថ្ងៃស្រង់', 'Reading day'), esc(c.readDay)],
      [L('ចំនួនទ្វារចរន្ត', 'Gates'), UI.num(initR.gates)],
      [L('ចំនួនអតិថិជន', 'Customers'), UI.num(custCount)],
      [L('ថាមពលលក់សរុប', 'Energy sold'), n0(initR.billed) + ' kWh · ' + UI.monthLabel(initR.month)],
    ]);
    const html = `<div class="obu-cabin-detail">` +
      tabs([
        ['readings', L('អំណាន នាឡិកា និង Mapping', 'Readings, meters & mapping')],
        ['general', L('ព័ត៌មានទូទៅកាប៊ីន', 'Cabin info')],
      ], 'readings') +
      `<div class="dbl-pane" data-pane="readings">${readingsHtml}</div>` +
      `<div class="dbl-pane" data-pane="general" hidden>${generalHtml}</div>` +
      `</div>`;
    const bd = UI.detailModal({
      id: esc(c.code),
      badge: srcTag(c.src),
      sub: esc(c.demoCode || c.branchId) + ' · ' + L('ទិន្នន័យពី Billing · មើលតែប៉ុណ្ណោះ', 'Data pulled from Billing · view only'),
      sections: [{ title: '', html }],
      trigger,
    });
    bd.classList.add('dbl-modal', 'obu-cabin-modal');
    const root = bd.querySelector('.obu-cabin-detail');
    if (!root) return;
    bindTabs(root);
    function render(m) {
      if (!cache.has(m)) cache.set(m, B().compareLoss({ month: m }));
      const r = cache.get(m).find(x => x.cabin.id === id);
      if (!r) return;
      const map = r.mapping || {};
      const registers = checks.filter(x => x.month === m).flatMap(x => (x.registers || []).map(t => ({ ...t, check: x })));
      const meterRows = B().getMeters({ month: m, cabin: id }).map(t => [...meterCells(t), val(t.meter.installationId)]);
      for (const t of map.checkMeters || []) {
        const reg = registers.find(x => x.meterId === t.id);
        const last = reg?.curr == null ? null : { value: reg.curr, date: reg.check.to };
        meterRows.push([...meterCells({ meter: { ...t, mf: reg?.mf }, last, check: true }), val(map.checkInstallationId)]);
      }
      const readRows = registers.map(t => ['EDC CHECK', val(t.check.checkInstallationId || map.checkInstallationId), val(t.meterId), dmy(t.check.from), dmy(t.check.to), val(t.check.days), val(t.prev), val(t.curr), val(t.mf), n0(t.kwh), DASH, DASH]);
      for (const b of bills.filter(x => x.month === m)) {
        const usage = list('consumption').filter(x => x.installationId === b.installationId && x.month === m && x.from === b.from && x.to === b.to);
        const u = usage.length === 1 && B().validInv(b) ? usage[0] : null;
        // A meter change can span two registers on one bill. Show its energy only once.
        const stack = (key, fallback = DASH) => u?.segments?.map(t => val(t[key])).join('<br>') || fallback;
        readRows.push([val(b.no), val(b.installationId), stack('meterId', val(b.meterId)), dmy(b.from), dmy(b.to), val(u?.days), stack('prev'), stack('curr'), stack('mf'), n0(b.kwh), dmy(b.issuedOn), tag(INV, b.status)]);
      }
      root.querySelectorAll('[data-period]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.period === m)));
      const periodBox = root.querySelector('.obu-period');
      if (periodBox) {
        periodBox.innerHTML =
          section(UI.monthLabel(m) + ' · kWh', UI.table(summaryHeadings, [buildCabinSummaryRow(r, custCount)]) + flagChips(r)) +
          section(L('អំណាន និងវិក្កយបត្រ', 'Readings and invoices'), UI.table(cols([
            'លេខវិក្កយបត្រ / EDC CHECK|Invoice no. / EDC CHECK', 'លេខទីតាំង (IN)|Installation no. (IN)', 'នាឡិកាស្ទង់|Meter', 'ចាប់ពី|From', 'ដល់|To', 'ថ្ងៃ|Days|r', 'អំណានចាស់|Previous|r', 'អំណានថ្មី|Current|r', 'មេគុណ|MF|r', 'kWh|kWh|r', 'ថ្ងៃចេញវិក្កយបត្រ|Issue date', 'ស្ថានភាព|Status',
          ]), readRows)) +
          section(L('នាឡិកាស្ទង់ និង EDC CHECK', 'Meters and EDC CHECK'), UI.table(
            [...meterHeaders(), ...cols(['លេខទីតាំងប្រើប្រាស់ (IN)|Installation no. (IN)'])], meterRows, { cls: 'obu-grid' })) +
          section('ELMS · Mapping', fields([
            [L('ថ្ងៃស្រង់', 'Reading day'), c.readDay],
            [L('ស្ថានភាព Mapping', 'Mapping status'), map.status === 'needs_review' ? L('ត្រូវត្រួតពិនិត្យ', 'Needs review') : map.status],
            ['EDC CHECK IN', map.checkInstallationId],
            [L('ថ្ងៃបើកគណនី EDC CHECK', 'Check account start'), map.checkAccountStart],
            [L('ទ្វារចរន្ត 22 kV', 'Feeder'), map.elmsFeeder],
            [L('ត្រង់ស្វូ', 'Transformer'), map.elmsTransformerCode],
            [L('កាប៊ីន ELMS', 'ELMS cabin'), map.elmsCabinCode],
            [L('ទីតាំងវាស់', 'Meter side'), r.side === 'unknown' ? L('មិនទាន់បញ្ជាក់', 'Unconfirmed') : r.side],
            ['Loss (kWh)', r.loss == null ? null : UI.num(r.loss, 0), UI.lossColor(r.pct)],
            ['Loss (%)', r.pct == null ? null : UI.num(r.pct, 2), UI.lossColor(r.pct)],
          ]));
      }
    }
    root.querySelectorAll('[data-period]').forEach(btn => {
      btn.onclick = () => render(btn.dataset.period);
    });
    render(curMonth);
  }

  function billingForm(rows, month) {
    const data = B().getSnapshot()?.data || {};
    const list = key => data[key] || [];
    const insByCabin = new Map();
    for (const inst of list('installations')) {
      if (!inst.cabinId) continue;
      if (!insByCabin.has(inst.cabinId)) insByCabin.set(inst.cabinId, []);
      insByCabin.get(inst.cabinId).push(inst);
    }
    const headings = cols([...CABIN_SUMMARY_COLS, '|']);
    const summaryRow = r => {
      const custCount = (insByCabin.get(r.cabin.id) || []).length;
      return [
        ...buildCabinSummaryRow(r, custCount),
        `<button type="button" class="btn btn-ghost btn-sm obu-detail-btn" data-oub-detail="${esc(r.cabin.id)}">${L('លម្អិតកាប៊ីន', 'Cabin detail')}</button>`,
      ];
    };
    const grid = cells => cells.map((v, i) => `<span data-label="${esc(headings[i].label)}">${v}</span>`).join('');
    const group = items => items.map(r => `<details data-oub="${esc(r.cabin.id)}"><summary>${grid(summaryRow(r))}</summary><div class="obu-body"></div></details>`).join('');
    const active = rows.filter(r => r.check != null || r.invoices);
    const rest = rows.filter(r => r.check == null && !r.invoices);
    const html = UI.card({
      title: 'Oone Billing · ELMS — ' + UI.monthLabel(month),
      sub: (month !== _f.rec.month ? L('ខែចុងក្រោយសម្រាប់ផ្ទៀងផ្ទាត់', 'Latest reconciliation month') + ' · ' : '') +
        L('ជ្រើសកាប៊ីនដើម្បីមើលអតិថិជនម្នាក់ៗក្រោមកាប៊ីន ទិន្នន័យប្រចាំខែ និងអំណានលម្អិត។ ថាមពលគិតជា kWh / kVar។', 'Select a cabin to view individual customers under that cabin, monthly records and readings. Energy in kWh / kVar.'),
      cls: 'mb-md dbl-unified',
      body: rows.length ? `<div class="obu-head">${grid(headings.map(x => x.label))}</div>` +
        group(active) + (rest.length ? `<details class="obu-rest"><summary>${L('កាប៊ីនគ្មានទិន្នន័យថាមពលក្នុងខែនេះ', 'Cabins without energy data this month')} (${rest.length})</summary>${group(rest)}</details>` : '') +
        `<div class="dbl-note">${L('គម្លាតអវិជ្ជមានមានន័យថាថាមពលលក់លើស EDC CHECK។ គម្លាតបឋមមិនមែនជា Loss ផ្លូវការទេ។', 'A negative difference means sales exceed EDC CHECK. Provisional differences are not official losses.')}</div>`
        : `<div class="dbl-note">${L('មិនមានទិន្នន័យកាប៊ីន។', 'No cabin records.')}</div>`
    });
    function bind(root) {
      root.querySelectorAll('[data-oub-detail]').forEach(btn => {
        const open = e => {
          e.preventDefault();
          e.stopPropagation();
          openCabinDetail(btn.dataset.oubDetail, month, btn);
        };
        btn.onclick = open;
        btn.onkeydown = e => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) open(e);
        };
      });
      const lk = buildCabinLookup(B().getSnapshot()?.data || {});
      root.querySelectorAll('[data-oub]').forEach(panel => {
        panel.ontoggle = () => {
          const box = panel.querySelector('.obu-body');
          if (!panel.open || box.childElementCount) return;
          renderCabinCustomerDropdown(box, panel.dataset.oub, month, lk);
        };
      });
    }
    return { html, bind };
  }

  function pgRecon() {
    const f = _f.rec, months = B().months().filter(m => m <= B().lossMonth());
    const month = months.includes(f.month) ? f.month : B().lossMonth();
    const all = B().getMappingIssues(month), loss = B().compareLoss({ month });
    const rows = all.filter(x => !f.status || x.status === f.status), shown = ElmsPager.slice('dbl-rec', rows, 40);
    const order = Object.keys(ISSUE).filter(k => k !== 'negative_loss' || all.some(x => x.status === k));
    const cnt = k => all.filter(x => x.status === k).length;
    const form = billingForm(loss, month);
    const lossRows = loss.map(r => ({ attrs: `data-record-details data-dbl-loss="${esc(r.cabin.id)}" tabindex="0"`, cls: r.flags.includes('negative_loss') ? 'row-warn' : '', cells: [`<strong>${esc(r.cabin.demoCode)}</strong>`, esc(r.cabin.code), UI.num(r.customers),
      r.check === null ? DASH : UI.num(r.check), n0(r.billed), provisional(r), r.loss === null ? DASH : UI.lossValue(UI.num(r.loss), r.pct), r.pct === null ? DASH : UI.lossPct(r.pct), flagChips(r)] }));
    return {
      html: `<label class="dbl-actions" style="align-items:center;margin:0 0 var(--space-md)">${L('ខែវិក្កយបត្រ','Billing month')} ${sel('dbl-rec-month',months.map(m=>[m,UI.monthLabel(m)]),month)}</label>` +
        form.html + UI.card({ title: L('ប្រៀបធៀប Loss', 'Loss comparison') + ' · ' + UI.monthLabel(month),
          sub: L('ទិន្នន័យមិនពេញលេញ · មិនបញ្ចូលក្នុង P548, K022, LBP, Dashboard ឬការជូនដំណឹង', 'Partial coverage · not in P548, K022, LBP, the Dashboard or alerts'),
          body: UI.table(cols(['សាខា / កាប៊ីន|Branch / cabin', 'កាប៊ីន Billing|Billing cabin', 'អតិថិជន|Customers|r', 'EDC CHECK kWh|EDC CHECK kWh|r', 'Billing kWh|Billing kWh|r', 'គម្លាតបឋម|Provisional difference|r', 'Loss kWh|Loss kWh|r', 'Loss %|Loss %|r', 'ស្ថានភាព|Status']), lossRows), cls: 'mb-md' }) +
        /* status filter: one select that moves up into the filter bar (was a row of chips) */
        `<div class="dbl-filters"><select class="filter-select" id="dbl-rec-st" aria-label="${esc(L('ស្ថានភាព', 'Status'))}">
          <option value=""${!f.status ? ' selected' : ''}>${L('ស្ថានភាពទាំងអស់', 'All statuses')} · ${all.length}</option>
          ${order.filter(k => cnt(k) || f.status === k).map(k => `<option value="${k}"${f.status === k ? ' selected' : ''}>${lab(ISSUE, k)} · ${cnt(k)}</option>`).join('')}
        </select></div>` +
        UI.card({ title: L('ស្ថានភាពទិន្នន័យក្រោយ Sync', 'Data status after sync'), sub: L('ចុចជួរដើម្បីមើលលម្អិត និងប្រភពទិន្នន័យ · មិនមានប៊ូតុងកែ Billing', 'Click a row for details and the source · no edit buttons for Billing'),
          body: UI.table(cols(['ស្ថានភាព|Status', 'ប្រភេទ|Record', 'លេខសម្គាល់|ID', 'ទាក់ទង|Related', 'លម្អិត|Details', 'ប្រភព|Source']),
            shown.map(x => [tag(ISSUE, x.status), L(...(KIND[x.kind] || [x.kind, x.kind])), `<strong>${esc(x.id)}</strong>`, esc(x.ref), issueText(x), srcTag(x.src)]),
            { empty: L('គ្មានបញ្ហា', 'No problem') }) + ElmsPager.foot('dbl-rec', shown.length, rows.length), cls: 'pin-list' }),
      bind($c) {
        form.bind($c);
        $c.querySelector('#dbl-rec-month').onchange = e => {
          f.month = e.target.value;
          f.status = '';
          ElmsPager.reset('dbl-rec');
          Router.reload();
        };
        const rs = $c.querySelector('#dbl-rec-st'); if (rs) rs.onchange = () => { f.status = rs.value; ElmsPager.reset('dbl-rec'); Router.reload(); };
        bindOpen($c, 'data-dbl-loss', (id, el) => {
          const r = loss.find(x => x.cabin.id === id);
          UI.detailModal({ id: esc(r.cabin.demoCode), badge: srcTag(r.cabin.src), sub: L('កាប៊ីន Billing ', 'Billing cabin ') + esc(r.cabin.code), sections: [{ title: L('ប្រៀបធៀប Loss', 'Loss comparison'), html: lossBlock(r) }], trigger: el });
        });
      },
    };
  }

  /* ── page frame ── */
  /* ── electricity units pulled from Oone Billing — read only ──
     EDC អគ្គិសនីកម្ពុជា is the parent unit; the synced branches are its sub-units (expandable tree). */
  function pgUnits() {
    const d = (B().getSnapshot() || {}).data || {};
    const branches = d.branches || [], cabins = d.cabins || [];
    const areas = new Set(branches.map(b => b.area).filter(Boolean));
    const sync = !branches.length && canSync() && Access.canRoute('/dst/billing/sync');
    const kpis = `<div class="kpi-grid">
      ${UI.kpi({ label: L('សាខា', 'Branches'), value: UI.num(branches.length), sub: L('អគ្គិសនីកម្ពុជា', 'Électricité du Cambodge'), icon: 'network', status: 'EDC' })}
      ${UI.kpi({ label: L('តំបន់', 'Areas'), value: UI.num(areas.size), sub: L('តំបន់សាខា', 'Distinct branch areas'), icon: 'map-pin', status: 'Oone Billing' })}
      ${UI.kpi({ label: L('កាប៊ីន', 'Cabins'), value: UI.num(cabins.length), sub: L('គ្រប់សាខា', 'Across all branches'), icon: 'layers', status: 'Oone Billing', go: '/dst/billing/cabins' })}
      ${UI.kpi({ label: L('ទ្វារចរន្ត', 'Gates'), value: UI.num((d.gates || []).length), sub: L('គ្រប់កាប៊ីន', 'Across all cabins'), icon: 'feeder', status: 'Oone Billing' })}
    </div>`;
    const cabCount = bid => cabins.filter(c => c.branchId === bid).length;
    const rows = branches.map(b => ({ attrs: 'data-srch-item="EDC អគ្គិសនីកម្ពុជា Électricité du Cambodge Oone Billing"', cells: [
      esc(b.code), esc(L(b.nameKm || b.code, b.nameEn || b.code)),
      b.area ? esc(b.area) : DASH, UI.num(cabCount(b.id))
    ] }));
    const name = 'EDC ' + L('អគ្គិសនីកម្ពុជា', 'Électricité du Cambodge');
    const title = branches.length ? `<button type="button" class="dbl-units-toggle" aria-expanded="true" aria-controls="dbl-unit-list">${UI.icon('chevron-down')}${name}</button>` : name;
    const table = UI.table(cols(['លេខកូដ|Code', 'សាខា|Branch', 'តំបន់|Area', 'កាប៊ីន|Cabins|r']), rows,
      { empty: L('មិនទាន់មានសាខាពី Oone Billing', 'No branches from Oone Billing yet') });
    return {
      html: kpis + UI.card({
        title, cls: 'dbl-units mb-md',
        right: sync ? `<button class="btn btn-sm" data-go="/dst/billing/sync">${L('ទាញទិន្នន័យ', 'Billing Sync')}</button>` : '',
        body: `<div id="dbl-unit-list">${table}</div>`
      }),
      bind(root) {
        const toggle = root.querySelector('.dbl-units-toggle');
        if (!toggle) return;
        const list = root.querySelector('#dbl-unit-list');
        const expand = open => { list.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
        toggle.onclick = () => expand(list.hidden);
        root.querySelector('.srch-input')?.addEventListener('input', () => expand(true));
      }
    };
  }

  const PAGES = {
    '/dst/billing/sync': [pgSync, ['ទាញទិន្នន័យពី Oone Billing មក ELMS តែមួយទិស', 'One-way pull from Oone Billing into ELMS']],
    '/dst/billing/units': [pgUnits, ['ទិន្នន័យពី Oone Billing · មើលតែប៉ុណ្ណោះ', 'From Oone Billing · Read-only']],
    '/dst/billing/customers': [pgCustomers, ['អតិថិជន ទីតាំងប្រើប្រាស់ (IN) និងគណនី (ID)', 'Customers, installations (IN) and accounts (ID)']],
    '/dst/billing/cabins': [pgCabins, ['កាប៊ីន ទ្វារចរន្ត និងស្ថានភាព Mapping ជាមួយ ELMS', 'Cabins, gates and their ELMS mapping']],
    '/dst/billing/meters': [pgMeters, ['នាឡិកាស្ទង់អតិថិជន និងប្រវត្តិប្តូរនាឡិកា', 'Customer meters and meter changes']],
    '/dst/billing/consumption': [pgConsumption, ['ប្រវត្តិប្រើប្រាស់ ១២ ខែ និងការផ្ទៀងផ្ទាត់អំណាន', '12-month consumption and the reading check']],
    '/dst/billing/invoices': [pgInvoices, ['ព័ត៌មានវិក្កយបត្រសម្រាប់គណនា Loss', 'Invoice fields used for loss']],
    '/dst/billing/reconciliation': [pgRecon, ['ស្ថានភាព Mapping និងការប្រៀបធៀប Loss', 'Mapping status and the loss comparison']],
  };
  function bindGo(root) { root.querySelectorAll('button[data-go]').forEach(b => { b.onclick = () => Router.go(b.dataset.go); }); }

  function mount(params, path) {
    const $c = document.getElementById('content');
    const [page, sub] = PAGES[path] || PAGES['/dst/billing/sync'];
    if (typeof SearchKit !== 'undefined') { SearchKit.syncKey(path); const sq = SearchKit.query().trim();
      if (sq !== _lastQ) { _lastQ = sq; ['dbl-cu', 'dbl-mt', 'dbl-inv', 'dbl-cn', 'dbl-rec'].forEach(k => ElmsPager.reset(k)); }
      Object.values(_f).forEach(o => { if ('q' in o) o.q = sq; }); }
    /* the month comes from the page date presets (ខែចុងក្រោយ · ខែមុន · ពីដើមឆ្នាំ · ជ្រើសខែ), like the other tabs */
    const isSync = page === pgSync;
    if (!isSync) {
      const pm = DataService.getMonth();
      if (_lastPm !== pm) {
        const init = _lastPm === null;
        _lastPm = pm;
        ['cu', 'cab', 'mt', 'cn', 'inv', 'rec'].forEach(k => {
          if (init && (k === 'cn' || k === 'inv')) return;
          const capLoss = (k === 'rec' || (init && (k === 'cu' || k === 'cab'))) && B().lossMonth() && pm > B().lossMonth();
          const next = capLoss ? B().lossMonth() : pm;
          if (_f[k].month !== next) { _f[k].month = next; ElmsPager.reset('dbl-' + k); }
        });
      }
      if (page === pgRecon) {
        const recMonths = B().months().filter(m => m <= B().lossMonth());
        if (!recMonths.includes(_f.rec.month)) _f.rec.month = B().lossMonth();
      }
    }
    /* no data yet: the page still shows its tables, empty, instead of a separate notice */
    let body;
    try { body = page(); } catch (e) { body = { html: UI.card({ body: `<div class="empty-cell">${L('គ្មានទិន្នន័យ', 'No data')}</div>` }) }; }
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: L(...sub), month: page !== pgUnits }) + `<div class="dbl-page">${body.html}</div>`;
    if (page === pgRecon) {
      const pEl = $c.querySelector('.page-header p');
      if (pEl) pEl.textContent = [L(...sub), UI.monthLabel(_f.rec.month) + ' · ' + i18n.t('cutoff_2400')].filter(Boolean).join(' · ');
    }
    /* the page month select is replaced by the date presets in the filter bar (the pull form keeps its own) */
    $c.querySelectorAll('.dbl-page select[id$="-month"]').forEach(sm => {
      if (['dbl-cn-month', 'dbl-inv-month', 'dbl-rec-month'].includes(sm.id)) return;
      const box = sm.parentElement;
      sm.hidden = true; sm.dataset.ss = 'off';   /* not turned into the styled dropdown either */
      if (box && box.tagName === 'LABEL') box.style.display = 'none';
      else if (box && ![...box.querySelectorAll('select, input, button')].some(x => !x.hidden)) box.style.display = 'none';
    });
    /* the page filters move up into the filter bar too, like the other tabs */
    const fc = $c.querySelector('.filter-bar .filter-controls');
    if (fc && !isSync) $c.querySelectorAll('.dbl-page .dbl-filters select, .dbl-page label.dbl-inline select').forEach(sm => {
      if (sm.hidden || sm.closest('.card')) return;
      const box = sm.parentElement;
      if (box.tagName === 'LABEL') sm.setAttribute('aria-label', box.textContent.trim());
      fc.appendChild(sm);
      if (box.tagName === 'LABEL') box.style.display = 'none';
    });
    /* a button left in a moved filter row (e.g. «ព័ត៌មានអតិថិជន») goes up with it; the empty row is hidden */
    if (fc && !isSync) $c.querySelectorAll('.dbl-page .dbl-filters').forEach(row => {
      if (row.closest('.card')) return;
      row.querySelectorAll(':scope > button').forEach(b => fc.appendChild(b));
      if (![...row.querySelectorAll('select, input, button')].some(x => !x.hidden)) row.style.display = 'none';
    });
    UI.bindPage($c, { moduleTop: false });
    if (typeof ElmsPager !== 'undefined') ElmsPager.bind($c);
    bindGo($c);
    if (body.bind) body.bind($c);
    UI.pinList($c);
  }
  return { mount, unmount() {} };
})();
