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
  cut_loss:         { en: 'Loss period: 1st 00:00 → month end 24:00',      km: 'រយៈពេល Loss៖ ថ្ងៃទី ១ ០០:០០ → ចុងខែ ២៤:០០' },
  cut_bill:         { en: 'Billing period, large customers: day {{d}}',    km: 'រយៈពេល Billing អតិថិជនធំ៖ ថ្ងៃទី {{d}}' },
  cut_same_lp:      { en: 'Both periods come from the same load profile.', km: 'រយៈពេលទាំងពីរ គណនាពី Load Profile ដដែល។' },
  cd_customers:     { en: 'Large customers at the GS',                     km: 'អតិថិជនធំនៅ GS' },
  cd_month:         { en: 'Month end 24:00 (kWh)',                         km: 'ចុងខែ ២៤:០០ (kWh)' },
  cd_day27:         { en: 'Day {{d}} (kWh)',                               km: 'ថ្ងៃទី {{d}} (kWh)' },
  readings_title:   { en: 'Readings at month end 24:00',                   km: 'អំណាននៅចុងខែ ២៤:០០' },
  readings_rule:    { en: 'Smart Meters send the load profile through HES. Offline meters are read at 24:00 on the last day of the month and entered by hand in OMMD.', km: 'Smart Meter ផ្ញើ Load Profile តាម HES។ នាឡិកាស្ទង់ Offline ស្រង់លេខម៉ោង ២៤:០០ ថ្ងៃចុងខែ ហើយបញ្ចូលដោយដៃក្នុង OMMD។' },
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
      '/trn/dashboard': TrnDashboard.page, '/trn/sites': TrnMaster.sites, '/trn/bays': TrnMaster.bays, '/trn/lines': TrnMaster.lines, '/trn/meters': TrnMaster.meters,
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
    const T = TrnData.TOTALS;
    const loss = TrnPeriod.gsLoss(m);
    const meters = TrnData.GS.reduce((s, g) => s + g.meters, 0), hes = TrnData.GS.reduce((s, g) => s + g.hes, 0);
    const al = TrnPeriod.alerts(m);

    const rows = loss.map(r => {
      const g = TrnData.GS.find(x => x.code === r.code) || {};
      return { cls: r.agg ? 'row-agg' : '', cells: [
        r.agg ? i18n.t('other_gs', { n: r.n }) : `<a class="link" data-gs="${r.code}">${r.code}</a>${r.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`,
        r.kv, zoneName(r.zone),
        r.agg ? '—' : g.meters, r.agg ? '—' : `${g.hes} / ${g.meters - g.hes}`,
        UI.mwh(r.eIn, 1), UI.lossPct(r.pct, { warn: 1, crit: 2 }),
        r.bus230 === null || r.bus230 === undefined ? '—' : `<span class="${r.bus230 < 0 ? 'err-txt' : ''}">${UI.num(r.bus230)}</span>`,
        UI.status(r.status),
      ] };
    });

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('trn_kpi_gs'), value: T.gs, sub: L('Solar 13 · BESS 3 · ចន្លោះខ្សែ 192', 'Solar 13 · BESS 3 · 192 line segments'), badge: UI.studyBadge('6.A') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_files'), value: T.segments, sub: L('115 kV និង 230 kV · ផ្ញើ − ទទួល', '115 kV and 230 kV · sending − receiving') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_close'), value: al.length, sub: L('អំណានបាត់ · Loss អវិជ្ជមាន', 'Missing reading · negative loss'), tone: al.length ? 'warn' : '' })}
          ${UI.kpi({ label: i18n.t('trn_kpi_hes'), value: UI.num(hes / meters * 100, 0) + '%', sub: hes + ' / ' + meters + ' · ' + L('ផ្សេងទៀតបញ្ចូលដោយដៃ', 'rest entered by hand'), badge: UI.sampleBadge() })}
        </div>` +
        UI.card({ title: i18n.t('pg_trn_gs') + ' · ' + TrnPeriod.label(m), sub: L('ចុចកូដ GS ដើម្បីមើលទីតាំងនាឡិកាស្ទង់ (Main, Backup, CT, VT, មេគុណ, register)', 'Click a GS code to see its meter locations (Main, Backup, CT, VT, multiplier, register)'), right: UI.sampleBadge(),
          body: UI.table([
            { label: i18n.t('gs') }, { label: i18n.t('voltage') }, { label: i18n.t('zone') }, { label: i18n.t('meters'), align: 'r' },
            { label: 'HES / Offline', align: 'r' }, { label: i18n.t('energy_in') + ' (MWh)', align: 'r' }, { label: i18n.t('gs_loss'), align: 'r' },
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
      const off = (i * 2 + j) >= g.hes;
      rows.push([pt, type, kv, role, `<code>${(31800000 + code.length * 1201 + i * 37 + j)}</code>`,
        kv.startsWith('230') ? '1200/1' : kv.startsWith('115') ? '800/1' : '600/5', kv.startsWith('230') ? '230000/110' : kv.startsWith('115') ? '115000/110' : '22000/110',
        UI.num(kv.startsWith('230') ? 2509090.9 : kv.startsWith('115') ? 836363.6 : 24000, 1), reg,
        off ? UI.status('manual') : UI.status('measured')]);
    }));
    const table = UI.table([
      { label: L('ចំណុច', 'Point') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') }, { label: i18n.t('role') }, { label: i18n.t('serial') },
      { label: 'CT' }, { label: 'VT' }, { label: i18n.t('multiplier'), align: 'r' }, { label: i18n.t('register') }, { label: i18n.t('source') },
    ], rows);
    const note = L('លេខស៊េរីរក្សាជាអត្ថបទ។ ទិសដៅថាមពលអាស្រ័យលើ register (ខ្សែ 278 និង 279 ប្រើ 2.8.0)។',
      'Serial numbers are kept as text. Energy direction depends on the register (lines 278 and 279 use 2.8.0).');
    UI.detailModal({ id: UI.esc(code), sub: UI.monthLabel(DataService.getMonth()), trigger,
      sections: [{ title: i18n.t('meas_points'), html: table + `<p class="note-line">${UI.esc(note)}</p>` }] });
  }

  /* ═══ 2. Line, transformer & busbar loss ══════════════ */
  function _loss() {
    const m = DataService.getMonth();
    const b = TrnPeriod.balance(m);
    const gs = TrnPeriod.gsLoss(m);
    const lines = TrnPeriod.lineLoss(m);
    const sum = k => gs.reduce((s, r) => s + r[k], 0);
    const isOct = m === '2026-10' && !UI.isYtd();

    const partsRows = [
      [i18n.t('line_loss') + ' (GS → GS)', i18n.t('nm_l1'), UI.num(b.l1.kwh), UI.pct(b.l1.kwh / b.aTrn * 100), UI.status(b.l1.status)],
      [i18n.t('tr_loss') + ' HV → Incoming', i18n.t('nm_l2'), UI.num(sum('tr')), UI.pct(sum('tr') / b.aTrn * 100), UI.status('measured')],
      [i18n.t('mv_loss'), i18n.t('nm_l2'), UI.num(sum('mv')), UI.pct(sum('mv') / b.aTrn * 100), UI.status('measured')],
      [i18n.t('imp22_loss'), i18n.t('nm_l2'), UI.num(sum('imp')), UI.pct(sum('imp') / b.aTrn * 100), UI.status('measured')],
    ];

    const gsRows = gs.map(r => ({ cls: r.agg ? 'row-agg' : (r.bus230 !== null && r.bus230 < 0 ? 'row-alert' : ''), cells: [
      r.agg ? i18n.t('other_gs', { n: r.n }) : `<strong>${r.code}</strong>`, mwh(r.eIn), mwh(r.tr), mwh(r.mv), mwh(r.imp),
      r.bus230 === null ? '—' : `<span class="${r.bus230 < 0 ? 'err-txt' : ''}">${UI.num(r.bus230 / 1000, 1)}</span>`,
      UI.lossPct(r.pct, { warn: 1, crit: 2 }), UI.status(r.status),
    ] }));
    const lnRows = lines.map(r => ({ cls: r.agg ? 'row-agg' : (r.status === 'missing' ? 'row-alert' : ''), cells: r.agg
      ? [i18n.t('other_seg', { n: r.n }), '', '', '', '', mwh(r.loss), '', UI.status(r.status)]
      : [`<strong>${r.id}</strong>${r.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`, `${r.from} → ${r.to}`, r.kv + ' kV', mwh(r.send), mwh(r.recv), mwh(r.loss),
         UI.lossPct(r.pct, { warn: 3, crit: 5 }), UI.status(r.status)] }));

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('nm_l1'), value: UI.pct(b.l1.pct), sub: UI.mwh(b.l1.kwh, 2) + ' MWh · ' + L('ចន្លោះខ្សែ 192', '192 segments'), badge: UI.status(b.l1.status) + ' ' + UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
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
            `<div class="note-line">${L('ខ្សែ 171 ជា T‑Connection៖ ចុងទទួលបែងចែក GS78 និង GS KPS ដូច្នេះតម្លៃជាការប៉ាន់ស្មាន។ តម្លៃអវិជ្ជមាន ឬបាត់ បង្ហាញស្ថានភាព ហើយមិនលាក់ទេ។', 'Line 171 is a T‑Connection: the receiving end is split between GS78 and GS KPS, so the value is estimated. Negative or missing values show their status and are never hidden.')}</div>` }),
    };
  }

  /* ═══ 3. Energy in by source ══════════════════════════ */
  function _sources() {
    const m = DataService.getMonth();
    const s = TrnPeriod.sources(m);
    const colors = ['#3B82F6', '#6B7280', '#F59E0B', '#FBBF24', '#8B5CF6', '#EC4899', '#10B981', '#94A3B8'];
    const rows = s.rows.map((r, i) => [
      `<span class="dot" style="background:${colors[i]}"></span>${i18n.t(r.key)}${r.bess ? ' ' + UI.confirmBadge() : ''}`,
      r.n || '—', UI.mwh(r.kwh, 1), UI.pct(r.kwh / s.total * 100, 1), UI.status(r.status),
    ]);
    const impRows = s.imports.map(i => [i18n.L(i.km, i.en), UI.mwh(i.kwh, 1), UI.status(i.status)]);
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
                `<div class="note-line">${L('ប្រភពទិន្នន័យ៖ HES Load Profile ឬបញ្ចូលដោយដៃសម្រាប់នាឡិកាស្ទង់ Offline។', 'Data source: HES load profile, or manual entry for offline meters.')}</div>` })}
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
    const rdRows = rd.map(r => ({ cls: r.complete ? '' : 'row-alert', cells: [`<strong>${r.code}</strong>`, r.meters, r.hes, r.offline, `${r.manualIn} / ${r.offline}`,
      r.complete ? UI.status('measured') : UI.status('missing')] }));
    const feRows = fe.map(f => ({ cls: f.agg ? 'row-agg' : '', cells: [f.agg ? i18n.t('other_feeders') : `<strong>${f.key}</strong>`, f.agg ? '' : f.gs, f.agg ? '' : f.f,
      f.pilot ? `<span class="badge badge-info">${i18n.t('pilot_set')} ${f.pilot}</span>` : '', mwh(f.kwh), UI.status(f.status)] }));

    const cfHtml = `<span class="badge ${incomplete.length ? 'badge-warning' : 'badge-success'}">${UI.icon(incomplete.length ? 'clock' : 'check')} ${incomplete.length ? L('រង់ចាំអំណាន', 'Waiting for readings') : L('ប្រគល់ដោយស្វ័យប្រវត្តិ', 'Handed over automatically')}</span>`;

    return {
      html: UI.card({ title: L('រយៈពេលពីរ ពី Load Profile ដដែល', 'Two periods from the same load profile'), sub: i18n.t('cut_same_lp'), cls: 'mb-md',
          body: `<div class="period-grid">
            <div class="period-box p-loss"><div class="period-h">${i18n.t('cut_loss')}</div>
              <div class="period-line"><span>1 ${UI.monthLabel(start)} 00:00</span><span class="period-track"></span><span>${last} ${UI.monthLabel(m, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Loss បញ្ជូន និងការប្រគល់ថាមពល', 'used for transmission loss and the energy hand-over')}</div></div>
            <div class="period-box p-bill"><div class="period-h">${i18n.t('cut_bill', { d: bd })}</div>
              <div class="period-line"><span>${bd + 1} ${prev} 00:00</span><span class="period-track"></span><span>${bd} ${UI.monthLabel(m, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Billing អតិថិជនធំ (K‑Cement, Chip Mong)', 'used for billing large customers (K‑Cement, Chip Mong)')}</div></div>
          </div>` }) +
        `<div class="dashboard-grid-2 grid-eq">
          ${UI.card({ title: i18n.t('readings_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('readings_rule'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('meters'), align: 'r' }, { label: 'HES', align: 'r' }, { label: 'Offline', align: 'r' }, { label: i18n.t('manual_entered'), align: 'r' }, { label: i18n.t('status') }], rdRows) +
              `<div class="note-line">${i18n.t('cut_same_lp')}</div>` })}
          ${UI.card({ title: i18n.t('cd_customers'), sub: L('តម្លៃពីរ ពី Load Profile ដដែល · អតិថិជនធំគិតជាថាមពលចេញ', 'Two values from the same load profile · large customers count as energy out'),
            body: UI.table([{ label: i18n.t('customers') }, { label: i18n.t('gs') }, { label: i18n.t('voltage') }, { label: i18n.t('cd_month'), align: 'r' }, { label: i18n.t('cd_day27', { d: bd }), align: 'r' }, { label: 'Δ', align: 'r' }], cdRows) })}
        </div>` +
        UI.card({ title: L('ការប្រគល់ពីនាយកដ្ឋានបញ្ជូន', 'Hand-over from the Transmission Dept') + ' · ' + TrnPeriod.label(m), right: cfHtml,
          sub: incomplete.length ? `<span class="warn-txt">${i18n.t('trn_confirm_block')} (${incomplete.map(r => r.code).join(', ')})</span>` : L('អំណានគ្រប់', 'All readings in'),
          body: `<div class="handover-grid">
            <div class="handover-box"><div class="handover-h">${i18n.t('handover_b')}</div><div class="handover-v">${UI.mwh(b.B, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ចេញពីរោងចក្រ', 'out of plants')} ${UI.mwh(b.aTrn, 1)} − ${L('Loss ខ្សែ', 'line loss')} ${UI.mwh(b.l1.kwh, 2)} MWh</div>${UI.status(b.l1.status)}</div>
            <div class="handover-box"><div class="handover-h">${i18n.t('nm_cd')}</div><div class="handover-v">${UI.mwh(b.CD, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ទៅនាយកដ្ឋានចែកចាយ (Billing)', 'to Distribution (billing)')}</div>${UI.status('measured')}</div>
            <div class="handover-box"><div class="handover-h">${i18n.t('handover_e')}</div><div class="handover-v">${UI.mwh(b.E, 1)} <small>MWh</small></div>
              <div class="muted-sm">${L('ទទួល − Loss ក្នុងអនុស្ថានីយ៍ − អតិថិជនធំ', 'received − substation loss − large customers')}</div>${UI.status('measured')}</div>
          </div>` +
          UI.table([{ label: L('Feeder (GS + លេខ Feeder)', 'Feeder (GS + feeder no.)') }, { label: i18n.t('gs') }, { label: 'Feeder' }, { label: '' }, { label: 'MWh', align: 'r' }, { label: i18n.t('status') }], feRows) +
          `<div class="note-line">${i18n.t('feeder_key')}</div>` }),
      bind($c) {
      },
    };
  }

  /* ═══ 6. Single line diagram ══════════════════════════ */
  let sldView = 'reference';
  const sldReference = encodeURI('Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន/ប្លង់បណ្តាញជាតិ(GS).pdf');
  const sldVoltage = kv => `<span class="sld-key"><i style="--sld-voltage:${TrnGrid.KV[kv]}"></i>${kv} kV</span>`;
  const sldEnergy = value => Number.isFinite(value) ? UI.mwh(value, 1) + ' MWh' : '—';
  const sldDirection = dir => dir === 'in' ? L('ចូល', 'Incoming') : dir === 'out' ? L('ចេញ', 'Outgoing') : dir === 'spare' ? L('បម្រុង', 'Spare') : '—';

  /* Paths use pixel coordinates of the GS5 crop rendered directly from the national PDF.
     inward: the path is drawn from the far end towards the busbar · dir: flow direction of the sample energy
     pill: where the MWh value sits on the drawing. */
  function _gs05ReferencePoints() {
    const line = L('ខ្សែបញ្ជូន', 'Transmission line');
    const transformer = L('ត្រង់ស្វូ', 'Transformer');
    const lines = [
      ['272', 230, 'M0 134H102V157 M102 210V243', [[102, 184]], 'GS12', true, 'in', [102, 140]],
      ['273', 230, 'M0 88H186V157 M186 210V243', [[186, 184]], 'GS12', true, 'in', [186, 140]],
      ['274', 230, 'M59 253V285 M59 337V692', [[59, 311]], '', false, 'out', [59, 410]],
      ['275', 230, 'M149 253V285 M149 337V692', [[149, 311]], '', false, 'out', [149, 445]],
      ['177', 115, 'M850 0V157 M850 210V243', [[850, 184]], '', true, 'out', [850, 105]],
      ['176', 115, 'M935 0V157 M935 210V243', [[935, 184]], '', true, 'out', [935, 140]],
      ['175', 115, 'M1608 36H1034V157 M1034 210V243', [[1034, 184]], '', true, 'out', [1034, 140]],
      ['174', 115, 'M1608 92H1129V157 M1129 210V243', [[1129, 184]], '', true, 'out', [1129, 140]],
      ['178', 115, 'M749 253V285 M749 338V638H648', [[750, 312]], '', false, 'out', [749, 460]],
    ].map(([id, kv, path, breakers, to, inward, dir, pill]) => ({ id, kv, path, breakers, type: line, to, inward, dir, pill, kind: 'line' }));
    const transformers = [
      ['235 / 135', '230/115', '300 MVA', 'M258 253V285 M258 338V373 M259 461V560H663V338 M663 285V253', [[259, 311], [664, 311]], [460, 560]],
      ['234 / 134', '230/115', '300 MVA', 'M417 253V285 M417 338V373 M417 461V514H563V338 M563 285V253', [[417, 311], [564, 311]], [490, 514]],
      ['131 / 431', '115/22', '50 MVA', 'M947 253V285 M947 338V374 M947 489V521 M947 573V632', [[947, 311], [947, 548]], [947, 682]],
      ['132 / 432', '115/22', '50 MVA', 'M1070 253V285 M1070 338V374 M1070 489V521 M1070 573V632', [[1070, 311], [1070, 548]], [1070, 682]],
      ['133 / 433', '115/22', '50 MVA', 'M1244 253V285 M1244 338V374 M1244 489V521 M1244 573V632', [[1244, 311], [1244, 548]], [1244, 682]],
    ].map(([id, kv, rating, path, breakers, pill]) => ({ id, kv, rating, path, breakers, type: transformer, inward: false, dir: 'out', pill, kind: 'tr' }));
    const compensation = L('ឧបករណ៍សំណងថាមពលរេអាក់ទិវ', 'Reactive compensation');
    const coupling = L('ទ្វារភ្ជាប់បារ', 'Bus coupler');
    return [...lines, ...transformers,
      { id: 'CB', kv: 115, rating: '2 × 20 Mvar', path: 'M1335 253V285 M1335 338V369', breakers: [[1335, 311]], type: compensation, kind: 'cap' },
      { id: 'CB', kv: 22, path: 'M971 593H994 M1030 593H1058', breakers: [[1013, 593]], type: coupling, kind: 'coupler' },
      { id: 'CB', kv: 22, path: 'M1081 593H1109 M1145 593H1182', breakers: [[1127, 593]], type: coupling, kind: 'coupler' },
    ];
  }

  /* Sample energy for each drawn point, taken from the GS05 sheet of the period (TrnPeriod.sld):
     230 kV lines keep their sheet values · both 230/115 TR share the sheet's TR total ·
     the 115 kV lines carry what the 230/115 TR deliver minus what the 115/22 TR take. */
  function _gs05ReferenceEnergy(m, points) {
    if (!DataService.hasSampleMonth(m)) return null;
    const d = TrnPeriod.sld(m), gx = d.gx;
    const total = list => list.reduce((sum, x) => sum + (Number.isFinite(x.v) ? x.v : 0), 0);
    const tr230 = total(d.trs), tr22 = total(d.tr22);
    const lossRate = tr230 + tr22 > 0 && Number.isFinite(gx.tr) ? Math.max(0, gx.tr) / (tr230 + tr22) : 0;
    const out115 = Math.max(0, tr230 * (1 - lossRate) - tr22);
    const share = {
      '235 / 135': tr230 * 0.51, '234 / 134': tr230 * 0.49, '131 / 431': tr22 * 0.36, '132 / 432': tr22 * 0.34, '133 / 433': tr22 * 0.30,
      177: out115 * 0.24, 176: out115 * 0.22, 175: out115 * 0.20, 174: out115 * 0.19, 178: out115 * 0.15,
    };
    ['272', '273', '274', '275'].forEach(id => { share[id] = (d.lines230.find(x => x.id === id) || {}).v; });
    const lineLoss = TrnPeriod.lineLoss(m);
    const values = points.map(point => {
      const v = point.kind === 'line' || point.kind === 'tr' ? share[point.id] : null;
      if (!Number.isFinite(v)) return null;
      const r = { v };
      if (point.kind === 'tr') Object.assign(r, { loss: v * lossRate, out: v * (1 - lossRate), pct: lossRate * 100 });
      else r.line = lineLoss.find(x => !x.agg && x.id === point.id && x.kv === point.kv && [x.from, x.to].includes(d.code)) || null;
      return r;
    });
    const out = points.reduce((sum, point, i) => sum + (point.kind === 'line' && point.dir === 'out' && values[i] ? values[i].v : 0), 0);
    return { d, gx, values, out, max: Math.max(...values.map(x => x ? x.v : 0)) || 1 };
  }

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

  function _gs05ReferenceView(m, toolbar, pdfLink, bindToolbar) {
    const points = _gs05ReferencePoints();
    const energy = _gs05ReferenceEnergy(m, points);
    const month = TrnPeriod.label(m);
    const title = i18n.t('sld_title');
    const mwhText = v => UI.num(v / 1000, Math.abs(v) >= 1e7 ? 0 : 1);
    const kvOf = point => parseInt(point.kv, 10);
    const drawn = points.map((point, index) => {
      const label = `${point.type} ${point.id} · ${point.kv} kV`;
      const e = energy && energy.values[index];
      const reverse = point.inward === (point.dir === 'out');
      const flow = e && e.v > 0
        ? `<path class="sld-ref-flow${reverse ? ' is-rev' : ''}" d="${point.path}" style="animation-duration:${(2.6 - 1.8 * e.v / energy.max).toFixed(2)}s"/>` : '';
      let pill = '';
      if (e && point.pill) {
        const text = mwhText(e.v), w = text.length * 9 + 16, [x, y] = point.pill;
        pill = `<g class="sld-ref-pill"><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="13"/><text x="${x}" y="${y + 5.5}" text-anchor="middle">${text}</text></g>`;
      }
      return `<g class="sld-ref-point" data-sld-reference-point="${index}" data-srch-item="${UI.esc('GS05 GS5 ' + label + ' ' + (point.to || ''))}"
        style="--sld-voltage:${TrnGrid.KV[kvOf(point)] || '#64748b'}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="${UI.esc(label)}">
        <title>${UI.esc(label + (e ? ' · ' + mwhText(e.v) + ' MWh' : ''))}</title>
        <path class="sld-ref-trace" d="${point.path}"/>
        ${flow}
        <path class="sld-hit" d="${point.path}"/>
        ${point.breakers.map(([x, y]) => `<rect class="sld-ref-breaker" x="${x - 29}" y="${y - 29}" width="58" height="58" rx="4"/>`).join('')}
        ${pill}
        </g>`;
    }).join('');
    const stats = energy ? _sldStats(energy.gx, energy.out)
      : `<div class="muted-sm" style="margin-bottom:10px">${L('គ្មានទិន្នន័យថាមពលសម្រាប់ខែដែលបានជ្រើស · បង្ហាញតែព័ត៌មានពីប្លង់', 'No energy data for the selected month · drawing details only')}</div>`;
    return {
      toolbar, actions: pdfLink,
      html: UI.card({
        title: title + ' · ' + month,
        sub: L('ផ្នែក GS5 នៃប្លង់បណ្តាញជាតិរបស់នាយកដ្ឋានបញ្ជូន · ចំណុចផ្លាស់ទីបង្ហាញទិសថាមពល', 'GS5 excerpt from the Transmission Department’s national single-line diagram · moving dots show the energy flow'),
        right: energy ? UI.sampleBadge() : '',
        body: `${stats}<div class="sld-legend">${[230, 115, 22].map(sldVoltage).join('')}
            <span class="muted-sm">${L('លេខលើខ្សែ = MWh', 'Numbers on lines = MWh')}</span>
            <span class="muted-sm">${L('ចុចលើខ្សែ ឬលេខទ្វារចរន្ត ដើម្បីមើលលម្អិត', 'Select a line or breaker number to see its details')}</span></div>
          <div class="sld-wrap sld-ref-wrap" role="region" tabindex="0" aria-label="${UI.esc(title)}">
            <svg class="sld-ref-svg" viewBox="0 0 1610 700" role="group" aria-label="${UI.esc(title)}">
              <image href="assets/images/gs05-pdf-diagram.png" x="0" y="0" width="1610" height="700"/>
              ${drawn}
            </svg>
          </div>`,
      }),
      onExport(kind) {
        if (kind === 'pdf') return false;
        const n = v => Number.isFinite(v) ? Math.round(v / 10) / 100 : '';
        const rows = [...document.querySelectorAll('.sld-ref-point:not(.srch-hide)')].map(el => {
          const index = +el.dataset.sldReferencePoint;
          const { id, type, kv, to, rating, dir } = points[index];
          const e = energy && energy.values[index];
          return ['GS05', id, type, kv, to || '', rating || '', e ? sldDirection(dir) : '', e ? n(e.v) : '',
            e && e.loss != null ? n(e.loss) : e && e.line && Number.isFinite(e.line.pct) ? n(e.v * e.line.pct / (dir === 'in' ? 100 - e.line.pct : 100)) : ''];
        });
        return TrnPeriod.download(kind, 'trn_sld_GS5', ['GS', L('លេខទ្វារចរន្ត', 'Breaker'), L('ប្រភេទ', 'Type'), 'kV',
          L('ភ្ជាប់ទៅ', 'Connected to'), L('ទំហំ', 'Rating'), L('ទិស', 'Direction'), 'MWh', 'Loss MWh'], rows);
      },
      bind(root) {
        bindToolbar(root);
        _sldBindStats(root, energy && energy.d);
        const diagram = root.querySelector('.sld-ref-svg');
        const open = event => {
          const trigger = event.target.closest('[data-sld-reference-point]');
          if (!trigger) return;
          const index = +trigger.dataset.sldReferencePoint;
          const point = points[index];
          const e = energy && energy.values[index];
          diagram.querySelector('.sld-ref-active')?.classList.remove('sld-ref-active');
          trigger.classList.add('sld-ref-active');
          const fields = [
            [L('លេខទ្វារចរន្តក្នុងប្លង់', 'Breaker number on drawing'), point.id],
            [L('ប្រភេទ', 'Type'), point.type],
            [i18n.t('voltage'), point.kv + ' kV'],
          ];
          if (e) fields.push([L('ទិសថាមពល', 'Flow direction'), point.kind === 'tr' ? point.kv.replace('/', ' → ') + ' kV' : sldDirection(point.dir)]);
          if (point.to) fields.push(point.dir === 'in'
            ? [L('ចុងផ្ញើ (ប្លង់)', 'Sending end (drawing)'), point.to] : [L('ចុងទទួល (ប្លង់)', 'Receiving end (drawing)'), point.to]);
          if (point.rating) fields.push([L('ទំហំ', 'Rating'), point.rating]);
          if (point.kind === 'line') fields.push(..._sldBayFields('GS05', point.kv, point.id, m));
          if (point.kind === 'tr') fields.push(..._sldBayFields('GS05', 230, point.id.split(' / ')[0], m));
          const kpis = [];
          if (e && point.kind === 'tr') kpis.push(
            { label: L('ថាមពលចូល (ខាងតង់ស្យុងខ្ពស់)', 'Energy in (HV side)'), value: sldEnergy(e.v) },
            { label: L('ថាមពលចេញ (ខាងតង់ស្យុងទាប)', 'Energy out (LV side)'), value: sldEnergy(e.out) },
            { label: L('ការបាត់បង់ត្រង់ស្វូ', 'Transformer loss'), value: UI.pct(e.pct, 2) + ' · ' + sldEnergy(e.loss), color: '#EF4444' });
          else if (e) kpis.push(
            { label: L('ថាមពលលើប្លង់', 'Energy on diagram'), value: sldEnergy(e.v) },
            { label: L('ចំណែកនៃថាមពលចូល GS', 'Share of the GS energy in'), value: UI.pct(e.v / energy.gx.eIn * 100, 1) });
          /* Only the loss % comes from the line-loss table; sent and received follow the energy on this drawing. */
          if (e && e.line && Number.isFinite(e.line.pct)) {
            const rate = e.line.pct / 100;
            const send = point.dir === 'in' ? e.v / (1 - rate) : e.v, recv = point.dir === 'in' ? e.v : e.v * (1 - rate);
            kpis.push(
              { label: L('ថាមពលផ្ញើ', 'Energy sent'), value: sldEnergy(send) },
              { label: L('ថាមពលទទួល', 'Energy received'), value: sldEnergy(recv) },
              { label: 'Line Loss', value: UI.pct(e.line.pct, 2) + ' · ' + sldEnergy(send - recv), color: '#EF4444' });
          }
          const insight = !energy ? { level: 'info', text: L('គ្មានទិន្នន័យថាមពលសម្រាប់ខែនេះ · បង្ហាញតែព័ត៌មានពីប្លង់', 'No energy data for this month · drawing details only') }
            : point.kind === 'cap' ? { level: 'info', text: L('ឧបករណ៍នេះផ្គត់ផ្គង់ថាមពលរេអាក់ទិវ (Mvar) · មិនរាប់ក្នុង Balance kWh', 'This device supplies reactive power (Mvar) · not counted in the kWh balance') }
            : point.kind === 'coupler' ? { level: 'info', text: L('ទ្វារភ្ជាប់បារ 22 kV · មិនមាននាឡិកាស្ទង់', '22 kV bus coupler · no meter') }
            : null;
          UI.detailModal({
            id: UI.esc(point.id), sub: UI.esc('GS05 · ' + month), trigger,
            badge: e ? UI.sampleBadge() : '', kpis, fields, insight,
          });
        };
        diagram.addEventListener('click', open);
        diagram.addEventListener('keydown', event => {
          if (!event.target.matches('[data-sld-reference-point]') || !['Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          open(event);
        });
      },
    };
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
    if (line) fields.push([L('ចុងផ្ញើ', 'Sending end'), line.from], [L('ចុងទទួល', 'Receiving end'), line.to]);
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
      badge: (status ? UI.status(status) : dir === 'spare' ? '<span class="badge badge-neutral">' + sldDirection(dir) + '</span>' : '') + ' ' + UI.sampleBadge(),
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
      badge: (gx.bus230 < 0 ? UI.status('missing') : '') + ' ' + UI.sampleBadge(),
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

  function _sld() {
    const m = DataService.getMonth();
    const toolbar = `<div class="view-switcher" aria-label="${i18n.t('pg_trn_sld')}">
      ${[['reference', L('ប្លង់ GS5', 'GS5 drawing')], ['station', L('ថាមពលគំរូ', 'Sample energy')], ['network', L('ផែនទីបណ្តាញ', 'Network map')]].map(([view, label]) =>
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
    if (sldView === 'reference') return _gs05ReferenceView(m, toolbar, pdfLink, bind);
    if (!DataService.hasSampleMonth(m)) {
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
    function detailBody() {
      const det = gs.find(r => r.code === _repGs);
      const detLines = lines.filter(l => !l.agg && (l.from === _repGs || l.to.startsWith(_repGs)));
      return `<div class="handover-grid">
              <div class="handover-box"><div class="handover-h">${i18n.t('energy_in')}</div><div class="handover-v">${mwh(det.eIn)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('tr_loss')}</div><div class="handover-v">${mwh(det.tr)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('mv_loss')}</div><div class="handover-v">${mwh(det.mv)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('gs_loss')}</div><div class="handover-v">${UI.lossPct(det.pct, { warn: 1, crit: 2 })}</div>${UI.status(det.status)}</div>
            </div>` +
            (detLines.length ? UI.table([{ label: i18n.t('segment') }, { label: i18n.t('from_to') }, { label: i18n.t('sending'), align: 'r' }, { label: i18n.t('receiving'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }],
              detLines.map(l => [l.id, `${l.from} → ${l.to}`, mwh(l.send), mwh(l.recv), UI.lossPct(l.pct), UI.status(l.status)])) : '');
    }
    const isOct = m === '2026-10' && !UI.isYtd();

    const consRows = gs.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [r.agg ? i18n.t('other_gs', { n: r.n }) : `<strong>${r.code}</strong>`, zoneName(r.zone),
      mwh(r.eIn), mwh(r.loss), UI.lossPct(r.pct, { warn: 1, crit: 2 }), UI.status(r.status)] }));
    const zoneRows = zones.map(z => [zoneName(z.zone), z.n, mwh(z.send), mwh(z.loss), UI.lossPct(z.pct), `${z.max.id} · ${UI.num(z.max.pct, 2)}%`]);
    const letterRows = isOct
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
        UI.card({ title: i18n.t('rep_detailed') + ' · ' + _repGs, right: `<select class="filter-select" id="rp-gs">${TrnData.GS.map(g => `<option ${g.code === _repGs ? 'selected' : ''}>${g.code}</option>`).join('')}</select>`,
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
          gs.map(r => [r.agg ? 'Other GS (' + r.n + ')' : r.code, r.zone ? TrnData.ZONES[r.zone].en : '', Math.round(r.eIn), Math.round(r.tr), Math.round(r.mv), Math.round(r.imp), r.pct.toFixed(3), r.status]));
      },
    };
  }

  /* the transmission view of Loss Reports */
  return { mount, unmount() { TrnGrid.stop(); }, report: _report };
})();
