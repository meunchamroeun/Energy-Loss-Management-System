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
  hes_silent:    { en: 'Meters on HES that sent no data', km: 'នាឡិកាស្ទង់ក្នុង HES ដែលមិនបានផ្ញើទិន្នន័យ' },
  hes_last:      { en: 'Last data',                     km: 'ទិន្នន័យចុងក្រោយ' },
  hes_days:      { en: 'Days',                          km: 'ថ្ងៃ' },
  hes_by_dept:   { en: 'Connection by department',      km: 'ការភ្ជាប់តាមនាយកដ្ឋាន' },
  mn_prev:       { en: 'Previous reading',              km: 'អំណានមុន' },
  mn_cur:        { en: 'Reading at month end',          km: 'អំណានចុងខែ' },
  mn_when:       { en: 'Read at',                       km: 'ពេលស្រង់' },
  mn_by:         { en: 'Entered by',                    km: 'បញ្ចូលដោយ' },
  mn_energy:     { en: 'Energy (kWh)',                  km: 'ថាមពល (kWh)' },
  mn_enter:      { en: 'Enter reading',                 km: 'បញ្ចូលអំណាន' },
  mn_fix:        { en: 'Edit reading',                  km: 'កែអំណាន' },
  mn_new:        { en: 'Enter readings',                km: 'បញ្ចូលអំណាន' },
  mn_import:     { en: 'Import file',                   km: 'នាំចូលឯកសារ' },
  mn_imp_file:   { en: 'Excel / CSV of readings, or a file exported from the meter (CSV / DLMS)', km: 'Excel / CSV នៃអំណាន ឬឯកសារនាំចេញពីនាឡិកាស្ទង់ (CSV / DLMS)' },
  mn_imp_intro:  { en: 'Columns: location, meter, reading at month end 24:00, read at, read by. The file is checked against the offline meter list before import.', km: 'ជួរឈរ៖ ទីតាំង នាឡិកាស្ទង់ អំណានចុងខែ ២៤:០០ ពេលស្រង់ អ្នកស្រង់។ ឯកសារត្រូវពិនិត្យធៀបនឹងបញ្ជីនាឡិកាស្ទង់ Offline មុននាំចូល។' },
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
  ds_trend:      { en: 'Measured share by month (%)',   km: 'ចំណែកវាស់ដោយនាឡិកាស្ទង់ តាមខែ (%)' },
});

