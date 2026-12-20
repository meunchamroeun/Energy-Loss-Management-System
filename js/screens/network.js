'use strict';
/* ═══════════════════════════════════════════════════════════
   Network Tree — Substation (GS) → Feeder 22 kV → Transformer → Cabin → Customer
   Sample hierarchy layout (search, filters, count tiles, nested rows
   with pills). Built only from the data the other pages use:
   TrnData.FEEDERS / feederE, DstData.month(m).cabins and pairs,
   SetupData.customers (customer codes under EDC CHECK cabins).
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  nt_sub:        { en: 'Substation (GS) → Feeder 22 kV → Transformer → Cabin → Customer', km: 'អនុស្ថានីយ៍ (GS) → ទ្វារចរន្ត 22 kV → ត្រង់ស្វូ → កាប៊ីន → អតិថិជន' },
  nt_expand:     { en: 'Expand all',            km: 'ពង្រីកទាំងអស់' },
  nt_collapse:   { en: 'Collapse all',          km: 'បង្រួមទាំងអស់' },
  nt_search:     { en: 'Search GS, feeder, cabin or customer code…', km: 'ស្វែងរក GS, ទ្វារចរន្ត, កាប៊ីន ឬកូដអតិថិជន…' },
  nt_gs:         { en: 'Substations (GS)',      km: 'អនុស្ថានីយ៍ (GS)' },
  nt_feeders:    { en: 'Feeders',               km: 'ទ្វារចរន្ត' },
  nt_feeder1:    { en: 'Feeder',                km: 'ទ្វារចរន្ត' },
  nt_cabins:     { en: 'Cabins',                km: 'កាប៊ីន' },
  nt_customers:  { en: 'Customer codes',        km: 'កូដអតិថិជន' },
  nt_all_types:  { en: 'All cabin types',       km: 'គ្រប់ប្រភេទកាប៊ីន' },
  nt_tree:       { en: 'Network tree',          km: 'មែកធាងបណ្តាញ' },
  nt_tree_sub:   { en: 'Select a name for details, or the row to expand', km: 'ចុចឈ្មោះសម្រាប់ព័ត៌មានលម្អិត ឬចុចជួរដើម្បីពង្រីក' },
  nt_show_node:  { en: 'Show in network tree', km: 'បង្ហាញក្នុងមែកធាងបណ្តាញ' },
  nt_of:         { en: '{{a}} of {{b}} feeders', km: 'ទ្វារចរន្ត {{a}} ក្នុង {{b}}' },
  nt_none:       { en: 'Nothing matches the filter', km: 'គ្មានលទ្ធផលត្រូវនឹងតម្រង' },
  nt_no_cabins:  { en: 'No cabin data for this feeder', km: 'គ្មានទិន្នន័យកាប៊ីនសម្រាប់ ទ្វារចរន្ត នេះ' },
  nt_no_cust:    { en: 'Customer codes are linked only under EDC CHECK cabins', km: 'កូដអតិថិជនភ្ជាប់តែក្រោមកាប៊ីន EDC CHECK' },
  nt_col_cab:    { en: 'Cabin · type',          km: 'កាប៊ីន · ប្រភេទ' },
  nt_col_loss:   { en: 'Cabin loss (0–12%)',    km: 'Loss កាប៊ីន (0–12%)' },
  nt_col_val:    { en: 'Loss % · kVA · customers', km: 'Loss % · kVA · អតិថិជន' },
  nt_pair:       { en: 'Pair {{p}}',            km: 'គូ {{p}}' },
  nt_unlinked:   { en: 'Codes not linked',      km: 'កូដមិនទាន់ភ្ជាប់' },
});

const NetworkScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _gs = 'all', _ty = 'all';   /* the search text is the page search (SearchKit) */
  const _open = new Set();

  const ICO = {
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>`,
    gs:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    feeder:  Sidebar.ICONS.feeder, /* same feeder icon as the sidebar */
    cabin:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M13 7l-3 5h4l-3 5"/></svg>`,
    user:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    search:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>`,
  };
  const lossCol = UI.lossColor;
  const pctTxt = v => v === null || v === undefined ? i18n.t('no_data') : UI.num(v, 2) + '%';
  const energy = v => v == null ? '—' : UI.num(v) + ' kWh';
  const nodeButton = (key, name, cls) => `<button type="button" class="${cls} record-title-link" data-nt-record="${UI.esc(key)}">${UI.esc(name)}</button>`;
  const toggleButton = (name, open) => `<button type="button" class="hier-toggle" aria-expanded="${open}" aria-label="${UI.esc(name)}"><span class="hier-chevron ${open ? 'open' : ''}">${ICO.chevron}</span></button>`;

  function substationDetail(m, g, trigger) {
    const fields = [
      [i18n.t('voltage'), g.kv],
      [i18n.t('nt_feeders'), UI.num(g.feeders.length)],
      [i18n.t('nt_cabins'), UI.num(g.feeders.reduce((sum, f) => sum + f.cabins.length, 0))],
      ...g.feeders.map(f => [f.key, energy(f.kwh)]),
    ];
    UI.detailModal({ id: UI.esc(g.code), sub: UI.esc(UI.monthLabel(m)), fields, trigger });
  }

  function feederDetail(m, f, trigger) {
    const fields = [
      [i18n.t('voltage'), '22 kV'],
      [i18n.t('energy_out'), energy(f.kwh)],
      [i18n.t('nt_cabins'), UI.num(f.cabins.length)],
      [i18n.t('nt_customers'), UI.num(f.cabins.reduce((sum, c) => sum + c.cust.length, 0))],
    ];
    if (f.pair) fields.push([L('គូទ្វារចរន្ត', 'Feeder pair'), f.pair.id], [L('Loss គូទ្វារចរន្ត', 'Feeder pair loss'), pctTxt(f.pair.pct), lossCol(f.pair.pct)]);
    UI.detailModal({ id: UI.esc(f.key), sub: UI.esc(UI.monthLabel(m)), badge: UI.status(f.status || 'missing'), fields, trigger });
  }

  function cabinDetail(m, c, trigger, reveal = null) {
    const fields = [
      [i18n.t('nt_feeder1'), c.feeder],
      [L('ត្រង់ស្វូ', 'Transformer'), L('មិនទាន់មានទិន្នន័យ', 'Data unavailable')],
      [i18n.t('plant_type'), i18n.t('ty_' + c.type)],
      [L('សមត្ថភាព', 'Capacity'), c.kva + ' kVA'],
      [L('Loss កាប៊ីន', 'Cabin loss'), pctTxt(c.lossPct), lossCol(c.lossPct)],
      [L('ថាមពលបាត់បង់', 'Energy loss'), energy(c.lossKwh), lossCol(c.lossPct)],
      [i18n.t('nt_customers'), UI.num(c.cust.length)],
      [i18n.t('nt_unlinked'), UI.num(c.cust.filter(x => x.link !== 'linked').length)],
    ];
    const sections = reveal ? [{ title: '', html: `<button type="button" class="btn btn-ghost" data-nt-reveal>${i18n.t('nt_show_node')}</button>` }] : [];
    const modal = UI.detailModal({ id: UI.esc(c.dp), sub: UI.esc(UI.monthLabel(m)), badge: UI.status(c.lossStatus || c.status), fields, sections, trigger });
    if (reveal) modal.querySelector('[data-nt-reveal]').onclick = () => {
      if (typeof modal.close === 'function') modal.close();
      else modal.remove();
      reveal();
    };
  }

  function customerDetail(m, x, trigger) {
    UI.detailModal({
      id: UI.esc(x.code), sub: UI.esc(UI.monthLabel(m)), trigger,
      fields: [
        [L('ឈ្មោះអតិថិជន', 'Customer name'), x.name],
        [L('ប្រភេទអតិថិជន', 'Customer class'), i18n.t('cls_' + x.cls)],
        [L('កាប៊ីនក្នុងបញ្ជី', 'Listed under cabin'), x.home],
        [L('កាប៊ីនភ្ជាប់', 'Linked cabin'), x.cabin || '—'],
        [L('នាឡិកាស្ទង់', 'Meter'), x.meter || '—'],
        [i18n.t('status'), i18n.t('lks_' + x.link)],
      ],
    });
  }

  /* ── Tree from existing data ── */
  function _tree(m) {
    const d = DstData.month(m);
    const fe = TrnData.feederE(m).filter(f => !f.agg);
    const cust = SetupData.customers();
    const q = SearchKit.norm(SearchKit.query());
    const gsList = [...new Set(TrnData.FEEDERS.map(f => f.gs))];
    return gsList.filter(g => _gs === 'all' || g === _gs).map(g => {
      const gsInfo = TrnData.GS.find(x => x.code === g) || { kv: '115/22 kV' };
      const feeders = TrnData.FEEDERS.filter(f => f.gs === g).map(f => {
        const e = fe.find(x => x.key === f.key) || {};
        const pair = d.pairs.find(p => p.a === f.key || p.b === f.key) || null;
        let cabins = d.cabins.filter(c => c.feeder === f.key && (_ty === 'all' || c.type === _ty)).map(c => {
          const cs = cust.filter(x => x.home === c.dp);
          return Object.assign({}, c, { cust: cs });
        });
        const hit = s => SearchKit.norm(s).includes(q);
        if (q && !hit(g) && !hit(f.key)) {
          cabins = cabins.filter(c => hit(c.dp) || c.cust.some(x => hit(x.code))).map(c => hit(c.dp) ? c : Object.assign({}, c, { cust: c.cust.filter(x => hit(x.code)) }));
          if (!cabins.length) return null;
        }
        if (!q && _ty !== 'all' && !cabins.length) return null;
        return { key: f.key, f: f.f, pilot: f.pilot, kwh: e.kwh, status: e.status, pair, cabins };
      }).filter(Boolean);
      return { code: g, kv: gsInfo.kv, feeders };
    }).filter(g => g.feeders.length);
  }

  function mount() {
    SearchKit.syncKey('/network/hierarchy');
    const m = DataService.getMonth();
    const gsList = [...new Set(TrnData.FEEDERS.map(f => f.gs))];
    const $c = document.getElementById('content');
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor('/network/hierarchy'), sub: i18n.t('nt_sub'),
      actions: `<button class="btn btn-ghost btn-sm" id="nt-exp">${i18n.t('nt_expand')}</button><button class="btn btn-ghost btn-sm" id="nt-col">${i18n.t('nt_collapse')}</button>`,
    });
    /* own filters in the filter bar: search, GS, cabin type */
    const fc = $c.querySelector('.filter-controls');
    fc.insertAdjacentHTML('afterbegin', `
      <div class="srch-group" data-srch-tree>${UI.searchBox({ id: 'nt-q', placeholder: i18n.t('nt_search'), value: SearchKit.query() })}</div>
      <select class="filter-select" id="nt-gs"><option value="all">${i18n.t('mt_all_gs')}</option>${gsList.map(g => `<option value="${g}" ${_gs === g ? 'selected' : ''}>${g}</option>`).join('')}</select>
      <select class="filter-select" id="nt-ty"><option value="all">${i18n.t('nt_all_types')}</option>${['mv', 'lv', 'check', 'none'].map(t => `<option value="${t}" ${_ty === t ? 'selected' : ''}>${i18n.t('ty_' + t)}</option>`).join('')}</select>
      <span class="filter-indicator" id="nt-ind" style="display:none;"></span>`);
    $c.insertAdjacentHTML('beforeend', `<div id="nt-kpis"></div><div id="nt-main"></div>`);
    UI.bindPage($c);
    if (!_open.size) gsList.forEach(g => _open.add('gs:' + g));

    SearchKit.bindBox($c, $c.querySelector('[data-srch-tree]'), v => {
      SearchKit.setQuery(v.trim());
      if (SearchKit.query()) _tree(m).forEach(g => { _open.add('gs:' + g.code); g.feeders.forEach(f => { _open.add('f:' + f.key); f.cabins.forEach(c => _open.add('c:' + c.dp)); }); });
      _render();
    });
    $c.querySelector('#nt-gs').addEventListener('change', e => { _gs = e.target.value; _render(); });
    $c.querySelector('#nt-ty').addEventListener('change', e => { _ty = e.target.value; _render(); });
    $c.querySelector('#nt-exp').addEventListener('click', () => { _tree(m).forEach(g => { _open.add('gs:' + g.code); g.feeders.forEach(f => _open.add('f:' + f.key)); }); _render(); });
    $c.querySelector('#nt-col').addEventListener('click', () => { _open.clear(); _render(); });
    _render();
  }

  function _render() {
    const m = DataService.getMonth();
    const tree = _tree(m);
    const fds = tree.flatMap(g => g.feeders), cabs = fds.flatMap(f => f.cabins), cust = cabs.flatMap(c => c.cust);
    const metered = cabs.filter(c => c.hasMeter).length;
    const unlinked = cust.filter(c => c.link !== 'linked').length;

    document.getElementById('nt-kpis').innerHTML = `<div class="kpi-grid">
      ${UI.kpi({ icon: 'network', label: i18n.t('nt_gs'), value: tree.length, sub: L('មាន ទ្វារចរន្ត ក្នុងបញ្ជី', 'with listed feeders') })}
      ${UI.kpi({ icon: 'feeder', label: i18n.t('nt_feeders'), value: fds.length, sub: L(`${fds.filter(f => f.pilot).length} ក្នុងសាកល្បង EDC CHECK`, `${fds.filter(f => f.pilot).length} in the EDC CHECK pilot`), ring: fds.length ? fds.filter(f => f.pilot).length / fds.length * 100 : 0 })}
      ${UI.kpi({ icon: 'gauge', label: i18n.t('nt_cabins'), value: cabs.length, sub: L(`${metered} មាននាឡិកាស្ទង់`, `${metered} with a meter`), ring: cabs.length ? metered / cabs.length * 100 : 0 })}
      ${UI.kpi({ icon: 'users', label: i18n.t('nt_customers'), value: UI.num(cust.length), sub: i18n.t('nt_unlinked') + ' ' + unlinked, tone: unlinked ? 'warn' : 'ok', ring: cust.length ? (cust.length - unlinked) / cust.length * 100 : 100 })}
    </div>`;
    UI.drawRings(document.getElementById('nt-kpis'));

    const all = TrnData.FEEDERS.length;
    const ind = document.getElementById('nt-ind');
    ind.textContent = i18n.t('nt_of', { a: fds.length, b: all });
    ind.style.display = fds.length < all ? '' : 'none';

    /* attention: cabins above the threshold and codes not linked */
    const T = DstData.THRESHOLD;
    const att = cabs.filter(c => c.lossPct !== null && c.lossPct !== undefined && (c.lossPct >= T.pct || c.lossPct < 0))
      .sort((a, b) => (b.lossKwh || 0) - (a.lossKwh || 0))
      .map(c => ({ key: 'c:' + c.dp, id: c.dp, val: UI.num(c.lossPct, 2) + '%', sub: `${c.feeder} · ${UI.num(c.lossKwh)} kWh`, sev: c.lossPct < 0 ? 'info' : c.lossKwh >= T.kwh ? 'error' : 'warning' }));
    cabs.filter(c => c.cust.some(x => x.link !== 'linked')).forEach(c => att.push({ key: 'c:' + c.dp, id: c.dp, val: c.cust.filter(x => x.link !== 'linked').length, sub: i18n.t('nt_unlinked') + ' · ' + c.feeder, sev: 'warning' }));

    const treeHtml = tree.length ? tree.map(_gsBlock).join('') : `<div style="padding:40px;text-align:center;color:var(--c-muted);">${i18n.t('nt_none')}</div>`;
    document.getElementById('nt-main').innerHTML = `<div class="fl-main-grid elms-main-row" style="margin-bottom:var(--space-md);">
      <div class="card"><div class="card-header"><div><div class="card-title">${UI.icon('network')} ${i18n.t('nt_tree')}</div><div class="card-subtitle">${i18n.t('nt_tree_sub')} · ${UI.monthLabel(m)}</div></div></div>
        <div class="hier-tree">${treeHtml}</div></div>
      <div style="display:flex;flex-direction:column;gap:var(--space-md);min-width:0;">
        <div class="card" style="flex:1;"><div class="card-header"><div class="card-title">${UI.icon('alert-triangle')} ${i18n.t('att_title')}</div><span class="badge ${att.length ? 'badge-error' : 'badge-success'}">${att.length}</span></div>
          <div class="nt-attention-list"${att.length ? ` role="region" aria-label="${i18n.t('att_title')}" tabindex="0"` : ''}>${UI.attention(att)}</div></div>
      </div></div>`;

    const main = document.getElementById('nt-main');
    const details = new Map([
      ...tree.map(g => ['gs:' + g.code, trigger => substationDetail(m, g, trigger)]),
      ...fds.map(f => ['f:' + f.key, trigger => feederDetail(m, f, trigger)]),
      ...cabs.map(c => ['c:' + c.dp, trigger => cabinDetail(m, c, trigger)]),
      ...cust.map(x => ['u:' + x.code, trigger => customerDetail(m, x, trigger)]),
    ]);
    main.querySelectorAll('[data-nt-record]').forEach(button => button.onclick = e => {
      e.stopPropagation();
      details.get(button.dataset.ntRecord)?.(button);
    });
    main.querySelectorAll('[data-tg]').forEach(el => el.addEventListener('click', e => {
      const k = el.dataset.tg;
      const fromToggle = e.target.closest('.hier-toggle');
      _open.has(k) ? _open.delete(k) : _open.add(k);
      _render();
      if (fromToggle) main.querySelector(`[data-tg="${CSS.escape(k)}"] .hier-toggle`)?.focus({ preventScroll: true });
    }));
    const cabinsByKey = new Map(cabs.map(c => ['c:' + c.dp, c]));
    main.querySelectorAll('.fl-crit-item[data-detail]').forEach(el => {
      const c = cabinsByKey.get(el.dataset.detail);
      if (!c) return;
      const show = () => cabinDetail(m, c, el, () => {
        const gs = tree.find(g => g.feeders.some(f => f.key === c.feeder));
        if (gs) _open.add('gs:' + gs.code);
        _open.add('f:' + c.feeder);
        _open.add('c:' + c.dp);
        _render();
        const trigger = main.querySelector(`[data-nt-record="${CSS.escape(el.dataset.detail)}"]`);
        trigger?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        trigger?.focus({ preventScroll: true });
      });
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      el.onclick = show;
      el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } };
    });
  }

  function _gsBlock(g) {
    const k = 'gs:' + g.code, open = _open.has(k);
    const cabs = g.feeders.reduce((s, f) => s + f.cabins.length, 0);
    const kwh = g.feeders.reduce((s, f) => s + (f.kwh || 0), 0);
    return `<div class="hier-company-block">
      <div class="hier-company-header" data-tg="${k}">
        ${toggleButton(g.code, open)}
        <span class="hier-company-icon">${ICO.gs}</span>
        <div class="hier-company-info">${nodeButton(k, g.code, 'hier-company-name')}<span class="hier-company-full">${g.kv}</span></div>
        <div class="hier-node-stats">
          <span class="hier-stat-pill">${g.feeders.length} ${g.feeders.length === 1 ? i18n.t('nt_feeder1') : i18n.t('nt_feeders')}</span>
          <span class="hier-stat-pill">${cabs} ${i18n.t('nt_cabins')}</span>
          <span class="hier-stat-pill">${i18n.L("ចេញតាមទ្វារចរន្ត", "Out on feeders")} ${UI.mwh(kwh, 2)} MWh</span>
        </div>
      </div>
      <div class="hier-children ${open ? '' : 'hier-hidden'}">${g.feeders.map(_feederBlock).join('')}</div>
    </div>`;
  }

  function _feederBlock(f) {
    const k = 'f:' + f.key, open = _open.has(k);
    const p = f.pair, col = lossCol(p ? p.pct : null);
    const nCust = f.cabins.reduce((s, c) => s + c.cust.length, 0);
    return `<div class="hier-sub-block">
      <div class="hier-sub-header" data-tg="${k}">
        ${toggleButton(f.key, open)}
        <span class="hier-sub-icon" style="color:var(--c-primary);">${ICO.feeder}</span>
        <div class="hier-sub-info"><span class="hier-sub-id">${f.pilot ? 'EDC CHECK · ' + i18n.t('set') + ' ' + f.pilot.replace(/\D/g, '') : L('ក្រៅសាកល្បង', 'outside the pilot')}</span>
          ${nodeButton(k, f.key, 'hier-sub-name')}
          <span class="hier-sub-kv">22 kV · ${UI.mwh(f.kwh, 2)} MWh</span></div>
        <div class="hier-node-stats">
          ${p ? `<span class="hier-stat-pill" style="color:${col};border-color:${col}30;">Loss ${pctTxt(p.pct)} · ${i18n.t('nt_pair', { p: p.id })}</span>` : ''}
          <span class="hier-stat-pill">${f.cabins.length} ${i18n.t('nt_cabins')}</span>
          <span class="hier-stat-pill">${nCust} ${i18n.t('mt_customers')}</span>
          ${UI.status(f.status || 'missing')}
        </div>
      </div>
      <div class="hier-children ${open ? '' : 'hier-hidden'}">
        ${f.cabins.length ? `<div class="hier-feeder-col-header"><span>${i18n.t('nt_col_cab')}</span><span>${i18n.t('nt_col_loss')}</span><span>${i18n.t('nt_col_val')}</span></div>
        ${f.cabins.map(_cabinRow).join('')}` : `<div class="muted-sm" style="padding:10px 34px;color:var(--c-muted);font-size:0.75rem;">${i18n.t('nt_no_cabins')}</div>`}
      </div>
    </div>`;
  }

  function _cabinRow(c) {
    const k = 'c:' + c.dp, open = _open.has(k);
    const v = c.type === 'check' ? c.lossPct : null;
    const col = lossCol(v);
    const w = v === null || v === undefined ? 0 : Math.min(Math.abs(v) / 12 * 100, 100);
    const cust = c.cust.length ? `<div class="hier-children ${open ? '' : 'hier-hidden'}" style="padding-left:44px;">
        ${c.cust.map(x => `<div class="hier-feeder-row" style="cursor:default;">
          <span class="hier-feeder-icon" style="color:var(--c-muted);">${ICO.user}</span>
          <div class="hier-feeder-left">${nodeButton('u:' + x.code, x.code, 'hier-feeder-id')}<span class="hier-feeder-branch">${UI.esc(x.name)} · ${i18n.t('cls_' + x.cls)}</span></div>
          <div class="hier-feeder-bar-col"><span class="hier-feeder-meta">${x.meter || '—'}</span></div>
          <div class="hier-feeder-right"><span class="badge ${x.link === 'linked' ? 'badge-success' : 'badge-warning'}" style="font-size:0.625rem;padding:1px 6px;">${i18n.t('lks_' + x.link)}</span></div>
        </div>`).join('')}</div>` : '';
    return `<div class="hier-feeder-row" ${c.cust.length ? `data-tg="${k}"` : ''}>
        <span class="hier-feeder-icon" style="color:var(--c-muted);">${c.cust.length ? toggleButton(c.dp, open) : ICO.cabin}</span>
        <div class="hier-feeder-left">${nodeButton(k, c.dp, 'hier-feeder-id')}<span class="hier-feeder-branch">${i18n.t('ty_' + c.type)}${c.type === 'check' && c.route ? ' · ' + c.route : ''}</span></div>
        <div class="hier-feeder-bar-col"><div class="hier-feeder-bar-track"><div class="hier-feeder-bar-tech" style="width:${w}%;background:${col};"></div></div></div>
        <div class="hier-feeder-right">
          <span class="hier-feeder-loss" style="color:${col};">${c.type === 'check' ? pctTxt(v) : '—'}</span>
          <span class="hier-feeder-meta">${c.kva} kVA</span>
          <span class="hier-feeder-meta">${c.cust.length || '—'}</span>
          ${UI.status(c.type === 'check' ? (c.lossStatus || c.status) : c.status)}
        </div>
      </div>${cust}`;
  }

  return { mount, unmount() {} };
})();
