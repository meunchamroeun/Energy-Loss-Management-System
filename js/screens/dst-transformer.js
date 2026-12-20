'use strict';
/* ═══════════════════════════════════════════════════════════
   DstTransformerScreen — Distribution Transformer (ត្រង់ស្វូ)
   Route: /dst/transformers
   Network flow: អនុស្ថានីយ៍ (GS) → Feeder 22 kV → ត្រង់ស្វូ → កាប៊ីន → អតិថិជន
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  nv_dst_tr:            { en: 'Transformers', km: 'ត្រង់ស្វូ' },
  pg_dst_tr:            { en: 'Transformers', km: 'ត្រង់ស្វូ' },
  dtr_flow:             { en: 'Substation (GS) → Feeder 22 kV → Transformer → Cabin → Customer', km: 'អនុស្ថានីយ៍ (GS) → ទ្វារចរន្ត 22 kV → ត្រង់ស្វូ → កាប៊ីន → អតិថិជន' },
  dtr_add:              { en: 'Add transformer', km: 'បង្កើតត្រង់ស្វូ' },
  dtr_edit:             { en: 'Edit transformer', km: 'កែប្រែត្រង់ស្វូ' },
  dtr_create_link:      { en: 'Create & link transformer', km: 'បង្កើត & ភ្ជាប់ត្រង់ស្វូ' },
  dtr_tab_list:         { en: 'Transformers', km: 'បញ្ជីត្រង់ស្វូ' },
  dtr_tab_awaiting:     { en: 'Cabins awaiting link', km: 'កាប៊ីនរង់ចាំភ្ជាប់' },
  dtr_tab_loss:         { en: 'Transformer loss', km: 'Loss ត្រង់ស្វូ' },
  dtr_loss_search:      { en: 'Search transformers, cabins or reason…', km: 'ស្វែងរកត្រង់ស្វូ កាប៊ីន ឬមូលហេតុ…' },
  dtr_loss_filter_all:  { en: 'All loss rows', km: 'ទិន្នន័យ Loss ទាំងអស់' },
  dtr_loss_filter_done: { en: 'Estimated', km: 'ប៉ាន់ស្មាន' },
  dtr_loss_filter_open: { en: 'Incomplete', km: 'មិនទាន់គ្រប់' },
  dtr_loss_calculated:  { en: 'Estimated', km: 'ប៉ាន់ស្មាន' },
  dtr_loss_source_check:{ en: 'EDC CHECK', km: 'EDC CHECK' },
  dtr_loss_source_bill: { en: 'Billing', km: 'Billing' },
  dtr_loss_explainer:   { en: 'These are estimates using transformer P0 (no-load) and Pk (load) with average monthly load derived from monthly energy and hours. Monthly energy comes from EDC CHECK when available, otherwise Billing. This is not measured Primary-to-Secondary loss and must not be subtracted from a metered residual. A dash means the value could not be estimated; each incomplete row shows what is missing.', km: 'លទ្ធផលទាំងនេះជាការប៉ាន់ស្មានដោយប្រើ P0 (គ្មានបន្ទុក) និង Pk (ក្រោមបន្ទុក) របស់ត្រង់ស្វូ ជាមួយបន្ទុកមធ្យមប្រចាំខែដែលបានគណនាពីថាមពលប្រចាំខែ និងម៉ោងដំណើរការ។ ថាមពលប្រចាំខែយកពី EDC CHECK ប្រសិនបើមាន បើមិនដូច្នោះទេប្រើ Billing។ នេះមិនមែនជាការវាស់ Loss ពី Primary ទៅ Secondary ទេ ហើយមិនត្រូវដកចេញពី residual ដែលបានវាស់ដោយម៉ែត្រឡើយ។ សញ្ញា — មានន័យថាមិនអាចប៉ាន់ស្មានតម្លៃបាន ហើយជួរដែលមិនទាន់គ្រប់បង្ហាញអ្វីដែលខ្វះ។' },
  dtr_loss_empty:      { en: 'No data', km: 'មិនមានទិន្នន័យ' },
  dtr_loss_no_matches: { en: 'No loss rows match the current search or filter', km: 'គ្មានទិន្នន័យ Loss ត្រូវនឹងការស្វែងរក ឬតម្រងនេះទេ' },
  dtr_loss_month:      { en: 'Estimated monthly transformer loss', km: 'ការប៉ាន់ស្មាន Loss ត្រង់ស្វូប្រចាំខែ' },
  dtr_loss_matched:    { en: 'in selected month', km: 'ក្នុងខែដែលបានជ្រើស' },
  dtr_loss_transformer:{ en: 'Transformer', km: 'ត្រង់ស្វូ' },
  dtr_loss_capacity:   { en: 'Capacity', km: 'កម្លាំង' },
  dtr_loss_cabins:     { en: 'Linked cabins', km: 'កាប៊ីនដែលបានភ្ជាប់' },
  dtr_loss_output:     { en: 'Output (kWh) / source', km: 'ថាមពលចេញ (kWh) / ប្រភព' },
  dtr_loss_load:       { en: 'Avg. monthly load %', km: 'បន្ទុកមធ្យមប្រចាំខែ %' },
  dtr_loss_p0:         { en: 'Est. P0 (kWh)', km: 'ប៉ាន់ស្មាន P0 (kWh)' },
  dtr_loss_pk:         { en: 'Est. Pk (kWh)', km: 'ប៉ាន់ស្មាន Pk (kWh)' },
  dtr_loss_total:      { en: 'Estimated total loss (kWh)', km: 'Loss សរុបប៉ាន់ស្មាន (kWh)' },
  dtr_loss_pct:        { en: 'Estimated loss %', km: 'ភាគរយ Loss ប៉ាន់ស្មាន' },
  dtr_loss_reason:     { en: 'Status / reason', km: 'ស្ថានភាព / មូលហេតុ' },
  dtr_kpi_reg:          { en: 'Registered transformers', km: 'ត្រង់ស្វូបានចុះបញ្ជី' },
  dtr_kpi_await:        { en: 'Cabins awaiting transformer', km: 'កាប៊ីនរង់ចាំភ្ជាប់ត្រង់ស្វូ' },
  dtr_kpi_linked:       { en: 'Cabins linked to a transformer', km: 'កាប៊ីនភ្ជាប់ត្រង់ស្វូរួច' },
  dtr_kpi_cust:         { en: 'Linked customers', km: 'អតិថិជនភ្ជាប់រួច' },
  dtr_empty_title:      { en: 'No transformers registered', km: 'មិនទាន់មានត្រង់ស្វូក្នុងបញ្ជី' },
  dtr_empty_desc:       { en: 'Add transformer records before linking cabins.', km: 'បង្កើតកំណត់ត្រាត្រង់ស្វូ មុនភ្ជាប់កាប៊ីន។' },
  dtr_view_oone:        { en: 'View Oone Billing cabins', km: 'មើលកាប៊ីន Oone Billing' },
  dtr_readonly_badge:   { en: 'Read-only', km: 'សម្រាប់តែមើល' },
  dtr_inspect:          { en: 'Inspect', km: 'មើល' },
  dtr_delete:           { en: 'Delete', km: 'លុប' },
  dtr_del_confirm:      { en: 'Delete transformer', km: 'លុបត្រង់ស្វូ' },
  dtr_deleted:          { en: 'Transformer deleted', km: 'បានលុបត្រង់ស្វូ' },
  dtr_est_title:        { en: 'Transformer loss', km: 'Loss ត្រង់ស្វូ' },
  dtr_est_sub:          { en: 'Core loss (P0) + copper loss (Pk) from each record and its linked cabins', km: 'Loss គ្មានបន្ទុក (P0) + មានបន្ទុក (Pk) ពីកំណត់ត្រាត្រង់ស្វូ និងកាប៊ីនដែលភ្ជាប់'},
});

const DstTransformerScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  /* The month picked in the shared date filter, like the other pages; falls back to the billing loss month when the file has no such month. */
  const selMonth = () => {
    const m = typeof DataService !== 'undefined' ? DataService.getMonth() : '';
    const B = typeof DstBilling !== 'undefined' ? DstBilling : null;
    const have = B && typeof B.months === 'function' ? B.months() : [];
    return m && have.includes(m) ? m : undefined;
  };
  const esc = v => UI.esc(v === undefined || v === null ? '' : String(v));
  const T = () => DstTransformer;
  const canEdit = () => typeof DstTransformer !== 'undefined' && typeof DstTransformer.canEdit === 'function' ? DstTransformer.canEdit() : false;

  let _tab = 'list';
  let _f1 = { q: '', unit: '', feeder: '', status: '' };
  let _f2 = { q: '', branch: '', scope: 'awaiting' };
  let _f3 = { q: '', status: '' };
  let _routeListenerBound = false;

  function resetState() {
    _tab = 'list';
    _f1 = { q: '', unit: '', feeder: '', status: '' };
    _f2 = { q: '', branch: '', scope: 'awaiting' };
    _f3 = { q: '', status: '' };
  }

  function ensureRouteListener() {
    if (_routeListenerBound || typeof document === 'undefined') return;
    _routeListenerBound = true;
    document.addEventListener('lms:routechange', e => {
      const p = e && e.detail && e.detail.path;
      if (p && p !== '/dst/transformers') resetState();
    });
  }

  function cleanupModals() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-dtr-modal]').forEach(el => {
      if (typeof el.close === 'function' && el.open) {
        try { el.close(); } catch (e) { el.remove(); }
      } else {
        el.remove();
      }
    });
  }

  const normText = s => String(s === undefined || s === null ? '' : s).toLowerCase().replace(/[‑–—]/g, '-').trim();
  const dash = v => (v === undefined || v === null || String(v).trim() === '') ? '<span class="muted-sm">—</span>' : esc(v);
  const chip = (t, tone) => `<span class="badge badge-${tone || 'neutral'}">${esc(t)}</span>`;

  function labelChoice(list, key) {
    const found = (list || []).find(o => o[0] === key);
    return found ? L(found[1], found[2]) : String(key || '—');
  }

  function unitLabel(code, units) {
    if (!code) return '—';
    const found = (units || []).find(u => u.code === code);
    return found ? `${found.code} · ${L(found.km || found.code, found.en || found.km || found.code)}` : code;
  }

  function numOrNull(v) {
    const s = String(v === undefined || v === null ? '' : v).trim();
    if (!s) return null;
    const n = Number(s.replace(/,/g, ''));
    return Number.isFinite(n) ? n : NaN;
  }

  function kpisHtml(sum) {
    const metric = (icon, key, value, sub) => UI.kpi({ icon, label: i18n.t(key), value, sub, status: sub });
    const registered = sum.totalTransformers
      ? `${L('កំពុងប្រើ', 'Active')} ${UI.num(sum.activeCount)} · ${L('បម្រុង', 'Standby')} ${UI.num(sum.standbyCount)}`
      : L('រង់ចាំកំណត់ត្រាត្រង់ស្វូ', 'Awaiting transformer records');
    const awaiting = sum.ooneHasData
      ? `${L('សរុប', 'Total')} ${UI.num(sum.ooneTotalCabins)} · Oone Billing`
      : L('មិនមានទិន្នន័យ', 'No data');
    const customers = sum.linkedBilledKwh != null
      ? `${UI.num(sum.linkedBilledKwh, 0)} kWh${sum.ooneMonth ? ' · ' + UI.monthLabel(sum.ooneMonth) : ''}`
      : `${L('កាប៊ីនភ្ជាប់រួច', 'Linked cabins')} ${UI.num(sum.mappedOoneCabins)}`;
    const linkedCard = UI.kpi({
      icon: 'alert-triangle',
      label: i18n.t('dtr_kpi_linked'),
      value: sum.ooneHasData ? `${UI.num(sum.mappedOoneCabins)} / ${UI.num(sum.ooneTotalCabins)}` : '—',
      sub: sum.ooneHasData ? `${L('រង់ចាំ', 'Waiting')} ${UI.num(sum.cabinsAwaitingMapping)} ${L('កាប៊ីន', 'cabins')}` : L('មិនមានទិន្នន័យ', 'No data'),
      status: '',
    });
    return `<div class="kpi-grid dtr-kpis">
      ${metric('layers', 'dtr_kpi_reg', UI.num(sum.totalTransformers), registered)}
      ${linkedCard}
      ${metric('users', 'dtr_kpi_cust', UI.num(sum.linkedCustomers), customers)}
    </div>`;
  }


  function tabsHtml() {
    return `<div class="view-switcher dtr-tabs" role="tablist">${['list', 'awaiting', 'loss'].map(k =>
      `<button type="button" class="view-btn${k === _tab ? ' active' : ''}" role="tab" aria-selected="${k === _tab}" data-dtr-tab="${k}">${esc(i18n.t('dtr_tab_' + k))}</button>`
    ).join('')}</div>`;
  }

  /* ── Tab 1: Registered Transformers ─────────────────────── */
  function filterTransformers(all) {
    const q = normText(_f1.q);
    return all.filter(t => {
      if (_f1.unit && t.unit !== _f1.unit) return false;
      if (_f1.feeder && (t.feeder || '') !== _f1.feeder) return false;
      if (_f1.status && t.status !== _f1.status) return false;
      if (q) {
        const hay = normText([
          t.code, t.name, t.unit, t.feeder, t.brand, t.serial, t.mvMeterId, t.lvMeterId,
          (t.linkedCabins || []).join(' '), t.remarks,
        ].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderListTable(all, units) {
    const filtered = filterTransformers(all);
    const ed = canEdit();
    if (all.length === 0) {
      const sum = T().summary(selMonth());
      return UI.card({
        title: esc(i18n.t('dtr_tab_list')),
        cls: 'dtr-empty-card',
        body: `<div class="next-step">
          <div class="next-step-icon">${UI.icon('layers', { size: 30 })}</div>
          <div class="next-step-title">${esc(i18n.t('dtr_empty_title'))}</div>
          <div class="next-step-desc">${esc(i18n.t('dtr_empty_desc'))}</div>
          <div class="dtr-empty-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-dtr-switch="awaiting">${UI.icon('database')} ${esc(i18n.t('dtr_view_oone'))}${sum.ooneHasData ? ` (${UI.num(sum.ooneTotalCabins)})` : ''}</button>
          </div>
        </div>`,
      });
    }

    const cols = [
      'ត្រង់ស្វូ|Transformer',
      'អង្គភាព / ទ្វារចរន្ត|Unit / Feeder',
      'កម្លាំង និងតង់ស្យុង|Capacity / Voltage',
      'កាប៊ីន / អតិថិជន|Cabins / Customers',
      'ស្ថានភាព|Status',
      '',
    ].map(c => { const [km, en] = c.split('|'); return { label: c ? L(km, en) : '' }; });

    const rows = filtered.map(t => {
      const stats = T().getTransformerBillingStats(t);
      const cabCount = (t.linkedCabins || []).length;
      const cabCell = `<div class="dtr-cell-stack">
        <span><strong>${UI.num(cabCount)}</strong> ${L('កាប៊ីន', 'cabins')} · <strong>${UI.num(stats.customerCount)}</strong> ${L('អតិថិជន', 'cust.')}</span>
        ${stats.billedKwh !== null ? `<span class="muted-sm">${UI.num(stats.billedKwh, 0)} kWh</span>` : ''}
      </div>`;
      const stTone = t.status === 'active' ? 'success' : t.status === 'standby' ? 'info' : 'neutral';
      const actionsHtml = `<div class="dtr-row-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-dtr-inspect="${esc(t.id)}">${esc(i18n.t('dtr_inspect'))}</button>
        ${ed ? `<button type="button" class="btn btn-ghost btn-sm" data-dtr-edit="${esc(t.id)}">${L('កែប្រែ', 'Edit')}</button>
        <button type="button" class="btn btn-ghost btn-sm dtr-btn-danger" data-dtr-del="${esc(t.id)}">${esc(i18n.t('dtr_delete'))}</button>` : ''}
      </div>`;
      return {
        attrs: `data-record-details data-dtr-row="${esc(t.id)}" tabindex="0"`,
        cells: [
          `<div class="dtr-cell-stack"><strong>${esc(t.code)}</strong><span class="muted-sm">${esc(t.name)}</span></div>`,
          `<div class="dtr-cell-stack"><span>${esc(unitLabel(t.unit, units))}</span><span class="muted-sm">${dash(t.feeder)}</span></div>`,
          `<div class="dtr-cell-stack"><strong>${UI.num(t.ratedKva, 0)} kVA</strong><span class="muted-sm">${esc(t.voltageRatio)}</span></div>`,
          cabCell,
          chip(labelChoice(T().OP_STATUSES, t.status), stTone),
          actionsHtml,
        ],
      };
    });

    return UI.card({
      title: `${esc(i18n.t('dtr_tab_list'))} (${UI.num(filtered.length)} / ${UI.num(all.length)})`,
      right: ed ? '' : `<span class="dbl-badge dbl-badge-ro">${UI.icon('lock')} ${esc(i18n.t('dtr_readonly_badge'))}</span>`,
      cls: 'pin-list dtr-list-card',
      body: UI.table(cols, rows, { empty: L('រកមិនឃើញត្រង់ស្វូត្រូវនឹងតម្រងទេ', 'No transformers match the current filters') }),
    });
  }

  function renderListTab() {
    const all = T().list();
    const search = `      <div class="srch-wrap dtr-search-wrap">
        <span class="srch-icon">${UI.icon('search')}</span>
        <input type="text" class="srch-input" aria-label="${esc(L('ស្វែងរកត្រង់ស្វូ', 'Search transformers'))}" id="dtr-q" value="${esc(_f1.q)}" placeholder="${esc(L('ស្វែងរកកូដ ឈ្មោះ ទ្វារចរន្ត កាប៊ីន ឬនាឡិកា…', 'Search code, name, feeder, cabin or meter…'))}" autocomplete="off" spellcheck="false">
        <button type="button" class="srch-clear" id="dtr-q-clear" title="${esc(i18n.t('sr_clear'))}" ${_f1.q ? '' : 'hidden'}>${UI.icon('x')}</button>
      </div>`;
    if (!all.length) return { search, body: `<div id="dtr-list-results">${renderListTable(all, [])}</div>` };
    const units = T().getUnits();
    const unitCodes = new Map(units.map(u => [u.code, unitLabel(u.code, units)]));
    all.forEach(t => { if (t.unit && !unitCodes.has(t.unit)) unitCodes.set(t.unit, t.unit); });

    const feeders = T().getFeeders(_f1.unit || undefined);
    const feederSet = new Set(feeders.map(f => f.code));
    all.forEach(t => { if (t.feeder && (!_f1.unit || t.unit === _f1.unit)) feederSet.add(t.feeder); });

    const filtersHtml = `<div class="filter-controls dtr-filters">
      <select class="filter-select" id="dtr-unit" aria-label="${esc(L('សាខា', 'Unit / Branch'))}">
        <option value="">${esc(L('អង្គភាពទាំងអស់', 'All units'))}</option>
        ${[...unitCodes.entries()].map(([code, lbl]) => `<option value="${esc(code)}"${code === _f1.unit ? ' selected' : ''}>${esc(lbl)}</option>`).join('')}
      </select>
      <select class="filter-select" id="dtr-feeder" aria-label="${L('ទ្វារចរន្ត 22 kV', 'Feeder 22 kV')}">
        <option value="">${esc(L('ទ្វារចរន្តទាំងអស់', 'All feeders'))}</option>
        ${[...feederSet].sort().map(fc => `<option value="${esc(fc)}"${fc === _f1.feeder ? ' selected' : ''}>${esc(fc)}</option>`).join('')}
      </select>
      <select class="filter-select" id="dtr-status" aria-label="${esc(L('ស្ថានភាពប្រើប្រាស់', 'Operational status'))}">
        <option value="">${esc(L('ស្ថានភាពទាំងអស់', 'All statuses'))}</option>
        ${T().OP_STATUSES.map(([k, km, en]) => `<option value="${esc(k)}"${k === _f1.status ? ' selected' : ''}>${esc(L(km, en))}</option>`).join('')}
      </select>
    </div>`;

    return { search, filters: filtersHtml, body: `<div id="dtr-list-results">${renderListTable(all, units)}</div>` };
  }

  /* ── Tab 2: Oone Billing Cabins Awaiting Transformer ────── */
  function filterAwaitingCabins(cabins) {
    const q = normText(_f2.q);
    return cabins.filter(c => {
      if (_f2.scope === 'awaiting' && !c.awaitingMapping) return false;
      if (_f2.branch && c.branchId !== _f2.branch) return false;
      if (q) {
        const trCodes = (c.linkedTransformers || []).map(t => t.code).join(' ');
        const hay = normText([c.id, c.code, c.demoCode, c.branchId, c.branchNameKm, c.branchNameEn, c.placeKm, c.placeEn, trCodes].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  /* Link first the cabins that can already show a loss (have EDC CHECK), then the ones that sell the most. */
  const priorityOf = c => (c.edcCheckKwh > 0 ? 2e12 : 0) + (c.billedKwh || 0) + (c.customers || 0) / 1e6;
  function renderAwaitingSummary(bill) {
    const cabins = (bill.cabins || []).filter(c => c.awaitingMapping && (!_f2.branch || c.branchId === _f2.branch));
    if (!bill.hasData || !cabins.length) return '';
    const top = cabins.filter(c => c.edcCheckKwh > 0 || c.billedKwh > 0).sort((a, b) => priorityOf(b) - priorityOf(a)).slice(0, 8);
    const maxK = Math.max(1, ...top.map(c => c.billedKwh || 0));
    const rank = UI.rankRows(top.map(c => ({
      key: 'cab:' + c.id,
      id: esc(c.demoCode || c.code),
      sub: esc(L(c.placeKm, c.placeEn) || c.branchId) + (c.edcCheckKwh > 0 ? ` · <span class="dtr-has-check">${L('មាន EDC CHECK', 'Has EDC CHECK')}</span>` : ''),
      val: c.billedKwh !== null ? UI.num(c.billedKwh, 0) + ' kWh' : '—',
      bar: (c.billedKwh || 0) / maxK * 100,
      color: c.edcCheckKwh > 0 ? '#10B981' : 'var(--c-primary)',
      right: `${UI.num(c.customers, 0)} ${L('អតិថិជន', 'customers')}`,
    })));
    const withCheck = cabins.filter(c => c.edcCheckKwh > 0).length;
    const billedOnly = cabins.filter(c => !(c.edcCheckKwh > 0) && c.billedKwh > 0).length;
    const empty = cabins.length - withCheck - billedOnly;
    const seg = (n, cls, km, en, hint) => `<div class="dtr-mix-row"><span class="dtr-mix-dot ${cls}"></span>
        <span class="dtr-mix-label">${L(km, en)}<small>${hint}</small></span><b>${UI.num(n)}</b></div>`;
    const bar = (n, cls) => n ? `<span class="${cls}" style="flex:${n}"></span>` : '';
    return `<div class="fl-main-grid elms-main-row dtr-await-top">
      ${UI.card({
        title: UI.icon('arrow-right') + ' ' + L('ភ្ជាប់មុនគេ', 'Link these first'),
        sub: L('កាប៊ីនមាន EDC CHECK មុន (អាចគណនា Loss ភ្លាម) បន្ទាប់មកតាម kWh លក់ · ចុចដើម្បីរកក្នុងតារាង', 'Cabins with EDC CHECK first (loss can be calculated at once), then by kWh sold · click to find in the table'),
        body: `<div class="dtr-rank">${rank}</div>`,
      })}
      <div style="display:flex;flex-direction:column;gap:var(--space-md);min-width:0">${UI.card({
        title: UI.icon('layers') + ' ' + L('កាប៊ីនរង់ចាំ តាមប្រភេទទិន្នន័យ', 'Waiting cabins by data available'),
        sub: `${UI.num(cabins.length)} ${L('កាប៊ីន', 'cabins')}${bill.month ? ' · ' + UI.monthLabel(bill.month) : ''}`,
        body: `<div class="dtr-mix">
          <div class="dtr-mix-bar">${bar(withCheck, 'is-check')}${bar(billedOnly, 'is-billed')}${bar(empty, 'is-empty')}</div>
          ${seg(withCheck, 'is-check', 'មាន EDC CHECK និង Billing', 'EDC CHECK and Billing', L('ភ្ជាប់ហើយ អាចគណនា Loss បាន', 'Loss can be calculated once linked'))}
          ${seg(billedOnly, 'is-billed', 'មានតែ Billing', 'Billing only', L('ត្រូវការនាឡិកាស្ទង់ CHECK ដើម្បីគណនា Loss', 'Needs a CHECK meter for loss'))}
          ${seg(empty, 'is-empty', 'គ្មាន Billing ក្នុងខែនេះ', 'No billing this month', L('កាប៊ីនថ្មី ឬគ្មានអតិថិជន', 'New cabin or no customers'))}
        </div>`,
      })}</div>
    </div>`;
  }

  function renderAwaitingTable(bill) {
    const filtered = filterAwaitingCabins(bill.cabins || []).slice().sort((a, b) => priorityOf(b) - priorityOf(a));
    const ed = canEdit();
    const cols = [
      'លេខកូដកាប៊ីន|Cabin code',
      'សាខា|Branch',
      'ទីតាំងដំឡើង|Install location',
      'អតិថិជន|Customers|r',
      'Billing (kWh)|Billed kWh|r',
      'kVar|kVar|r',
      'EDC CHECK (kWh)|EDC CHECK (kWh)|r',
      'Mapping Oone|Oone mapping',
      'ត្រង់ស្វូក្នុង ELMS|ELMS transformer',
      '',
    ].map(c => { const [km, en, r] = c.split('|'); return { label: c ? L(km, en) : '', align: r ? 'r' : '' }; });

    const rows = filtered.map(c => {
      const ooneTags = [];
      if (!c.hasOoneTransformer) ooneTags.push(`<span class="badge badge-warning">${esc(L('គ្មានត្រង់ស្វូ', 'No transformer'))}</span>`);
      else ooneTags.push(chip(c.ooneMapping.elmsTransformerCode, 'success'));
      if (c.ooneMapping && c.ooneMapping.status === 'needs_review') {
        ooneTags.push(chip(L('ត្រូវពិនិត្យ', 'Review'), 'neutral'));
      }

      const linkedHtml = (c.linkedTransformers || []).length
        ? c.linkedTransformers.map(tr => `<button type="button" class="badge badge-success dtr-badge-btn" data-dtr-inspect="${esc(tr.id)}">${esc(tr.code)}</button>`).join(' ')
        : `<span class="muted-sm">${esc(L('មិនទាន់ភ្ជាប់', 'Not linked'))}</span>`;

      const actionBtn = ed
        ? `<button type="button" class="btn btn-ghost btn-sm dtr-link-btn" data-dtr-prefill="${esc(c.id)}" title="${esc(i18n.t('dtr_create_link'))}" aria-label="${esc(i18n.t('dtr_create_link'))}">${UI.icon('plus')} ${esc(L('ភ្ជាប់ត្រង់ស្វូ', 'Link'))}</button>`
        : '<span class="muted-sm">—</span>';

      return {
        attrs: 'data-record-details',
        cells: [
          `<strong>${esc(c.demoCode || c.code)}</strong>`,
          `<span title="${esc(L(c.branchNameKm, c.branchNameEn))}">${esc(c.branchId)}</span>`,
          `<span class="dtr-place">${esc(L(c.placeKm, c.placeEn) || '—')}</span>`,
          UI.num(c.customers, 0),
          c.billedKwh !== null ? UI.num(c.billedKwh, 0) : '<span class="muted-sm">—</span>',
          c.billedKvar !== null ? UI.num(c.billedKvar, 0) : '<span class="muted-sm">—</span>',
          c.edcCheckKwh !== null ? UI.num(c.edcCheckKwh, 0) : '<span class="muted-sm">—</span>',
          `<div class="dtr-tag-wrap">${ooneTags.join(' ')}</div>`,
          linkedHtml,
          actionBtn,
        ],
      };
    });

    const mTxt = bill.month ? ' · ' + UI.monthLabel(bill.month) : '';
    return UI.card({
      title: `${esc(i18n.t('dtr_tab_awaiting'))} (${UI.num(filtered.length)} / ${UI.num(bill.totalCabins)})`,
      sub: 'Oone Billing' + mTxt,
      right: `<span class="dbl-badge dbl-badge-ro">${UI.icon('lock')} ${esc(i18n.t('dtr_readonly_badge'))}</span>`,
      cls: 'pin-list dtr-await-card',
      body: UI.table(cols, rows, { empty: bill.hasData ? L('គ្មានកាប៊ីនត្រូវនឹងតម្រងទេ', 'No cabins match the current filter') : L('មិនមានទិន្នន័យ', 'No data') }),
    });
  }

  function renderAwaitingTab() {
    const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });

    const branchMap = new Map();
    (bill.cabins || []).forEach(c => {
      if (c.branchId && !branchMap.has(c.branchId)) {
        branchMap.set(c.branchId, `${c.branchId} · ${L(c.branchNameKm, c.branchNameEn)}`);
      }
    });

    const filtersHtml = `<div class="filter-controls dtr-filters">
      <select class="filter-select" id="dtr-aw-branch" aria-label="${esc(L('សាខា', 'Branch'))}">
        <option value="">${esc(L('គ្រប់សាខា', 'All branches'))}</option>
        ${[...branchMap.entries()].map(([id, lbl]) => `<option value="${esc(id)}"${id === _f2.branch ? ' selected' : ''}>${esc(lbl)}</option>`).join('')}
      </select>
      <select class="filter-select" id="dtr-aw-scope" aria-label="${esc(L('ការបង្ហាញកាប៊ីន', 'Cabin scope'))}">
        <option value="awaiting"${_f2.scope === 'awaiting' ? ' selected' : ''}>${esc(L('រង់ចាំត្រង់ស្វូ', 'Awaiting transformer'))} (${UI.num(bill.awaitingCount)})</option>
        <option value="all"${_f2.scope === 'all' ? ' selected' : ''}>${esc(L('ទាំងអស់', 'All cabins'))} (${UI.num(bill.totalCabins)})</option>
      </select>
    </div>`;

    const search = `      <div class="srch-wrap dtr-search-wrap">
        <span class="srch-icon">${UI.icon('search')}</span>
        <input type="text" class="srch-input" aria-label="${esc(L('ស្វែងរកកាប៊ីន', 'Search cabins'))}" id="dtr-aw-q" value="${esc(_f2.q)}" placeholder="${esc(L('ស្វែងរកកូដកាប៊ីន សាខា ទីតាំង…', 'Search cabin code, branch, location…'))}" autocomplete="off" spellcheck="false">
        <button type="button" class="srch-clear" id="dtr-aw-q-clear" title="${esc(i18n.t('sr_clear'))}" ${_f2.q ? '' : 'hidden'}>${UI.icon('x')}</button>
      </div>`;
    return { search, filters: filtersHtml, body: `<div id="dtr-awaiting-summary">${renderAwaitingSummary(bill)}</div><div id="dtr-awaiting-results">${renderAwaitingTable(bill)}</div>` };
  }

  /* ── Tab 3: monthly transformer loss summary and detail rows ──────────── */
  const daysIn = m => { const [y, mo] = String(m || '').split('-').map(Number); return y && mo ? new Date(Date.UTC(y, mo, 0)).getUTCDate() : null; };
  function autoLossRow(t, month) {
    const st = T().getTransformerBillingStats(t, month);
    const hours = daysIn(month) ? daysIn(month) * 24 : null;
    const kwh = Number.isFinite(st.edcCheckKwh) ? st.edcCheckKwh : Number.isFinite(st.billedKwh) ? st.billedKwh : null;
    const basis = Number.isFinite(st.edcCheckKwh) ? 'check' : Number.isFinite(st.billedKwh) ? 'billing' : null;
    const kvarh = Number.isFinite(st.billedKvar) ? st.billedKvar : null;
    const loadKva = kwh !== null && hours ? Math.sqrt(kwh ** 2 + (kvarh || 0) ** 2) / hours : null;
    let reason = '';
    if (!st.matchedCabins.length) reason = L('មិនទាន់ភ្ជាប់កាប៊ីន', 'No linked cabin');
    else if (!(t.ratedKva > 0) || !Number.isFinite(t.noLoadW) || !Number.isFinite(t.ratedLoadW)) reason = L('ខ្វះ kVA / P0 / Pk ក្នុងកំណត់ត្រា', 'kVA / P0 / Pk missing in record');
    else if (kwh === null) reason = L('គ្មានថាមពលក្នុងខែនេះ', 'No energy this month');
    const est = reason ? { noLoad: null, load: null, total: null } : T().estimateLoss({ ratedKva: t.ratedKva, noLoadW: t.noLoadW, ratedLoadW: t.ratedLoadW, hours, loadKva });
    const lossPct = Number.isFinite(est.total) && kwh > 0 ? est.total / (kwh + est.total) * 100 : null;
    return { t, st, kwh, basis, kvarh, loadKva, loadPct: loadKva !== null && t.ratedKva > 0 ? loadKva / t.ratedKva * 100 : null, est, lossPct, reason, hours };
  }

  function renderLossSummary(rows, bill) {
    const done = rows.filter(r => Number.isFinite(r.est.total));
    const totLoss = done.reduce((x, r) => x + r.est.total, 0);
    const totKwh = done.reduce((x, r) => x + r.kwh, 0);
    const fmt = (v, d = 0) => Number.isFinite(v) ? UI.num(v, d) : '—';
    const trs = rows.map(r => r.t);
    const paramsReady = trs.filter(t => t.ratedKva > 0 && Number.isFinite(t.noLoadW) && Number.isFinite(t.ratedLoadW)).length;
    const linkedReady = trs.filter(t => (t.linkedCabins || []).length > 0).length;
    const billReady = Boolean(bill.hasData);

    const needs = [
      [trs.length > 0 && paramsReady === trs.length,
        L(`kVA · P0 · Pk គ្រប់ ${UI.num(paramsReady)} / ${UI.num(trs.length)}`, `kVA · P0 · Pk complete ${UI.num(paramsReady)} / ${UI.num(trs.length)}`)],
      [trs.length > 0 && linkedReady === trs.length,
        L(`ភ្ជាប់កាប៊ីន ${UI.num(linkedReady)} / ${UI.num(trs.length)} ត្រង់ស្វូ`, `Cabins linked ${UI.num(linkedReady)} / ${UI.num(trs.length)} transformers`)],
      [billReady, L('មានទិន្នន័យ Billing / EDC CHECK', 'Billing / EDC CHECK data available')],
    ];
    return `<section class="dtr-auto-summary" aria-label="${esc(L('សង្ខេប Loss ត្រង់ស្វូ', 'Transformer loss summary'))}">
      <div class="dtr-auto-sum">
        <div><span>${esc(L('ត្រង់ស្វូបានប៉ាន់ស្មាន', 'Estimated'))}</span><b>${UI.num(done.length)} / ${UI.num(rows.length)}</b></div>
        <div><span>${esc(L('Loss ត្រង់ស្វូសរុបប៉ាន់ស្មាន', 'Estimated transformer loss'))}</span><b>${fmt(totLoss, 0)} kWh</b></div>
        <div><span>${esc(L('ភាគរយ Loss ប៉ាន់ស្មាន', 'Estimated loss %'))}</span><b>${totKwh > 0 ? UI.num(totLoss / (totKwh + totLoss) * 100, 2) + '%' : '—'}</b></div>
      </div>
      <ul class="dtr-auto-needs" aria-label="${esc(L('ភាពរួចរាល់ទិន្នន័យ', 'Data readiness'))}">
        ${needs.map(([ok, text]) => `<li${ok ? ' class="is-on"' : ''}>${UI.icon(ok ? 'check-circle' : 'minus', { size: 14 })}<span>${esc(text)}</span></li>`).join('')}
      </ul>${!billReady ? `<div class="dtr-auto-actions"><button type="button" class="btn btn-ghost btn-sm" data-dtr-switch="awaiting">${UI.icon('database')} ${esc(i18n.t('dtr_view_oone'))}</button></div>` : ''}
    </section>`;
  }

  /* ── Searchable monthly loss-data table ─────────────────── */
  function filterLossDataRows(rows) {
    const q = normText(_f3.q);
    return rows.filter(r => {
      const incomplete = Boolean(r.reason);
      if (_f3.status === 'calculated' && incomplete) return false;
      if (_f3.status === 'incomplete' && !incomplete) return false;
      if (q) {
        const cabinText = [
          ...(r.t.linkedCabins || []),
          ...(r.st.matchedCabins || []).flatMap(c => [c.id, c.code, c.demoCode]),
        ].join(' ');
        const hay = normText([
          r.t.code, r.t.name, r.t.unit, r.t.feeder, cabinText,
          r.basis === 'check' ? i18n.t('dtr_loss_source_check') : r.basis === 'billing' ? i18n.t('dtr_loss_source_bill') : '',
          r.reason, incomplete ? i18n.t('dtr_loss_filter_open') : i18n.t('dtr_loss_calculated'),
        ].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderLossCard(rows, month, bill) {
    const filtered = filterLossDataRows(rows);
    const fmt = (v, d = 0) => Number.isFinite(v) ? UI.num(v, d) : '—';
    const pctTone = v => !Number.isFinite(v) ? '' : v >= 3
      ? 'var(--c-danger, #DC2626)'
      : v >= 2 ? 'var(--c-warning, #D97706)' : 'var(--c-success, #059669)';
    const cols = [
      { label: i18n.t('dtr_loss_transformer') },
      { label: `${i18n.t('dtr_loss_capacity')} (kVA)`, align: 'r' },
      { label: i18n.t('dtr_loss_cabins'), align: 'r' },
      { label: i18n.t('dtr_loss_output') },
      { label: i18n.t('dtr_loss_load'), align: 'r' },
      { label: i18n.t('dtr_loss_p0'), align: 'r' },
      { label: i18n.t('dtr_loss_pk'), align: 'r' },
      { label: i18n.t('dtr_loss_total'), align: 'r' },
      { label: i18n.t('dtr_loss_pct'), align: 'r' },
      { label: i18n.t('dtr_loss_reason') },
    ];
    const tableRows = filtered.map(r => {
      const linkedCount = (r.t.linkedCabins || []).length;
      const matchedCount = (r.st.matchedCabins || []).length;
      const source = r.basis === 'check'
        ? chip(i18n.t('dtr_loss_source_check'), 'success')
        : r.basis === 'billing' ? chip(i18n.t('dtr_loss_source_bill'), 'info') : dash('');
      const reason = r.reason
        ? chip(r.reason, 'warning')
        : chip(i18n.t('dtr_loss_calculated'), 'success');
      return {
        attrs: `data-dtr-loss-row="${esc(r.t.id)}"`,
        cells: [
          `<div class="dtr-cell-stack"><strong>${esc(r.t.code)}</strong><span class="muted-sm">${esc(r.t.name || '')}</span><span class="muted-sm">${esc(r.t.unit || '')}${r.t.feeder ? ' · ' + esc(r.t.feeder) : ''}</span></div>`,
          fmt(r.t.ratedKva),
          `<div class="dtr-cell-stack dtr-loss-cabins"><strong>${UI.num(linkedCount)}</strong><span class="muted-sm">${UI.num(matchedCount)} ${esc(i18n.t('dtr_loss_matched'))}</span></div>`,
          `<div class="dtr-cell-stack">${r.kwh === null ? dash('') : `<strong>${fmt(r.kwh)}</strong>`}${source}</div>`,
          fmt(r.loadPct, 1),
          fmt(r.est.noLoad, 1),
          fmt(r.est.load, 1),
          r.reason ? dash('') : `<strong>${fmt(r.est.total, 1)}</strong>`,
          Number.isFinite(r.lossPct) ? `<strong style="color:${pctTone(r.lossPct)}">${UI.num(r.lossPct, 2)}%</strong>` : dash(''),
          reason,
        ],
      };
    });
    const monthLabel = month ? UI.monthLabel(month) : L('គ្មានខែ', 'No month');
    const body = rows.length
      ? `${renderLossSummary(rows, bill)}
        <div class="dtr-loss-divider" role="presentation"></div>
        <p class="dtr-loss-note">${esc(i18n.t('dtr_loss_explainer'))}</p>
        <div class="dtr-loss-table">${UI.table(cols, tableRows, { empty: i18n.t('dtr_loss_no_matches'), cls: 'dtr-loss-data-table' })}</div>`
      : `<div class="dtr-loss-empty" role="status">${esc(i18n.t('dtr_loss_empty'))}</div>`;
    const title = rows.length
      ? `${esc(i18n.t('dtr_loss_month'))} · ${esc(monthLabel)} <span class="dtr-loss-count">${UI.num(filtered.length)} / ${UI.num(rows.length)}</span>`
      : `${esc(i18n.t('dtr_est_title'))} · ${esc(monthLabel)}`;
    return UI.card({
      title,
      sub: rows.length ? esc(L('ប៉ាន់ស្មានពី P0/Pk និងបន្ទុកមធ្យមប្រចាំខែ · ប្រើ EDC CHECK បើមាន បើមិនដូច្នោះទេប្រើ Billing', 'Estimate from P0/Pk and average monthly load · EDC CHECK when available, otherwise Billing')) : '',
      cls: 'dtr-loss-data-card dtr-loss-card',
      body,
    });
  }

  function renderLossTab() {
    const trs = T().list();
    const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });
    const month = selMonth() || bill.month;
    const rows = trs.map(t => autoLossRow(t, month));
    const search = trs.length ? `<div class="srch-wrap dtr-search-wrap">
      <span class="srch-icon">${UI.icon('search')}</span>
      <input type="text" class="srch-input" aria-label="${esc(L('ស្វែងរកទិន្នន័យ Loss', 'Search loss data'))}" id="dtr-loss-q" value="${esc(_f3.q)}" placeholder="${esc(i18n.t('dtr_loss_search'))}" autocomplete="off" spellcheck="false">
      <button type="button" class="srch-clear" id="dtr-loss-q-clear" title="${esc(i18n.t('sr_clear'))}" ${_f3.q ? '' : 'hidden'}>${UI.icon('x')}</button>
    </div>` : '';
    const filters = trs.length ? `<div class="filter-controls dtr-filters dtr-loss-filters">
      <select class="filter-select" id="dtr-loss-status" aria-label="${esc(L('ស្ថានភាពទិន្នន័យ Loss', 'Loss data status'))}">
        <option value=""${_f3.status === '' ? ' selected' : ''}>${esc(i18n.t('dtr_loss_filter_all'))}</option>
        <option value="calculated"${_f3.status === 'calculated' ? ' selected' : ''}>${esc(i18n.t('dtr_loss_filter_done'))}</option>
        <option value="incomplete"${_f3.status === 'incomplete' ? ' selected' : ''}>${esc(i18n.t('dtr_loss_filter_open'))}</option>
      </select>
    </div>` : '';
    return {
      search,
      filters,
      body: `<div id="dtr-loss-results">${renderLossCard(rows, month, bill)}</div>`,
    };
  }

  /* ── Add / Edit Modal with Scalable Cabin Picker ───────── */
  function openFormModal(existingRec, prefill = null) {
    cleanupModals();
    const isEdit = Boolean(existingRec);
    const seed = existingRec ? JSON.parse(JSON.stringify(existingRec)) : Object.assign({
      code: '',
      name: '',
      unit: '',
      feeder: '',
      linkedCabins: [],
      installType: 'pole',
      ratedKva: '',
      voltageRatio: '22 / 0.4 kV',
      brand: '',
      serial: '',
      noLoadW: '',
      ratedLoadW: '',
      mvMeterId: '',
      lvMeterId: '',
      status: 'active',
      remarks: '',
    }, prefill || {});
    const selectedCabins = new Set(Array.isArray(seed.linkedCabins) ? seed.linkedCabins.map(x => String(x || '').trim()).filter(Boolean) : []);
    const units = T().getUnits();
    const unitList = units.map(u => [u.code, `${u.code} · ${L(u.km || u.code, u.en || u.km || u.code)}`]);
    if (seed.unit && !unitList.some(([c]) => c === seed.unit)) {
      unitList.unshift([seed.unit, seed.unit]);
    }
    const allFeeders = T().getFeeders();
    const feederSet = new Set(allFeeders.map(f => f.code).filter(Boolean));
    if (seed.feeder) feederSet.add(seed.feeder);

    const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });
    const ooneCabins = bill.hasData ? bill.cabins : [];
    const ooneById = new Map(ooneCabins.map(c => [c.id, c]));

    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.dataset.dtrModal = 'form';

    const optHtml = (items, cur) => items.map(([v, lbl]) =>
      `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(lbl)}</option>`
    ).join('');

    bd.innerHTML = `<div class="modal modal-wide dtr-modal" role="dialog" aria-modal="true" aria-labelledby="dtr-modal-title">
      <div class="modal-header">
        <div class="modal-title" id="dtr-modal-title">${esc(isEdit ? i18n.t('dtr_edit') + ' · ' + seed.code : i18n.t('dtr_add'))}</div>
        <button type="button" class="btn btn-ghost btn-sm" data-dtr-x aria-label="${esc(i18n.t('close'))}">${UI.icon('x')}</button>
      </div>
      <div class="modal-body dtr-modal-body">
        <div class="dtr-form-section">
          <div class="dtr-form-section-title">${esc(L('ព័ត៌មានទូទៅ', 'General information'))}</div>
          <div class="form-row">
            <div class="form-group" data-dtr-fg="code">
              <label class="form-label" for="dtr-f-code">${esc(L('លេខកូដត្រង់ស្វូ', 'Transformer code'))} <span class="req">*</span></label>
              <input class="form-input" id="dtr-f-code" type="text" value="${esc(seed.code)}" placeholder="TR-CAK-068A">
            </div>
            <div class="form-group" data-dtr-fg="name">
              <label class="form-label" for="dtr-f-name">${esc(L('ឈ្មោះ / ទីតាំង', 'Name / Location'))} <span class="req">*</span></label>
              <input class="form-input" id="dtr-f-name" type="text" value="${esc(seed.name)}" placeholder="${esc(L('ឧ. ត្រង់ស្វូ 400 kVA ចាក់អង្រែ', 'e.g. Chak Angre 400 kVA'))}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" data-dtr-fg="unit">
              <label class="form-label" for="dtr-f-unit">${esc(L('សាខា', 'Unit / Branch'))} <span class="req">*</span></label>
              <select class="form-input" id="dtr-f-unit">
                <option value="">—</option>
                ${optHtml(unitList, seed.unit)}
              </select>
            </div>
            <div class="form-group" data-dtr-fg="feeder">
              <label class="form-label" for="dtr-f-feeder">${esc(L('ទ្វារចរន្ត 22 kV', 'Feeder 22 kV'))} <span class="muted-sm">${esc(L('ស្រេចចិត្ត', 'Optional'))}</span></label>
              <select class="form-input" id="dtr-f-feeder" aria-describedby="dtr-feeder-hint">
                <option value="">—</option>
                ${[...feederSet].sort().map(fc => `<option value="${esc(fc)}"${fc === seed.feeder ? ' selected' : ''}>${esc(fc)}</option>`).join('')}
              </select>
              <div class="muted-sm" id="dtr-feeder-hint">${esc(L('សូមផ្ទៀងផ្ទាត់ mapping ទ្វារចរន្តមុនប្រើ', 'Verify feeder mapping before use'))}</div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" data-dtr-fg="installType">
              <label class="form-label" for="dtr-f-install">${esc(L('ប្រភេទដំឡើង', 'Installation type'))}</label>
              <select class="form-input" id="dtr-f-install">
                ${optHtml(T().INSTALL_TYPES.map(([k, km, en]) => [k, L(km, en)]), seed.installType)}
              </select>
            </div>
            <div class="form-group dtr-cab-field">
              <label class="form-label" for="dtr-cab-toggle">${esc(L('កាប៊ីនក្រោមត្រង់ស្វូ', 'Linked cabins'))}</label>
              <div class="dtr-cab-box" id="dtr-cab-box">
                <button type="button" class="dtr-cab-select" id="dtr-cab-toggle" aria-expanded="false" aria-controls="dtr-cab-menu">
                  <span class="dtr-cab-select-value is-placeholder" id="dtr-cab-select-value">—</span>
                  <span class="dtr-cab-select-chevron" aria-hidden="true">▾</span>
                </button>
                <div class="dtr-cab-chips" id="dtr-cab-chips"></div>
                <div class="dtr-cab-menu" id="dtr-cab-menu" aria-hidden="true" hidden>
                  <div class="dtr-cab-picker-bar">
                    <input type="text" class="form-input dtr-cab-q" id="dtr-cab-q" aria-label="${esc(L('ស្វែងរកកាប៊ីន', 'Search cabins'))}" placeholder="${esc(L('ស្វែងរកកាប៊ីន Oone (55) ឬកាប៊ីន DP (5,066)…', 'Search Oone cabins (55) or DP cabins (5,066)…'))}" autocomplete="off">
                  </div>
                  <div class="dtr-cab-lists" id="dtr-cab-lists" role="group" aria-label="${esc(L('កាប៊ីនដែលអាចជ្រើសរើស', 'Available cabins'))}"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="dtr-form-section">
          <div class="dtr-form-section-title">${esc(L('ព័ត៌មានបច្ចេកទេស', 'Technical specifications'))}</div>
          <div class="form-row">
            <div class="form-group" data-dtr-fg="ratedKva">
              <label class="form-label" for="dtr-f-kva">${esc(L('កម្លាំងត្រង់ស្វូ (kVA)', 'Rated capacity (kVA)'))} <span class="req">*</span></label>
              <select class="form-input" id="dtr-f-kva">
                <option value="">—</option>
                ${(() => {
                  const options = new Set(T().KVA_PRESETS.map(k => String(k)));
                  if (seed.ratedKva !== null && seed.ratedKva !== undefined && String(seed.ratedKva).trim()) {
                    options.add(String(seed.ratedKva));
                  }
                  return [...options].sort((a, b) => Number(a) - Number(b)).map(k =>
                    `<option value="${esc(k)}"${String(seed.ratedKva) === k ? ' selected' : ''}>${esc(k)} kVA</option>`
                  ).join('');
                })()}
              </select>
            </div>
            <div class="form-group" data-dtr-fg="voltageRatio">
              <label class="form-label" for="dtr-f-vr">${esc(L('កម្រិតតង់ស្យុង', 'Voltage ratio'))} <span class="req">*</span></label>
              <select class="form-input" id="dtr-f-vr">
                ${(() => {
                  const options = new Set(T().VOLTAGE_RATIOS);
                  if (seed.voltageRatio) options.add(seed.voltageRatio);
                  const selected = seed.voltageRatio || '22 / 0.4 kV';
                  return [...options].map(v =>
                    `<option value="${esc(v)}"${selected === v ? ' selected' : ''}>${esc(v)}</option>`
                  ).join('');
                })()}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" data-dtr-fg="noLoadW">
              <label class="form-label" for="dtr-f-p0">${esc(L('ការបាត់បង់គ្មានបន្ទុក P0 (W)', 'No-load loss P0 (W)'))} <span class="muted-sm">${esc(L('ស្រេចចិត្ត', 'Optional'))}</span></label>
              <input class="form-input" id="dtr-f-p0" type="number" step="any" min="0" value="${esc(seed.noLoadW === null || seed.noLoadW === undefined ? '' : seed.noLoadW)}" placeholder="610">
            </div>
            <div class="form-group" data-dtr-fg="ratedLoadW">
              <label class="form-label" for="dtr-f-pk">${esc(L('ការបាត់បង់មានបន្ទុក Pk (W)', 'Full-load loss Pk (W)'))} <span class="muted-sm">${esc(L('ស្រេចចិត្ត', 'Optional'))}</span></label>
              <input class="form-input" id="dtr-f-pk" type="number" step="any" min="0" value="${esc(seed.ratedLoadW === null || seed.ratedLoadW === undefined ? '' : seed.ratedLoadW)}" placeholder="4600">
            </div>
          </div>
          <div class="muted-sm">${esc(L('ប្រើសម្រាប់ប៉ាន់ស្មាន Loss P0/Pk ប៉ុណ្ណោះ មិនមែនជាតម្លៃវាស់វែងទេ', 'Used for P0/Pk loss estimates only; these are not measured readings'))}</div>
        </div>

        <div class="dtr-form-section dtr-form-status">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="dtr-f-status">${esc(L('ស្ថានភាពប្រើប្រាស់', 'Operational status'))}</label>
              <select class="form-input" id="dtr-f-status">
                ${optHtml(T().OP_STATUSES.map(([k, km, en]) => [k, L(km, en)]), seed.status)}
              </select>
            </div>
          </div>
        </div>

        <div id="dtr-f-err"></div>
        <div class="muted-sm">${esc(L('សញ្ញា', 'Fields with'))} <span class="req">*</span> ${esc(L('ត្រូវបំពេញ', 'are required'))}</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-ghost" data-dtr-x>${esc(i18n.t('cancel'))}</button>
        <button type="button" class="btn btn-primary" data-dtr-save>${esc(i18n.t('save'))}</button>
      </div>
    </div>`;

    document.getElementById('modal-container').appendChild(bd);

    const chipsEl = bd.querySelector('#dtr-cab-chips');
    const listsEl = bd.querySelector('#dtr-cab-lists');
    const cabQEl = bd.querySelector('#dtr-cab-q');
    const cabBoxEl = bd.querySelector('#dtr-cab-box');
    const cabMenuEl = bd.querySelector('#dtr-cab-menu');
    const cabToggleEl = bd.querySelector('#dtr-cab-toggle');
    const cabValueEl = bd.querySelector('#dtr-cab-select-value');
    const unitEl = bd.querySelector('#dtr-f-unit');
    const feederEl = bd.querySelector('#dtr-f-feeder');
    let cabinDropdownOpen = false;

    function renderFeederChoices() {
      if (!feederEl) return;
      const unit = unitEl ? unitEl.value : '';
      const current = feederEl.value;
      const feeders = unit ? T().getFeeders(unit) : T().getFeeders();
      const choices = new Set((feeders || []).map(f => f.code).filter(Boolean));
      if (current) choices.add(current);

      feederEl.innerHTML = `<option value="">—</option>` +
        [...choices].sort().map(fc => `<option value="${esc(fc)}"${fc === current ? ' selected' : ''}>${esc(fc)}</option>`).join('');
    }

    function renderChips() {
      const arr = [...selectedCabins];
      const labels = arr.map(code => {
        const oc = ooneById.get(code);
        return oc ? (oc.demoCode || oc.code) : code;
      });
      cabValueEl.textContent = labels.length
        ? labels.slice(0, 2).join(', ') + (labels.length > 2 ? ` +${labels.length - 2}` : '')
        : '—';
      cabValueEl.classList.toggle('is-placeholder', !labels.length);
      cabToggleEl.setAttribute('aria-label', `${L('កាប៊ីនក្រោមត្រង់ស្វូ', 'Linked cabins')}: ${labels.length ? labels.join(', ') : '—'}`);
      if (!arr.length) {
        chipsEl.innerHTML = '';
        return;
      }
      chipsEl.innerHTML = arr.map(code => {
        const oc = ooneById.get(code);
        const lbl = oc ? (oc.demoCode || oc.code) : code;
        return `<span class="dtr-chip">${esc(lbl)}<button type="button" class="dtr-chip-rm" data-dtr-rm-cab="${esc(code)}" aria-label="${esc(L('ដកចេញ', 'Remove'))}">×</button></span>`;
      }).join('');
      chipsEl.querySelectorAll('[data-dtr-rm-cab]').forEach(b => {
        b.onclick = () => {
          selectedCabins.delete(b.dataset.dtrRmCab);
          renderChips();
          renderCabinChoices();
          renderFeederChoices();
        };
      });
    }

    function renderCabinChoices() {
      if (!cabinDropdownOpen) {
        listsEl.innerHTML = '';
        return;
      }

      const q = normText(cabQEl.value);
      const unitVal = unitEl.value;
      const ooneMatches = ooneCabins.filter(c => {
        if (!q) {
          if (unitVal && unitVal !== 'PP' && unitVal.startsWith('PP-') && c.branchId !== unitVal) return false;
          return true;
        }
        return normText([c.id, c.code, c.demoCode, c.branchId, c.placeKm, c.placeEn].join(' ')).includes(q);
      });

      const dpAll = T().getMasterCabins(unitVal && !unitVal.startsWith('PP-') ? unitVal : (unitVal.startsWith('PP-') ? 'PP' : undefined));
      const dpMatches = q ? dpAll.filter(c => normText([c.code, c.unit, c.note].join(' ')).includes(q)) : dpAll;
      const maxResults = 20;
      const ooneTop = ooneMatches.slice(0, maxResults);
      const dpTop = dpMatches.slice(0, maxResults);

      let html = '';
      if (ooneCabins.length) {
        html += `<div class="dtr-cab-group">
          <div class="dtr-cab-group-h">${esc(L('កាប៊ីន Oone Billing', 'Oone Billing cabins'))} (${UI.num(ooneTop.length)} / ${UI.num(ooneMatches.length)})</div>
          <div class="dtr-cab-grid">
            ${ooneTop.length ? ooneTop.map(c => {
              const on = selectedCabins.has(c.id);
              return `<button type="button" class="dtr-cab-opt${on ? ' is-on' : ''}" aria-pressed="${on}" data-dtr-toggle-cab="${esc(c.id)}">
                <span><strong>${esc(c.demoCode || c.code)}</strong> <small>${UI.num(c.customers)} ${esc(L('អតិថិជន', 'cust.'))}</small></span>
                <span>${on ? '✓' : '+'}</span>
              </button>`;
            }).join('') : `<div class="muted-sm">${esc(L('គ្មានកាប៊ីន Oone ត្រូវគ្នា', 'No matching Oone cabins'))}</div>`}
          </div>
        </div>`;
      }
      html += `<div class="dtr-cab-group">
        <div class="dtr-cab-group-h">${esc(L('កាប៊ីន DP / Master', 'DP / Master cabins'))} (${UI.num(dpTop.length)} / ${UI.num(dpMatches.length)})</div>
        <div class="dtr-cab-grid">
          ${dpTop.length ? dpTop.map(c => {
            const on = selectedCabins.has(c.code);
            return `<button type="button" class="dtr-cab-opt${on ? ' is-on' : ''}" aria-pressed="${on}" data-dtr-toggle-cab="${esc(c.code)}">
              <span><strong>${esc(c.code)}</strong>${c.unit ? ` <small>${esc(c.unit)}</small>` : ''}</span>
              <span>${on ? '✓' : '+'}</span>
            </button>`;
          }).join('') : `<div class="muted-sm">${esc(L('គ្មានកាប៊ីន DP ត្រូវគ្នា', 'No matching DP cabins'))}</div>`}
        </div>
      </div>`;

      listsEl.innerHTML = html;
      listsEl.querySelectorAll('[data-dtr-toggle-cab]').forEach(b => {
        b.onclick = () => {
          const code = b.dataset.dtrToggleCab;
          if (selectedCabins.has(code)) selectedCabins.delete(code);
          else selectedCabins.add(code);
          renderChips();
          renderCabinChoices();
          const nextOption = listsEl.querySelectorAll('[data-dtr-toggle-cab]')
            .find(option => option.dataset.dtrToggleCab === code);
          if (nextOption) nextOption.focus();
        };
      });
    }

    function setCabinDropdownOpen(open) {
      cabinDropdownOpen = Boolean(open);
      cabBoxEl.classList.toggle('is-open', cabinDropdownOpen);
      cabToggleEl.setAttribute('aria-expanded', String(cabinDropdownOpen));
      cabMenuEl.setAttribute('aria-hidden', String(!cabinDropdownOpen));
      cabMenuEl.hidden = !cabinDropdownOpen;
      renderCabinChoices();
    }

    renderChips();
    renderCabinChoices();

    cabQEl.addEventListener('focus', () => setCabinDropdownOpen(true));
    cabQEl.addEventListener('click', () => setCabinDropdownOpen(true));
    cabQEl.addEventListener('input', () => {
      if (!cabinDropdownOpen) setCabinDropdownOpen(true);
      else renderCabinChoices();
    });
    cabToggleEl.onclick = () => {
      const opening = !cabinDropdownOpen;
      setCabinDropdownOpen(opening);
      if (opening) cabQEl.focus();
    };
    cabBoxEl.addEventListener('click', e => {
      const target = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      if (target && target.closest('#dtr-cab-toggle')) return;
      if (!cabinDropdownOpen) {
        setCabinDropdownOpen(true);
        cabQEl.focus();
      }
    });
    unitEl.addEventListener('change', () => {
      renderFeederChoices();
      renderCabinChoices();
    });

    const onKeyDown = e => {
      if (e.key !== 'Escape') return;
      if (cabinDropdownOpen) {
        e.preventDefault();
        let active = document.activeElement;
        while (active && active !== cabMenuEl && active !== cabBoxEl) active = active.parentElement;
        if (active === cabMenuEl) cabToggleEl.focus();
        setCabinDropdownOpen(false);
        return;
      }
      closeModal();
    };
    const closeModal = () => { document.removeEventListener('keydown', onKeyDown); bd.remove(); };
    document.addEventListener('keydown', onKeyDown);
    bd.querySelectorAll('[data-dtr-x]').forEach(b => { b.onclick = closeModal; });
    bd.addEventListener('click', e => {
      if (e.target === bd) {
        closeModal();
        return;
      }
      const target = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
      if (!target || !target.closest('#dtr-cab-box')) setCabinDropdownOpen(false);
    });

    bd.querySelector('[data-dtr-save]').onclick = () => {
      const payload = {
        code: bd.querySelector('#dtr-f-code').value.trim(),
        name: bd.querySelector('#dtr-f-name').value.trim(),
        unit: bd.querySelector('#dtr-f-unit').value.trim(),
        feeder: bd.querySelector('#dtr-f-feeder').value.trim(),
        installType: bd.querySelector('#dtr-f-install').value,
        linkedCabins: [...selectedCabins],
        ratedKva: bd.querySelector('#dtr-f-kva').value.trim(),
        voltageRatio: bd.querySelector('#dtr-f-vr').value.trim(),
        noLoadW: bd.querySelector('#dtr-f-p0').value.trim(),
        ratedLoadW: bd.querySelector('#dtr-f-pk').value.trim(),
        status: bd.querySelector('#dtr-f-status').value,
      };

      const res = isEdit ? T().update(existingRec.id, payload) : T().create(payload);
      if (!res.ok) {
        const errBox = bd.querySelector('#dtr-f-err');
        errBox.innerHTML = `<div class="dtr-form-errors">${res.errors.map(err =>
          `<div>${UI.icon('alert-triangle', { cls: 'ic-inline' })} ${esc(err)}</div>`
        ).join('')}</div>`;
        bd.querySelector('[data-dtr-fg="code"] input').classList.toggle('is-invalid', !payload.code);
        bd.querySelector('[data-dtr-fg="name"] input').classList.toggle('is-invalid', !payload.name);
        bd.querySelector('[data-dtr-fg="unit"] select').classList.toggle('is-invalid', !payload.unit);
        const kvaNum = Number(payload.ratedKva);
        bd.querySelector('[data-dtr-fg="ratedKva"] input').classList.toggle('is-invalid', !payload.ratedKva || !Number.isFinite(kvaNum) || kvaNum <= 0);
        bd.querySelector('[data-dtr-fg="voltageRatio"] input').classList.toggle('is-invalid', !payload.voltageRatio);
        errBox.scrollIntoView({ block: 'nearest' });
        return;
      }

      closeModal();
      Toast.show(i18n.t('saved_ok'), 'success');
      if (typeof Router !== 'undefined') Router.reload();
    };
  }

  /* ── Inspect Detail Modal ──────────────────────────────── */
  function openInspectModal(id, trigger) {
    const t = T().get(id);
    if (!t) return;
    cleanupModals();
    const units = T().getUnits();
    const stats = T().getTransformerBillingStats(t);
    const est = (t.noLoadW !== null && t.ratedLoadW !== null)
      ? T().estimateLoss({ noLoadW: t.noLoadW, ratedLoadW: t.ratedLoadW, ratedKva: t.ratedKva, loadFactorPct: 65, hours: 720 })
      : null;

    const matchedById = new Map((stats.matchedCabins || []).map(c => [c.id, c]));
    const matchedByCode = new Map((stats.matchedCabins || []).map(c => [String(c.code || '').toUpperCase(), c]));

    const cabinRows = (t.linkedCabins || []).map(code => {
      const oc = matchedById.get(code) || matchedByCode.get(String(code).toUpperCase()) ||
        (stats.matchedCabins || []).find(c => String(c.demoCode || '').toUpperCase() === String(code).toUpperCase());
      return [
        `<strong>${esc(oc ? (oc.demoCode || oc.code) : code)}</strong>`,
        oc ? esc(L(oc.placeKm, oc.placeEn) || '—') : `<span class="muted-sm">${esc(L('កាប៊ីន DP / ក្រៅ Oone', 'DP / Non-Oone cabin'))}</span>`,
        oc ? UI.num(oc.customers, 0) : '—',
        oc && oc.billedKwh !== null ? UI.num(oc.billedKwh, 0) : '—',
        oc && oc.billedKvar !== null ? UI.num(oc.billedKvar, 0) : '—',
        oc && oc.edcCheckKwh !== null ? UI.num(oc.edcCheckKwh, 0) : '—',
      ];
    });

    const cabinsTable = UI.table(
      [
        { label: L('កាប៊ីន', 'Cabin') },
        { label: L('ទីតាំង / ប្រភព', 'Location / Source') },
        { label: L('អតិថិជន', 'Customers'), align: 'r' },
        { label: 'Billing kWh', align: 'r' },
        { label: 'kVar', align: 'r' },
        { label: 'EDC CHECK kWh', align: 'r' },
      ],
      cabinRows,
      { empty: L('មិនទាន់ភ្ជាប់កាប៊ីនទេ', 'No cabins linked yet') }
    );

    const stTone = t.status === 'active' ? 'success' : t.status === 'standby' ? 'info' : 'neutral';

    const bd = UI.detailModal({
      id: esc(t.code),
      badge: chip(labelChoice(T().OP_STATUSES, t.status), stTone),
      sub: esc([t.name, unitLabel(t.unit, units), t.feeder || L('មិនទាន់កំណត់ទ្វារចរន្ត', 'Feeder not set')].join(' · ')),
      trigger,
      kpis: [
        { label: L('កម្លាំង & តង់ស្យុង', 'Capacity & Voltage'), value: `${UI.num(t.ratedKva, 0)} kVA · ${esc(t.voltageRatio)}` },
        { label: L('កាប៊ីនភ្ជាប់រួច', 'Linked cabins'), value: UI.num((t.linkedCabins || []).length) },
        { label: L('អតិថិជន Oone Billing', 'Oone Billing customers'), value: UI.num(stats.customerCount) },
        { label: L('Billing សរុប', 'Billed kWh'), value: stats.billedKwh !== null ? UI.num(stats.billedKwh, 0) + ' kWh' : '—' },
        { label: L('ប៉ាន់ស្មាន Loss ប្រចាំខែ (720h @ 65%)', 'Est. monthly loss (720h @ 65%)'), value: est && est.total !== null ? `${UI.num(est.total, 2)} kWh (${UI.num(est.lossPct, 2)}%)` : '—', color: UI.lossColor(est?.lossPct) },
      ],
      fields: [
        [L('ប្រភេទដំឡើង', 'Installation type'), labelChoice(T().INSTALL_TYPES, t.installType)],
        [L('ម៉ាក / ក្រុមហ៊ុនផលិត', 'Manufacturer / Brand'), t.brand || '—'],
        [L('លេខស៊េរី', 'Serial number'), t.serial || '—'],
        [L('ការបាត់បង់គ្មានបន្ទុក P0', 'No-load loss P0'), t.noLoadW !== null ? UI.num(t.noLoadW, 0) + ' W' : '—'],
        [L('ការបាត់បង់មានបន្ទុក Pk', 'Full-load loss Pk'), t.ratedLoadW !== null ? UI.num(t.ratedLoadW, 0) + ' W' : '—'],
        [L('នាឡិកា MV (22 kV)', 'MV meter (22 kV)'), t.mvMeterId || '—'],
        [L('នាឡិកា LV / EDC CHECK', 'LV / EDC CHECK meter'), t.lvMeterId || '—'],
        [L('កំណត់សម្គាល់', 'Remarks'), t.remarks || '—'],
      ],
      sections: [
        { title: L('កាប៊ីនក្រោមត្រង់ស្វូ និងទិន្នន័យ Oone Billing', 'Linked Cabins & Oone Billing Summary'), html: cabinsTable },
      ],
    });
    if (bd) bd.dataset.dtrModal = 'detail';
  }

  /* ── Binding Helpers ───────────────────────────────────── */
  function bindListEvents($c) {
    const resWrap = $c.querySelector('#dtr-list-results');
    const refreshTable = () => {
      if (!resWrap) return;
      resWrap.innerHTML = renderListTable(T().list(), T().getUnits());
      bindTableButtons(resWrap);
    };
    const bindTableButtons = root => {
      root.querySelectorAll('[data-dtr-switch]').forEach(b => {
        b.onclick = () => { _tab = b.dataset.dtrSwitch; if (typeof Router !== 'undefined') Router.reload(); };
      });
      root.querySelectorAll('[data-dtr-inspect]').forEach(b => {
        b.onclick = e => { e.stopPropagation(); openInspectModal(b.dataset.dtrInspect, b); };
      });
      root.querySelectorAll('[data-dtr-row]').forEach(row => {
        row.onclick = e => {
          if (e.target.closest('button, a, select, input')) return;
          openInspectModal(row.dataset.dtrRow, row);
        };
        row.onkeydown = e => {
          if (e.target === row && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            openInspectModal(row.dataset.dtrRow, row);
          }
        };
      });
      root.querySelectorAll('[data-dtr-edit]').forEach(b => {
        b.onclick = e => {
          e.stopPropagation();
          const rec = T().get(b.dataset.dtrEdit);
          if (rec) openFormModal(rec);
        };
      });
      root.querySelectorAll('[data-dtr-del]').forEach(b => {
        b.onclick = e => {
          e.stopPropagation();
          const rec = T().get(b.dataset.dtrDel);
          if (!rec) return;
          Modal.confirm({
            title: i18n.t('dtr_del_confirm'),
            message: `${esc(rec.code)} — ${esc(rec.name)}`,
            confirmText: i18n.t('dtr_delete'),
            confirmClass: 'btn-danger',
            onConfirm: () => {
              const res = T().remove(rec.id);
              if (!res.ok) { Toast.show(res.errors[0] || 'Error', 'warning'); return; }
              Toast.show(i18n.t('dtr_deleted'), 'success');
              if (typeof Router !== 'undefined') Router.reload();
            },
          });
        };
      });
    };

    const q = $c.querySelector('#dtr-q');
    const qClr = $c.querySelector('#dtr-q-clear');
    if (q) {
      q.addEventListener('input', () => {
        _f1.q = q.value;
        if (qClr) qClr.hidden = !q.value;
        refreshTable();
      });
    }
    if (qClr && q) {
      qClr.onclick = () => { q.value = ''; _f1.q = ''; qClr.hidden = true; refreshTable(); q.focus(); };
    }
    const unitSel = $c.querySelector('#dtr-unit');
    if (unitSel) unitSel.onchange = () => { _f1.unit = unitSel.value; _f1.feeder = ''; if (typeof Router !== 'undefined') Router.reload(); };
    const feederSel = $c.querySelector('#dtr-feeder');
    if (feederSel) feederSel.onchange = () => { _f1.feeder = feederSel.value; refreshTable(); };
    const stSel = $c.querySelector('#dtr-status');
    if (stSel) stSel.onchange = () => { _f1.status = stSel.value; refreshTable(); };
    if (resWrap) bindTableButtons(resWrap);
  }

  function bindAwaitingEvents($c) {
    const resWrap = $c.querySelector('#dtr-awaiting-results');
    const bindRows = root => {
      root.querySelectorAll('[data-dtr-prefill]').forEach(b => {
        b.onclick = () => {
          const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });
          const cab = (bill.cabins || []).find(x => x.id === b.dataset.dtrPrefill);
          if (!cab) return;
          const placeKm = String(cab.placeKm || '');
          const installType = placeKm.includes('បន្ទប់ភ្លើង') ? 'switch_room' : (placeKm.includes('បង្គោល') ? 'pole' : 'pole');
          openFormModal(null, {
            unit: cab.branchId || '',
            linkedCabins: [cab.id],
            installType,
          });
        };
      });
      root.querySelectorAll('[data-dtr-inspect]').forEach(b => {
        b.onclick = e => { e.stopPropagation(); openInspectModal(b.dataset.dtrInspect, b); };
      });
    };

    const sumWrap = $c.querySelector('#dtr-awaiting-summary');
    const bindRank = () => {
      if (!sumWrap) return;
      sumWrap.querySelectorAll('[data-detail^="cab:"]').forEach(el => {
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        const go = () => {
          const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });
          const cab = (bill.cabins || []).find(x => 'cab:' + x.id === el.dataset.detail);
          if (!cab) return;
          _f2.q = cab.demoCode || cab.code;
          if (q) { q.value = _f2.q; if (qClr) qClr.hidden = false; }
          refreshTable();
          resWrap?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
        };
        el.onclick = go;
        el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      });
    };
    const refreshTable = () => {
      if (!resWrap) return;
      const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });
      resWrap.innerHTML = renderAwaitingTable(bill);
      bindRows(resWrap);
      if (sumWrap) { sumWrap.innerHTML = renderAwaitingSummary(bill); bindRank(); }
    };

    const q = $c.querySelector('#dtr-aw-q');
    const qClr = $c.querySelector('#dtr-aw-q-clear');
    if (q) {
      q.addEventListener('input', () => {
        _f2.q = q.value;
        if (qClr) qClr.hidden = !q.value;
        refreshTable();
      });
    }
    if (qClr && q) {
      qClr.onclick = () => { q.value = ''; _f2.q = ''; qClr.hidden = true; refreshTable(); q.focus(); };
    }
    const brSel = $c.querySelector('#dtr-aw-branch');
    if (brSel) brSel.onchange = () => { _f2.branch = brSel.value; refreshTable(); };
    const scSel = $c.querySelector('#dtr-aw-scope');
    if (scSel) scSel.onchange = () => { _f2.scope = scSel.value; refreshTable(); };

    $c.querySelectorAll('[data-go]').forEach(b => {
      b.onclick = () => { if (typeof Router !== 'undefined') Router.go(b.dataset.go); };
    });

    if (resWrap) bindRows(resWrap);
    bindRank();
  }

  function bindLossDataEvents($c) {
    const resWrap = $c.querySelector('#dtr-loss-results');
    const q = $c.querySelector('#dtr-loss-q');
    const qClr = $c.querySelector('#dtr-loss-q-clear');
    const status = $c.querySelector('#dtr-loss-status');
    const refresh = () => {
      if (!resWrap) return;
      const bill = T().getBillingCabins({ awaitingOnly: false, month: selMonth() });
      const month = selMonth() || bill.month;
      const rows = T().list().map(t => autoLossRow(t, month));
      resWrap.innerHTML = renderLossCard(rows, month, bill);
      resWrap.querySelectorAll('[data-dtr-switch]').forEach(b => {
        b.onclick = () => { _tab = b.dataset.dtrSwitch; if (typeof Router !== 'undefined') Router.reload(); };
      });
    };
    if (q) {
      q.addEventListener('input', () => {
        _f3.q = q.value;
        if (qClr) qClr.hidden = !q.value;
        refresh();
      });
    }
    if (qClr && q) {
      qClr.onclick = () => {
        q.value = '';
        _f3.q = '';
        qClr.hidden = true;
        refresh();
        q.focus();
      };
    }
    if (status) status.onchange = () => { _f3.status = status.value; refresh(); };
  }

  /* ── Screen Mount & Unmount ────────────────────────────── */
  function mount(params, path) {
    ensureRouteListener();
    const $c = document.getElementById('content');
    if (!$c) return;

    const sum = T().summary(selMonth());
    const ed = canEdit();
    const actions = ed
      ? `<button type="button" class="btn btn-primary btn-sm" id="dtr-add-btn">${UI.icon('plus')} ${esc(i18n.t('dtr_add'))}</button>`
      : '';

    const { search = '', filters = '', body } = _tab === 'awaiting'
      ? renderAwaitingTab()
      : _tab === 'loss'
        ? renderLossTab()
          : renderListTab();

    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path || '/dst/transformers') || i18n.t('pg_dst_tr'),
      sub: i18n.t('dtr_flow'),
      actions,
    }) + `<div class="dtr-page">
      <span hidden data-srch-custom></span>
      ${kpisHtml(sum)}
      <div class="dtr-tab-body" id="dtr-tab-body">${body}</div>
    </div>`;

    /* one shared toolbar: our tabs and filters sit in front of the date presets, like the other pages */
    const bar = $c.querySelector('.filter-bar');
    if (bar) {
      bar.classList?.add('dtr-toolbar');
      const fc = bar.querySelector('.filter-controls');
      if (fc) fc.insertAdjacentHTML('beforeend', search + tabsHtml() + filters);
    }
    UI.bindPage($c, { moduleTop: false });

    const addBtn = $c.querySelector('#dtr-add-btn');
    if (addBtn) addBtn.onclick = () => openFormModal(null, null);

    $c.querySelectorAll('[data-dtr-tab]').forEach(btn => {
      btn.onclick = () => {
        const next = btn.dataset.dtrTab;
        if (next === _tab) return;
        _tab = next;
        if (typeof Router !== 'undefined') Router.reload();
      };
    });

    if (_tab === 'awaiting') bindAwaitingEvents($c);
    else if (_tab === 'loss') bindLossDataEvents($c);
    else bindListEvents($c);
    if (_tab === 'loss') {
      $c.querySelectorAll('[data-dtr-switch]').forEach(b => {
        b.onclick = () => { _tab = b.dataset.dtrSwitch; if (typeof Router !== 'undefined') Router.reload(); };
      });
    }

    if (typeof UI.pinList === 'function') UI.pinList($c);
  }

  function unmount() {
    cleanupModals();
  }

  return { mount, unmount };
})();

if (typeof window !== 'undefined') window.DstTransformerScreen = DstTransformerScreen;