i18n.add({
  mv_grid:       { en: 'Enter readings (Enter → next)', km: 'បញ្ចូលអំណាន (Enter → បន្ទាប់)' },
  mv_l12:        { en: 'Levels 1–2 (plants, GS)',       km: 'កម្រិត ១–២ (រោងចក្រ GS)' },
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
  let _dept = 'all', _wait = false, _mv = 'grid';

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = { '/meter/hes': _hes, '/meter/manual': _manual, '/meter/upload': _upload, '/meter/status': _status }[path] || _hes;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: i18n.t('md_sub'), tabs: Sidebar.groupItems('meter'), active: path, actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    ElmsPager.bind($c);
    if (body.bind) body.bind($c);
  }
  const bar = p => `<div class="mini-bar"><div style="width:${Math.max(0, Math.min(100, p))}%"></div></div> ${UI.num(p, 0)}%`;
  const deptSel = v => `<select class="filter-select" id="m-dept"><option value="all">${i18n.t('all_depts')}</option>${['gen', 'trn', 'dst'].map(d => `<option value="${d}" ${v === d ? 'selected' : ''}>${UI.deptLabel(d)}</option>`).join('')}</select>`;

  /* ═══ 1. HES status ══════════════════════════════════ */
  function _hes() {
    const m = DataService.getMonth();
    const H = SetupData.hesStatus(m);
    const tot = H.groups.reduce((s, g) => s + g.total, 0), hes = H.groups.reduce((s, g) => s + g.hes, 0), nod = H.groups.reduce((s, g) => s + g.nodata, 0);
    const rows = H.groups.map(g => [UI.deptChip(g.dept) + `<div class="sub-date">${L(g.label[0], g.label[1])}</div>`, UI.num(g.total), UI.num(g.hes), UI.num(g.total - g.hes), g.nodata ? `<span class="badge badge-warning">${g.nodata}</span>` : '0', bar(g.hes / g.total * 100)]);
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់', 'Meters'), value: UI.num(tot), sub: L('រោងចក្រ GS និង EDC CHECK សាកល្បង', 'plants, GS and EDC CHECK pilot') })}
          ${UI.kpi({ label: i18n.t('hes_conn'), value: UI.num(hes), sub: UI.num(hes / tot * 100, 0) + '% · Load profile' })}
          ${UI.kpi({ label: i18n.t('hes_off'), value: UI.num(tot - hes), sub: L('បញ្ចូលអំណានដោយដៃ ឬ Handheld', 'manual entry or handheld'), tone: 'warn' })}
          ${UI.kpi({ label: i18n.t('hes_nodata'), value: nod, sub: UI.monthLabel(m), tone: nod ? 'warn' : '' })}
        </div>` +
        `<div class="dashboard-grid-2 grid-eq">
          ${UI.card({ title: i18n.t('hes_by_dept') + ' · ' + UI.monthLabel(m),
            body: UI.table([{ label: i18n.t('department') }, { label: L('សរុប', 'Total'), align: 'r' }, { label: 'HES', align: 'r' }, { label: 'Offline', align: 'r' }, { label: L('គ្មានទិន្នន័យ', 'No data'), align: 'r' }, { label: i18n.t('hes_conn') }], rows) })}
          ${UI.card({ title: L('HES ធៀប Offline', 'HES and offline'), body: '<div id="hes-chart"></div>' })}
        </div>` +
        UI.card({ title: i18n.t('hes_silent') + ' · ' + UI.monthLabel(m), sub: L('រាយបញ្ជីពេលនាឡិកាស្ទង់មិនផ្ញើ Load Profile លើសពី ១ ថ្ងៃ', 'Listed when a meter sends no load profile for more than 1 day'),
          body: UI.table([{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }, { label: i18n.t('mp_point') }, { label: i18n.t('mp_meter') }, { label: i18n.t('hes_last') }, { label: i18n.t('hes_days'), align: 'r' }, { label: i18n.t('status') }],
            H.silent.map(p => [UI.deptChip(p.dept), `<strong>${UI.esc(p.node)}</strong>`, p.point, `<span class="muted-sm">${UI.esc(p.meter)}</span>`, p.last, p.days, UI.status(p.days > 3 ? 'missing' : 'partial')]),
            { empty: L('នាឡិកាស្ទង់ទាំងអស់ផ្ញើទិន្នន័យ', 'All meters sent data') }) }),
      bind($c) {
        Chart.bar($c.querySelector('#hes-chart'), [
          { label: 'HES', color: 'var(--c-chart-1)', data: H.groups.map(g => g.hes) },
          { label: 'Offline', color: 'var(--c-chart-4)', data: H.groups.map(g => g.total - g.hes) },
        ], H.groups.map(g => UI.deptLabel(g.dept)), { stacked: true, height: 220 });
      },
    };
  }

  /* ═══ 2a. Enter readings: many meters in one table (Enter = next) ═══
     Oone enters one customer per screen and moves with ← →. Here all meters of a department
     or a location are in one table: type, press Enter, the cursor goes to the next meter.
     Previous reading is filled in; energy and the Main/Backup gap show while typing;
     paste a column from Excel; values are kept as a draft until "Save all". */
  let _gm = null, _gDept = null, _gNode = '', _gWait = false;
  function _grid() {
    const M = DataService.MONTHS;
    if (!_gm || !M.includes(_gm)) _gm = M[M.length - 1];
    const ED = entryDepts();
    if (!_gDept || !ED.includes(_gDept)) _gDept = ED[0] || 'gen';
    const m = _gm, all = SetupData.manualRows(m);
    const inDept = all.filter(r => r.dept === _gDept);
    const nodes = [...new Set(inDept.map(r => r.node))];
    if (_gNode && !nodes.includes(_gNode)) _gNode = '';
    const list = inDept.filter(r => (!_gNode || r.node === _gNode) && (!_gWait || r.waiting));
    const draft = Storage.get('mn_draft_' + m) || {};
    const me = (AuthService.getUser() || {}).name || '';
    const end = monthEndOf(m);
    const can = ED.length > 0;
    const row = (r, i) => {
      const d = draft[r.key];
      const v = d !== undefined ? d : (r.cur === null ? '' : r.cur);
      return `<tr data-k="${r.key}" class="${r.waiting ? 'mg-wait' : ''}">
        <td class="mg-n">${i + 1}</td>
        <td><strong>${UI.esc(r.node)}</strong></td>
        <td>${UI.esc(r.point)}</td>
        <td class="ta-r num">${UI.num(r.prev, 2)}</td>
        <td class="mg-in"><input class="mg-input${d !== undefined ? ' mg-draft' : ''}" data-i="${i}" inputmode="decimal" autocomplete="off" value="${v === '' ? '' : v}" placeholder="${r.waiting ? L('វាយអំណាន', 'type reading') : ''}"${can ? '' : ' disabled'}></td>
        <td class="ta-r num">×${UI.num(r.mult)}</td>
        <td class="ta-r num mg-e">—</td>
        <td class="mg-c"></td>
      </tr>`;
    };
    const tbl = `<div class="table-wrap mg-wrap"><table class="data-table mg-table">
      <thead><tr><th>#</th><th>${L('ទីតាំង', 'Location')}</th><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th class="ta-r">${L('អំណានខែមុន', 'Last month')}</th>
        <th>${L('អំណានខែនេះ', 'This month')} <span class="req">*</span></th><th class="ta-r">${L('មេគុណ', 'Multiplier')}</th><th class="ta-r">${L('ថាមពល (kWh)', 'Energy (kWh)')}</th><th>${L('ពិនិត្យ', 'Check')}</th></tr></thead>
      <tbody>${list.map(row).join('') || `<tr><td colspan="8" class="muted-sm" style="padding:14px">${L('គ្មាននាឡិកាស្ទង់ត្រូវនឹងការច្រោះ', 'No meter matches the filter')}</td></tr>`}</tbody></table></div>`;
    const sel = (id, opts, v) => `<select class="filter-select" id="${id}">${opts.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    return {
      html: `<div class="filter-bar"><div class="filter-controls">${mvSeg()}
          ${sel('mg-month', M.slice().reverse().map(x => [x, UI.monthLabel(x)]), m)}
          ${sel('mg-dept', ED.map(d => [d, UI.deptLabel(d)]), _gDept)}
          ${sel('mg-node', [['', L('ទីតាំងទាំងអស់', 'All locations')]].concat(nodes.map(n => [n, n])), _gNode)}
          <label class="chk-inline"><input type="checkbox" id="mg-wait" ${_gWait ? 'checked' : ''}> ${i18n.t('mn_waiting')}</label></div></div>` +
        UI.card({ title: L('បញ្ចូលអំណាន', 'Enter readings') + ' · ' + UI.monthLabel(m) + ` <span class="badge badge-neutral" id="mg-prog"></span>`,
          sub: L('វាយអំណាន ហើយចុច Enter ដើម្បីទៅនាឡិកាស្ទង់បន្ទាប់ · Shift+Enter ត្រឡប់ក្រោយ · Paste ពី Excel បាន · Ctrl+S រក្សាទុកទាំងអស់', 'Type the reading and press Enter for the next meter · Shift+Enter goes back · paste from Excel · Ctrl+S saves all'),
          right: `<div class="mg-tools"><button class="btn btn-ghost btn-sm" id="mg-next">${L('ទៅដែលមិនទាន់បញ្ចូល', 'Next not entered')} <kbd>Alt ↓</kbd></button>
            <button class="btn btn-ghost btn-sm" id="mg-clear">${L('លុបសេចក្តីព្រាង', 'Clear draft')}</button>
            <button class="btn btn-primary btn-sm" id="mg-save" data-need="enter:${_gDept}">${L('រក្សាទុកទាំងអស់', 'Save all')} <kbd>Ctrl S</kbd></button></div>`,
          body: `<div class="mg-head">
              <div class="form-group"><label class="form-label">${i18n.t('mn_reader')} <span class="req">*</span></label><input class="form-input" id="mg-reader" value="${UI.esc(me)}"></div>
              <div class="form-group"><label class="form-label">${i18n.t('mn_when')}</label><input class="form-input" id="mg-date" type="datetime-local" value="${end}T23:59"></div>
              <div class="form-group mg-reason-g" hidden><label class="form-label">${L('មូលហេតុកែអំណានដែលបានបញ្ចូលរួច', 'Reason for changing readings already entered')} <span class="req">*</span></label><input class="form-input" id="mg-reason"></div>
            </div>` + tbl +
            `<div class="mg-legend"><span class="mg-dot mg-ok"></span>${L('ត្រឹមត្រូវ', 'OK')} <span class="mg-dot mg-warn"></span>${L('Main/Backup ខុសលើសកម្រិត', 'Main/Backup gap over the limit')} <span class="mg-dot mg-err"></span>${L('ត្រូវកែ (តូចជាងខែមុន ឬធំពេក)', 'Fix it (below last month or too high)')} <span class="mg-dot mg-dr"></span>${L('សេចក្តីព្រាង មិនទាន់រក្សាទុក', 'Draft, not saved')}</div>` }),
      bind($c) {
        bindMv($c);
        const go = () => Router.reload();
        $c.querySelector('#mg-month').onchange = e => { _gm = e.target.value; go(); };
        $c.querySelector('#mg-dept').onchange = e => { _gDept = e.target.value; _gNode = ''; go(); };
        $c.querySelector('#mg-node').onchange = e => { _gNode = e.target.value; go(); };
        $c.querySelector('#mg-wait').onchange = e => { _gWait = e.target.checked; go(); };
        const ins = [...$c.querySelectorAll('.mg-input')];
        const byKey = k => all.find(x => x.key === k);
        const t = SetupData.thresholds().find(x => x.key === _gDept + '_mb') || { pct: 0.4, kwh: 0 };
        /* value of a meter: what is typed in this table, else what is saved */
        const valOf = r => { const el = $c.querySelector(`tr[data-k="${CSS.escape(r.key)}"] .mg-input`); if (el) { const s = el.value.replace(/,/g, '').trim(); return s === '' ? null : +s; } return r.cur; };
        const energy = r => { const v = valOf(r); return v === null || isNaN(v) || v < r.prev || v - r.prev > r.step * 3 ? null : (v - r.prev) * r.mult; };
        function check(el) {
          const tr = el.closest('tr'), r = byKey(tr.dataset.k), s = el.value.replace(/,/g, '').trim();
          const $e = tr.querySelector('.mg-e'), $k = tr.querySelector('.mg-c');
          tr.classList.remove('mg-row-err', 'mg-row-warn', 'mg-row-ok');
          if (s === '') { $e.textContent = '—'; $k.innerHTML = r.waiting ? `<span class="muted-sm">${i18n.t('st_missing')}</span>` : ''; return 'empty'; }
          const v = +s;
          let err = '';
          if (isNaN(v)) err = L('មិនមែនជាលេខ', 'Not a number');
          else if (!/^\d+(\.\d{1,2})?$/.test(s)) err = L('ទសភាគយ៉ាងច្រើន ២ ខ្ទង់', 'At most 2 decimals');
          else if (v < r.prev) err = L('តូចជាងខែមុន', 'Below last month');
          else if (v - r.prev > r.step * 3) err = L('ធំជាងធម្មតា ៣ ដង', 'Over 3× the usual');
          if (err) { tr.classList.add('mg-row-err'); $e.textContent = '—'; $k.innerHTML = `<span class="mg-msg mg-err-t">${err}</span>`; return 'err'; }
          const e = (v - r.prev) * r.mult;
          $e.textContent = UI.num(e);
          const mate = all.find(x => x.pair === r.pair && x.key !== r.key);
          const me2 = mate ? energy(mate) : null;
          if (!mate) { tr.classList.add('mg-row-ok'); $k.innerHTML = `<span class="mg-msg mg-ok-t">✓</span>`; return 'ok'; }
          if (me2 === null) { tr.classList.add('mg-row-ok'); $k.innerHTML = `<span class="mg-msg muted-sm">${L('រង់ចាំ', 'waiting for')} ${UI.esc(mate.point)}</span>`; return 'ok'; }
          const main = r.role === 'Main' ? e : me2, bk = r.role === 'Main' ? me2 : e;
          const diff = main ? (main - bk) / main * 100 : 0, gap = Math.abs(main - bk);
          const over = Math.abs(diff) > t.pct && gap > t.kwh;
          tr.classList.add(over ? 'mg-row-warn' : 'mg-row-ok');
          $k.innerHTML = `<span class="mg-msg ${over ? 'mg-warn-t' : 'mg-ok-t'}">${over ? '⚠ ' : '✓ '}M/B ${UI.num(diff, 2)}%</span>`;
          return over ? 'warn' : 'ok';
        }
        function prog() {
          const n = ins.filter(x => x.value.trim() !== '').length;
          $c.querySelector('#mg-prog').textContent = L('បញ្ចូល ', 'entered ') + n + ' / ' + ins.length;
          const ch = ins.some(x => { const r = byKey(x.closest('tr').dataset.k); return !r.waiting && x.value.trim() !== '' && +x.value.replace(/,/g, '') !== r.cur; });
          $c.querySelector('.mg-reason-g').hidden = !ch;
        }
        const keepDraft = el => {
          const k = el.closest('tr').dataset.k, r = byKey(k), d = Storage.get('mn_draft_' + m) || {}, s = el.value.trim();
          if (s === '' && r.cur === null || s !== '' && +s.replace(/,/g, '') === r.cur) delete d[k]; else d[k] = s;
          el.classList.toggle('mg-draft', k in d);
          Storage.set('mn_draft_' + m, d);
        };
        const recheckPair = el => { const r = byKey(el.closest('tr').dataset.k); ins.forEach(x => { const o = byKey(x.closest('tr').dataset.k); if (o.pair === r.pair) check(x); }); };
        const focusAt = i => { const el = ins[Math.max(0, Math.min(ins.length - 1, i))]; if (el) { el.focus(); el.select(); el.closest('tr').scrollIntoView({ block: 'nearest' }); } };
        const nextEmpty = from => { for (let j = 1; j <= ins.length; j++) { const el = ins[(from + j) % ins.length]; if (el.value.trim() === '') return focusAt(ins.indexOf(el)); } Toast.show(L('បានបញ្ចូលគ្រប់នាឡិកាស្ទង់', 'Every meter is entered'), 'success'); };
        ins.forEach((el, i) => {
          check(el);
          el.addEventListener('focus', () => { el.select(); el.closest('tr').classList.add('mg-cur'); });
          el.addEventListener('blur', () => el.closest('tr').classList.remove('mg-cur'));
          el.addEventListener('input', () => { keepDraft(el); recheckPair(el); prog(); });
          el.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === 'ArrowDown' && !e.altKey) { e.preventDefault(); focusAt(e.shiftKey ? i - 1 : i + 1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); focusAt(i - 1); }
            else if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); nextEmpty(i); }
            else if (e.key === 'Escape') { const r = byKey(el.closest('tr').dataset.k); el.value = r.cur === null ? '' : r.cur; keepDraft(el); recheckPair(el); prog(); }
          });
          /* a column copied from Excel fills this meter and the ones below */
          el.addEventListener('paste', e => {
            const txt = (e.clipboardData || window.clipboardData).getData('text');
            const vals = txt.split(/\r?\n/).map(s => s.split('\t')[0].trim()).filter((s, j, a) => s !== '' || j < a.length - 1);
            if (vals.length < 2) return;
            e.preventDefault();
            vals.forEach((s, j) => { const x = ins[i + j]; if (x) { x.value = s.replace(/[^\d.,]/g, ''); keepDraft(x); } });
            ins.forEach(check); prog(); focusAt(i + vals.length);
            Toast.show(L('បាន Paste ', 'Pasted ') + Math.min(vals.length, ins.length - i) + L(' អំណាន', ' readings'), 'info');
          });
        });
        prog();
        $c.querySelector('#mg-next').onclick = () => nextEmpty(Math.max(-1, ins.indexOf(document.activeElement)));
        $c.querySelector('#mg-clear').onclick = () => { Storage.set('mn_draft_' + m, {}); go(); };
        const save = () => {
          const reader = $c.querySelector('#mg-reader').value.trim(), reason = $c.querySelector('#mg-reason').value.trim();
          const todo = ins.filter(x => { const r = byKey(x.closest('tr').dataset.k), s = x.value.trim(); return s !== '' && +s.replace(/,/g, '') !== r.cur; });
          if (!todo.length) { Toast.show(L('គ្មានអំណានថ្មីត្រូវរក្សាទុក', 'No new reading to save'), 'info'); return; }
          const bad = todo.filter(x => check(x) === 'err');
          if (bad.length) { focusAt(ins.indexOf(bad[0])); Toast.show(L('មាន ', '') + bad.length + L(' អំណានត្រូវកែ (ពណ៌ក្រហម)', ' readings to fix (in red)'), 'warning', 4000); return; }
          if (!reader) { const f = $c.querySelector('#mg-reader'); f.classList.add('is-invalid'); f.focus(); return; }
          const fixes = todo.filter(x => !byKey(x.closest('tr').dataset.k).waiting);
          if (fixes.length && !reason) { const f = $c.querySelector('#mg-reason'); f.classList.add('is-invalid'); f.focus(); return; }
          let date = $c.querySelector('#mg-date').value.replace('T', ' ');
          if (date === end + ' 23:59') date = end + ' 24:00';
          const d = Storage.get('mn_draft_' + m) || {};
          const pairs = new Set();
          todo.forEach(x => {
            const r = byKey(x.closest('tr').dataset.k), v = +x.value.replace(/,/g, '');
            SetupData.saveManual(m, r.key, v, date, me || reader, r.waiting, { reader, mult: r.mult, src: 'hand' });
            DataService.logAudit(i18n.t('au_manual'), r.node + ' · ' + r.point + ' · ' + m, UI.num(v, 2) + ' × ' + UI.num(r.mult) + ' · ' + L('ស្រង់ដោយ', 'read by') + ' ' + reader + (r.waiting ? '' : ' · ' + reason), r.dept);
            delete d[r.key]; pairs.add(r.pair);
          });
          Storage.set('mn_draft_' + m, d);
          const res = [...pairs].map(p => SetupData.manualCheck(m, all.find(r => r.pair === p).key));
          res.forEach(c => { if (c && (c.state === 'ok' || c.state === 'raise')) DataService.logAudit(i18n.t('mn_check'), c.node + ' · ' + c.name + ' · ' + m, UI.num(c.diff, 2) + '% · ' + UI.num(c.gap) + ' kWh · ' + i18n.t(c.state === 'raise' ? 'mn_chk_raise' : 'mn_chk_ok'), c.r.dept); });
          Toast.show(L('បានរក្សាទុក ', 'Saved ') + todo.length + L(' អំណាន', ' readings'), 'success');
          Sidebar.render(); TopBar.render(); go();
          _checkResult(res);
        };
        const sb = $c.querySelector('#mg-save'); if (sb) sb.onclick = save;
        $c.querySelector('.mg-table').closest('.card').addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); } });
        const first = ins.find(x => x.value.trim() === '') || ins[0];
        if (first && can) setTimeout(() => focusAt(ins.indexOf(first)), 50);
      },
    };
  }
  const monthEndOf = m => m + '-' + String(new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()).padStart(2, '0');

  /* ═══ 2. Manual entry (offline meters, levels 1–2) ═══ */
  function _manual() { return _mv === 'grid' ? _grid() : _mv === 'chk' ? _check() : _mv === 'cal' ? _calendar() : _manualL12(); }
  const mvSeg = () => `<div class="view-switcher">${[['grid', 'mv_grid'], ['l12', 'mv_l12'], ['chk', 'mv_chk'], ['cal', 'mv_cal']].map(([k, l]) => `<button class="view-btn${_mv === k ? ' active' : ''}" data-mv="${k}">${i18n.t(l)}</button>`).join('')}</div>`;
  const bindMv = $c => $c.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { _mv = b.dataset.mv; Router.reload(); });
  /* departments whose offline readings this user may enter (enter:gen / enter:trn, admin) */
  const entryDepts = () => ['gen', 'trn'].filter(d => Access.can('enter', d));
  const srcLine = r => r.waiting ? '' : `<div class="sub-date">${r.src === 'import' ? i18n.t('mn_src_import') + ' · ' : ''}${i18n.t('mn_entered_by', { who: UI.esc(r.by || '—'), at: r.at || '—' })}</div>`;

  function _manualL12() {
    const m = DataService.getMonth();
    const all = SetupData.manualRows(m);
    const list = all.filter(r => (_dept === 'all' || r.dept === _dept) && (!_wait || r.waiting));
    const shown = ElmsPager.slice('mn', list);
    const wait = all.filter(r => r.waiting).length;
    const ED = entryDepts();
    const rows = shown.map(r => ({ cls: r.waiting ? 'row-hl' : '', cells: [UI.deptChip(r.dept), `<strong>${UI.esc(r.node)}</strong>`, UI.esc(r.point), `${UI.num(r.prev, 2)}<div class="sub-date">${r.prevDate}</div>`,
      r.cur === null ? UI.noData() : `${UI.num(r.cur, 2)}<div class="sub-date">${r.curDate}</div>`, `<span class="nw">×${UI.num(r.mult)}</span>`, r.kwh === null ? UI.noData() : UI.num(r.kwh),
      UI.status(r.waiting ? 'missing' : 'manual') + srcLine(r),
      `<button class="btn ${r.waiting ? 'btn-primary' : 'btn-ghost'} btn-sm nw" data-mn="${r.key}" data-need="enter:${r.dept}">${r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')}</button>`] }));
    const tools = ED.length ? `<div class="mn-tools"><button class="btn btn-primary btn-sm" id="mn-new">${UI.icon('plus')} ${i18n.t('mn_new')}</button>
        <button class="btn btn-ghost btn-sm" id="mn-imp">${UI.icon('upload')} ${i18n.t('mn_import')}</button></div>` : '';
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់ Offline', 'Offline meters'), value: all.length, sub: L('ផលិតកម្ម និងបញ្ជូន · កម្រិត ១–២', 'Generation and Transmission · levels 1–2') })}
          ${UI.kpi({ label: L('បានបញ្ចូល', 'Entered'), value: all.length - wait, sub: UI.monthLabel(m) })}
          ${UI.kpi({ label: L('កំពុងរង់ចាំ', 'Waiting'), value: wait, sub: wait ? L('ខែមិនទាន់គណនាបានពេញ', 'the month cannot be completed yet') : L('អំណានគ្រប់', 'all readings in'), tone: wait ? 'warn' : '' })}
          ${UI.kpi({ label: L('ពេលស្រង់', 'Reading time'), value: '24:00', sub: L('ចុងខែ · ថ្ងៃស្រង់លេខ ២ ថ្ងៃ', 'month end · 2 reading days') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">${mvSeg()}${deptSel(_dept)}
          <label class="chk-inline"><input type="checkbox" id="mn-wait" ${_wait ? 'checked' : ''}> ${i18n.t('mn_waiting')}</label></div></div>` +
        UI.card({ title: i18n.t('pg_meter_manual') + ' · ' + UI.monthLabel(m), sub: i18n.t('mn_rule'), right: tools,
          body: UI.table([{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }, { label: i18n.t('mp_point') }, { label: i18n.t('mn_prev'), align: 'r' }, { label: i18n.t('mn_cur'), align: 'r' },
            { label: i18n.t('mp_mult'), align: 'r' }, { label: i18n.t('mn_energy'), align: 'r' }, { label: i18n.t('status') }, { label: '' }], rows) + ElmsPager.foot('mn', shown.length, list.length) }),
      bind($c) {
        bindMv($c);
        $c.querySelector('#m-dept').onchange = e => { _dept = e.target.value; ElmsPager.reset('mn'); Router.reload(); };
        $c.querySelector('#mn-wait').onchange = e => { _wait = e.target.checked; ElmsPager.reset('mn'); Router.reload(); };
        $c.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => _entryForm(m, b.dataset.mn));
        const nb = $c.querySelector('#mn-new'); if (nb) nb.onclick = () => _entryForm(m, null);
        const ib = $c.querySelector('#mn-imp'); if (ib) ib.onclick = () => _importFile(m);
      },
    };
  }

  /* Enter readings: department → location (searchable) → meter; previous reading filled in;
     energy = (reading − previous) × multiplier shown live; Main/Backup check on Save */
  function _entryForm(m, key) {
    const all = SetupData.manualRows(m);
    const ED = entryDepts();
    if (!ED.length) return;
    let r = key ? all.find(x => x.key === key) : (all.find(x => x.waiting && ED.includes(x.dept) && (_dept === 'all' || x.dept === _dept)) || all.find(x => ED.includes(x.dept)));
    if (!r || !ED.includes(r.dept)) return;
    const end = m + '-' + String(new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()).padStart(2, '0');
    const me = (AuthService.getUser() || {}).name || '';
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const nodes = d => [...new Set(all.filter(x => x.dept === d).map(x => x.node))];
    const optsNode = d => nodes(d).map(n => { const w = all.filter(x => x.dept === d && x.node === n && x.waiting).length; return `<option value="${UI.esc(n)}">${UI.esc(n)}${w ? ' · ' + i18n.t('st_missing') + ' ' + w : ''}</option>`; }).join('');
    const optsMeter = (d, n) => all.filter(x => x.dept === d && x.node === n).map(x => `<option value="${x.key}">${UI.esc(x.point)}${x.waiting ? ' · ' + i18n.t('st_missing') : ''}</option>`).join('');
    bd.innerHTML = `<div class="modal mn-modal">
      <div class="modal-header"><div class="modal-title">${i18n.t('mn_new')} · ${UI.monthLabel(m)}</div></div>
      <div class="modal-body"><p class="form-intro">${i18n.t('mn_rule')}</p>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('department')}</label><select class="form-input" id="mf-dept">${ED.map(d => `<option value="${d}">${UI.deptLabel(d)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ទីតាំង (GS / រោងចក្រ)', 'Location (GS / plant)')}</label><select class="form-input" id="mf-node" data-ss-always></select></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('mp_meter')}</label><select class="form-input" id="mf-key"></select></div>
        <div class="form-group"><label class="form-label">${i18n.t('mn_prev')}</label><div class="form-static" id="mf-prev"></div></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('mn_cur')} 24:00 (kWh register)</label><input class="form-input" id="mf-val" type="number" step="0.01"></div>
          <div class="form-group"><label class="form-label">${i18n.t('mn_when')}</label><input class="form-input" id="mf-date" type="datetime-local" value="${end}T23:59"><div class="form-hint">${L('ចុងខែ ២៤:០០', 'Month end 24:00')}</div></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('mp_mult')}</label><input class="form-input" id="mf-mult" type="number" step="any"><div class="form-hint" id="mf-mult-hint"></div></div>
          <div class="form-group"><label class="form-label">${i18n.t('mn_reader')}</label><input class="form-input" id="mf-reader" value="${UI.esc(me)}"></div>
        </div>
        <div class="form-group" id="mf-reason-g"><label class="form-label">${i18n.t('reason')}</label><input class="form-input" id="mf-reason"></div>
        <div class="mn-live" id="mf-live"></div>
        <div class="form-err" hidden></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = id => bd.querySelector('#' + id);
    const close = () => bd.remove();
    bd.querySelector('[data-x]').onclick = close;
    bd.addEventListener('click', e => { if (e.target === bd) close(); });

    /* keep the searchable box label in step when a value is set from code */
    const sync = id => { const ss = bd.querySelector('#' + id + '-ss .ss-label'), el = $(id); if (ss && el.selectedIndex >= 0) ss.textContent = el.options[el.selectedIndex].textContent; };
    function setMeter(k) {
      r = all.find(x => x.key === k);
      $('mf-key').value = r.key; sync('mf-key');
      $('mf-prev').textContent = UI.num(r.prev, 2) + ' · ' + r.prevDate;
      $('mf-val').value = r.cur === null ? '' : r.cur;
      $('mf-mult').value = r.mult;
      $('mf-mult-hint').textContent = L('តាមការកំណត់', 'Configured') + ' ×' + UI.num(r.multCfg);
      $('mf-reason-g').hidden = r.waiting;
      $('mf-reason').value = '';
      live();
    }
    function setNode(n) {
      $('mf-node').value = n; sync('mf-node');
      $('mf-key').innerHTML = optsMeter($('mf-dept').value, n);
      const first = all.find(x => x.dept === $('mf-dept').value && x.node === n && x.waiting) || all.find(x => x.dept === $('mf-dept').value && x.node === n);
      setMeter(first.key);
    }
    function setDept(d) {
      $('mf-dept').value = d;
      $('mf-node').innerHTML = optsNode(d);
    }
    /* energy and the Main/Backup preview, as the user types */
    function live() {
      const v = parseFloat($('mf-val').value), k = parseFloat($('mf-mult').value) || r.mult;
      const mate = all.find(x => x.pair === r.pair && x.key !== r.key);
      const e = isNaN(v) ? null : (v - r.prev) * k;
      const t = SetupData.thresholds().find(x => x.key === r.dept + '_mb') || {};
      let mb = '';
      if (!mate) mb = `<div class="muted-sm">${i18n.t('mn_no_backup')}</div>`;
      else if (mate.kwh === null) mb = `<div class="muted-sm">${i18n.t('mn_mate_wait', { m: UI.esc(mate.point) })}</div>`;
      else {
        const main = r.role === 'Main' ? e : mate.kwh, bk = r.role === 'Main' ? mate.kwh : e;
        const diff = e === null || !main ? null : (main - bk) / main * 100;
        mb = `<div class="muted-sm">${UI.esc(mate.point)}: <strong>${UI.num(mate.kwh)} kWh</strong>${diff === null ? '' : ` · ${L('ខុសគ្នា', 'difference')} <strong>${UI.num(diff, 2)}%</strong> · ${UI.num(Math.abs(main - bk))} kWh · ${L('កម្រិត', 'limit')} ${t.pct}% · ${UI.num(t.kwh)} kWh`}</div>`;
      }
      $('mf-live').innerHTML = `<div class="mn-live-row"><span>${i18n.t('mn_energy_f')}</span><strong>${e === null ? '—' : UI.num(e) + ' kWh'}</strong></div>
        <div class="muted-sm">${isNaN(v) ? '' : `(${UI.num(v, 2)} − ${UI.num(r.prev, 2)}) × ${UI.num(k)}`}</div>${mb}`;
    }
    setDept(r.dept);
    SearchKit.searchSelect($('mf-node'));
    setNode(r.node); setMeter(r.key);
    $('mf-dept').onchange = () => { setDept($('mf-dept').value); setNode(nodes($('mf-dept').value)[0]); };
    $('mf-node').onchange = () => setNode($('mf-node').value);
    $('mf-key').onchange = () => setMeter($('mf-key').value);
    $('mf-val').oninput = live; $('mf-mult').oninput = live;
    $('mf-val').focus();

    bd.querySelector('[data-ok]').onclick = () => {
      const v = parseFloat($('mf-val').value), k = parseFloat($('mf-mult').value), reader = $('mf-reader').value.trim(), reason = $('mf-reason').value.trim();
      const err = isNaN(v) ? L('សូមបញ្ចូលអំណាន', 'Enter the reading') : v < r.prev ? i18n.t('mn_low') : (v - r.prev) > r.step * 3 ? i18n.t('mn_high')
        : !(k > 0) ? L('សូមបញ្ចូលមេគុណ', 'Enter the multiplier') : !reader ? L('សូមបញ្ចូលឈ្មោះបុគ្គលិកដែលស្រង់', 'Enter the staff member who read it')
        : !r.waiting && !reason ? L('សូមបញ្ចូលមូលហេតុនៃការកែ', 'Enter a reason for the correction') : '';
      const $e = bd.querySelector('.form-err');
      if (err) { $e.textContent = err; $e.hidden = false; return; }
      let date = $('mf-date').value.replace('T', ' ');
      if (date === end + ' 23:59') date = end + ' 24:00';
      SetupData.saveManual(m, r.key, v, date, me || reader, r.waiting, { reader, mult: k, src: 'hand' });
      DataService.logAudit(i18n.t('au_manual'), r.node + ' · ' + r.point + ' · ' + m, UI.num(v, 2) + ' × ' + UI.num(k) + ' · ' + L('ស្រង់ដោយ', 'read by') + ' ' + reader + (reason ? ' · ' + reason : ''), r.dept);
      close();
      const c = SetupData.manualCheck(m, r.key);
      if (c && (c.state === 'ok' || c.state === 'raise')) DataService.logAudit(i18n.t('mn_check'), r.node + ' · ' + r.name + ' · ' + m, UI.num(c.diff, 2) + '% · ' + UI.num(c.gap) + ' kWh · ' + i18n.t(c.state === 'raise' ? 'mn_chk_raise' : 'mn_chk_ok'), r.dept);
      Toast.show(i18n.t('saved_ok'), 'success');
      Sidebar.render(); TopBar.render(); Router.reload();
      _checkResult([c]);
    };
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
        (c.state === 'ok' ? i18n.t('mn_chk_ok') : i18n.t('mn_chk_raise')) + ` <span class="muted-sm">(${c.t.pct}% · ${UI.num(c.t.kwh)} kWh)</span>`);
    };
    UI.formModal({ title: i18n.t('mn_check'), confirmText: 'OK',
      fields: [{ id: 'r', label: '', type: 'static', value: `<div class="cf-checks">${list.map(line).join('')}</div>` }] });
  }

  /* Import file: Excel/CSV of readings, or a file exported from the meter (CSV/DLMS) → preview → Import */
  function _importFile(m) {
    const ED = entryDepts();
    UI.formModal({
      title: i18n.t('mn_import'),
      intro: i18n.t('mn_imp_intro'),
      fields: [
        { id: 'file', label: i18n.t('mn_imp_file'), type: 'file', accept: '.xlsx,.xls,.csv,.txt,.xml,.dlms' },
        { id: 'dept', label: i18n.t('department'), type: 'select', half: true, options: ED.map(d => [d, UI.deptLabel(d)]), value: _dept !== 'all' && ED.includes(_dept) ? _dept : ED[0] },
        { id: 'month', label: i18n.t('month'), type: 'select', half: true, options: DataService.MONTHS.map(x => [x, UI.monthLabel(x)]), value: m },
      ],
      confirmText: i18n.t('ck_preview'),
      validate: v => v.file ? '' : i18n.t('up_need_file'),
      onSave: v => {
        const rows = SetupData.manualRows(v.month).filter(r => r.dept === v.dept);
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
              ${UI.checkLine(true, L('ពេលស្រង់ ចុងខែ ២៤:០០', 'Read at month end 24:00'))}
            </div>
            <div class="table-wrap" style="max-height:260px;overflow:auto;margin-top:8px;"><table class="data-table"><thead><tr><th>${L('ទីតាំង', 'Location')}</th><th>${i18n.t('mp_point')}</th><th class="ta-r">${i18n.t('mn_cur')}</th><th>${i18n.t('status')}</th></tr></thead><tbody>${prevRows}</tbody></table></div>` }],
          confirmText: i18n.t('up_import'),
          onSave: () => {
            const end = v.month + '-' + String(new Date(+v.month.slice(0, 4), +v.month.slice(5), 0).getDate()).padStart(2, '0') + ' 24:00';
            const me = (AuthService.getUser() || {}).name || '—';
            read.forEach(r => SetupData.saveManual(v.month, r.key, valOf(r), end, me, r.waiting, { reader: me, mult: r.mult, src: 'import', file: v.file }));
            DataService.logAudit(i18n.t('mn_import'), UI.deptLabel(v.dept) + ' · ' + v.file, i18n.t('ck_imported', { n: read.length }) + ' · ' + i18n.t('mn_src_import') + ' · ' + UI.monthLabel(v.month), v.dept);
            const pairs = [...new Set(read.map(r => r.pair))];
            const res = pairs.map(p => SetupData.manualCheck(v.month, read.find(r => r.pair === p).key));
            res.filter(c => c && (c.state === 'ok' || c.state === 'raise')).forEach(c => DataService.logAudit(i18n.t('mn_check'), c.node + ' · ' + c.name + ' · ' + v.month, UI.num(c.diff, 2) + '% · ' + i18n.t(c.state === 'raise' ? 'mn_chk_raise' : 'mn_chk_ok'), c.dept));
            Toast.show(i18n.t('ck_imported', { n: read.length }), 'success');
            Sidebar.render(); TopBar.render(); Router.reload();
            _checkResult(res);
          },
        });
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
      return `<span class="badge ${ST[c.st]} rc-cell" title="${i18n.t('rc_' + c.st)} · ${t}">${i18n.t('rc_' + c.st)}${c.st === 'missed' || c.st === 'late' ? ' ' + t : ''}</span>`;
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
        `<div class="filter-bar"><div class="filter-controls">${mvSeg()}${deptSel(_dept)}</div></div>` +
        UI.card({ title: i18n.t('mv_cal'), sub: i18n.t('rc_sub'),
          body: UI.table(head, rows) + `<div class="note-line" style="padding:10px 16px;">${['entered', 'late', 'missed', 'due'].map(st => `<span class="badge ${ST[st]}">${i18n.t('rc_' + st)}</span> ${i18n.t('rc_' + st + '_d')}`).join(' &nbsp; ')}</div>` }),
      bind($c) {
        bindMv($c);
        $c.querySelector('#m-dept').onchange = e => { _dept = e.target.value; Router.reload(); };
      },
    };
  }

  /* ═══ 2b. EDC CHECK cabin meters not on HES ═══════════ */
  function _check() {
    const m = DataService.getMonth();
    const all = SetupData.checkRows(m);
    const list = all.filter(r => !_wait || r.waiting);
    const shown = ElmsPager.slice('ck', list);
    const wait = all.filter(r => r.waiting).length;
    const T = DstData.PILOT_TOTAL;
    const rows = shown.map(r => ({ cls: r.waiting ? 'row-hl' : '', cells: [`<strong>${r.dp}</strong>`, r.feeder, i18n.t('ty_' + r.type), `<span class="nw">${r.brand} · ${r.serial}</span>`,
      `${UI.num(r.prev, 2)}<div class="sub-date">${r.prevDate}</div>`, r.cur === null ? UI.noData() : `${UI.num(r.cur, 2)}<div class="sub-date">${r.curDate}</div>`,
      `<span class="nw">×${UI.num(r.mult)}</span>`, r.kwh === null ? UI.noData() : UI.num(r.kwh), UI.status(r.waiting ? 'missing' : 'manual'),
      r.how ? i18n.t(r.how === 'handheld' ? 'ck_handheld' : 'ck_hand') : '—', UI.esc(r.by || '—'),
      `<button class="btn ${r.waiting ? 'btn-primary' : 'btn-ghost'} btn-sm" data-ck="${r.key}" data-need="enter:dst">${r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')}</button>`] }));
    return {
      actions: `<button class="btn btn-primary btn-sm" id="ck-import" data-need="enter:dst">${UI.icon('upload')} ${i18n.t('ck_import')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ EDC CHECK មិនភ្ជាប់ HES', 'EDC CHECK meters not on HES'), value: `${all.length}/${T.meters}`, sub: L('ក្នុងគម្រោងសាកល្បង · ៨ Feeder', 'in the pilot · 8 feeders') })}
          ${UI.kpi({ icon: 'check-circle', label: L('បានបញ្ចូល', 'Entered'), value: all.length - wait, sub: UI.monthLabel(m), tone: 'ok' })}
          ${UI.kpi({ icon: 'clock', label: L('កំពុងរង់ចាំ', 'Waiting'), value: wait, sub: wait ? L('Loss កាប៊ីនទាំងនេះមិនទាន់គណនា', 'cabin loss not calculated for these') : L('អំណានគ្រប់', 'all readings in'), tone: wait ? 'warn' : 'ok' })}
          ${UI.kpi({ icon: 'database', label: L('ពេលស្រង់', 'Reading time'), value: '24:00', sub: L('ចុងខែ · ដោយដៃ ឬ Handheld', 'month end · by hand or Handheld') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">${mvSeg()}
          <label class="chk-inline"><input type="checkbox" id="mn-wait" ${_wait ? 'checked' : ''}> ${i18n.t('mn_waiting')}</label></div></div>` +
        UI.card({ title: i18n.t('ck_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('ck_sub'),
          body: UI.table([{ label: i18n.t('cabin') }, { label: 'Feeder' }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('ck_serial') }, { label: i18n.t('mn_prev'), align: 'r' }, { label: i18n.t('mn_cur'), align: 'r' },
            { label: i18n.t('mp_mult'), align: 'r' }, { label: i18n.t('mn_energy'), align: 'r' }, { label: i18n.t('status') }, { label: i18n.t('ck_how') }, { label: i18n.t('mn_by') }, { label: '' }], rows) + ElmsPager.foot('ck', shown.length, list.length) }),
      bind($c) {
        bindMv($c);
        $c.querySelector('#mn-wait').onchange = e => { _wait = e.target.checked; ElmsPager.reset('ck'); Router.reload(); };
        $c.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => _checkForm(m, all.find(x => x.key === b.dataset.ck)));
        const imp = $c.querySelector('#ck-import');
        if (imp) imp.onclick = () => _handheld(m, all);
      },
    };
  }
  /* same form as Correct: previous reading, reading at 24:00, read at, multiplier, entered by */
  function _checkForm(m, r) {
    const [y, mo] = m.split('-').map(Number);
    const end = m + '-' + new Date(y, mo, 0).getDate() + 'T23:59';
    UI.formModal({
      title: (r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')) + ' · ' + r.dp + ' · ' + r.serial,
      intro: i18n.t('mn_rule'),
      fields: [
        { id: 'prev', label: i18n.t('mn_prev'), type: 'static', value: UI.num(r.prev, 2) + ' · ' + r.prevDate },
        { id: 'value', label: i18n.t('mn_cur') + ' 24:00 (kWh register)', type: 'number', step: '0.01', half: true, value: r.cur === null ? '' : r.cur },
        { id: 'date', label: i18n.t('mn_when'), type: 'datetime-local', half: true, value: end },
        { id: 'mult', label: i18n.t('mp_mult'), type: 'static', value: '×' + UI.num(r.mult) + ' · CT ' + r.ct },
        { id: 'by', label: i18n.t('mn_by'), half: true, value: (AuthService.getUser() || {}).name || '' },
        { id: 'reason', label: i18n.t('reason'), half: true, value: r.waiting ? L('ស្រង់លេខនៅនឹងកន្លែង', 'Read on site') : '' },
      ],
      validate: v => {
        const n = parseFloat(v.value);
        if (isNaN(n)) return L('សូមបញ្ចូលអំណាន', 'Enter the reading');
        if (n < r.prev) return i18n.t('mn_low');
        if (n - r.prev > r.step * 3) return i18n.t('mn_high');
        if (!r.waiting && !v.reason) return L('សូមបញ្ចូលមូលហេតុនៃការកែ', 'Enter a reason for the correction');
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
        { id: 'month', label: i18n.t('month'), type: 'select', half: true, options: DataService.MONTHS.map(x => [x, UI.monthLabel(x)]), value: m },
      ],
      confirmText: i18n.t('ck_preview'),
      validate: v => v.file ? '' : i18n.t('ck_no_file'),
      onSave: v => {
        const rows = SetupData.checkRows(v.month);
        const read = rows.filter(r => r.waiting).length ? rows.filter(r => r.waiting) : rows.slice(0, 20);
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
          onSave: () => {
            const [y, mo] = v.month.split('-').map(Number);
            const date = v.month + '-' + String(new Date(y, mo, 0).getDate()).padStart(2, '0') + ' 24:00';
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
    const rows = U.map(u => ({ cls: u.done ? '' : 'row-agg', cells: [`<strong>${L(u.unit.km, u.unit.en)}</strong>`, `<span class="cyc cyc-${u.cycle}" title="${i18n.t('up_' + u.cycle.toLowerCase())}">${u.cycle === 'R1' ? '24:00' : '20 → 19'}</span>`, `<span class="nw">${u.start.slice(5)} → ${u.end.slice(5)}</span>`,
      u.done ? `<span class="muted-sm nw">${UI.esc(u.file)}</span>` : '—', u.done ? UI.num(u.rows) : UI.noData(), u.done ? (u.unmatched ? `<span class="badge badge-warning">${UI.num(u.unmatched)}</span>` : '0') : '—',
      u.done ? `<span class="muted-sm nw">${u.at}</span>` : '—', u.done ? UI.status('measured').replace(i18n.t('st_measured'), i18n.t('up_done')) : `<span class="badge badge-neutral">${i18n.t('up_waiting')}</span>`] }));
    const cols = [['customer_code', L('កូដអតិថិជន Oone Billing', 'Oone Billing customer code')], ['meter_no', L('លេខនាឡិកាស្ទង់', 'Meter number')], ['cycle_start', i18n.t('up_start')], ['cycle_end', i18n.t('up_end')],
      ['kwh', L('ថាមពលប្រើប្រាស់ kWh', 'Consumption kWh')], ['account_status', L('ស្ថានភាពគណនី', 'Account status')]];
    return {
      actions: `<button class="btn btn-primary btn-sm" id="up-new" data-need="enter:bill">${UI.icon('upload')} ${i18n.t('up_new')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('up_units') + ' · ' + UI.monthLabel(m), value: done.length + ' / ' + U.length, sub: done.length < U.length ? L('Loss L3–L5 គណនាក្រោយគ្រប់អង្គភាព Upload', 'L3–L5 loss is calculated when all units are uploaded') : L('គ្រប់អង្គភាព', 'all units'), tone: done.length < U.length ? 'warn' : '' })}
          ${UI.kpi({ label: L('ជួរអតិថិជន', 'Customer rows'), value: done.length ? UI.num(done.reduce((s, u) => s + u.rows, 0)) : UI.noData(), sub: L('ក្នុងឯកសារដែលបាន Upload', 'in uploaded files') })}
          ${UI.kpi({ label: i18n.t('up_unmatched'), value: done.length ? UI.num(done.reduce((s, u) => s + u.unmatched, 0)) : UI.noData(), sub: L('មើល ទិន្នន័យ Billing › ការភ្ជាប់កូដអតិថិជន', 'see Billing data › Customer code links') })}
          ${UI.kpi({ label: i18n.t('up_r1'), value: U.filter(u => u.cycle === 'R1').length, sub: L('អង្គភាព · រយៈពេលដូច EDC CHECK', 'units · same period as EDC CHECK') })}
        </div>` +
        `<div>
          ${UI.card({ cls: 'mb-md', title: i18n.t('pg_meter_upload') + ' · ' + UI.monthLabel(m), sub: L('ឯកសារមួយក្នុងមួយអង្គភាព ក្នុងមួយខែ · Upload ម្តងទៀតជំនួសឯកសារមុន', 'One file per unit per month · a new upload replaces the earlier file'),
            body: UI.table([{ label: i18n.t('up_unit') }, { label: i18n.t('up_cycle') }, { label: L('រយៈពេល', 'Period') }, { label: L('ឯកសារ', 'File') }, { label: i18n.t('up_rows'), align: 'r' }, { label: i18n.t('up_unmatched'), align: 'r' }, { label: i18n.t('up_at') }, { label: i18n.t('status') }], rows) })}
          ${UI.card({ title: i18n.t('up_cols'), sub: L('Excel ឬ CSV · មួយជួរក្នុងមួយអតិថិជន', 'Excel or CSV · one row per customer'),
            body: `<table class="data-table"><tbody>${cols.map(c => `<tr><td><code>${c[0]}</code></td><td>${c[1]}</td></tr>`).join('')}</tbody></table>
              <div class="note-line">${L('ថ្ងៃចាប់ផ្តើម និងបញ្ចប់វដ្ត ត្រូវមានគ្រប់ជួរ ដើម្បីពិនិត្យរយៈពេលដូចគ្នាជាមួយ EDC CHECK។', 'Cycle start and end dates are needed on every row to check the same period as EDC CHECK.')}</div>` })}
        </div>`,
      bind($c) {
        $c.querySelector('#up-new').onclick = () => openUpload(m);
      },
    };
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
        SetupData.addUpload({ m, unit: u.ab, at, by, file: v.file, start: v.start, end: v.end });
        DataService.logAudit(i18n.t('au_upload'), L(u.unit.km, u.unit.en) + ' · ' + m, UI.num(rows) + ' ' + i18n.t('up_rows'), 'dst');
        Toast.show(i18n.t('up_done'), 'success'); Router.reload();
      },
    });
  }

  /* ═══ 4. Data status ═════════════════════════════════ */
  function _status() {
    const m = DataService.getMonth();
    const S = SetupData.dataStatus(m);
    const depts = ['gen', 'trn', 'dst'];
    const seg = (x, k, cls) => x[k] ? `<div class="ds-seg ${cls}" style="width:${x[k] / x.total * 100}%" title="${UI.num(x[k])}"></div>` : '';
    const rows = depts.map(d => { const x = S[d]; const comp = (x.total - x.miss) / x.total * 100; return [UI.deptChip(d), UI.num(x.total), UI.num(x.measured), UI.num(x.est), UI.num(x.manual), x.miss ? `<span class="err-txt">${UI.num(x.miss)}</span>` : '0',
      `<div class="ds-bar">${seg(x, 'measured', 'st-m')}${seg(x, 'est', 'st-e')}${seg(x, 'manual', 'st-h')}${seg(x, 'miss', 'st-x')}</div>`, `<strong>${UI.num(comp, 1)}%</strong>`]; });
    const ms = DataService.MONTHS;
    const trend = depts.map(d => ms.map(x => { const s = SetupData.dataStatus(x)[d]; return +(s.measured / s.total * 100).toFixed(1); }));
    const comp = ms.map(x => { const s = SetupData.dataStatus(x); const cell = d => { const v = (s[d].total - s[d].miss) / s[d].total * 100; return `<span class="${v < 99 ? 'warn-txt' : ''}">${UI.num(v, 1)}%</span>`; };
      return { cls: x === m ? 'row-hl' : '', cells: [UI.monthLabel(x), cell('gen'), cell('trn'), cell('dst')] }; });
    return {
      html: `<div class="note-box mb-md">${i18n.t('ds_rule')}</div>` + `<div class="mb-md">${UI.statusLegend()}</div>` +
        UI.card({ title: i18n.t('ds_title') + ' · ' + UI.monthLabel(m), sub: L('ចំនួនតម្លៃ (នាឡិកាស្ទង់) តាមស្ថានភាព', 'Number of values (meters) by status'),
          body: UI.table([{ label: i18n.t('department') }, { label: L('សរុប', 'Total'), align: 'r' }, { label: i18n.t('st_measured'), align: 'r' }, { label: i18n.t('st_estimated'), align: 'r' }, { label: i18n.t('st_manual'), align: 'r' }, { label: i18n.t('st_missing'), align: 'r' }, { label: '' }, { label: i18n.t('ds_complete'), align: 'r' }], rows), cls: 'mb-md' }) +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('ds_trend'), body: '<div id="ds-chart"></div>' })}
          ${UI.card({ title: i18n.t('ds_complete') + ' · 2026', body: UI.table([{ label: i18n.t('month') }, { label: UI.deptLabel('gen'), align: 'r' }, { label: UI.deptLabel('trn'), align: 'r' }, { label: UI.deptLabel('dst'), align: 'r' }], comp) })}
        </div>`,
      bind($c) {
        Chart.line($c.querySelector('#ds-chart'), depts.map((d, i) => ({ label: UI.deptLabel(d), color: `var(--c-chart-${i + 1})`, data: trend[i] })), ms.map(x => UI.monthLabel(x, true)), { unit: '%', height: 240 });
      },
    };
  }

  return { mount, unmount() {}, openUpload };
})();
