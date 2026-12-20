'use strict';
/* ═══════════════════════════════════════════════════════════
   Transmission — Menu OMMD › Loss Management › Transmission
   Study section 6 and 6.A (SRS TFR‑01…17, SA 6.A.5, ERD 6.A.6).
   Transmission gives B for level 1 and E (22 kV feeders) for
   Distribution; loss in the GS is split into line, transformer
   and busbar.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  trn_title:        { en: 'Transmission',                                  km: 'បញ្ជូន' },
  trn_sub:          { en: 'Energy and loss from the substation line meters to the 22 kV outgoing feeders. Gives the 22 kV feeder energy to Distribution.', km: 'ថាមពល និង Loss ពីនាឡិកាស្ទង់ខ្សែនៅអនុស្ថានីយ៍ ដល់ Feeder 22 kV ចេញ។ ផ្តល់ថាមពល Feeder 22 kV ទៅនាយកដ្ឋានចែកចាយ។' },
  trn_kpi_gs:       { en: 'Substations (GS)',                              km: 'អនុស្ថានីយ៍ (GS)' },
  trn_kpi_files:    { en: 'Line segments',                                 km: 'ចន្លោះខ្សែ' },
  trn_kpi_close:    { en: 'Open alerts',                                   km: 'ការជូនដំណឹងនៅបើក' },
  trn_kpi_hes:      { en: 'Meters on HES (listed GS)',                     km: 'នាឡិកាស្ទង់ភ្ជាប់ HES (GS ក្នុងបញ្ជី)' },
  trn_kpi_meters:   { en: 'Meters (listed GS)',                            km: 'នាឡិកាស្ទង់ (GS ក្នុងបញ្ជី)' },
  weeks:            { en: 'weeks',                                         km: 'សប្តាហ៍' },
  zone:             { en: 'Zone',                                          km: 'Zone' },
  gs:               { en: 'GS',                                            km: 'GS' },
  other_gs:         { en: 'Other GS ({{n}})',                              km: 'GS ផ្សេងទៀត ({{n}})' },
  other_seg:        { en: 'Other segments ({{n}})',                        km: 'ចន្លោះខ្សែផ្សេងទៀត ({{n}})' },
  gs_loss:          { en: 'GS loss',                                       km: 'Loss GS' },
  tr_loss:          { en: 'Transformer',                                   km: 'ត្រង់ស្វូ' },
  mv_loss:          { en: 'Incoming → 22 kV out',                          km: 'Incoming → 22 kV ចេញ' },
  imp22_loss:       { en: '22 kV import',                                  km: '22 kV Import' },
  bus230:           { en: 'Busbar 230 kV balance',                         km: 'Balance Busbar 230 kV' },
  line_loss:        { en: 'Line loss',                                     km: 'Line Loss' },
  segment:          { en: 'Segment',                                       km: 'ចន្លោះខ្សែ' },
  sending:          { en: 'Sending (MWh)',                                 km: 'ថាមពលផ្ញើ (MWh)' },
  receiving:        { en: 'Receiving (MWh)',                               km: 'ថាមពលទទួល (MWh)' },
  from_to:          { en: 'From → to',                                     km: 'ពី → ទៅ' },
  meas_points:      { en: 'Meter locations',                               km: 'ទីតាំងនាឡិកាស្ទង់' },
  f_busbar:         { en: 'Busbar',                                        km: 'Busbar' },
  f_tr:             { en: 'Transformer',                                   km: 'ត្រង់ស្វូ' },
  f_mv:             { en: 'MV busbar in GS',                               km: 'Busbar MV ក្នុង GS' },
  f_gs:             { en: 'GS',                                            km: 'GS' },
  f_line:           { en: 'Line',                                          km: 'ខ្សែ' },
  f_system:         { en: 'System',                                        km: 'ប្រព័ន្ធ' },
  src_hydro:        { en: 'Hydro',                                         km: 'វារីអគ្គិសនី' },
  src_coal:         { en: 'Coal',                                          km: 'ធ្យូងថ្ម' },
  src_fuel:         { en: 'Fuel',                                          km: 'ឥន្ធនៈ' },
  src_solar:        { en: 'Solar (115/230 kV)',                            km: 'សូឡា (115/230 kV)' },
  src_bess:         { en: 'BESS',                                          km: 'BESS' },
  src_import:       { en: 'Imports',                                       km: 'នាំចូល' },
  src_reverse:      { en: 'Reverse flow from 22 kV solar',                 km: 'ថាមពលត្រឡប់ពីសូឡា 22 kV' },
  src_other:        { en: 'Other sources',                                 km: 'ប្រភពផ្សេងទៀត' },
  n_points:         { en: 'Points',                                        km: 'ចំណុច' },
  share:            { en: 'Share',                                         km: 'ចំណែក' },
  ch_mobile:        { en: 'Mobile transformer',                            km: 'ត្រង់ស្វូ Mobile' },
  ch_tcon:          { en: 'T‑Connection',                                  km: 'T‑Connection' },
  ch_cutin:         { en: 'Line cut into a new GS',                        km: 'ខ្សែកាត់ចូល GS ថ្មី' },
  ch_newline:       { en: 'New line connection',                           km: 'ការភ្ជាប់ខ្សែថ្មី' },
  ch_feeder:        { en: 'Feeder move',                                   km: 'ការផ្លាស់ Feeder' },
  ch_add:           { en: 'Record change',                                 km: 'កត់ត្រាការផ្លាស់ប្តូរ' },
  ch_date:          { en: 'Effective date',                                km: 'ថ្ងៃចូលជាធរមាន' },
  ch_until:         { en: 'Until',                                         km: 'រហូតដល់' },
  ch_obj:           { en: 'Line / transformer / feeder',                   km: 'ខ្សែ / ត្រង់ស្វូ / Feeder' },
  ch_split:         { en: 'Month split',                                   km: 'ការបែងចែកខែ' },
  ch_split_sub:     { en: 'Each period uses the formula valid on those days', km: 'រយៈពេលនីមួយៗប្រើរូបមន្តដែលមានសុពលភាពក្នុងថ្ងៃទាំងនោះ' },
  period:           { en: 'Period',                                        km: 'រយៈពេល' },
  days:             { en: 'days',                                          km: 'ថ្ងៃ' },
  cut_loss:         { en: 'Loss period: 1st 00:00 → month end 24:00',      km: 'ថ្ងៃដាច់ខែ (គណនាថាមពលបាត់បង់ប្រចាំខែ)៖ ថ្ងៃទី ១ ០០:០០ → ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០' },
  cut_bill:         { en: 'Billing period, large customers: day {{d}}',    km: 'ថ្ងៃទី {{d}} (ផ្នែកអាជីវកម្មចេញវិក្កយបត្រ អតិថិជនធំ)' },
  cut_same_lp:      { en: 'Both periods come from the same load profile.', km: 'រយៈពេលទាំងពីរ គណនាពី Load Profile ដដែល។' },
  cd_customers:     { en: 'Large customers at the GS',                     km: 'អតិថិជនធំនៅ GS' },
  cd_month:         { en: 'Month end 24:00 (kWh)',                         km: 'ចុងខែ ២៤:០០ (kWh)' },
  cd_day27:         { en: 'Day {{d}} (kWh)',                               km: 'ថ្ងៃទី {{d}} (kWh)' },
  readings_title:   { en: 'Readings at month end 24:00',                   km: 'អំណាននៅចុងខែ ២៤:០០' },
  readings_rule:    { en: 'Every meter is read at 24:00 on the last day of the month and entered by hand in OMMD.', km: 'នាឡិកាស្ទង់ទាំងអស់ ស្រង់លេខម៉ោង ២៤:០០ ថ្ងៃចុងខែ ហើយបញ្ចូលដោយដៃក្នុង OMMD។' },
  manual_entered:   { en: 'Manual entered',                                km: 'បានបញ្ចូលដោយដៃ' },
  complete:         { en: 'Complete',                                      km: 'គ្រប់' },
  incomplete:       { en: 'Incomplete',                                    km: 'មិនគ្រប់' },
  handover_b:       { en: 'Received at substations',                       km: 'ទទួលនៅអនុស្ថានីយ៍' },
  handover_e:       { en: '22 kV feeders → Distribution',                  km: 'Feeder 22 kV → ចែកចាយ' },
  feeder_key:       { en: 'Key: GS code + feeder number',                  km: 'កូដ៖ កូដ GS + លេខ Feeder' },
  pilot_set:        { en: 'Pilot',                                         km: 'សាកល្បង' },
  other_feeders:    { en: 'Other feeders',                                 km: 'Feeder ផ្សេងទៀត' },
  trn_confirm_block:{ en: 'Some readings are still missing; their values show the status No data.', km: 'អំណានខ្លះនៅបាត់ ហើយតម្លៃទាំងនោះបង្ហាញស្ថានភាព «មិនមានទិន្នន័យ»។' },
  sld_title:        { en: 'Single line diagram · GS05',                    km: 'ប្លង់ខ្សែតែមួយ · GS05' },
  sld_sub:          { en: 'Energy on each point and the balance results of the GS.', km: 'ថាមពលលើចំណុចនីមួយៗ និងលទ្ធផល Balance របស់ GS។' },
  sld_other:        { en: 'No single line diagram for this GS yet',      km: 'មិនទាន់មានប្លង់ខ្សែតែមួយ សម្រាប់ GS នេះ' },
  rep_consolidated: { en: 'Consolidated report · all GS',                  km: 'របាយការណ៍សរុប · គ្រប់ GS' },
  rep_detailed:     { en: 'Detailed report · per GS',                      km: 'របាយការណ៍លម្អិត · តាម GS' },
  rep_letter:       { en: 'Monthly letter to the Director General',        km: 'លិខិតប្រចាំខែជូនអគ្គនាយក' },
  rep_zone:         { en: 'High-loss lines by zone',                       km: 'ខ្សែដែលមាន Loss ខ្ពស់តាម Zone' },
  print_pdf:        { en: 'PDF (print)',                                   km: 'PDF (Print)' },
  excel_csv:        { en: 'Excel (CSV)',                                   km: 'Excel (CSV)' },
  highest_line:     { en: 'Highest line',                                  km: 'ខ្សែខ្ពស់បំផុត' },
  trn_alerts:       { en: 'Transmission alerts',                           km: 'ការជូនដំណឹងបញ្ជូន' },
  alert_rules:      { en: 'Missing reading · negative loss', km: 'អំណានបាត់ · Loss អវិជ្ជមាន' },
});

const TransmissionScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  /* Transmission readings are entered by hand: a reading shows as «បញ្ចូលដោយដៃ», never as HES data */
  const st = v => UI.status(v === 'measured' ? 'manual' : v);
  let _gs = 'GS05';
  let _chGs = 'GS12';
  let _repGs = 'GS05';

  function mount(params, path) {
    TrnGrid.stop();
    /* a Transmission Department user has this dashboard on /dashboard (one dashboard, not two) */
    if (path === '/trn/dashboard' && typeof Access !== 'undefined' && !Access.isAdmin() && (Access.role() || {}).dept === 'trn') { setTimeout(() => { history.replaceState(null, '', '#/dashboard'); Router.go('/dashboard'); }); return; }
    const $c = document.getElementById('content');
    const page = {
      '/trn/substations': _substations, '/trn/loss': _loss, '/trn/sources': _sources, '/trn/changes': _changes,
      '/trn/cutoff': _cutoff, '/trn/sld': _sld, '/trn/report': _report,
      '/trn/dashboard': TrnDashboard.page, '/trn/sites': TrnMaster.sites, '/trn/feeders': TrnMaster.bays, '/trn/lines': TrnMaster.lines, '/trn/meters': TrnMaster.meters,
    }[path] || _substations;
    const body = page();
    const master = TrnMaster.isMaster(path);
    const item = Sidebar.findItem(path);
    $c.innerHTML = UI.pageHeader({
      title: item ? i18n.t(item.label) : UI.titleFor(path),
      sub: master ? TrnMaster.sub(path) : i18n.t('trn_sub'),
      tabs: Sidebar.groupItems('trn'), active: path,
      actions: body.actions || '',
      ytd: true,   /* every page can show January to the month («ពីដើមឆ្នាំ»): TrnPeriod */
    }) + body.html;
    if (path === '/trn/sld') $c.querySelectorAll('.filter-controls [data-mfilter]').forEach(field => field.remove());
    if (body.toolbar) $c.querySelector('.filter-controls').insertAdjacentHTML('afterbegin', body.toolbar);
    UI.bindPage($c, { onExport: body.onExport, moduleTop: path !== '/trn/sld' });
    if (body.bind) body.bind($c);
    $c.querySelectorAll('.card-action[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  const mwh = v => v === null || v === undefined ? UI.noData() : UI.num(v / 1000, 0);
  const zoneName = z => z ? i18n.L(TrnData.ZONES[z].km, TrnData.ZONES[z].en) : '—';
  const chChip = t => `<span class="ch-chip ch-${t}">${i18n.t(t)}</span>`;

  /* ═══ 1. Substations (GS) ═════════════════════════════ */
  function _substations() {
    const m = DataService.getMonth();
    if (docMonth(m)) return _substationsDoc(m);
    const T = TrnData.TOTALS;
    const loss = TrnPeriod.gsLoss(m);
    const meters = TrnData.GS.reduce((s, g) => s + g.meters, 0);
    const al = TrnPeriod.alerts(m);

    const rows = loss.map(r => {
      const g = TrnData.GS.find(x => x.code === r.code) || {};
      return { cls: r.agg ? 'row-agg' : '', cells: [
        r.agg ? i18n.t('other_gs', { n: r.n }) : `<a class="link" data-gs="${r.code}">${r.code}</a>${r.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`,
        r.kv, zoneName(r.zone),
        r.agg ? '—' : g.meters,
        UI.mwh(r.eIn, 1), UI.lossPct(r.pct, { warn: 1, crit: 2 }),
        r.bus230 === null || r.bus230 === undefined ? '—' : `<span class="${r.bus230 < 0 ? 'err-txt' : ''}">${UI.num(r.bus230)}</span>`,
        st(r.status),
      ] };
    });

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('trn_kpi_gs'), value: T.gs, sub: L('Solar 13 · BESS 3 · ចន្លោះខ្សែ 192', 'Solar 13 · BESS 3 · 192 line segments'), badge: UI.studyBadge('6.A') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_files'), value: T.segments, sub: L('115 kV និង 230 kV · ផ្ញើ − ទទួល', '115 kV and 230 kV · sending − receiving') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_close'), value: al.length, sub: L('អំណានបាត់ · Loss អវិជ្ជមាន', 'Missing reading · negative loss'), tone: al.length ? 'warn' : '' })}
          ${UI.kpi({ label: i18n.t('trn_kpi_meters'), value: UI.num(meters), sub: L('បញ្ចូលអំណានដោយដៃប្រចាំខែ', 'read by hand every month'), badge: UI.sampleBadge() })}
        </div>` +
        UI.card({ title: i18n.t('pg_trn_gs') + ' · ' + TrnPeriod.label(m), sub: L('ចុចកូដ GS ដើម្បីមើលទីតាំងនាឡិកាស្ទង់ (Main, Backup, CT, VT, មេគុណ, register)', 'Click a GS code to see its meter locations (Main, Backup, CT, VT, multiplier, register)'), right: UI.sampleBadge(),
          body: UI.table([
            { label: i18n.t('gs') }, { label: i18n.t('voltage') }, { label: i18n.t('zone') }, { label: i18n.t('meters'), align: 'r' },
            { label: i18n.t('energy_in') + ' (MWh)', align: 'r' }, { label: i18n.t('gs_loss'), align: 'r' },
            { label: i18n.t('bus230') + ' (kWh)', align: 'r' }, { label: i18n.t('status') },
          ], rows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('trn_alerts'), sub: i18n.t('alert_rules'), right: UI.sampleBadge(),
          body: al.length ? `<div class="rank-list">${al.map((a, i) => `
            <div class="rank-row"><div class="rank-no">${i + 1}</div>
              <div class="rank-body"><div class="rank-where">${UI.esc(a.where)}</div><div class="rank-meta">${i18n.L(a.type_km, a.type_en)} · ${UI.monthLabel(a.month)}</div></div>
              <div class="rank-val">${a.kwh === null ? UI.noData() : UI.num(a.kwh) + ' kWh'}<div class="rank-pct">${a.pct === null ? '' : UI.num(a.pct, 2) + '%'}</div></div>
            </div>`).join('')}</div>` : `<div class="empty-cell">${L('គ្មានការជូនដំណឹងខែនេះ', 'No alerts this month')}</div>` }),
      bind($c) {
        $c.querySelectorAll('[data-gs]').forEach(a => {
          a.onclick = () => _pointsModal(a.dataset.gs, a);
          const row = a.closest('tr');
          if (row) RecordDetails.bind(row, () => _pointsModal(a.dataset.gs, row));
        });
      },
    };
  }

  function _pointsModal(code, trigger) {
    const g = TrnData.GS.find(x => x.code === code);
    if (!g) return;
    const pts = code === 'GS05'
      ? [['Line 272', 'line', '230 kV', '1.8.0 / 2.8.0'], ['Line 273', 'line', '230 kV', '1.8.0 / 2.8.0'], ['Line 278', 'line', '230 kV', '1.8.0'], ['Line 279', 'line', '230 kV', '2.8.0'],
         ['TR.231/131', 'transformer', '230/115 kV', '1.8.0'], ['TR.135', 'transformer', '115/22 kV', '1.8.0'], ['Line 172', 'line', '115 kV', '2.8.0'],
         ['F433 (F5)', 'incoming', '22 kV', '1.8.0'], ['F27 · Vattanac II', 'feeder', '22 kV', '1.8.0 / 2.8.0'], ['F4', 'auxiliary', '22 kV', '1.8.0'], ['Capacitor', 'capacitor', '22 kV', '3.8.0 / 4.8.0']]
      : [['Line 1', 'line', g.kv.split('/')[0] + ' kV', '1.8.0'], ['TR.1', 'transformer', g.kv, '1.8.0'], ['F1', 'feeder', '22 kV', '1.8.0'], ['F2', 'feeder', '22 kV', '1.8.0'], ['Aux', 'auxiliary', '22 kV', '1.8.0']];
    const rows = [];
    pts.forEach(([pt, type, kv, reg], i) => ['Main', 'Backup'].forEach((role, j) => {
      if (role === 'Backup' && !['line', 'incoming', 'transformer'].includes(type)) return;
      rows.push([pt, type, kv, role, `<code>${(31800000 + code.length * 1201 + i * 37 + j)}</code>`,
        kv.startsWith('230') ? '1200/1' : kv.startsWith('115') ? '800/1' : '600/5', kv.startsWith('230') ? '230000/110' : kv.startsWith('115') ? '115000/110' : '22000/110',
        UI.num(kv.startsWith('230') ? 2509090.9 : kv.startsWith('115') ? 836363.6 : 24000, 1), reg,
        st('manual')]);
    }));
    const table = UI.table([
      { label: L('ចំណុច', 'Point') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') }, { label: 'Main / Backup' }, { label: i18n.t('serial') },
      { label: 'CT' }, { label: 'VT' }, { label: i18n.t('multiplier'), align: 'r' }, { label: i18n.t('register') }, { label: i18n.t('source') },
    ], rows);
    const note = L('លេខស៊េរីរក្សាជាអត្ថបទ។ ទិសដៅថាមពលអាស្រ័យលើ register (ខ្សែ 278 និង 279 ប្រើ 2.8.0)។',
      'Serial numbers are kept as text. Energy direction depends on the register (lines 278 and 279 use 2.8.0).');
    UI.detailModal({ id: UI.esc(code), sub: UI.monthLabel(DataService.getMonth()), trigger,
      sections: [{ title: i18n.t('meas_points'), html: table + `<p class="note-line">${UI.esc(note)}</p>` }] });
  }

  /* ═══ Workbook months (TrnReportData): GS, loss and sources from the department's documents ═══ */
  const docMonth = m => TrnData.isDoc(TrnPeriod.months(m)[0]);
  const gsTitle = r => r.name && r.name !== r.code ? r.code + ' · ' + r.name : r.code;
  /* a GS opens its single line diagram when its workbook is in ELMS */
  function bindGsSld($c) {
    $c.querySelectorAll('[data-gs-sld]').forEach(a => a.onclick = () => { window._trnSldGs = a.dataset.gsSld; Router.go('/trn/sld'); });
  }
  const gsLink = r => typeof TrnGsSheets !== 'undefined' && TrnGsSheets.GS.some(g => g.code === r.code) && !!Sidebar.findItem('/trn/sld')
    ? `<a class="link" data-gs-sld="${UI.esc(r.code)}">${UI.esc(gsTitle(r))}</a>` : `<strong>${UI.esc(gsTitle(r))}</strong>`;

  /* the KPI cards of the substation page open their details (not just a scroll to the table) */
  const det = (key, html) => html.replace('class="kpi-card elms-kpi', `data-kpi-det="${key}" role="button" tabindex="0" class="kpi-card elms-kpi kpi-click`);
  function kpiDetail(key, m, trigger) {
    const gs = TrnPeriod.gsLoss(m).filter(g => !g.agg), lines = TrnPeriod.lineLoss(m).filter(s => !s.agg), al = TrnPeriod.alerts(m), mo = UI.monthLabel(TrnPeriod.eff ? TrnPeriod.eff(m) : m);
    const sum = (a, k) => a.reduce((t, r) => t + (r[k] || 0), 0);
    const kwh = v => v == null ? '—' : UI.num(v) + ' kWh', pc = v => v == null ? '—' : UI.num(v, 2) + '%';
    const top = (rows, cols) => UI.table(cols.map(c => ({ label: c[0], align: c[2] ? 'r' : '' })), rows.map(r => cols.map(c => c[1](r))));
    if (key === 'gs') {
      const ein = sum(gs, 'eIn'), tr = sum(gs, 'tr'), over = gs.filter(g => g.pct != null && g.pct >= 1).length;
      UI.detailModal({ id: L('អនុស្ថានីយ៍ (GS)', 'Substations (GS)'), sub: mo + ' · ' + L('ពីឯកសារនាយកដ្ឋានបញ្ជូន', 'from the Transmission workbooks'), trigger,
        kpis: [{ label: L('ចំនួន GS', 'GS'), value: UI.num(gs.length) }, { label: L('ថាមពលចូលត្រង់ស្វូ', 'Transformer in'), value: UI.mwh(ein, 1) + ' MWh' },
          { label: L('Loss ត្រង់ស្វូ', 'Transformer loss'), value: kwh(tr), color: '#EF4444' }],
        fields: [[L('GS ដែល Loss ≥ 1%', 'GS with loss ≥ 1%'), UI.num(over)], [L('រូបមន្ត', 'Formula'), L('(ថាមពលចូលត្រង់ស្វូ − ថាមពលចេញ) ÷ ថាមពលចូល', '(transformer in − out) ÷ in')]],
        sections: [{ title: L('GS ៥ ដែល Loss ខ្ពស់បំផុត', 'Top 5 GS by loss'), html: top(gs.filter(g => g.pct != null).sort((a, b) => b.pct - a.pct).slice(0, 5),
          [['GS', g => UI.esc(g.code)], [L('ចូល (MWh)', 'In (MWh)'), g => UI.mwh(g.eIn, 1), 1], ['Loss kWh', g => UI.num(g.tr ?? g.loss), 1], ['Loss %', g => pc(g.pct), 1]]) }] });
    } else if (key === 'lines') {
      const send = sum(lines, 'send'), loss = sum(lines, 'loss'), kv = v => lines.filter(s => String(s.kv) === v).length;
      const mapped = TrnSite.lines().filter(l => TrnSite.mappedLine(l)).length;
      UI.detailModal({ id: L('ខ្សែបញ្ជូន', 'Transmission lines'), sub: mo + ' · ' + L('ពីឯកសារ «Report Line Loss»', 'from «Report Line Loss»'), trigger,
        kpis: [{ label: L('ចំនួនខ្សែ', 'Lines'), value: UI.num(lines.length) }, { label: L('ថាមពលផ្ញើ', 'Sent'), value: UI.mwh(send, 1) + ' MWh' },
          { label: 'Line Loss', value: kwh(loss), color: '#EF4444' }],
        fields: [['230 kV', UI.num(kv('230'))], ['115 kV', UI.num(kv('115'))], [L('ខ្សែដែលភ្ជាប់ចុងក្នុង ELMS', 'Lines mapped in ELMS'), UI.num(mapped)],
          [L('រូបមន្ត', 'Formula'), L('(ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ', '(sent − received) ÷ sent')]],
        sections: [{ title: L('ខ្សែ ៥ ដែល Loss ខ្ពស់បំផុត (ផ្ញើ ≥ 1 GWh)', 'Top 5 lines by loss (sent ≥ 1 GWh)'), html: top(lines.filter(s => s.pct != null && (!s.doc || s.send >= 1e6)).sort((a, b) => b.pct - a.pct).slice(0, 5),
          [[L('ខ្សែ', 'Line'), s => UI.esc(s.doc ? s.name : 'Line ' + s.id)], ['kV', s => s.kv, 1], ['Loss kWh', s => UI.num(s.loss), 1], ['Loss %', s => pc(s.pct), 1]]) }] });
    } else if (key === 'alerts') {
      const ls = al.filter(a => a.type_en !== 'Missing reading'), n = t => ls.filter(a => a.type_en === t).length, miss = al.length - ls.length;
      UI.detailModal({ id: L('Loss លើសកម្រិត', 'Loss over the limit'), sub: mo, trigger,
        kpis: [{ label: 'Line Loss', value: UI.num(n('Line loss')) }, { label: L('ត្រង់ស្វូ', 'Transformer'), value: UI.num(n('Transformer loss')) },
          { label: L('Loss អវិជ្ជមាន', 'Negative loss'), value: UI.num(n('Negative loss')), color: '#3B82F6' }, { label: L('អំណានមិនទាន់បញ្ចូល', 'Readings not entered'), value: UI.num(miss) }],
        fields: [[L('កម្រិត', 'Limit'), L('1% (ការកំណត់ › កម្រិតការជូនដំណឹង)', '1% (Setup › alert thresholds)')],
          [L('អំណានមិនទាន់បញ្ចូល', 'Readings not entered'), L('អំណាន (register) ដែលឯកសារមិនមាន · មើលក្នុង «ទិន្នន័យនាឡិកាស្ទង់»', 'registers missing from the workbook · see «Meter data»')]],
        sections: [{ title: L('Loss លើសកម្រិត', 'Over the limit'), html: top(ls.slice().sort((a, b) => (b.type_en === 'Negative loss') - (a.type_en === 'Negative loss') || (b.pct ?? 0) - (a.pct ?? 0)),
          [[L('កន្លែង', 'Where'), a => UI.esc(a.where)], [L('ប្រភេទ', 'Type'), a => i18n.L(a.type_km, a.type_en)], ['Loss kWh', a => UI.num(a.kwh), 1], ['%', a => pc(a.pct), 1]]) }] });
    } else if (key === 'meters') {
      const ms = TrnMeter.list(), c = f => ms.filter(f).length, brands = {};
      ms.forEach(x => { const b = x.brand || '—'; brands[b] = (brands[b] || 0) + 1; });
      UI.detailModal({ id: L('នាឡិកាស្ទង់ (GS ក្នុងបញ្ជី)', 'Meters (GS list)'), sub: L('បញ្ជីនាឡិកាស្ទង់ក្នុង ELMS', 'meter list in ELMS'), trigger,
        kpis: [{ label: L('សរុប', 'Total'), value: UI.num(ms.length) }, { label: 'Main', value: UI.num(c(x => x.role === 'Main')) }, { label: 'Backup', value: UI.num(c(x => x.role === 'Backup')) },
          { label: L('មិនទាន់ភ្ជាប់ទ្វារចរន្ត', 'Not on a feeder'), value: UI.num(c(x => !x.bayId)) }],
        fields: [[L('ប្រើរួមជាមួយផលិតកម្ម', 'Shared with Generation'), UI.num(c(x => TrnMeter.inGen(x.serial)))]],
        sections: [{ title: L('តាមម៉ាក', 'By brand'), html: top(Object.entries(brands).sort((a, b) => b[1] - a[1]), [[L('ម៉ាក', 'Brand'), r => UI.esc(r[0])], [L('ចំនួន', 'Meters'), r => UI.num(r[1]), 1]]) }] });
    }
  }
  function bindKpiDetail($c, m) {
    $c.querySelectorAll('[data-kpi-det]').forEach(el => { const open = () => kpiDetail(el.dataset.kpiDet, m, el);
      el.addEventListener('click', open); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }); });
  }

  function _substationsDoc(m) {
    const gs = TrnPeriod.gsLoss(m), lines = TrnPeriod.lineLoss(m), al = TrnPeriod.alerts(m);
    const sites = TrnSite.sites(), bySite = {};
    TrnMeter.list().forEach(x => { bySite[x.siteId] = (bySite[x.siteId] || 0) + 1; });
    const metersOf = code => { const s = sites.find(x => x.code === code); return s ? bySite[s.id] || 0 : null; };
    const tot = k => gs.reduce((t, r) => t + (r[k] || 0), 0);
    const rows = gs.map(r => [gsLink(r), mwh(r.eIn), mwh(r.eOut), UI.num(r.tr), UI.lossPct(r.pct, { warn: 1, crit: 2 }), metersOf(r.code) == null ? '—' : UI.num(metersOf(r.code)), st(r.status)]);
    return {
      html: `<div class="kpi-grid">
          ${det('gs', UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('trn_kpi_gs'), value: gs.length, sub: L('GS ដែលមានត្រង់ស្វូក្នុងឯកសារ', 'GS with transformers in the workbook') }))}
          ${det('lines', UI.kpi({ status: TrnPeriod.label(m), label: L('ខ្សែបញ្ជូន', 'Transmission lines'), value: lines.length, sub: L('115 kV និង 230 kV · ផ្ញើ − ទទួល', '115 kV and 230 kV · sending − receiving') }))}
          ${(() => { const ls = al.filter(a => a.type_en !== 'Missing reading'), ms = al.length - ls.length;
            return det('alerts', UI.kpi({ status: TrnPeriod.label(m), label: L('Loss លើសកម្រិត', 'Loss over the limit'), value: ls.length, sub: L('ខ្សែ ឬ ត្រង់ស្វូ', 'lines or transformers') + (ms ? ' · ' + L('អំណានមិនទាន់បញ្ចូល ', 'readings not entered ') + UI.num(ms) : ''), tone: ls.length ? 'warn' : '' })); })()}
          ${det('meters', UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('trn_kpi_meters'), value: UI.num(TrnMeter.list().length), sub: L('នាឡិកាស្ទង់ក្នុង ELMS', 'meters in ELMS') }))}
        </div>` +
        UI.card({ title: i18n.t('pg_trn_gs') + ' · ' + TrnPeriod.label(m), sub: L('ត្រង់ស្វូក្នុង GS៖ ថាមពលចូល − ថាមពលចេញ · ចុច GS ដើម្បីមើលប្លង់', 'Transformers in the GS: energy in − energy out · click a GS to open its diagram'),
          body: UI.table([
            { label: i18n.t('gs') }, { label: L('ចូលត្រង់ស្វូ (MWh)', 'Transformer in (MWh)'), align: 'r' }, { label: L('ចេញពីត្រង់ស្វូ (MWh)', 'Transformer out (MWh)'), align: 'r' },
            { label: L('Loss ត្រង់ស្វូ (kWh)', 'Transformer loss (kWh)'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('meters'), align: 'r' }, { label: i18n.t('status') },
          ], rows, { foot: [i18n.t('total'), mwh(tot('eIn')), mwh(tot('eOut')), UI.num(tot('tr')), UI.pct(tot('eIn') ? tot('tr') / tot('eIn') * 100 : null), '', ''] }), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('trn_alerts'), sub: i18n.t('alert_rules'),
          body: al.length ? `<div class="rank-list">${al.map((a, i) => `
            <div class="rank-row"><div class="rank-no">${i + 1}</div>
              <div class="rank-body"><div class="rank-where">${UI.esc(a.where)}</div><div class="rank-meta">${i18n.L(a.type_km, a.type_en)} · ${UI.monthLabel(a.month)}</div></div>
              <div class="rank-val">${a.kwh === null ? UI.noData() : UI.num(a.kwh) + ' kWh'}<div class="rank-pct">${a.pct === null ? '' : UI.num(a.pct, 2) + '%'}</div></div>
            </div>`).join('')}</div>` : `<div class="empty-cell">${L('គ្មានការជូនដំណឹងខែនេះ', 'No alerts this month')}</div>` }),
      bind: $c => { bindGsSld($c); bindKpiDetail($c, m); },
    };
  }

  function _lossDoc(m) {
    const b = TrnPeriod.balance(m), gs = TrnPeriod.gsLoss(m), lines = TrnPeriod.lineLoss(m);
    const tr = gs.reduce((t, r) => t + (r.tr || 0), 0), lnSum = lines.reduce((t, r) => t + (r.loss || 0), 0), rest = b.l2.kwh - tr;
    const ofA = v => UI.pct(v / b.aTrn * 100);
    const partsRows = [
      [i18n.t('line_loss') + ' (GS → GS)', i18n.t('nm_l1'), UI.num(b.l1.kwh), ofA(b.l1.kwh), st(b.l1.status)],
      [i18n.t('tr_loss'), i18n.t('nm_l2'), UI.num(tr), ofA(tr), st('doc')],
      [L('Busbar និង 22 kV (L2 − ត្រង់ស្វូ)', 'Busbar and 22 kV (L2 − transformers)'), i18n.t('nm_l2'), UI.num(rest), ofA(rest), st('doc')],
    ];
    const gsRows = gs.map(r => ({
      attrs: `data-srch-item="${UI.esc(r.code)} · ត្រង់ស្វូ ${UI.esc(r.code)} · Transformer"`,
      cls: r.loss < 0 ? 'row-alert' : '', cells: [gsLink(r), mwh(r.eIn), mwh(r.eOut), UI.num(r.tr), UI.lossPct(r.pct, { warn: 1, crit: 2 }), st(r.status)] }));
    const lnRows = lines.map(r => ({
      attrs: `data-srch-item="${UI.esc(r.name)} · ${UI.esc(r.kv)} kV"`,
      cells: [`<strong>${UI.esc(r.id)}</strong>`, UI.esc(r.from + ' → ' + r.to), r.kv + ' kV', mwh(r.send), mwh(r.recv), UI.num(r.loss),
      UI.lossPct(r.pct, { warn: 1, crit: 3 }), st(r.status)] }));
    const em = TrnPeriod.eff(m), ytd = DataService.ytd(em);
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('nm_l1'), value: UI.pct(b.l1.pct), sub: UI.mwh(b.l1.kwh, 0) + ' MWh · ' + L('ខ្សែក្នុងឯកសារ ' + lines.length, lines.length + ' lines in the document') })}
          ${UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('nm_l2'), value: UI.pct(b.l2.kwh / b.aTrn * 100), sub: UI.mwh(b.l2.kwh, 0) + ' MWh · ' + L('ត្រង់ស្វូ + busbar', 'transformer + busbar') })}
          ${UI.kpi({ status: TrnPeriod.label(m), label: L('Loss បញ្ជូនសរុប', 'Total transmission loss'), value: UI.pct(b.trn.pct), sub: i18n.t('dash_ytd', { m: UI.monthLabel(em, true) }) + ': ' + UI.pct(ytd.trnPct) })}
          ${UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('energy_in'), value: UI.mwh(b.aTrn) + ' <small>MWh</small>', sub: L('ថាមពលចូលតាមប្រភព', 'energy in by source') })}
        </div>` +
        UI.card({ title: L('Loss តាមផ្នែក', 'Loss by part') + ' · ' + TrnPeriod.label(m), sub: L('% នៃថាមពលចូល', '% of energy in'),
          body: UI.table([{ label: L('ផ្នែក', 'Part') }, { label: L('ក្រុម Loss', 'Loss group') }, { label: 'kWh', align: 'r' }, { label: '%', align: 'r' }, { label: i18n.t('status') }], partsRows,
            { foot: [i18n.t('total'), '', UI.num(b.trn.kwh), UI.pct(b.trn.pct), ''] }) +
            `<div class="note-line">${UI.icon('function', { cls: 'ic-inline' })} ${L('Loss សរុប = ថាមពលចូល − ថាមពលលក់ · L1 = ថាមពលចូល − ថាមពលចូល GS (115/230 kV)', 'Total loss = energy in − energy sold · L1 = energy in − energy into the GS (115/230 kV)')} · <span class="card-action" data-go="/setup/formulas">${i18n.t('nv_config')} › ${L('រូបមន្ត', 'Formulas')} →</span></div>`, cls: 'mb-md' }) +
        UI.card({ title: L('Loss ត្រង់ស្វូក្នុង GS', 'Transformer loss inside each GS'), sub: L('ថាមពលចូល − ថាមពលចេញ', 'energy in − energy out'),
          body: UI.table([{ label: i18n.t('gs') }, { label: L('ចូល (MWh)', 'In (MWh)'), align: 'r' }, { label: L('ចេញ (MWh)', 'Out (MWh)'), align: 'r' },
            { label: 'Loss (kWh)', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], gsRows,
            { foot: [i18n.t('total'), '', '', UI.num(tr), ofA(tr), ''] }), cls: 'mb-md' }) +
        UI.card({ title: L('Line Loss តាមខ្សែ', 'Line loss by line'), sub: L('(ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ', '(sending − receiving) ÷ sending'),
          body: UI.table([{ label: L('ខ្សែ', 'Line') }, { label: i18n.t('from_to') }, { label: i18n.t('voltage') }, { label: i18n.t('sending') + ' (MWh)', align: 'r' },
            { label: i18n.t('receiving') + ' (MWh)', align: 'r' }, { label: 'Loss (kWh)', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], lnRows,
            { foot: [i18n.t('total'), '', '', '', '', UI.num(lnSum), '', ''] }) +
            `<div class="note-line">${L('ផលបូកតាមខ្សែ ខុសពី L1 ' + UI.num(b.l1.kwh - lnSum) + ' kWh ព្រោះ L1 គិតពីថាមពលចូល GS ទាំងអស់ ហើយខ្សែខ្លះមិនមានអំណានទាំងសងខាង។ តម្លៃអវិជ្ជមានបង្ហាញដូចក្នុងឯកសារ។',
              'The sum by line differs from L1 by ' + UI.num(b.l1.kwh - lnSum) + ' kWh: L1 counts all energy into the GS, and some lines have no reading at both ends. Negative values are shown as in the workbook.')}</div>` }) + _lossDocExtra(m),
      bind($c) { bindGsSld($c); },
    };
  }

  /* Auxiliary, border import lines and the 2024–2026 history, all from the department workbooks */
  function _lossDocExtra(m) {
    const D = TrnReportData, ms = TrnPeriod.months(m), per = TrnPeriod.label(m);
    const ix = ms.map(x => +x.slice(5) - 1);
    const sumRow = (row, off) => ix.reduce((t, i) => { const v = row[i + off]; return Number.isFinite(v) ? (t == null ? 0 : t) + v : t; }, null);
    /* auxiliary */
    const auxT = ix.reduce((t, i) => t + (D.auxTotal[i] || 0), 0);
    const aux = D.aux.map(r => ({ gs: String(r[1]), kwh: sumRow(r, 2) })).filter(r => r.kwh).sort((a, b) => b.kwh - a.kwh);
    const auxRows = aux.map(r => [`<strong>${UI.esc(r.gs)}</strong>`, UI.num(r.kwh), UI.pct(r.kwh / auxT * 100, 2), st('doc')]);
    /* border import lines (skip the line-length copy of Ban Hat 115 kV) */
    const B = (typeof TrnForms !== 'undefined' && TrnForms.BORDER) || [];
    const brRows = B.map((b0, j) => ({ b0, j })).filter(x => !x.b0.same).map(({ b0, j }) => {
      const got = ix.map(i => D.border[j][i]).filter(v => v && Number.isFinite(v[0]) && Number.isFinite(v[1]));
      if (!got.length) return [`<strong>${UI.esc(b0.from + ' → ' + b0.to)}</strong> <span class="muted-sm">${UI.esc(b0.country)}</span>`, b0.kv, UI.noData(), UI.noData(), UI.noData(), UI.noData(), UI.noData(), st('missing')];
      const a = got.reduce((t, v) => t + v[0], 0), bb = got.reduce((t, v) => t + v[1], 0), e = got.reduce((t, v) => t + (v[2] || 0), 0), c = a - bb;
      return [`<strong>${UI.esc(b0.from + ' → ' + b0.to)}</strong> <span class="muted-sm">${UI.esc(b0.country)}</span>`, b0.kv, mwh(a), mwh(bb), UI.num(c), UI.pct(a ? c / a * 100 : null), UI.num(e),
        got.length < ix.length ? st('partial') : st('doc')];
    });
    /* history: monthly loss % 2024–2026 */
    const MN = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
    const yrs = ['2024', '2025', '2026'].filter(y => D.years[y]);
    const pc = (y, i) => { const r = (D.years[y] || [])[i]; return r && r[0] ? r[2] / r[0] * 100 : null; };
    const hiRows = MN.map((n, i) => [L(n, UI.monthLabel('2026-' + String(i + 1).padStart(2, '0'), true).split(' ')[0]), ...yrs.map(y => UI.pct(pc(y, i)))]);
    const yrTot = y => { const r = (D.years[y] || []).filter(v => v && v[0]); const a = r.reduce((t, v) => t + v[0], 0), l = r.reduce((t, v) => t + v[2], 0); return a ? UI.pct(l / a * 100) + ' <span class="muted-sm">(' + r.length + ' ' + L('ខែ', 'mo') + ')</span>' : UI.noData(); };
    return `<div class="dashboard-grid-2 grid-eq mt-md">` +
      UI.card({ title: L('ថាមពលប្រើក្នុង GS (Auxiliary)', 'Auxiliary use in the GS') + ' · ' + per, sub: L('សរុប ', 'Total ') + UI.num(auxT) + ' kWh · ' + L('ពីឯកសារ All_Auxilary Usage', 'from All_Auxilary Usage'),
        body: UI.table([{ label: i18n.t('gs') }, { label: 'kWh', align: 'r' }, { label: '%', align: 'r' }, { label: i18n.t('status') }], auxRows) }) +
      UI.card({ title: L('Loss បញ្ជូនប្រចាំខែ ២០២៤–២០២៦', 'Monthly transmission loss 2024–2026'), sub: L('(ថាមពលនាំចូល − ថាមពលលក់) ÷ ថាមពលនាំចូល · ពី Monthly Loss', '(import − sold) ÷ import · from Monthly Loss'),
        body: UI.table([{ label: L('ខែ', 'Month') }, ...yrs.map(y => ({ label: y, align: 'r' }))], hiRows, { foot: [i18n.t('total'), ...yrs.map(yrTot)] }) }) +
      `</div>` +
      UI.card({ title: L('ខ្សែនាំចូលឆ្លងព្រំដែន', 'Border import lines') + ' · ' + per, sub: L('A = ថាមពលផ្ញើ · B = ថាមពលទទួល · C = A − B · E = ចំណែកនៅខាងប្រទេសជិតខាង (C × Z) · ពីឯកសារ X', 'A = sending · B = receiving · C = A − B · E = the neighbour\'s share (C × Z) · from workbook X'), cls: 'mt-md',
        body: UI.table([{ label: L('ខ្សែ', 'Line') }, { label: 'kV' }, { label: 'A (MWh)', align: 'r' }, { label: 'B (MWh)', align: 'r' }, { label: 'C (kWh)', align: 'r' }, { label: 'C %', align: 'r' }, { label: 'E (kWh)', align: 'r' }, { label: i18n.t('status') }], brRows) });
  }

  /* Solar and BESS sites that have their own workbook (ii.SOLAR, iii.BESS): Main meter registers of the month */
  function _siteBooks(m) {
    if (typeof TrnGsSheets === 'undefined') return '';
    const ms = TrnPeriod.months(m), sites = TrnGsSheets.GS.filter(g => g.type === 'solar' || g.type === 'bess');
    if (!sites.length) return '';
    const rows = sites.map(g => {
      const bays = g.bays.filter(b => b.m && b.kind !== 'spare' && b.kind !== 'aux');
      let r1 = 0, r2 = 0, got = 0;
      ms.forEach(x => { const e = (TrnGsSheets.E[x] || {})[g.code]; if (!e) return; got++; bays.forEach(b => { const v = e[b.bay]; if (v) { r1 += v[0] || 0; r2 += v[1] || 0; } }); });
      return [g.type === 'bess' ? 'BESS' : 'Solar', `<strong>${UI.esc(g.code)}</strong> <span class="muted-sm">${UI.esc(g.name)}</span>`, bays.length,
        got ? mwh(r1) : UI.noData(), got ? mwh(r2) : UI.noData(), got === ms.length ? st('doc') : got ? st('partial') : st('missing')];
    });
    return UI.card({ title: L('រោងចក្រ Solar និង BESS ដែលមានសៀវភៅផ្ទាល់', 'Solar and BESS sites with their own workbook') + ' · ' + TrnPeriod.label(m),
      sub: L('ផលបូក Register នាឡិកាស្ទង់ Main ពីថត ii.SOLAR និង iii.BESS', 'Sum of the Main meter registers from the ii.SOLAR and iii.BESS folders'), cls: 'mb-md',
      body: UI.table([{ label: L('ប្រភេទ', 'Type') }, { label: L('ទីតាំង', 'Site') }, { label: i18n.t('meters'), align: 'r' }, { label: '1.8.0 (MWh)', align: 'r' }, { label: '2.8.0 (MWh)', align: 'r' }, { label: i18n.t('status') }], rows) +
        `<div class="note-line">${L('ថាមពលនេះរាប់រួចក្នុងប្រភព Solar / BESS ខាងលើ ដូច្នេះមិនបូកបន្ថែមទេ។', 'This energy is already counted in the Solar / BESS sources above, so it is not added again.')}</div>` });
  }

  function _sourcesDoc(m) {
    const s = TrnPeriod.sources(m);
    const colors = ['#3B82F6', '#EF4444', '#6B7280', '#8B5CF6', '#A3A3A3', '#F59E0B', '#06B6D4'];
    const supply = s.rows.filter(r => !r.bess), bess = s.rows.find(r => r.bess);
    const rows = s.rows.map((r, i) => ({ cls: r.bess ? 'row-agg' : '', cells: [
      `<span class="dot" style="background:${colors[i]}"></span>${i18n.t(r.key)}${r.key === 'src_other' ? ' (Biomass)' : ''}${r.bess ? ' · ' + L('មិនរាប់ក្នុងសរុប', 'not in the total') : ''}`,
      r.n, UI.mwh(r.kwh, 1), r.bess ? '—' : UI.pct(r.kwh / s.total * 100, 1), st(r.status)] }));
    const detRows = [];
    s.rows.forEach(r => r.list.filter(x => x.kwh).forEach(x => detRows.push([i18n.t(r.key), UI.esc(x.name), UI.mwh(x.kwh, 1)])));
    const last = TrnPeriod.eff(m), ms = DataService.MONTHS.filter(x => x.startsWith(last.slice(0, 5)) && x <= TrnPeriod.eff(DataService.getMonth()) && TrnData.isDoc(x));
    const imp = s.rows.find(r => r.key === 'src_import');
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('energy_in') + ' · ' + TrnPeriod.label(m), value: UI.mwh(s.total) + ' <small>MWh</small>', sub: L('ប្រភព ' + supply.reduce((t, r) => t + r.n, 0), supply.reduce((t, r) => t + r.n, 0) + ' sources') })}
          ${UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('src_import'), value: UI.mwh(imp.kwh, 1) + ' <small>MWh</small>', sub: s.imports.filter(x => x.kwh).map(x => x.code).join(' · ') || '—' })}
          ${UI.kpi({ status: TrnPeriod.label(m), label: i18n.t('src_hydro'), value: UI.mwh(s.rows.find(r => r.key === 'src_hydro').kwh, 1) + ' <small>MWh</small>', sub: UI.pct(s.rows.find(r => r.key === 'src_hydro').kwh / s.total * 100, 1) })}
          ${UI.kpi({ status: TrnPeriod.label(m), label: 'BESS', value: UI.mwh(bess.kwh, 1) + ' <small>MWh</small>', sub: L('BESS ' + bess.n + ' · មិនរាប់ក្នុងថាមពលចូល', bess.n + ' BESS · not in energy in') })}
        </div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('pg_trn_src') + ' · ' + TrnPeriod.label(m), sub: L('ថាមពលបញ្ជូនតាមប្រភព (I. Import Energy)', 'Energy sent by source (I. Import Energy)'),
            body: UI.table([{ label: i18n.t('source') }, { label: i18n.t('n_points'), align: 'r' }, { label: 'MWh', align: 'r' }, { label: i18n.t('share'), align: 'r' }, { label: i18n.t('status') }], rows,
              { foot: [i18n.t('total'), supply.reduce((t, r) => t + r.n, 0), UI.mwh(s.total, 1), '100%', ''] }) })}
          <div>
            ${UI.card({ title: L('ចំណែកតាមប្រភព', 'Share by source'), body: `<div class="donut-wrap" id="src-donut"></div>`, cls: 'mb-md' })}
            ${UI.card({ title: i18n.t('src_import'), sub: L('ចំណុចតភ្ជាប់ឆ្លងព្រំដែន', 'Cross-border connection points'),
              body: UI.table([{ label: i18n.t('source') }, { label: 'MWh', align: 'r' }, { label: i18n.t('status') }], s.imports.map(i => [UI.esc(i.code), UI.mwh(i.kwh, 1), st(i.status)])) })}
          </div>
        </div>` +
        UI.card({ title: L('ថាមពលតាមប្រភពនីមួយៗ', 'Energy by each source') + ' · ' + TrnPeriod.label(m), body: UI.table([{ label: L('ក្រុម', 'Group') }, { label: i18n.t('source') }, { label: 'MWh', align: 'r' }], detRows), cls: 'mb-md' }) +
        _siteBooks(m) +
        UI.card({ title: L('ថាមពលចូលប្រចាំខែ ឆ្នាំ ', 'Monthly energy in, ') + UI.khDigits(last.slice(0, 4)) + ' (MWh)', body: '<div id="src-bars"></div>' }),
      bind($c) {
        Chart.donut($c.querySelector('#src-donut'), supply.map((r, i) => ({
          label: i18n.t(r.key), pct: r.kwh / s.total * 100, color: colors[i],
          fields: [[i18n.t('energy_in'), UI.mwh(r.kwh, 1) + ' MWh'], [i18n.t('share'), UI.num(r.kwh / s.total * 100, 2) + '%']],
        })), { centerLabel: UI.mwh(s.total, 0), centerSub: 'MWh' });
        const per = ms.map(TrnData.sources);
        Chart.bar($c.querySelector('#src-bars'), supply.map((r, i) => ({
          label: i18n.t(r.key), color: colors[i], data: per.map(p => +(p.rows[i].kwh / 1e3).toFixed(1)),
        })), ms.map(x => UI.monthLabel(x, true)), { unit: 'MWh', stacked: true, tickFormat: v => v.toLocaleString('en-US'), pointLabels: ms.map(x => UI.monthLabel(x)) });
      },
    };
  }

  /* ═══ 2. Line, transformer & busbar loss ══════════════ */
  function _loss() {
    const m = DataService.getMonth();
    if (docMonth(m)) return _lossDoc(m);
    const b = TrnPeriod.balance(m);
    const gs = TrnPeriod.gsLoss(m);
    const lines = TrnPeriod.lineLoss(m);
    const sum = k => gs.reduce((s, r) => s + r[k], 0);
    const isOct = m === '2026-10' && !UI.isYtd();

    const partsRows = [
      [i18n.t('line_loss') + ' (GS → GS)', i18n.t('nm_l1'), UI.num(b.l1.kwh), UI.pct(b.l1.kwh / b.aTrn * 100), st(b.l1.status)],
      [i18n.t('tr_loss') + ' HV → Incoming', i18n.t('nm_l2'), UI.num(sum('tr')), UI.pct(sum('tr') / b.aTrn * 100), st('measured')],
      [i18n.t('mv_loss'), i18n.t('nm_l2'), UI.num(sum('mv')), UI.pct(sum('mv') / b.aTrn * 100), st('measured')],
      [i18n.t('imp22_loss'), i18n.t('nm_l2'), UI.num(sum('imp')), UI.pct(sum('imp') / b.aTrn * 100), st('measured')],
    ];

    const gsRows = gs.map(r => ({ cls: r.agg ? 'row-agg' : (r.bus230 !== null && r.bus230 < 0 ? 'row-alert' : ''), cells: [
      r.agg ? i18n.t('other_gs', { n: r.n }) : `<strong>${r.code}</strong>`, mwh(r.eIn), mwh(r.tr), mwh(r.mv), mwh(r.imp),
      r.bus230 === null ? '—' : `<span class="${r.bus230 < 0 ? 'err-txt' : ''}">${UI.num(r.bus230 / 1000, 1)}</span>`,
      UI.lossPct(r.pct, { warn: 1, crit: 2 }), st(r.status),
    ] }));
    const lnRows = lines.map(r => ({ cls: r.agg ? 'row-agg' : (r.status === 'missing' ? 'row-alert' : ''), cells: r.agg
      ? [i18n.t('other_seg', { n: r.n }), '', '', '', '', mwh(r.loss), '', st(r.status)]
      : [`<strong>${r.id}</strong>${r.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`, `${r.from} → ${r.to}`, r.kv + ' kV', mwh(r.send), mwh(r.recv), mwh(r.loss),
         UI.lossPct(r.pct, { warn: 3, crit: 5 }), st(r.status)] }));

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('nm_l1'), value: UI.pct(b.l1.pct), sub: UI.mwh(b.l1.kwh, 2) + ' MWh · ' + L('ចន្លោះខ្សែ 192', '192 segments'), badge: st(b.l1.status) + ' ' + UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
          ${UI.kpi({ label: i18n.t('nm_l2'), value: UI.pct(b.l2.pct), sub: UI.mwh(b.l2.kwh, 2) + ' MWh · ' + L('ត្រង់ស្វូ + busbar', 'transformer + busbar'), badge: UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
          ${UI.kpi({ label: L('Loss បញ្ជូនសរុប', 'Total transmission loss'), value: UI.pct(b.trn.pct), sub: i18n.t('dash_ytd', { m: UI.monthLabel(m, true) }) + ': ' + UI.pct(DataService.ytd(m).trnPct), badge: UI.srcBadge(b.trn.src, '2') })}
          ${UI.kpi({ label: i18n.t('energy_in'), value: UI.mwh(b.aTrn) + ' <small>MWh</small>', sub: L('ថាមពលចូលតាមប្រភព', 'energy in by source'), badge: UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
        </div>` +
        UI.card({ title: L('Loss តាមផ្នែក', 'Loss by part') + ' · ' + TrnPeriod.label(m), sub: L('% នៃថាមពលចូល', '% of energy in'),
          body: UI.table([{ label: L('ផ្នែក', 'Part') }, { label: L('ក្រុម Loss', 'Loss group') }, { label: 'kWh', align: 'r' }, { label: '%', align: 'r' }, { label: i18n.t('status') }], partsRows,
            { foot: [i18n.t('total'), '', UI.num(b.trn.kwh), UI.pct(b.trn.pct), ''] }) +
            `<div class="note-line">${UI.icon('function', { cls: 'ic-inline' })} ${L('រូបមន្ត', 'Formulas')}: <span class="card-action" data-go="/setup/formulas">${i18n.t('nv_config')} › ${L('រូបមន្ត', 'Formulas')} →</span></div>`, cls: 'mb-md' }) +
        UI.card({ title: L('Loss ក្នុង GS (ត្រង់ស្វូ និង busbar)', 'Loss inside each GS (transformer and busbar)'), sub: L('Auxiliary ត្រូវដកចេញ · MWh', 'auxiliary taken out · MWh'), right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('energy_in'), align: 'r' }, { label: i18n.t('tr_loss'), align: 'r' }, { label: i18n.t('mv_loss'), align: 'r' },
            { label: i18n.t('imp22_loss'), align: 'r' }, { label: i18n.t('bus230'), align: 'r' }, { label: i18n.t('gs_loss'), align: 'r' }, { label: i18n.t('status') }], gsRows,
            { foot: [i18n.t('total'), mwh(sum('eIn')), mwh(sum('tr')), mwh(sum('mv')), mwh(sum('imp')), '', UI.pct(b.l2.pct), ''] }), cls: 'mb-md' }) +
        UI.card({ title: L('Line Loss តាមចន្លោះខ្សែ', 'Line loss by segment'), sub: L('(ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ · ភ្ជាប់ចុងទាំងពីរនៃខ្សែ', '(sending − receiving) ÷ sending · both ends of the line paired'), right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('segment') }, { label: i18n.t('from_to') }, { label: i18n.t('voltage') }, { label: i18n.t('sending'), align: 'r' },
            { label: i18n.t('receiving'), align: 'r' }, { label: 'Loss (MWh)', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], lnRows,
            { foot: [i18n.t('total'), '', '', '', '', mwh(b.l1.kwh), UI.pct(b.l1.pct), ''] }) +
            `<div class="note-line">${L('ខ្សែ 171 ជា T‑Connection៖ GS ទទួលបែងចែក GS78 និង GS KPS ដូច្នេះតម្លៃជាការប៉ាន់ស្មាន។ តម្លៃអវិជ្ជមាន ឬបាត់ បង្ហាញស្ថានភាព ហើយមិនលាក់ទេ។', 'Line 171 is a T‑Connection: the receiving end is split between GS78 and GS KPS, so the value is estimated. Negative or missing values show their status and are never hidden.')}</div>` }),
    };
  }

  /* ═══ 3. Energy in by source ══════════════════════════ */
  function _sources() {
    const m = DataService.getMonth();
    if (docMonth(m)) return _sourcesDoc(m);
    const s = TrnPeriod.sources(m);
    const colors = ['#3B82F6', '#6B7280', '#F59E0B', '#FBBF24', '#8B5CF6', '#EC4899', '#10B981', '#94A3B8'];
    const rows = s.rows.map((r, i) => [
      `<span class="dot" style="background:${colors[i]}"></span>${i18n.t(r.key)}${r.bess ? ' ' + UI.confirmBadge() : ''}`,
      r.n || '—', UI.mwh(r.kwh, 1), UI.pct(r.kwh / s.total * 100, 1), st(r.status),
    ]);
    const impRows = s.imports.map(i => [i18n.L(i.km, i.en), UI.mwh(i.kwh, 1), st(i.status)]);
    const ms = DataService.MONTHS.filter(x => x.startsWith('2026-'));

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('energy_in') + ' · ' + TrnPeriod.label(m), value: UI.mwh(s.total) + ' <small>MWh</small>', sub: L('ប្រភព 48 · BESS 6', '48 sources · 6 BESS'), badge: UI.studyBadge('6.A.1') })}
          ${UI.kpi({ label: i18n.t('src_import'), value: UI.mwh(s.rows.find(r => r.key === 'src_import').kwh, 1) + ' <small>MWh</small>', sub: 'EVN · EDL' })}
          ${UI.kpi({ label: i18n.t('src_reverse'), value: UI.mwh(s.rows.find(r => r.reverse).kwh, 1) + ' <small>MWh</small>', sub: L('រាប់ជាប្រភពចូល GS', 'counted as a source into the GS'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: 'BESS', value: UI.mwh(s.rows.find(r => r.bess).kwh, 1) + ' <small>MWh</small>', sub: L('BESS 6 ចំណុច · Net', '6 BESS points · net') })}
        </div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('pg_trn_src') + ' · ' + TrnPeriod.label(m), sub: L('ប្រភពដើមនៃ Loss បញ្ជូន គឺថាមពលដែលមកដល់អនុស្ថានីយ៍', 'The origin for transmission loss is the energy that reaches the substation'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('source') }, { label: i18n.t('n_points'), align: 'r' }, { label: 'MWh', align: 'r' }, { label: i18n.t('share'), align: 'r' }, { label: i18n.t('status') }], rows,
              { foot: [i18n.t('total'), '48 + 6', UI.mwh(s.total, 1), '100%', ''] }) })}
          <div>
            ${UI.card({ title: L('ចំណែកតាមប្រភព', 'Share by source'), body: `<div class="donut-wrap" id="src-donut"></div>`, cls: 'mb-md' })}
            ${UI.card({ title: i18n.t('src_import'), sub: L('ចំណុចតភ្ជាប់ឆ្លងព្រំដែន', 'Cross-border connection points'),
              body: UI.table([{ label: i18n.t('source') }, { label: 'MWh', align: 'r' }, { label: i18n.t('status') }], impRows) +
                `<div class="note-line">${L('ប្រភពទិន្នន័យ៖ អំណាននាឡិកាស្ទង់ប្រចាំខែ បញ្ចូលដោយដៃ។', 'Data source: monthly meter readings entered by hand.')}</div>` })}
          </div>
        </div>` +
        UI.card({ title: L('ថាមពលចូលប្រចាំខែ ឆ្នាំ ២០២៦ (MWh)', 'Monthly energy in, 2026 (MWh)'), sub: L('ទិន្នន័យគំរូតាមប្រភព', 'Sample data by source'), body: '<div id="src-bars"></div>' }),
      bind($c) {
        Chart.donut($c.querySelector('#src-donut'), s.rows.map((r, i) => ({
          label: i18n.t(r.key), pct: r.kwh / s.total * 100, color: colors[i],
          fields: [[i18n.t('energy_in'), UI.mwh(r.kwh, 1) + ' MWh'], [i18n.t('share'), UI.num(r.kwh / s.total * 100, 2) + '%']],
        })), { centerLabel: UI.mwh(s.total, 0), centerSub: 'MWh' });
        const per = ms.map(TrnData.sources);
        Chart.bar($c.querySelector('#src-bars'), s.rows.slice(0, 7).map((r, i) => ({
          label: i18n.t(r.key), color: colors[i], data: per.map(p => +(p.rows[i].kwh / 1e3).toFixed(1)),
        })), ms.map(x => UI.monthLabel(x, true)), { unit: 'MWh', stacked: true, tickFormat: v => v.toLocaleString('en-US'), pointLabels: ms.map(x => UI.monthLabel(x)) });
      },
    };
  }

  /* ═══ 4. Network changes ══════════════════════════════ */
  function _changes() {
    const m = DataService.getMonth();
    const list = TrnData.changes();
    const ms = TrnPeriod.months(m), inP = d => d && ms.includes(d.slice(0, 7));
    const rows = list.map(c => ({ cls: inP(c.date) || inP(c.until) ? 'row-hl' : '', cells: [
      c.id, c.date + (c.until ? ' → ' + c.until : ''), `<strong>${c.gs}</strong>`, chChip(c.type), UI.esc(c.obj), UI.esc(i18n.L(c.reason_km || c.reason || '', c.reason_en || c.reason || '')), UI.srcBadge(c.src, '6.A.1'),
    ] }));
    function splitBody() {
      const sp = TrnData.splitMonth(m, _chGs);
      const bar = sp.periods.map((p, i) => `<div class="split-seg split-${i % 3}" style="flex:${p.days}">
        <div class="split-lbl">${i18n.t('period')} ${i + 1} · ${p.formula}</div><div class="split-days">${p.from}–${p.to} (${p.days} ${i18n.t('days')})</div></div>`).join('');
      return `<div class="split-bar">${bar}</div>
            <div class="split-scale"><span>1</span><span>${sp.last} · 24:00</span></div>
            <div class="note-line">${sp.periods.length > 1
              ? L(`${_chGs} មាន ${sp.periods.length} រយៈពេលក្នុងខែនេះ។ ថាមពល និង Loss គណនាដាច់ដោយឡែកតាមរយៈពេល ហើយបូកជាខែ។`, `${_chGs} has ${sp.periods.length} periods this month. Energy and loss are calculated per period, then added for the month.`)
              : L(`${_chGs} គ្មានការផ្លាស់ប្តូរក្នុងខែនេះ៖ រូបមន្តតែមួយសម្រាប់ខែទាំងមូល។`, `${_chGs} has no change this month: one formula for the whole month.`)}</div>`;
    }
    const gsWith = [...new Set(list.map(c => c.gs))];

    return {
      actions: `<button class="btn btn-primary btn-sm" id="ch-add" data-need="enter:trn">${UI.icon('plus')} ${i18n.t('ch_add')}</button>`,
      html: UI.card({ title: i18n.t('pg_trn_change'), sub: L('ត្រង់ស្វូ Mobile · T‑Connection · ខ្សែកាត់ចូល GS ថ្មី · ការភ្ជាប់ខ្សែថ្មី · ការផ្លាស់ Feeder — កត់ត្រាជាមួយថ្ងៃ និងមូលហេតុ', 'Mobile transformer · T‑Connection · line cut into a new GS · new line · feeder move — recorded with a date and reason'),
          body: UI.table([{ label: 'ID' }, { label: i18n.t('ch_date') }, { label: i18n.t('gs') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('ch_obj') }, { label: i18n.t('reason') }, { label: i18n.t('source') }], rows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('ch_split') + ' · ' + UI.monthLabel(m), sub: i18n.t('ch_split_sub'),
          right: `<select class="filter-select" id="ch-gs">${gsWith.map(g => `<option ${g === _chGs ? 'selected' : ''}>${g}</option>`).join('')}</select>`,
          body: `<div id="ch-split">${splitBody()}</div>` }),
      bind($c) {
        $c.querySelector('#ch-gs').onchange = e => {
          _chGs = e.target.value;
          const split = $c.querySelector('#ch-split');
          // A shorter note must not pull the selector down at the bottom of the page.
          split.style.minHeight = split.getBoundingClientRect().height + 'px';
          split.innerHTML = splitBody();
        };
        $c.querySelector('#ch-add').onclick = _addChangeModal;
      },
    };
  }

  function _addChangeModal() {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${i18n.t('ch_add')}</div></div>
      <div class="modal-body">
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('gs')}</label><select class="form-input" id="nc-gs">${TrnData.GS.map(g => `<option>${g.code}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ប្រភេទ', 'Type')}</label><select class="form-input" id="nc-type">${['ch_mobile', 'ch_tcon', 'ch_cutin', 'ch_newline', 'ch_feeder'].map(t => `<option value="${t}">${i18n.t(t)}</option>`).join('')}</select></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('ch_obj')}</label><input class="form-input" id="nc-obj" value="TR Mobile 25 MVA"></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('ch_date')}</label><input class="form-input" type="date" id="nc-date" value="2026-10-05"></div>
          <div class="form-group"><label class="form-label">${i18n.t('ch_until')}</label><input class="form-input" type="date" id="nc-until"></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('reason')}</label><input class="form-input" id="nc-reason"></div>
        <div class="note-line">${L('ការផ្លាស់ប្តូរ និងរូបមន្តថ្មីត្រូវកត់ក្នុង Audit log។', 'The change and its new formula are written to the audit log.')}</div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const v = id => bd.querySelector(id).value;
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      if (!v('#nc-date')) return;
      TrnData.addChange({ date: v('#nc-date'), until: v('#nc-until') || null, gs: v('#nc-gs'), type: v('#nc-type'), obj: v('#nc-obj'), reason: v('#nc-reason') });
      _chGs = v('#nc-gs');
      DataService.setMonth(v('#nc-date').slice(0, 7));
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ 5. Cut-off & hand-over ══════════════════════════ */
  function _cutoff() {
    const m = DataService.getMonth();
    if (docMonth(m) && typeof TrnGsSheets !== 'undefined') return _cutoffDoc(m);
    const b = TrnPeriod.balance(m);
    const cd = TrnPeriod.cdEnergy(m);
    const rd = TrnData.readings(m);
    const fe = TrnPeriod.feederE(m);
    const incomplete = rd.filter(r => !r.complete);
    const [y, mo] = m.split('-').map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    const start = UI.isYtd() ? y + '-01' : m;
    /* billing reading day of large customers (Configuration › Thresholds › Reading days; 27 in the documents) */
    const bd = typeof TrnConf !== 'undefined' ? TrnConf.billDay(m) : 27;
    const prev = UI.monthLabel(UI.isYtd() || mo === 1 ? (y - 1) + '-12' : y + '-' + String(mo - 1).padStart(2, '0'));

    const cdRows = cd.map(c => [`<strong>${UI.esc(c.name)}</strong> ${c.src === 'study' ? UI.studyBadge('6') : UI.sampleBadge()}`, c.gs, c.kv, UI.kwh(c.month), UI.kwh(c.day27), `<span class="muted-sm">${c.diff > 0 ? '+' : ''}${UI.num(c.diff)}</span>`]);
    const rdRows = rd.map(r => ({ cls: r.complete ? '' : 'row-alert', cells: [`<strong>${r.code}</strong>`, r.meters, `${r.meters - r.offline + r.manualIn} / ${r.meters}`,
      r.complete ? st('measured') : st('missing')] }));
    const feRows = fe.map(f => ({ cls: f.agg ? 'row-agg' : '', cells: [f.agg ? i18n.t('other_feeders') : `<strong>${f.key}</strong>`, f.agg ? '' : f.gs, f.agg ? '' : f.f,
      f.pilot ? `<span class="badge badge-info">${i18n.t('pilot_set')} ${f.pilot}</span>` : '', mwh(f.kwh), st(f.status)] }));

    const cfHtml = `<span class="badge ${incomplete.length ? 'badge-warning' : 'badge-success'}">${UI.icon(incomplete.length ? 'clock' : 'check')} ${incomplete.length ? L('រង់ចាំអំណាន', 'Waiting for readings') : L('ផ្គត់ផ្គង់ដោយស្វ័យប្រវត្តិ', 'Handed over automatically')}</span>`;

    return {
      html: UI.card({ title: L('ថ្ងៃស្រង់ទិន្នន័យ ២ ដងក្នុងមួយខែ', 'Two reading dates a month'), sub: i18n.t('cut_same_lp'), cls: 'mb-md',
          body: `<div class="period-grid">
            <div class="period-box p-loss"><div class="period-h">${i18n.t('cut_loss')}</div>
              <div class="period-line"><span>1 ${UI.monthLabel(start)} 00:00</span><span class="period-track"></span><span>${last} ${UI.monthLabel(m, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Loss បញ្ជូន និងការផ្គត់ផ្គង់ថាមពល', 'used for transmission loss and the energy hand-over')}</div></div>
            <div class="period-box p-bill"><div class="period-h">${i18n.t('cut_bill', { d: bd })}</div>
              <div class="period-line"><span>${bd + 1} ${prev} 00:00</span><span class="period-track"></span><span>${bd} ${UI.monthLabel(m, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Billing អតិថិជនធំ (K‑Cement, Chip Mong) និង នាឡិកាស្ទង់មិនបញ្ជូនទិន្នន័យតាមរយៈ HES', 'used for billing large customers (K‑Cement, Chip Mong) and for meters that do not send data through HES')}</div></div>
          </div>` }) +
        `<div class="dashboard-grid-2 grid-eq">
          ${UI.card({ title: i18n.t('readings_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('readings_rule'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('meters'), align: 'r' }, { label: i18n.t('manual_entered'), align: 'r' }, { label: i18n.t('status') }], rdRows) +
              `<div class="note-line">${i18n.t('cut_same_lp')}</div>` })}
          ${UI.card({ title: i18n.t('cd_customers'), sub: L('តម្លៃពីរ ពី Load Profile ដដែល · អតិថិជនធំគិតជាថាមពលចេញ', 'Two values from the same load profile · large customers count as energy out'),
            body: UI.table([{ label: i18n.t('customers') }, { label: i18n.t('gs') }, { label: i18n.t('voltage') }, { label: i18n.t('cd_month'), align: 'r' }, { label: i18n.t('cd_day27', { d: bd }), align: 'r' }, { label: 'Δ', align: 'r' }], cdRows) })}
        </div>` +
        UI.card({ title: L('ការផ្គត់ផ្គង់ទៅនាយកដ្ឋានចែកចាយ', 'Hand-over from the Transmission Dept') + ' · ' + TrnPeriod.label(m), right: cfHtml,
          sub: incomplete.length ? `<span class="warn-txt">${i18n.t('trn_confirm_block')} (${incomplete.map(r => r.code).join(', ')})</span>` : L('អំណានគ្រប់', 'All readings in'),
          body: `<div class="handover-grid">
            <div class="handover-box"><div class="handover-h">${i18n.t('handover_b')}</div><div class="handover-v">${UI.mwh(b.B, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ចេញពីរោងចក្រ', 'out of plants')} ${UI.mwh(b.aTrn, 1)} − ${L('Loss ខ្សែ', 'line loss')} ${UI.mwh(b.l1.kwh, 2)} MWh</div>${st(b.l1.status)}</div>
            <div class="handover-box"><div class="handover-h">${i18n.t('nm_cd')}</div><div class="handover-v">${UI.mwh(b.CD, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ទៅនាយកដ្ឋានចែកចាយ (Billing)', 'to Distribution (billing)')}</div>${st('measured')}</div>
            <div class="handover-box"><div class="handover-h">${i18n.t('handover_e')}</div><div class="handover-v">${UI.mwh(b.E, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ទទួល − Loss ក្នុងអនុស្ថានីយ៍ − អតិថិជនធំ', 'received − substation loss − large customers')}</div>${st('measured')}</div>
          </div>` +
          UI.table([{ label: L('Feeder (GS + លេខ Feeder)', 'Feeder (GS + feeder no.)') }, { label: i18n.t('gs') }, { label: 'Feeder' }, { label: '' }, { label: 'MWh', align: 'r' }, { label: i18n.t('status') }], feRows) +
          `<div class="note-line">${i18n.t('feeder_key')}</div>` }),
      bind($c) {
      },
    };
  }

  /* ═══ ថ្ងៃស្រង់ទិន្នន័យ for a workbook month ═══
     readings: the GS / Solar / BESS workbooks (a Main meter with energy in the month's sheet);
     hand-over: energy out of each GS (II. Out 22 kV = energy sold), 22 kV import and auxiliary (TrnReportData);
     large customers read on day 27: not in the documents → no data. */
  let _coGs = null;
  function _cutoffDoc(m) {
    const D = TrnReportData, ms = TrnPeriod.months(m), mo = TrnPeriod.eff(m), per = TrnPeriod.label(m);
    const [y, mon] = mo.split('-').map(Number), last = new Date(Date.UTC(y, mon, 0)).getUTCDate();
    const start = UI.isYtd() ? y + '-01' : mo;
    const bd = typeof TrnConf !== 'undefined' ? TrnConf.billDay(mo) : 27;
    const prev = UI.monthLabel(UI.isYtd() || mon === 1 ? (y - 1) + '-12' : y + '-' + String(mon - 1).padStart(2, '0'));
    const col = (row, off) => ms.reduce((t, x) => { const v = row[+x.slice(5) - 1 + off]; return Number.isFinite(v) ? (t == null ? 0 : t) + v : t; }, null);
    const tot = arr => ms.reduce((t, x) => t + (arr[+x.slice(5) - 1] || 0), 0);
    const TYPE = { gs: 'GS', solar: 'Solar', bess: 'BESS' };
    /* readings of the month: Main meters of each site with energy in the sheet */
    const E = (TrnGsSheets.E[mo] || {});
    const rd = TrnGsSheets.GS.map(g => {
      const met = g.bays.filter(b => b.m && b.kind !== 'spare'), got = met.filter(b => (E[g.code] || {})[b.bay]);
      return { g, n: met.length, ok: got.length, complete: met.length > 0 && got.length === met.length, sheet: !!E[g.code] };
    }).filter(r => r.n);
    const done = rd.filter(r => r.complete).length;
    const rdRows = rd.sort((a, b) => a.complete - b.complete).map(r => ({ cls: r.complete ? '' : 'row-alert', cells: [
      `<strong>${UI.esc(r.g.code)}</strong> <span class="muted-sm">${UI.esc(r.g.name)}</span>`, TYPE[r.g.type], r.n, `${r.ok} / ${r.n}`,
      r.complete ? st('doc') : r.sheet ? st('partial') : st('missing')] }));
    /* hand-over: energy out of each GS */
    const out = D.out.map(r => ({ name: String(r[0]).replace(/\s+/g, ' ').trim(), kwh: col(r, 1) })).filter(r => r.kwh);
    const outT = tot(D.outTotal), impT = tot(D.impTotal), auxT = tot(D.auxTotal);
    const outRows = out.sort((a, b) => b.kwh - a.kwh).map(r => [`<strong>${UI.esc(r.name)}</strong>`, mwh(r.kwh), UI.pct(r.kwh / outT * 100, 2), st('doc')]);
    /* 22 kV feeders of one GS, from its workbook */
    const gsList = TrnGsSheets.GS.filter(g => g.type === 'gs' && g.bays.some(b => b.kind === 'feeder'));
    if (!gsList.some(g => g.code === _coGs)) _coGs = gsList[0] && gsList[0].code;
    const feBody = () => {
      const g = gsList.find(x => x.code === _coGs);
      if (!g) return `<div class="empty-cell">${UI.noData()}</div>`;
      const ee = E[g.code] || {};
      const rows = g.bays.filter(b => b.kind === 'feeder').map(b => { const e = ee[b.bay]; return [`<strong>${UI.esc(b.bay)}</strong>`, UI.esc(b.desc || '—'), (b.kv || 22) + ' kV',
        e ? UI.num(e[0]) : UI.noData(), e ? UI.num(e[1]) : UI.noData(), e ? st('doc') : st('missing')]; });
      return UI.table([{ label: 'Feeder' }, { label: L('បរិយាយ', 'Description') }, { label: 'kV' }, { label: '1.8.0 (kWh)', align: 'r' }, { label: '2.8.0 (kWh)', align: 'r' }, { label: i18n.t('status') }], rows) +
        `<div class="note-line">${L('ថាមពលនាឡិកាស្ទង់ Main ពីសៀវភៅ ', 'Main meter energy from the workbook ')}${UI.esc(g.file)} · ${UI.monthLabel(mo)}</div>`;
    };
    return {
      html: UI.card({ title: L('ថ្ងៃស្រង់ទិន្នន័យ ២ ដងក្នុងមួយខែ', 'Two reading dates a month'), sub: L('តាមកំណត់ហេតុ ១៨-១១-២០២៦', 'From the minutes of 18-11-2026'), cls: 'mb-md',
          body: `<div class="period-grid">
            <div class="period-box p-loss"><div class="period-h">${i18n.t('cut_loss')}</div>
              <div class="period-line"><span>1 ${UI.monthLabel(start)} 00:00</span><span class="period-track"></span><span>${last} ${UI.monthLabel(mo, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Loss បញ្ជូន និងការផ្គត់ផ្គង់ថាមពល', 'used for transmission loss and the energy hand-over')}</div></div>
            <div class="period-box p-bill"><div class="period-h">${i18n.t('cut_bill', { d: bd })}</div>
              <div class="period-line"><span>${bd + 1} ${prev} 00:00</span><span class="period-track"></span><span>${bd} ${UI.monthLabel(mo, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Billing អតិថិជនធំ និង នាឡិកាស្ទង់មិនបញ្ជូនទិន្នន័យតាមរយៈ HES', 'used for billing large customers and for meters that do not send data through HES')}</div></div>
          </div>` }) +
        UI.card({ title: L('ការផ្គត់ផ្គង់ទៅនាយកដ្ឋានចែកចាយ', 'Hand-over to the Distribution Dept') + ' · ' + per, sub: L('ថាមពលចេញពី GS (II. 22 kV ចេញ) · ពីឯកសារ', 'Energy out of each GS (II. 22 kV out) · from the workbook'), cls: 'mb-md',
          body: `<div class="handover-grid">
            <div class="handover-box"><div class="handover-h">${L('ថាមពលចេញពី GS (ផ្គត់ផ្គង់)', 'Energy out of the GS (handed over)')}</div><div class="handover-v">${UI.mwh(outT, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ស្មើថាមពលលក់ក្នុង Monthly Loss', 'equals energy sold in Monthly Loss')}</div>${st('doc')}</div>
            <div class="handover-box"><div class="handover-h">${L('នាំចូល 22 kV (Solar ភ្ជាប់ 22 kV)', '22 kV import (solar on 22 kV)')}</div><div class="handover-v">${UI.mwh(impT, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ថាមពលចូល GS ពីខ្សែ 22 kV', 'energy into the GS from 22 kV')}</div>${st('doc')}</div>
            <div class="handover-box"><div class="handover-h">${L('ថាមពលប្រើក្នុង GS', 'Auxiliary')}</div><div class="handover-v">${UI.mwh(auxT, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ដកចេញពីការផ្គត់ផ្គង់', 'taken out of the hand-over')}</div>${st('doc')}</div>
          </div>` +
          UI.table([{ label: i18n.t('gs') }, { label: 'MWh', align: 'r' }, { label: i18n.t('share'), align: 'r' }, { label: i18n.t('status') }], outRows, { foot: [i18n.t('total'), mwh(outT), '100%', ''] }) }) +
        `<div class="dashboard-grid-2 grid-eq">
          ${UI.card({ title: i18n.t('readings_title') + ' · ' + UI.monthLabel(mo), sub: L('GS ' + done + ' / ' + rd.length + ' មានអំណានគ្រប់ · ពីសៀវភៅ GS, Solar, BESS', done + ' / ' + rd.length + ' sites with all readings · from the GS, Solar and BESS workbooks'),
            body: UI.table([{ label: L('ទីតាំង', 'Site') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('meters'), align: 'r' }, { label: L('មានអំណាន', 'Read'), align: 'r' }, { label: i18n.t('status') }], rdRows) })}
          ${UI.card({ title: i18n.t('cd_customers'), sub: i18n.t('cd_day27', { d: bd }),
            body: `<div class="empty-cell">${UI.noData()} · ${L('ឯកសារនាយកដ្ឋានបញ្ជូនមិនមានតួលេខអតិថិជនធំដែលស្រង់នៅថ្ងៃទី ' + bd + ' ទេ។ សូមស្នើពីនាយកដ្ឋាន។', 'The Transmission workbooks have no figures for large customers read on day ' + bd + '. Ask the department.')}</div>` })}
        </div>` +
        UI.card({ title: L('Feeder 22 kV ក្នុង GS', '22 kV feeders of a GS') + ' · ' + UI.monthLabel(mo),
          right: `<select class="filter-select" id="co-gs" aria-label="GS">${gsList.map(g => `<option value="${g.code}"${g.code === _coGs ? ' selected' : ''}>${UI.esc(g.code + ' · ' + g.name)}</option>`).join('')}</select>`,
          body: `<div id="co-fe">${feBody()}</div>` }),
      bind($c) {
        const s = $c.querySelector('#co-gs');
        if (s) s.onchange = e => { _coGs = e.target.value; $c.querySelector('#co-fe').innerHTML = feBody(); };
      },
    };
  }

  /* ═══ 6. Single line diagram ══════════════════════════ */
  let sldView = 'network';
  const sldReference = encodeURI('Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន/ប្លង់បណ្តាញជាតិ(GS).pdf');
  const sldVoltage = kv => `<span class="sld-key"><i style="--sld-voltage:${TrnGrid.KV[kv]}"></i>${kv} kV</span>`;
  const sldEnergy = value => Number.isFinite(value) ? UI.mwh(value, 1) + ' MWh' : '—';
  const sldDirection = dir => dir === 'in' ? L('ចូល', 'Incoming') : dir === 'out' ? L('ចេញ', 'Outgoing') : dir === 'spare' ? L('បម្រុង', 'Spare') : '—';
  /* each card is its own button (hover marks that card only); inside the balance popup they are plain (click = false) */
  const _sldStats = (gx, out, click = true) => `<div class="sld-ref-stats"${click ? ' data-sld-stats' : ''}>${[
    [L('ថាមពលចូល GS', 'Energy into the GS'), sldEnergy(gx.eIn)],
    [L('ចេញតាមខ្សែបញ្ជូន', 'Out on lines'), sldEnergy(out)],
    [L('ការបាត់បង់ត្រង់ស្វូ', 'Transformer loss'), sldEnergy(gx.tr)],
    [i18n.t('gs_loss'), UI.pct(gx.pct, 2)],
  ].map(([k, v]) => click
    ? `<button type="button" class="sld-ref-stat" data-sld-stat aria-haspopup="dialog" title="${UI.esc(L('ចុចដើម្បីមើលលទ្ធផល Balance', 'Select to see the balance results'))}"><span>${k}</span><b>${v}</b></button>`
    : `<div class="sld-ref-stat"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;

  /* CT, VT and Main/Backup meters of the matching bay in the master data (one exact match only). */
  function _sldBayFields(code, kv, id, m) {
    const site = TrnSite.sites().find(x => x.code.replace(/^GS0+/i, 'GS') === code.replace(/^GS0+/i, 'GS'));
    const candidates = site && typeof kv === 'number' ? TrnSite.baysOf(site.id).filter(bay =>
      bay.kv === kv && (!bay.energized || bay.energized <= SetupData.monthEnd(m)) &&
      bay.bay.replace(/^(?:Line|CB)\s*/i, '').trim().toUpperCase() === String(id).toUpperCase()) : [];
    const bay = candidates.length === 1 ? candidates[0] : null;
    if (!bay) return [];
    const meters = TrnMeter.byBay(bay.id);
    return [['CT', bay.ct || '—'], ['VT', bay.vt || '—'],
      ...['Main', 'Backup'].map(role => [role, meters.filter(meter => meter.role === role).map(meter => meter.serial).join(', ') || '—'])];
  }

  function _sldGroups(d) {
    return [
      ['230 kV', 230, d.lines230], ['TR 230/115 kV', '230/115', d.trs], ['115 kV', 115, d.lines115],
      ['TR 115/22 kV', '115/22', d.tr22], [L('ចូល 22 kV', 'Incoming 22 kV'), 22, d.inc22, 'in'],
      ['Feeder 22 kV', 22, d.out22, 'out'], ['Auxiliary', 22, d.aux, 'out'],
    ];
  }

  function _sldPointDetail(point, group, kv, dir, d, trigger) {
    const status = point.st === 'missing' || (point.v == null && dir !== 'spare') ? 'missing' : point.st === 'estimated' ? 'estimated' : null;
    const line = [115, 230].includes(kv)
      ? TrnPeriod.lineLoss(d.month).find(x => !x.agg && x.id === point.id && x.kv === kv && [x.from, x.to].includes(d.code))
      : null;
    const fields = [
      [L('ក្រុម', 'Group'), group],
      [i18n.t('voltage'), kv + ' kV'],
      [L('ទិសថាមពល', 'Flow direction'), point.mva ? String(kv).replace('/', ' → ') + ' kV' : sldDirection(dir)],
    ];
    if (line) fields.push([L('ពី GS', 'Sending end'), line.from], [L('ទៅ GS', 'Receiving end'), line.to]);
    else if (point.label || point.ipp) fields.push([L('ភ្ជាប់ទៅ', 'Connected to'), point.label || point.ipp]);
    if (point.mva) fields.push([L('ទំហំត្រង់ស្វូ', 'Transformer capacity'), point.mva + ' MVA']);
    if (point.reg || line?.reg) fields.push([i18n.t('register'), point.reg || line.reg]);
    fields.push(..._sldBayFields(d.code, kv, point.id, d.month));
    const kpis = [{ label: L('ថាមពលលើប្លង់', 'Energy on diagram'), value: sldEnergy(status === 'missing' ? null : point.v) }];
    if (point.mva && Number.isFinite(point.v)) {
      /* the GS transformer loss is shared over its transformers by the energy each one carries */
      const through = [...d.trs, ...d.tr22].reduce((sum, x) => sum + (Number.isFinite(x.v) ? x.v : 0), 0);
      const rate = through > 0 && Number.isFinite(d.gx.tr) ? Math.max(0, d.gx.tr) / through : 0;
      kpis.splice(0, 1,
        { label: L('ថាមពលចូល (ខាងតង់ស្យុងខ្ពស់)', 'Energy in (HV side)'), value: sldEnergy(point.v) },
        { label: L('ថាមពលចេញ (ខាងតង់ស្យុងទាប)', 'Energy out (LV side)'), value: sldEnergy(point.v * (1 - rate)) },
        { label: L('ការបាត់បង់ត្រង់ស្វូ', 'Transformer loss'), value: UI.pct(rate * 100, 2) + ' · ' + sldEnergy(point.v * rate), color: '#EF4444' });
    } else if (Number.isFinite(point.v) && status !== 'missing' && d.gx.eIn > 0) {
      kpis.push({ label: L('ចំណែកនៃថាមពលចូល GS', 'Share of the GS energy in'), value: UI.pct(point.v / d.gx.eIn * 100, 1) });
    }
    /* Only the loss % comes from the line-loss table; sent and received follow the energy on this diagram. */
    if (line && Number.isFinite(line.pct) && Number.isFinite(point.v) && status !== 'missing') {
      const rate = line.pct / 100;
      const send = dir === 'in' ? point.v / (1 - rate) : point.v, recv = dir === 'in' ? point.v : point.v * (1 - rate);
      kpis.push(
        { label: L('ថាមពលផ្ញើ', 'Energy sent'), value: sldEnergy(send) },
        { label: L('ថាមពលទទួល', 'Energy received'), value: sldEnergy(recv) },
        { label: 'Line Loss', value: UI.pct(line.pct, 2) + ' · ' + sldEnergy(send - recv), color: '#EF4444' });
    } else if (line) kpis.push({ label: 'Line Loss', value: '—' });
    UI.detailModal({
      id: UI.esc(point.id), sub: UI.esc(d.code + ' · ' + TrnPeriod.label(d.month)), trigger,
      badge: (status ? st(status) : dir === 'spare' ? '<span class="badge badge-neutral">' + sldDirection(dir) + '</span>' : '') + ' ' + UI.sampleBadge(),
      kpis, fields,
    });
  }

  function _sldBindStats(root, d) {
    if (!d) return;
    root.querySelectorAll('[data-sld-stats] [data-sld-stat]').forEach(card => { card.onclick = () => _sldBalanceDetail(d, card); });
  }

  function _sldBalanceDetail(d, trigger) {
    const gx = d.gx;
    UI.detailModal({
      id: UI.esc(L('លទ្ធផល Balance', 'Balance results')), sub: UI.esc(d.code + ' · ' + TrnPeriod.label(d.month)), trigger,
      badge: (gx.bus230 < 0 ? st('missing') : '') + ' ' + UI.sampleBadge(),
      kpis: [
        { label: i18n.t('energy_in'), value: sldEnergy(gx.eIn) },
        { label: i18n.t('bus230'), value: sldEnergy(gx.bus230), color: gx.bus230 < 0 ? '#EF4444' : '' },
        { label: i18n.t('tr_loss'), value: sldEnergy(gx.tr) },
        { label: i18n.t('mv_loss'), value: sldEnergy(gx.mv) },
        { label: L('ចូល 22 kV', 'Import 22 kV'), value: sldEnergy(gx.imp) },
        { label: i18n.t('gs_loss'), value: UI.pct(gx.pct, 2) + ' · ' + sldEnergy(gx.loss), color: '#EF4444' },
      ],
      insight: gx.bus230 < 0 ? { level: 'warning', text: L('Balance Busbar 230 kV អវិជ្ជមាន · សូមពិនិត្យអំណាននាឡិកាស្ទង់នៅ Busbar', 'Negative 230 kV busbar balance · check the busbar meter readings') } : null,
    });
  }

  /* ═══ SLD of one GS, drawn from its workbook («1. ALL GS METERING», TrnGsSheets):
     one busbar per kV, every feeder with its breaker, description, far GS and the Main meter energy of the month ═══ */
  let _sldGs = 'GS5';
  const _gsNo = b => String(b || '').replace(/^(line|cb|tr)\s*\.?\s*/i, '').trim();
  function _gsSheet(code) { return typeof TrnGsSheets !== 'undefined' ? TrnGsSheets.GS.find(g => g.code === code) : null; }
  function _gsMonth(code, m) {
    const have = TrnGsSheets.MONTHS.filter(x => TrnGsSheets.E[x] && TrnGsSheets.E[x][code]);
    const le = have.filter(x => x <= m);
    return le.length ? le[le.length - 1] : have[have.length - 1] || null;
  }
  /* a line written without «From/To»: the far GS sheet says it for the same feeder number */
  function _gsDir(g, b) {
    if (b.dir || b.kind !== 'line' || !b.far) return b.dir;
    const f = _gsSheet(b.far); if (!f) return '';
    const o = f.bays.find(x => x.kind === 'line' && _gsNo(x.bay) === _gsNo(b.bay) && x.far === g.code && x.dir);
    return o ? (o.dir === 'in' ? 'out' : 'in') : '';
  }
  function _gsSldView(m, toolbar, pdfLink, bindToolbar) {
    const all = TrnGsSheets.GS;
    if (!_gsSheet(_sldGs)) _sldGs = all[0].code;
    const g = _gsSheet(_sldGs), mo = _gsMonth(g.code, m), E = (mo && TrnGsSheets.E[mo][g.code]) || {};
    const sel = `<select class="filter-select" id="sld-gs2" aria-label="GS">${[['gs', 'GS'], ['solar', 'Solar'], ['bess', 'BESS']].map(([t, lb]) => { const xs = all.filter(x => (x.type || 'gs') === t); return xs.length ? `<optgroup label="${lb} (${xs.length})">${xs.map(x => `<option value="${x.code}"${x.code === g.code ? ' selected' : ''}>${UI.esc(x.code + (x.name && x.name !== x.code.slice(2) ? ' · ' + x.name : ''))}</option>`).join('')}</optgroup>` : ''; }).join('')}</select>`;
    const KIND = { line: L('ខ្សែបញ្ជូន', 'Line'), tr: L('ត្រង់ស្វូ', 'Transformer'), feeder: 'Feeder', cap: L('Capacitor', 'Capacitor'), aux: L('ថាមពលប្រើក្នុង GS', 'Auxiliary'), spare: L('បម្រុង', 'Spare') };
    const val = b => { const e = E[b.bay]; return e ? Math.max(e[0] || 0, e[1] || 0) : null; };
    const bays = g.bays.map(b => Object.assign({}, b, { dir: _gsDir(g, b), v: val(b) }));
    const kvs = [...new Set(bays.map(b => b.kv || 22))].sort((a, b) => b - a);
    const rows = kvs.map(kv => ({ kv, up: bays.filter(b => (b.kv || 22) === kv && (b.kind === 'line' || b.kind === 'spare')), dn: bays.filter(b => (b.kv || 22) === kv && !(b.kind === 'line' || b.kind === 'spare')) }));
    const STEP = 104, X0 = 120, RH = 310;
    const W = X0 + Math.max(4, ...rows.map(r => Math.max(r.up.length, r.dn.length))) * STEP + 30, H = rows.length * RH + 10;
    const mwh = v => v == null ? '—' : !v ? '0' : UI.num(v / 1000, v >= 1e7 ? 0 : 1);
    const short = t => { t = String(t || ''); return t.length > 16 ? t.slice(0, 15) + '…' : t; };
    let svg = '', idx = 0;
    const list = [];
    rows.forEach((r, ri) => {
      const top = ri * RH + 10, by = top + 112, c = TrnGrid.KV[r.kv] || '#64748B';
      const n = Math.max(r.up.length, r.dn.length, 1);
      svg += `<g style="--sld-voltage:${c}"><line class="sld-bus" x1="${X0 - 70}" y1="${by}" x2="${X0 + n * STEP - 40}" y2="${by}"/><text class="sld-bus-lbl" x="${X0 - 70}" y="${by - 10}">${r.kv} kV</text></g>`;
      const bay = (b, i, up) => {
        const x = X0 + i * STEP, y1 = up ? top + 30 : by + 118, mid = up ? (by + y1) / 2 + 8 : by + 34, k = idx++;
        list.push(b);
        const flowUp = up ? b.dir === 'out' : true, showFlow = b.v > 0 && (!up || b.dir);
        const path = flowUp ? `M${x} ${by}V${y1}` : `M${x} ${y1}V${by}`;
        const sym = b.kind === 'tr' ? `<circle class="sld-tr" cx="${x}" cy="${by + 66}" r="9"/><circle class="sld-tr" cx="${x}" cy="${by + 79}" r="9"/>`
          : b.kind === 'cap' ? `<path class="sld-wire" d="M${x - 9} ${by + 70}h18M${x - 9} ${by + 76}h18"/>` : '';
        const tag = up ? (b.far || short(b.desc)) : short(b.desc);
        return `<g class="sld-point${b.kind === 'spare' || !b.v ? ' sld-inactive' : ''}" data-gs-bay="${k}" tabindex="0" role="button" aria-haspopup="dialog"
          data-srch-item="${UI.esc([g.code, b.bay, b.desc, b.far, r.kv + ' kV'].join(' '))}" style="--sld-voltage:${c}">
          <title>${UI.esc(b.bay + ' · ' + b.desc + (b.v != null ? ' · ' + mwh(b.v) + ' MWh' : ''))}</title>
          <path class="sld-wire" d="M${x} ${by}V${y1}"/>${showFlow ? `<path class="sld-flow" d="${path}"/>` : ''}
          <rect class="sld-brk" x="${x - 8}" y="${mid - 8}" width="16" height="16" rx="2"/>${sym}
          <path class="sld-hit" d="M${x} ${by}V${y1}"/>
          <text class="sld-id" x="${x}" y="${up ? top + 20 : by + 134}" text-anchor="middle">${UI.esc(_gsNo(b.bay))}</text>
          <text class="sld-sub" x="${x}" y="${up ? top + 8 : by + 147}" text-anchor="middle">${UI.esc(short(tag))}</text>
          <text class="sld-val" x="${x + 12}" y="${up ? top + 52 : by + 104}">${mwh(b.v)}</text></g>`;
      };
      r.up.forEach((b, i) => { svg += bay(b, i, true); });
      r.dn.forEach((b, i) => { svg += bay(b, i, false); });
    });
    const sum = f => bays.filter(f).reduce((t, b) => t + (b.v || 0), 0);
    const lin = sum(b => b.kind === 'line' && b.dir === 'in'), lout = sum(b => b.kind === 'line' && b.dir === 'out'), fd = sum(b => b.kind === 'feeder' && (b.kv || 22) < 115);
    const st = mo ? UI.monthLabel(mo) : '';
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">
      ${UI.kpi({ icon: 'feeder', status: st, label: L('ទ្វារចរន្ត', 'Feeders'), value: bays.length, sub: rows.map(r => r.kv + ' kV').join(' · ') })}
      ${UI.kpi({ icon: 'arrow-right', status: st, label: L('ខ្សែចូល (MWh)', 'Lines in (MWh)'), value: mwh(lin), sub: bays.filter(b => b.kind === 'line' && b.dir === 'in').length + ' ' + L('ខ្សែ', 'lines') })}
      ${UI.kpi({ icon: 'arrow-left-right', status: st, label: L('ខ្សែចេញ (MWh)', 'Lines out (MWh)'), value: mwh(lout), sub: bays.filter(b => b.kind === 'line' && b.dir === 'out').length + ' ' + L('ខ្សែ', 'lines') })}
      ${UI.kpi({ icon: 'zap', status: st, label: L('Feeder 22 kV (MWh)', '22 kV feeders (MWh)'), value: mwh(fd), sub: bays.filter(b => b.kind === 'feeder').length + ' feeder' })}
    </div>`;
    return {
      toolbar: toolbar + sel, actions: pdfLink,
      html: kpis + UI.card({ title: L('ប្លង់ខ្សែតែមួយ', 'Single line diagram') + ' · ' + UI.esc(g.code + (g.name && g.name !== g.code.slice(2) ? ' ' + g.name : '')), sub: mo ? UI.monthLabel(mo) : '',
        body: `<div class="sld-legend">${kvs.map(sldVoltage).join('')}<span class="muted-sm">MWh · ${L('ចុចលើទ្វារចរន្តដើម្បីមើលលម្អិត', 'Select a feeder to see details')}</span></div>
          <div class="sld-wrap" tabindex="0" role="region"><svg class="sld-svg" viewBox="0 0 ${W} ${H}" style="min-width:${W}px">${svg}</svg></div>` }),
      onExport(kind) {
        if (kind === 'pdf') return false;
        return TrnPeriod.download(kind, 'trn_sld_' + g.code, ['GS', 'kV', L('ទ្វារចរន្ត', 'Feeder'), L('ប្រភេទ', 'Kind'), L('បរិយាយ', 'Description'), L('GS ម្ខាងទៀត', 'Far GS'), L('ទិស', 'Direction'), 'Main', 'kWh 1.8.0', 'kWh 2.8.0'],
          bays.map(b => [g.code, b.kv || '', b.bay, KIND[b.kind] || b.kind, b.desc, b.far, sldDirection(b.dir), b.m, (E[b.bay] || [])[0] ?? '', (E[b.bay] || [])[1] ?? '']));
      },
      bind(root) {
        bindToolbar(root);
        const s2 = root.querySelector('#sld-gs2'); if (s2) s2.onchange = e => { _sldGs = e.target.value; Router.reload(); };
        const open = ev => { const p = ev.target.closest('[data-gs-bay]'); if (!p) return; const b = list[+p.dataset.gsBay], e = E[b.bay] || [];
          root.querySelector('.sld-active')?.classList.remove('sld-active'); p.classList.add('sld-active');
          UI.detailModal({ id: UI.esc(g.code + ' · ' + b.bay), sub: UI.esc(b.desc), trigger: p, fields: [
            [L('ប្រភេទ', 'Kind'), KIND[b.kind] || b.kind], ['kV', b.kv || '—'], [L('បរិយាយ', 'Description'), b.desc || '—'],
            ...(b.kind === 'line' ? [[L('GS ម្ខាងទៀត', 'Far GS'), b.far || '—'], [L('ទិស', 'Direction'), sldDirection(b.dir)]] : []),
            ['Main', b.m || '—'], ['Backup', b.b || '—'], ['CT', b.ct || '—'], ['VT', b.vt || '—'],
            ['kWh 1.8.0', e[0] != null ? UI.num(e[0]) : '—'], ['kWh 2.8.0', e[1] != null ? UI.num(e[1]) : '—'], [L('ខែ', 'Month'), mo ? UI.monthLabel(mo) : '—'],
          ] }); };
        const svgEl = root.querySelector('.sld-svg');
        svgEl.addEventListener('click', open);
        svgEl.addEventListener('keydown', ev => { if (['Enter', ' '].includes(ev.key) && ev.target.matches('[data-gs-bay]')) { ev.preventDefault(); open(ev); } });
      },
    };
  }

  function _sld() {
    const m = DataService.getMonth();
    const toolbar = `<div class="view-switcher" aria-label="${i18n.t('pg_trn_sld')}">
      ${[['network', L('ផែនទីបណ្តាញ', 'Network map')], ['gs', L('ប្លង់ GS', 'GS diagram')]].map(([view, label]) =>
        `<button type="button" class="view-btn${sldView === view ? ' active' : ''}" data-sld-view="${view}" aria-pressed="${sldView === view}">${label}</button>`).join('')}
      </div>`;
    const pdfLink = `<a class="btn btn-ghost btn-sm" href="${sldReference}" target="_blank" rel="noopener">${UI.icon('file-text')} ${L('ប្លង់បណ្តាញជាតិ', 'National grid drawing')}</a>`;
    const bind = root => {
      root.querySelectorAll('[data-sld-view]').forEach(button => button.onclick = () => {
        if (button.dataset.sldView === sldView) return;
        sldView = button.dataset.sldView;
        Router.reload();
      });
      const station = root.querySelector('#sld-gs');
      if (station) station.onchange = event => { _gs = event.target.value; Router.reload(); };
    };
    /* the national network map is on the Transmission dashboard; this page is the diagram inside one GS */
    if (typeof TrnGsSheets !== 'undefined') {
      if (window._trnSldGs) { _sldGs = window._trnSldGs; window._trnSldGs = ''; }
      return _gsSldView(m, '', pdfLink, bind);
    }
    if (sldView !== 'network' && !DataService.hasSampleMonth(m)) {
      const message = L('គ្មានទិន្នន័យសម្រាប់ខែដែលបានជ្រើស', 'No data for the selected month');
      return {
        toolbar, actions: pdfLink, bind,
        html: UI.card({ title: message, sub: TrnPeriod.label(m), cls: 'period-empty' }),
        onExport() { Toast.show(message, 'info'); return true; },
      };
    }
    if (sldView === 'network') {
      return {
        toolbar, actions: pdfLink, html: TrnGrid.html(m),
        onExport(kind) {
          if (kind === 'pdf') return false;
          const visible = new Set([...document.querySelectorAll('[data-tg-line]:not(.srch-hide):not(.dim)')].map(el => el.dataset.tgLine));
          const rows = TrnGrid.model(m).edges.filter(edge => visible.has(edge.id)).map(edge =>
            [edge.from, edge.to, edge.lines.join(', '), edge.kv, edge.send, edge.loss, edge.pct]);
          return TrnPeriod.download(kind, 'trn_sld_national', [L('ពី', 'From'), L('ទៅ', 'To'), 'Line', 'kV', 'MWh', 'Loss MWh', 'Loss %'], rows);
        },
        bind(root) {
          bind(root);
          TrnGrid.start(root, m);
          root.querySelector('.gg-card').classList.add('is-in');
        },
      };
    }
    const gsList = TrnData.GS.map(g => g.code);
    const sel = `<select class="filter-select" id="sld-gs" aria-label="${i18n.t('gs')}">${gsList.map(g => `<option ${g === _gs ? 'selected' : ''}>${g}</option>`).join('')}</select>`;
    if (_gs !== 'GS05') {
      return {
        toolbar: toolbar + sel, actions: pdfLink,
        html: UI.card({ title: i18n.t('pg_trn_sld') + ' · ' + _gs,
          body: `<div class="next-step"><div class="next-step-icon">${UI.icon('ruler', { size: 40 })}</div><div class="next-step-title">${i18n.t('sld_other')}</div>
            <div class="next-step-desc">${L('ប្លង់នឹងបង្ហាញ ពេល GS នេះត្រូវបានបញ្ចូលក្នុងការភ្ជាប់បណ្តាញ។', 'The diagram appears once this GS is entered in the network links.')}</div></div>` }),
        onExport(kind) { if (kind === 'pdf') return false; Toast.show(i18n.t('sld_other'), 'info'); return true; },
        bind,
      };
    }
    const d = TrnPeriod.sld(m);
    const groups = _sldGroups(d);
    return {
      toolbar: toolbar + sel, actions: pdfLink,
      html: UI.card({ title: i18n.t('sld_title') + ' · ' + TrnPeriod.label(m), sub: i18n.t('sld_sub'), right: UI.confirmBadge() + UI.sampleBadge(),
        body: `${_sldStats(d.gx, [...d.lines230, ...d.lines115].reduce((sum, x) => sum + (x.dir === 'out' && Number.isFinite(x.v) ? x.v : 0), 0), false)}
          <div class="sld-legend">${[230, 115, 22].map(sldVoltage).join('')}
          <span class="muted-sm">${L('ថាមពលគិតជា MWh · ចំណុចផ្លាស់ទីបង្ហាញទិសថាមពល', 'Energy in MWh · moving dots show the energy flow')}</span>
          <span class="muted-sm">${L('ចុចលើខ្សែ ឬឧបករណ៍ដើម្បីមើលលម្អិត', 'Select a line or device to see details')}</span></div>
          <div class="sld-wrap" tabindex="0" role="region" aria-label="${i18n.t('sld_title')}">${_sldSvg(d)}</div>` }),
      /* Export: every point of the diagram with its energy for the period (MWh) */
      onExport(kind) {
        const n = v => v == null ? '' : Math.round(v / 10) / 100;
        const points = new Set([...document.querySelectorAll('.sld-svg [data-sld-point]:not(.srch-hide)')].map(el => el.dataset.sldPoint));
        const rows = groups.flatMap(([group, , list, dir]) => list.filter(x => points.has(x.id)).map(x =>
          [d.code, group, x.id, x.label || x.ipp || (x.mva ? x.mva + ' MVA' : ''), sldDirection(x.dir || dir), x.st === 'missing' ? '' : n(x.v), x.st || x.reg || '']));
        return TrnPeriod.download(kind, 'trn_sld_' + d.code, ['GS', L('ផ្នែក', 'Part'), L('ចំណុច', 'Point'), L('ព័ត៌មាន', 'Detail'), L('ទិស', 'Direction'), 'MWh', L('ស្ថានភាព', 'Status')], rows);
      },
      bind(root) {
        bind(root);
        _sldBindStats(root, d);
        const diagram = root.querySelector('.sld-svg');
        const open = event => {
          const point = event.target.closest('[data-sld-point], [data-sld-balance]');
          if (!point) return;
          diagram.querySelector('.sld-active')?.classList.remove('sld-active');
          point.classList.add('sld-active');
          if (point.matches('[data-sld-balance]')) return _sldBalanceDetail(d, point);
          const [group, kv, list, dir] = groups[+point.dataset.sldGroup];
          const item = list.find(x => x.id === point.dataset.sldPoint);
          if (item) _sldPointDetail(item, group, kv, item.dir || dir, d, point);
        };
        diagram.addEventListener('click', open);
        diagram.addEventListener('keydown', event => {
          if (!event.target.matches('[data-sld-point], [data-sld-balance]') || !['Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          open(event);
        });
      },
    };
  }

  function _sldSvg(d) {
    const W = 1120, H = 600;
    const col = st => st === 'missing' ? 'var(--c-error)' : st === 'estimated' ? 'var(--c-warning)' : 'var(--c-success)';
    const val = (v, st) => st === 'missing' || !Number.isFinite(v) ? '—' : UI.num(v / 1000, 1);
    const voltages = [230, 230, 115, 115, 22, 22, 22];
    const max = Math.max(..._sldGroups(d).flatMap(([, , list]) => list.map(x => Number.isFinite(x.v) ? x.v : 0))) || 1;
    const speed = v => (1.9 - 1.3 * Math.min(1, v / max)).toFixed(2) + 's';
    let g = '';
    const bus = (x1, x2, y, kv) => {
      g += `<g style="--sld-voltage:${TrnGrid.KV[kv]}">
        <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="sld-bus"/>
        <text x="${x1 - 12}" y="${y + 4}" text-anchor="end" class="sld-bus-lbl">${kv} kV</text></g>`;
    };
    const pointGroup = (id, group, note, extraClass = '') => {
      const label = [id, note].filter(Boolean).join(' · ');
      return `<g class="sld-point ${extraClass}" data-srch-item="${UI.esc(d.code + ' ' + label)}" data-sld-point="${UI.esc(id)}"
        data-sld-group="${group}" style="--sld-voltage:${TrnGrid.KV[voltages[group]]}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="${UI.esc(label)}">
        <title>${UI.esc(label)}</title>`;
    };
    const bay = (x, y1, y2, id, sub, v, st, dir, labelAbove, group, key = id) => {
      const spare = st === 'spare', missing = st === 'missing' || (!spare && !Number.isFinite(v));
      g += pointGroup(key, group, sub, spare || missing ? 'sld-inactive' : '');
      g += `<path d="M${x} ${y1}V${y2}" class="sld-wire"/><path d="M${x} ${y1}V${y2}" class="sld-hit"/>`;
      if (!spare && !missing && v !== 0 && (dir === 'in' || dir === 'out')) {
        const forward = (dir === 'in') === labelAbove;
        g += `<path d="M${x} ${forward ? y1 : y2}V${forward ? y2 : y1}" class="sld-flow" style="animation-duration:${speed(v)}"/>`;
      }
      g += `<rect x="${x - 6}" y="${(y1 + y2) / 2 - 6}" width="12" height="12" class="sld-brk"/>`;
      const ty = labelAbove ? Math.min(y1, y2) - 30 : Math.max(y1, y2) + 14;
      g += `<text x="${x}" y="${ty}" text-anchor="middle" class="sld-id">${UI.esc(id)}</text>`;
      if (sub) g += `<text x="${x}" y="${ty + 13}" text-anchor="middle" class="sld-sub">${UI.esc(sub)}</text>`;
      if (!spare) g += `<text x="${x}" y="${ty + (sub ? 26 : 13)}" text-anchor="middle" class="sld-val" style="fill:${col(st)}">${val(v, st)}</text>`;
      g += '</g>';
    };
    const trSym = (x, top, bottom, point, group, lowKv) => {
      const { id, mva, v } = point;
      const y = (top + bottom) / 2, lower = TrnGrid.KV[lowKv];
      g += pointGroup(id, group, mva + ' MVA');
      g += `<path d="M${x} ${top}V${y - 17}" class="sld-wire"/><path d="M${x} ${y + 17}V${bottom}" class="sld-wire" style="--sld-voltage:${lower}"/>
        ${Number.isFinite(v) && v > 0 ? `<path d="M${x} ${top}V${y - 18}" class="sld-flow" style="animation-duration:${speed(v)}"/><path d="M${x} ${y + 18}V${bottom}" class="sld-flow" style="animation-duration:${speed(v)}"/>` : ''}
        <path d="M${x} ${top}V${bottom}" class="sld-hit"/>
        <circle cx="${x}" cy="${y - 7}" r="11" class="sld-tr"/><circle cx="${x}" cy="${y + 7}" r="11" class="sld-tr" style="--sld-voltage:${lower}"/>`;
      g += `<text x="${x + 18}" y="${y - 7}" class="sld-id">${UI.esc(id)}</text><text x="${x + 18}" y="${y + 8}" class="sld-sub">${mva} MVA</text>`;
      g += `<text x="${x + 18}" y="${y + 23}" class="sld-val">${val(v, 'measured')}</text>`;
      g += '</g>';
    };

    /* 230 kV */
    const y230 = 120;
    bus(110, 1060, y230, 230);
    d.lines230.forEach((l, i) => {
      const x = 155 + i * 123;
      bay(x, 62, y230, l.id, l.label, l.v, l.dir === 'spare' ? 'spare' : 'measured', l.dir, true, 0);
    });
    /* 230/115 transformers */
    const y115 = 300;
    d.trs.forEach((t, i) => {
      const x = 720 + i * 110;
      trSym(x, y230, y115, t, 1, 115);
    });
    bus(110, 1060, y115, 115);
    /* 115 kV lines */
    d.lines115.forEach((l, i) => {
      const x = 150 + i * 235;
      bay(x, y115, 370, l.id, l.label, l.v, l.st, l.dir, false, 2);
    });
    /* 115/22 transformers */
    const y22 = 480;
    d.tr22.forEach((t, i) => {
      const x = 520 + i * 160;
      trSym(x, y115, y22, t, 3, 22);
    });
    bus(110, 1060, y22, 22);
    /* 22 kV incoming labels (above bus, near TR) */
    d.inc22.forEach((f, i) => {
      const x = 840 + i * 55;
      bay(x, 430, y22, f.id.split(' ')[0], f.id.split(' ')[1] || L('ចូល', 'in'), f.v, 'measured', 'in', true, 4, f.id);
    });
    /* 22 kV outgoing feeders */
    d.out22.forEach((f, i) => {
      const x = 150 + i * 56;
      bay(x, y22, 545, f.id, f.ipp || '', f.v, 'measured', 'out', false, 5);
    });
    /* Aux + capacitor */
    d.aux.forEach((a, i) => bay(992 + i * 40, y22, 545, a.id, 'Aux', a.v, 'measured', 'out', false, 6));
    g += `<line x1="1080" y1="${y22}" x2="1080" y2="525" class="sld-wire"/><line x1="1068" y1="525" x2="1092" y2="525" class="sld-wire"/><line x1="1068" y1="532" x2="1092" y2="532" class="sld-wire"/>`;
    g += `<text x="1080" y="550" text-anchor="middle" class="sld-sub">Cap.</text>`;

    /* Balance box */
    const gx = d.gx;
    const bx = 170, by = 180;
    g += `<g class="sld-point sld-balance" data-sld-balance tabindex="0" role="button" aria-haspopup="dialog" aria-label="${UI.esc(L('លទ្ធផល Balance', 'Balance results'))}">`;
    g += `<rect x="${bx - 10}" y="${by - 16}" width="250" height="88" rx="8" class="sld-box"/>`;
    g += `<text x="${bx}" y="${by}" class="sld-id">${L('លទ្ធផល Balance', 'Balance results')}</text>`;
    g += `<text x="${bx}" y="${by + 17}" class="sld-sub">${i18n.t('bus230')}: </text><text x="${bx + 225}" y="${by + 17}" text-anchor="end" class="sld-val" fill="${gx.bus230 < 0 ? 'var(--c-error)' : 'var(--c-text)'}">${UI.num(gx.bus230 / 1000, 1)} MWh</text>`;
    g += `<text x="${bx}" y="${by + 33}" class="sld-sub">${i18n.t('tr_loss')}: </text><text x="${bx + 225}" y="${by + 33}" text-anchor="end" class="sld-val">${UI.num(gx.tr / 1000, 1)} MWh</text>`;
    g += `<text x="${bx}" y="${by + 49}" class="sld-sub">${i18n.t('mv_loss')}: </text><text x="${bx + 225}" y="${by + 49}" text-anchor="end" class="sld-val">${UI.num(gx.mv / 1000, 1)} MWh</text>`;
    g += `<text x="${bx}" y="${by + 65}" class="sld-sub">${i18n.t('gs_loss')}: </text><text x="${bx + 225}" y="${by + 65}" text-anchor="end" class="sld-val">${UI.num(gx.pct, 2)}%</text></g>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="sld-svg" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
  }

  /* ═══ 7. Monthly report ═══════════════════════════════ */
  function _report() {
    const m = DataService.getMonth();
    const b = TrnPeriod.balance(m);
    const gs = TrnPeriod.gsLoss(m);
    const zones = TrnPeriod.lossByZone(m);
    const lines = TrnPeriod.lineLoss(m);
    const doc = docMonth(m), gsCodes = doc ? gs.map(r => r.code) : TrnData.GS.map(g => g.code);
    if (!gsCodes.includes(_repGs)) _repGs = gsCodes[0];
    function detailBody() {
      const det = gs.find(r => r.code === _repGs) || {};
      const detLines = lines.filter(l => !l.agg && (l.from === _repGs || l.to.startsWith(_repGs)));
      return `<div class="handover-grid">
              <div class="handover-box"><div class="handover-h">${i18n.t('energy_in')}</div><div class="handover-v">${mwh(det.eIn)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('tr_loss')}</div><div class="handover-v">${mwh(det.tr)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('mv_loss')}</div><div class="handover-v">${mwh(det.mv)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('gs_loss')}</div><div class="handover-v">${UI.lossPct(det.pct, { warn: 1, crit: 2 })}</div>${st(det.status)}</div>
            </div>` +
            (detLines.length ? UI.table([{ label: i18n.t('segment') }, { label: i18n.t('from_to') }, { label: i18n.t('sending'), align: 'r' }, { label: i18n.t('receiving'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }],
              detLines.map(l => [l.id, `${l.from} → ${l.to}`, mwh(l.send), mwh(l.recv), UI.lossPct(l.pct), st(l.status)])) : '');
    }
    const isOct = m === '2026-10' && !UI.isYtd();

    const consRows = gs.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [r.agg ? i18n.t('other_gs', { n: r.n }) : `<strong>${r.code}</strong>`, zoneName(r.zone),
      mwh(r.eIn), mwh(r.loss), UI.lossPct(r.pct, { warn: 1, crit: 2 }), st(r.status)] }));
    const zoneRows = zones.map(z => [zoneName(z.zone), z.n, mwh(z.send), mwh(z.loss), UI.lossPct(z.pct), `${z.max.id} · ${UI.num(z.max.pct, 2)}%`]);
    const trSum = gs.reduce((t, r) => t + (r.tr || 0), 0);
    const letterRows = doc
      ? [[i18n.t('line_loss') + ' (L1)', UI.pct(b.l1.kwh / b.aTrn * 100), UI.num(b.l1.kwh)], [L('Loss ក្នុង GS (L2)', 'Loss inside GS (L2)'), UI.pct(b.l2.kwh / b.aTrn * 100), UI.num(b.l2.kwh)],
        [L('ក្នុងនោះ ត្រង់ស្វូ', 'of which transformers'), UI.pct(trSum / b.aTrn * 100), UI.num(trSum)]]
      : isOct
      ? DataService.TRN_OCT_PARTS.map(p => [i18n.L(p.km, p.en), p.pct.toFixed(2) + '%', UI.num(p.kwh)])
      : [[i18n.t('line_loss'), UI.pct(b.l1.kwh / b.aTrn * 100), UI.num(b.l1.kwh)], [L('Loss ក្នុង GS', 'Loss inside GS'), UI.pct(b.l2.kwh / b.aTrn * 100), UI.num(b.l2.kwh)]];

    return {
      actions: `<button class="btn btn-ghost btn-sm" id="rp-csv">${i18n.t('excel_csv')}</button><button class="btn btn-primary btn-sm" id="rp-pdf">${i18n.t('print_pdf')}</button>`,
      html: `<div class="report-area">` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('rep_letter') + ' · ' + TrnPeriod.label(m), sub: L('Loss តាមផ្នែក', 'Loss by part'), right: UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1'),
            body: UI.table([{ label: L('ផ្នែក', 'Part') }, { label: '%', align: 'r' }, { label: 'kWh', align: 'r' }], letterRows,
              { foot: [i18n.t('total') + L(' (ផលបូក)', ' (sum)'), UI.pct(b.trn.pct), UI.num(b.trn.kwh)] }) })}
          ${UI.card({ title: i18n.t('rep_zone'), sub: L('ចន្លោះខ្សែក្នុងបញ្ជី', 'Listed segments'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('zone') }, { label: i18n.t('segment'), align: 'r' }, { label: i18n.t('sending'), align: 'r' }, { label: 'Loss (MWh)', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('highest_line') }], zoneRows) })}
        </div>` +
        UI.card({ title: i18n.t('rep_consolidated') + ' · ' + TrnPeriod.label(m), sub: L('MWh · តម្លៃអវិជ្ជមាន ឬបាត់ បង្ហាញស្ថានភាព', 'MWh · negative or missing values show their status'), right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('zone') }, { label: i18n.t('energy_in'), align: 'r' }, { label: 'Loss', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], consRows,
            { foot: [i18n.t('total'), '', mwh(b.B), mwh(b.l2.kwh), UI.pct(b.l2.pct), ''] }), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('rep_detailed') + ' · ' + _repGs, right: `<select class="filter-select" id="rp-gs">${gsCodes.map(c => `<option ${c === _repGs ? 'selected' : ''}>${c}</option>`).join('')}</select>`,
          body: `<div id="rp-detail">${detailBody()}</div>` }) +
        `</div>`,
      bind($c) {
        $c.querySelector('#rp-gs').onchange = e => {
          _repGs = e.target.value;
          e.target.closest('.card').querySelector('.card-title').textContent = i18n.t('rep_detailed') + ' · ' + _repGs;
          $c.querySelector('#rp-detail').innerHTML = detailBody();
        };
        $c.querySelector('#rp-pdf').onclick = () => window.print();
        $c.querySelector('#rp-csv').onclick = () => ExportService.csv('ELMS_transmission_report_' + (UI.isYtd() ? 'YTD_' : '') + m,
          ['GS', 'Zone', 'Energy in kWh', 'Transformer loss kWh', 'MV loss kWh', '22kV import loss kWh', 'GS loss %', 'Data status'],
          gs.map(r => [r.agg ? 'Other GS (' + r.n + ')' : r.code, r.zone ? TrnData.ZONES[r.zone].en : '', Math.round(r.eIn), Math.round(r.tr), r.mv == null ? '' : Math.round(r.mv), r.imp == null ? '' : Math.round(r.imp), r.pct == null ? '' : r.pct.toFixed(3), r.status]));
      },
    };
  }

  /* the transmission view of Loss Reports */
  return { mount, unmount() { TrnGrid.stop(); }, report: _report };
})();
