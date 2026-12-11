'use strict';
/* ═══════════════════════════════════════════════════════════
   Loss Reports — one page for the three departments.
   Segmented control: Generation | Transmission | Distribution | All levels.
   A department sees its own view plus All levels; management, the loss
   office and administrators see every view (Access.reportViews).
   Every figure comes from the same services as the other pages.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  rv_gen:        { en: 'Generation',                     km: 'ផលិតកម្ម' },
  rv_trn:        { en: 'Transmission',                   km: 'បញ្ជូន' },
  rv_dst:        { en: 'Distribution',                   km: 'ចែកចាយ' },
  rv_all:        { en: 'All levels',                     km: 'គ្រប់កម្រិត' },
  rp_sub:        { en: 'Monthly loss reports by department, with the five-level summary', km: 'របាយការណ៍ Loss ប្រចាំខែ តាមនាយកដ្ឋាន និងសង្ខេប ៥ កម្រិត' },
  rp_gen_title:  { en: 'Energy out by plant',            km: 'ថាមពលចេញតាមរោងចក្រ' },
  rp_gen_rank:   { en: 'Plants by energy out',       km: 'រោងចក្រតាមថាមពលចេញ' },
  rp_dst_prov:   { en: 'Loss by province against the 2026 plan', km: 'Loss តាមខេត្ត ធៀបផែនការ ២០២៦' },
  rp_dst_cab:    { en: 'Top cabins by loss kWh',         km: 'កាប៊ីន Loss kWh ខ្ពស់បំផុត' },
  rp_all_title:  { en: 'Five-level summary · plant to customer', km: 'សង្ខេប ៥ កម្រិត · ពីរោងចក្រដល់អតិថិជន' },
  rp_all_sub:    { en: 'Same figures as the Dashboard',  km: 'តួលេខដូច Dashboard' },
  rp_phys_inj:   { en: 'Physical injection',             km: 'ថាមពលចាក់ចូលបណ្តាញ' },
  rp_sold:       { en: 'Sold to customers',              km: 'លក់ឱ្យអតិថិជន' },
});

const ReportsScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _view = null, _for = null;
  const ORDER = ['gen', 'trn', 'dst', 'all'];

  function mount() {
    const views = Access.reportViews();
    const me = Access.me();
    /* a department opens on its own view */
    if (_for !== (me && me.login) || !views.includes(_view)) { _for = me && me.login; _view = views[0]; }
    const body = { gen: _gen, trn: _trn, dst: _dst, all: _all }[_view]();
    const $c = document.getElementById('content');
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor('/trn/report'), sub: i18n.t('rp_sub'), actions: body.actions || '' }) + body.html;
    $c.querySelector('.filter-controls').insertAdjacentHTML('afterbegin',
      `<div class="view-switcher">${ORDER.filter(v => views.includes(v)).map(v => `<button class="view-btn${v === _view ? ' active' : ''}" data-rv="${v}">${i18n.t('rv_' + v)}</button>`).join('')}</div>`);
    $c.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { _view = b.dataset.rv; Router.reload(); });
    UI.bindPage($c);
    if (body.bind) body.bind($c);
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  const att = (items) => `<div class="card" style="flex:1;"><div class="card-header"><div class="card-title">${UI.icon('alert-triangle')} ${i18n.t('att_title')}</div><span class="badge ${items.length ? 'badge-error' : 'badge-success'}">${items.length}</span></div><div>${UI.attention(items)}</div></div>`;
  const row = (left, right) => `<div class="fl-main-grid elms-main-row" style="margin-bottom:var(--space-md);">${left}<div style="display:flex;flex-direction:column;gap:var(--space-md);min-width:0;">${right}</div></div>`;
  const rankCard = (title, sub, rows) => `<div class="card"><div class="card-header"><div><div class="card-title">${title}</div><div class="card-subtitle">${sub}</div></div></div><div style="padding:4px 0;">${UI.rankRows(rows)}</div></div>`;

  /* ═══ Generation ═════════════════════════════════════ */
  function _gen() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const rows = DataService.genEnergy(m);
    const plants = rows.filter(r => !r.agg);
    const mb = DataService.mainBackup(m);
    const ho = GenerationScreen.handover(m);
    const max = Math.max(...plants.map(r => r.billable || 0));
    const rank = plants.filter(r => r.billable !== null).sort((a, c) => c.billable - a.billable).slice(0, 10)
      .map(r => ({ id: r.code, sub: `${i18n.t(r.type)} · ${r.direct ? '22 kV' : r.kv}`, val: UI.mwh(r.billable, 1), bar: Math.max(0, r.billable) / max * 100, color: 'var(--c-primary)', right: i18n.t('st_' + r.status) }));
    const items = mb.filter(r => r.state === 'mb_state_open').map(r => ({ id: `${r.plant} · ${r.pair}`, val: UI.num(r.diff, 2) + '%', sub: L('Main ធៀប Backup លើស 0.4%', 'Main vs Backup above 0.4%'), sev: 'error' }))
      .concat(plants.filter(r => r.status === 'estimated' || r.status === 'missing').map(r => ({ id: r.code, val: i18n.t('st_' + r.status), sub: i18n.t('pg_gen_out'), sev: 'warning' })));
    const gs = r => { const g = GenerationScreen.gsCheck(r, m); return r.direct ? i18n.t('direct_supply') : g ? `${UI.num(-g.pct, 2)}% <span class="badge ${g.over ? 'badge-warning' : 'badge-success'}" style="font-size:0.625rem;padding:1px 6px;">${i18n.t(g.over ? 'gs_over' : 'gs_ok')}</span>` : '—'; };
    const name = r => r.agg === 'imports' ? L('នាំចូល (វៀតណាម EVN, ឡាវ EDL)', 'Imports (Vietnam EVN, Laos EDL)') : r.agg === 'other_trn' ? L('រោងចក្រផ្សេងទៀត (230/115 kV)', 'Other plants (230/115 kV)') : r.agg === 'other_direct' ? L('រោងចក្រផ្សេងទៀត (ផ្គត់ផ្គង់ផ្ទាល់)', 'Other plants (direct supply)') : `<strong>${r.code}</strong>`;
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="rg-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: i18n.t('rp_phys_inj'), value: UI.mwh(b.A) + ' <small>MWh</small>', sub: UI.monthLabel(m) })}
          ${UI.kpi({ icon: 'activity', label: i18n.t('out_a') + ' (230/115 kV)', value: UI.mwh(b.aTrn) + ' <small>MWh</small>', sub: L('ទៅបណ្តាញបញ្ជូន', 'into transmission') })}
          ${UI.kpi({ icon: 'split', label: i18n.t('direct_supply'), value: UI.mwh(b.direct) + ' <small>MWh</small>', sub: L('ជួរដាច់ដោយឡែក', 'separate line') })}
          ${UI.kpi({ icon: ho.ready ? 'check-circle' : 'clock', label: L('ប្រគល់ A ទៅកម្រិត L1', 'A handed to level L1'), value: ho.ready ? L('រួចរាល់', 'Done') : L('រង់ចាំទិន្នន័យ', 'Waiting for data'), sub: L('ស្វ័យប្រវត្តិ ពេលទិន្នន័យគ្រប់', 'automatic, once the data is in'), tone: ho.ready ? 'ok' : 'warn' })}
        </div>` +
        row(rankCard(UI.icon('zap') + ' ' + i18n.t('rp_gen_rank'), 'MWh · ' + UI.monthLabel(m) + ' · ' + L('១០ ខ្ពស់បំផុត', 'top 10'), rank), att(items)) +
        UI.card({ title: i18n.t('rp_gen_title') + ' · ' + UI.monthLabel(m), sub: L('ថាមពលចេញ = Export − Import − Auxiliary − Wheeling តាមរូបមន្តរោងចក្រ', 'Energy out = Export − Import − Auxiliary − Wheeling by plant formula'),
          body: UI.table([{ label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') }, { label: i18n.t('out_physical') + ' (kWh)', align: 'r' }, { label: i18n.t('out_billable') + ' (kWh)', align: 'r' }, { label: i18n.t('gs_check'), align: 'r' }, { label: i18n.t('status') }],
            rows.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [name(r), r.type ? i18n.t(r.type) : '—', r.kv, r.phys === null ? UI.noData() : UI.kwh(r.phys), r.billable === null ? '—' : UI.kwh(r.billable), r.agg ? '' : gs(r), UI.status(r.status)] })),
            { foot: [i18n.t('total'), '', '', UI.kwh(rows.reduce((t, r) => t + (r.phys || 0), 0)), UI.kwh(rows.reduce((t, r) => t + (r.billable || 0), 0)), '', ''] }), cls: 'mb-md' }) +
        GenerationScreen.planActualCard('rg-plan'),
      bind($c) {
        GenerationScreen.drawPlanActual($c.querySelector('#rg-plan'));
        $c.querySelector('#rg-csv').onclick = () => ExportService.csv('ELMS_generation_report_' + m, ['Plant', 'Type', 'Voltage', 'Physical kWh', 'Energy out A kWh', 'Data status'],
          rows.map(r => [r.agg || r.code, r.type ? i18n.t(r.type) : '', r.kv, r.phys === null ? '' : Math.round(r.phys), r.billable === null ? '' : Math.round(r.billable), r.status]));
      },
    };
  }

  /* ═══ Transmission: the current report (consolidated and per substation) ═══ */
  function _trn() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const body = TransmissionScreen.report();
    const segs = TrnData.lineLoss(m).filter(s => !s.agg && s.pct !== null).sort((a, c) => c.pct - a.pct).slice(0, 8);
    const items = TrnData.alerts(m).map(a => ({ id: UI.esc(a.where), val: a.pct === null ? UI.noData() : UI.num(a.pct, 2) + '%', sub: i18n.L(a.type_km, a.type_en), sev: a.type_en === 'Negative loss' ? 'error' : 'warning' }));
    const rd = TrnData.readings(m), ok = rd.filter(r => r.complete).length;
    body.html = `<div class="kpi-grid">
        ${UI.kpi({ icon: 'activity', label: i18n.t('nm_l1'), value: UI.num(b.l1.pct, 2) + '%', sub: UI.mwh(b.l1.kwh, 2) + ' MWh', badge: UI.status(b.l1.status) })}
        ${UI.kpi({ icon: 'activity', label: i18n.t('nm_l2'), value: UI.num(b.l2.pct, 2) + '%', sub: UI.mwh(b.l2.kwh, 2) + ' MWh', badge: UI.status(b.l2.status) })}
        ${UI.kpi({ icon: 'layers', label: L('Loss បញ្ជូន', 'Transmission loss'), value: UI.num(b.trn.pct, 2) + '%', sub: UI.mwh(b.trn.kwh, 2) + ' MWh' })}
        ${UI.kpi({ icon: 'check-circle', label: L('GS អំណានគ្រប់', 'GS with all readings'), value: `${ok}/${rd.length}`, sub: L('ថ្ងៃកត់ ២៤:០០', 'cut-off 24:00'), tone: ok === rd.length ? 'ok' : 'warn' })}
      </div>` +
      row(rankCard(UI.icon('activity') + ' ' + i18n.t('mt_lines'), i18n.t('mt_lines_sub'),
        segs.map(s => ({ id: 'Line ' + s.id, sub: `${s.from} → ${s.to} · ${s.kv} kV`, val: UI.num(s.pct, 2) + '%', bar: s.pct / 5 * 100, color: s.pct >= 3 ? '#EF4444' : s.pct >= 2 ? '#F59E0B' : '#10B981', right: UI.num(s.loss / 1e3) + ' MWh' }))), att(items)) +
      body.html;
    return body;
  }

  /* ═══ Distribution ═══════════════════════════════════ */
  function _dst() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const P = DstData.PROVINCES.slice().sort((a, c) => c.y26 - a.y26);
    const T = DstData.THRESHOLD;
    const cabs = DstData.month(m).cabins.filter(c => c.type === 'check' && c.lossKwh).sort((a, c) => c.lossKwh - a.lossKwh).slice(0, 10);
    const over = P.filter(p => p.y26 > p.plan).length;
    const items = P.filter(p => p.neg >= 2 || p.y26 < 0).map(p => ({ id: i18n.L(p.km, p.en), val: i18n.t('mt_neg_months', { n: p.neg }), sub: p.y26.toFixed(2) + '% · ' + i18n.t('plan_2026') + ' ' + p.plan.toFixed(2) + '%', sev: p.y26 < 0 ? 'error' : 'warning' }));
    const col = p => p.y26 < 0 ? '#3B82F6' : p.y26 > p.plan ? '#EF4444' : p.y26 > p.plan * 0.8 ? '#F59E0B' : '#10B981';
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="rd-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'activity', label: i18n.t('dash_kpi_dst') + ' · ' + UI.monthLabel(m), value: b.dst.pct === null ? UI.noData() : UI.num(b.dst.pct, 2) + '%', sub: L('ផែនការ 5.60%', 'plan 5.60%'), badge: UI.status(b.dst.status) })}
          ${UI.kpi({ icon: 'trend-down', label: L('ខេត្តលើសផែនការ', 'Provinces above plan'), value: `${over}/${P.length}`, sub: i18n.t('ytd_2026'), tone: over ? 'warn' : 'ok' })}
          ${UI.kpi({ icon: 'alert-triangle', label: L('ខេត្តមានខែអវិជ្ជមាន', 'Provinces with negative months'), value: P.filter(p => p.neg).length, sub: L('មិនចូលនិន្នាការ', 'held out of the trend') })}
          ${UI.kpi({ icon: 'gauge', label: i18n.t('alert_threshold'), value: `${T.pct}% · ${UI.num(T.kwh)} kWh`, sub: L('% និង kWh រួមគ្នា', '% and kWh together') })}
        </div>` +
        row(rankCard(UI.icon('trend-down') + ' ' + i18n.t('rp_dst_prov'), i18n.t('ytd_2026'),
          P.map(p => ({ id: i18n.L(p.km, p.en), sub: i18n.t('plan_2026') + ' ' + p.plan.toFixed(2) + '%', val: p.y26.toFixed(2) + '%', bar: Math.abs(p.y26) / p.plan * 100, color: col(p), right: i18n.t('mt_neg_months', { n: p.neg }) }))).replace('class="card"', 'class="card mt-rank-names"'), att(items)) +
        UI.card({ title: i18n.t('rp_dst_cab') + ' · ' + UI.monthLabel(m), sub: L('EDC CHECK − លក់ ÷ EDC CHECK តែរយៈពេលដូចគ្នា', 'EDC CHECK − sales ÷ EDC CHECK, same period only'),
          body: UI.table([{ label: L('កាប៊ីន', 'Cabin') }, { label: 'Feeder' }, { label: 'kVA', align: 'r' }, { label: 'Loss kWh', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }],
            cabs.map(c => [`<strong>${c.dp}</strong>`, c.feeder, c.kva, UI.num(c.lossKwh), UI.lossPct(c.lossPct, { warn: 3, crit: T.pct }), UI.status(c.lossStatus || c.status)])), cls: 'mb-md' }),
      bind($c) {
        $c.querySelector('#rd-csv').onclick = () => ExportService.csv('ELMS_distribution_report_' + m, ['Province', 'Plan 2026 %', '2024 %', '2025 %', 'Jan–Sep 2026 %', 'Negative months'],
          P.map(p => [p.en, p.plan, p.y24, p.y25, p.y26, p.neg]));
      },
    };
  }

  /* ═══ All levels: the Dashboard figures ═════════════ */
  function _all() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: i18n.t('nm_a'), value: UI.mwh(b.A) + ' <small>MWh</small>', sub: UI.monthLabel(m) })}
          ${UI.kpi({ icon: 'activity', label: i18n.t('nm_l1'), value: UI.num(b.l1.pct, 2) + '%', sub: UI.mwh(b.l1.kwh, 2) + ' MWh', badge: UI.status(b.l1.status) })}
          ${UI.kpi({ icon: 'activity', label: i18n.t('nm_l2'), value: UI.num(b.l2.pct, 2) + '%', sub: UI.mwh(b.l2.kwh, 2) + ' MWh', badge: UI.status(b.l2.status) })}
          ${UI.kpi({ icon: 'layers', label: i18n.t('dash_kpi_dst'), value: b.dst.pct === null ? UI.noData() : UI.num(b.dst.pct, 2) + '%', sub: b.dst.sold === null ? i18n.t('dash_dst_missing') : i18n.t('rp_sold') + ' ' + UI.mwh(b.dst.sold, 1) + ' MWh', badge: UI.status(b.dst.status) })}
        </div>` +
        UI.card({ title: UI.icon('layers') + ' ' + i18n.t('rp_all_title'), sub: i18n.t('rp_all_sub') + ' · ' + UI.monthLabel(m), right: UI.statusLegend(), body: DashboardScreen.flowHTML(b), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('dash_levels'), sub: UI.monthLabel(m), body: DashboardScreen.levelsTable(b), cls: 'mb-md' }),
    };
  }

  return { mount, unmount() {} };
})();
