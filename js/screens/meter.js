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
  mn_fix:        { en: 'Correct',                       km: 'កែ' },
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
  let _dept = 'all', _wait = false, _mv = 'l12';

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

  /* ═══ 2. Manual entry (offline meters, levels 1–2) ═══ */
  function _manual() { return _mv === 'chk' ? _check() : _manualL12(); }
  const mvSeg = () => `<div class="view-switcher">${[['l12', 'mv_l12'], ['chk', 'mv_chk']].map(([k, l]) => `<button class="view-btn${_mv === k ? ' active' : ''}" data-mv="${k}">${i18n.t(l)}</button>`).join('')}</div>`;
  const bindMv = $c => $c.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { _mv = b.dataset.mv; Router.reload(); });

  function _manualL12() {
    const m = DataService.getMonth();
    const all = SetupData.manualRows(m);
    const list = all.filter(r => (_dept === 'all' || r.dept === _dept) && (!_wait || r.waiting));
    const shown = ElmsPager.slice('mn', list);
    const wait = all.filter(r => r.waiting).length;
    const rows = shown.map(r => ({ cls: r.waiting ? 'row-hl' : '', cells: [UI.deptChip(r.dept), `<strong>${UI.esc(r.node)}</strong>`, r.point, `${UI.num(r.prev, 2)}<div class="sub-date">${r.prevDate}</div>`,
      r.cur === null ? UI.noData() : `${UI.num(r.cur, 2)}<div class="sub-date">${r.curDate}</div>`, `<span class="nw">×${UI.num(r.mult)}</span>`, r.kwh === null ? UI.noData() : UI.num(r.kwh),
      UI.status(r.waiting ? 'missing' : 'manual'), UI.esc(r.by || '—'),
      `<button class="btn ${r.waiting ? 'btn-primary' : 'btn-ghost'} btn-sm" data-mn="${r.key}" data-need="enter:${r.dept}">${r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')}</button>`] }));
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់ Offline', 'Offline meters'), value: all.length, sub: L('ផលិតកម្ម និងបញ្ជូន · កម្រិត ១–២', 'Generation and Transmission · levels 1–2') })}
          ${UI.kpi({ label: L('បានបញ្ចូល', 'Entered'), value: all.length - wait, sub: UI.monthLabel(m) })}
          ${UI.kpi({ label: L('កំពុងរង់ចាំ', 'Waiting'), value: wait, sub: wait ? L('ខែមិនទាន់គណនាបានពេញ', 'the month cannot be completed yet') : L('អំណានគ្រប់', 'all readings in'), tone: wait ? 'warn' : '' })}
          ${UI.kpi({ label: L('ពេលស្រង់', 'Reading time'), value: '24:00', sub: L('ចុងខែ · ថ្ងៃស្រង់លេខ ២ ថ្ងៃ', 'month end · 2 reading days') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">${mvSeg()}${deptSel(_dept)}
          <label class="chk-inline"><input type="checkbox" id="mn-wait" ${_wait ? 'checked' : ''}> ${i18n.t('mn_waiting')}</label></div></div>` +
        UI.card({ title: i18n.t('pg_meter_manual') + ' · ' + UI.monthLabel(m), sub: i18n.t('mn_rule'),
          body: UI.table([{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }, { label: i18n.t('mp_point') }, { label: i18n.t('mn_prev'), align: 'r' }, { label: i18n.t('mn_cur'), align: 'r' },
            { label: i18n.t('mp_mult'), align: 'r' }, { label: i18n.t('mn_energy'), align: 'r' }, { label: i18n.t('status') }, { label: i18n.t('mn_by') }, { label: '' }], rows) + ElmsPager.foot('mn', shown.length, list.length) }),
      bind($c) {
        bindMv($c);
        $c.querySelector('#m-dept').onchange = e => { _dept = e.target.value; ElmsPager.reset('mn'); Router.reload(); };
        $c.querySelector('#mn-wait').onchange = e => { _wait = e.target.checked; ElmsPager.reset('mn'); Router.reload(); };
        $c.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => {
          const r = all.find(x => x.key === b.dataset.mn);
          const [y, mo] = m.split('-').map(Number);
          const end = m + '-' + new Date(y, mo, 0).getDate() + 'T23:59';
          UI.formModal({
            title: (r.waiting ? i18n.t('mn_enter') : i18n.t('mn_fix')) + ' · ' + r.node + ' · ' + r.point,
            intro: i18n.t('mn_rule'),
            fields: [
              { id: 'prev', label: i18n.t('mn_prev'), type: 'static', value: UI.num(r.prev, 2) + ' · ' + r.prevDate },
              { id: 'value', label: i18n.t('mn_cur') + ' (kWh register)', type: 'number', step: '0.01', half: true, value: r.cur === null ? '' : r.cur },
              { id: 'date', label: i18n.t('mn_when'), type: 'datetime-local', half: true, value: end },
              { id: 'mult', label: i18n.t('mp_mult'), type: 'static', value: '×' + UI.num(r.mult) },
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
              SetupData.saveManual(m, r.key, parseFloat(v.value), v.date.replace('T', ' '), v.by || '—', r.waiting);
              DataService.logAudit(i18n.t('au_manual'), r.node + ' · ' + r.point, UI.num(parseFloat(v.value), 2) + (v.reason ? ' · ' + v.reason : ''), r.dept);
              Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
            },
          });
        });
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
