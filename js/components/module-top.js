'use strict';
/* ═══════════════════════════════════════════════════════════
   ModuleTop — the sample's page template for every analysis page:
   four KPI ring cards (when the page has none), then the main row:
   a ranking card with loss bars (left) and a "Requires attention"
   panel (right). A click on a row opens a detail modal (fl-modal).
   One definition per sidebar item; figures come from the same
   services the pages use (no new numbers).
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  mt_plants:      { en: 'Plants',                         km: 'រោងចក្រ' },
  mt_plants_sub:  { en: 'Energy out by plant · Main vs Backup against the 0.4% limit', km: 'ថាមពលចេញតាមរោងចក្រ · Main ធៀប Backup ធៀបកម្រិត 0.4%' },
  mt_mix:         { en: 'Generation mix',                 km: 'សមាសភាពផលិតកម្ម' },
  mt_mb_check:    { en: 'Main / Backup check',            km: 'ពិនិត្យ Main / Backup' },
  mt_phys:        { en: 'Physical out',                   km: 'ថាមពលចេញជាក់ស្តែង' },
  mt_test:        { en: 'Test energy',                    km: 'ថាមពលតេស្ត' },
  mt_precod:      { en: 'Before COD',                     km: 'មុន COD' },
  mt_billable:    { en: 'Energy out',                 km: 'ថាមពលចេញ' },
  mt_mb_diff:     { en: 'Main/Backup',                    km: 'Main/Backup' },
  mt_ref04:       { en: '0.4% limit',                     km: 'កម្រិត 0.4%' },
  mt_lines:       { en: 'Line segments by loss',          km: 'ចន្លោះខ្សែតាម Loss' },
  mt_lines_sub:   { en: 'Loss = (sent − received) ÷ sent · top 10 lines by loss', km: 'Loss = (ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ · ខ្សែ ១០ ដែល Loss ខ្ពស់បំផុត' },
  mt_gs_rank:     { en: 'Substations by loss',            km: 'អនុស្ថានីយ៍តាម Loss' },
  mt_gs_rank_sub: { en: 'Busbar + transformer + MV ÷ energy in', km: 'Busbar + ត្រង់ស្វូ + MV ÷ ថាមពលចូល' },
  mt_pairs:       { en: 'Feeder pairs by feeder loss',    km: 'គូទ្វារចរន្ត តាម Loss ទ្វារចរន្ត' },
  mt_pairs_sub:   { en: 'Calculated by pair because of the open point', km: 'គណនាតាមគូ ព្រោះមាន Open point' },
  mt_cabins:      { en: 'Cabins by loss',                 km: 'កាប៊ីនតាម Loss' },
  mt_cabins_sub:  { en: 'EDC CHECK − sales ÷ EDC CHECK, same period only', km: 'EDC CHECK − លក់ ÷ EDC CHECK តែរយៈពេលដូចគ្នា' },
  mt_levels:      { en: 'Loss by level',                  km: 'Loss តាមកម្រិត' },
  mt_levels_sub:  { en: 'From plant to customer, for the month', km: 'ពីរោងចក្រដល់អតិថិជន ក្នុងខែ' },
  mt_prov:        { en: 'Provinces, Jan–Sep 2026',        km: 'ខេត្ត មករា–កញ្ញា ២០២៦' },
  mt_prov_sub:    { en: 'Loss against the 2026 plan',     km: 'Loss ធៀបផែនការ ២០២៦' },
  mt_hes_rank:    { en: 'HES connection by department',   km: 'ការភ្ជាប់ HES តាមនាយកដ្ឋាន' },
  mt_hes_rank_sub:{ en: 'Lowest first · offline meters are read by hand', km: 'ទាបបំផុតមុន · នាឡិកាស្ទង់ Offline ស្រង់ដោយដៃ' },
  mt_units:       { en: 'Units by codes not linked',      km: 'អង្គភាពតាមកូដមិនទាន់ភ្ជាប់' },
  mt_units_sub:   { en: 'Monthly consumption upload',     km: 'Upload ថាមពលប្រើប្រាស់ប្រចាំខែ' },
  mt_all_types:   { en: 'All types',                      km: 'គ្រប់ប្រភេទ' },
  mt_all_kv:      { en: 'All voltages',                   km: 'គ្រប់តង់ស្យុង' },
  mt_all_zones:   { en: 'All zones',                      km: 'គ្រប់តំបន់' },
  mt_all_gs:      { en: 'All GS',                         km: 'គ្រប់ GS' },
  mt_all_sets:    { en: 'All sets',                       km: 'គ្រប់សំណុំ' },
  mt_all_feeders: { en: 'All feeders',                    km: 'គ្រប់ទ្វារចរន្ត' },
  mt_all_status:  { en: 'All statuses',                   km: 'គ្រប់ស្ថានភាព' },
  mt_above:       { en: 'Above threshold',                km: 'លើសកម្រិត' },
  mt_all_depts:   { en: 'All departments',                km: 'គ្រប់នាយកដ្ឋាន' },
  mt_all_prov:    { en: 'All provinces',                  km: 'គ្រប់ខេត្ត' },
  mt_all_cycles:  { en: 'All billing cycles',             km: 'គ្រប់វដ្ត Billing' },
  mt_send:        { en: 'Sending',                        km: 'ថាមពលផ្ញើ' },
  mt_recv:        { en: 'Receiving',                      km: 'ថាមពលទទួល' },
  mt_energy_in:   { en: 'Energy in',                      km: 'ថាមពលចូល' },
  mt_loss:        { en: 'Loss',                           km: 'Loss' },
  mt_meters:      { en: 'Meters',                         km: 'នាឡិកាស្ទង់' },
  mt_customers:   { en: 'Customers',                      km: 'អតិថិជន' },
  mt_route:       { en: 'Billing cycle',                  km: 'វដ្ត Billing' },
  mt_same:        { en: 'Same period as EDC CHECK',       km: 'រយៈពេលដូច EDC CHECK' },
  mt_diff:        { en: 'Different period',               km: 'រយៈពេលខុសគ្នា' },
  mt_neg_months:  { en: '{{n}} negative months',          km: 'ខែអវិជ្ជមាន {{n}}' },
  mt_waiting:     { en: '{{n}} waiting',                  km: 'រង់ចាំ {{n}}' },
  mt_rows:        { en: 'Rows',                           km: 'ជួរ' },
  mt_level_dept:  { en: 'Department',                     km: 'នាយកដ្ឋាន' },
});

const ModuleTop = (() => {
  const L = (km, en) => i18n.L(km, en);
  const _flt = {};
  function getFilter(mod, id) { return (_flt[mod] || {})[id] || 'all'; }
  function setFilter(mod, id, v) { _flt[mod] = Object.assign({}, _flt[mod], { [id]: v }); }
  /* the Transmission Dept sees its own meters only (Meter Data module) */
  const ownTrn = () => typeof Access !== 'undefined' && !Access.isAdmin() && (Access.role() || {}).role === 'role_trn';
  const f = (mod, id) => mod === 'meter' && ownTrn() && id === 'dept' ? 'trn' : getFilter(mod, id);

  /* province against its own plan: blue negative, red above plan, amber above 80% of plan, green */
  const provCol = p => p.y26 < 0 ? '#3B82F6' : p.y26 > p.plan ? '#EF4444' : p.y26 > p.plan * 0.8 ? '#F59E0B' : '#10B981';
  const col = UI.lossColor || (() => 'var(--c-text)');
  const pctTxt = v => v === null || v === undefined ? UI.noData() : UI.num(v, 2) + '%';
  const card = (title, sub, body, right = '') => `<div class="card">
      <div class="card-header"><div><div class="card-title">${title}</div>${sub ? `<div class="card-subtitle">${sub}</div>` : ''}</div>${right}</div>
      <div style="padding:4px 0;">${body}</div></div>`;
  const attCard = (items, n, { scroll = false, sub = '' } = {}) => {
    const title = i18n.t('att_title');
    const scrollAttrs = scroll && items.length ? ` class="meter-attention-list" role="region" aria-label="${UI.esc(title)}" tabindex="0"` : '';
    return `<div class="card"${scroll ? '' : ' style="flex:1;"'}>
      <div class="card-header"><div><div class="card-title">${UI.icon('alert-triangle')} ${title}</div>${sub ? `<div class="card-subtitle">${sub}</div>` : ''}</div><span class="badge ${n ? 'badge-error' : 'badge-success'}" data-att-n="${n}">${n}</span></div>
      <div${scrollAttrs}>${UI.attention(items)}</div></div>`;
  };
  const row = (left, right) => `<div class="fl-main-grid elms-main-row" style="margin-bottom:var(--space-md);">${left}<div style="display:flex;flex-direction:column;gap:var(--space-md);min-width:0;">${right}</div></div>`;
  const opts = (allKey, list) => [['all', i18n.t(allKey)]].concat(list);
  const kpiGrid = cards => `<div class="kpi-grid">${cards.join('')}</div>`;
  const substationsLabel = () => L('អនុស្ថានីយ៍', 'Substations');
  function rankGroup(group, rows, childLabel, childCount = rows.length) {
    const summary = group.val === undefined
      ? { ...group, val: UI.num(rows.length), right: UI.esc(childLabel) }
      : group;
    return `<details class="rank-disclosure" data-srch-disclosure>
      ${UI.rankRow(summary, { summary: true })}
      <div class="rank-disclosure-list">
        ${group.val === undefined ? '' : `<div class="rank-disclosure-head">
          <span>${UI.esc(childLabel)} · ${UI.num(childCount)}</span>
          ${group.key ? `<button type="button" class="record-detail-button" data-detail="${UI.esc(group.key)}" aria-label="${UI.esc(group.id + ' · ' + i18n.t('details'))}">${i18n.t('details')}</button>` : ''}
        </div>`}
        ${UI.rankRows(rows)}
      </div>
    </details>`;
  }

  function groupedRankRows(rows, groups, childLabel) {
    if (!rows.length) return UI.rankRows(rows);
    /* rows with no known group (e.g. GS from the workbook, which has no zone) are not dropped */
    const known = new Set(groups.map(([key]) => key)), rest = rows.filter(row => !known.has(row.group));
    if (rest.length === rows.length) return UI.rankRows(rows);
    return `<div class="grouped-ranking">${groups.map(([key, group]) => {
      const members = rows.filter(row => row.group === key);
      return members.length ? rankGroup(group, members, group.childLabel || childLabel) : '';
    }).join('')}${rest.length ? rankGroup({ id: UI.esc(L('មិនទាន់កំណត់តំបន់', 'No zone')) }, rest, childLabel) : ''}</div>`;
  }

  /* ═══ Generation ═════════════════════════════════════ */
  const TYPE_COL = { t_hydro: '#3B82F6', t_coal: '#64748B', t_fuel: '#F59E0B', t_biomass: '#10B981', t_solar: '#F97316' };
  const gen = {
    id: 'gen',
    routes: ['/gen/plants', '/gen/meters', '/gen/report', '/gen/main-backup', '/gen/test-cod', '/gen/energy-out'],
    /* these views open on their own table, so the plant cards are not repeated */
    noMain: ['/gen/plants', '/gen/meters', '/gen/report', '/gen/main-backup', '/gen/test-cod', '/gen/energy-out'],
    filters: () => [
      { id: 'type', options: opts('mt_all_types', Object.keys(TYPE_COL).map(t => [t, i18n.t(t)])) },
      { id: 'kv', options: opts('mt_all_kv', [['230 kV', '230 kV'], ['115 kV', '115 kV'], ['22 kV', '22 kV']]) },
    ],
    kpis: m => {
      const b = DataService.balance(m);
      const mb = DataService.mainBackup(m);
      const open = mb.filter(r => r.raise && r.state === 'mb_state_open').length;
      const est = DataService.genEnergy(m).filter(r => r.status === 'estimated').length;
      const count = GenMeter.list().length, hes = count - DataService.GEN_OFFLINE_METERS;
      const dispatch = DataService.dispatchTotal(DataService.genEnergy(m));
      return kpiGrid([
        UI.kpi({ icon: 'zap', label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch'), value: dispatch == null ? UI.noData() : UI.mwh(dispatch) + ' <small>MWh</small>', sub: UI.monthLabel(m) }),
        UI.kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់', 'Meters'), value: count, sub: L(`${hes} ភ្ជាប់ HES`, `${hes} on HES`), ring: hes / Math.max(count, 1) * 100, tone: 'ok' }),
        UI.kpi({ icon: 'alert-triangle', label: i18n.t('pg_gen_mb'), value: open, sub: L('លើសកម្រិត 0.4%', 'above the 0.4% limit'), tone: open ? 'warn' : 'ok', ring: open / Math.max(1, mb.filter(r => r.state !== 'pending').length) * 100 }),
        UI.kpi({ icon: 'activity', label: L('តម្លៃប៉ាន់ស្មាន', 'Estimated values'), value: est, sub: L('ត្រូវពិនិត្យ', 'to check'), tone: est ? 'warn' : 'ok', ring: est ? 50 : 100 }),
      ]);
    },
    main: m => {
      const rows = DataService.genEnergy(m).filter(r => !r.agg);
      const mb = DataService.mainBackup(m);
      const plants = DataService.PLANTS.filter(p => (f('gen', 'type') === 'all' || p.type === f('gen', 'type')) && (f('gen', 'kv') === 'all' || (p.direct ? '22 kV' : p.kv) === f('gen', 'kv')));
      const cards = plants.map(p => {
        const r = rows.find(x => x.code === p.code) || {};
        const d = mb.filter(x => x.plant === p.code && x.main !== null).map(x => Math.abs(x.diff));
        const mx = d.length ? Math.max(...d) : null;
        const c = mx === null ? 'var(--c-muted)' : mx > 0.4 ? '#EF4444' : mx > 0.3 ? '#F59E0B' : '#10B981';
        const tc = TYPE_COL[p.type];
        const g = v => UI.mwh(v, 2);
        return `<div class="gl-src-card" data-detail="${p.code}" style="cursor:pointer;">
          <div class="gl-src-card-header">
            <div class="gl-src-icon" style="background:${tc}20;color:${tc};">${UI.icon('zap')}</div>
            <div class="gl-src-info"><div class="gl-src-name">${p.code}</div><div class="gl-src-meta">${(st => i18n.t(st.st) + (st.from ? ' · ' + st.from : ''))(DataService.statusAt(p.code, m + '-31'))} · ${i18n.t('own_' + p.owner)}</div></div>
            ${UI.status(r.status || 'missing')}
          </div>
          <div class="gl-src-metrics">
            <div class="gl-src-metric"><div class="gl-src-metric-val" style="color:${tc};">${g(r.phys)}</div><div class="gl-src-metric-label">${i18n.t('mt_phys')} MWh</div></div>
            <div class="gl-src-metric"><div class="gl-src-metric-val" style="color:var(--c-warning);">${g(r.test)}</div><div class="gl-src-metric-label">${i18n.t('mt_test')}</div></div>
            <div class="gl-src-metric"><div class="gl-src-metric-val">${g(r.preCod)}</div><div class="gl-src-metric-label">${i18n.t('mt_precod')}</div></div>
            <div class="gl-src-metric"><div class="gl-src-metric-val">${g(r.billable)}</div><div class="gl-src-metric-label">${i18n.t('mt_billable')}</div></div>
          </div>
          <div class="gl-src-bar-row">
            <span class="gl-src-bar-label" style="color:${c};">${i18n.t('mt_mb_diff')} ${mx === null ? '—' : UI.num(mx, 2) + '%'}</span>
            <div class="gl-src-bar-track"><div class="gl-src-bar-fill" style="width:${mx === null ? 0 : Math.min(100, mx / 0.8 * 100)}%;background:${c};"></div><div class="gl-src-bar-bench"></div></div>
            <span class="gl-src-bar-ref">${i18n.t('mt_ref04')}</span>
          </div>
          <div class="gl-src-footer">
            <span class="gl-src-type-pill" style="background:${tc}18;color:${tc};border:1px solid ${tc}35;">${i18n.t(p.type)}</span>
            <span style="font-size:0.6875rem;color:var(--c-muted);">${p.meters} ${i18n.t('mt_meters')} · ${p.direct ? '22 kV' : p.kv}</span>
          </div>
        </div>`;
      }).join('');
      /* mix by type (physical energy) */
      const byT = {};
      rows.forEach(r => { if (r.type && r.phys > 0) byT[r.type] = (byT[r.type] || 0) + r.phys; });
      const tot = Object.values(byT).reduce((s, v) => s + v, 0);
      const seg = Object.keys(byT).map(t => ({ label: i18n.t(t), pct: byT[t] / tot * 100, color: TYPE_COL[t] }));
      const mixLeg = seg.map(s => `<div style="display:flex;justify-content:space-between;font-size:0.75rem;padding:3px 0;"><span><span class="dot" style="background:${s.color}"></span>${s.label}</span><strong>${UI.num(s.pct, 1)}%</strong></div>`).join('');
      const att = mb.filter(r => r.raise).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)).map(r => ({ key: r.plant, id: `${r.plant} · ${r.pair}`, val: UI.num(r.diff, 2) + '%', sub: `Register ${r.reg} · ${UI.num(r.gap)} ${r.reactive ? 'kVarh' : 'kWh'}`, sev: r.state === 'mb_state_open' ? 'error' : 'info' }));
      return row(
        card(`${UI.icon('zap')} ${i18n.t('mt_plants')}`, i18n.t('mt_plants_sub'), `<div class="gl-cards-grid">${cards}</div>`),
        card(i18n.t('mt_mix'), UI.monthLabel(m), `<div id="mt-mix" class="donut-wrap"></div>${mixLeg}`) + attCard(att, att.length) +
        `<div hidden data-mix='${JSON.stringify(seg)}'></div>`);
    },
    after: (root) => {
      const el = root.querySelector('#mt-mix'), d = root.querySelector('[data-mix]');
      if (el && d) Chart.donut(el, JSON.parse(d.dataset.mix), { centerLabel: '' });
    },
    detail: (code, m) => {
      const p = DataService.PLANTS.find(x => x.code === code);
      if (!p) return;
      const r = DataService.genEnergy(m).find(x => x.code === code) || {};
      const mb = DataService.mainBackup(m).filter(x => x.plant === code);
      const g = v => UI.mwh(v, 2);
      UI.detailModal({
        id: code, badge: UI.status(r.status || 'missing'), sub: `${i18n.t(p.type)} · ${p.direct ? '22 kV' : p.kv} · ${i18n.t('own_' + p.owner)} · ${i18n.t(DataService.statusAt(p.code, m + '-31').st)} · COD ${p.cod}`,
        kpis: [{ label: i18n.t('mt_phys') + ' MWh', value: g(r.phys) }, { label: i18n.t('mt_test'), value: g(r.test) }, { label: i18n.t('mt_precod'), value: g(r.preCod) },
          { label: i18n.t('mt_billable'), value: g(r.billable), color: 'var(--c-primary)' }, { label: i18n.t('mt_meters'), value: p.meters }, { label: 'Offline', value: p.offline, color: p.offline ? '#F59E0B' : '' }],
        sections: [{ title: i18n.t('pg_gen_mb'), html: mb.length ? UI.table([{ label: 'Main/Backup' }, { label: 'Register' }, { label: '%', align: 'r' }, { label: 'kWh', align: 'r' }, { label: i18n.t('status') }],
          mb.map(x => [x.pair, x.reg, x.main === null ? UI.noData() : UI.num(x.diff, 2) + '%', x.gap === null ? '—' : UI.num(x.gap), UI.status(x.status)])) : `<div class="muted-sm">${i18n.t('no_data')}</div>` }],
      });
    },
  };

  /* ═══ Transmission (L1 + L2 pages and the report) ════ */
  /* Transmission readings are entered by hand: «បញ្ចូលដោយដៃ», never HES data */
  const trnSt = v => UI.status(v === 'measured' ? 'manual' : v);
  const trnFilters = () => [
    { id: 'zone', options: opts('mt_all_zones', Object.keys(TrnData.ZONES).map(z => [z, i18n.L(TrnData.ZONES[z].km, TrnData.ZONES[z].en)])) },
    { id: 'kv', options: opts('mt_all_kv', [['230', '230 kV'], ['115', '115 kV']]) },
  ];
  const trnAtt = m => {
    /* loss alerts first (negative, then highest %); missing readings are one line that opens the meter-data page */
    const all = TrnPeriod.alerts(m).map((a, i) => Object.assign({ i }, a));
    const miss = all.filter(a => a.type_en === 'Missing reading'), loss = all.filter(a => a.type_en !== 'Missing reading')
      .sort((a, b) => (b.type_en === 'Negative loss') - (a.type_en === 'Negative loss') || (b.pct ?? -1e9) - (a.pct ?? -1e9));
    /* each alert says what it measures: a line (sent → received) or the transformers inside one GS (in → out) */
    const kindTag = a => a.kind === 'line' ? L('ខ្សែបញ្ជូន', 'Line') : a.kind === 'tr' ? L('ត្រង់ស្វូក្នុង GS', 'Transformers in the GS') : '';
    const why = a => a.kwh !== null && a.kwh < 0
      ? (a.kind === 'tr' ? L('ថាមពលចេញ > ថាមពលចូល · ពិនិត្យនាឡិកាស្ទង់', 'energy out > energy in · check the meters') : L('ថាមពលទទួល > ថាមពលផ្ញើ · ពិនិត្យនាឡិកាស្ទង់', 'received > sent · check the meters'))
      : (a.lim != null ? L('លើសកម្រិត ', 'over the limit of ') + UI.num(a.lim, a.lim % 1 ? 1 : 0) + '%' : i18n.L(a.type_km, a.type_en));
    const flow = a => a.ein == null ? '' : a.kind === 'line'
      ? `<span>${L('ផ្ញើ', 'Sent')} ${UI.mwh(a.ein, 1)} MWh → ${L('ទទួល', 'received')} ${UI.mwh(a.eout, 1)} MWh</span>`
      : `<span>${L('ចូល', 'In')} ${UI.mwh(a.ein, 1)} MWh → ${L('ចេញ', 'out')} ${UI.mwh(a.eout, 1)} MWh</span>`;
    const out = loss.map(a => ({ key: 'al' + a.i, plain: true, id: UI.esc(a.where),
      val: a.pct === null ? UI.noData() : UI.num(a.pct, 2) + '%',
      meta: flow(a) + (a.kwh === null ? '' : `<span>Loss ${UI.num(a.kwh)} kWh</span>`),
      sev: a.type_en === 'Negative loss' || (a.pct !== null && a.pct >= 3) ? 'error' : 'warning' }));
    if (miss.length) { const mo = [...new Set(miss.map(a => a.month))].sort().pop();
      out.push({ key: 'miss', plain: true, id: L('អំណាននាឡិកាស្ទង់មិនទាន់បញ្ចូល', 'Meter readings not entered'), val: UI.num(miss.length),
        sub: L('អំណាន (register) · ', 'readings (registers) · ') + UI.monthLabel(mo), meta: `<span>${L('បើកទិន្នន័យនាឡិកាស្ទង់ →', 'Open meter data →')}</span>`, sev: 'neutral' }); }
    TrnData.readings(m).filter(r => !r.complete).forEach(r => out.push({ key: 'gs:' + r.code, id: r.code, val: `${r.manualIn}/${r.offline}`, sub: L('អំណាន Offline មិនទាន់គ្រប់', 'Offline readings not complete'), sev: 'warning' }));
    return out;
  };
  function trnAttentionCard(m) {
    const att = trnAtt(m);
    return attCard(att, att.length, { sub: L('Line Loss ខ្សែបញ្ជូន និង Loss ត្រង់ស្វូក្នុង GS ដែលលើសកម្រិត', 'Line loss and transformer loss over the limit') });
  }
  const trnKpis = m => {
    const b = TrnPeriod.balance(m);
    const rd = TrnData.readings(m), ok = rd.filter(r => r.complete).length;
    const per = TrnPeriod.label(m), docM = TrnData.isDoc(TrnPeriod.months(m)[0]);
    return kpiGrid([
      UI.kpi({ icon: 'activity', status: per, label: i18n.t('nm_l1'), value: pctTxt(b.l1.pct), sub: UI.mwh(b.l1.kwh, 2) + ' MWh', badge: trnSt(b.l1.status) }),
      UI.kpi({ icon: 'activity', status: per, label: i18n.t('nm_l2'), value: pctTxt(b.l2.pct), sub: UI.mwh(b.l2.kwh, 2) + ' MWh', badge: trnSt(b.l2.status) }),
      UI.kpi({ icon: 'layers', status: per, label: L('Loss បញ្ជូន', 'Transmission loss'), value: pctTxt(b.trn.pct), sub: UI.mwh(b.trn.kwh, 2) + ' MWh', badge: trnSt(b.trn.status) }),
      docM ? UI.kpi({ icon: 'zap', status: per, label: i18n.t('energy_in'), value: UI.mwh(b.aTrn, 0) + ' MWh', sub: L('ថាមពលលក់ ', 'Sold ') + UI.mwh(b.aTrn - b.trn.kwh, 0) + ' MWh' }) : UI.kpi({ icon: 'check-circle', label: L('GS អំណានគ្រប់', 'GS with all readings'), value: `${ok}/${rd.length}`, sub: UI.monthLabel(m) + ' · ' + L('ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០', 'cut-off 24:00'), ring: ok / rd.length * 100, tone: ok === rd.length ? 'ok' : 'warn' }),
    ]);
  };
  /* a GS or line from the workbook has no zone: its label is left out instead of failing */
  const zoneLbl = z => { const o = z && TrnData.ZONES[z]; return o ? i18n.L(o.km, o.en) : ''; };
  const kWh = v => v === null || v === undefined ? '—' : UI.num(v);
  const trnDetail = (key, m) => {
    if (key === 'miss') { Router.go('/meter/manual'); return; }
    if (key.indexOf('al') === 0) {
      const a = TrnPeriod.alerts(m)[+key.slice(2)];
      if (!a) return;
      const neg = a.kwh !== null && a.kwh < 0, isLine = a.kind === 'line';
      // Same rule as the alert row: red when negative or >= 3%, otherwise amber.
      const alertCol = a.type_en === 'Negative loss' || neg || (a.pct !== null && a.pct >= 3) ? '#EF4444' : '#F59E0B';
      const what = isLine ? L('ខ្សែបញ្ជូន · Line Loss', 'Transmission line · line loss') : a.kind === 'tr' ? L('ត្រង់ស្វូក្នុង GS · Loss ត្រង់ស្វូ', 'Transformers in the GS · transformer loss') : i18n.L(a.type_km, a.type_en);
      const rule = isLine ? L('(ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ', '(sent − received) ÷ sent') : L('(ថាមពលចូលត្រង់ស្វូ − ថាមពលចេញ) ÷ ថាមពលចូល', '(transformer in − out) ÷ in');
      const kv = (label, v) => [label, v == null ? '—' : UI.num(v) + ' kWh'];
      UI.detailModal({ id: UI.esc(a.where), badge: `<span class="badge badge-${neg || (a.pct !== null && a.pct >= 3) ? 'error' : 'warning'}">${i18n.L(a.type_km, a.type_en)}</span>`,
        sub: what + ' · ' + UI.monthLabel(a.month),
        kpis: [{ label: 'Loss %', value: a.pct === null ? UI.noData() : UI.num(a.pct, 2) + '%', color: alertCol },
          { label: 'Loss kWh', value: a.kwh === null ? UI.noData() : UI.num(a.kwh), color: alertCol }],
        fields: [
          [L('វាស់អ្វី', 'What it measures'), what],
          [L('រូបមន្ត', 'Formula'), rule],
          [L('កម្រិតការជូនដំណឹង', 'Alert limit'), a.lim == null ? '—' : UI.num(a.lim, a.lim % 1 ? 1 : 0) + '% ' + L('(ការកំណត់ › កម្រិតការជូនដំណឹង)', '(Setup › alert thresholds)')],
          kv(isLine ? L('ថាមពលផ្ញើ', 'Sent') : L('ថាមពលចូលត្រង់ស្វូ', 'Transformer in'), a.ein),
          kv(isLine ? L('ថាមពលទទួល', 'Received') : L('ថាមពលចេញត្រង់ស្វូ', 'Transformer out'), a.eout),
          [L('ខែទិន្នន័យ', 'Data month'), UI.monthLabel(a.month) + ' · ' + L('ពីឯកសារនាយកដ្ឋានបញ្ជូន', 'from the Transmission workbooks')],
        ],
        insight: neg ? { level: 'warning', text: isLine ? L('ថាមពលទទួលធំជាងថាមពលផ្ញើ · ពិនិត្យនាឡិកាស្ទង់ទាំងពីរចុង (មេគុណ CT/VT ឬ អំណាន)', 'Received is more than sent · check the meters at both ends (CT/VT multiplier or reading)') : L('ថាមពលចេញធំជាងថាមពលចូល · ពិនិត្យនាឡិកាស្ទង់ត្រង់ស្វូ', 'Energy out is more than energy in · check the transformer meters') }
          : { level: 'info', text: isLine ? L('Loss នេះជារបស់ខ្សែ មិនមែន Loss សរុបរបស់ GS ទេ', 'This loss belongs to the line, not to the total loss of a GS') : L('Loss នេះជារបស់ត្រង់ស្វូ មិនមែន Loss សរុបរបស់ GS ទេ', 'This loss belongs to the transformers, not to the total loss of the GS') } });
      return;
    }
    if (key.indexOf('gs:') === 0) {
      const code = key.slice(3);
      const g = TrnPeriod.gsLoss(m).find(x => x.code === code);
      UI.detailModal({ id: code, badge: g ? trnSt(g.status) : '', sub: g ? [g.name && g.name !== code ? UI.esc(g.name) : '', g.kv, zoneLbl(g.zone), UI.monthLabel(TrnPeriod.eff ? TrnPeriod.eff(m) : m)].filter(Boolean).join(' · ') : '',
        kpis: [{ label: i18n.t('mt_energy_in') + ' MWh', value: g ? UI.mwh(g.eIn, 2) : UI.noData() }, { label: i18n.t('mt_loss') + ' %', value: g ? pctTxt(g.pct) : UI.noData(), color: g ? col(g.pct, 0.5, 1) : '' },
          { label: L('ថាមពលចេញ', 'Energy out') + ' MWh', value: g ? UI.mwh(g.eOut, 2) : UI.noData() }, { label: i18n.t('mt_loss') + ' kWh', value: g ? kWh(g.loss) : UI.noData(), color: g ? col(g.pct, 0.5, 1) : '' }],
        sections: g ? [{ title: L('Loss ក្នុង GS', 'Loss inside the GS'), html: UI.table([{ label: '' }, { label: 'kWh', align: 'r' }], [[L('ថាមពលចូល', 'Energy in'), kWh(g.eIn)], [L('ថាមពលចេញ', 'Energy out'), kWh(g.eOut)], [L('ត្រង់ស្វូ (TR)', 'Transformer (TR)'), kWh(g.tr)], ['MV', kWh(g.mv)], ['22 kV import', kWh(g.imp)], ['Busbar 230 kV', kWh(g.bus230)], [`<strong>${L('Loss សរុប', 'Total loss')}</strong>`, `<strong>${kWh(g.loss)}</strong>`]]) }] : [] });
      return;
    }
    const s = TrnPeriod.lineLoss(m).find(x => (x.key || x.id) === key);
    if (!s) return;
    UI.detailModal({ id: s.doc ? s.name : 'Line ' + s.id, badge: trnSt(s.status), sub: [`${s.from} → ${s.to}`, s.kv + ' kV', zoneLbl(s.zone)].filter(Boolean).join(' · '),
      kpis: [{ label: i18n.t('mt_send') + ' kWh', value: UI.num(s.send) }, { label: i18n.t('mt_recv') + ' kWh', value: s.recv === null ? UI.noData() : UI.num(s.recv) },
        { label: i18n.t('mt_loss') + ' kWh', value: s.loss === null ? UI.noData() : UI.num(s.loss), color: col(s.pct, 2, 3) }, { label: i18n.t('mt_loss') + ' %', value: pctTxt(s.pct), color: col(s.pct, 2, 3) }],
      insight: s.recv === null ? { level: 'warning', text: L('អំណានGS ទទួលបាត់ · Loss មិនគណនា ហើយមិនបង្ហាញជា 0', 'Receiving-end reading missing · loss not calculated and not shown as 0') } : null });
  };
  const trn = {
    id: 'trn',
    routes: ['/trn/loss', '/trn/sources', '/trn/cutoff', '/trn/sld'],
    /* the line-loss ranking and loss alerts stay on the Loss page: Sources, cut-off and the one-line diagram are about other things */
    noMain: ['/trn/sources', '/trn/cutoff', '/trn/sld'],
    filters: trnFilters,
    kpis: trnKpis,
    main: m => {
      /* a workbook line with little energy (under 1 GWh sent) is not ranked: its % says little */
      const segs = TrnPeriod.lineLoss(m).filter(s => !s.agg && (!s.doc || s.send >= 1e6) && (f('trn', 'zone') === 'all' || s.zone === f('trn', 'zone')) && (f('trn', 'kv') === 'all' || String(s.kv) === f('trn', 'kv')))
        .sort((a, b) => (b.pct === null ? -1 : b.pct) - (a.pct === null ? -1 : a.pct)).slice(0, 10);
      const rows = segs.map(s => ({ key: s.key || s.id, id: s.doc ? s.name : 'Line ' + s.id, sub: s.doc ? `CB ${[...new Set(String(s.id).split(/[,\s]+/).filter(Boolean))].join(', ')} · ${s.kv} kV` : `${s.from} → ${s.to} · ${s.kv} kV`, val: pctTxt(s.pct), bar: s.pct === null ? 0 : s.pct / 5 * 100, color: col(s.pct, 2, 3), right: s.loss === null ? '' : UI.num(s.loss / 1e3) + ' MWh' }));
      return row(card(`${UI.icon('activity')} ${i18n.t('mt_lines')}`, i18n.t('mt_lines_sub'), UI.rankRows(rows)), trnAttentionCard(m));
    },
    detail: trnDetail,
  };
  const stations = {
    id: 'stations',
    routes: ['/trn/substations'],
    filters: () => [trnFilters()[0]],
    kpis: trnKpis,
    main: m => {
      const gs = TrnPeriod.gsLoss(m).filter(g => !g.agg && (f('stations', 'zone') === 'all' || g.zone === f('stations', 'zone'))).sort((a, b) => b.pct - a.pct);
      const rows = gs.map(g => ({ group: g.zone, key: 'gs:' + g.code, id: g.code, sub: [g.kv, L('Loss ក្នុង GS', 'Loss inside the GS')].filter(Boolean).join(' · '), val: pctTxt(g.pct), bar: g.pct / 1.5 * 100, color: col(g.pct, 0.5, 1), right: UI.mwh(g.eIn, 1) + ' MWh' }));
      const zones = Object.entries(TrnData.ZONES).map(([key, zone]) => [key, { id: UI.esc(L(zone.km, zone.en)) }]);
      const att = trnAtt(m);
      return row(card(`${UI.icon('activity')} ${i18n.t('mt_gs_rank')}`, i18n.t('mt_gs_rank_sub'), groupedRankRows(rows, zones, substationsLabel())), attCard(att, att.length, { sub: L('Line Loss ខ្សែបញ្ជូន និង Loss ត្រង់ស្វូក្នុង GS ដែលលើសកម្រិត', 'Line loss and transformer loss over the limit') }));
    },
    detail: trnDetail,
  };

  /* ═══ Feeder Loss (pilot pairs) ══════════════════════ */
  const feeder = {
    id: 'feeder',
    routes: ['/dst/feeders', '/dst/pairs', '/dst/check', '/dst/period'],
    filters: () => [
      { id: 'gs', options: opts('mt_all_gs', ['GS01', 'GS02', 'GS09', 'GS11'].map(g => [g, g])) },
      { id: 'set', options: opts('mt_all_sets', DstData.SETS.map(s => [String(s.id), i18n.t('set') + ' ' + s.id])) },
    ],
    kpis: m => {
      const d = DstData.month(m), T = DstData.PILOT_TOTAL, p1 = d.pairs[0];
      const ok = d.pairs.filter(p => p.pct !== null).length;
      const same = d.cabins.filter(c => c.type === 'check' && c.lossPct !== null).length;
      return kpiGrid([
        UI.kpi({ icon: 'activity', label: i18n.t('nm_l3') + ' · P1', value: pctTxt(p1.pct), sub: p1.a + ' / ' + p1.b, badge: UI.status(p1.status) }),
        UI.kpi({ icon: 'gauge', label: 'EDC CHECK · HES', value: `${T.connected}/${T.meters}`, sub: T.pct + '%', ring: T.pct, tone: 'warn' }),
        UI.kpi({ icon: 'layers', label: L('គូទ្វារចរន្ត មាន Loss', 'Pairs with loss'), value: `${ok}/${d.pairs.length}`, sub: L('៨ ទ្វារចរន្ត · ៣ សំណុំ', '8 feeders · 3 sets'), ring: ok / d.pairs.length * 100 }),
        UI.kpi({ icon: 'check-circle', label: L('កាប៊ីនរយៈពេលដូចគ្នា', 'Cabins, same period'), value: same, sub: L(`ក្នុង ${T.check} EDC CHECK`, `of ${T.check} EDC CHECK`), ring: same / T.check * 100 }),
      ]);
    },
    main: m => {
      const d = DstData.month(m);
      const pairs = d.pairs.filter(p => (f('feeder', 'set') === 'all' || String(p.set) === f('feeder', 'set')) && (f('feeder', 'gs') === 'all' || p.a.indexOf(f('feeder', 'gs')) === 0 || p.b.indexOf(f('feeder', 'gs')) === 0))
        .sort((a, b) => (b.pct === null ? -1 : b.pct) - (a.pct === null ? -1 : a.pct));
      const rows = pairs.map(p => ({ group: String(p.set), key: p.id, id: p.id, sub: `${p.a} ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} ${p.b}`, val: pctTxt(p.pct), bar: p.pct === null ? 0 : p.pct / 5 * 100, color: col(p.pct, 3, 5), right: UI.mwh(p.e, 2) + ' MWh' }));
      const sets = DstData.SETS.map(s => [String(s.id), { id: `${i18n.t('set')} ${s.id}` }]);
      const att = d.pairs.filter(p => p.status !== 'measured').map(p => ({ key: p.id, id: `${p.id} · ${i18n.t('set')} ${p.set}`, val: i18n.t('st_' + p.status), sub: `${p.a} / ${p.b}`, sev: p.status === 'missing' ? 'error' : 'warning' }));
      DstData.SETS.filter(s => s.connected < s.meters).forEach(s => att.push({ id: i18n.t('set') + ' ' + s.id, val: `${s.connected}/${s.meters}`, sub: L('EDC CHECK មិនទាន់ភ្ជាប់ HES ទាំងអស់', 'EDC CHECK not all on HES'), sev: s.connected ? 'warning' : 'error' }));
      return row(card(`${UI.icon('activity')} ${i18n.t('mt_pairs')}`, i18n.t('mt_pairs_sub'), groupedRankRows(rows, sets, L('គូទ្វារចរន្ត', 'Feeder pairs'))), attCard(att, att.length));
    },
    detail: (id, m, trigger) => {
      const p = DstData.month(m).pairs.find(x => x.id === id);
      if (!p) return;
      const cs = DstData.month(m).cabins.filter(c => c.pair === id);
      const cnt = t => cs.filter(c => c.type === t).length;
      return UI.detailModal({ id: p.id, badge: UI.status(p.status), sub: `${p.a} / ${p.b} · ${i18n.t('set')} ${p.set}`, trigger,
        kpis: [{ label: p.a + ' (MWh)', value: UI.mwh(p.ea, 2) }, { label: p.b + ' (MWh)', value: UI.mwh(p.eb, 2) }, { label: L('ថាមពលគូ (MWh)', 'Pair energy (MWh)'), value: UI.mwh(p.e, 2) },
          { label: 'Loss %', value: pctTxt(p.pct), color: col(p.pct, 3, 5) }, { label: i18n.t('mt_loss') + ' kWh', value: p.loss === null ? UI.noData() : UI.num(p.loss), color: col(p.pct) }],
        sections: [{ title: L('កាប៊ីនលើគូនេះ', 'Cabins on this pair'), html: UI.table([{ label: 'MV' }, { label: 'LV' }, { label: 'EDC CHECK' }, { label: L('គ្មាននាឡិកាស្ទង់', 'No meter') }], [[cnt('mv'), cnt('lv'), cnt('check'), cnt('none')]]) }] });
    },
  };

  /* Cabin ranking and details share the table's filtered Billing snapshot. */
  const cabinStatus = r => r.check === 0 ? L('មិនពេញលេញ', 'Incomplete') + ' · EDC CHECK = 0'
    : r.comparable ? L('Loss បានផ្ទៀងផ្ទាត់', 'Verified loss') : L('គម្លាតបឋម', 'Provisional variance');
  const cabinIssues = r => r.flags.filter(k => !(r.check === 0 && k === 'no_edc_check'))
    .map(k => DstBilling.ISSUE?.[k] ? L(...DstBilling.ISSUE[k]) : k).join(' · ');
  const cabin = {
    id: 'cabin',
    routes: ['/dst/cabin'],
    filters: () => [{
      id: 'branch', options: [['all', L('សាខាទាំងអស់', 'All branches')], ...(DstBilling.getSnapshot()?.data?.branches || [])
        .map(b => [b.id, UI.esc(L(b.nameKm || b.code, b.nameEn || b.code))])]
    }],
    main: () => {
      const pv = DistributionScreen.cabinPreview();
      if (!pv?.hasData) return '';
      const measured = pv.rows.filter(r => Number.isFinite(r.difference) || r.check === 0)
        .sort((a, b) => (Math.abs(b.difference ?? 0) - Math.abs(a.difference ?? 0)));
      const att = [];
      const rows = measured.map(r => {
        const pct = r.check > 0 && Number.isFinite(r.differencePct) ? r.differencePct : null;
        const item = { key: r.cabin.id, id: UI.esc(r.demoCode), val: pct === null ? "—" : pctTxt(pct), sub: cabinStatus(r) };
        if (r.check === 0 || pct >= 5 || pct < 0 || r.flags.length) {
          att.push({ ...item, sub: UI.esc([item.sub, cabinIssues(r)].filter(Boolean).join(' · ')),
            sev: pct < 0 ? 'info' : pct >= 5 ? 'error' : 'warning' });
        }
        return { ...item, bar: pct === null ? undefined : Math.abs(pct) * 10, color: col(pct, 3, 5),
          right: Number.isFinite(r.difference) ? UI.num(r.difference) + ' kWh' : '—' };
      });
      const sub = 'Oone Billing · ' + UI.monthLabel(pv.month) + ' · EDC CHECK − Billing';
      const totalPct = pv.totals?.differencePct;
      const parent = {
        id: UI.esc(L('EDC អគ្គិសនីកម្ពុជា', 'EDC Électricité du Cambodge')),
        sub: 'EDC CHECK − Billing',
        val: pctTxt(totalPct),
        bar: Number.isFinite(totalPct) ? Math.min(100, Math.abs(totalPct) * 10) : 0,
        color: col(totalPct, 3, 5),
        right: Number.isFinite(pv.totals?.difference) ? UI.num(pv.totals.difference) + ' kWh' : '—',
      };
      return row(card(UI.icon('activity') + ' ' + L('គម្លាតតាមកាប៊ីន', 'Variance by cabin'), sub,
        rankGroup(parent, rows, L('សាខា និងកាប៊ីន', 'Branches and cabins'))), attCard(att, att.length, { scroll: true }));
    },
    detail: id => {
      const pv = DistributionScreen.cabinPreview();
      const r = pv.rows.find(x => String(x.cabin.id) === String(id));
      if (!r) return;
      const energy = value => Number.isFinite(value) ? UI.num(value) + ' kWh' : '—';
      UI.detailModal({ id: UI.esc(r.demoCode), sub: UI.monthLabel(pv.month) + ' · ' + cabinStatus(r),
        fields: [
          [L('សាខា', 'Branch'), r.branchName],
          ['EDC CHECK', energy(r.check)], ['Billing', energy(r.billed)],
          [L('គម្លាត', 'Variance'), energy(r.difference), col(r.differencePct)],
          [L('គម្លាត %', 'Variance %'), r.check > 0 && Number.isFinite(r.differencePct) ? UI.num(r.differencePct, 2) + '%' : '—', col(r.differencePct)],
          [L('វគ្គស្រង់ EDC CHECK', 'EDC CHECK period'), [r.checkFrom, r.checkTo].filter(Boolean).join(' → ') || '—'],
          [L('វគ្គស្រង់ Billing', 'Billing periods'), r.cycles.map(c => c.replace('|', ' → ')).join(', ') || '—'],
          [L('ស្ថានភាព', 'Status'), cabinIssues(r) || cabinStatus(r)]
        ] });
    },
  };

  /* ═══ Energy balance ═════════════════════════════════ */
  const balM = m => (typeof DstLbp !== 'undefined' ? DstLbp.clamp(m) : m);
  const levelsOf = m0 => {
    const m = balM(m0), b = DataService.balance(m);
    return [
      { k: 'L1', n: i18n.t('nm_l1'), dept: 'trn', pct: b.l1.pct, kwh: b.l1.kwh, st: b.l1.status, f: i18n.t('lv_l1') },
      { k: 'L2', n: i18n.t('nm_l2'), dept: 'trn', pct: b.l2.pct, kwh: b.l2.kwh, st: b.l2.status, f: i18n.t('lv_l2') },
      { k: 'L3–L5', n: i18n.t('nm_dst_tot'), dept: 'dst', pct: b.dst.pct, kwh: b.dst.kwh, st: b.dst.status, f: L('ថាមពលចែកចាយ − ថាមពលប្រើប្រាស់', 'dispatched − sold') },
    ];
  };
  const balAtt = m => {
    const out = [];
    levelsOf(m).filter(l => l.pct === null).forEach(l => out.push({ key: l.k, id: l.n, val: i18n.t('st_missing'), sub: l.f, sev: 'warning' }));
    return out;
  };
  function transmissionTotal(m) {
    const total = DataService.balance(balM(m)).trn;
    return { k: 'trn-total', n: UI.deptLabel('trn'), dept: 'trn', pct: total.pct, kwh: total.kwh, st: total.status, f: 'L1 + L2' };
  }
  function levelRanking(l) {
    return { key: l.k, id: l.n, sub: l.f, val: pctTxt(l.pct), bar: l.pct === null ? 0 : Math.abs(l.pct) / 6 * 100, color: col(l.pct, 3, 5),
      right: l.kwh === null || l.kwh === undefined ? '' : (Math.abs(l.kwh) >= 1e6 ? UI.mwh(l.kwh, 2) + ' MWh' : UI.num(l.kwh) + ' kWh') };
  }
  const bal = {
    id: 'bal',
    routes: ['/bal/levels', '/bal/tl-ntl'],
    filters: () => [{ id: 'dept', options: opts('mt_all_depts', [['trn', UI.deptLabel('trn')], ['dst', UI.deptLabel('dst')]]) }],
    kpis: m0 => {
      const m = balM(m0), b = DataService.balance(m), per = UI.monthLabel(m);
      return kpiGrid([
        UI.kpi({ icon: 'zap', status: per, label: L('ថាមពលចូលបញ្ជូន', 'Into transmission'), value: UI.mwh(b.aTrn) + ' <small>MWh</small>', sub: L('Monthly Loss · បញ្ជូន', 'Monthly Loss · Transmission'), badge: UI.status(b.trn.status) }),
        UI.kpi({ icon: 'layers', status: per, label: L('ថាមពលចែកចាយ', 'Distribution dispatch'), value: b.dst.inKwh === null ? UI.noData() : UI.mwh(b.dst.inKwh) + ' <small>MWh</small>', sub: 'LBP 09-2026 · EDC', badge: UI.status(b.dst.status) }),
        UI.kpi({ icon: 'activity', status: per, label: i18n.t('dash_kpi_trn'), value: pctTxt(b.trn.pct), sub: UI.mwh(b.trn.kwh, 2) + ' MWh', badge: UI.status(b.trn.status) }),
        UI.kpi({ icon: 'activity', status: per, label: i18n.t('dash_kpi_dst'), value: pctTxt(b.dst.pct), sub: b.dst.kwh === null ? i18n.t('dash_dst_missing') : UI.mwh(b.dst.kwh, 2) + ' MWh', badge: UI.status(b.dst.status), tone: b.dst.negative ? 'neg' : '' }),
      ]);
    },
    main: m => {
      const levels = levelsOf(m);
      const distribution = levels.find(l => l.k === 'L3–L5');
      const dept = f('bal', 'dept');
      const rows = levels.filter(l => l !== distribution && (dept === 'all' || dept === l.dept))
        .map(l => ({ ...levelRanking(l), group: l.dept }));
      const departments = [
        ['trn', levelRanking(transmissionTotal(m))],
        ['dst', { ...levelRanking(distribution), id: UI.deptLabel('dst'), childLabel: 'LBP 09-2026' }],
      ];
      const att = balAtt(m);
      return row(card(`${UI.icon('layers')} ${i18n.t('mt_levels')}`, i18n.t('mt_levels_sub'), groupedRankRows(rows, departments, L('កម្រិត Loss', 'Loss levels'))), attCard(att, att.length));
    },
    detail: (k, m, trigger) => {
      const l = k === 'trn-total' ? transmissionTotal(m) : levelsOf(m).find(x => x.k === k);
      if (!l) return;
      UI.detailModal({ id: l.n, badge: UI.status(l.st), sub: `${l.f} · ${UI.deptLabel(l.dept)} · ${UI.monthLabel(balM(m))}`, trigger,
        kpis: [{ label: 'Loss %', value: pctTxt(l.pct), color: col(l.pct, 3, 5) }, { label: 'Loss', value: l.kwh === null || l.kwh === undefined ? UI.noData() : (Math.abs(l.kwh) >= 1e6 ? UI.mwh(l.kwh, 2) + ' MWh' : UI.num(l.kwh) + ' kWh'), color: col(l.pct) }],
        insight: l.pct === null ? { level: 'warning', text: L('គ្មានទិន្នន័យសម្រាប់ខែនេះ · មិនបង្ហាញជា 0', 'No data for this month · not shown as 0') } : null });
    },
  };

  /* ═══ Trend Analysis (province vs plan) ══════════════ */
  const trend = {
    id: 'trend',
    routes: ['/dst/province'],
    filters: () => Access.province() ? [] : [{ id: 'prov', options: opts('mt_all_prov', DstData.PROVINCES.map(p => [p.ab, i18n.L(p.km, p.en)])) }],
    main: () => {
      const own = Access.provinceInfo();
      const P = DstData.PROVINCES.filter(p => (own ? p.ab === own.ab : (f('trend', 'prov') === 'all' || p.ab === f('trend', 'prov')))).slice().sort((a, b) => b.y26 - a.y26);
      const rows = P.map(p => ({ key: p.ab, id: i18n.L(p.km, p.en), sub: i18n.t('plan_2026') + ' ' + p.plan.toFixed(2) + '%', val: (p.y26 < 0 ? '' : '') + p.y26.toFixed(2) + '%', bar: Math.abs(p.y26) / p.plan * 100, color: provCol(p), right: i18n.t('mt_neg_months', { n: p.neg }) }));
      const att = P.filter(p => p.neg >= 2 || p.y26 < 0).sort((a, b) => b.neg - a.neg).map(p => ({ key: p.ab, id: i18n.L(p.km, p.en), val: i18n.t('mt_neg_months', { n: p.neg }), sub: L('ខែអវិជ្ជមាន មិនចូលនិន្នាការ និងចំណាត់ថ្នាក់', 'Negative months are held out of trend and ranking') + ' · ' + p.y26.toFixed(2) + '%', sev: p.y26 < 0 || p.neg >= 4 ? 'error' : 'warning' }));
      return row(card(`${UI.icon('trend-down')} ${i18n.t('mt_prov')}`, i18n.t('mt_prov_sub'), `<div class="mt-rank-names">${UI.rankRows(rows)}</div>`), attCard(att, att.length));
    },
    detail: ab => {
      const p = DstData.PROVINCES.find(x => x.ab === ab);
      if (!p) return;
      UI.detailModal({ id: i18n.L(p.km, p.en), sub: i18n.t('ytd_2026'),
        kpis: [{ label: i18n.t('plan_2026'), value: p.plan.toFixed(2) + '%' }, { label: '2024', value: p.y24.toFixed(2) + '%' }, { label: '2025', value: p.y25.toFixed(2) + '%' },
          { label: i18n.t('ytd_2026'), value: p.y26.toFixed(2) + '%', color: provCol(p) }, { label: i18n.t('vs_plan'), value: (p.y26 - p.plan).toFixed(2) }, { label: i18n.t('neg_months'), value: p.neg, color: p.neg ? '#F59E0B' : '' }],
        insight: p.y26 < 0 ? { level: 'warning', text: L('Loss អវិជ្ជមាន មិនមែនជាលទ្ធផលល្អទេ · ពិនិត្យការវាស់ ឬថ្ងៃស្រង់ទិន្នន័យ', 'A negative loss is not a gain · check metering or the cut-off') } : null });
    },
  };

  /* ═══ Meter Data ═════════════════════════════════════ */
  const meter = {
    id: 'meter',
    routes: ['/meter/hes', '/meter/manual', '/meter/upload', '/meter/status'],
    /* the HES card shows on HES and Status only */
    noMain: ['/meter/manual', '/meter/upload'],
    /* the Transmission Dept: the reading list is filtered by GS, Main / Backup and brand (same bar as Transmission › Meters) */
    filters: m => {
      if (!ownTrn()) return [{ id: 'dept', options: opts('mt_all_depts', ['gen', 'trn', 'dst'].map(d => [d, UI.deptLabel(d)])) }];
      if (Router.current() !== '/meter/manual') return [];
      const rows = SetupData.manualRows(m).filter(r => r.dept === 'trn'), uniq = a => [...new Set(a.filter(Boolean))].sort();
      return [
        { id: 'gs', options: [['all', L('ទីតាំងទាំងអស់', 'All sites')]].concat(uniq(rows.map(r => r.node)).map(v => [v, v])) },
        { id: 'role', options: [['all', L('Main / Backup ទាំងអស់', 'All Main / Backup')], ['Main', 'Main'], ['Backup', 'Backup']] },
        { id: 'brand', options: [['all', L('ម៉ាកទាំងអស់', 'All brands')]].concat(uniq(rows.map(r => r.tm && r.tm.brand)).map(v => [v, v])) },
      ].filter(f => f.options.length > 1);
    },
    kpis: m => {
      const H0 = SetupData.hesStatus(m), H = ownTrn() ? Object.assign({}, H0, { groups: H0.groups.filter(g => g.dept === 'trn') }) : H0, tot = H.groups.reduce((s, g) => s + g.total, 0), hes = H.groups.reduce((s, g) => s + g.hes, 0);
      const wait = SetupData.manualRows(m).filter(r => r.waiting && (!ownTrn() || r.dept === 'trn')).length;
      return kpiGrid([
        UI.kpi({ icon: 'gauge', label: i18n.t('mt_meters'), value: UI.num(tot), sub: ownTrn() ? L('នាឡិកាស្ទង់នៅ GS', 'meters at the GS') : L('រោងចក្រ GS និង EDC CHECK', 'plants, GS and EDC CHECK') }),
        /* the Transmission Dept reads by hand: no HES or Offline split on its own view */
        ...(ownTrn() ? [] : [UI.kpi({ icon: 'activity', label: 'HES', value: UI.num(hes), sub: UI.num(hes / tot * 100, 0) + '%', ring: hes / tot * 100, tone: 'ok' })]),
        ...(ownTrn() ? [] : [UI.kpi({ icon: 'alert-triangle', label: 'Offline', value: UI.num(tot - hes), sub: L('បញ្ចូលដោយដៃ', 'manual entry'), ring: (tot - hes) / tot * 100, tone: 'warn' })]),
        UI.kpi({ icon: 'clock', label: L('អំណានរង់ចាំ', 'Readings waiting'), value: wait, sub: UI.monthLabel(m), tone: wait ? 'warn' : 'ok', ring: wait ? 30 : 100 }),
      ]);
    },
    main: m => {
      const dept = f('meter', 'dept');
      const H = SetupData.hesStatus(m);
      const childLabels = { gen: L('រោងចក្រដែលមាននាឡិកាស្ទង់ភ្ជាប់', 'Plants with mapped meters'), trn: substationsLabel(), dst: L('ក្រុមសាកល្បង EDC CHECK', 'EDC CHECK pilot sets') };
      const ranking = H.groups.filter(g => dept === 'all' || g.dept === dept).map(g => {
        const coverage = g.total ? g.hes / g.total * 100 : null;
        const group = { key: 'dept:' + g.dept, id: UI.deptLabel(g.dept), sub: L(...g.label), val: UI.pct(coverage, 0), bar: coverage,
          color: 'var(--c-primary)', right: `${UI.num(g.hes)}/${UI.num(g.total)}` };
        const rows = g.locations.map(r => {
          const offline = r.total - r.hes;
          const pct = r.hes / r.total * 100;
          return { key: `hes:${g.dept}:${r.id}`, id: UI.esc(r.name), sub: `${r.hes}/${r.total} HES · ${offline} Offline`,
            val: UI.num(pct, 0) + '%', bar: pct, color: pct === 100 ? '#10B981' : pct >= 75 ? '#F59E0B' : '#EF4444',
            right: r.feeders ? r.feeders.length + L(' ទ្វារចរន្ត', ' Feeder') : r.manualIn === undefined ? ''
              : r.manualIn === offline ? i18n.t('st_manual') : i18n.t('mt_waiting', { n: offline - r.manualIn }) };
        }).sort((a, b) => a.bar - b.bar);
        return rankGroup(group, rows, childLabels[g.dept], g.locations.filter(r => !r.unmapped).length);
      }).join('');
      const att = SetupData.manualRows(m).filter(r => r.waiting && (dept === 'all' || r.dept === dept)).map(r => ({ key: 'reading:' + r.key, id: UI.esc(`${r.node} · ${r.point}`), val: i18n.t('st_missing'), sub: L('អំណានចុងខែរង់ចាំ', 'Month-end reading waiting'), sev: 'error' }))
        .concat(H.silent.filter(p => !ownTrn() && (dept === 'all' || p.dept === dept)).map(p => ({ key: 'silent:' + p.id, id: UI.esc(`${p.node} · ${p.point}`), val: p.days + ' ' + L('ថ្ងៃ', 'days'), sub: L('ភ្ជាប់ HES តែមិនផ្ញើទិន្នន័យ', 'On HES, no data sent'), sev: p.days > 3 ? 'error' : 'warning' })));
      if (ownTrn()) return `<div class="elms-main-row" style="margin-bottom:var(--space-md)">${attCard(att, att.length, { scroll: true })}</div>`;
      return row(card(`${UI.icon('gauge')} ${i18n.t('mt_hes_rank')}`, i18n.t('mt_hes_rank_sub'), `<div class="grouped-ranking">${ranking}</div>`), attCard(att, att.length, { scroll: true }));
    },
    detail: (key, m, trigger) => MeterScreen.summaryDetail(key, m, trigger),
  };

  /* ═══ Billing Data ═══════════════════════════════════ */
  const bill = {
    id: 'bill',
    routes: ['/bill/upload', '/bill/links'],
    filters: () => [{ id: 'cyc', options: opts('mt_all_cycles', [['R1', i18n.t('up_r1')], ['R2', i18n.t('up_r2')]]) }],
    main: m => {
      const U = SetupData.uploads(m).filter(u => f('bill', 'cyc') === 'all' || u.cycle === f('bill', 'cyc'));
      const mx = Math.max(1, ...U.filter(u => u.done).map(u => u.unmatched));
      const rows = U.slice().sort((a, b) => (b.unmatched || -1) - (a.unmatched || -1)).map(u => ({ group: u.cycle, key: u.ab, id: i18n.L(u.unit.km, u.unit.en), sub: `${u.start} → ${u.end}`, val: u.done ? UI.num(u.unmatched) : UI.noData(), bar: u.done ? u.unmatched / mx * 100 : 0, color: u.done ? '#F59E0B' : 'var(--c-muted)', right: u.done ? UI.num(u.rows) + ' ' + i18n.t('mt_rows') : i18n.t('up_waiting') }));
      const cycles = ['R1', 'R2'].map(cycle => [cycle, { id: cycle, sub: i18n.t('up_' + cycle.toLowerCase()) }]);
      const att = U.filter(u => !u.done).map(u => ({ key: u.ab, id: i18n.L(u.unit.km, u.unit.en), val: i18n.t('up_waiting'), sub: `${u.start} → ${u.end}`, sev: 'warning' }));
      return row(card(`${UI.icon('database')} ${i18n.t('mt_units')}`, i18n.t('mt_units_sub') + ' · ' + UI.monthLabel(m), groupedRankRows(rows, cycles, L('អង្គភាព', 'Units'))), attCard(att, att.length));
    },
    detail: (ab, m) => {
      const u = SetupData.uploads(m).find(x => x.ab === ab);
      if (!u) return;
      UI.detailModal({ id: i18n.L(u.unit.km, u.unit.en), badge: u.done ? `<span class="badge badge-success">${i18n.t('up_done')}</span>` : `<span class="badge badge-warning">${i18n.t('up_waiting')}</span>`, sub: `${u.start} → ${u.end}`,
        kpis: [{ label: i18n.t('mt_rows'), value: u.done ? UI.num(u.rows) : UI.noData() }, { label: i18n.t('up_unmatched'), value: u.done ? UI.num(u.unmatched) : UI.noData(), color: '#F59E0B' },
          { label: i18n.t('mt_route'), value: u.cycle === 'R1' ? '24:00' : '20 → 19' }, { label: i18n.t('up_at'), value: u.at || '—' }],
        sections: u.file ? [{ title: L('ឯកសារ', 'File'), html: `<code>${UI.esc(u.file)}</code>` }] : [] });
    },
  };

  const MODS = [gen, trn, stations, feeder, cabin, bal, trend, meter, bill];
  function forRoute(path) { return MODS.find(x => x.routes.includes(path)) || null; }

  /* After a page is drawn: KPIs when the page has none, then the main row. */
  function inject(root, path) {
    const mod = forRoute(path);
    if (!mod) return;
    const m = DataService.getMonth();
    const fb = root.querySelector('.filter-bar');
    if (!root.querySelector('.kpi-grid') && mod.kpis && fb) fb.insertAdjacentHTML('afterend', mod.kpis(m));
    const kg = root.querySelector('.kpi-grid');
    if (mod.main && (kg || fb) && !(mod.noMain || []).includes(path)) {
      const html = mod.main(m);
      if (!html) return;
      (kg || fb).insertAdjacentHTML('afterend', html);
      const mr = root.querySelector('.elms-main-row');
      if (mod.after) mod.after(mr);
      mr.querySelectorAll('[data-detail]').forEach(el => {
        if (mod.detail) RecordDetails.bind(el, () => mod.detail(el.dataset.detail, m, el));
      });
    }
  }

  return { forRoute, inject, getFilter, setFilter, MODS, trnAttentionCard, trnDetail };
})();
