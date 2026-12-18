'use strict';
/* ═══════════════════════════════════════════════════════════
   Meter data — Menu OMMD › Loss Management › Meter data
   HES status (meter_type Smart Meter HES / Offline), manual entry
   for offline meters (READING.source = manual), monthly upload of
   customer consumption to OMMD, data status on every value.
   Study sections 1, 3, 8 and 9 (steps 1, 2 and 6).
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  md_sub:        { en: 'Meter data from HES, readings entered by hand, monthly customer consumption and the status of every value.', km: 'ទិន្នន័យនាឡិកាស្ទង់ពី HES អំណានបញ្ចូលដោយដៃ ថាមពលប្រើប្រាស់ប្រចាំខែរបស់អតិថិជន និងស្ថានភាពនៃតម្លៃនីមួយៗ។' },
  hes_conn:      { en: 'Connected to HES',              km: 'ភ្ជាប់ HES' },
  hes_off:       { en: 'Offline (no network)',          km: 'Offline (គ្មានបណ្តាញ)' },
  hes_nodata:    { en: 'Connected, no data this month', km: 'ភ្ជាប់ តែគ្មានទិន្នន័យខែនេះ' },
  hes_silent:    { en: 'Meters on HES that sent no data', km: 'នាឡិកាស្ទង់ក្នុង HES ដែលមិនបានបញ្ជូនទិន្នន័យ' },
  hes_last:      { en: 'Last data',                     km: 'ទិន្នន័យចុងក្រោយ' },
  hes_days:      { en: 'Days',                          km: 'ថ្ងៃ' },
  hes_by_dept:   { en: 'Connection by department',      km: 'ការភ្ជាប់តាមនាយកដ្ឋាន' },
  mn_prev:       { en: 'Previous reading',              km: 'អំណានមុន' },
  mn_cur:        { en: 'Reading at month end',          km: 'អំណានចុងខែ' },
  mn_when:       { en: 'Reading date',                  km: 'ថ្ងៃស្រង់' },
  mn_by:         { en: 'Entered by',                    km: 'បញ្ចូលដោយ' },
  mn_energy:     { en: 'Energy (kWh)',                  km: 'ថាមពល (kWh)' },
  mn_enter:      { en: 'Enter reading',                 km: 'បញ្ចូលអំណាន' },
  mn_fix:        { en: 'Edit reading',                  km: 'កែប្រែអំណាន' },
  mn_new:        { en: 'Enter readings',                km: 'បញ្ចូលអំណាន' },
  mn_import:     { en: 'Import file',                   km: 'នាំចូលឯកសារ' },
  mn_imp_file:   { en: 'Excel / CSV of readings, or a file exported from the meter (CSV / DLMS)', km: 'Excel / CSV នៃអំណាន ឬឯកសារនាំចេញពីនាឡិកាស្ទង់ (CSV / DLMS)' },
  mn_imp_intro:  { en: 'Columns: location, meter, reading at month end 24:00, reading date, read by. The file is checked against the offline meter list before import.', km: 'ជួរឈរ៖ ទីតាំង នាឡិកាស្ទង់ អំណានចុងខែ ២៤:០០ ថ្ងៃស្រង់ អ្នកស្រង់។ ឯកសារត្រូវពិនិត្យធៀបនឹងបញ្ជីនាឡិកាស្ទង់ Offline មុននាំចូល។' },
  mn_src_import: { en: 'Manual import',                 km: 'នាំចូលដោយដៃ' },
  mn_entered_by: { en: 'Entered by {{who}} · {{at}}',   km: 'បញ្ចូលដោយ {{who}} · {{at}}' },
  mn_reader:     { en: 'Read by (staff)',               km: 'ស្រង់ដោយ (បុគ្គលិក)' },
  mn_energy_f:   { en: 'Energy = (reading − previous) × multiplier', km: 'ថាមពល = (អំណាន − អំណានមុន) × មេគុណ' },
  mn_check:      { en: 'Main / Backup check',           km: 'ពិនិត្យ Main / Backup' },
  mn_chk_ok:     { en: 'within the limit',              km: 'ក្នុងកម្រិត' },
  mn_chk_raise:  { en: 'over the limit · alert in Monitoring › Alerts', km: 'លើសកម្រិត · មានការជូនដំណឹងក្នុង ការតាមដាន › ការជូនដំណឹង' },
  mn_no_backup:  { en: 'no Backup meter for this point',  km: 'គ្មាននាឡិកាស្ទង់ Backup សម្រាប់ចំណុចនេះ' },
  mn_mate_wait:  { en: 'the check runs when {{m}} is entered', km: 'ពិនិត្យនៅពេលបញ្ចូល {{m}}' },
  mv_cal:        { en: 'Reading calendar',              km: 'ប្រតិទិនស្រង់អំណាន' },
  rc_sub:        { en: 'Month-end 24:00 reading of each plant and GS with offline meters · 2 reading days after month end', km: 'អំណានចុងខែ ២៤:០០ នៃរោងចក្រ និង GS ដែលមាននាឡិកាស្ទង់ Offline · រយៈពេលស្រង់ ២ ថ្ងៃក្រោយចុងខែ' },
  rc_entered:    { en: 'Entered',                       km: 'បានបញ្ចូល' },
  rc_late:       { en: 'Late',                          km: 'យឺត' },
  rc_missed:     { en: 'Missed',                        km: 'ខកខាន' },
  rc_due:        { en: 'Due',                           km: 'ដល់ពេលស្រង់' },
  rc_entered_d:  { en: 'within the reading days',       km: 'ក្នុងរយៈពេលស្រង់' },
  rc_late_d:     { en: 'entered after them',            km: 'បញ្ចូលក្រោយរយៈពេល' },
  rc_missed_d:   { en: 'not entered, reading days passed', km: 'មិនទាន់បញ្ចូល ហួសរយៈពេល' },
  rc_due_d:      { en: 'next month end 24:00',          km: 'ចុងខែបន្ទាប់ ២៤:០០' },
  mn_waiting:    { en: 'Waiting only',                  km: 'តែកំពុងរង់ចាំ' },
  mn_rule:       { en: 'Staff go to the meter on the reading day, record the register at month end 24:00 and enter it here. Energy = (reading − previous) × multiplier.', km: 'នៅថ្ងៃស្រង់លេខ បុគ្គលិកទៅនាឡិកាស្ទង់ កត់អំណាននៅចុងខែ ២៤:០០ ហើយបញ្ចូលនៅទីនេះ។ ថាមពល = (អំណាន − អំណានមុន) × មេគុណ។' },
  mn_low:        { en: 'The reading is lower than the previous reading.', km: 'អំណានតិចជាងអំណានមុន។' },
  mn_high:       { en: 'The energy is more than 3 times the previous month. Check the reading.', km: 'ថាមពលលើស ៣ ដងនៃខែមុន។ សូមពិនិត្យអំណាន។' },
  up_units:      { en: 'Units uploaded',                km: 'អង្គភាពបាន Upload' },
  up_new:        { en: 'Upload consumption',            km: 'Upload ថាមពលប្រើប្រាស់' },
  up_unit:       { en: 'Unit',                          km: 'អង្គភាព' },
  up_file:       { en: 'File (.xlsx, .csv)',            km: 'ឯកសារ (.xlsx, .csv)' },
  up_cycle:      { en: 'Billing cycle',                 km: 'វដ្ត Billing' },
  up_start:      { en: 'Cycle start',                   km: 'ថ្ងៃចាប់ផ្តើមវដ្ត' },
  up_end:        { en: 'Cycle end',                     km: 'ថ្ងៃបញ្ចប់វដ្ត' },
  up_rows:       { en: 'Rows',                          km: 'ជួរ' },
  up_unmatched:  { en: 'Codes not linked',              km: 'កូដមិនទាន់ភ្ជាប់' },
  up_at:         { en: 'Uploaded',                      km: 'ពេល Upload' },
  up_check:      { en: 'File check',                    km: 'ការពិនិត្យឯកសារ' },
  up_import:     { en: 'Import into OMMD',              km: 'នាំចូល OMMD' },
  up_done:       { en: 'Consumption imported',          km: 'បាននាំចូលថាមពលប្រើប្រាស់' },
  up_waiting:    { en: 'Waiting',                       km: 'កំពុងរង់ចាំ' },
  up_cols:       { en: 'Columns in the file',           km: 'ជួរឈរក្នុងឯកសារ' },
  up_r1:         { en: 'Automatic billing, month end 24:00', km: 'Billing ស្វ័យប្រវត្តិ ចុងខែ ២៤:០០' },
  up_r2:         { en: 'Reading cycle 20th → 19th',     km: 'វដ្តស្រង់លេខ ថ្ងៃ ២០ → ១៩' },
  up_need_file:  { en: 'Choose a file',                 km: 'សូមជ្រើសឯកសារ' },
  up_bad_dates:  { en: 'The cycle end must be after the cycle start', km: 'ថ្ងៃបញ្ចប់វដ្ត ត្រូវនៅក្រោយថ្ងៃចាប់ផ្តើម' },
  ds_title:      { en: 'Data status by department',     km: 'ស្ថានភាពទិន្នន័យតាមនាយកដ្ឋាន' },
  ds_complete:   { en: 'Complete',                      km: 'ភាពពេញលេញ' },
  ds_rule:       { en: 'A blank is never shown as 0. Values that are missing or partial are left out of rankings, and every loss figure shows its coverage.', km: 'តម្លៃទទេ មិនបង្ហាញជា 0 ទេ។ តម្លៃបាត់ ឬមិនពេញ មិនចូលក្នុងចំណាត់ថ្នាក់ ហើយតួលេខ Loss នីមួយៗបង្ហាញភាពគ្របដណ្តប់។' },
  ds_trend:      { en: 'HES data share by month (%)',   km: 'ចំណែកទិន្នន័យពី HES តាមខែ (%)' },
});

i18n.add({
  mv_l12:        { en: 'Plants and GS',                 km: 'រោងចក្រ និង GS' },
  mv_chk:        { en: 'EDC CHECK (cabins)',            km: 'EDC CHECK (កាប៊ីន)' },
  ck_title:      { en: 'EDC CHECK meters not on HES',   km: 'នាឡិកាស្ទង់ EDC CHECK មិនទាន់ភ្ជាប់ HES' },
  ck_sub:        { en: 'Read by hand or with a Handheld at month end 24:00 · energy = (reading − previous) × multiplier', km: 'ស្រង់ដោយដៃ ឬ Handheld នៅចុងខែ ២៤:០០ · ថាមពល = (អំណាន − អំណានមុន) × មេគុណ' },
  ck_import:     { en: 'Import Handheld file',          km: 'នាំចូលឯកសារ Handheld' },
  ck_file:       { en: 'Handheld file (.csv, .txt, .xml)', km: 'ឯកសារ Handheld (.csv, .txt, .xml)' },
  ck_preview:    { en: 'Check file',                    km: 'ពិនិត្យឯកសារ' },
  ck_matched:    { en: 'Matched',                       km: 'ត្រូវគ្នា' },
  ck_unmatched:  { en: 'Not matched',                   km: 'មិនត្រូវគ្នា' },
  ck_serial:     { en: 'Meter serial',                  km: 'លេខនាឡិកាស្ទង់' },
  ck_how:        { en: 'Source',                        km: 'ប្រភព' },
  ck_handheld:   { en: 'Handheld',                      km: 'Handheld' },
  ck_hand:       { en: 'Manual entry',                  km: 'បញ្ចូលដោយដៃ' },
  ck_imported:   { en: '{{n}} readings imported',       km: 'បាននាំចូលអំណាន {{n}}' },
  ck_no_file:    { en: 'Choose a Handheld file',        km: 'សូមជ្រើសឯកសារ Handheld' },
});

const MeterScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _dept = 'all', _wait = '', _mv = 'l12', _deptSet = false, _manualMonth = '';
  /* the Transmission Dept sees its own meters only: no Generation, no Distribution (EDC CHECK) */
  const OWN = () => { if (typeof Access === 'undefined' || Access.isAdmin()) return null; const r = Access.role(); return r && r.role === 'role_trn' ? 'trn' : null; };
  const mine = x => !OWN() || x.dept === OWN();
  /* one department only: its column says the same thing on every row, so it is left out */
  const noDept = (cols, rows) => !OWN() ? [cols, rows] : [cols.slice(1), rows.map(r => Array.isArray(r) ? r.slice(1) : Object.assign({}, r, { cells: r.cells.slice(1) }))];
  /* _wait: '' all · 'wait' waiting only · 'done' entered only (the «waiting only» box and the KPI cards) */
  const _waitOk = r => _wait === 'wait' ? r.waiting : _wait === 'done' ? !r.waiting : true;
  const recordDetails = [];
  let detailEvents;

  function mount(params, path) {
    const $c = document.getElementById('content');
    if (OWN()) { _dept = OWN(); _deptSet = true; if (_mv === 'chk') _mv = 'l12'; }
    const page = { '/meter/hes': _hes, '/meter/manual': _manual, '/meter/upload': _upload, '/meter/status': _status }[path] || _hes;
    recordDetails.length = 0;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: OWN() === 'gen' ? L('អំណាននាឡិកាស្ទង់រោងចក្រ ស្រង់ម៉ោង ២៤:០០ ថ្ងៃចុងខែ ហើយបញ្ចូលដោយដៃ។', 'Plant meter readings, taken at 24:00 on the last day of the month and entered by hand.') : OWN() ? L('អំណាននាឡិកាស្ទង់បញ្ជូន ស្រង់ម៉ោង ២៤:០០ ថ្ងៃចុងខែ ហើយបញ្ចូលដោយដៃ។', 'Transmission meter readings, taken at 24:00 on the last day of the month and entered by hand.') : i18n.t('md_sub'), tabs: Sidebar.groupItems('meter'), active: path, actions: body.actions || '',
      month: path !== '/meter/manual' || _mv !== 'l12' || !!OWN(),
    }) + body.html;
    UI.bindPage($c);
    ElmsPager.bind($c);
    detailEvents?.abort();
    detailEvents = new AbortController();
    $c.addEventListener('click', e => {
      const button = e.target.closest('[data-meter-detail]');
      const row = e.target.closest('tr[data-meter-row]');
      if (button) recordDetails[button.dataset.meterDetail](button);
      else if (row && !e.target.closest('a, button, input, select, label')) {
        const trigger = row.querySelector('[data-meter-detail]');
        recordDetails[trigger.dataset.meterDetail](trigger);
      }
    }, { signal: detailEvents.signal });
    if (body.bind) body.bind($c);
  }
  function detailButton(label, show, accessibleLabel = '') {
    const index = recordDetails.push(show) - 1;
    return `<button type="button" class="meter-detail-link" data-meter-detail="${index}"${accessibleLabel ? ` aria-label="${UI.esc(accessibleLabel)}"` : ''}>${label}</button>`;
  }
  function detailRow(cells, column, show, cls = '') {
    cells[column] = detailButton(cells[column], show);
    return { cls, attrs: 'data-meter-row', cells };
  }
  const locationLabel = () => L('ទីតាំង', 'Location');
  const totalLabel = () => L('សរុប', 'Total');
  const meterCountLabel = () => L('នាឡិកាស្ទង់', 'Meters');
  const fileLabel = () => L('ឯកសារ', 'File');
  const readingStatus = r => r.waiting ? 'missing' : 'manual';
  function detailModal(title, month, fields, trigger, { subtitle = '', badge = '', sections = [] } = {}) {
    UI.detailModal({
      id: UI.esc(title),
      sub: UI.esc([subtitle, UI.monthLabel(month)].filter(Boolean).join(' · ')),
      badge, fields, sections, trigger,
    }).classList.add('meter-detail-modal');
  }
  function hesGroupDetail(m, g, trigger) {
    detailModal(UI.deptLabel(g.dept), m, [
      [totalLabel(), UI.num(g.total)], [i18n.t('hes_conn'), UI.num(g.hes)], [i18n.t('hes_off'), UI.num(g.total - g.hes)],
      [i18n.t('hes_nodata'), UI.num(g.nodata)], [L('ភាគរយភ្ជាប់ HES', 'HES connection rate'), g.total ? UI.num(g.hes / g.total * 100, 1) + '%' : '—'],
    ], trigger, { subtitle: L(...g.label) });
  }
  function silentDetail(m, p, trigger) {
    detailModal(p.meter, m, [
      [i18n.t('department'), UI.deptLabel(p.dept)], [locationLabel(), p.node], [i18n.t('mp_point'), p.point],
      [i18n.t('hes_last'), p.last], [i18n.t('hes_days'), UI.num(p.days)],
    ], trigger, { badge: UI.status(p.days > 3 ? 'missing' : 'partial') });
  }
  function hesLocationDetail(m, dept, r, trigger) {
    const offline = r.total - r.hes;
    const fields = [
      [meterCountLabel(), UI.num(r.total)], [i18n.t('hes_conn'), UI.num(r.hes)], [i18n.t('hes_off'), UI.num(offline)],
      [L('ភាគរយភ្ជាប់ HES', 'HES connection rate'), UI.pct(r.hes / r.total * 100, 1)],
    ];
    if (r.manualIn !== undefined) {
      fields.push([L('អំណាន Offline បានបញ្ចូល', 'Offline readings entered'), UI.num(r.manualIn)], [i18n.t('mn_waiting'), UI.num(offline - r.manualIn)]);
    }
    if (r.context) fields.push([r.feeders ? 'Feeder' : L('ព័ត៌មានបន្ថែម', 'Additional information'), r.context]);
    detailModal(r.name, m, fields, trigger, { subtitle: UI.deptLabel(dept) });
  }
  function summaryDetail(key, m, trigger) {
    const separator = key.indexOf(':');
    const type = key.slice(0, separator);
    const id = key.slice(separator + 1);
    if (type === 'reading') {
      const record = SetupData.manualRows(m).find(x => x.key === id);
      if (record) readingDetail(m, record, [record], trigger);
    } else if (type === 'dept') {
      const group = SetupData.hesStatus(m).groups.find(x => x.dept === id);
      if (group) hesGroupDetail(m, group, trigger);
    } else if (type === 'silent') {
      const meter = SetupData.hesStatus(m).silent.find(x => String(x.id) === id);
      if (meter) silentDetail(m, meter, trigger);
    } else if (type === 'hes') {
      const split = id.indexOf(':');
      const dept = id.slice(0, split);
      const group = SetupData.hesStatus(m).groups.find(g => g.dept === dept);
      const location = group?.locations.find(r => r.id === id.slice(split + 1));
      if (location) hesLocationDetail(m, dept, location, trigger);
    }
  }
  const bar = p => `<div class="mini-bar"><div style="width:${Math.max(0, Math.min(100, p))}%"></div></div> ${UI.num(p, 0)}%`;
  const deptSel = v => OWN() ? UI.deptChip(OWN()) : `<select class="filter-select" id="m-dept"><option value="all">${i18n.t('all_depts')}</option>${['gen', 'trn', 'dst'].map(d => `<option value="${d}" ${v === d ? 'selected' : ''}>${UI.deptLabel(d)}</option>`).join('')}</select>`;

  /* ═══ 1. HES status ══════════════════════════════════ */
  function _hes() {
    const m = DataService.getMonth();
    const H0 = SetupData.hesStatus(m), H = Object.assign({}, H0, { groups: H0.groups.filter(mine), silent: H0.silent.filter(mine) });
    const tot = H.groups.reduce((s, g) => s + g.total, 0), hes = H.groups.reduce((s, g) => s + g.hes, 0), nod = H.groups.reduce((s, g) => s + g.nodata, 0);
    const rows = H.groups.map(g => detailRow([UI.deptChip(g.dept) + `<span class="sub-date meter-detail-sub">${L(...g.label)}</span>`, UI.num(g.total), UI.num(g.hes), UI.num(g.total - g.hes), g.nodata ? `<span class="badge badge-warning">${g.nodata}</span>` : '0', g.total ? bar(g.hes / g.total * 100) : '—'], 0, trigger => hesGroupDetail(m, g, trigger)));
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់', 'Meters'), value: UI.num(tot), sub: OWN() ? L('នាឡិកាស្ទង់នៅ GS', 'meters at the GS') : L('រោងចក្រ GS និង EDC CHECK សាកល្បង', 'plants, GS and EDC CHECK pilot') })}
          ${UI.kpi({ label: i18n.t('hes_conn'), value: UI.num(hes), sub: UI.num(hes / tot * 100, 0) + '% · Load profile' })}
          ${UI.kpi({ label: i18n.t('hes_off'), value: UI.num(tot - hes), sub: L('បញ្ចូលអំណានដោយដៃ ឬ Handheld', 'manual entry or handheld'), tone: 'warn' })}
          ${UI.kpi({ label: i18n.t('hes_nodata'), value: nod, sub: UI.monthLabel(m), tone: nod ? 'warn' : '' })}
        </div>` +
        `<div class="dashboard-grid-2 grid-eq">
          ${UI.card({ title: (OWN() ? L('ការភ្ជាប់ HES', 'HES connection') : i18n.t('hes_by_dept')) + ' · ' + UI.monthLabel(m),
            body: UI.table([{ label: i18n.t('department') }, { label: L('សរុប', 'Total'), align: 'r' }, { label: 'HES', align: 'r' }, { label: 'Offline', align: 'r' }, { label: L('គ្មានទិន្នន័យ', 'No data'), align: 'r' }, { label: i18n.t('hes_conn') }], rows) })}
          ${UI.card({ title: L('HES ធៀប Offline', 'HES and offline'), body: '<div id="hes-chart"></div>' })}
        </div>` +
        UI.card({ title: i18n.t('hes_silent') + ' · ' + UI.monthLabel(m), sub: L('រាយបញ្ជីពេលនាឡិកាស្ទង់មិនបញ្ជូន Load Profile លើសពី ១ ថ្ងៃ', 'Listed when a meter sends no load profile for more than 1 day'),
          body: UI.table(...noDept([{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }, { label: i18n.t('mp_point') }, { label: i18n.t('mp_meter') }, { label: i18n.t('hes_last') }, { label: i18n.t('hes_days'), align: 'r' }, { label: i18n.t('status') }],
            H.silent.map(p => detailRow([UI.deptChip(p.dept), `<strong>${UI.esc(p.node)}</strong>`, UI.esc(p.point), UI.esc(p.meter), p.last, p.days, UI.status(p.days > 3 ? 'missing' : 'partial')], 3, trigger => silentDetail(m, p, trigger)))),
            { empty: L('នាឡិកាស្ទង់ទាំងអស់ផ្ញើទិន្នន័យ', 'All meters sent data') }) }),
      bind($c) {
        Chart.bar($c.querySelector('#hes-chart'), [
          { label: 'HES', color: 'var(--c-chart-1)', data: H.groups.map(g => g.hes) },
          { label: 'Offline', color: 'var(--c-chart-4)', data: H.groups.map(g => g.total - g.hes) },
        ], H.groups.map(g => UI.deptLabel(g.dept)), {
          stacked: true, height: 220,
          onDetail: ({ index }, trigger) => hesGroupDetail(m, H.groups[index], trigger),
        });
      },
    };
  }

  /* ═══ 2. Manual entry (offline meters, levels 1–2) ═══ */
  function _manual() { return _mv === 'chk' ? _check() : _mv === 'cal' ? _calendar() : _manualL12(); }
  const mvSeg = () => `<div class="view-switcher">${[['l12', 'mv_l12'], ['chk', 'mv_chk'], ['cal', 'mv_cal']].filter(([k]) => !(OWN() && k === 'chk')).map(([k, l]) => `<button class="view-btn${_mv === k ? ' active' : ''}" data-mv="${k}">${OWN() && k === 'l12' ? 'GS' : i18n.t(l)}</button>`).join('')}</div>`;
  const bindMv = $c => $c.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { _mv = b.dataset.mv; Router.reload(); });
  /* departments whose offline readings this user may enter (enter:gen / enter:trn, admin) */
  const entryDepts = () => ['gen', 'trn'].filter(d => Access.can('enter', d));
  /* a reading shown with the meter's own reading digits and decimals (e.g. 00000000.00) when the meter sets them */
  const rd = (r, v) => { if (v === null || v === undefined || isNaN(v)) return '—'; if (!r || !r.digits) return UI.num(v, 2); const [ip, fp = ''] = (+v).toFixed(r.dec || 0).split('.'); return ip.padStart(r.digits, '0') + (r.dec ? '.' + fp : ''); };
  function readingDetail(m, r, records, trigger) {
    const registers = UI.table([
      { label: L('កូដអំណាន', 'Reading code') }, { label: i18n.t('mn_prev') }, { label: i18n.t('mn_cur') + ' 24:00' },
      { label: i18n.t('mp_mult') }, { label: i18n.t('mn_energy') }, { label: i18n.t('status') },
    ], records.map(x => [
      UI.esc(x.reg ? x.reg + ' (' + x.unit + ')' : 'kWh'),
      rd(x, x.prev) + `<div class="sub-date">${UI.esc(x.prevDate || '—')}</div>`,
      rd(x, x.cur) + `<div class="sub-date">${UI.esc(x.curDate || '—')}</div>`,
      '×' + UI.num(x.mult), x.kwh == null ? UI.noData() : UI.num(x.kwh), UI.status(readingStatus(x)),
    ]));
    const sections = [{ title: i18n.t('mn_cur'), html: registers }];
    const saved = records.filter(x => !x.waiting);
    if (saved.length) sections.push({ title: i18n.t('mn_by'), html: UI.table([
      { label: L('កូដអំណាន', 'Reading code') }, { label: i18n.t('mn_reader') }, { label: i18n.t('mn_by') },
      { label: i18n.t('ck_how') }, { label: fileLabel() },
    ], saved.map(x => [
      UI.esc(x.reg || 'kWh'), UI.esc(x.reader || '—'), UI.esc([x.by, x.at].filter(Boolean).join(' · ') || '—'),
      x.src === 'import' ? i18n.t('mn_src_import') : x.src === 'doc' ? UI.esc(x.by) : i18n.t('ck_hand'), UI.esc(x.file || '—'),
    ])) });
    detailModal(r.name, m, [
      [i18n.t('department'), UI.deptLabel(r.dept)], [locationLabel(), r.node], [i18n.t('mp_point'), r.point],
    ], trigger, { badge: UI.status(records.some(x => x.waiting) ? 'missing' : 'manual'), sections });
  }
  /* reading time: the current date and time by default (local time) */
  const _nowLocal = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  /* reading date: today by default (date only) */
  const _today = () => _nowLocal().slice(0, 10);
  const srcLine = r => r.waiting ? '' : r.src === 'doc' ? `<div class="sub-date">${UI.esc(r.by)}</div>` : `<div class="sub-date">${r.src === 'import' ? i18n.t('mn_src_import') + ' · ' : ''}${i18n.t('mn_entered_by', { who: UI.esc(r.by || '—'), at: r.at || '—' })}</div>`;

  /* the meter behind a reading row (Generation or Transmission): all its reading codes are one row and one form step */
  const mtr = r => r.gm || r.tm || null;
  const sameM = (a, b) => !!mtr(a) && !!mtr(b) && (a.gm ? 'g' : 't') + mtr(a).id === (b.gm ? 'g' : 't') + mtr(b).id;
  function _manualL12() {
    /* the Transmission Dept picks the month on the page bar (latest, previous, year, choose) like its other pages */
    const m = OWN() ? DataService.getMonth() : _manualMonth || DataService.getMonth();
    const raw = SetupData.manualRows(m);
    const tf = id => OWN() && typeof ModuleTop !== 'undefined' ? ModuleTop.getFilter('meter', id) : 'all';
    /* a Generation meter is one row (its reading codes are entered together in the form): location = serial · line · Main/Backup; readings and energy are not shown here */
    /* a Transmission meter is one row too, like Generation: location = serial · feeder · Main/Backup */
    const all = raw.filter(r => mine(r) && (!mtr(r) || raw.find(y => sameM(y, r)) === r)).map(r => mtr(r) ? Object.assign({}, r, {
      point: (r.gm ? [r.name, r.gm.line, r.gm.point ? GenMeter.pointName(r.gm.point, '') : '', r.role] : [r.name, r.bayName, r.role]).filter(Boolean).join(' · '),
      waiting: raw.some(y => sameM(y, r) && y.waiting), hideVals: true }) : r);
    /* a user who enters readings for one department only (e.g. Generation) starts on that department */
    if (!_deptSet) { const ed = entryDepts(); if (ed.length === 1) _dept = ed[0]; _deptSet = true; }
    const list = all.filter(r => (_dept === 'all' || r.dept === _dept) && _waitOk(r) &&
      (tf('gs') === 'all' || r.node === tf('gs')) && (tf('role') === 'all' || r.role === tf('role')) && (tf('brand') === 'all' || (r.tm && r.tm.brand) === tf('brand')));
    const noVals = list.length > 0 && list.every(r => r.hideVals);
    const shown = ElmsPager.slice('mn', list);
    const wait = all.filter(r => r.waiting).length;
    const ED = entryDepts();
    const rows = shown.map(r => detailRow([UI.deptChip(r.dept), `<strong>${UI.esc(r.node)}</strong>`, UI.esc(r.point), r.hideVals ? '' : `${rd(r, r.prev)}<div class="sub-date">${r.prevDate}</div>`,
      r.hideVals ? '' : r.cur === null ? UI.noData() : `${rd(r, r.cur)}<div class="sub-date">${r.curDate}</div>`, `<span class="nw">×${UI.num(r.mult)}</span>`, r.hideVals ? '' : r.kwh === null ? UI.noData() : UI.num(r.kwh),
      UI.status(r.waiting ? 'missing' : 'manual') + srcLine(r),
      `<button class="btn ${r.waiting ? 'btn-primary' : 'btn-ghost'} btn-sm nw" data-mn="${UI.esc(r.key)}" data-need="enter:${r.dept}">${r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')}</button>`], 2,
      trigger => readingDetail(m, r, mtr(r) ? raw.filter(x => sameM(x, r)) : [r], trigger), r.waiting ? 'row-hl' : ''));
    const tools = ED.length ? `<div class="mn-tools"><button class="btn btn-primary btn-sm" id="mn-new">${UI.icon('plus')} ${i18n.t('mn_new')}</button>
        <button class="btn btn-ghost btn-sm" id="mn-imp">${UI.icon('upload')} ${i18n.t('mn_import')}</button></div>` : '';
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: OWN() ? L('នាឡិកាស្ទង់', 'Meters') : L('នាឡិកាស្ទង់ Offline', 'Offline meters'), value: all.filter(mine).length, sub: OWN() ? UI.deptLabel(OWN()) : L('ផលិតកម្ម និងបញ្ជូន', 'Generation and Transmission'), filter: '' })}
          ${UI.kpi({ label: L('បានបញ្ចូល', 'Entered'), value: all.length - wait, sub: UI.monthLabel(m), filter: 'done' })}
          ${UI.kpi({ label: L('កំពុងរង់ចាំ', 'Waiting'), value: wait, sub: wait ? L('ខែមិនទាន់គណនាបានពេញ', 'the month cannot be completed yet') : L('អំណានគ្រប់', 'all readings in'), tone: wait ? 'warn' : '', filter: 'wait' })}
          ${UI.kpi({ label: L('ពេលស្រង់', 'Reading time'), value: '24:00', sub: L('ចុងខែ · ថ្ងៃស្រង់លេខ ២ ថ្ងៃ', 'month end · 2 reading days') })}
        </div>` +
        (OWN() ? '' : `<div class="filter-bar"><div class="filter-controls">${mvSeg()}${deptSel(_dept)}
          ${UI.monthYearPicker({ id: 'mn-month', value: m })}
          <label class="chk-inline"><input type="checkbox" id="mn-wait" ${_wait === 'wait' ? 'checked' : ''}> ${i18n.t('mn_waiting')}</label></div></div>`) +
        /* one department (Transmission): the GS / calendar switch in a bar of its own (Generation style), same place on both views */
        (OWN() ? `<div class="filter-bar"><div class="filter-controls">${mvSeg()}${deptSel(_dept)}</div></div>` : '') +
        UI.card({ title: i18n.t('pg_meter_manual') + ' · ' + UI.monthLabel(m), sub: i18n.t('mn_rule'), right: tools,
          body: UI.table(...noDept([{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }, { label: i18n.t('mp_point') }, { label: i18n.t('mn_prev'), align: 'r', drop: noVals }, { label: i18n.t('mn_cur'), align: 'r', drop: noVals },
            { label: i18n.t('mp_mult'), align: 'r' }, { label: i18n.t('mn_energy'), align: 'r', drop: noVals }, { label: i18n.t('status') }, { label: '' }].filter(c => !c.drop),
            noVals ? rows.map(x => ({ cls: x.cls, attrs: x.attrs, cells: x.cells.filter((_, i) => ![3, 4, 6].includes(i)) })) : rows)) + ElmsPager.foot('mn', shown.length, list.length) }),
      bind($c) {
        bindMv($c);
        UI.bindMonthYearPicker($c);
        if (!OWN()) $c.querySelector('#mn-month').onchange = e => { _manualMonth = e.target.value; ElmsPager.reset('mn'); Router.reload(); };
        const md = $c.querySelector('#m-dept'); if (md) md.onchange = e => { _dept = e.target.value; ElmsPager.reset('mn'); Router.reload(); };
        if (!OWN()) $c.querySelector('#mn-wait').onchange = e => { _wait = e.target.checked ? 'wait' : ''; ElmsPager.reset('mn'); Router.reload(); };
        UI.bindKpiFilters($c, _wait, key => { _wait = key; ElmsPager.reset('mn'); Router.reload(); });
        $c.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => _entryForm(m, b.dataset.mn));
        const nb = $c.querySelector('#mn-new'); if (nb) nb.onclick = () => _entryForm(m, null);
        const ib = $c.querySelector('#mn-imp'); if (ib) ib.onclick = _importFile;
      },
    };
  }

  /* Enter readings, one meter at a time, without leaving the form:
     type the reading → Enter saves it and opens the next meter (cursor stays in the reading box);
     Shift+Enter goes back, Alt+↓ jumps to the next meter not entered yet.
     Previous reading and multiplier are filled in; energy and the Main/Backup gap show while typing.
     The Main/Backup results of every meter saved are shown together when the form is closed. */
  function _entryForm(m, key) {
    let all = SetupData.manualRows(m);
    const ED = entryDepts();
    if (!ED.length) return;
    let r = key ? all.find(x => x.key === key) : (all.find(x => x.waiting && ED.includes(x.dept) && (_dept === 'all' || x.dept === _dept)) || all.find(x => ED.includes(x.dept)));
    if (!r || !ED.includes(r.dept)) return;
    const end = SetupData.monthEnd(m);
    const me = (AuthService.getUser() || {}).name || '';
    const done = [];   /* keys saved while the form was open */
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const nodes = d => [...new Set(all.filter(x => x.dept === d).map(x => x.node))];
    const optsNode = d => nodes(d).map(n => { const w = all.filter(x => x.dept === d && x.node === n && x.waiting).length; return `<option value="${UI.esc(n)}">${UI.esc(n)}${w ? ' · ' + i18n.t('st_missing') + ' ' + w : ''}</option>`; }).join('');
    /* a Generation meter has one line per reading code (kWh, kVar): the form enters them all at once, one meter per step */
    const grp = x => mtr(x) ? all.filter(y => sameM(y, x)) : [x];
    const isRep = x => !mtr(x) || grp(x)[0].key === x.key;
    const gWait = x => grp(x).some(y => y.waiting);
    const gLabel = x => mtr(x) ? UI.esc([x.name, x.gm ? GenMeter.pointName(GenMeter.ptKey(x.gm)) : x.bayName, x.role, grp(x).map(y => y.reg).join(', ')].filter(Boolean).join(' · ')) : UI.esc(x.point);
    const optsMeter = (d, n) => all.filter(x => x.dept === d && x.node === n && isRep(x)).map(x => `<option value="${x.key}">${gLabel(x)}${gWait(x) ? ' · ' + i18n.t('st_missing') : ''}</option>`).join('');
    bd.innerHTML = `<div class="modal mn-modal">
      <div class="modal-header"><div class="modal-title">${i18n.t('mn_new')} · ${UI.monthLabel(m)} <span id="mf-dept-chip"></span></div><span class="badge badge-neutral" id="mf-pos"></span></div>
      <div class="modal-body">
        <input type="hidden" id="mf-dept">
        <div class="form-row">
          <div class="form-group"><label class="form-label">${L('ទីតាំង (GS / រោងចក្រ)', 'Location (GS / plant)')}</label><select class="form-input" id="mf-node" data-ss-always></select></div>
          <div class="form-group"><label class="form-label">${i18n.t('mp_meter')}</label><select class="form-input" id="mf-key"></select></div>
        </div>
        <div id="mf-stage">
        <div class="mf-now" id="mf-now"></div>
        <div class="mf-read">
          <div class="mf-prev"><div class="form-label">${i18n.t('mn_prev')} <span class="mf-code" id="mf-code"></span></div><div class="mf-prev-v" id="mf-prev"></div><div class="form-hint" id="mf-prev-d"></div></div>
          <div class="mf-arrow">→</div>
          <div class="form-group mf-cur"><label class="form-label">${i18n.t('mn_cur')} 24:00 <span class="req">*</span></label><input class="form-input mf-val" id="mf-val" inputmode="decimal" autocomplete="off"><div class="form-hint" id="mf-val-hint"></div></div>
          <div class="mf-arrow">×</div>
          <div class="form-group mf-mult"><label class="form-label">${i18n.t('mp_mult')} <span class="req">*</span></label><input class="form-input" id="mf-mult" inputmode="decimal"><div class="form-hint" id="mf-mult-hint"></div></div>
        </div>
        <div id="mf-more"></div>
        <div class="mn-live" id="mf-live"></div>
        </div>
        <div class="form-err" hidden></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('mn_reader')}</label><input class="form-input" id="mf-reader" value="${UI.esc(me)}" readonly tabindex="-1" title="${L('យកពីគណនីដែលបានចូល', 'Taken from the signed-in account')}"><div class="form-hint">${L('យកពីគណនីដែលបានចូល', 'Taken from the signed-in account')}</div></div>
          <div class="form-group"><label class="form-label">${i18n.t('mn_when')}</label><input class="form-input" id="mf-date" type="date" value="${_today()}" max="${_today()}"></div>
        </div>
        <div class="mf-saved" id="mf-saved" hidden></div>
        <div class="mf-keys"><span><kbd>Enter</kbd> ${L('រក្សាទុក និងទៅបន្ទាប់', 'save and next')}</span><span><kbd>Shift</kbd>+<kbd>Enter</kbd> ${L('ត្រឡប់ក្រោយ', 'back')}</span><span><kbd>Alt</kbd>+<kbd>↓</kbd> ${L('ទៅដែលមិនទាន់បញ្ចូល', 'next not entered')}</span><span><kbd>Esc</kbd> ${L('បិទ', 'close')}</span></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-ghost" data-prev>← ${L('មុន', 'Back')}</button><button class="btn btn-primary" data-ok>${L('រក្សាទុក និងបន្ទាប់', 'Save and next')} →</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = id => bd.querySelector('#' + id);
    const close = () => {
      bd.remove();
      if (!done.length) return;
      Sidebar.render(); TopBar.render(); Router.reload();
      const pairs = [...new Set(done.map(k => all.find(x => x.key === k).pair))];
      _checkResult(pairs.map(p => SetupData.manualCheck(m, all.find(x => x.pair === p).key)));
    };
    bd.querySelector('[data-x]').onclick = close;
    bd.addEventListener('click', e => { if (e.target === bd) close(); });

    const sync = id => { const ss = bd.querySelector('#' + id + '-ss .ss-label'), el = $(id); if (ss && el.selectedIndex >= 0) ss.textContent = el.options[el.selectedIndex].textContent; };
    const seq = () => all.filter(x => x.dept === $('mf-dept').value && isRep(x));   /* order of the department: location, then meter */
    function pos() {
      const q = seq(), i = q.findIndex(x => x.key === r.key), left = q.filter(x => gWait(x)).length;
      $('mf-pos').textContent = (i + 1) + ' / ' + q.length + (left ? ' · ' + L('នៅសល់ ', 'left ') + left : ' · ' + L('គ្រប់', 'all in'));
      bd.querySelector('[data-prev]').disabled = i <= 0;
    }
    /* fit the typed reading to the meter: no more digits/decimals than set, and add the point by itself (888888882 → 88888888.2) */
    const fitVal = (y, raw) => {
      let t = String(raw).replace(/,/g, '').replace(/[^\d.]/g, '');
      const i = t.indexOf('.');
      let ip = i < 0 ? t : t.slice(0, i), fp = i < 0 ? null : t.slice(i + 1).replace(/\./g, '');
      if (y.digits && ip.length > y.digits) { fp = ip.slice(y.digits) + (fp || ''); ip = ip.slice(0, y.digits); }
      if (fp !== null) fp = y.dec ? fp.slice(0, y.dec) : null;
      return fp === null ? ip : ip + '.' + fp;
    };
    const fitIn = (el, y) => { if (!y || !y.digits) return; const v = fitVal(y, el.value); if (v !== el.value) { el.value = v; try { el.setSelectionRange(v.length, v.length); } catch (e) {} } };
    function setMeter(k, dir) {
      r = all.find(x => x.key === k); if (r && !isRep(r)) r = grp(r)[0];
      /* the meter in use: its number in bold with Main / Backup, so a switch between Main and Backup is easy to see */
      const serial = r.gm ? r.gm.serial : r.name;
      $('mf-now').innerHTML = `${i18n.t('mp_meter')} <span class="mf-serial">${UI.esc(serial)}</span> <span class="badge ${r.role === 'Main' ? 'badge-info' : 'badge-warning'}">${UI.esc(r.role || '')}</span> <span class="muted-sm">${UI.esc(r.node)}${r.gm && r.gm.line ? ' · ' + UI.esc(r.gm.line) : ''}</span>`;
      const $st = bd.querySelector('.modal-body');   /* the whole body slides, not only the reading */
      if (dir) { $st.classList.remove('mf-slide-next', 'mf-slide-prev'); void $st.offsetWidth; $st.classList.add(dir < 0 ? 'mf-slide-prev' : 'mf-slide-next'); }
      if ($('mf-node').value !== r.node) { $('mf-node').value = r.node; sync('mf-node'); $('mf-key').innerHTML = optsMeter(r.dept, r.node); }
      $('mf-key').value = r.key; sync('mf-key');
      $('mf-prev').textContent = rd(r, r.prev);
      $('mf-prev-d').textContent = r.prevDate;
      $('mf-val').value = r.cur === null ? '' : r.cur;
      $('mf-mult').value = r.mult;
      /* Generation does not set multipliers: shown read-only (grey) */
      const ro = typeof Access !== 'undefined' && (Access.role() || {}).role === 'role_gen';
      $('mf-mult').readOnly = ro; $('mf-mult').classList.toggle('is-ro', ro);
      $('mf-mult-hint').textContent = L('តាមនាឡិកាស្ទង់', 'From the meter') + ' ×' + UI.num(r.multCfg);
      /* reading digits and decimals come from the meter record (form «នាឡិកាស្ទង់»): shown as the pattern and checked while typing */
      const fmt = y => y.digits ? '0'.repeat(y.digits) + (y.dec ? '.' + '0'.repeat(y.dec) : '') : '';
      $('mf-val').placeholder = fmt(r);
      $('mf-val').maxLength = r.digits ? r.digits + (r.dec ? r.dec + 1 : 0) + 3 : 524288;
      $('mf-val-hint').textContent = r.digits ? L('តាមនាឡិកាស្ទង់៖ ', 'From the meter: ') + r.digits + L(' ខ្ទង់', ' digits') + ' · ' + L('ទសភាគ ', 'decimals ') + (r.dec || 0) : L('នាឡិកាស្ទង់មិនកំណត់ខ្ទង់អំណាន', 'The meter sets no reading digits');
      /* the meter's other reading codes: one line each, entered with the first */
      const G = grp(r);
      $('mf-code').textContent = r.reg ? r.reg + ' (' + (r.unit || 'kWh') + ')' : '';
      $('mf-more').innerHTML = G.slice(1).map(y => `<div class="mf-read mf-read2"><div class="mf-prev"><div class="form-label">${i18n.t('mn_prev')} <span class="mf-code">${UI.esc(y.reg + ' (' + (y.unit || 'kWh') + ')')}</span></div><div class="mf-prev-v">${rd(y, y.prev)}</div></div>
        <div class="mf-arrow">→</div><div class="form-group mf-cur"><label class="form-label">${i18n.t('mn_cur')} 24:00 <span class="req">*</span></label><input class="form-input mf-val mf-val2" data-k2="${y.key}" inputmode="decimal" autocomplete="off" value="${y.cur === null ? '' : y.cur}" placeholder="${y.digits ? '0'.repeat(y.digits) + (y.dec ? '.' + '0'.repeat(y.dec) : '') : ''}"><div class="form-hint">${y.digits ? L('តាមនាឡិកាស្ទង់៖ ', 'From the meter: ') + y.digits + L(' ខ្ទង់', ' digits') + ' · ' + L('ទសភាគ ', 'decimals ') + (y.dec || 0) : ''}</div></div>
        <div class="mf-arrow">×</div><div class="form-group mf-mult"><label class="form-label">${i18n.t('mp_mult')}</label><input class="form-input is-ro mf-mult2" readonly tabindex="-1" value="${$('mf-mult').value || y.mult}"><div class="form-hint">${L('តាមនាឡិកាស្ទង់', 'From the meter')} ×${UI.num(y.multCfg ?? y.mult)}</div></div></div>`).join('');
      bd.querySelectorAll('.mf-val2').forEach(el => el.oninput = () => { const y2 = all.find(x => x.key === el.dataset.k2); if (y2) fitIn(el, y2); el.classList.toggle('is-invalid', !!(y2 && y2.digits && el.value.trim() !== '' && !new RegExp('^\\d{1,' + y2.digits + '}' + (y2.dec ? '(\\.\\d{1,' + y2.dec + '})?' : '') + '$').test(el.value.trim().replace(/,/g, '')))); bd.querySelector('.form-err').hidden = true; live(); });
      bd.querySelector('.form-err').hidden = true;
      $('mf-val').classList.remove('is-invalid');
      live(); pos();
      $('mf-val').focus(); $('mf-val').select();
    }
    function setNode(n, dir) {
      $('mf-node').value = n; sync('mf-node');
      $('mf-key').innerHTML = optsMeter($('mf-dept').value, n);
      const first = all.find(x => x.dept === $('mf-dept').value && x.node === n && isRep(x) && gWait(x)) || all.find(x => x.dept === $('mf-dept').value && x.node === n && isRep(x));
      setMeter(first.key, dir);
    }
    /* the department is not chosen in the form: it follows the user's department role (or the meter opened) */
    function setDept(d) { $('mf-dept').value = d; $('mf-node').innerHTML = optsNode(d); $('mf-dept-chip').innerHTML = UI.deptChip(d); }
    function live() {
      const v = parseFloat($('mf-val').value.replace(/,/g, '')), k = parseFloat($('mf-mult').value) || r.mult;
      const mate = all.find(x => x.pair === r.pair && x.key !== r.key);
      const e = isNaN(v) || r.prev == null ? null : (v - r.prev) * k;
      const t = SetupData.thresholds().find(x => x.key === r.dept + '_mb');
      let mb = '';
      if (!t) mb = '';   /* Transmission: no Main vs Backup comparison */
      else if (!mate) mb = `<div class="muted-sm">${i18n.t('mn_no_backup')}</div>`;
      else if (mate.kwh === null) mb = `<div class="muted-sm">${i18n.t('mn_mate_wait', { m: UI.esc(mate.point) })}</div>`;
      else {
        const main = r.role === 'Main' ? e : mate.kwh, bk = r.role === 'Main' ? mate.kwh : e;
        const diff = e === null || !main ? null : (main - bk) / main * 100, over = diff !== null && Math.abs(diff) > t.pct && (t.kwh === undefined || Math.abs(main - bk) > t.kwh);
        mb = `<div class="muted-sm${over ? ' mf-over' : ''}">${UI.esc(mate.point)}: <strong>${UI.num(mate.kwh)} ${r.unit || 'kWh'}</strong>${diff === null ? '' : ` · ${L('ខុសគ្នា', 'difference')} <strong>${UI.num(diff, 2)}%</strong> · ${L('កម្រិត', 'limit')} ${t.pct}%${over ? ' ⚠' : ' ✓'}`}</div>`;
      }
      $('mf-live').innerHTML = `<div class="mn-live-row"><span>${i18n.t('mn_energy_f')}</span><strong>${e === null ? '—' : UI.num(e) + ' ' + (r.unit || 'kWh')}</strong></div>
        <div class="muted-sm">${e === null ? '' : `(${rd(r, v)} − ${rd(r, r.prev)}) × ${UI.num(k)}`}</div>${mb}`;
    }
    const step = d => { const q = seq(), i = q.findIndex(x => x.key === r.key) + d; if (q[i]) setMeter(q[i].key, d); };
    function nextWaiting() {
      const q = seq(), i = q.findIndex(x => x.key === r.key);
      const n = q.slice(i + 1).concat(q.slice(0, i)).find(x => gWait(x));
      if (n) setMeter(n.key, 1); else Toast.show(L('បានបញ្ចូលគ្រប់នាឡិកាស្ទង់', 'Every meter is entered'), 'success');
    }
    /* save the current meter; true when saved (or nothing changed) */
    function save() {
      const reader = me || '—', k = parseFloat($('mf-mult').value);
      const $e = bd.querySelector('.form-err');
      const items = grp(r).map((y, j) => ({ y, el: j ? bd.querySelector(`[data-k2="${y.key}"]`) : $('mf-val') }));
      const fail = (msg, el) => { $e.textContent = msg; $e.hidden = false; el.classList.add('is-invalid'); el.focus(); el.select && el.select(); return false; };
      const todo = [];
      for (const { y, el } of items) {
        const raw = el.value.replace(/,/g, '').trim(), v = parseFloat(raw);
        if (!y.waiting && raw !== '' && v === y.cur && k === y.mult) continue;   /* unchanged */
        const tag = items.length > 1 ? y.reg + '៖ ' : '';
        const bad = isNaN(v) ? L('បញ្ចូលអំណាន', 'Enter the reading')
          : (y.digits ? !new RegExp('^\\d{1,' + y.digits + '}' + (y.dec ? '(\\.\\d{1,' + y.dec + '})?' : '') + '$').test(raw) : !/^\d+(\.\d{1,2})?$/.test(raw)) ? (y.digits ? L('អំណានយ៉ាងច្រើន ' + y.digits + ' ខ្ទង់ និងទសភាគ ' + y.dec + ' ខ្ទង់', 'At most ' + y.digits + ' digits and ' + y.dec + ' decimals') : L('ទសភាគយ៉ាងច្រើន ២ ខ្ទង់', 'At most 2 decimals'))
          : v < y.prev ? i18n.t('mn_low') : y.step > 0 && (v - y.prev) > y.step * 3 ? i18n.t('mn_high') : '';
        if (bad) return fail(tag + bad, el);
        todo.push({ y, v });
      }
      if (!(k > 0)) return fail(L('បញ្ចូលមេគុណ', 'Enter the multiplier'), $('mf-mult'));
      if (!todo.length) return true;   /* nothing changed: just move on */
      const day = $('mf-date').value;
      if (!day) return fail(L('បញ្ចូលថ្ងៃស្រង់', 'Enter the reading date'), $('mf-date'));
      const date = day === end ? end + ' 24:00' : day;
      todo.forEach(({ y, v }) => {
        SetupData.saveManual(m, y.key, v, date, me || reader, y.waiting, { reader, mult: k, src: 'hand' });
        DataService.logAudit(i18n.t('au_manual'), y.node + ' · ' + y.point + ' · ' + m, UI.num(v, 2) + ' × ' + UI.num(k) + ' · ' + L('ស្រង់ដោយ', 'read by') + ' ' + reader, y.dept);
        const c = SetupData.manualCheck(m, y.key);
        if (c && (c.state === 'ok' || c.state === 'raise')) DataService.logAudit(i18n.t('mn_check'), y.node + ' · ' + y.name + ' · ' + m, UI.num(c.diff, 2) + '% · ' + UI.num(c.gap) + ' ' + (y.unit || 'kWh') + ' · ' + i18n.t(c.state === 'raise' ? 'mn_chk_raise' : 'mn_chk_ok'), y.dept);
        if (!done.includes(y.key)) done.push(y.key);
      });
      const k0 = r.key;
      all = SetupData.manualRows(m);   /* fresh rows: these codes are no longer waiting */
      r = all.find(x => x.key === k0);
      $('mf-node').innerHTML = optsNode(r.dept); $('mf-node').value = r.node; sync('mf-node');
      $('mf-key').innerHTML = optsMeter(r.dept, r.node);
      $('mf-saved').hidden = false;
      $('mf-saved').innerHTML = `✓ ${L('បានរក្សាទុក', 'Saved')} ${done.length} · ${UI.esc(r.node)} ${UI.esc(mtr(r) ? r.name : r.point)} = ${todo.map(t => (todo.length > 1 ? t.y.reg + ' ' : '') + UI.num(t.v, 2)).join(' · ')}`;
      return true;
    }
    setDept(r.dept);
    SearchKit.searchSelect($('mf-node'));
    { const k0 = r.key; setNode(r.node); setMeter(k0); }   /* open on the meter clicked, not the first one waiting at that location */
    $('mf-node').onchange = () => setNode($('mf-node').value, 1);
    $('mf-key').onchange = () => { const q = seq(), a = q.findIndex(x => x.key === r.key), b = q.findIndex(x => x.key === $('mf-key').value); setMeter($('mf-key').value, b < a ? -1 : 1); };
    $('mf-val').oninput = () => { fitIn($('mf-val'), r); $('mf-val').classList.remove('is-invalid'); bd.querySelector('.form-err').hidden = true; live(); };
    const fmtOk = (y, raw) => raw === '' || (y.digits ? new RegExp('^\\d{1,' + y.digits + '}' + (y.dec ? '(\\.\\d{1,' + y.dec + '})?' : '') + '$').test(raw.replace(/,/g, '')) : true);
    $('mf-val').addEventListener('input', () => {
      const ok = fmtOk(r, $('mf-val').value.trim());
      $('mf-val').classList.toggle('is-invalid', !ok);
      $('mf-val-hint').classList.toggle('text-danger', !ok);
    });
    $('mf-mult').oninput = () => { bd.querySelectorAll('.mf-mult2').forEach(i => i.value = $('mf-mult').value); live(); };   /* the other reading codes use the same multiplier */
    const saveNext = () => {
      if (!save()) return;
      const q = seq(), i = q.findIndex(x => x.key === r.key);
      if (q[i + 1]) setMeter(q[i + 1].key, 1);
      else { const w = q.find(x => gWait(x)); if (w) setMeter(w.key, 1); else { Toast.show(L('បានបញ្ចូលគ្រប់នាឡិកាស្ទង់', 'Every meter is entered'), 'success'); close(); } }
    };
    bd.querySelector('[data-ok]').onclick = saveNext;
    bd.querySelector('[data-prev]').onclick = () => step(-1);
    bd.addEventListener('keydown', e => {
      if (e.target.tagName === 'SELECT' && e.key !== 'Escape') return;
      if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); step(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); saveNext(); }
      else if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); nextWaiting(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
  }

  /* result of the Main/Backup check, shown right after Save or Import */
  function _checkResult(list) {
    list = list.filter(Boolean);
    if (!list.length) return;
    const line = c => {
      const head = `<strong>${UI.esc(c.node)} · ${UI.esc(c.name)}</strong>`;
      if (c.state === 'single') return UI.checkLine(true, head + ' · ' + i18n.t('mn_no_backup'));
      if (c.state === 'pending') return UI.checkLine(false, head + ' · ' + i18n.t('mn_mate_wait', { m: UI.esc((c.r.key === c.main.key ? c.bk : c.main).point) }));
      return UI.checkLine(c.state === 'ok', `${head} · Main ${UI.num(c.main.kwh)} kWh · Backup ${UI.num(c.bk.kwh)} kWh · ${UI.num(c.diff, 2)}% · ${UI.num(c.gap)} kWh — ` +
        (c.state === 'ok' ? i18n.t('mn_chk_ok') : i18n.t('mn_chk_raise')) + ` <span class="muted-sm">(${c.t.pct}%${c.t.kwh === undefined ? '' : ' · ' + UI.num(c.t.kwh) + ' kWh'})</span>`);
    };
    UI.formModal({ title: i18n.t('mn_check'), confirmText: 'OK',
      fields: [{ id: 'r', label: '', type: 'static', value: `<div class="cf-checks">${list.map(line).join('')}</div>` }] });
  }

  /* templates for the import: month-end readings, or the load profile exported from the meter (one row per interval) */
  function _importTemplates(dept) {
    const rows = SetupData.manualRows(DataService.getMonth()).filter(r => r.dept === dept).slice(0, 2);
    const loc = rows[0] ? rows[0].node : 'GS01', mt = rows[0] ? (rows[0].gm ? rows[0].gm.serial : rows[0].name) : 'Line 1 · Main';
    const url = (head, lines) => URL.createObjectURL(new Blob(['\ufeff' + head.join(',') + '\n' + lines.join('\n') + '\n'], { type: 'text/csv' }));
    const day = _today();
    const lp = Array.from({ length: 4 }, (_, i) => [loc, mt, '1.8.0', day + ' ' + String((i + 1) * 15 / 60 | 0).padStart(2, '0') + ':' + String((i + 1) * 15 % 60).padStart(2, '0'), (1250.25 + i * 0.42).toFixed(2), '15'].join(','));
    const card = (title, desc, name, head, lines) => `<div class="imp-tpl">
        <div class="imp-tpl-h">${UI.icon('file-text', { cls: 'imp-tpl-ic' })}<div><strong>${title}</strong><div class="muted-sm">${desc}</div></div></div>
        <a class="btn btn-ghost btn-sm imp-dl" href="${url(head, lines)}" download="${name}">${UI.icon('download')} ${L('ទាញយក', 'Download')} <span class="muted-sm">${name}</span></a></div>`;
    return `<div class="imp-tpls">
      ${card(L('អំណានចុងខែ', 'Month-end readings'), L('មួយជួរ សម្រាប់អំណានមួយ នៅ ២៤:០០', 'One row per reading at 24:00'), 'readings-template.csv',
        ['location', 'meter', 'reading_code', 'reading_24h', 'reading_date', 'read_by'], [[loc, mt, '1.8.0', '00012345.67', day, 'Staff name'].join(',')])}
      ${card('Load Profile', L('មួយជួរ សម្រាប់ចន្លោះពេលនីមួយៗ (ឧ. ១៥ នាទី)', 'One row per interval (e.g. 15 min)'), 'load-profile-template.csv',
        ['location', 'meter', 'reading_code', 'timestamp', 'register_value', 'interval_min'], lp)}</div>`;
  }
  /* Import file: month (MonthYearPicker) → drop or choose the file → Check file (preview) → Import.
     The department follows the user's role (asked only when the user enters for more than one); the month starts on the current month */
  function _importFile() {
    const ED = entryDepts();
    const d0 = _dept !== 'all' && ED.includes(_dept) ? _dept : ED[0];
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal imp-modal">
      <div class="modal-header"><div><div class="modal-title">${i18n.t('mn_import')}</div><div class="muted-sm imp-sub">${i18n.t('mn_imp_intro')}</div></div></div>
      <div class="modal-body">
        <div class="form-row imp-meta">
          <div class="form-group"><label class="form-label">${i18n.t('month')}</label>${UI.monthYearPicker({ id: 'imp-month', value: _manualMonth || _today().slice(0, 7) })}</div>
          <div class="form-group"><label class="form-label">${i18n.t('department')}</label>${ED.length > 1
            ? `<select class="form-input" id="imp-dept">${ED.map(d => `<option value="${d}"${d === d0 ? ' selected' : ''}>${UI.deptLabel(d)}</option>`).join('')}</select>`
            : `<div class="imp-dept">${UI.deptChip(d0)}</div><input type="hidden" id="imp-dept" value="${d0}">`}</div>
        </div>
        <label class="imp-drop" id="imp-drop">
          <input type="file" id="imp-file" accept=".xlsx,.xls,.csv,.txt,.xml,.dlms" hidden>
          <span class="imp-drop-ic">${UI.icon('upload')}</span>
          <strong>${L('ទាញឯកសារមកដាក់ទីនេះ ឬ', 'Drop the file here or')} <span class="link">${L('ចុចដើម្បីជ្រើស', 'click to choose')}</span></strong>
          <span class="muted-sm">${i18n.t('mn_imp_file')}</span>
        </label>
        <div class="imp-chosen" id="imp-chosen" hidden></div>
        <div class="form-err" hidden></div>
        <div class="imp-sec">${L('ឯកសារគំរូ', 'Templates')}</div>
        <div id="imp-tpl">${_importTemplates(d0)}</div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok disabled>${i18n.t('ck_preview')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    UI.bindMonthYearPicker(bd);
    const $ = id => bd.querySelector('#' + id), ok = bd.querySelector('[data-ok]'), err = bd.querySelector('.form-err');
    let file = null;
    const size = n => n >= 1048576 ? UI.num(n / 1048576, 1) + ' MB' : UI.num(Math.max(1, n / 1024), 0) + ' KB';
    const setFile = f => {
      file = f || null; err.hidden = true; ok.disabled = !file;
      $('imp-drop').hidden = !!file; $('imp-chosen').hidden = !file;
      $('imp-chosen').innerHTML = file ? `${UI.icon('file-text', { cls: 'imp-tpl-ic' })}<div class="imp-chosen-t"><strong>${UI.esc(file.name)}</strong><span class="muted-sm">${size(file.size)}</span></div>
        <button type="button" class="btn btn-ghost btn-sm" data-rm title="${L('ដកឯកសារចេញ', 'Remove the file')}">${UI.icon('x')}</button>` : '';
      if (!file) $('imp-file').value = '';
    };
    $('imp-file').onchange = () => setFile($('imp-file').files[0]);
    $('imp-chosen').addEventListener('click', e => { if (e.target.closest('[data-rm]')) setFile(null); });
    const drop = $('imp-drop');
    ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) setFile(f); });
    $('imp-dept').onchange = () => { $('imp-tpl').innerHTML = _importTemplates($('imp-dept').value); };
    const close = () => bd.remove();
    bd.querySelector('[data-x]').onclick = close;
    bd.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    ok.onclick = () => {
      if (!file) { err.textContent = i18n.t('up_need_file'); err.hidden = false; return; }
      const v = { file: file.name, dept: $('imp-dept').value || d0, month: $('imp-month').value };
      close(); _importPreview(v);
    };
  }
  /* preview of the file: rows matched to an offline meter, rows not matched; Import saves the matched ones */
  function _importPreview(v) {
    // The prototype's simulated import can only preview the sample readings it generates.
    const rows = SetupData.manualRows(v.month).filter(r => r.dept === v.dept && !r.tm);
    const waiting = rows.filter(r => r.waiting);
    const read = waiting.length ? waiting : rows.slice(0, 6);
    /* reading in the file: Main follows its Backup closely, a meter without a pair follows its usual step */
    const valOf = r => { const mate = rows.find(x => x.pair === r.pair && x.key !== r.key && x.kwh !== null); return mate ? Math.round((r.prev + mate.kwh / r.mult * 1.0012) * 100) / 100 : r.expect; };
    const extra = [{ id: v.dept === 'gen' ? 'K3 · M9/B9' : 'GS01 · Line 9', note: L('នាឡិកាស្ទង់មិនមានក្នុងបញ្ជី', 'meter not in the meter list') },
      { id: v.dept === 'gen' ? 'HPLSS2 · M1/B1' : 'GS KDS · Line 1', note: L('នាឡិកាស្ទង់ភ្ជាប់ HES រួចហើយ', 'meter already on HES') }];
    const prevRows = read.map(r => `<tr><td><strong>${UI.esc(r.node)}</strong></td><td>${UI.esc(r.point)}</td><td class="ta-r num">${UI.num(valOf(r), 2)}</td><td><span class="badge badge-success">${i18n.t('ck_matched')}</span></td></tr>`).join('') +
      extra.map(x => `<tr><td colspan="2">${UI.esc(x.id)}</td><td class="ta-r num">—</td><td><span class="badge badge-warning">${i18n.t('ck_unmatched')}</span> <span class="muted-sm">${x.note}</span></td></tr>`).join('');
    UI.formModal({
      title: i18n.t('ck_preview') + ' · ' + UI.esc(v.file),
      fields: [{ id: 'pv', label: `${UI.deptLabel(v.dept)} · ${UI.monthLabel(v.month)}`, type: 'static', value: `<div class="cf-checks">
          ${UI.checkLine(true, L(`${read.length} អំណានត្រូវនឹងនាឡិកាស្ទង់ Offline`, `${read.length} readings match an offline meter`))}
          ${UI.checkLine(false, L(`${extra.length} ជួរមិនត្រូវគ្នា · មិននាំចូល`, `${extra.length} rows not matched · not imported`))}
          ${UI.checkLine(true, L('អំណានចុងខែ ២៤:០០', 'Reading at month end 24:00'))}
        </div>
        <div class="table-wrap" style="max-height:260px;overflow:auto;margin-top:8px;"><table class="data-table"><thead><tr><th>${L('ទីតាំង', 'Location')}</th><th>${i18n.t('mp_point')}</th><th class="ta-r">${i18n.t('mn_cur')}</th><th>${i18n.t('status')}</th></tr></thead><tbody>${prevRows}</tbody></table></div>` }],
      confirmText: i18n.t('up_import'),
      onSave: () => {
        const end = SetupData.monthEnd(v.month) + ' 24:00';
        const me = (AuthService.getUser() || {}).name || '—';
        read.forEach(r => SetupData.saveManual(v.month, r.key, valOf(r), end, me, r.waiting, { reader: me, mult: r.mult, src: 'import', file: v.file }));
        DataService.logAudit(i18n.t('mn_import'), UI.deptLabel(v.dept) + ' · ' + v.file, i18n.t('ck_imported', { n: read.length }) + ' · ' + i18n.t('mn_src_import') + ' · ' + UI.monthLabel(v.month), v.dept);
        const pairs = [...new Set(read.map(r => r.pair))];
        const res = pairs.map(p => SetupData.manualCheck(v.month, read.find(r => r.pair === p).key));
        res.filter(c => c && (c.state === 'ok' || c.state === 'raise')).forEach(c => DataService.logAudit(i18n.t('mn_check'), c.node + ' · ' + c.name + ' · ' + v.month, UI.num(c.diff, 2) + '% · ' + i18n.t(c.state === 'raise' ? 'mn_chk_raise' : 'mn_chk_ok'), c.dept));
        Toast.show(i18n.t('ck_imported', { n: read.length }), 'success');
        _manualMonth = v.month;
        ElmsPager.reset('mn');
        Sidebar.render(); TopBar.render(); Router.reload();
        _checkResult(res);
      },
    });
  }

  /* Reading calendar: month-end 24:00 reading of each plant and GS: due, entered, late or missed */
  function _calendar() {
    const C = SetupData.readingCalendar();
    const locs = C.locs.filter(l => _dept === 'all' || l.dept === _dept);
    const ST = { entered: 'badge-success', late: 'badge-warning', missed: 'badge-error', due: 'badge-info' };
    const cell = (l, mm) => {
      const c = C.cells[l.dept + '|' + l.node + '|' + mm];
      if (!c) return '—';
      const t = c.st === 'missed' ? `${c.miss}/${c.n}` : c.st === 'late' ? `${c.late}/${c.n}` : `${c.n}`;
      const status = i18n.t('rc_' + c.st);
      const badge = `<span class="badge ${ST[c.st]} rc-cell" title="${status} · ${t}">${status}${c.st === 'missed' || c.st === 'late' ? ' ' + t : ''}</span>`;
      return detailButton(badge, trigger => detailModal(l.node, mm, [
        [i18n.t('department'), UI.deptLabel(l.dept)], [i18n.t('status'), status],
        [meterCountLabel(), UI.num(c.n)], [i18n.t('rc_due'), SetupData.monthEnd(mm) + ' 24:00'],
        [i18n.t('rc_missed'), c.miss], [i18n.t('rc_late'), c.late],
      ], trigger), `${l.node} · ${UI.monthLabel(mm)} · ${status}`);
    };
    const count = st => locs.reduce((s, l) => s + C.months.filter(mm => (C.cells[l.dept + '|' + l.node + '|' + mm] || {}).st === st).length, 0);
    const head = [{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }].concat(C.months.map(mm => ({ label: UI.monthLabel(mm).replace(' 2026', '').replace(' ២០២៦', '') })));
    const rows = locs.map(l => [UI.deptChip(l.dept), `<strong>${UI.esc(l.node)}</strong>`].concat(C.months.map(mm => cell(l, mm))));
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'check-circle', label: i18n.t('rc_entered'), value: count('entered'), sub: L('ក្នុងរយៈពេលស្រង់ ២ ថ្ងៃ', 'within the 2 reading days'), tone: 'ok' })}
          ${UI.kpi({ icon: 'clock', label: i18n.t('rc_late'), value: count('late'), sub: L('បញ្ចូលក្រោយរយៈពេលស្រង់', 'entered after the reading days'), tone: count('late') ? 'warn' : '' })}
          ${UI.kpi({ icon: 'alert-triangle', label: i18n.t('rc_missed'), value: count('missed'), sub: L('មិនទាន់បញ្ចូល · ហួសរយៈពេល', 'not entered · reading days passed'), tone: count('missed') ? 'warn' : '' })}
          ${UI.kpi({ icon: 'database', label: i18n.t('rc_due'), value: UI.monthLabel(C.due), sub: C.dueAt + ' · ' + locs.length + ' ' + L('ទីតាំង', 'locations') })}
        </div>` +
        /* one department (Transmission): the GS / calendar switch stays at the card's top right, as on the GS view */
        `<div class="filter-bar"><div class="filter-controls">${mvSeg()}${deptSel(_dept)}</div></div>` +
        UI.card({ title: i18n.t('mv_cal'), sub: i18n.t('rc_sub'),
          body: UI.table(...noDept(head, rows)) + `<div class="note-line" style="padding:10px 16px;">${['entered', 'late', 'missed', 'due'].map(st => `<span class="badge ${ST[st]}">${i18n.t('rc_' + st)}</span> ${i18n.t('rc_' + st + '_d')}`).join(' &nbsp; ')}</div>` }),
      bind($c) {
        bindMv($c);
        const md = $c.querySelector('#m-dept'); if (md) md.onchange = e => { _dept = e.target.value; Router.reload(); };
      },
    };
  }

  /* ═══ 2b. EDC CHECK cabin meters not on HES ═══════════ */
  function _check() {
    const m = DataService.getMonth();
    const all = SetupData.checkRows(m);
    const list = all.filter(_waitOk);
    const shown = ElmsPager.slice('ck', list);
    const wait = all.filter(r => r.waiting).length;
    const T = DstData.PILOT_TOTAL;
    const rows = shown.map(r => detailRow([`<strong>${UI.esc(r.dp)}</strong>`, r.feeder, i18n.t('ty_' + r.type), `<span class="nw">${UI.esc(r.brand)} · ${UI.esc(r.serial)}</span>`,
      `${rd(r, r.prev)}<div class="sub-date">${r.prevDate}</div>`, r.cur === null ? UI.noData() : `${rd(r, r.cur)}<div class="sub-date">${r.curDate}</div>`,
      `<span class="nw">×${UI.num(r.mult)}</span>`, r.kwh === null ? UI.noData() : UI.num(r.kwh), UI.status(r.waiting ? 'missing' : 'manual'),
      r.how ? i18n.t(r.how === 'handheld' ? 'ck_handheld' : 'ck_hand') : '—', UI.esc(r.by || '—'),
      `<button class="btn ${r.waiting ? 'btn-primary' : 'btn-ghost'} btn-sm" data-ck="${UI.esc(r.key)}" data-need="enter:dst">${r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')}</button>`], 3,
      trigger => detailModal(r.serial, m, [
        [i18n.t('cabin'), r.dp], ['Feeder', r.feeder], [L('ម៉ាក', 'Brand'), r.brand], ['CT', r.ct],
        [i18n.t('mn_prev'), [rd(r, r.prev), r.prevDate].filter(Boolean).join(' · ')],
        [i18n.t('mn_cur'), [rd(r, r.cur), r.curDate].filter(Boolean).join(' · ')],
        [i18n.t('mp_mult'), '×' + UI.num(r.mult)], [i18n.t('mn_energy'), r.kwh == null ? null : UI.num(r.kwh)],
        [i18n.t('ck_how'), r.how ? i18n.t(r.how === 'handheld' ? 'ck_handheld' : 'ck_hand') : null], [i18n.t('mn_by'), r.by || null],
      ], trigger, { badge: UI.status(readingStatus(r)) }), r.waiting ? 'row-hl' : ''));
    return {
      actions: `<button class="btn btn-primary btn-sm" id="ck-import" data-need="enter:dst">${UI.icon('upload')} ${i18n.t('ck_import')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ EDC CHECK មិនភ្ជាប់ HES', 'EDC CHECK meters not on HES'), value: `${all.length}/${T.meters}`, filter: '', sub: L('ក្នុងគម្រោងសាកល្បង · ៨ Feeder', 'in the pilot · 8 feeders') })}
          ${UI.kpi({ icon: 'check-circle', label: L('បានបញ្ចូល', 'Entered'), value: all.length - wait, sub: UI.monthLabel(m), tone: 'ok', filter: 'done' })}
          ${UI.kpi({ icon: 'clock', label: L('កំពុងរង់ចាំ', 'Waiting'), value: wait, filter: 'wait', sub: wait ? L('Loss កាប៊ីនទាំងនេះមិនទាន់គណនា', 'cabin loss not calculated for these') : L('អំណានគ្រប់', 'all readings in'), tone: wait ? 'warn' : 'ok' })}
          ${UI.kpi({ icon: 'database', label: L('ពេលស្រង់', 'Reading time'), value: '24:00', sub: L('ចុងខែ · ដោយដៃ ឬ Handheld', 'month end · by hand or Handheld') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">${mvSeg()}
          <label class="chk-inline"><input type="checkbox" id="mn-wait" ${_wait === 'wait' ? 'checked' : ''}> ${i18n.t('mn_waiting')}</label></div></div>` +
        UI.card({ title: i18n.t('ck_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('ck_sub'),
          body: UI.table([{ label: i18n.t('cabin') }, { label: 'Feeder' }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('ck_serial') }, { label: i18n.t('mn_prev'), align: 'r' }, { label: i18n.t('mn_cur'), align: 'r' },
            { label: i18n.t('mp_mult'), align: 'r' }, { label: i18n.t('mn_energy'), align: 'r' }, { label: i18n.t('status') }, { label: i18n.t('ck_how') }, { label: i18n.t('mn_by') }, { label: '' }], rows) + ElmsPager.foot('ck', shown.length, list.length) }),
      bind($c) {
        bindMv($c);
        $c.querySelector('#mn-wait').onchange = e => { _wait = e.target.checked ? 'wait' : ''; ElmsPager.reset('ck'); Router.reload(); };
        UI.bindKpiFilters($c, _wait, key => { _wait = key; ElmsPager.reset('ck'); Router.reload(); });
        $c.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => _checkForm(m, all.find(x => x.key === b.dataset.ck)));
        const imp = $c.querySelector('#ck-import');
        if (imp) imp.onclick = () => _handheld(m, all);
      },
    };
  }
  /* same form as Correct: previous reading, reading at 24:00, read at, multiplier, entered by */
  function _checkForm(m, r) {
    const end = SetupData.monthEnd(m) + 'T23:59';
    UI.formModal({
      title: (r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')) + ' · ' + r.dp + ' · ' + r.serial,
      intro: i18n.t('mn_rule'),
      fields: [
        { id: 'prev', label: i18n.t('mn_prev'), type: 'static', value: rd(r, r.prev) + ' · ' + r.prevDate },
        { id: 'value', label: i18n.t('mn_cur') + ' 24:00 (kWh register)' + (r.digits ? ' · ' + L('តាមនាឡិកាស្ទង់៖ ', 'from the meter: ') + r.digits + L(' ខ្ទង់', ' digits') + ' · ' + L('ទសភាគ ', 'decimals ') + (r.dec || 0) : ''), type: 'number', step: r.digits ? String(10 ** -(r.dec || 0)) : '0.01', half: true, value: r.cur === null ? '' : r.cur },
        { id: 'date', label: i18n.t('mn_when'), type: 'date', half: true, value: _today() },
        { id: 'mult', label: i18n.t('mp_mult'), type: 'static', value: '×' + UI.num(r.mult) + ' · CT ' + r.ct },
        { id: 'by', label: i18n.t('mn_by'), half: true, value: (AuthService.getUser() || {}).name || '' },
        { id: 'reason', label: i18n.t('reason'), half: true, value: r.waiting ? L('ស្រង់លេខនៅនឹងកន្លែង', 'Read on site') : '' },
      ],
      validate: v => {
        const n = parseFloat(v.value);
        if (isNaN(n)) return L('សូមបញ្ចូលអំណាន', 'Enter the reading');
        if (r.digits && !new RegExp('^\\d{1,' + r.digits + '}' + (r.dec ? '(\\.\\d{1,' + r.dec + '})?' : '') + '$').test(String(v.value).trim())) return L('អំណានយ៉ាងច្រើន ', 'At most ') + r.digits + L(' ខ្ទង់ និងទសភាគ ', ' digits and ') + (r.dec || 0) + L('', ' decimals');
        if (n < r.prev) return i18n.t('mn_low');
        if (r.step > 0 && n - r.prev > r.step * 3) return i18n.t('mn_high');
        if (!r.waiting && !v.reason) return L('សូមបញ្ចូលមូលហេតុនៃការកែប្រែ', 'Enter a reason for the correction');
        return '';
      },
      onSave: v => {
        SetupData.saveCheck(m, r.key, parseFloat(v.value), v.date.replace('T', ' '), v.by || '—', 'hand');
        DataService.logAudit(i18n.t('au_manual'), 'EDC CHECK · ' + r.dp + ' · ' + r.serial, UI.num(parseFloat(v.value), 2) + (v.reason ? ' · ' + v.reason : ''), 'dst');
        Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
      },
    });
  }
  /* Handheld file: choose file, unit, month → preview (matched / not matched) → Import */
  function _handheld(m, all) {
    const units = SetupData.units();
    UI.formModal({
      title: i18n.t('ck_import'),
      fields: [
        { id: 'file', label: i18n.t('ck_file'), type: 'file', accept: '.csv,.txt,.xml' },
        { id: 'unit', label: i18n.t('up_unit'), type: 'select', half: true, options: units.map(u => [u.ab, L(u.km, u.en)]), value: (units.find(u => u.ab === 'PP') || units[0]).ab },
        { id: 'month', label: i18n.t('month'), type: 'month', half: true, value: m },
      ],
      confirmText: i18n.t('ck_preview'),
      validate: v => v.file ? '' : i18n.t('ck_no_file'),
      onSave: v => {
        const rows = SetupData.checkRows(v.month);
        const waiting = rows.filter(r => r.waiting);
        const read = DataService.hasSampleMonth(v.month) ? (waiting.length ? waiting : rows.slice(0, 20)) : [];
        const extra = [{ serial: 'E40000000', note: L('លេខនាឡិកាស្ទង់មិនមានក្នុងបញ្ជី', 'serial not in the meter list') }, { serial: 'L40000001', note: L('នាឡិកាស្ទង់ភ្ជាប់ HES រួចហើយ', 'meter already on HES') }];
        const prevRows = read.map(r => `<tr><td><strong>${r.dp}</strong></td><td class="nw">${r.serial}</td><td class="ta-r num">${UI.num(Math.round((r.prev + r.step) * 100) / 100, 2)}</td><td><span class="badge badge-success">${i18n.t('ck_matched')}</span></td></tr>`).join('') +
          extra.map(x => `<tr><td>—</td><td class="nw">${x.serial}</td><td class="ta-r num">—</td><td><span class="badge badge-warning">${i18n.t('ck_unmatched')}</span> <span class="muted-sm">${x.note}</span></td></tr>`).join('');
        UI.formModal({
          title: i18n.t('ck_preview') + ' · ' + UI.esc(v.file),
          fields: [{ id: 'pv', label: `${UI.monthLabel(v.month)} · ${L(units.find(u => u.ab === v.unit).km, units.find(u => u.ab === v.unit).en)}`, type: 'static', value: `<div class="cf-checks">
              ${UI.checkLine(true, L(`${read.length} អំណានត្រូវនឹងនាឡិកាស្ទង់ EDC CHECK`, `${read.length} readings match an EDC CHECK meter`))}
              ${UI.checkLine(false, L(`${extra.length} ជួរមិនត្រូវគ្នា · មិននាំចូល`, `${extra.length} rows not matched · not imported`))}
              ${UI.checkLine(true, L('ពេលស្រង់ ចុងខែ ២៤:០០', 'Read at month end 24:00'))}
            </div>
            <div class="table-wrap" style="max-height:260px;overflow:auto;margin-top:8px;"><table class="data-table"><thead><tr><th>${i18n.t('cabin')}</th><th>${i18n.t('ck_serial')}</th><th class="ta-r">${i18n.t('mn_cur')}</th><th>${i18n.t('status')}</th></tr></thead><tbody>${prevRows}</tbody></table></div>` }],
          confirmText: i18n.t('up_import'),
          validate: () => read.length ? '' : L('គ្មានអំណានត្រូវគ្នាសម្រាប់ខែនេះ', 'No matching readings for this month'),
          onSave: () => {
            const date = SetupData.monthEnd(v.month) + ' 24:00';
            read.forEach(r => SetupData.saveCheck(v.month, r.key, Math.round((r.prev + r.step) * 100) / 100, date, 'Handheld · ' + ((AuthService.getUser() || {}).name || ''), 'handheld'));
            DataService.logAudit(i18n.t('ck_import'), 'EDC CHECK · ' + UI.esc(v.file), i18n.t('ck_imported', { n: read.length }) + ' · ' + UI.monthLabel(v.month), 'dst');
            Toast.show(i18n.t('ck_imported', { n: read.length }), 'success'); Router.reload();
          },
        });
      },
    });
  }

  /* ═══ 3. Monthly customer consumption upload ═════════ */
  function _upload() {
    const m = DataService.getMonth();
    const U = SetupData.uploads(m);
    const done = U.filter(u => u.done);
    const rows = U.map(u => detailRow([`<strong>${UI.esc(L(u.unit.km, u.unit.en))}</strong>`, `<span class="cyc cyc-${u.cycle}" title="${i18n.t('up_' + u.cycle.toLowerCase())}">${u.cycle === 'R1' ? '24:00' : '20 → 19'}</span>`, `<span class="nw">${UI.esc(u.start.slice(5))} → ${UI.esc(u.end.slice(5))}</span>`,
      u.done ? `<span class="muted-sm nw">${UI.esc(u.file)}</span>` : '—', u.done ? UI.num(u.rows) : UI.noData(), u.done ? (u.unmatched ? `<span class="badge badge-warning">${UI.num(u.unmatched)}</span>` : '0') : '—',
      u.done ? `<span class="muted-sm nw">${UI.esc(u.at)}</span>` : '—', uploadBadge(u)], 0, trigger => detailModal(L(u.unit.km, u.unit.en), m, [
        [i18n.t('up_cycle'), i18n.t('up_' + u.cycle.toLowerCase())], [i18n.t('up_start'), u.start], [i18n.t('up_end'), u.end],
        [fileLabel(), u.file], [i18n.t('up_rows'), u.rows == null ? null : UI.num(u.rows)],
        [i18n.t('up_unmatched'), u.unmatched == null ? null : UI.num(u.unmatched)],
        [i18n.t('up_at'), u.at], [i18n.t('mn_by'), u.by],
      ], trigger, { badge: uploadBadge(u) }), u.done ? '' : 'row-agg'));
    return {
      actions: `<button class="btn btn-primary btn-sm" id="up-new" data-need="enter:bill">${UI.icon('upload')} ${i18n.t('up_new')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('up_units') + ' · ' + UI.monthLabel(m), value: done.length + ' / ' + U.length, sub: done.length < U.length ? L('Loss ចែកចាយគណនាក្រោយគ្រប់អង្គភាព Upload', 'Distribution loss is calculated when all units are uploaded') : L('គ្រប់អង្គភាព', 'all units'), tone: done.length < U.length ? 'warn' : '' })}
          ${UI.kpi({ label: L('ជួរអតិថិជន', 'Customer rows'), value: done.length ? UI.num(done.reduce((s, u) => s + u.rows, 0)) : UI.noData(), sub: L('ក្នុងឯកសារដែលបាន Upload', 'in uploaded files') })}
          ${UI.kpi({ label: i18n.t('up_unmatched'), value: done.length ? UI.num(done.reduce((s, u) => s + u.unmatched, 0)) : UI.noData(), sub: L('មើល ទិន្នន័យ Billing › ការភ្ជាប់កូដអតិថិជន', 'see Billing data › Customer code links') })}
          ${UI.kpi({ label: i18n.t('up_r1'), value: U.filter(u => u.cycle === 'R1').length, sub: L('អង្គភាព · រយៈពេលដូច EDC CHECK', 'units · same period as EDC CHECK') })}
        </div>` +
        `<div>
          ${UI.card({ title: i18n.t('pg_meter_upload') + ' · ' + UI.monthLabel(m), sub: L('ឯកសារមួយក្នុងមួយអង្គភាព ក្នុងមួយខែ · Upload ម្តងទៀតជំនួសឯកសារមុន', 'One file per unit per month · a new upload replaces the earlier file'),
            body: UI.table([{ label: i18n.t('up_unit') }, { label: i18n.t('up_cycle') }, { label: L('រយៈពេល', 'Period') }, { label: L('ឯកសារ', 'File') }, { label: i18n.t('up_rows'), align: 'r' }, { label: i18n.t('up_unmatched'), align: 'r' }, { label: i18n.t('up_at') }, { label: i18n.t('status') }], rows) })}
        </div>`,
      bind($c) {
        $c.querySelector('#up-new').onclick = () => openUpload(m);
      },
    };
  }
  function uploadBadge(u) {
    return u.done ? `<span class="badge badge-success">${i18n.t('up_done')}</span>` : `<span class="badge badge-neutral">${i18n.t('up_waiting')}</span>`;
  }
  /* columns the consumption file needs: shown in the Upload dialog, with a template to download */
  const UP_COLS = () => [['customer_code', L('កូដអតិថិជន Oone Billing', 'Oone Billing customer code')], ['meter_no', L('លេខនាឡិកាស្ទង់', 'Meter number')], ['cycle_start', i18n.t('up_start')], ['cycle_end', i18n.t('up_end')],
    ['kwh', L('ថាមពលប្រើប្រាស់ kWh', 'Consumption kWh')], ['account_status', L('ស្ថានភាពគណនី', 'Account status')]];
  function _colsHelp() {
    const cols = UP_COLS();
    const csv = '\ufeff' + cols.map(c => c[0]).join(',') + '\n' + 'C0001234,46100231,2026-09-01,2026-09-30,152.40,active\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    return `<details class="up-cols"><summary>${i18n.t('up_cols')} · ${L('មួយជួរក្នុងមួយអតិថិជន', 'one row per customer')}</summary>
      <div class="up-cols-list">${cols.map(c => `<span><code>${c[0]}</code> ${c[1]}</span>`).join('')}</div></details>
      <a class="btn btn-ghost btn-sm" href="${url}" download="consumption-template.csv">${UI.icon('download')} ${L('ទាញយកឯកសារគំរូ (CSV)', 'Download template (CSV)')}</a>`;
  }
  /* Upload consumption: also opened from Billing Data › Upload */
  function openUpload(m) {
    const U = SetupData.uploads(m);
    const open = U.filter(u => !u.done);
    const pick = open.length ? open : U;
    const first = pick[0];
    UI.formModal({
      title: i18n.t('up_new') + ' · ' + UI.monthLabel(m),
      fields: [
        { id: 'unit', label: i18n.t('up_unit'), type: 'select', options: pick.map(u => [u.ab, L(u.unit.km, u.unit.en) + (u.done ? ' · ' + i18n.t('up_done') : '')]), value: first.ab },
        { id: 'file', label: i18n.t('up_file'), type: 'file', accept: '.xlsx,.xls,.csv' },
        { id: 'cols', label: '', type: 'static', value: _colsHelp() },
        { id: 'start', label: i18n.t('up_start'), type: 'date', half: true, value: first.start },
        { id: 'end', label: i18n.t('up_end'), type: 'date', half: true, value: first.end },
      ],
      confirmText: i18n.t('up_check'),
      validate: v => !v.file ? i18n.t('up_need_file') : (v.end <= v.start ? i18n.t('up_bad_dates') : ''),
      onSave: v => _checkFile(m, U.find(u => u.ab === v.unit), v),
    });
  }
  function _checkFile(m, u, v) {
    const rows = Math.round(u.unit.cust * 1.004);
    const unm = Math.round(rows * 0.0021);
    const same = u.cycle === 'R1';
    const line = UI.checkLine;
    UI.formModal({
      title: i18n.t('up_check') + ' · ' + L(u.unit.km, u.unit.en),
      fields: [{ id: 'res', label: UI.esc(v.file), type: 'static', value: `<div class="cf-checks">
        ${line(true, L(`អានបាន ${UI.num(rows)} ជួរ · ៦ ជួរឈរគ្រប់`, `${UI.num(rows)} rows read · all 6 columns present`))}
        ${line(true, L('គ្មានកូដអតិថិជនស្ទួន', 'No duplicate customer codes'))}
        ${line(unm === 0, L(`${UI.num(unm)} កូដមិនទាន់ភ្ជាប់នាឡិកាស្ទង់ ឬកាប៊ីន`, `${UI.num(unm)} codes not linked to a meter or cabin`))}
        ${line(same, same ? L('វដ្តដូចរយៈពេល EDC CHECK (ចុងខែ ២៤:០០)', 'Cycle matches the EDC CHECK period (month end 24:00)') : L(`វដ្ត ${v.start} → ${v.end} មិនដូចរយៈពេល EDC CHECK · Loss កាប៊ីនមិនគណនា`, `Cycle ${v.start} → ${v.end} differs from the EDC CHECK period · cabin loss not calculated`))}
      </div>` }],
      confirmText: i18n.t('up_import'),
      onSave: () => {
        const at = new Date().toISOString().replace('T', ' ').slice(0, 16);
        const by = (AuthService.getUser() || {}).name || '—';
        SetupData.addUpload({ m, unit: u.ab, at, by, file: v.file, start: v.start, end: v.end, rows, unmatched: unm });
        DataService.logAudit(i18n.t('au_upload'), L(u.unit.km, u.unit.en) + ' · ' + m, UI.num(rows) + ' ' + i18n.t('up_rows'), 'dst');
        Toast.show(i18n.t('up_done'), 'success'); Router.reload();
      },
    });
  }

  /* ═══ 4. Data status ═════════════════════════════════ */
  const statusPercent = (x, count) => x.total ? UI.num(count / x.total * 100, 1) + '%' : '—';
  /* the Transmission Dept reads its meters by hand: its own view has no HES column, a reading counts as entered by hand */
  const noHes = () => OWN() === 'trn';
  const handOnly = x => noHes() ? Object.assign({}, x, { manual: x.manual + x.measured, measured: 0 }) : x;
  function statusFields(x) {
    return [
      [totalLabel(), UI.num(x.total)], ...(noHes() ? [] : [[i18n.t('st_measured'), UI.num(x.measured)]]),
      [i18n.t('st_estimated'), UI.num(x.est)], [i18n.t('st_manual'), UI.num(x.manual)], [i18n.t('st_missing'), UI.num(x.miss)],
      [i18n.t('ds_complete'), statusPercent(x, x.total - x.miss)], ...(noHes() ? [] : [[L('ចំណែកទិន្នន័យពី HES', 'HES data share'), statusPercent(x, x.measured)]]),
    ];
  }
  function _status() {
    const m = DataService.getMonth();
    const S0 = SetupData.dataStatus(m), S = Object.fromEntries(Object.keys(S0).map(k => [k, handOnly(S0[k])]));
    const depts = OWN() ? [OWN()] : ['gen', 'trn', 'dst'];
    const seg = (x, k, cls) => x[k] ? `<div class="ds-seg ${cls}" style="width:${x[k] / x.total * 100}%" title="${UI.num(x[k])}"></div>` : '';
    const rows = depts.map(d => { const x = S[d]; return detailRow([UI.deptChip(d), UI.num(x.total), ...(noHes() ? [] : [UI.num(x.measured)]), UI.num(x.est), UI.num(x.manual), x.miss ? `<span class="err-txt">${UI.num(x.miss)}</span>` : '0',
      `<div class="ds-bar">${seg(x, 'measured', 'st-m')}${seg(x, 'est', 'st-e')}${seg(x, 'manual', 'st-h')}${seg(x, 'miss', 'st-x')}</div>`, `<strong>${statusPercent(x, x.total - x.miss)}</strong>`], 0,
      trigger => detailModal(UI.deptLabel(d), m, statusFields(x), trigger)); });
    const ms = DataService.MONTHS;
    const monthlyStatus = ms.map(x => { const s = SetupData.dataStatus(x); return Object.fromEntries(Object.keys(s).map(k => [k, handOnly(s[k])])); });
    const trend = depts.map(d => monthlyStatus.map(s => s[d].total ? +(s[d].measured / s[d].total * 100).toFixed(1) : null));
    const showMonth = (x, j, title) => trigger => {
      const entries = depts.map(d => statusFields(monthlyStatus[j][d]));
      const cols = [i18n.t('department'), ...entries[0].map(([label]) => label)].map(label => ({ label }));
      const detail = UI.table(cols, depts.map((d, i) => [UI.deptLabel(d), ...entries[i].map(([, value]) => value)]));
      detailModal(title, x, [], trigger, { sections: [{ title: i18n.t('ds_title'), html: detail }] });
    };
    /* HES data share compared month by month: the % of each department and its change from the month before */
    const shareCell = (i, j) => {
      const value = trend[i][j], previous = j ? trend[i][j - 1] : null;
      const delta = value === null || previous === null ? null : +(value - previous).toFixed(1);
      return `<strong>${value === null ? '—' : UI.num(value, 1) + '%'}</strong>${delta === null ? '' : ` <span class="muted-sm ${delta < 0 ? 'err-txt' : delta > 0 ? 'ok-txt' : ''}" title="${L('ធៀបខែមុន', 'vs the month before')}">${delta > 0 ? '▲ +' : delta < 0 ? '▼ ' : '± '}${UI.num(delta, 1)}</span>`}`;
    };
    const share = ms.map((x, j) => detailRow([UI.monthLabel(x), ...depts.map((d, i) => shareCell(i, j))], 0, showMonth(x, j, i18n.t('ds_trend')), x === m ? 'row-hl' : '')).reverse();
    const comp = ms.map((x, j) => {
      const cell = d => {
        const s = monthlyStatus[j][d];
        return `<span class="${s.total && (s.total - s.miss) / s.total < .99 ? 'warn-txt' : ''}">${statusPercent(s, s.total - s.miss)}</span>`;
      };
      return detailRow([UI.monthLabel(x), ...depts.map(cell)], 0, showMonth(x, j, i18n.t('ds_complete')), x === m ? 'row-hl' : '');
    });
    return {
      html: `<div class="note-box mb-md">${i18n.t('ds_rule')}</div>` + `<div class="mb-md">${noHes() ? `<div class="st-legend">${['estimated', 'manual', 'missing'].map(UI.status).join('')}</div>` : UI.statusLegend()}</div>` +
        UI.card({ title: i18n.t('ds_title') + ' · ' + UI.monthLabel(m), sub: L('ចំនួនតម្លៃ (នាឡិកាស្ទង់) តាមស្ថានភាព', 'Number of values (meters) by status'),
          body: UI.table([{ label: i18n.t('department') }, { label: L('សរុប', 'Total'), align: 'r' }, ...(noHes() ? [] : [{ label: i18n.t('st_measured'), align: 'r' }]), { label: i18n.t('st_estimated'), align: 'r' }, { label: i18n.t('st_manual'), align: 'r' }, { label: i18n.t('st_missing'), align: 'r' }, { label: '' }, { label: i18n.t('ds_complete'), align: 'r' }], rows), cls: 'mb-md' }) +
        `<div class="${noHes() ? '' : 'dashboard-grid-2'}">
          ${noHes() ? '' : UI.card({ title: i18n.t('ds_trend'), body: '<div id="ds-chart"></div>' +
            `<div class="table-wrap" style="max-height:300px;overflow:auto;margin-top:10px">${UI.table([{ label: i18n.t('month') }].concat(depts.map(d => ({ label: UI.deptLabel(d) + ' (%)', align: 'r' }))), share)}</div>` })}
          ${UI.card({ title: i18n.t('ds_complete') + ' · 2026', body: UI.table([{ label: i18n.t('month') }, ...depts.map(d => ({ label: UI.deptLabel(d), align: 'r' }))], comp) })}
        </div>`,
      bind($c) {
        if (!noHes()) Chart.line($c.querySelector('#ds-chart'), depts.map((d, i) => ({
          label: UI.deptLabel(d), color: `var(--c-chart-${i + 1})`, data: trend[i],
        })), ms.map(x => UI.monthLabel(x, true)), {
          unit: '%', height: 240, pointLabels: ms.map(x => UI.monthLabel(x)),
          onDetail: ({ index, seriesIndex, series }, trigger) => {
            const fields = statusFields(monthlyStatus[index][depts[seriesIndex]]);
            const previous = index ? trend[seriesIndex][index - 1] : null;
            if (previous !== null) {
              const delta = trend[seriesIndex][index] - previous;
              fields.push([L('ធៀបខែមុន', 'Change from previous month'), `${delta > 0 ? '+' : ''}${UI.num(delta, 1)} ${L('ពិន្ទុភាគរយ', 'percentage points')}`]);
            }
            detailModal(series, ms[index], fields, trigger);
          },
        });
      },
    };
  }

  function unmount() {
    detailEvents?.abort();
    recordDetails.length = 0;
    document.querySelector('.meter-detail-modal')?.remove();
  }
  return { mount, unmount, openUpload, summaryDetail };
})();
