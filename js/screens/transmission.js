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
  trn_sub:          { en: 'Energy and loss from the substation line meters to the 22 kV outgoing feeders. Gives B to level 1 and E to Distribution.', km: 'ថាមពល និង Loss ពីនាឡិកាស្ទង់ខ្សែនៅអនុស្ថានីយ៍ ដល់ Feeder 22 kV ចេញ។ ផ្តល់ B ទៅកម្រិត ១ និង E ទៅនាយកដ្ឋានចែកចាយ។' },
  trn_kpi_gs:       { en: 'Substations (GS)',                              km: 'អនុស្ថានីយ៍ (GS)' },
  trn_kpi_files:    { en: 'Excel files today',                             km: 'ឯកសារ Excel សព្វថ្ងៃ' },
  trn_kpi_close:    { en: 'Month close today',                             km: 'ការបញ្ជាក់ប្រចាំខែសព្វថ្ងៃ' },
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
  sending:          { en: 'Sending (MWh)',                                 km: 'ចុងផ្ញើ (MWh)' },
  receiving:        { en: 'Receiving (MWh)',                               km: 'ចុងទទួល (MWh)' },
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
  ch_split_sub:     { en: 'Each period uses the formula valid on those days (TFR‑09)', km: 'រយៈពេលនីមួយៗប្រើរូបមន្តដែលមានសុពលភាពក្នុងថ្ងៃទាំងនោះ (TFR‑09)' },
  period:           { en: 'Period',                                        km: 'រយៈពេល' },
  days:             { en: 'days',                                          km: 'ថ្ងៃ' },
  cut_loss:         { en: 'Loss period: 1st 00:00 → month end 24:00',      km: 'រយៈពេល Loss៖ ថ្ងៃទី ១ ០០:០០ → ចុងខែ ២៤:០០' },
  cut_bill:         { en: 'Billing period C, D: day 27',                   km: 'រយៈពេល Billing C, D៖ ថ្ងៃទី ២៧' },
  cut_same_lp:      { en: 'Both periods come from the same load profile (TFR‑05).', km: 'រយៈពេលទាំងពីរ គណនាពី Load Profile ដដែល (TFR‑05)។' },
  cd_customers:     { en: 'Large customers C, D at the GS',                km: 'អតិថិជនធំ C, D នៅ GS' },
  cd_month:         { en: 'Month end 24:00 (kWh)',                         km: 'ចុងខែ ២៤:០០ (kWh)' },
  cd_day27:         { en: 'Day 27 (kWh)',                                  km: 'ថ្ងៃទី ២៧ (kWh)' },
  readings_title:   { en: 'Readings at month end 24:00',                   km: 'អំណាននៅចុងខែ ២៤:០០' },
  readings_rule:    { en: 'A month is calculated only when all its readings are in, so no negative figures appear for months not yet read.', km: 'គណនាខែណាមួយ តែពេលមានអំណានគ្រប់ ដើម្បីកុំឲ្យមានតួលេខអវិជ្ជមាន សម្រាប់ខែដែលមិនទាន់ស្រង់លេខ។' },
  manual_entered:   { en: 'Manual entered',                                km: 'បានបញ្ចូលដោយដៃ' },
  complete:         { en: 'Complete',                                      km: 'គ្រប់' },
  incomplete:       { en: 'Incomplete',                                    km: 'មិនគ្រប់' },
  handover_b:       { en: 'B → level 1',                                   km: 'B → កម្រិត ១' },
  handover_e:       { en: 'E → Distribution (22 kV feeders)',              km: 'E → ចែកចាយ (Feeder 22 kV)' },
  feeder_key:       { en: 'Key: GS code + feeder number',                  km: 'កូដ៖ កូដ GS + លេខ Feeder' },
  pilot_set:        { en: 'Pilot',                                         km: 'សាកល្បង' },
  other_feeders:    { en: 'Other feeders',                                 km: 'Feeder ផ្សេងទៀត' },
  trn_confirm_q:    { en: 'Confirm B, E and loss L1–L2 for {{month}}?',     km: 'បញ្ជាក់ B, E និង Loss L1–L2 សម្រាប់ {{month}}?' },
  trn_confirm_block:{ en: 'Readings are not complete for this month.',     km: 'អំណានខែនេះមិនទាន់គ្រប់។' },
  trn_confirmed:    { en: 'B and E confirmed and handed over',             km: 'បានបញ្ជាក់ B និង E ហើយប្រគល់' },
  sld_title:        { en: 'Single line diagram · GS‑X',                    km: 'Diagram ខ្សែតែមួយ · GS‑X' },
  sld_sub:          { en: 'Drawn from the GS monthly sheet (Oct 2025). The transmission .vsdx has not been received (TF‑10).', km: 'គូរពីតារាងអនុស្ថានីយ៍ប្រចាំខែ (តុលា ២០២៥)។ មិនទាន់ទទួល .vsdx នៃបណ្តាញបញ្ជូន (TF‑10)។' },
  sld_other:        { en: 'Single line diagram not received for this GS', km: 'មិនទាន់ទទួល Diagram ខ្សែតែមួយ សម្រាប់ GS នេះ' },
  rep_consolidated: { en: 'Consolidated report · all GS',                  km: 'របាយការណ៍សរុប · គ្រប់ GS' },
  rep_detailed:     { en: 'Detailed report · per GS',                      km: 'របាយការណ៍លម្អិត · តាម GS' },
  rep_letter:       { en: 'Monthly letter to the Director General',        km: 'លិខិតប្រចាំខែជូនអគ្គនាយក' },
  rep_zone:         { en: 'High-loss lines by zone',                       km: 'ខ្សែដែលមាន Loss ខ្ពស់តាម Zone' },
  print_pdf:        { en: 'PDF (print)',                                   km: 'PDF (Print)' },
  excel_csv:        { en: 'Excel (CSV)',                                   km: 'Excel (CSV)' },
  highest_line:     { en: 'Highest line',                                  km: 'ខ្សែខ្ពស់បំផុត' },
  trn_alerts:       { en: 'Transmission alerts',                           km: 'ការជូនដំណឹងបញ្ជូន' },
  alert_rules:      { en: 'Rollover · Main vs Backup above threshold · negative loss · segment with no data · month identical to the previous one', km: 'នាឡិកាស្ទង់វិលលេខ · Main និង Backup លើសកម្រិត · Loss អវិជ្ជមាន · ចន្លោះខ្សែគ្មានទិន្នន័យ · ខែនេះដូចខែមុនទាំងស្រុង' },
});

const TransmissionScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _gs = 'GS‑X';
  let _chGs = 'GS12';
  let _repGs = 'GS‑X';

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = {
      '/trn/substations': _substations, '/trn/loss': _loss, '/trn/sources': _sources, '/trn/changes': _changes,
      '/trn/cutoff': _cutoff, '/trn/sld': _sld, '/trn/report': _report,
    }[path] || _substations;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: i18n.t('trn_title') + ' · ' + i18n.t(Sidebar.findItem(path).label),
      sub: i18n.t('trn_sub'),
      tabs: Sidebar.groupItems('trn'), active: path,
      actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    if (body.bind) body.bind($c);
  }

  const mwh = v => v === null || v === undefined ? UI.noData() : UI.num(v / 1000, 0);
  const zoneName = z => z ? i18n.L(TrnData.ZONES[z].km, TrnData.ZONES[z].en) : '—';
  const chChip = t => `<span class="ch-chip ch-${t}">${i18n.t(t)}</span>`;

  /* ═══ 1. Substations (GS) ═════════════════════════════ */
  function _substations() {
    const m = DataService.getMonth();
    const T = TrnData.TOTALS;
    const loss = TrnData.gsLoss(m);
    const meters = TrnData.GS.reduce((s, g) => s + g.meters, 0), hes = TrnData.GS.reduce((s, g) => s + g.hes, 0);
    const al = TrnData.alerts(m);

    const rows = loss.map(r => {
      const g = TrnData.GS.find(x => x.code === r.code) || {};
      return { cls: r.agg ? 'row-agg' : '', cells: [
        r.agg ? i18n.t('other_gs', { n: r.n }) : `<a class="link" data-gs="${r.code}">${r.code}</a>${r.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`,
        r.kv, zoneName(r.zone),
        r.agg ? '—' : g.meters, r.agg ? '—' : `${g.hes} / ${g.meters - g.hes}`,
        UI.gwh(r.eIn, 1), UI.lossPct(r.pct, { warn: 1, crit: 2 }),
        r.bus230 === null || r.bus230 === undefined ? '—' : `<span class="${r.bus230 < 0 ? 'err-txt' : ''}">${UI.num(r.bus230)}</span>`,
        UI.status(r.status),
      ] };
    });

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('trn_kpi_gs'), value: T.gs, sub: L('Solar 13 · BESS 3 · ចន្លោះខ្សែ 192', 'Solar 13 · BESS 3 · 192 line segments'), badge: UI.studyBadge('6.A') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_files'), value: T.files, sub: L('ភ្ជាប់ដោយ VLOOKUP → ទិន្នន័យតែមួយក្នុង OMMD', 'tied with VLOOKUP → one data set in OMMD'), badge: UI.studyBadge('TF‑01') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_close'), value: T.closeWeeks + ' <small>' + i18n.t('weeks') + '</small>', sub: L('គោលដៅ៖ គណនាស្វ័យប្រវត្តិពីអំណាន', 'target: computed from readings'), badge: UI.studyBadge('6') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_hes'), value: UI.num(hes / meters * 100, 0) + '%', sub: hes + ' / ' + meters + ' · ' + L('ផ្សេងទៀតបញ្ចូលដោយដៃ', 'rest entered by hand'), badge: UI.sampleBadge() })}
        </div>` +
        UI.card({ title: i18n.t('pg_trn_gs') + ' · ' + UI.monthLabel(m), sub: L('ចុចកូដ GS ដើម្បីមើលទីតាំងនាឡិកាស្ទង់ (Main, Backup, CT, VT, មេគុណ, register)', 'Click a GS code to see its meter locations (Main, Backup, CT, VT, multiplier, register)'), right: UI.sampleBadge(),
          body: UI.table([
            { label: i18n.t('gs') }, { label: i18n.t('voltage') }, { label: i18n.t('zone') }, { label: i18n.t('meters'), align: 'r' },
            { label: 'HES / Offline', align: 'r' }, { label: i18n.t('energy_in') + ' (GWh)', align: 'r' }, { label: i18n.t('gs_loss'), align: 'r' },
            { label: i18n.t('bus230') + ' (kWh)', align: 'r' }, { label: i18n.t('status') },
          ], rows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('trn_alerts'), sub: i18n.t('alert_rules'), right: UI.sampleBadge(),
          body: al.length ? `<div class="rank-list">${al.map((a, i) => `
            <div class="rank-row"><div class="rank-no">${i + 1}</div>
              <div class="rank-body"><div class="rank-where">${UI.esc(a.where)}</div><div class="rank-meta">${i18n.L(a.type_km, a.type_en)} · ${UI.monthLabel(a.month)}</div></div>
              <div class="rank-val">${a.kwh === null ? UI.noData() : UI.num(a.kwh) + ' kWh'}<div class="rank-pct">${a.pct === null ? '' : UI.num(a.pct, 2) + '%'}</div></div>
            </div>`).join('')}</div>` : `<div class="empty-cell">${L('គ្មានការជូនដំណឹងខែនេះ', 'No alerts this month')}</div>` }),
      bind($c) { $c.querySelectorAll('[data-gs]').forEach(a => a.onclick = () => _pointsModal(a.dataset.gs)); },
    };
  }

  function _pointsModal(code) {
    const g = TrnData.GS.find(x => x.code === code);
    const pts = code === 'GS‑X'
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
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${code} · ${i18n.t('meas_points')} ${UI.sampleBadge()}</div></div>
      <div class="modal-body">${UI.table([
        { label: L('ចំណុច', 'Point') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') }, { label: i18n.t('role') }, { label: i18n.t('serial') },
        { label: 'CT' }, { label: 'VT' }, { label: i18n.t('multiplier'), align: 'r' }, { label: i18n.t('register') }, { label: i18n.t('source') },
      ], rows)}
      <div class="note-line">${L('លេខស៊េរីរក្សាជាអត្ថបទ។ ទិសដៅថាមពលអាស្រ័យលើ register (ខ្សែ 278 និង 279 ប្រើ 2.8.0, TF‑08)។ តួនាទី និងមេគុណត្រូវបញ្ជាក់ មុនគណនា Loss ត្រង់ស្វូ (TF‑09)។', 'Serial numbers are kept as text. Energy direction depends on the register (lines 278 and 279 use 2.8.0, TF‑08). Roles and multipliers must be confirmed before transformer loss is computed (TF‑09).')}</div></div>
      <div class="modal-footer"><button class="btn btn-primary" data-x>${i18n.t('close')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
  }

  /* ═══ 2. Line, transformer & busbar loss ══════════════ */
  function _loss() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const gs = TrnData.gsLoss(m);
    const lines = TrnData.lineLoss(m);
    const sum = k => gs.reduce((s, r) => s + r[k], 0);
    const isOct = m === '2026-10';

    const partsRows = [
      [i18n.t('line_loss') + ' (GS → GS)', 'L1', UI.num(b.l1.kwh), UI.pct(b.l1.kwh / b.aTrn * 100), UI.status(b.l1.status)],
      [i18n.t('tr_loss') + ' HV → Incoming', 'L2', UI.num(sum('tr')), UI.pct(sum('tr') / b.aTrn * 100), UI.status('measured')],
      [i18n.t('mv_loss'), 'L2', UI.num(sum('mv')), UI.pct(sum('mv') / b.aTrn * 100), UI.status('measured')],
      [i18n.t('imp22_loss'), 'L2', UI.num(sum('imp')), UI.pct(sum('imp') / b.aTrn * 100), UI.status('measured')],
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
          ${UI.kpi({ label: i18n.t('line_loss') + ' (L1)', value: UI.pct(b.l1.pct), sub: UI.gwh(b.l1.kwh, 2) + ' GWh · ' + L('ចន្លោះខ្សែ 192', '192 segments'), badge: UI.status(b.l1.status) + ' ' + UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
          ${UI.kpi({ label: L('Loss ក្នុង GS (L2)', 'Loss inside GS (L2)'), value: UI.pct(b.l2.pct), sub: UI.gwh(b.l2.kwh, 2) + ' GWh · ' + L('ត្រង់ស្វូ + busbar', 'transformer + busbar'), badge: UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
          ${UI.kpi({ label: L('Loss បញ្ជូនសរុប', 'Total transmission loss'), value: UI.pct(b.trn.pct), sub: i18n.t('dash_ytd', { m: UI.monthLabel(m, true) }) + ': ' + UI.pct(DataService.ytd(m).trnPct), badge: UI.srcBadge(b.trn.src, '2') })}
          ${UI.kpi({ label: i18n.t('energy_in'), value: UI.gwh(b.aTrn) + ' <small>GWh</small>', sub: L('ថាមពលចូលតាមប្រភព', 'energy in by source'), badge: UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1') })}
        </div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('Loss តាមផ្នែក', 'Loss by part') + ' · ' + UI.monthLabel(m), sub: L('% នៃថាមពលចូល', '% of energy in'),
            body: UI.table([{ label: L('ផ្នែក', 'Part') }, { label: i18n.t('level') }, { label: 'kWh', align: 'r' }, { label: '%', align: 'r' }, { label: i18n.t('status') }], partsRows,
              { foot: [i18n.t('total'), '', UI.num(b.trn.kwh), UI.pct(b.trn.pct), ''] }) +
              (isOct ? `<div class="note-line warn">⚠ ${L('លិខិតជូនអគ្គនាយកបង្ហាញសរុប 2.58% (45,993,396 kWh) ខុសពីផលបូកផ្នែក 2.68%។', 'The letter to the Director General shows a total of 2.58% (45,993,396 kWh), which differs from the sum of parts 2.68%.')} ${UI.confirmBadge()}</div>` : '') })}
          ${UI.card({ title: L('រូបមន្តដែលប្រើ', 'Formulas used'), sub: L('Present GS Loss v5 (មេសា ២០២៥) · រក្សាជាទិន្នន័យ មានថ្ងៃ និងកំណែ (TFR‑07)', 'Present GS Loss v5 (Apr 2025) · kept as data with dates and versions (TFR‑07)'),
            right: UI.studyBadge('6.A.1'),
            body: UI.table([{ label: 'Loss' }, { label: i18n.t('formula') }], TrnData.FORMULAS.map(f => [i18n.t(f.key), `<code class="expr">${f.expr}</code>`])) })}
        </div>` +
        UI.card({ title: L('Loss ក្នុង GS (ត្រង់ស្វូ និង busbar)', 'Loss inside each GS (transformer and busbar)'), sub: L('Auxiliary ត្រូវដកចេញ · MWh', 'auxiliary taken out · MWh'), right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('energy_in'), align: 'r' }, { label: i18n.t('tr_loss'), align: 'r' }, { label: i18n.t('mv_loss'), align: 'r' },
            { label: i18n.t('imp22_loss'), align: 'r' }, { label: i18n.t('bus230'), align: 'r' }, { label: i18n.t('gs_loss'), align: 'r' }, { label: i18n.t('status') }], gsRows,
            { foot: [i18n.t('total'), mwh(sum('eIn')), mwh(sum('tr')), mwh(sum('mv')), mwh(sum('imp')), '', UI.pct(b.l2.pct), ''] }), cls: 'mb-md' }) +
        UI.card({ title: L('Line Loss តាមចន្លោះខ្សែ', 'Line loss by segment'), sub: L('(ចុងផ្ញើ − ចុងទទួល) ÷ ចុងផ្ញើ · ភ្ជាប់ចុងទាំងពីរនៃខ្សែ', '(sending − receiving) ÷ sending · both ends of the line paired'), right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('segment') }, { label: i18n.t('from_to') }, { label: i18n.t('voltage') }, { label: i18n.t('sending'), align: 'r' },
            { label: i18n.t('receiving'), align: 'r' }, { label: 'Loss (MWh)', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], lnRows,
            { foot: [i18n.t('total'), '', '', '', '', mwh(b.l1.kwh), UI.pct(b.l1.pct), ''] }) +
            `<div class="note-line">${L('ខ្សែ 171 ជា T‑Connection៖ ចុងទទួលបែងចែក GS78 និង GS KPS ដូច្នេះតម្លៃជាការប៉ាន់ស្មាន។ តម្លៃអវិជ្ជមាន ឬបាត់ បង្ហាញស្ថានភាព ហើយមិនលាក់ទេ (TFR‑12)។', 'Line 171 is a T‑Connection: the receiving end is split between GS78 and GS KPS, so the value is estimated. Negative or missing values show their status and are never hidden (TFR‑12).')}</div>` }),
    };
  }

  /* ═══ 3. Energy in by source ══════════════════════════ */
  function _sources() {
    const m = DataService.getMonth();
    const s = TrnData.sources(m);
    const colors = ['#3B82F6', '#6B7280', '#F59E0B', '#FBBF24', '#8B5CF6', '#EC4899', '#10B981', '#94A3B8'];
    const rows = s.rows.map((r, i) => [
      `<span class="dot" style="background:${colors[i]}"></span>${i18n.t(r.key)}${r.bess ? ' ' + UI.confirmBadge() : ''}`,
      r.n || '—', UI.gwh(r.kwh, 1), UI.pct(r.kwh / s.total * 100, 1), UI.status(r.status),
    ]);
    const impRows = s.imports.map(i => [i18n.L(i.km, i.en), UI.gwh(i.kwh, 1), UI.status(i.status)]);
    const ms = DataService.MONTHS;

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('energy_in') + ' · ' + UI.monthLabel(m), value: UI.gwh(s.total) + ' <small>GWh</small>', sub: L('ខែតុលា ២០២៦៖ ប្រភព 48 និង BESS 6 = 1,781.7 GWh', 'Oct 2026: 48 sources and 6 BESS = 1,781.7 GWh'), badge: UI.studyBadge('6.A.1') })}
          ${UI.kpi({ label: L('សន្លឹកប្រភព', 'Source sheets'), value: 60, sub: L('ជំនួសដោយទិន្នន័យ HES និងបញ្ចូលដោយដៃ', 'replaced by HES data and manual entry'), badge: UI.studyBadge('6.A.1') })}
          ${UI.kpi({ label: i18n.t('src_reverse'), value: UI.gwh(s.rows.find(r => r.reverse).kwh, 1) + ' <small>GWh</small>', sub: L('រាប់ជាប្រភពចូល GS (TFR‑08)', 'counted as a source into the GS (TFR‑08)'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: 'BESS', value: L('Net ឬ Gross?', 'Net or gross?'), sub: L('សេចក្តីសម្រេច ផ្នែកទី ១០', 'decision, section 10'), badge: UI.confirmBadge() })}
        </div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('pg_trn_src') + ' · ' + UI.monthLabel(m), sub: L('ប្រភពដើមនៃ Loss បញ្ជូន គឺថាមពលដែលមកដល់អនុស្ថានីយ៍', 'The origin for transmission loss is the energy that reaches the substation'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('source') }, { label: i18n.t('n_points'), align: 'r' }, { label: 'GWh', align: 'r' }, { label: i18n.t('share'), align: 'r' }, { label: i18n.t('status') }], rows,
              { foot: [i18n.t('total'), '48 + 6', UI.gwh(s.total, 1), '100%', ''] }) })}
          <div>
            ${UI.card({ title: L('ចំណែកតាមប្រភព', 'Share by source'), body: `<div class="donut-wrap" id="src-donut"></div>`, cls: 'mb-md' })}
            ${UI.card({ title: i18n.t('src_import'), sub: L('Scope នៃប្រភពក្រៅប្រទេសត្រូវបញ្ជាក់', 'Scope of foreign sources to confirm'),
              body: UI.table([{ label: i18n.t('source') }, { label: 'GWh', align: 'r' }, { label: i18n.t('status') }], impRows) +
                `<div class="note-line">${L('ករណីក្នុងការសិក្សា៖ ថៃ ខែវិច្ឆិកា −443 GWh ព្រោះខែនោះមិនទាន់ស្រង់លេខ។ ELMS គណនាខែ តែពេលអំណានគ្រប់។', 'Study case: Thailand, November −443 GWh because that month was not read yet. ELMS calculates a month only when all readings are in.')}</div>` })}
          </div>
        </div>` +
        UI.card({ title: L('ថាមពលចូលប្រចាំខែ ឆ្នាំ ២០២៦ (GWh)', 'Monthly energy in, 2026 (GWh)'), right: UI.sampleBadge(), body: '<div id="src-bars"></div>' }),
      bind($c) {
        Chart.donut($c.querySelector('#src-donut'), s.rows.map((r, i) => ({ pct: r.kwh / s.total * 100, color: colors[i] })), { centerLabel: UI.gwh(s.total, 0), centerSub: 'GWh' });
        const per = ms.map(TrnData.sources);
        Chart.bar($c.querySelector('#src-bars'), s.rows.slice(0, 7).map((r, i) => ({
          label: i18n.t(r.key), color: colors[i], data: per.map(p => +(p.rows[i].kwh / 1e6).toFixed(1)),
        })), ms.map(x => UI.monthLabel(x, true)), { stacked: true });
      },
    };
  }

  /* ═══ 4. Network changes ══════════════════════════════ */
  function _changes() {
    const m = DataService.getMonth();
    const list = TrnData.changes();
    const sp = TrnData.splitMonth(m, _chGs);
    const rows = list.map(c => ({ cls: c.date.slice(0, 7) === m || (c.until && c.until.slice(0, 7) === m) ? 'row-hl' : '', cells: [
      c.id, c.date + (c.until ? ' → ' + c.until : ''), `<strong>${c.gs}</strong>`, chChip(c.type), UI.esc(c.obj), UI.esc(i18n.L(c.reason_km || c.reason || '', c.reason_en || c.reason || '')), UI.srcBadge(c.src, '6.A.1'),
    ] }));
    const gsWith = [...new Set(list.map(c => c.gs))];
    const bar = sp.periods.map((p, i) => `<div class="split-seg split-${i % 3}" style="flex:${p.days}">
        <div class="split-lbl">${i18n.t('period')} ${i + 1} · ${p.formula}</div><div class="split-days">${p.from}–${p.to} (${p.days} ${i18n.t('days')})</div></div>`).join('');

    return {
      actions: `<button class="btn btn-primary btn-sm" id="ch-add">+ ${i18n.t('ch_add')}</button>`,
      html: UI.card({ title: i18n.t('pg_trn_change'), sub: L('ត្រង់ស្វូ Mobile · T‑Connection · ខ្សែកាត់ចូល GS ថ្មី · ការភ្ជាប់ខ្សែថ្មី · ការផ្លាស់ Feeder — កត់ត្រាជាមួយថ្ងៃ និងមូលហេតុ ជំនួសពណ៌ និងកំណត់សម្គាល់ក្នុង Excel (TF‑07)', 'Mobile transformer · T‑Connection · line cut into a new GS · new line · feeder move — recorded with a date and reason instead of colours and notes in Excel (TF‑07)'),
          body: UI.table([{ label: 'ID' }, { label: i18n.t('ch_date') }, { label: i18n.t('gs') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('ch_obj') }, { label: i18n.t('reason') }, { label: i18n.t('source') }], rows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('ch_split') + ' · ' + UI.monthLabel(m), sub: i18n.t('ch_split_sub'),
          right: `<select class="filter-select" id="ch-gs">${gsWith.map(g => `<option ${g === _chGs ? 'selected' : ''}>${g}</option>`).join('')}</select>`,
          body: `<div class="split-bar">${bar}</div>
            <div class="split-scale"><span>1</span><span>${sp.last} · 24:00</span></div>
            <div class="note-line">${sp.periods.length > 1
              ? L(`${_chGs} មាន ${sp.periods.length} រយៈពេលក្នុងខែនេះ។ ថាមពល និង Loss គណនាដាច់ដោយឡែកតាមរយៈពេល ហើយបូកជាខែ។`, `${_chGs} has ${sp.periods.length} periods this month. Energy and loss are calculated per period, then added for the month.`)
              : L(`${_chGs} គ្មានការផ្លាស់ប្តូរក្នុងខែនេះ៖ រូបមន្តតែមួយសម្រាប់ខែទាំងមូល។`, `${_chGs} has no change this month: one formula for the whole month.`)}</div>` }),
      bind($c) {
        $c.querySelector('#ch-gs').onchange = e => { _chGs = e.target.value; Router.reload(); };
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
        <div class="note-line">${L('ការផ្លាស់ប្តូរ និងរូបមន្តថ្មីត្រូវកត់ក្នុង Audit log (TFR‑10)។', 'The change and its new formula are written to the audit log (TFR‑10).')}</div>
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
    const b = DataService.balance(m);
    const cd = TrnData.cdEnergy(m);
    const rd = TrnData.readings(m);
    const fe = TrnData.feederE(m);
    const cf = DataService.confirmation(m).trn;
    const incomplete = rd.filter(r => !r.complete);
    const [y, mo] = m.split('-').map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    const prev = UI.monthLabel(DataService.MONTHS[Math.max(0, DataService.MONTHS.indexOf(m) - 1)], true);

    const cdRows = cd.map(c => [`<strong>${UI.esc(c.name)}</strong> ${c.src === 'study' ? UI.studyBadge('6') : UI.sampleBadge()}`, c.cls, c.gs, c.kv, UI.kwh(c.month), UI.kwh(c.day27), `<span class="muted-sm">${c.diff > 0 ? '+' : ''}${UI.num(c.diff)}</span>`]);
    const rdRows = rd.map(r => ({ cls: r.complete ? '' : 'row-alert', cells: [`<strong>${r.code}</strong>`, r.meters, r.hes, r.offline, `${r.manualIn} / ${r.offline}`,
      r.complete ? `<span class="badge badge-success">${i18n.t('complete')}</span>` : `<span class="badge badge-error">${i18n.t('incomplete')}</span>`] }));
    const feRows = fe.map(f => ({ cls: f.agg ? 'row-agg' : '', cells: [f.agg ? i18n.t('other_feeders') : `<strong>${f.key}</strong>`, f.agg ? '' : f.gs, f.agg ? '' : f.f,
      f.pilot ? `<span class="badge badge-info">${i18n.t('pilot_set')} ${f.pilot}</span>` : '', mwh(f.kwh), UI.status(f.status)] }));

    const cfHtml = cf.state === 'confirmed'
      ? `<span class="badge badge-success">✓ ${i18n.t('cf_confirmed_by', { who: cf.by, date: cf.date })}</span>`
      : `<button class="btn btn-primary btn-sm" id="trn-confirm">${i18n.t('cf_confirm_btn')}</button>`;

    return {
      html: UI.card({ title: L('រយៈពេលពីរ ពី Load Profile ដដែល', 'Two periods from the same load profile'), sub: i18n.t('cut_same_lp'), cls: 'mb-md',
          body: `<div class="period-grid">
            <div class="period-box p-loss"><div class="period-h">${i18n.t('cut_loss')}</div>
              <div class="period-line"><span>1 ${UI.monthLabel(m, true)} 00:00</span><span class="period-track"></span><span>${last} ${UI.monthLabel(m, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Loss កម្រិត ១–២ និងការប្រគល់ B, E', 'used for loss levels 1–2 and the B, E hand-over')}</div></div>
            <div class="period-box p-bill"><div class="period-h">${i18n.t('cut_bill')}</div>
              <div class="period-line"><span>28 ${prev} 00:00</span><span class="period-track"></span><span>27 ${UI.monthLabel(m, true)} 24:00</span></div>
              <div class="period-n">${L('ប្រើសម្រាប់ Billing អតិថិជនធំ C, D (K‑Cement, Chip Mong)', 'used for billing large customers C, D (K‑Cement, Chip Mong)')}</div></div>
          </div>` }) +
        `<div class="dashboard-grid-2 grid-eq">
          ${UI.card({ title: i18n.t('readings_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('readings_rule'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('meters'), align: 'r' }, { label: 'HES', align: 'r' }, { label: 'Offline', align: 'r' }, { label: i18n.t('manual_entered'), align: 'r' }, { label: i18n.t('status') }], rdRows) })}
          ${UI.card({ title: i18n.t('cd_customers'), sub: L('តម្លៃពីរ ពី Load Profile ដដែល · អតិថិជនធំគិតជាថាមពលចេញ (TFR‑08)', 'Two values from the same load profile · large customers count as energy out (TFR‑08)'),
            body: UI.table([{ label: i18n.t('customers') }, { label: L('ថ្នាក់', 'Class') }, { label: i18n.t('gs') }, { label: i18n.t('voltage') }, { label: i18n.t('cd_month'), align: 'r' }, { label: i18n.t('cd_day27'), align: 'r' }, { label: 'Δ', align: 'r' }], cdRows) +
              `<div class="note-line">${L('ត្រូវបញ្ជាក់ថា C និង D ចេញវិក្កយបត្រក្នុង Oone Billing ឬទេ (ផ្នែកទី ៨)។', 'To confirm whether C and D are billed in Oone Billing (section 8).')} ${UI.confirmBadge()}</div>` })}
        </div>` +
        UI.card({ title: L('ការប្រគល់ពីនាយកដ្ឋានបញ្ជូន', 'Hand-over from the Transmission Dept') + ' · ' + UI.monthLabel(m), right: cfHtml,
          sub: incomplete.length ? `<span class="err-txt">${i18n.t('trn_confirm_block')} (${incomplete.map(r => r.code).join(', ')})</span>` : L('អំណានគ្រប់ · អាចបញ្ជាក់បាន', 'Readings complete · ready to confirm'),
          body: `<div class="handover-grid">
            <div class="handover-box"><div class="handover-h">${i18n.t('handover_b')}</div><div class="handover-v">${UI.gwh(b.B, 1)} <small>GWh</small></div>
              <div class="muted-sm">A ${UI.gwh(b.aTrn, 1)} − L1 ${UI.gwh(b.l1.kwh, 2)} GWh</div>${UI.status(b.l1.status)}</div>
            <div class="handover-box"><div class="handover-h">C + D</div><div class="handover-v">${UI.gwh(b.CD, 1)} <small>GWh</small></div>
              <div class="muted-sm">${L('ទៅនាយកដ្ឋានចែកចាយ (Billing)', 'to Distribution (billing)')}</div>${UI.status('measured')}</div>
            <div class="handover-box"><div class="handover-h">${i18n.t('handover_e')}</div><div class="handover-v">${UI.gwh(b.E, 1)} <small>GWh</small></div>
              <div class="muted-sm">B − L2 − (C + D)</div>${UI.status('measured')}</div>
          </div>` +
          UI.table([{ label: 'Feeder (GS + F)' }, { label: i18n.t('gs') }, { label: 'Feeder' }, { label: '' }, { label: 'MWh', align: 'r' }, { label: i18n.t('status') }], feRows) +
          `<div class="note-line">${i18n.t('feeder_key')} — ${L('ដូចជា GS39 F7 (ស្នើពីតារាងអនុស្ថានីយ៍)', 'such as GS39 F7 (proposed from the substation sheet)')} ${UI.confirmBadge()}</div>` }),
      bind($c) {
        const $b = $c.querySelector('#trn-confirm');
        if ($b) $b.onclick = () => {
          if (incomplete.length) { Toast.show(i18n.t('trn_confirm_block'), 'warning', 4000); return; }
          Modal.confirm({ title: i18n.t('cf_confirm_btn'), message: i18n.t('trn_confirm_q', { month: UI.monthLabel(m) }), confirmText: i18n.t('confirm'),
            onConfirm: () => { const u = AuthService.getUser(); TrnData.confirmTrn(m, u ? u.name : 'Transmission Dept'); Toast.show(i18n.t('trn_confirmed'), 'success'); Router.reload(); } });
        };
      },
    };
  }

  /* ═══ 6. Single line diagram ══════════════════════════ */
  function _sld() {
    const m = DataService.getMonth();
    const gsList = TrnData.GS.map(g => g.code);
    const sel = `<select class="filter-select" id="sld-gs">${gsList.map(g => `<option ${g === _gs ? 'selected' : ''}>${g}</option>`).join('')}</select>`;
    if (_gs !== 'GS‑X') {
      return {
        html: UI.card({ title: i18n.t('pg_trn_sld') + ' · ' + _gs, right: sel,
          body: `<div class="next-step"><div class="next-step-icon">📐</div><div class="next-step-title">${i18n.t('sld_other')}</div>
            <div class="next-step-desc">${L('ស្នើ Diagram ខ្សែតែមួយ (.vsdx) ពីនាយកដ្ឋានបញ្ជូន (TF‑10) ហើយនាំចូល ពេលទទួលបាន (TFR‑16)។', 'Request the single line diagram (.vsdx) from the Transmission Dept (TF‑10) and import it when received (TFR‑16).')}</div></div>` }),
        bind($c) { $c.querySelector('#sld-gs').onchange = e => { _gs = e.target.value; Router.reload(); }; },
      };
    }
    const d = TrnData.sld(m);
    return {
      html: UI.card({ title: i18n.t('sld_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('sld_sub'), right: sel + UI.confirmBadge() + UI.sampleBadge(),
        body: `<div class="sld-wrap">${_sldSvg(d)}</div>
          <div class="sld-legend">${UI.status('measured')}${UI.status('estimated')}${UI.status('missing')}
            <span class="muted-sm">↓ ${L('ចូល', 'in')} · ↑ ${L('ចេញ', 'out')} · MWh</span></div>` }),
      bind($c) { $c.querySelector('#sld-gs').onchange = e => { _gs = e.target.value; Router.reload(); }; },
    };
  }

  function _sldSvg(d) {
    const W = 1120, H = 600;
    const col = st => st === 'missing' ? 'var(--c-error)' : st === 'estimated' ? 'var(--c-warning)' : 'var(--c-success)';
    const val = (v, st) => st === 'missing' || v === null ? '—' : UI.num(v / 1000, 0);
    let g = '';
    const bus = (x1, x2, y, label) => {
      g += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="sld-bus"/>`;
      g += `<text x="${x1 - 8}" y="${y + 4}" text-anchor="end" class="sld-bus-lbl">${label}</text>`;
    };
    const bay = (x, y1, y2, id, sub, v, st, dir, labelAbove) => {
      g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="sld-wire" stroke="${st === 'spare' ? 'var(--c-border-2)' : 'var(--c-text-2)'}" ${st === 'spare' ? 'stroke-dasharray="4 3"' : ''}/>`;
      g += `<rect x="${x - 5}" y="${(y1 + y2) / 2 - 5}" width="10" height="10" class="sld-brk"/>`;
      const ty = labelAbove ? Math.min(y1, y2) - 30 : Math.max(y1, y2) + 14;
      g += `<text x="${x}" y="${ty}" text-anchor="middle" class="sld-id">${id}</text>`;
      if (sub) g += `<text x="${x}" y="${ty + 11}" text-anchor="middle" class="sld-sub">${sub}</text>`;
      if (st !== 'spare') g += `<text x="${x}" y="${ty + (sub ? 23 : 12)}" text-anchor="middle" class="sld-val" fill="${col(st)}">${dir === 'in' ? '↓' : dir === 'out' ? '↑' : ''}${val(v, st)}</text>`;
    };
    const trSym = (x, y, id, mva, v) => {
      g += `<circle cx="${x}" cy="${y - 7}" r="11" class="sld-tr"/><circle cx="${x}" cy="${y + 7}" r="11" class="sld-tr"/>`;
      g += `<text x="${x + 18}" y="${y - 4}" class="sld-id">${id}</text><text x="${x + 18}" y="${y + 8}" class="sld-sub">${mva} MVA</text>`;
      g += `<text x="${x + 18}" y="${y + 20}" class="sld-val" fill="${col('measured')}">${val(v, 'measured')}</text>`;
    };

    /* 230 kV */
    const y230 = 120;
    bus(110, 1060, y230, '230 kV');
    d.lines230.forEach((l, i) => {
      const x = 160 + i * 66;
      bay(x, 54, y230, l.id, l.label, l.v, l.dir === 'spare' ? 'spare' : 'measured', l.dir, true);
    });
    /* 230/115 transformers */
    const y115 = 300;
    d.trs.forEach((t, i) => {
      const x = 720 + i * 110;
      g += `<line x1="${x}" y1="${y230}" x2="${x}" y2="${y115}" class="sld-wire"/>`;
      trSym(x, 210, t.id, t.mva, t.v);
    });
    bus(110, 1060, y115, '115 kV');
    /* 115 kV lines */
    d.lines115.forEach((l, i) => {
      const x = 170 + i * 120;
      bay(x, y115, 370, l.id, l.label, l.v, l.st, l.dir, false);
    });
    /* 115/22 transformers */
    const y22 = 480;
    d.tr22.forEach((t, i) => {
      const x = 520 + i * 160;
      g += `<line x1="${x}" y1="${y115}" x2="${x}" y2="${y22}" class="sld-wire"/>`;
      trSym(x, 390, t.id, t.mva, t.v);
    });
    bus(110, 1060, y22, '22 kV');
    /* 22 kV incoming labels (above bus, near TR) */
    d.inc22.forEach((f, i) => {
      const x = 840 + i * 55;
      bay(x, 430, y22, f.id.split(' ')[0], f.id.split(' ')[1] || L('ចូល', 'in'), f.v, 'measured', 'in', true);
    });
    /* 22 kV outgoing feeders */
    d.out22.forEach((f, i) => {
      const x = 150 + i * 56;
      bay(x, y22, 545, f.id, f.ipp || '', f.v, 'measured', 'out', false);
    });
    /* Aux + capacitor */
    d.aux.forEach((a, i) => bay(1000 + i * 40, y22, 545, a.id, 'Aux', a.v, 'measured', 'out', false));
    g += `<line x1="1080" y1="${y22}" x2="1080" y2="525" class="sld-wire"/><line x1="1068" y1="525" x2="1092" y2="525" class="sld-wire"/><line x1="1068" y1="532" x2="1092" y2="532" class="sld-wire"/>`;
    g += `<text x="1080" y="550" text-anchor="middle" class="sld-sub">Cap.</text>`;

    /* Balance box */
    const gx = d.gx;
    const bx = 170, by = 180;
    g += `<rect x="${bx - 10}" y="${by - 16}" width="250" height="88" rx="8" class="sld-box"/>`;
    g += `<text x="${bx}" y="${by}" class="sld-id">${L('លទ្ធផល Balance', 'Balance results')}</text>`;
    g += `<text x="${bx}" y="${by + 17}" class="sld-sub">${i18n.t('bus230')}: </text><text x="${bx + 225}" y="${by + 17}" text-anchor="end" class="sld-val" fill="${gx.bus230 < 0 ? 'var(--c-error)' : 'var(--c-text)'}">${UI.num(gx.bus230 / 1000, 1)} MWh</text>`;
    g += `<text x="${bx}" y="${by + 33}" class="sld-sub">${i18n.t('tr_loss')}: </text><text x="${bx + 225}" y="${by + 33}" text-anchor="end" class="sld-val">${UI.num(gx.tr / 1000, 1)} MWh</text>`;
    g += `<text x="${bx}" y="${by + 49}" class="sld-sub">${i18n.t('mv_loss')}: </text><text x="${bx + 225}" y="${by + 49}" text-anchor="end" class="sld-val">${UI.num(gx.mv / 1000, 1)} MWh</text>`;
    g += `<text x="${bx}" y="${by + 65}" class="sld-sub">${i18n.t('gs_loss')}: </text><text x="${bx + 225}" y="${by + 65}" text-anchor="end" class="sld-val">${UI.num(gx.pct, 2)}%</text>`;

    return `<svg viewBox="0 0 ${W} ${H}" class="sld-svg" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
  }

  /* ═══ 7. Monthly report ═══════════════════════════════ */
  function _report() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const gs = TrnData.gsLoss(m);
    const zones = TrnData.lossByZone(m);
    const lines = TrnData.lineLoss(m);
    const det = gs.find(r => r.code === _repGs);
    const detLines = lines.filter(l => !l.agg && (l.from === _repGs || l.to.startsWith(_repGs)));
    const isOct = m === '2026-10';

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
          ${UI.card({ title: i18n.t('rep_letter') + ' · ' + UI.monthLabel(m), sub: L('ចេញពីប្រព័ន្ធ ជំនួសតារាង Excel', 'Produced from the system instead of Excel'), right: UI.srcBadge(isOct ? 'study' : 'sample', '6.A.1'),
            body: UI.table([{ label: L('ផ្នែក', 'Part') }, { label: '%', align: 'r' }, { label: 'kWh', align: 'r' }], letterRows,
              { foot: [i18n.t('total') + L(' (ផលបូក)', ' (sum)'), UI.pct(b.trn.pct), UI.num(b.trn.kwh)] }) +
              (isOct ? `<div class="note-line warn">⚠ ${L('សរុបក្នុងលិខិត៖ 2.58% · 45,993,396 kWh', 'Letter total: 2.58% · 45,993,396 kWh')} ${UI.confirmBadge()}</div>` : '') })}
          ${UI.card({ title: i18n.t('rep_zone'), sub: L('ចន្លោះខ្សែក្នុងបញ្ជី', 'Listed segments'), right: UI.sampleBadge(),
            body: UI.table([{ label: i18n.t('zone') }, { label: i18n.t('segment'), align: 'r' }, { label: i18n.t('sending'), align: 'r' }, { label: 'Loss (MWh)', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('highest_line') }], zoneRows) })}
        </div>` +
        UI.card({ title: i18n.t('rep_consolidated') + ' · ' + UI.monthLabel(m), sub: L('MWh · តម្លៃអវិជ្ជមាន ឬបាត់ បង្ហាញស្ថានភាព', 'MWh · negative or missing values show their status'), right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('gs') }, { label: i18n.t('zone') }, { label: i18n.t('energy_in'), align: 'r' }, { label: 'Loss', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], consRows,
            { foot: [i18n.t('total'), '', mwh(b.B), mwh(b.l2.kwh), UI.pct(b.l2.pct), ''] }), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('rep_detailed') + ' · ' + _repGs, right: `<select class="filter-select" id="rp-gs">${TrnData.GS.map(g => `<option ${g.code === _repGs ? 'selected' : ''}>${g.code}</option>`).join('')}</select>`,
          body: `<div class="handover-grid">
              <div class="handover-box"><div class="handover-h">${i18n.t('energy_in')}</div><div class="handover-v">${mwh(det.eIn)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('tr_loss')}</div><div class="handover-v">${mwh(det.tr)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('mv_loss')}</div><div class="handover-v">${mwh(det.mv)} <small>MWh</small></div></div>
              <div class="handover-box"><div class="handover-h">${i18n.t('gs_loss')}</div><div class="handover-v">${UI.lossPct(det.pct, { warn: 1, crit: 2 })}</div>${UI.status(det.status)}</div>
            </div>` +
            (detLines.length ? UI.table([{ label: i18n.t('segment') }, { label: i18n.t('from_to') }, { label: i18n.t('sending'), align: 'r' }, { label: i18n.t('receiving'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }],
              detLines.map(l => [l.id, `${l.from} → ${l.to}`, mwh(l.send), mwh(l.recv), UI.lossPct(l.pct), UI.status(l.status)])) : '') }) +
        `</div>`,
      bind($c) {
        $c.querySelector('#rp-gs').onchange = e => { _repGs = e.target.value; Router.reload(); };
        $c.querySelector('#rp-pdf').onclick = () => window.print();
        $c.querySelector('#rp-csv').onclick = () => ExportService.csv('ELMS_transmission_report_' + m,
          ['GS', 'Zone', 'Energy in kWh', 'Transformer loss kWh', 'MV loss kWh', '22kV import loss kWh', 'GS loss %', 'Data status', 'Source'],
          gs.map(r => [r.agg ? 'Other GS (' + r.n + ')' : r.code, r.zone ? TrnData.ZONES[r.zone].en : '', Math.round(r.eIn), Math.round(r.tr), Math.round(r.mv), Math.round(r.imp), r.pct.toFixed(3), r.status, 'sample']));
      },
    };
  }

  return { mount, unmount() {} };
})();
