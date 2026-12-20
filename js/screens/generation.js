'use strict';
/* ═══════════════════════════════════════════════════════════
   Generation — Menu OMMD › Loss Management › Generation
   Plants, Main/Backup, test & COD (formulas are in System
   Configuration › Formulas) and the
   monthly energy out A. Generation does not calculate loss.
   Study section 5 and 5.A.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  gs_check:      { en: 'Check at GS',                 km: 'ពិនិត្យនៅ GS' },
  gs_recv:       { en: 'GS',                          km: 'GS' },
  gs_ok:         { en: 'Matched',                     km: 'ត្រូវគ្នា' },
  gs_over:       { en: 'Check',                       km: 'ត្រូវពិនិត្យ' },
  gs_direct:     { en: 'Direct supply · no GS',       km: 'ផ្គត់ផ្គង់ផ្ទាល់ · គ្មាន GS' },
  gs_check_sub:  { en: 'Plant energy out against energy received at the GS connection point · same 0.4% limit as Main/Backup', km: 'ថាមពលចេញរោងចក្រ ធៀបថាមពលទទួលនៅចំណុចភ្ជាប់ GS · កម្រិត 0.4% ដូច Main/Backup' },
  rd_note:       { en: 'Reading date of plant / cut-off 24:00', km: 'ថ្ងៃអំណានរោងចក្រ / ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០' },
  rd_hes:        { en: 'HES',                         km: 'HES' },
  rd_manual:     { en: 'manual',                      km: 'ដោយដៃ' },
  rd_waiting:    { en: 'reading waiting',             km: 'រង់ចាំអំណាន' },
  rd_aligned:    { en: 'aligned to month end',        km: 'ស្របនឹងចុងខែ' },
  rd_off:        { en: '{{n}} day(s) before month end', km: 'មុនចុងខែ {{n}} ថ្ងៃ' },
  pa_title:      { en: 'Plan vs actual · energy out, Jan–Oct 2026', km: 'ផែនការធៀបជាក់ស្តែង · ថាមពលចេញ មករា–តុលា ២០២៦' },
  pa_actual:     { en: 'Actual energy out',       km: 'ថាមពលចេញជាក់ស្តែង' },
  pa_no_plan:    { en: 'Plan not set',                km: 'មិនទាន់កំណត់ផែនការ' },
  pa_plan:       { en: 'Plan',                        km: 'ផែនការ' },
  pa_plan_n:     { en: 'Plan set for {{n}} months',   km: 'បានកំណត់ផែនការ {{n}} ខែ' },
  pa_note_set:   { en: 'The plan comes from System Configuration › Plans. Months without a plan are left empty.', km: 'ផែនការមកពី ការកំណត់ប្រព័ន្ធ › ផែនការ។ ខែដែលគ្មានផែនការ ទុកទទេ។' },
  /* Generation update: source list, status by date, work flow, lock and reopen */
  src_list:      { en: 'Plants',                      km: 'រោងចក្រ' },
  src_list_sub:  { en: 'All plants in one list: EDC plants, IPP plants and import. Click a plant code to see its Main and Backup meters.', km: 'រោងចក្រទាំងអស់ក្នុងបញ្ជីតែមួយ៖ រោងចក្រ EDC រោងចក្រ IPP និងនាំចូល។ ចុចកូដរោងចក្រ ដើម្បីមើលនាឡិកាស្ទង់ Main និង Backup។' },
  src_add:       { en: 'Add plant',                   km: 'បន្ថែមរោងចក្រ' },
  src_code:      { en: 'Plant code',                  km: 'កូដរោងចក្រ' },
  src_name:      { en: 'Name',                        km: 'ឈ្មោះ' },
  src_province:  { en: 'Location',                    km: 'ទីតាំង' },
  src_mw:        { en: 'Available capacity (MW)',     km: 'ថាមពលអាចផលិតបាន (MW)' },
  src_owner:     { en: 'Source',                      km: 'ប្រភព' },
  own_EDC:       { en: 'EDC',                         km: 'EDC' },
  own_IPP:       { en: 'IPP',                         km: 'IPP' },
  own_import:    { en: 'Import',                      km: 'នាំចូល' },
  t_wind:        { en: 'Wind',                        km: 'ខ្យល់' },
  t_diesel:      { en: 'Diesel/HFO',                  km: 'ម៉ាស៊ូត/ប្រេងធ្ងន់' },
  t_bess:        { en: 'Battery storage (BESS)',      km: 'ប្រព័ន្ធស្តុកថាមពល (BESS)' },
  t_import:      { en: 'Import',                      km: 'នាំចូល' },
  t_ipp:         { en: 'IPP purchase',                km: 'ទិញពី IPP' },
  st_testing:    { en: 'Testing',                     km: 'ដំណើរការសាកល្បង' },
  st_commercial: { en: 'Commercial Operations Date (COD)', km: 'Commercial Operations Date (COD)' },
  st_suspended:  { en: 'Suspended',                   km: 'ផ្អាក' },
  st_retired:    { en: 'Retired',                     km: 'ឈប់ប្រើ' },
  st_none:       { en: 'Not started',                 km: 'មិនទាន់ចាប់ផ្តើម' },
  st_now:        { en: 'Status',                      km: 'ស្ថានភាព' },
  st_since:      { en: 'Since',                       km: 'ចាប់ពី' },
  st_planned:    { en: 'planned',                     km: 'គ្រោង' },
  st_title:      { en: 'Status by date',              km: 'ស្ថានភាពតាមថ្ងៃ' },
  st_sub:        { en: 'Testing → Commercial Operations Date (COD) → suspended → retired. ELMS uses the status in force on each day: test energy is taken out of energy out; energy before COD is shown separately, because the tariff before and after COD differs.', km: 'តេស្ត → Commercial Operations Date (COD) → ផ្អាក → ឈប់ប្រើ។ ELMS ប្រើស្ថានភាពដែលជាធរមានក្នុងថ្ងៃនីមួយៗ៖ ថាមពលតេស្តត្រូវដកចេញពីថាមពលចេញ; ថាមពលមុន COD បង្ហាញដាច់ដោយឡែក ព្រោះតម្លៃភ្លើងមុន និងក្រោយ COD ខុសគ្នា។' },
  st_add:        { en: 'Add status date',             km: 'បន្ថែមថ្ងៃស្ថានភាព' },
  st_history:    { en: 'Status history',              km: 'ប្រវត្តិស្ថានភាព' },
  rollover:      { en: 'Rollover at',                 km: 'វិលខួបនៅ' },
  registers:     { en: 'Registers',                   km: 'Register' },
  gs_b:          { en: 'Received at GS',              km: 'ទទួលនៅ GS' },
  pa_note:       { en: 'No monthly energy-out plan is set yet, so only the actual is drawn. Enter the plan in System Configuration › Plans to draw the plan line.', km: 'មិនទាន់កំណត់ផែនការថាមពលចេញប្រចាំខែ ដូច្នេះបង្ហាញតែជាក់ស្តែង។ បញ្ចូលផែនការនៅ ការកំណត់ប្រព័ន្ធ › ផែនការ ដើម្បីបង្ហាញខ្សែផែនការ។' },
});

const GenerationScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _mbFilter = 'all';
  const annualPlanFilters = { query: '', source: '', status: '' };
  const annualPlanYear = GenReport.PLAN_BASE_YEAR;
  const annualPlanLabel = (year = annualPlanYear) => L('ផែនការ ' + UI.khDigits(year), 'Plan ' + year);
  let _cmp = { pid: '', main: '', backup: '', reg: '', done: [] };   /* Main vs Backup: compare two meters of one plant */

  function _tabs() { return Sidebar.groupItems('gen'); }

  function mount(params, path) {
    if (path === '/gen/test-cod') { setTimeout(() => { history.replaceState(null, '', '#/gen/plants'); Router.go('/gen/plants'); }); return; }   /* old link: this tab is now part of Plants */
    if (['/gen/energy-out', '/gen/generated', '/gen/imports'].includes(path) && !Storage.get('month')) {
      const latest = [...GenReport.MONTHS].reverse().find(m => GenReport.rows().some(p => GenReport.value(p, m) !== null));
      if (latest) DataService.setMonth(latest);
    }
    const $c = document.getElementById('content');
    const page = {
      '/gen/plants': _plants, '/gen/annual-plan': _annualPlan, '/gen/meters': _meters, '/gen/report': _report, '/gen/main-backup': _mainBackup,
      '/gen/energy-out': _energyOut, '/gen/generated': _generated, '/gen/imports': _imports,
    }[path] || _plants;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: body.title || (Sidebar.findItem(path) ? i18n.t(Sidebar.findItem(path).label) : UI.titleFor(path)),
      sub: body.sub,
      actions: body.actions || '',
      month: body.month !== false,
      ytd: body.ytd === true,
      bar: body.bar !== false,
    }) + body.html;
    UI.bindPage($c, { onExport: body.onExport });
    if (body.bind) body.bind($c);
    UI.pinList($c);
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
    if (path === '/gen/plants') bindPlantDetails($c);
  }
  function bindPlantDetails(root) {
    root.querySelectorAll('table tbody tr').forEach(row => {
      const id = row.querySelector('[data-plant]')?.dataset.plant;
      if (!id) return;
      RecordDetails.bind(row, () => _plantDetails(id, row));
    });
  }

  /* plant details: every field of the plant, also the ones not filled in yet (marked), so an incomplete plant shows what is left */
  function _plantGaps(r) {
    const ms = GenMeter.byPlant(r.id), tf = r.tariffs || [];
    const mainIds = ms.filter(x => x.role === 'Main').map(x => x.id);
    const tfMiss = tf.filter(t => mainIds.includes(t.meterId) && !t.tariff).length;
    const fx = GenFormula.useOf(r.id), fxLib = fx && GenFormula.lib().find(f => f.id === fx);
    const val = (ok, v) => ({ ok: !!ok, v });
    return [
      [L('លេខកូដរោងចក្រ', 'Plant code'), val(r.code, UI.esc(r.code || ''))],
      [L('ឈ្មោះរោងចក្រ', 'Plant name'), val(r.name, UI.esc(r.name || ''))],
      [L('ប្រភេទ', 'Kind'), val(true, GenReport.kindOf(r) === 'import' ? L('ប្រភពនាំចូល', 'Import source') : L('រោងចក្រ', 'Plant'))],
      [L('ប្រភេទប្រភព', 'Source type'), val(r.type, UI.esc(r.type || ''))],
      [L('ប្រភព', 'Source'), val(true, GenReport.ownOf(r))],
      [L('ទីតាំង', 'Location'), val(r.location?.province || r.prov, UI.esc(CambodiaLocations.format(r.location, r.prov)))],
      [L('ថាមពលអាចផលិតបាន (MW)', 'Available capacity (MW)'), val(r.mw !== undefined && r.mw !== '', r.mw + ' MW')],
      [L('តង់ស្យុងភ្ជាប់', 'Connection voltage'), val(r.kv, r.kv + ' kV')],
      [L('ផ្គត់ផ្គង់ផ្ទាល់ 22 ឬ 35 kV', 'Direct supply 22 or 35 kV'), val(true, r.direct === 'yes' ? L('មាន', 'Yes') : L('គ្មាន', 'No'))],
      ['Commercial Operations Date (COD)', val(true, r.cod || _codOf(r.name) || '—')],
      [L('ផែនការប្រចាំឆ្នាំ ២០២៦', 'Annual plan 2026'), val(+r.plan || r.type === 'BESS', +r.plan ? UI.kwh(r.plan) + ' kWh' : '0')],
      [L('រូបមន្តថាមពលចេញ', 'Energy-out formula'), val(fxLib, fxLib ? UI.esc(fxLib.name) : '')],
      [L('នាឡិកាស្ទង់ Main', 'Main meter'), val(mainIds.length, ms.filter(x => x.role === 'Main').map(x => UI.esc(x.serial)).join(', '))],
      [L('នាឡិកាស្ទង់ Backup', 'Backup meter'), val(true, ms.filter(x => x.role === 'Backup').map(x => UI.esc(x.serial)).join(', ') || '—')],
      [L('តារាងតម្លៃ (Main)', 'Tariffs (Main)'), val(mainIds.length && !tfMiss, tfMiss ? L('ខ្វះ ', 'missing ') + tfMiss : tf.filter(t => t.tariff).map(t => UI.esc(t.reg + ' · ' + t.tariff)).join(', '))],
    ];
  }
  function _plantDetails(id, trigger) {
    const r = GenReport.find(id); if (!r) return;
    const g = _plantGaps(r), miss = g.filter(([, x]) => !x.ok);
    const todo = `<span class="badge badge-warning">${L('មិនទាន់បំពេញ', 'Not filled in')}</span>`;
    const bd = UI.detailModal({ id: UI.esc(r.name), sub: UI.esc([r.code, r.src, r.type].filter(Boolean).join(' · ')), trigger,
      badge: miss.length ? `<span class="badge badge-warning">${L('មិនទាន់បំពេញពេញលេញ', 'Not complete')} · ${miss.length}</span>` : `<span class="badge badge-success">${L('បំពេញពេញលេញ', 'Complete')}</span>`,
      sections: [{ title: L('ព័ត៌មានរោងចក្រ', 'Plant details'), html: `<table class="dt-kv">${g.map(([h, x]) => `<tr${x.ok ? '' : ' class="row-hl"'}><th>${h}</th><td>${x.ok ? x.v : todo}</td></tr>`).join('')}</table>` }],
      insight: miss.length ? { level: 'warning', text: L('ព័ត៌មានដែលនៅខ្វះ៖ ', 'Still to fill in: ') + miss.map(([h]) => h).join(' · ') } : null });
    if (miss.length && typeof Access !== 'undefined' && Access.can('enter', 'gen')) {
      const f = bd.querySelector('.fl-modal-footer'), b = document.createElement('button');
      b.className = 'btn btn-primary'; b.textContent = L('បំពេញព័ត៌មាន', 'Fill in'); b.onclick = () => { bd.remove(); _plantModal(id); };
      f.appendChild(b);
    }
  }

  /* ═══ 1. Plants & meters ═══════════════════════════════ */
  function _plants() {
    const T = DataService.GEN_TOTALS;
    const m = DataService.getMonth();
    const open = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const inv = DataService.GEN_INVENTORY;

    const kpis = `<div class="kpi-grid">
      ${UI.kpi({ label: L('រោងចក្រ និងប្រភពនាំចូល', 'Plants and import sources'), value: GenReport.rows().length, sub: [...new Set(GenReport.rows().map(r => r.type))].map(t => i18n.t(t) + ' ' + GenReport.rows().filter(r => r.type === t).length).join(' · '), badge: UI.studyBadge('5.A.1') })}
      ${(() => { const all = GenMeter.list(), mp = all.filter(x => x.plantId).length;
        return UI.kpi({ label: L('នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'), value: all.length, go: '/gen/meters', sub: L('ភ្ជាប់រោងចក្រ ', 'mapped ') + mp + ' · ' + L('មិនទាន់ភ្ជាប់ ', 'not mapped ') + (all.length - mp), ring: all.length ? mp / all.length * 100 : 0 }); })()}
      ${(() => { const n = GenReport.rows().filter(r => !GenMeter.byPlant(r.id).some(x => x.role === 'Main')).length;
        return UI.kpi({ label: L('រោងចក្រគ្មាន Main', 'Plants without a Main meter'), value: n, sub: L('ត្រូវភ្ជាប់នាឡិកាស្ទង់ក្នុងទម្រង់រោងចក្រ', 'map meters in the plant form'), tone: n ? 'warn' : '' }); })()}
      ${UI.kpi({ label: i18n.t('gen_kpi_mb'), value: open, go: '/gen/main-backup', sub: UI.monthLabel(m) + ' · ' + L('កម្រិត 0.4%', 'threshold 0.4%'), badge: UI.sampleBadge(), tone: open ? 'warn' : '' })}
    </div>`;

    const rr = _filtered();
    const ms = DataService.MONTHS;
    const plantRows = rr.map(r => {
      const v = GenReport.value(r, m), y = GenReport.ytd(r, m);
      const st = _statusAt(r.name, _monthEnd(m));
      return { cls: GenReport.entered(r, m) ? 'row-hl' : '', cells: [
        `<span class="badge badge-neutral">${r.src}</span>`, UI.esc(r.type),
        r.code ? `<strong>${UI.esc(r.code)}</strong>` : `<span class="muted-sm">${L('មិនទាន់មាន', 'Not yet')}</span>`,
        `<a class="link" data-plant="${r.id}">${UI.esc(r.name)}</a>${r.mw || r.kv ? ` <span class="muted-sm">${[r.mw ? r.mw + ' MW' : '', r.kv ? r.kv + ' kV' : ''].filter(Boolean).join(' · ')}</span>` : ''}${(n => n ? ` <span class="badge badge-warning" title="${L('ចុចលើជួរ ដើម្បីមើលព័ត៌មានដែលនៅខ្វះ', 'Click the row to see what is missing')}">${L('មិនទាន់បំពេញ', 'Incomplete')} ${n}</span>` : '')(_plantGaps(r).filter(([, x]) => !x.ok).length)}`,
        _meterCountCell(r),
        r.plan ? (GenReport.planFlags(r.plan).length ? `<span class="warn-txt" title="${UI.esc(L('ត្រូវពិនិត្យ', 'To review') + ': ' + GenReport.planFlags(r.plan).join(' · '))}">${UI.icon('alert-triangle', { cls: 'ic-inline' })}</span> ` : '') + UI.kwh(r.plan) : '—',
        v === null ? `<span class="muted-sm">${L('មិនទាន់មាន', 'Not yet')}</span>` : v === 0 ? '-' : `<span class="${v < 0 ? 'err-txt' : ''}">${UI.kwh(v)}</span>`,
        UI.kwh(y), r.plan ? UI.num(y / r.plan * 100, 2) + '%' : '—',
        st ? _stBadge(st.st) + `<div class="muted-sm">${st.from}${st.planned ? ' · ' + i18n.t('st_planned') : ''}</div>` : `<span class="muted-sm">${L('មិនទាន់កំណត់', 'Not set')}</span>`,
        `<span style="white-space:nowrap"><button type="button" class="btn btn-ghost btn-sm" data-plant-record="${UI.esc(r.id)}" aria-haspopup="dialog" data-need="enter:gen"
          aria-label="${UI.esc(L('កំណត់ស្ថានភាព', 'Set status') + ' · ' + r.name)}">${UI.icon('plus')} ${L('កំណត់ស្ថានភាព', 'Set status')}</button> <button class="btn btn-ghost btn-sm" data-edit="${r.id}" data-need="enter:gen">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-del="${r.id}" data-need="enter:gen">${L('លុប', 'Delete')}</button></span>`,
      ] };
    });
    const sumBy = src => { const l = rr.filter(r => !src || r.src === src); return [GenReport.total(l, m), l.reduce((t, r) => t + GenReport.ytd(r, m), 0), l.reduce((t, r) => t + r.plan, 0)]; };
    const [gm, gy, gp] = sumBy(null);

    const tc = _testCod();   /* status by date and test periods: shown under the plant list */
    return {
      html: kpis +
        UI.card({ title: i18n.t('src_list') + ` <span class="badge badge-neutral">${rr.length}</span>`, sub: 'kWh',
          body: UI.table([
            { label: L('ប្រភព', 'Source') }, { label: L('ប្រភេទ', 'Type') }, { label: L('លេខកូដរោងចក្រ', 'Plant code') }, { label: L('រោងចក្រ', 'Plant') }, { label: L('នាឡិកាស្ទង់', 'Meters') }, { label: annualPlanLabel(), align: 'r' },
            { label: UI.monthLabel(m), align: 'r' }, { label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), align: 'r' }, { label: L('អត្រា (%)', 'Rate (%)'), align: 'r' },
            { label: i18n.t('st_now') }, { label: '' },
          ], plantRows, { foot: [i18n.t('total'), '', '', rr.length + ' ' + L('រោងចក្រ', 'plants'), GenMeter.list().filter(x => x.plantId).length + ' ' + L('ក្នុង ELMS', 'in ELMS'), UI.kwh(gp), UI.kwh(gm), UI.kwh(gy), gp ? UI.num(gy / gp * 100, 2) + '%' : '', '', ''] }) +
          ``, cls: 'pin-list mb-md' }) + tc.html,
      actions: `<button class="btn btn-primary btn-sm" id="src-add" data-need="enter:gen">${UI.icon('plus')} ${i18n.t('src_add')}</button>`,
      bind($c) {
        tc.bind($c);
        $c.querySelectorAll('[data-plant-record]').forEach(button => button.onclick = () => {
          const plant = GenReport.find(button.dataset.plantRecord);
          if (plant) _plantStatusDialog(plant, button);
        });
        $c.querySelectorAll('[data-plant]').forEach(a => a.addEventListener('click', () => {
          const r = GenReport.find(a.dataset.plant), code = r && GenReport.METER_CODE[r.name];
          if (r && GenMeter.byPlant(r.id).length) _plantMetersModal(r, a);
          else if (code) _meterModal(code, a); else Toast.show(L('មិនទាន់មានបញ្ជីនាឡិកាស្ទង់សម្រាប់រោងចក្រនេះ', 'No meter list for this plant yet'), 'info');
        }));
        const b = $c.querySelector('#src-add'); if (b) b.onclick = () => _plantModal(null);
        $c.querySelectorAll('[data-edit]').forEach(x => x.onclick = () => _plantModal(x.dataset.edit));
        $c.querySelectorAll('[data-del]').forEach(x => x.onclick = () => {
          const r = GenReport.find(x.dataset.del);
          if (GenReport.hasData(r)) { Toast.show(GenReport.remove(r.id)[0], 'warning', 5000); return; }
          Modal.confirm({ title: L('លុបរោងចក្រ', 'Delete plant') + ' · ' + UI.esc(r.name), message: L('លុបរោងចក្រនេះចេញពីបញ្ជី?', 'Delete this plant from the list?'),
            confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
            onConfirm: () => { const e = GenReport.remove(r.id); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success'); Router.reload(); } });
        });
      },
    };
  }

  function _plantStatusDialog(plant, trigger, manage = false) {
    const subtitle = manage ? L('គ្រប់គ្រងស្ថានភាព', 'Manage status') : L('កំណត់ស្ថានភាព', 'Set status');
    const dialog = UI.detailModal({
      id: UI.esc(plant.name),
      sub: subtitle,
      trigger,
      sections: [
        { html: `<div data-plant-status-form>
          ${manage ? `<div class="plant-status-edit" data-status-edit hidden>
            <strong>${L('កែប្រែថ្ងៃស្ថានភាព', 'Edit status date')} · <span data-edit-date></span></strong>
            <button type="button" class="btn btn-ghost btn-sm" data-cancel-edit>${L('បោះបង់ការកែប្រែ', 'Cancel edit')}</button>
          </div>` : ''}
          <div data-status-fields></div>
        </div>${manage ? '<div data-status-history class="plant-status-history"></div>' : ''}` },
        { html: '<div data-plant-test-form><div data-test-fields></div></div>' },
      ],
    });
    dialog.classList.add('plant-status-dialog');
    const body = dialog.querySelector('.fl-modal-body');
    const panels = [...body.querySelectorAll('.fl-modal-section')];
    const footer = dialog.querySelector('.fl-modal-footer');
    footer.insertAdjacentHTML('afterbegin', `
      <span class="muted-sm" role="status" data-save-feedback></span>
      <span class="muted-sm" role="status" data-save-feedback hidden></span>`);
    footer.insertAdjacentHTML('beforeend', `
      <button type="button" class="btn btn-primary" data-save-status>${L('រក្សាទុកស្ថានភាព', 'Save status')}</button>
      <button type="button" class="btn btn-primary" data-save-test hidden>${L('រក្សាទុករយៈពេលតេស្ត', 'Save test period')}</button>`);
    const feedback = footer.querySelectorAll('[data-save-feedback]');
    const saveButtons = [footer.querySelector('[data-save-status]'), footer.querySelector('[data-save-test]')];
    const labels = [L('ថ្ងៃស្ថានភាព', 'Status date'), L('រយៈពេលតេស្ត', 'Test period')];
    const key = dialog.getAttribute('aria-labelledby');
    body.insertAdjacentHTML('beforebegin', `<div class="plant-status-tabs">
      <div class="view-switcher" role="tablist" aria-label="${subtitle}">
        ${labels.map((label, i) => `<button type="button" id="${key}-tab-${i}" class="view-btn" role="tab" aria-controls="${key}-panel-${i}">${label}</button>`).join('')}
      </div>
    </div>`);
    const tabs = [...dialog.querySelectorAll('[role="tab"]')];
    const tabScroll = [];
    let currentTab = -1;
    const selectTab = index => {
      if (index === currentTab) return;
      if (currentTab >= 0) tabScroll[currentTab] = body.scrollTop;
      currentTab = index;
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.classList.toggle('active', selected);
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (!selected) panels[i].querySelector('[popover]:popover-open')?.hidePopover();
        panels[i].hidden = !selected;
        feedback[i].hidden = !selected;
        saveButtons[i].hidden = !selected;
      });
      body.scrollTop = tabScroll[index] ?? 0;
    };
    panels.forEach((panel, i) => {
      panel.id = key + '-panel-' + i;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tabs[i].id);
    });
    tabs.forEach((tab, i) => {
      tab.onclick = () => selectTab(i);
      tab.onkeydown = event => {
        const destinations = { ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
        const next = destinations[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectTab(next);
        tabs[next].focus({ preventScroll: true });
      };
    });
    selectTab(0);
    const statusForm = dialog.querySelector('[data-plant-status-form]');
    const history = dialog.querySelector('[data-status-history]');
    const editBanner = statusForm.querySelector('[data-status-edit]');
    const testForm = dialog.querySelector('[data-plant-test-form]');
    const path = Router.current();
    let saved = false;
    let editFrom = null;
    const showStatusForm = () => {
      if (editBanner) {
        editBanner.hidden = !editFrom;
        editBanner.querySelector('[data-edit-date]').textContent = editFrom || '';
      }
      _statusForm(statusForm, plant.name, editFrom, () => {
        saved = true;
        feedback[0].textContent = i18n.t('saved_ok');
        editFrom = null;
        showStatusForm();
        drawHistory();
      }, saveButtons[0]);
    };
    const selectStatus = date => {
      editFrom = date;
      feedback[0].textContent = '';
      showStatusForm();
      drawHistory();
      body.scrollTop = 0;
      statusForm.querySelector('#sd-st').focus({ preventScroll: true });
    };
    editBanner?.querySelector('[data-cancel-edit]').addEventListener('click', () => selectStatus(null));
    const drawHistory = () => {
      if (!history) return;
      _renderStatusHistory(history, plant.name, editFrom, selectStatus, date => {
        saved = true;
        feedback[0].textContent = i18n.t('saved_ok');
        if (editFrom === date) {
          editFrom = null;
          showStatusForm();
        }
        drawHistory();
        saveButtons[0].focus();
      });
    };
    const showTestForm = () => _testPeriodForm(testForm, plant, () => {
      saved = true;
      feedback[1].textContent = i18n.t('saved_ok');
      showTestForm();
    }, saveButtons[1]);
    showStatusForm();
    drawHistory();
    showTestForm();
    dialog.addEventListener('close', () => {
      if (!saved || Router.current() !== path) return;
      const content = document.getElementById('content');
      Router.reload();
      const selector = manage ? 'data-st-plant' : 'data-plant-record';
      const button = content.querySelector(`[${selector}="${CSS.escape(plant.id)}"]`);
      button?.focus({ preventScroll: true });
    }, { once: true });
  }

  /* ═══ Meters tab: master list of plant meters (separate from plants) ═══ */
  function _meters() {
    /* admin (EDC-ICT): one list of every meter, Generation and Transmission together */
    const _all = () => _isAdm() && typeof TrnMeter !== 'undefined' ? GenMeter.list().concat(TrnMeter.list().map(m => Object.assign({ _p: 'tm' }, m))) : GenMeter.list();
    const all = _all();
    const T = DataService.GEN_TOTALS, inv = DataService.GEN_INVENTORY;
    const mapped = all.filter(m => m.plantId || m.bayId).length, manual = all.filter(m => m.data === 'manual').length;
    const plants = GenReport.meterPlants().filter(p => all.some(m => m.plantId === p.id));
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      ${UI.kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'), value: all.length, sub: L('ចុចដើម្បីមើលទាំងអស់', 'click to see all'), filter: '' })}
      ${UI.kpi({ icon: 'network', label: _isAdm() ? L('ភ្ជាប់រួច', 'Mapped') : L('ភ្ជាប់នឹងរោងចក្រ', 'Mapped to a plant'), value: mapped + ' / ' + all.length, filter: all.length - mapped ? 'unmapped' : '', sub: all.length - mapped ? L('មិនទាន់ភ្ជាប់ ', 'not mapped ') + (all.length - mapped) : L('ភ្ជាប់ទាំងអស់', 'all mapped'), tone: all.length - mapped ? 'warn' : 'ok', ring: all.length ? mapped / all.length * 100 : 0 })}
      ${UI.kpi({ icon: 'wrench', label: L('អំណានបញ្ចូលដោយដៃ', 'Read by hand'), value: manual + ' / ' + all.length,
        sub: (all.length - manual ? 'HES ' + (all.length - manual) + ' · ' : '') + L('ចុចដើម្បីមើល', 'click to see'), ringColor: '#10B981', filter: 'manual' })}
    </div>`;
    const sel = (id, list) => `<select class="form-input gm-f" id="${id}">${list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
    const filters = `<div class="gm-filters">
      <input class="form-input gm-f" id="gmf-q" placeholder="${L('ស្វែងរកលេខសេរី ម៉ាក ម៉ូដែល…', 'Search serial, brand, model…')}">
      ${_isAdm() ? `<span hidden>${sel('gmf-plant', [['', ''], ['-', '']])}${sel('gmf-role', [['', '']])}</span>${sel('gmf-type', [['', L('ប្រភេទទាំងអស់', 'All types')]].concat(GenMeter.TYPES.map(t => [t, t === 'Mechanical' ? L('មេកានិច', 'Mechanical') : t])))}${sel('gmf-brand', [['', L('ម៉ាកទាំងអស់', 'All brands')]].concat(GenMeter.BRANDS.map(b => [b, b])))}` : `${sel('gmf-plant', [['', L('រោងចក្រទាំងអស់', 'All plants')], ['-', L('មិនទាន់ភ្ជាប់', 'Not mapped')]].concat(plants.map(p => [p.id, UI.esc(p.name)])))}
      ${sel('gmf-role', [['', L('Main / Backup ទាំងអស់', 'All Main / Backup')], ['Main', 'Main'], ['Backup', 'Backup']])}`}
      ${sel('gmf-data', [['', L('ទិន្នន័យទាំងអស់', 'All data')], ['HES', 'HES'], ['manual', L('ដោយដៃ', 'Manual')]])}
    </div>`;
    const invTable = UI.table([
      { label: L('ប្រភេទប្រភព', 'Source type') }, { label: L('រោងចក្រ', 'Plants'), align: 'r' },
      { label: 'Landis+Gyr', align: 'r' }, { label: 'EDMI', align: 'r' }, { label: 'Mitsubishi', align: 'r' }, { label: 'CEWE', align: 'r' },
      { label: i18n.t('meters'), align: 'r' }, { label: L('កូដរោងចក្រ', 'Plant codes') },
    ], inv.map(r => [i18n.t(r.type), r.plants, r.lg, r.edmi, r.mit, r.cewe, `<strong>${r.meters}</strong>`, `<span class="muted-sm">${r.codes}</span>`]),
    { foot: [i18n.t('total'), T.rows, T.lg, T.edmi, T.mit, T.cewe, T.meters, ''] });
    return {
      html: kpis +
        UI.card({ title: L('បញ្ជីនាឡិកាស្ទង់', 'Meter list') + ` <span class="badge badge-neutral" id="gm-count">${all.length}</span>`,
          body: filters + '<div id="gm-table"></div>' +
            ``, cls: 'pin-list mb-md' }) +
        UI.card({ title: i18n.t('gen_inventory'), right: UI.studyBadge('5.A.1'), body: invTable }),
      actions: `<button class="btn btn-primary btn-sm" id="gm-add" data-need="enter:gen">${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</button>`,
      bind($c) {
        const $t = $c.querySelector('#gm-table'), adm = _isAdm();
        const v = id => $c.querySelector('#' + id).value;
        function draw() {
          const q = v('gmf-q').trim().toLowerCase(), pl = v('gmf-plant');
          const list = _all().filter(m => (!q || [m.serial, m.brand, m.model].join(' ').toLowerCase().includes(q)) &&
            (!pl || (pl === '-' ? !(m.plantId || m.bayId) : m.plantId === pl)) &&
            (!v('gmf-role') || m.role === v('gmf-role')) && (!v('gmf-data') || m.data === v('gmf-data')) &&
            (!adm || ((!v('gmf-type') || m.type === v('gmf-type')) && (!v('gmf-brand') || m.brand === v('gmf-brand')))));
          const n = _all().length;
          $t.innerHTML = adm && n ? _meterAdminTable(list, 'gm') : _meterTable(list, n);
          $c.querySelector('#gm-count').textContent = list.length === n ? list.length : list.length + ' / ' + n;
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
        }
        /* cards filter the list: «mapped» → not mapped yet, «data source» → read by hand, «in ELMS» → clear */
        const setSel = (id, val) => { const el = $c.querySelector('#' + id); el.value = val; if (el._ssSync) el._ssSync(); };
        const cardKey = () => v('gmf-plant') === '-' && !v('gmf-data') ? 'unmapped' : v('gmf-data') === 'manual' && !v('gmf-plant') ? 'manual' : '';
        const cards = UI.bindKpiFilters($c, '', key => {
          if (key === '') { setSel('gmf-q', ''); setSel('gmf-role', ''); if (adm) { setSel('gmf-type', ''); setSel('gmf-brand', ''); } }
          setSel('gmf-plant', key === 'unmapped' ? '-' : '');
          setSel('gmf-data', key === 'manual' ? 'manual' : '');
          draw();
        }, $c.querySelector('#gm-table').closest('.card'));
        $c.querySelectorAll('.gm-f').forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => { draw(); cards.set(cardKey()); }));
        draw();
        const add = () => _gmModal(null, { onDone: () => Router.reload() });
        const g = $c.querySelector('#gm-add'); if (g) g.onclick = add;
        $t.addEventListener('click', e => {
          const dt = e.target.closest('[data-gm-detail]');
          if (dt) { const m = GenMeter.find(dt.dataset.gmDetail); if (m) _meterDetail(m, false, dt); return; }
          /* transmission meters in the admin list: same form, own store */
          const tdt = e.target.closest('[data-tm-detail]'), ted = e.target.closest('[data-tm-edit]'), tdl = e.target.closest('[data-tm-del]');
          if (tdt) { const m = TrnMeter.find(tdt.dataset.tmDetail); if (m) _meterDetail(m, true, tdt); return; }
          if (ted) { _gmModal(ted.dataset.tmEdit, { store: TrnMeter, onDone: () => Router.reload() }); return; }
          if (tdl) { const m = TrnMeter.find(tdl.dataset.tmDel);
            if (m.bayId) { Toast.show(TrnMeter.remove(m.id)[0], 'warning', 5000); return; }
            Modal.confirm({ title: L('លុបនាឡិកាស្ទង់', 'Delete meter') + ' · ' + UI.esc(m.serial), message: L('លុបនាឡិកាស្ទង់នេះចេញពីបញ្ជី?', 'Delete this meter from the list?'),
              confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
              onConfirm: () => { const er = TrnMeter.remove(m.id); Toast.show(er.length ? er[0] : L('បានលុប', 'Deleted'), er.length ? 'warning' : 'success'); Router.reload(); } });
            return; }
          const ed = e.target.closest('[data-gm-edit]'), del = e.target.closest('[data-gm-del]'), nw = e.target.closest('[data-gm-new]'), pl = e.target.closest('[data-gm-plant]'), mp = e.target.closest('[data-gm-map]');
          if (nw) add();
          if (mp) _pickPlant(mp.dataset.gmMap);
          if (pl) { const p = GenReport.find(pl.dataset.gmPlant); if (p) _plantMetersModal(p); }
          if (ed) _gmModal(ed.dataset.gmEdit, { onDone: () => Router.reload() });
          if (del) {
            const mt = GenMeter.find(del.dataset.gmDel);
            if (mt.plantId) { Toast.show(GenMeter.remove(mt.id)[0], 'warning', 5000); return; }
            Modal.confirm({ title: L('លុបនាឡិកាស្ទង់', 'Delete meter') + ' · ' + UI.esc(mt.serial), message: L('លុបនាឡិកាស្ទង់នេះចេញពីបញ្ជី?', 'Delete this meter from the list?'),
              confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
              onConfirm: () => { const er = GenMeter.remove(mt.id); Toast.show(er.length ? er[0] : L('បានលុប', 'Deleted'), er.length ? 'warning' : 'success'); Router.reload(); } });
          }
        });
      },
    };
  }
  /* map one meter from the Meters tab: choose the plant, then the plant form opens with the meter added */
  function _pickPlant(mid) {
    const mt = GenMeter.find(mid);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${L('ភ្ជាប់នាឡិកាស្ទង់', 'Map meter')} · ${UI.esc(mt.serial)}</div></div>
      <div class="modal-body"><div class="form-group"><label class="form-label">${L('រោងចក្រ', 'Plant')} <span class="req">*</span></label>
        <select class="form-input" id="pp-plant"><option value="">—</option>${GenReport.rows().map(p => `<option value="${p.id}">${UI.esc(p.name)}${p.code ? ' · ' + UI.esc(p.code) : ''}</option>`).join('')}</select></div>
        <div class="muted-sm">${L('បន្ទាប់មក ទម្រង់រោងចក្របើក ដើម្បីកំណត់ខ្សែបណ្តាញ និង Main/Backup។', 'The plant form then opens to set the metering point and Main/Backup.')}</div></div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${L('បន្ទាប់', 'Next')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => { const pid = bd.querySelector('#pp-plant').value; if (!pid) { _markReq(bd); return; } bd.remove(); _plantModal(pid, mid); };
  }
  /* plants table: meters mapped in ELMS */
  function _meterCountCell(r) {
    const pm = GenMeter.byPlant(r.id);
    if (!pm.length) return GenReport.METER_CODE[r.name] ? `<span class="muted-sm">${L('មិនទាន់ភ្ជាប់ក្នុង ELMS', 'not mapped in ELMS')}</span>` : '<span class="muted-sm">—</span>';
    const nM = pm.filter(x => x.role === 'Main').length;
    return `<a class="link" data-plant="${r.id}">Main ${nM} · Backup ${pm.length - nM}</a>`;
  }
  /* required fields left empty: red border, focus the first one; otherwise show the error list */
  function _markReq(bd) {
    let first = null;
    bd.querySelectorAll('.form-group').forEach(g => {
      const f = g.querySelector('input:not([type=checkbox]), select');
      if (!g.querySelector('label .req') || !f || g.offsetParent === null || f.disabled) return;
      const bad = !String(f.value).trim();
      f.classList.toggle('is-invalid', bad);
      if (bad) { if (!first) first = f; const clr = () => f.classList.remove('is-invalid'); f.addEventListener('input', clr, { once: true }); f.addEventListener('change', clr, { once: true }); }
    });
    if (first?.id === 'pm-address') bd.querySelector('[data-place-open]').focus();
    else if (first) first.focus();
    else { const e = bd.querySelector('#pm-err, #gm-err'); if (e) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  function _annualPlan() {
    const month = DataService.getMonth();
    const planYear = month.slice(0, 4);
    const year = L(UI.khDigits(planYear), planYear);
    const title = annualPlanLabel(planYear);
    const annualPlans = GenReport.annualPlans(planYear);
    const plants = GenReport.rows().map(plant => ({ ...plant, plan: annualPlans[plant.id] ?? null }));
    const nextMonth = SetupData.nextMonth(month);
    const nextLabel = L('ផែនការ ', 'Plan ') + UI.monthLabel(nextMonth);
    const nextPlans = GenReport.monthlyPlans(nextMonth);
    const nextAction = value => UI.icon(value == null ? 'plus' : 'edit') + ' ' + nextLabel;
    const canEdit = Access.can('enter', 'gen');
    const ytd = UI.isYtd();
    const actualLabel = UI.monthLabel(month);
    const monthlyPlans = GenReport.monthlyPlans(month);
    const months = DataService.yearMonths(month).filter(m => m <= month);
    const actual = new Map(plants.map(plant => {
      const readings = months.map(m => GenReport.value(plant, m));
      const values = readings.filter(Number.isFinite);
      return [plant.id, {
        monthly: readings.at(-1) ?? null,
        cumulative: values.length ? values.reduce((sum, value) => sum + value, 0) : null,
      }];
    }));
    const rate = plant => {
      const { cumulative } = actual.get(plant.id);
      return plant.plan > 0 && cumulative !== null ? cumulative / plant.plan * 100 : null;
    };
    const rateLabel = plant => {
      const value = rate(plant);
      return value === null ? '—' : UI.pct(value);
    };
    const totalLabel = L('ផែនការសរុប', 'Total annual plan');
    const plannedLabel = L('រោងចក្រមានផែនការ', 'Plants with a plan');
    const missingLabel = L('រោងចក្រមិនទាន់មានផែនការ', 'Plants without a plan');
    const sources = [...new Set(plants.map(plant => plant.src))];
    let visiblePlants = plants;
    const typeName = (type = '') => {
      if (type === 'Laos (Hydro)') return L('ឡាវ (វារីអគ្គិសនី)', 'Laos (Hydro)');
      const key = 't_' + type.toLowerCase();
      const label = i18n.t(key);
      return label === key ? type : label;
    };
    const currentPlan = plant => plant.plan !== null ? UI.kwh(plant.plan) : `<span class="muted-sm">${L('មិនទាន់កំណត់', 'Not set')}</span>`;
    const summaryCards = () => {
      const planned = plants.filter(plant => plant.plan !== null).length;
      const missing = plants.length - planned;
      const total = plants.reduce((sum, plant) => sum + (+plant.plan || 0), 0);
      /* the cards filter the plan table: total → all plants, with a plan → planned, without → missing */
      return UI.kpi({ icon: 'clipboard', label: totalLabel, value: UI.mwh(total, 2) + ' <small>MWh</small>', status: year, filter: '' }) +
        UI.kpi({ icon: 'check-circle', label: plannedLabel, value: UI.num(planned) + ' / ' + UI.num(plants.length), status: year, tone: missing ? 'warn' : 'ok', filter: 'planned' }) +
        UI.kpi({ icon: 'alert-triangle', label: missingLabel, value: UI.num(missing), status: missing ? i18n.t('kpi_attention') : year, tone: missing ? 'warn' : '', filter: 'missing' });
    };
    const savedColumns = [
      { label: i18n.t('source'), width: 16 },
      { label: L('ប្រភេទ', 'Type'), width: 24 },
      { label: L('លេខកូដរោងចក្រ', 'Plant code'), width: 20 },
      { label: i18n.t('plant'), width: 36 },
      { label: title, align: 'r', width: 25, unit: 'kWh' },
      { label: L('ផែនការខែ', 'Monthly plan') + ' · ' + actualLabel, align: 'r', width: 28, unit: 'kWh', exportOnly: true },
      { label: actualLabel, align: 'r', width: 24, unit: 'kWh' },
      { label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), align: 'r', width: 25, unit: 'kWh', cls: 'annual-plan-ytd-column' },
      { label: L('អត្រា (%)', 'Rate (%)'), align: 'r', width: 16, cls: 'annual-plan-ytd-column' },
    ];
    const columns = savedColumns.filter(column => !column.exportOnly);
    if (canEdit) columns.push({ label: L('សកម្មភាព', 'Actions'), align: 'r' });
    const rows = plants.map(plant => {
      const name = UI.esc(plant.name);
      const type = typeName(plant.type);
      const descriptions = [plant.name, plant.code, plant.type, type].join(' ').toLowerCase();
      return { attrs: `data-pl-row data-q="${UI.esc(descriptions)}"`, cells: [
        `<span class="badge badge-neutral">${UI.esc(plant.src)}</span>`,
        UI.esc(type),
        UI.esc(plant.code || '—'),
        `<strong>${name}</strong>`,
        `<span data-pl-current>${currentPlan(plant)}</span>`,
        `<span data-pl-actual>${UI.kwh(actual.get(plant.id).monthly)}</span>`,
        `<span data-pl-ytd>${UI.kwh(actual.get(plant.id).cumulative)}</span>`,
        `<span data-pl-rate>${rateLabel(plant)}</span>`,
        ...(canEdit ? [`<div class="pl-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-pl-edit aria-haspopup="dialog"
          aria-label="${L('កែប្រែផែនការ', 'Edit plan')} · ${name}">${UI.icon('edit')} ${L('កែប្រែ', 'Edit')}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-pl-next aria-haspopup="dialog"
            aria-label="${nextLabel} · ${name}">${nextAction(nextPlans[plant.id])}</button>
        </div>`] : []),
      ] };
    });
    const searchLabel = L('ស្វែងរករោងចក្រ', 'Search plants');
    return {
      title,
      ytd: true,
      sub: 'kWh',
      html: `<div class="kpi-grid-3 annual-plan-summary">${summaryCards()}</div>` + UI.card({
        title: L('ផែនការតាមរោងចក្រ', 'Plans by plant') + ` <span class="badge badge-neutral" id="pl-matches">${UI.num(plants.length)}</span>`,
        cls: 'annual-plan-card pin-list' + (ytd ? ' annual-plan-ytd' : ''),
        body: UI.table(columns, rows) +
          `<p class="annual-plan-empty muted-sm" id="pl-empty" hidden>${i18n.t('no_data')}</p>`,
      }),
      onExport(kind) {
        const filename = `ELMS_Generation_Plan_${planYear}_${month}${ytd ? '_YTD' : ''}`;
        const columns = savedColumns.map(column => column.unit ? { ...column, label: column.label + ' (' + column.unit + ')' } : column);
        const rows = visiblePlants.map(plant => {
          const { monthly, cumulative } = actual.get(plant.id);
          return [plant.src, typeName(plant.type), plant.code || '', plant.name, plant.plan, monthlyPlans[plant.id] ?? null, monthly, cumulative, rate(plant)];
        });
        if (kind === 'csv') {
          ExportService.csv(filename, columns.map(column => column.label), rows);
        } else {
          const report = {
            filename,
            organization: L('អគ្គិសនីកម្ពុជា · ELMS', 'Electricité du Cambodge · ELMS'),
            period: ytd ? i18n.t('pr_ytd') + ' · ' + actualLabel : actualLabel,
            signoff: [L('រៀបចំដោយ', 'Prepared by'), L('ពិនិត្យដោយ', 'Reviewed by')],
            sheets: [{ name: 'Annual plan', title, columns, rows }],
          };
          if (kind === 'xls') LossReportExport.workbook(report);
          else LossReportExport.pdf(report);
        }
        return true;
      },
      bind(root) {
        const toolbar = root.querySelector('.filter-bar');
        toolbar.classList.add('annual-plan-toolbar');
        toolbar.querySelector('.filter-controls').innerHTML = `
          <div class="srch-group" data-pl-search>${UI.searchBox({ id: 'pl-q', placeholder: searchLabel, value: annualPlanFilters.query })}</div>
          <select class="filter-select" id="pl-source" aria-label="${i18n.t('source')}">
            <option value="">${L('គ្រប់ប្រភព', 'All sources')}</option>
            ${sources.map(source => `<option value="${UI.esc(source)}">${UI.esc(source)}</option>`).join('')}
          </select>
          <select class="filter-select" id="pl-status" aria-label="${i18n.t('status')}">
            <option value="">${L('គ្រប់ស្ថានភាពផែនការ', 'All plan statuses')}</option>
            <option value="planned">${plannedLabel}</option>
            <option value="missing">${missingLabel}</option>
          </select>`;
        const planRows = [...root.querySelectorAll('[data-pl-row]')];
        const search = root.querySelector('#pl-q');
        search.setAttribute('aria-label', searchLabel);
        const source = root.querySelector('#pl-source');
        const status = root.querySelector('#pl-status');
        source.value = annualPlanFilters.source;
        status.value = annualPlanFilters.status;
        const empty = root.querySelector('#pl-empty');
        const matches = root.querySelector('#pl-matches');
        const filter = () => {
          const query = search.value.trim().toLowerCase();
          Object.assign(annualPlanFilters, { query: search.value, source: source.value, status: status.value });
          visiblePlants = plants.filter((plant, i) => {
            const row = planRows[i];
            const planStatus = plant.plan !== null ? 'planned' : 'missing';
            const show = row.dataset.q.includes(query) && (!source.value || source.value === plant.src) &&
              (!status.value || status.value === planStatus);
            row.hidden = !show;
            return show;
          });
          matches.textContent = UI.num(visiblePlants.length);
          empty.hidden = visiblePlants.length > 0 || plants.length === 0;
        };
        SearchKit.bindBox(toolbar, toolbar.querySelector('[data-pl-search]'), filter);
        search.addEventListener('input', filter);
        source.addEventListener('change', filter);
        let cards;
        const bindCards = () => { cards = UI.bindKpiFilters(root.querySelector('.annual-plan-summary') || root, status.value, key => {
          status.value = key; if (status._ssSync) status._ssSync(); filter();
        }, planRows[0] && planRows[0].closest('.card')); };
        bindCards();
        status.addEventListener('change', () => { filter(); cards.set(status.value); });
        filter();
        if (!canEdit) return;
        planRows.forEach((row, index) => {
          const button = row.querySelector('[data-pl-edit]');
          const plant = plants[index];
          const next = row.querySelector('[data-pl-next]');
          const monthly = () => ({
            period: month, label: L('ផែនការប្រចាំខែ', 'Monthly plan') + ' · ' + actualLabel,
            current: monthlyPlans[plant.id] ?? null,
          });
          next.onclick = () => _editPlantPlan(plant, nextLabel, [
            { ...monthly(), ro: true },
            { period: nextMonth, label: nextLabel + ' (kWh)', current: nextPlans[plant.id] ?? null },
          ], next, value => {
            nextPlans[plant.id] = value;
            next.innerHTML = nextAction(value);
          });
          button.onclick = () => _editPlantPlan(plant, L('កែប្រែផែនការ', 'Edit plan'), [
            { period: planYear, label: title, current: plant.plan, ro: planYear === annualPlanYear },
            monthly(),
          ], button, (value, period) => {
            if (period === month) {
              monthlyPlans[plant.id] = value;
              return;
            }
            plant.plan = value;
            row.querySelector('[data-pl-current]').innerHTML = currentPlan(plant);
            row.querySelector('[data-pl-rate]').textContent = rateLabel(plant);
            const summary = root.querySelector('.annual-plan-summary');
            summary.innerHTML = summaryCards();
            UI.drawRings(summary);
            RecordDetails.attach(summary);
            bindCards();
            filter();
          });
        });
      },
    };
  }

  function _editPlantPlan(plant, title, plans, trigger, onSave) {
    if (!Access.can('enter', 'gen')) return;
    const dialog = UI.detailModal({
      id: title,
      sub: UI.esc(plant.name + (plant.code ? ' · ' + plant.code : '')),
      trigger,
      sections: [{ html: `<form novalidate>
        ${plans.map(({ label, current, ro }, index) => ro ? `<div class="form-group">
          <span class="form-label">${label}</span>
          <div class="pl-input"><div class="form-input is-ro pl-ro" id="pl-value-${index}">${current === null ? L('មិនទាន់កំណត់', 'Not set') : UI.kwh(current)}</div></div>
        </div>` : `<div class="form-group">
          <label class="form-label" for="pl-value-${index}">${label}</label>
          <div class="pl-input"><input id="pl-value-${index}" class="form-input" inputmode="numeric" autocomplete="off" value="${current === null ? '' : UI.kwh(current)}"
            placeholder="${L('មិនទាន់កំណត់', 'Not set')}" aria-describedby="pl-flag-${index}"></div>
          <div class="form-hint warn-txt" id="pl-flag-${index}"></div>
        </div>`).join('')}
        <div class="form-group">
          <label class="form-label" for="pl-reason">${L('មូលហេតុ', 'Reason')}</label>
          <textarea id="pl-reason" class="form-input" rows="2" placeholder="${L('ឧ. កែតាមផែនការថ្មីពីនាយកដ្ឋានផែនការ', 'e.g. updated to the new plan from the Planning Dept')}"></textarea>
        </div>
        <div class="form-err" role="alert" hidden></div>
      </form>` }],
    });
    dialog.classList.add('annual-plan-dialog');
    const form = dialog.querySelector('form');
    form.id = dialog.getAttribute('aria-labelledby') + '-editor';
    const footer = dialog.querySelector('.fl-modal-footer');
    footer.querySelector('[data-x]').textContent = i18n.t('cancel');
    footer.insertAdjacentHTML('beforeend', `<button type="submit" class="btn btn-primary" form="${form.id}" disabled>${i18n.t('save')}</button>`);
    const edits = plans.filter(p => !p.ro);   /* only these can change */
    edits.forEach(plan => {
      const index = plans.indexOf(plan);
      plan.input = form.querySelector('#pl-value-' + index);
      plan.flag = form.querySelector('#pl-flag-' + index);
    });
    const error = form.querySelector('.form-err');
    const save = footer.querySelector('[type="submit"]');
    const inputValue = input => input.value.replace(/,/g, '').trim();
    const isValid = raw => /^\d+$/.test(raw) && Number.isSafeInteger(+raw);
    const isChanged = ({ input, current }) => {
      const raw = inputValue(input);
      return raw === '' ? current !== null : !isValid(raw) || +raw !== current;
    };
    const sync = () => {
      save.disabled = !edits.some(isChanged);
      edits.forEach(({ input, current, flag }) => {
        const raw = inputValue(input);
        flag.textContent = isValid(raw) && +raw !== current ? GenReport.planFlags(raw, current).join(' · ') : '';
      });
      error.hidden = true;
    };
    form.addEventListener('input', sync);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (save.disabled || !Access.can('enter', 'gen')) return;
      const changed = edits.filter(isChanged);
      const invalid = changed.find(({ input }) => !isValid(inputValue(input)));
      if (invalid) {
        error.textContent = invalid.label + ' · ' + L('សូមបញ្ចូលចំនួនគត់មិនអវិជ្ជមាន', 'Enter a non-negative whole number');
        error.hidden = false;
        invalid.input.focus();
        return;
      }
      const why = form.querySelector('#pl-reason').value.trim();
      for (const plan of changed) {
        const value = inputValue(plan.input);
        const issues = GenReport.setPlan(plant.id, value, why, plan.period);
        if (issues.length) {
          error.textContent = issues.join(' · ');
          error.hidden = false;
          plan.input.focus();
          return;
        }
        plan.current = +value;
        onSave(+value, plan.period);
      }
      dialog.close();
      Toast.show(i18n.t('saved_ok'), 'success');
    });
    edits[0].input.focus();
  }

  /* ── report-based plants: type filter of the Generation filter bar ── */
  function _filtered() {
    const map = { t_fuel: ['Fuel'], t_hydro: ['Hydro', 'Laos (Hydro)'], t_coal: ['Coal'], t_biomass: ['Biomass'], t_solar: ['Solar'] };
    const f = typeof ModuleTop !== 'undefined' ? ModuleTop.getFilter('gen', 'type') : 'all';
    return GenReport.rows().filter(r => f === 'all' || (map[f] || []).includes(r.type));
  }
  /* status periods by plant name: entered in ELMS */
  function _periods(name) {
    /* COD entered in the plant form starts status “commercial” */
    const pl = GenReport.rows().find(p => p.name === name), cod = (pl && pl.cod) || '';
    const base = cod ? [{ st: 'st_commercial', from: cod, planned: true }] : [];
    return base.concat((Storage.get('gen_status_extra') || {})[name] || []).sort((a, b) => a.from.localeCompare(b.from));
  }
  /* COD: the start date of status “commercial” in Status by date */
  function _codOf(name) { const c = name && (_periods(name).find(p => p.planned) || _periods(name).find(p => p.st === 'st_commercial')); return c ? c.from : ''; }
  function _statusAt(name, date) {
    const ps = _periods(name).filter(e => e.from <= date);
    return ps.length ? ps[ps.length - 1] : null;
  }
  function _plantAddressField(required) {
    const label = L('ជ្រើសទីតាំង', 'Select location');
    return `<div class="form-group">
      <label class="form-label" for="pm-address">${L('អាសយដ្ឋាន', 'Address')}${required ? ' <span class="req">*</span>' : ''}</label>
      <div class="plant-address-control">
        <input class="form-input" id="pm-address" type="text" readonly
          placeholder="${L('ចុចរូបសញ្ញាទីតាំងដើម្បីជ្រើសរើស', 'Click the location icon to select an address')}">
        <button type="button" class="plant-address-button" data-place-open title="${label}" aria-label="${label}" aria-haspopup="dialog">
          ${UI.icon('map-pin')}
        </button>
      </div>
    </div>`;
  }

  function _plantLocationFields(required) {
    const labels = [L('រាជធានី / ខេត្ត', 'Capital / Province'), L('ក្រុង / ស្រុក / ខណ្ឌ', 'Municipality / District / Khan'),
      L('ឃុំ / សង្កាត់', 'Commune / Sangkat'), L('ភូមិ', 'Village')];
    return `<div class="plant-location">
      <div class="plant-location-grid">
        ${labels.map((label, i) => `<div class="form-group">
          <label class="form-label" for="pm-place-${i}">${label}${required && i === 0 ? ' <span class="req">*</span>' : ''}</label>
          <select class="form-input" id="pm-place-${i}" aria-label="${label}" disabled><option value="">—</option></select>
        </div>`).join('')}
      </div>
      <div class="plant-location-feedback" hidden>
        <span class="muted-sm" role="status" data-place-status></span>
        <button type="button" class="btn btn-ghost btn-sm" data-place-retry hidden>${L('ព្យាយាមម្ដងទៀត', 'Retry')}</button>
      </div>
    </div>`;
  }

  function _bindPlantAddress(root, plant, required) {
    const address = root.querySelector('#pm-address');
    const button = root.querySelector('[data-place-open]');
    let current = { prov: plant.prov || '', location: plant.location };
    const showAddress = () => { address.value = CambodiaLocations.format(current.location, current.prov); };
    showAddress();
    button.onclick = () => {
      const dialog = UI.detailModal({
        id: L('ជ្រើសទីតាំង', 'Select location'),
        trigger: button,
        sections: [{ html: _plantLocationFields(required) }],
      });
      dialog.classList.add('plant-location-dialog');
      const footer = dialog.querySelector('.fl-modal-footer');
      footer.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-primary" data-place-apply disabled>
        ${L('ប្រើអាសយដ្ឋាននេះ', 'Use this address')}
      </button>`);
      _bindPlantLocation(dialog, current, required, selection => {
        current = selection;
        showAddress();
        address.classList.remove('is-invalid');
        dialog.close();
      });
    };
    address.onclick = () => { if (address.value) address.select(); else button.click(); };
    return () => current;
  }

  function _bindPlantLocation(root, plant, required, onApply) {
    const section = root.querySelector('.plant-location');
    const fields = [...section.querySelectorAll('select')];
    const apply = root.querySelector('[data-place-apply]');
    const status = section.querySelector('[data-place-status]');
    const feedback = status.parentElement;
    const retry = section.querySelector('[data-place-retry]');
    const { levels, children } = CambodiaLocations;
    const selected = Array(fields.length).fill(null);
    let provinces = [];
    let edited = false;
    const opts = index => index === 0 ? provinces : selected[index - 1]?.[children[index - 1]] || [];
    const getLocation = () => {
      if (fields[0].value === 'legacy' || (!edited && (plant.location?.province || !selected[0]))) {
        return { prov: plant.prov || '', location: plant.location };
      }
      const location = Object.fromEntries(selected.flatMap((place, i) => place ? [[levels[i], {
        code: place.code, khmer: place.khmer, latin: place.latin,
      }]] : []));
      return { prov: selected[0]?.latin || selected[0]?.khmer || '', location };
    };
    const draw = (index, preferred = '') => {
      const field = fields[index];
      const choices = opts(index);
      selected[index] = choices.find(place => place.code === preferred) || null;
      const prompt = index > 0 && !selected[index - 1] ? L('ជ្រើសទីតាំងខាងលើជាមុន', 'Select the preceding location first') : L('ជ្រើសរើស', 'Select');
      field.replaceChildren(new Option(prompt, ''), ...choices.map(place => new Option(CambodiaLocations.name(place), place.code)));
      if (index === 0 && preferred === 'legacy') field.add(new Option(plant.prov, 'legacy'));
      field.value = selected[index]?.code || (index === 0 && preferred === 'legacy' ? 'legacy' : '');
      field.disabled = !choices.length;
    };
    fields.forEach((field, index) => field.addEventListener('change', () => {
      edited = true;
      selected[index] = opts(index).find(place => place.code === field.value) || null;
      for (let child = index + 1; child < fields.length; child++) draw(child);
      apply.disabled = required && !getLocation().prov;
      SearchKit.enhanceSelects(section);
    }));
    const load = async () => {
      feedback.hidden = false;
      status.textContent = L('កំពុងទាញយកបញ្ជីទីតាំង…', 'Loading locations…');
      retry.hidden = true;
      try {
        provinces = await CambodiaLocations.load();
        if (!root.isConnected) return;
        const legacy = CambodiaLocations.provinceForLegacy(provinces, plant.prov);
        const provinceCode = plant.location?.province?.code || legacy?.code || '';
        draw(0, provinces.some(p => p.code === provinceCode) ? provinceCode : plant.prov ? 'legacy' : '');
        for (let i = 1; i < fields.length; i++) draw(i, plant.location?.[levels[i]]?.code);
        SearchKit.enhanceSelects(section);
        apply.disabled = required && !getLocation().prov;
        feedback.hidden = true;
      } catch {
        status.textContent = L('មិនអាចទាញយកបញ្ជីទីតាំងបានទេ។', 'Locations could not be loaded.');
        retry.hidden = false;
      }
    };
    retry.onclick = load;
    apply.onclick = () => onApply(getLocation());
    load();
  }

  /* ── plant form: plant fields + map its meters (Main/Backup per metering point) ── */
  function _plantModal(id, preMeter) {
    const r = id ? GenReport.find(id) : { name: '', plan: '' };
    let rows = id ? GenMeter.byPlant(id).map(m => ({ meterId: m.id, point: m.point, line: m.line || '', role: m.role, data: m.data || '', regs: GenMeter.regStart(m) })) : [];
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const opt = (list, v) => list.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('');
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${id ? L('កែប្រែរោងចក្រ', 'Edit plant') + ' · ' + UI.esc(r.name) : i18n.t('src_add')}</div></div>
      <div class="modal-body">
        <div class="gm-step">${L('ព័ត៌មានរោងចក្រ', 'Plant')}</div>
        <div class="form-row" style="grid-template-columns:1fr 2fr">
          <div class="form-group"><label class="form-label">${L('លេខកូដរោងចក្រ', 'Plant code')} <span class="req">*</span></label><input class="form-input" id="pm-code" value="${UI.esc(r.code || GenReport.METER_CODE[r.name] || '')}"></div>
          <div class="form-group"><label class="form-label">${L('ឈ្មោះរោងចក្រ', 'Plant name')} <span class="req">*</span></label><input class="form-input" id="pm-name" value="${UI.esc(r.name)}"></div>
        </div>
        <div class="form-row" style="grid-template-columns:1fr 1fr 1fr">
          <div class="form-group"><label class="form-label">${L('ប្រភេទ', 'Kind')} <span class="req">*</span></label><select class="form-input" id="pm-kind"><option value="">—</option>${[['plant', L('រោងចក្រ', 'Plant')], ['import', L('ប្រភពនាំចូល', 'Import source')]].map(([v, t]) => `<option value="${v}"${id && v === GenReport.kindOf(r) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ប្រភេទប្រភព', 'Source type')} <span class="req">*</span></label><select class="form-input" id="pm-type"><option value="">—</option>${opt(GenReport.TYPES, r.type)}</select></div>
          <div class="form-group"><label class="form-label">${L('ប្រភព', 'Source')} <span class="req">*</span></label><select class="form-input" id="pm-own"><option value="">—</option>${[['EDC', 'EDC'], ['IPP', 'IPP']].map(([v, t]) => `<option value="${v}"${id && v === GenReport.ownOf(r) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
        </div>
        ${_plantAddressField(!id)}
        <div class="form-group"><label class="form-label" for="pm-mw">${L('ថាមពលអាចផលិតបាន (MWh)', 'Available generation energy (MWh)')} <span class="req">*</span></label><input class="form-input" id="pm-mw" inputmode="decimal" value="${r.mw === undefined ? '' : r.mw}"></div>
        <div class="gm-step">${L('ការភ្ជាប់បណ្តាញ', 'Grid connection')}</div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${L('តង់ស្យុងភ្ជាប់', 'Connection voltage')} <span class="req">*</span></label><select class="form-input" id="pm-kv"><option value="">—</option>${GenReport.KVS.map(k => `<option value="${k}"${String(r.kv) === k ? ' selected' : ''}>${k} kV</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ផ្គត់ផ្គង់ផ្ទាល់ 22 ឬ 35 kV', 'Direct supply 22 or 35 kV')} <span class="req">*</span></label><select class="form-input" id="pm-direct"><option value="">—</option><option value="no"${id && r.direct !== 'yes' ? ' selected' : ''}>${L('គ្មាន', 'No')}</option><option value="yes"${r.direct === 'yes' ? ' selected' : ''}>${L('មាន', 'Yes')}</option></select></div>
        </div>
        <div class="gm-step">COD</div>
        <div class="form-row plant-cod-row">
          <div class="form-group"><label class="form-label" for="pm-cod">Commercial Operations Date (COD)</label><input class="form-input" id="pm-cod" type="date" value="${r.cod || _codOf(r.name) || ''}"><div class="form-hint">${L('ពីនាយកដ្ឋានផែនការ · ចាប់ផ្តើមស្ថានភាព «ពាណិជ្ជកម្ម»', 'From the Planning Dept · starts status “commercial”')}</div><div class="form-hint" id="pm-st"></div></div>
          <div class="form-group"><label class="form-label" for="pm-note">${L('កំណត់សម្គាល់', 'Note')}</label><input class="form-input" id="pm-note" value="${UI.esc(r.note || '')}"></div>
        </div>
        <div class="gm-step">${L('រូបមន្តថាមពលចេញ', 'Energy-out formula')} ${id ? '' : '<span class="req">*</span>'}</div>
        <div class="form-row" style="grid-template-columns:1fr 1fr">
          <div class="form-group"><label class="form-label">${L('រូបមន្ត', 'Formula')} ${id ? '' : '<span class="req">*</span>'}</label><select class="form-input" id="pm-fx"><option value="">—</option>${GenFormula.lib().map(f => `<option value="${f.id}"${f.id === GenFormula.useOf(id) ? ' selected' : ''}>${UI.esc(f.name)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('កំពុងប្រើ', 'In use')}</label><div class="form-input is-ro" id="pm-fx-expr">—</div></div>
        </div>
        <div class="gm-step">${L('នាឡិកាស្ទង់របស់រោងចក្រ', 'Meters of the plant')} ${id ? '' : '<span class="req">*</span>'}</div>
        <div id="pm-map"></div>
        <div style="display:flex;gap:8px;margin:8px 0 20px">
          <button class="btn btn-ghost btn-sm" data-map-add>${UI.icon('plus')} ${L('ភ្ជាប់នាឡិកាស្ទង់ដែលមាន', 'Map an existing meter')}</button>
          <button class="btn btn-ghost btn-sm" data-map-new>${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់ថ្មី', 'Create a new meter')}</button>
        </div>
        <div id="pm-err"></div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
        
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const getLocation = _bindPlantAddress(bd, r, !id);
    const $map = bd.querySelector('#pm-map');
    /* reading codes and tariffs, as before (Add / Delete, one row per reading code), now inside each meter's line */
    let pt = (r.tariffs || []).map(t => Object.assign({}, t)), ptSel = null;
    pt.filter(t => !t.meterId).forEach(t => { const m = rows.map(x => GenMeter.find(x.meterId)).find(m => m && (m.regs || []).includes(t.reg)) || GenMeter.find((rows[0] || {}).meterId); if (m) t.meterId = m.id; });
    /* reading codes come from the meter form (one row per code, shown automatically); the user chooses a tariff for each */
    const ptSync = () => {
      const keep = [];
      rows.forEach(x => { const mt = GenMeter.find(x.meterId); if (!mt) return;
        (mt.regs || []).forEach(c => { const old = pt.find(t => t.meterId === mt.id && t.reg === c); keep.push(old || { meterId: mt.id, reg: c, tariff: '' }); }); });
      pt = keep;
    };
    /* status today, shown only: before COD = testing, from COD = commercial; suspended or retired come from Status by date */
    const stNow = () => {
      const cod = bd.querySelector('#pm-cod').value, today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' });
      const ps = (cod ? [{ st: 'st_commercial', from: cod }] : []).concat(r.name ? ((Storage.get('gen_status_extra') || {})[r.name] || []) : [])
        .filter(p => p.from <= today).sort((x, y) => x.from.localeCompare(y.from));
      const st = ps.length ? ps[ps.length - 1].st : cod ? 'st_testing' : '';
      bd.querySelector('#pm-st').innerHTML = L('ស្ថានភាពថ្ងៃនេះ៖ ', 'Status today: ') + (st ? _stBadge(st) : L('— (បញ្ចូល COD)', '— (enter the COD)'));
    };
    bd.querySelector('#pm-cod').addEventListener('change', stNow); bd.querySelector('#pm-cod').addEventListener('input', stNow); stNow();
    bd.querySelector('#pm-own').onchange = () => render();
    const free = () => GenMeter.list().filter(m => !m.plantId || m.plantId === id || rows.some(x => x.meterId === m.id));
    /* free meters of the shared list not in the Generation list yet (Transmission meters): taken in when chosen */
    const _pool = () => GenMeter.pool();
    const _poolOpts = () => { const p = _pool(); return p.length ? `<optgroup label="${L('នាឡិកាស្ទង់ទំនេរ · បញ្ជីរួម', 'Free meters · shared list')}">${p.map(m => `<option value="x:${UI.esc(m.id)}">${UI.esc(m.serial + ' · ' + m.brand)}</option>`).join('')}</optgroup>` : ''; };
    /* start reading shown with the meter's digits, 0 by default (8 digits, 2 decimals: 00000000.00) */
    const padRead = GenMeter.padRead;
    /* how data comes in is not chosen here: it comes from the meter (entered by hand by default) */
    const _dataOf = m => m ? (m.data || 'manual') : '';
    function render() {
      rows.forEach(x => { if (x.meterId && !x.data) x.data = _dataOf(GenMeter.find(x.meterId)); });
      const $e = bd.querySelector('#pm-err'); if ($e) $e.innerHTML = '';
      if (!rows.length) { $map.innerHTML = `<div class="muted-sm" style="padding:10px;border:1px dashed var(--c-border,#ccc);border-radius:8px">${L('មិនទាន់មាននាឡិកាស្ទង់', 'No meter yet')}</div>`; return; }
      const meters = free(); ptSync();
      rows.forEach(x => { const m0 = GenMeter.find(x.meterId), cs = m0 ? m0.regs || [] : []; x.regs = x.regs || {}; cs.forEach(k => { const v0 = x.regs[k] || {}; if (v0.first === undefined || v0.first === null || String(v0.first).trim() === '') x.regs[k] = Object.assign({}, v0, { first: 0 }); }); if (cs.length > 1 && x.regs && x.regs[cs[0]]) cs.slice(1).forEach(k => { x.regs[k] = Object.assign({}, x.regs[k], { install: x.regs[cs[0]].install }); }); });
      /* a meter has one line, type and role: every reading code of it uses the first line's values */
      rows.forEach(x => Object.keys(x.regs || {}).forEach(k => { ['line', 'point', 'role'].forEach(f => { delete x.regs[k][f]; }); }));
      /* one card per line: the first meter of a card is Main and sets the line and type; every other meter of the card is Backup and follows them */
      rows.forEach(x => { if (!x.gid) x.gid = 'k:' + (x.point || '') + '|' + String(x.line || '').trim(); });
      const gids = [...new Set(rows.map(x => x.gid))];
      gids.forEach(g => { const at = rows.filter(x => x.gid === g), ld = at.find(x => x.role === 'Main') || at[0];
        ld.role = 'Main'; at.forEach(x => { if (x !== ld) { x.role = 'Backup'; x.point = ld.point; x.line = ld.line; } }); });
      const isLead = x => x.role === 'Main';
      const R = ' <span class="req">*</span>';
      /* one line per reading code (as the meter register list): meter, line, type, role and data once per meter; tariff, install date, start reading and unit per code */
      const head = [L('នាឡិកាស្ទង់', 'Meter'), L('ខ្សែបណ្តាញ', 'Line'), L('ប្រភេទ', 'Type') + R, 'Main / Backup' + R,
        L('ថ្នាក់នាឡិកា', 'Meter unit'), L('លេខកូដស្រង់អំណាន', 'Reading code'), L('តារាងតម្លៃ', 'Tariff') + ' <span class="req" title="' + L('ចាំបាច់សម្រាប់ Main', 'Required for Main') + '">*</span>', L('ថ្ងៃចាប់ផ្តើមប្រើ', 'Start-of-use date') + R, L('អំណានចាប់ផ្តើម', 'Start reading') + R, ''];
      const rowHtml = [];
      rows.forEach((x, i) => { let body = '';
        const mt = GenMeter.find(x.meterId), codes = mt ? (mt.regs || []) : [];
        const ptOpts = v => `<option value="">—</option>${GenMeter.POINTS.map(p => `<option value="${p.id}"${p.id === v ? ' selected' : ''}>${L(p.km, p.en)}</option>`).join('')}`;
        /* the first line edits the meter; each next line shows the same meter, line, type, role and data read-only */
        const lead = (j, c) => {
          if (j === 0) return `<td><select class="form-input fr-meter" data-r="${i}" data-f="meterId"><option value="">—</option>${meters.filter(m => m.id === x.meterId || !rows.some(y => y.meterId === m.id)).map(m => `<option value="${m.id}"${m.id === x.meterId ? ' selected' : ''}>${UI.esc(GenMeter.label(m))}</option>`).join('')}${_poolOpts()}</select></td>
            ${isLead(x) ? `<td><input class="form-input fr-line" maxlength="40" data-r="${i}" data-f="line" value="${UI.esc(x.line || '')}" title="${L('ឈ្មោះខ្សែ ទុកទទេបានពេលមានខ្សែតែមួយ', 'Line name; may stay blank when there is one line')}"></td>
            <td><select class="form-input fr-line" data-r="${i}" data-f="point">${ptOpts(x.point)}</select></td>` : `<td><div class="form-input is-ro fr-line">${UI.esc(x.line || '') || '—'}</div></td>
            <td><div class="form-input is-ro fr-line">${(p0 => p0 ? UI.esc(L(p0.km, p0.en)) : '—')(GenMeter.POINTS.find(p => p.id === x.point))}</div></td>`}
            <td><div class="form-input is-ro fr-role">${UI.esc(x.role || '—')}</div></td>`;
          const mt0 = GenMeter.find(x.meterId), pt0 = GenMeter.POINTS.find(p => p.id === x.point);
          return `<td><div class="form-input is-ro fr-meter">${mt0 ? UI.esc(mt0.serial) + ' · ' + UI.esc(mt0.brand) : '—'}</div></td>
            <td><div class="form-input is-ro fr-line">${UI.esc(x.line || '') || '—'}</div></td>
            <td><div class="form-input is-ro fr-line" title="${pt0 ? UI.esc(L(pt0.km, pt0.en)) : ''}">${pt0 ? UI.esc(L(pt0.km, pt0.en)) : '—'}</div></td>
            <td><div class="form-input is-ro fr-role">${UI.esc(x.role || '—')}</div></td>`;
        };
        const del = `<td class="fr-del"><button class="btn btn-ghost btn-sm" data-r-del="${i}" title="${L('ដកចេញ', 'Remove')}">✕</button></td>`;
        if (!codes.length) {
          body += `<tr class="fr-first">${lead(0)}<td colspan="5" class="muted-sm">${mt ? L('នាឡិកាស្ទង់នេះមិនទាន់មានលេខកូដស្រង់អំណាន៖ បន្ថែមក្នុងទម្រង់នាឡិកាស្ទង់', 'This meter has no reading code yet: add it in the meter form') : L('ជ្រើសនាឡិកាស្ទង់សិន', 'Choose the meter first')}</td>${del}</tr>`;
          rowHtml[i] = body; return;
        }
        codes.forEach((c, j) => {
          const rg = GenConf.reg(c), ti = pt.findIndex(t => t.meterId === mt.id && t.reg === c), t = pt[ti] || {}, v = (x.regs || {})[c] || {};
          body += `<tr class="${j === 0 ? 'fr-first' : 'fr-next'}">${lead(j, c)}
            <td><span class="pt-unit">${UI.esc(rg ? rg.unit : '')}</span></td>
            <td class="fr-code"><code>${UI.esc(c)}</code>${rg && rg.note ? ` <span class="muted-sm">${UI.esc(rg.note)}</span>` : ''}</td>
            <td><select class="form-input fr-tf pt-f${t.tariff || x.role === 'Backup' ? '' : ' tf-empty'}" data-i="${ti}" data-k="tariff"${x.role === 'Backup' ? ' data-opt="1"' : ''}><option value="">${x.role === 'Backup' ? L('មិនចាំបាច់ (Backup)', 'Optional (Backup)') : L('ជ្រើសតារាងតម្លៃ', 'Choose a tariff')}</option>${GenConf.tariffs().filter(y => !rg || y.unit === rg.unit).map(y => `<option value="${UI.esc(y.code)}"${y.code === t.tariff ? ' selected' : ''}>${UI.esc(y.code)} · ${UI.esc(y.name)}</option>`).join('')}</select></td>
            <td>${j === 0 ? `<input class="form-input fr-date" type="date" data-rc="${i}" data-c="${UI.esc(c)}" data-f="install" data-all="1" value="${UI.esc(v.install || '')}">` : `<input class="form-input fr-date" type="date" disabled data-inst="${i}" value="${UI.esc(((x.regs || {})[codes[0]] || {}).install || '')}" title="${L('ថ្ងៃដូចជួរទីមួយ', 'Same date as the first line')}">`}</td>
            <td><input class="form-input fr-num" inputmode="decimal" data-dig="${parseInt(mt.digits, 10) || ''}" data-dec="${parseInt(mt.dec, 10) || 0}" title="${parseInt(mt.digits, 10) ? L('យ៉ាងច្រើន ' + parseInt(mt.digits, 10) + ' ខ្ទង់ និងទសភាគ ' + (parseInt(mt.dec, 10) || 0) + ' ខ្ទង់', 'At most ' + parseInt(mt.digits, 10) + ' digits and ' + (parseInt(mt.dec, 10) || 0) + ' decimals') : ''}" data-rc="${i}" data-c="${UI.esc(c)}" data-f="first" value="${UI.esc(padRead(v.first, mt.digits, mt.dec))}"></td>
            ${j === 0 ? del : '<td></td>'}</tr>`;
        });
        rowHtml[i] = body;
      });
      /* one card per line: the Main meter and its Backup meter(s) of the same type and line sit together */
      const groups = [];
      rows.forEach((x, i) => { const k = x.gid; let g = groups.find(o => o.k === k); if (!g) groups.push(g = { k, idx: [] }); g.idx.push(i); });
      const roleRank = r => r === 'Main' ? 0 : r === 'Backup' ? 1 : 2;
      const tbodies = groups.map(g => {
        const idx = g.idx.slice().sort((a, b) => roleRank(rows[a].role) - roleRank(rows[b].role) || a - b);
        const x0 = rows[idx[0]], p0 = GenMeter.POINTS.find(p => p.id === x0.point);
        const name = (p0 ? L(p0.km, p0.en) : L('មិនទាន់ជ្រើសប្រភេទ', 'Type not chosen')) + (String(x0.line || '').trim() ? ' · ' + UI.esc(String(x0.line).trim()) : '');
        const hasM = idx.some(i => rows[i].role === 'Main'), nB = idx.filter(i => rows[i].role === 'Backup').length;
        const tag = (ok, t) => `<span class="badge ${ok ? 'badge-success' : 'badge-neutral'}">${t}</span>`;
        return `<tbody class="fr-group"><tr class="fr-ghead"><td colspan="${head.length}"><span class="fr-gname">${name}</span> ${tag(hasM, 'Main ' + (hasM ? '✓' : '—'))} ${tag(nB > 0, 'Backup ' + (nB ? '✓' : '—'))}${x0.meterId && !nB ? ` <a class="link fr-addb" data-add-b="${UI.esc(g.k)}">${UI.icon('plus', { cls: 'ic-inline' })} ${L('បន្ថែម Backup', 'Add Backup')}</a>` : ''}</td></tr>${idx.map(i => rowHtml[i] || '').join('')}</tbody>`;
      }).join(`<tbody class="fr-gap"><tr><td colspan="${head.length}"></td></tr></tbody>`);
      $map.innerHTML = `<div class="table-wrap"><table class="data-table fr-reg"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>${tbodies}</table></div>`;
      $map.querySelectorAll('[data-r]').forEach(el => el.onchange = () => { const x = rows[+el.dataset.r]; x[el.dataset.f] = el.value;
        if (el.dataset.f === 'meterId' && el.value.startsWith('x:')) { x.meterId = GenMeter.adopt(TrnMeter.find(el.value.slice(2))) || ''; el.value = x.meterId; }
        if (el.dataset.f === 'meterId') { const m = GenMeter.find(x.meterId); x.data = _dataOf(m); x.regs = m ? GenMeter.regStart(m) : {}; }
        if (['meterId', 'line', 'point'].includes(el.dataset.f)) render(); });
      $map.querySelectorAll('[data-add-b]').forEach(el => el.onclick = () => {
        if (!free().some(m => !rows.some(x => x.meterId === m.id)) && !_pool().length) { Toast.show(L('គ្មាននាឡិកាស្ទង់ទំនេរ៖ សូមបង្កើតនាឡិកាស្ទង់ថ្មី', 'No free meter: create a new meter'), 'info'); return; }
        rows.push({ gid: el.dataset.addB, meterId: '', point: '', line: '', role: 'Backup', data: '', regs: {} }); render(); });
      /* start reading: cannot be typed longer than the meter's reading digits and decimals */
      $map.querySelectorAll('.fr-num[data-dig]').forEach(el => el.addEventListener('blur', () => { el.value = padRead(el.value, el.dataset.dig, el.dataset.dec); }));
      $map.querySelectorAll('.fr-num[data-dig]').forEach(el => el.addEventListener('input', () => {
        const dg = parseInt(el.dataset.dig, 10), dc = parseInt(el.dataset.dec, 10) || 0;
        let v = el.value.replace(/[^\d.]/g, ''); const k = v.indexOf('.');
        let ip = k < 0 ? v : v.slice(0, k), fp = k < 0 ? null : v.slice(k + 1).replace(/\./g, '');
        if (dg) ip = ip.slice(0, dg);
        fp = fp === null || !dc ? null : fp.slice(0, dc);
        const nv = ip + (fp !== null ? '.' + fp : '');
        if (nv !== el.value) el.value = nv;
      }));
      $map.querySelectorAll('[data-rc]').forEach(el => el.onchange = () => { const x = rows[+el.dataset.rc]; x.regs = x.regs || {}; const c = el.dataset.c;
        /* one install date per meter: the first line sets it for every reading code */
        const cs = el.dataset.all ? ((GenMeter.find(x.meterId) || {}).regs || [c]) : [c];
        cs.forEach(k => { x.regs[k] = Object.assign({}, x.regs[k], { [el.dataset.f]: el.value }); });
        if (el.dataset.all) $map.querySelectorAll(`[data-inst="${el.dataset.rc}"]`).forEach(d => { d.value = el.value; });
      });
      $map.querySelectorAll('.pt-f').forEach(el => el.onchange = () => { const t = pt[+el.dataset.i]; if (t) { t.tariff = el.value; el.classList.toggle('tf-empty', !el.value && !el.dataset.opt); } });
      $map.querySelectorAll('[data-r-del]').forEach(el => el.onclick = () => { rows.splice(+el.dataset.rDel, 1); render(); });
    }
    if (preMeter && !rows.some(x => x.meterId === preMeter)) rows.push({ meterId: preMeter, point: '', line: '', role: '', data: (GenMeter.find(preMeter) || {}).data || '', regs: GenMeter.regStart(GenMeter.find(preMeter) || {}) });
    /* a new meter goes into the first card that has a Main and no Backup yet (it becomes that Backup); otherwise it starts a new card as Main */
    const _cardFor = () => { const g = [...new Set(rows.map(x => x.gid))].find(k => { const at = rows.filter(x => x.gid === k); return at.length === 1 && at[0].meterId; }); return g || 'n:' + Date.now() + Math.random(); };
    render();
    bd.querySelector('[data-map-add]').onclick = () => {
      const left = free().filter(m => !rows.some(x => x.meterId === m.id));
      if (!left.length && !_pool().length) { Toast.show(L('គ្មាននាឡិកាស្ទង់ទំនេរ៖ សូមបង្កើតនាឡិកាស្ទង់ថ្មី', 'No free meter: create a new meter'), 'info'); return; }
      rows.push({ gid: _cardFor(), meterId: '', point: '', line: '', role: '', data: '', regs: {} }); render();
    };
    bd.querySelector('[data-map-new]').onclick = () => _gmModal(null, { onDone: mid => { rows.push({ gid: _cardFor(), meterId: mid, point: '', line: '', role: '', data: (GenMeter.find(mid) || {}).data || '', regs: GenMeter.regStart(GenMeter.find(mid) || {}) }); render(); } });
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    const fxSync = () => { const c = GenFormula.fxCurrent(bd.querySelector('#pm-fx').value); const ex = bd.querySelector('#pm-fx-expr'); ex.textContent = c ? L('ថាមពលចេញ', 'Energy out') + ' = ' + GenFormula.expr(c.terms) + ' · ' + c.ver + ' · ' + L('ពី', 'from') + ' ' + c.from : '—'; ex.title = ex.textContent; };
    bd.querySelector('#pm-fx').addEventListener('change', fxSync); fxSync();
    /* unique plant code: checked while typing, not only on save (plant names may repeat) */
    const dupChk = (f, msg) => {
      const inp = bd.querySelector('#pm-' + f); const box = document.createElement('div'); box.className = 'muted-sm dup-msg'; box.style.color = '#e03131'; inp.after(box);
      const run = () => { const v = inp.value.trim().toLowerCase(); const dup = !!v && GenReport.rows().some(p => p.id !== id && String(p[f] || '').trim().toLowerCase() === v);
        inp.classList.toggle('is-invalid', dup); box.textContent = dup ? msg : ''; };
      inp.addEventListener('input', run); run();
    };
    dupChk('code', L('លេខកូដរោងចក្រនេះមានរួចហើយ', 'This plant code is already used'));
    bd.querySelector('[data-ok]').onclick = () => {
      const v = k => bd.querySelector('#pm-' + k).value;
      const x = { code: v('code'), src: v('own') === 'EDC' ? 'EDC' : v('own') ? 'IPPs' : '', own: v('own'), kind: v('kind'), type: v('type'), name: v('name'), ...getLocation(), mw: v('mw'), kv: v('kv'), direct: v('direct'),
        owner: r.owner || '', site: r.site || '', cod: v('cod'), plan: id ? r.plan : '', note: v('note'), planWhy: '', tariffs: (ptSync(), pt.filter(t => rows.some(x => x.meterId === t.meterId))), lat: r.lat, lng: r.lng };
      const fx = bd.querySelector('#pm-fx').value;
      const codOld = r.cod || _codOf(r.name) || '';
      const tfMiss = x.tariffs.filter(t => !t.tariff && (rows.find(y => y.meterId === t.meterId) || {}).role !== 'Backup').map(t => (GenMeter.find(t.meterId) || {}).serial + ' · ' + t.reg);
      const e = (tfMiss.length ? [L('ត្រូវជ្រើសតារាងតម្លៃ៖ ', 'Choose a tariff: ') + tfMiss.join(', ')] : []).concat(GenReport.check(x, id || null)).concat(GenMeter.checkMap(rows, !id)).concat(!id && !fx ? [L('ត្រូវជ្រើសរូបមន្តថាមពលចេញ', 'Choose the energy-out formula')] : []);
      if (e.length) { bd.querySelector('#pm-err').innerHTML = _msg(e, 'err'); _markReq(bd); return; }
      const e2 = id ? GenReport.edit(id, x) : GenReport.add(x);
      if (e2.length) { bd.querySelector('#pm-err').innerHTML = _msg(e2, 'err'); return; }
      const pid = id || (GenReport.rows().find(p => (p.code || '').toLowerCase() === x.code.trim().toLowerCase()) || {}).id;
      GenMeter.assign(pid, x.name.trim(), rows);
      GenFormula.setUse(pid, fx, x.name.trim());
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ── meter form: create a meter in ELMS (serial, brand, model and device type are typed here, not taken from OMMD) ── */
  function _gmModal(mid, opts) {
    opts = opts || {};
    /* the same form for Transmission meters: opts.store = TrnMeter (its own list, brands and extra fields) */
    const S = opts.store || GenMeter;
    const m = mid ? S.find(mid) : { src: 'ELMS', serial: '', brand: '', model: '', type: '', digits: '', dec: '', regs: [], data: '', install: '', first: '', seal: '' };
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const sel = (id, list, v) => `<select class="form-input" id="${id}"><option value="">—</option>${list.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${val}"${String(val) === String(v) ? ' selected' : ''}>${lab}</option>`; }).join('')}</select>`;
    const inp = (id, v, ph, extra) => `<input class="form-input" id="${id}" value="${UI.esc(v === undefined || v === null ? '' : String(v))}"${extra || ''}>`;
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${mid ? L('កែប្រែនាឡិកាស្ទង់', 'Edit meter') + ' · ' + UI.esc(m.serial) : L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</div></div>
      <div class="modal-body">
        <div class="gm-step">${L('ឧបករណ៍', 'Device')}</div>
        <div class="form-row" style="grid-template-columns:1fr">
          <div class="form-group"><label class="form-label">${L('លេខសេរី', 'Serial number')} <span class="req">*</span></label>${inp('gm-serial', m.serial, '', ` inputmode="${S.SERIAL_LETTERS ? 'text' : 'numeric'}" maxlength="20"`)}</div>
        </div>
        <div class="form-row" style="grid-template-columns:1fr 1fr 1fr">
          <div class="form-group"><label class="form-label">${L('ម៉ាក', 'Brand')} <span class="req">*</span></label>${sel('gm-brand', S.BRANDS, m.brand)}</div>
          <div class="form-group"><label class="form-label">${L('ម៉ូដែល', 'Model')}</label>${inp('gm-model', m.model)}</div>
          <div class="form-group"><label class="form-label">${L('ប្រភេទឧបករណ៍', 'Device type')} <span class="req">*</span></label>${sel('gm-type', S.TYPES.map(t => [t, t === 'Mechanical' ? L('មេកានិច', 'Mechanical') : t]), m.type)}</div>
        </div>
        <div class="gm-step">${L('នាឡិកាស្ទង់', 'Meter')}</div>
        <div class="form-group"><label class="form-label">${L('មេគុណ/ខ្ទង់អំណាន/ខ្ទង់ទសភាគ', 'Multiplier / reading digits / decimals')} <span class="req">*</span></label>
          <div class="gm-mdd">${inp('gm-mult', m.mult !== undefined ? m.mult : (mid ? 1 : ''), '', ' inputmode="decimal" title="' + L('មេគុណ', 'Multiplier') + '"')}${inp('gm-dig', m.digits, '', ' inputmode="numeric" title="' + L('ខ្ទង់អំណាន', 'Reading digits') + '"')}${inp('gm-dec', m.dec, '', ' inputmode="numeric" title="' + L('ខ្ទង់ទសភាគ', 'Decimals') + '"')}</div></div>
        ${(S.EXTRA || []).length ? `<div class="form-row" style="grid-template-columns:repeat(${S.EXTRA.length},1fr)">${S.EXTRA.map(f => `<div class="form-group"><label class="form-label">${L(f.km, f.en)}</label><input class="form-input" id="gm-x-${f.k}" value="${UI.esc(m[f.k] === undefined || m[f.k] === null ? '' : String(m[f.k]))}" placeholder="${UI.esc(f.ph || '')}"></div>`).join('')}</div>` : ''}
        <div class="form-group"><div class="rg-top"><label class="form-label">Register <span class="req">*</span></label><span class="rg-acts"><a class="link" data-rg-add>${UI.icon('plus', { cls: 'ic-inline' })} ${L('បន្ថែម', 'Add')}</a><a class="link" data-rg-del>${UI.icon('x', { cls: 'ic-inline' })} ${L('លុប', 'Delete')}</a></span></div>
          <div class="rg-table" id="gm-regs"></div></div>
        <div class="form-group"><label class="form-label">${L('ចំណាំ/សម្គាល់', 'Note')}</label>${inp('gm-seal', m.seal)}</div>
        <div id="gm-err"></div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
        
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = s => bd.querySelector(s);
    function syncCalc() {
      const r = S.rollover($('#gm-dig').value, $('#gm-dec').value);
      return r;
    }
    /* registers: one row per register (unit, code, note), like the Oone reading code table; click a row, then Delete */
    let rg = (m.regs || []).map(c => ({ unit: (GenConf.reg(c) || {}).unit || 'kWh', code: c, note: (m.regNotes || {})[c] || '' })), rgSel = -1;
    const rgRender = () => {
      const opt = u => GenConf.regs().filter(r => !u || r.unit === u);
      $('#gm-regs').innerHTML = `<div class="rg-row rg-h"><span>${L('ថ្នាក់នាឡិកា', 'Meter unit')}</span><span>${L('លេខកូដ', 'Code')}</span><span>${L('ចំណាំ/សម្គាល់', 'Note')}</span></div>` +
        (rg.length ? rg.map((r, i) => `<div class="rg-row${i === rgSel ? ' sel' : ''}" data-rg="${i}">
          <select class="form-input rg-f" data-i="${i}" data-k="unit"><option value="">—</option>${GenConf.UNITS.map(u => `<option${u === r.unit ? ' selected' : ''}>${u}</option>`).join('')}</select>
          <select class="form-input rg-f" data-i="${i}" data-k="code"><option value="">—</option>${opt(r.unit).map(x => `<option value="${x.code}"${x.code === r.code ? ' selected' : ''}>${x.code} · ${UI.esc(x.name)}</option>`).join('')}</select>
          <input class="form-input rg-f" data-i="${i}" data-k="note" value="${UI.esc(r.note)}"></div>`).join('') : `<div class="rg-empty">${L('ចុច «បន្ថែម» ដើម្បីបន្ថែម Register', 'Click “Add” to add a register')}</div>`);
      bd.querySelectorAll('.rg-f').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
        const r = rg[+el.dataset.i]; r[el.dataset.k] = el.value; if (el.dataset.k === 'unit') { r.code = ''; rgRender(); } else if (el.dataset.k === 'code' && el.value) { r.unit = (GenConf.reg(el.value) || {}).unit || r.unit; rgRender(); }
      }));
      bd.querySelectorAll('[data-rg]').forEach(el => el.addEventListener('mousedown', () => { rgSel = +el.dataset.rg; bd.querySelectorAll('[data-rg]').forEach(x => x.classList.toggle('sel', +x.dataset.rg === rgSel)); }));
    };
    $('[data-rg-add]').onclick = () => { rg.push({ unit: '', code: '', note: '' }); rgSel = rg.length - 1; rgRender(); };   /* empty row: the user chooses */
    $('[data-rg-del]').onclick = () => { if (rgSel < 0 || rgSel >= rg.length) { Toast.show(L('ចុចលើជួរ Register ដែលចង់លុបសិន', 'Click the register row to delete first'), 'info'); return; } rg.splice(rgSel, 1); rgSel = Math.min(rgSel, rg.length - 1); rgRender(); };
    rgRender();
    ['#gm-dig', '#gm-dec'].forEach(k => $(k).addEventListener('input', syncCalc));
    /* serial: digits only; Transmission meters (SERIAL_LETTERS) also have Latin letters, e.g. WP017832 */
    const serialOf = v => S.SERIAL_LETTERS ? v.replace(/[^0-9a-z]/gi, '').toUpperCase() : v.replace(/\D/g, '');
    $('#gm-serial').addEventListener('input', e => { const v = serialOf(e.target.value); if (v !== e.target.value) e.target.value = v; });
    syncCalc();
    $('[data-x]').onclick = () => bd.remove();
    $('[data-ok]').onclick = () => {
      const x = { src: 'ELMS', serial: S.SERIAL_LETTERS ? serialOf($('#gm-serial').value) : $('#gm-serial').value, brand: $('#gm-brand').value, model: $('#gm-model').value, type: $('#gm-type').value,
        mult: $('#gm-mult').value, digits: $('#gm-dig').value, dec: $('#gm-dec').value, regs: rg.map(r => r.code), regNotes: rg.reduce((o, r) => { if (r.code && r.note.trim()) o[r.code] = r.note.trim(); return o; }, {}),
        seal: $('#gm-seal').value };
      (S.EXTRA || []).forEach(f => { x[f.k] = $('#gm-x-' + f.k).value; });
      const res = mid ? S.edit(mid, x) : S.add(x);
      if (res.errors.length) { $('#gm-err').innerHTML = _msg(res.errors, 'err'); _markReq(bd); return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success');
      if (opts.onDone) opts.onDone(res.id);
    };
  }

  /* ── meter table (Meters tab) ── */
  /* admin (EDC-ICT) meter list: only the fields of the meter form; where it is mapped shows in the detail */
  function _isAdm() { return typeof Access !== 'undefined' && Access.isAdmin && Access.isAdmin(); }
  function _meterAdminTable(list, p0) {
    const e = UI.esc, typ = t => t === 'Mechanical' ? L('មេកានិច', 'Mechanical') : e(t || '—');
    return UI.table([
      { label: L('លេខសេរី', 'Serial') }, { label: L('ម៉ាក', 'Brand') }, { label: L('ម៉ូដែល', 'Model') }, { label: L('ប្រភេទ', 'Type') },
      { label: L('មេគុណ', 'Multiplier'), align: 'r' }, { label: L('ខ្ទង់', 'Digits'), align: 'r' },
    ].concat(GenMeter.EXTRA.map(f => ({ label: L(f.km, f.en) }))).concat([{ label: 'Register' }, { label: '' }]),
    list.map(m0 => { const m = m0, p = m0._p || p0; return [
      `<button type="button" class="record-title-link" data-${p}-detail="${e(m.id)}" aria-haspopup="dialog">${e(m.serial || '—')}</button>`,
      e(m.brand || '—'), e(m.model || '—'), typ(m.type),
      e(m.mult ?? '—'), m.digits || m.digits === 0 ? `${m.digits}${m.dec ? '.' + m.dec : ''}` : '—',
    ].concat(GenMeter.EXTRA.map(f => e(m[f.k] || '—'))).concat([
      `<span class="muted-sm">${e((m.regs || []).join(', ') || '—')}</span>`,
      `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-${p}-edit="${m.id}">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-${p}-del="${m.id}">${L('លុប', 'Delete')}</button></span>`,
    ]); }), { empty: L('គ្មាននាឡិកាស្ទង់ត្រូវនឹងការច្រោះ', 'No meter matches the filter') });
  }
  /* one meter: the form fields, then the department and place it is mapped to */
  function _meterDetail(m, trn, trigger) {
    const e = UI.esc, dash = v => v === undefined || v === null || v === '' ? '—' : v;
    const own = [[L('លេខសេរី', 'Serial'), m.serial], [L('ម៉ាក', 'Brand'), m.brand], [L('ម៉ូដែល', 'Model'), m.model],
      [L('ប្រភេទឧបករណ៍', 'Device type'), m.type === 'Mechanical' ? L('មេកានិច', 'Mechanical') : m.type],
      [L('មេគុណ', 'Multiplier'), m.mult], [L('ខ្ទង់អំណាន', 'Reading digits'), m.digits], [L('ខ្ទង់ទសភាគ', 'Decimals'), m.dec]]
      .concat(GenMeter.EXTRA.map(f => [L(f.km, f.en), m[f.k]]))
      .concat([[L('លេខកូដស្រង់អំណាន', 'Reading codes'), (m.regs || []).join(', ')], [L('ចំណាំ', 'Note'), m.note || m.seal]]);
    let at;
    if (trn) { const b = m.bayId && TrnSite.bay(m.bayId);
      at = m.bayId ? [[L('នាយកដ្ឋាន', 'Department'), L('នាយកដ្ឋានបញ្ជូន', 'Transmission Department')], [L('ទីតាំង', 'Site'), m.siteId ? TrnSite.siteLabel(m.siteId) : ''],
        [L('ទ្វារចរន្ត', 'Feeder'), b ? b.bay + (b.to ? ' · ' + b.to : '') : ''], ['Main / Backup', m.role], ['CT / VT', b ? (b.ct || '—') + ' · ' + (b.vt || '—') : '']] : null;
    } else { const pl = m.plantId && GenReport.find(m.plantId);
      at = m.plantId ? [[L('នាយកដ្ឋាន', 'Department'), L('នាយកដ្ឋានផលិតកម្ម', 'Generation Department')], [L('រោងចក្រ', 'Plant'), pl ? pl.name : m.plantId],
        [L('ខ្សែបណ្តាញ', 'Line'), m.point ? String(GenMeter.pointName(m.point, m.line || '')).replace(/<[^>]+>/g, '') : ''], ['Main / Backup', m.role],
        [L('ទិន្នន័យ', 'Data'), m.data === 'HES' ? 'HES' : m.data === 'manual' ? L('ដោយដៃ', 'Manual') : '']] : null; }
    const kv = rows => `<table class="dt-kv"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${e(k)}</th><td>${e(dash(v))}</td></tr>`).join('')}</tbody></table>`;
    UI.detailModal({ id: e(m.serial || '—'), sub: e([m.brand, m.model].filter(Boolean).join(' · ')), trigger, sections: [
      { title: L('នាឡិកាស្ទង់', 'Meter'), html: kv(own) },
      { title: L('ភ្ជាប់នៅ', 'Mapped at'), html: at ? kv(at) : `<div class="warn-txt">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</div>` },
    ] });
  }
  function _meterTable(list, total) {
    if (!total) return `<div class="gm-empty">${UI.icon('gauge')}<div><strong>${L('មិនទាន់មាននាឡិកាស្ទង់ក្នុង ELMS', 'No meter in ELMS yet')}</strong><div class="muted-sm">${L('ចុច «បង្កើតនាឡិកាស្ទង់» ដើម្បីបន្ថែមនាឡិកាស្ទង់', 'Click “Create meter” to add a meter')}</div></div><button class="btn btn-primary btn-sm" data-gm-new data-need="enter:gen">${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</button></div>`;
    if (!list.length) return `<div class="muted-sm" style="padding:12px 0">${L('គ្មាននាឡិកាស្ទង់ត្រូវនឹងការច្រោះ', 'No meter matches the filter')}</div>`;
    const plantName = (pid, mid) => { const p = pid && GenReport.find(pid); return p ? `<a class="link" data-gm-plant="${p.id}">${UI.esc(p.name)}</a>` : `<span class="warn-txt">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</span> <a class="link" data-gm-map="${mid}" data-need="enter:gen">${L('ភ្ជាប់', 'Map')}</a>`; };
    return UI.table([
      { label: L('លេខសេរី', 'Serial') }, { label: L('ម៉ាក', 'Brand') }, { label: L('ប្រភេទ', 'Type') }, { label: L('រោងចក្រ', 'Plant') },
      { label: L('ខ្សែបណ្តាញ', 'Line') }, { label: 'Main / Backup' },
      { label: L('ទិន្នន័យ', 'Data') }, { label: '' },
    ], list.map(m => [
      `<button type="button" class="record-title-link" data-gm-detail="${UI.esc(m.id)}" aria-haspopup="dialog">${UI.esc(m.serial)}</button>`, UI.esc(m.brand) + (m.model ? ' ' + UI.esc(m.model) : ''), m.type === 'Mechanical' ? L('មេកានិច', 'Mechanical') : UI.esc(m.type || '—'),
      plantName(m.plantId, m.id), m.point ? GenMeter.pointName(m.point, m.line || '') : '—', m.role || `<span class="muted-sm">${L('មិនទាន់កំណត់', 'Not set')}</span>`,
      m.data === 'HES' ? 'HES' : m.data === 'manual' ? L('ដោយដៃ', 'Manual') : '—',
      `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-gm-edit="${m.id}" data-need="enter:gen">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-gm-del="${m.id}" data-need="enter:gen">${L('លុប', 'Delete')}</button></span>`,
    ]));
  }

  /* ── meters of one plant (from ELMS mapping) ── */
  /* one name per plant on every page: the name in the plant list; the OMMD/meter code shows on hover */
  function _pname(code) {
    const n = Object.keys(GenReport.METER_CODE).find(k => GenReport.METER_CODE[k] === code);
    return n ? `<strong title="${UI.esc(code)}">${UI.esc(n)}</strong>` : `<strong>${UI.esc(code)}</strong>`;
  }
  /* plants created in ELMS (plant form): shown on the monthly pages until their first reading */
  /* ── Compare Main and Backup (view only) ── */
  function _swapModal(pid0, includePractice = false) {
    const mo = DataService.getMonth();
    const period = DataService.mainBackupPeriod(mo, includePractice);
    const pts = pid => { const ms0 = GenMeter.byPlant(pid).filter(m => m.point); return [...new Set(ms0.map(GenMeter.ptKey))].filter(k => { const at = ms0.filter(m => GenMeter.ptKey(m) === k); return at.some(m => m.role === 'Main') && at.some(m => m.role === 'Backup'); }); };
    const plants = GenReport.meterPlants().filter(p => pts(p.id).length);
    if (!plants.length) { Toast.show(L('គ្មានរោងចក្រដែលមានទាំង Main និង Backup ក្នុង ELMS៖ ភ្ជាប់នាឡិកាស្ទង់ក្នុងទម្រង់រោងចក្រសិន', 'No plant has both a Main and a Backup in ELMS: map the meters in the plant form first'), 'info'); return; }
    const t = new Date().toISOString().slice(0, 10);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide sw-modal">
      <div class="modal-header"><div class="modal-title">${L('ប្រៀបធៀប Main និង Backup', 'Compare Main and Backup')} · ${UI.monthLabel(mo)}</div></div>
      <div class="modal-body">
        <div id="sw-err"></div>
        <div class="form-group"><label class="form-label">${i18n.t('plant')} <span class="req">*</span></label><select class="form-input" id="sw-plant"><option value="">—</option>${plants.map(p => `<option value="${p.id}"${p.id === pid0 ? ' selected' : ''}>${UI.esc(p.name)}</option>`).join('')}</select></div>
        <div class="sw-step"><span>${L('នាឡិកាស្ទង់', 'Meters')}</span></div>
        <div id="sw-list"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-primary" data-x>${L('បិទ', 'Close')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = q => bd.querySelector(q);
    /* 1 plant → 2 meter → 3 Main or Backup → 4 add more; a meter already in a row is not offered again */
    let rows = [{ id: '', role: '' }];
    const draw = () => {
      const pid = $('#sw-plant').value, okPts = pid ? pts(pid) : [];
      const ms = pid ? GenMeter.byPlant(pid).filter(m => okPts.includes(GenMeter.ptKey(m))) : [];
      if (!pid) { $('#sw-list').innerHTML = `<div class="muted-sm">${L('ជ្រើសរោងចក្រសិន', 'Choose the plant first')}</div>`; return; }
      const used = id => rows.some(r => r.id === id);
      /* 1 pick the meters; 2 one card per reading code they have (kWh and kVar), each comparing Main and Backup on that code */
      const pickRows = rows.map((r, i) => { const m = GenMeter.find(r.id);
        return `<tr><td><select class="form-input" data-sw-m="${i}"><option value="">—</option>${ms.filter(x => x.id === r.id || !used(x.id)).map(x => `<option value="${x.id}"${x.id === r.id ? ' selected' : ''}>${UI.esc(GenMeter.label(x))}</option>`).join('')}</select></td>
          <td class="muted-sm">${m ? GenMeter.pointName(GenMeter.ptKey(m)) : '—'}</td><td>${m ? m.role : '—'}</td><td class="muted-sm">${m ? (m.regs || []).join(', ') : ''}</td>
          <td>${rows.length > 1 ? `<button type="button" class="btn btn-ghost btn-sm pc-del" data-sw-del="${i}">✕</button>` : ''}</td></tr>`; }).join('');
      const sel = rows.map(r => GenMeter.find(r.id)).filter(Boolean);
      const order = GenConf.regs().map(x => x.code), codes = [...new Set(sel.flatMap(m => m.regs || []))].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
      const card = c => {
        const unit = GenConf.reg(c)?.unit === 'kVar' ? 'kVarh' : 'kWh';
        const lines = sel.filter(m => (m.regs || []).includes(c)).map(m => {
          const cur = ms.find(x => GenMeter.ptKey(x) === GenMeter.ptKey(m) && x.role === 'Main' && (x.regs || []).includes(c));
          const f = cur && m.id !== cur.id ? DataService.compareMainBackup(mo, cur, m, c, period) : null;
          const own = cur && m.id === cur.id ? (ms.find(x => GenMeter.ptKey(x) === GenMeter.ptKey(m) && x.role === 'Backup' && (x.regs || []).includes(c)) || null) : null, fo = own ? DataService.compareMainBackup(mo, cur, own, c, period) : null;
          const val = f ? UI.kwh(f.backup) : fo ? UI.kwh(fo.main) : '—';
          const vs = f
            ? `${f.testOut ? `<span class="badge badge-info">${L('ដកថាមពលតេស្ត', 'Test energy excluded')}</span> ` : ''}<span class="${f.over ? 'err-txt' : ''}">${f.diff === null ? '—' : UI.num(f.diff, 2) + '%'}</span> ${mbBadge(f)}`
            : fo ? 'Main' : `<span class="muted-sm">${L('រង់ចាំអំណាន', 'Waiting for readings')}</span>`;
          return `<tr><td><strong>${UI.esc(m.serial)}</strong> · ${UI.esc(m.brand || '')}</td><td class="muted-sm">${GenMeter.pointName(GenMeter.ptKey(m))}</td><td>${m.role}</td><td class="ta-r num">${val}${(f || fo)?.practice ? ` <span class="muted-sm">${L('កំណត់ត្រា ELMS', 'ELMS records')}</span>` : ''}</td><td class="ta-r">${vs}</td></tr>`;
        }).join('');
        return `<div class="sw-card"><div class="sw-card-h">${UI.esc(GenConf.regLabel(c))}</div><table class="pc-table sw-rows"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>${L('ខ្សែបណ្តាញ', 'Line')}</th><th>${L('Main / Backup បច្ចុប្បន្ន', 'Main / Backup now')}</th><th class="ta-r">${unit}</th><th class="ta-r">${L('ខុសពី Main %', 'vs Main %')}</th></tr></thead><tbody>${lines}</tbody></table></div>`;
      };
      $('#sw-list').innerHTML = `<table class="pc-table pr-edit sw-rows"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>${L('ខ្សែបណ្តាញ', 'Line')}</th><th>${L('Main / Backup បច្ចុប្បន្ន', 'Main / Backup now')}</th><th>Register</th><th></th></tr></thead><tbody>${pickRows}</tbody></table>` +
        (ms.some(x => !used(x.id)) ? `<button type="button" class="btn btn-ghost btn-sm" data-sw-add style="margin-top:8px">${UI.icon('plus')} ${L('បន្ថែមនាឡិកាស្ទង់', 'Add a meter')}</button>` : `<div class="muted-sm" style="margin-top:8px">${L('នាឡិកាស្ទង់ទាំងអស់របស់រោងចក្រនេះ ត្រូវបានជ្រើសរួចហើយ', 'All meters of this plant are already picked')}</div>`) +
        (codes.length ? `<div class="sw-step" style="margin-top:14px"><span>${L('ប្រៀបធៀបតាមលេខកូដស្រង់អំណាន', 'Compare by reading code')}</span></div>${codes.map(card).join('')}` : '');
      bd.querySelectorAll('[data-sw-m]').forEach(el => el.onchange = () => { rows[+el.dataset.swM] = { id: el.value, role: '' }; draw(); });
            bd.querySelectorAll('[data-sw-del]').forEach(el => el.onclick = () => { rows.splice(+el.dataset.swDel, 1); draw(); });
      const ad = bd.querySelector('[data-sw-add]'); if (ad) ad.onclick = () => { rows.push({ id: '', role: '' }); draw(); };
    };
    $('#sw-plant').onchange = () => { rows = [{ id: '', role: '' }]; draw(); }; draw();
    $('[data-x]').onclick = () => bd.remove();
  }

  function _plantMetersModal(p, trigger) {
    const ms = GenMeter.byPlant(p.id).sort((a, b) => (GenMeter.ptKey(a) + a.role).localeCompare(GenMeter.ptKey(b) + b.role));
    const table = UI.table([{ label: L('ខ្សែបណ្តាញ', 'Line') }, { label: 'Main / Backup' }, { label: L('លេខសេរី', 'Serial') }, { label: L('ម៉ាក', 'Brand') }, { label: 'Register' }, { label: L('ទិន្នន័យ', 'Data') }],
      ms.map(m => [GenMeter.pointName(GenMeter.ptKey(m)), m.role, `<strong>${UI.esc(m.serial)}</strong>`, UI.esc(m.brand), m.regs.map(c => GenConf.regLabel(c)).join(', '), m.data === 'HES' ? 'HES' : L('ដោយដៃ', 'Manual')]));
    const bd = UI.detailModal({ id: UI.esc(p.name), sub: i18n.t('meters'), trigger, sections: [{ title: i18n.t('meters'), html: table }] });
    const footer = bd.querySelector('.fl-modal-footer');
    footer.insertAdjacentHTML('afterbegin', `<button class="btn btn-ghost" data-sw data-need="enter:gen">${UI.icon('arrow-left-right')} ${L('ប្រៀបធៀប Main និង Backup', 'Compare Main and Backup')}</button><button class="btn btn-ghost" data-ed data-need="enter:gen">${L('កែប្រែការភ្ជាប់', 'Edit mapping')}</button>`);
    if (typeof Access !== 'undefined' && Access.apply) Access.apply(bd);
    const ed = bd.querySelector('[data-ed]'); if (p.meterOnly) ed?.remove(); else if (ed) ed.onclick = () => { bd.remove(); _plantModal(p.id); };
    const sw = bd.querySelector('[data-sw]'); if (sw) sw.onclick = () => { bd.remove(); _swapModal(p.id); };
  }

  /* ═══ Net energy by month (dispatching) ════════════════ */
  function _report() {
    const m = DataService.getMonth();
    const ms = DataService.yearMonths(m);
    const hasPlan = m.startsWith(annualPlanYear + '-');
    const rr = _filtered().map(p => hasPlan ? p : { ...p, plan: null });
    const total = (plants, months) => {
      const values = plants.flatMap(plant => months.map(month => GenReport.value(plant, month))).filter(Number.isFinite);
      return values.length ? values.reduce((sum, value) => sum + value, 0) : null;
    };
    const energy = value => value === null ? UI.noData() : UI.mwh(value) + ' <small>MWh</small>';
    const cell = (r, x) => {
      const v = GenReport.value(r, x);
      const style = v === null ? ' muted-sm' : v < 0 ? ' err-txt' : '';
      return `<span class="gr-cell${style}">${v === null ? '—' : v === 0 ? '-' : UI.kwh(v)}</span>`;
    };
    const body = rr.map(r => ({ cells: [`<span class="badge badge-neutral">${r.src}</span>`, UI.esc(r.type), `<strong>${UI.esc(r.name)}</strong>`, r.plan ? UI.kwh(r.plan) : '—']
      .concat(ms.map(x => cell(r, x))).concat([`<strong>${UI.kwh(total([r], ms))}</strong>`]) }));
    const foot = src => { const l = rr.filter(r => !src || r.src === src);
      return { cls: 'row-agg', cells: [`<strong>${src ? 'Total ' + src : 'Grand Total'}</strong>`, '', '', hasPlan ? UI.kwh(l.reduce((t, r) => t + r.plan, 0)) : '—'].concat(ms.map(x => UI.kwh(total(l, [x])))).concat([`<strong>${UI.kwh(total(l, ms))}</strong>`]) }; };
    const tot = src => total(rr.filter(r => !src || r.src === src), [m]);
    /* IPPs without the imports (Vietnam, Laos, Thailand), as on the «ថាមពលផលិត» and «ថាមពលនាំចូល» pages */
    const isImp = r => /Import|Laos/.test(r.type);
    const totT = imp => total(rr.filter(r => r.src === 'IPPs' && isImp(r) === imp), [m]);
    const ytdAll = total(rr, ms.filter(month => month <= m)), planAll = hasPlan ? rr.reduce((t, r) => t + r.plan, 0) : null;
    const year = L(UI.khDigits(m.slice(0, 4)), m.slice(0, 4));
    const missing = rr.filter(r => r.type !== 'BESS' && GenReport.value(r, m) === null).length;
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net energy dispatched') + ' · ' + UI.monthLabel(m), value: energy(tot(null)), sub: 'EDC ' + energy(tot('EDC')) + ' · IPPs ' + energy(totT(false)) + ' · ' + L('នាំចូល', 'Imports') + ' ' + energy(totT(true)) })}
          ${UI.kpi({ icon: 'activity', label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), value: energy(ytdAll), sub: hasPlan ? annualPlanLabel() + ' · ' + energy(planAll) : '', ring: planAll && ytdAll !== null && m.startsWith(annualPlanYear + '-') ? ytdAll / planAll * 100 : null, tone: 'ok' })}
          ${UI.kpi({ icon: 'clipboard', label: L('មិនទាន់មានតម្លៃ', 'No value yet'), value: missing, sub: UI.monthLabel(m) + ' · ' + L('រោងចក្រ', 'plants'), tone: missing ? 'warn' : 'ok' })}
          ${_withData(DataService.genEnergy(m).filter(r => !r.agg), m)}
        </div>` +
        UI.card({ title: L('ថាមពលបញ្ចេញសុទ្ធក្នុងប្រព័ន្ធបញ្ជូនជាតិ', 'Net energy dispatched into the national grid') + ' · ' + year + ' (kWh)',
          
          body: `<div class="gr-wrap">${UI.table([{ label: L('ប្រភព', 'Source') }, { label: L('ប្រភេទ', 'Type') }, { label: L('រោងចក្រ', 'Plant') }, { label: L('ផែនការ ', 'Plan ') + year, align: 'r' }]
            .concat(ms.map(x => ({ label: UI.monthLabel(x, true), align: 'r', cls: x === m ? 'col-hl' : '' }))).concat([{ label: L('សរុប', 'Total'), align: 'r' }]), body.concat([foot('EDC'), foot('IPPs'), foot(null)]))}</div>` }),
    };
  }
  function _msg(list, kind) {
    const c = kind === 'err' ? 'var(--c-error)' : 'var(--c-warning)';
    return `<div style="color:${c};font-size:13px;margin:6px 0;line-height:1.6">${list.map(t => UI.icon('alert-triangle', { cls: 'ic-inline' }) + ' ' + t).join('<br>')}</div>`;
  }

  function _meterModal(code, trigger) {
    const p = allSources().find(x => x.code === code);
    if (!p?.meters) { Toast.show(L('មិនទាន់មាននាឡិកាស្ទង់សម្រាប់រោងចក្រនេះ', 'No meters for this plant yet'), 'info'); return; }
    const bess = p.type === 't_bess';
    const brands = ['Landis+Gyr', 'EDMI'];
    const rows = [];
    for (let i = 0; i < p.meters; i++) {
      const pair = Math.floor(i / 2) + 1, main = i % 2 === 0;
      const offline = i >= p.meters - p.offline;
      rows.push([
        `${code}‑${main ? 'M' : 'B'}${pair}`, main ? 'Main' : 'Backup',
        `${(4100000 + code.length * 97131 + i * 1373) % 90000000}`,
        brands[(code.length + i) % 2],
        offline ? `<span class="warn-txt">${i18n.t('offline_meter')}</span>` : i18n.t('smart_meter'),
        bess ? L('សាក 1.8.0 · បញ្ចេញ 2.8.0', 'Charge 1.8.0 · Discharge 2.8.0') : 'Import 1.8.0 · Export 2.8.0',
        offline ? UI.status('manual') : UI.status('measured'),
      ]);
    }
    const table = UI.table([
      { label: i18n.t('meter') }, { label: 'Main / Backup' }, { label: i18n.t('serial') }, { label: i18n.t('brand') },
      { label: i18n.t('meter_type') }, { label: i18n.t('registers') }, { label: i18n.t('source') },
    ], rows);
    UI.detailModal({ id: UI.esc(code), sub: i18n.t('meters'), trigger, sections: [{ title: i18n.t('meters'), html: table }] });
  }

  /* ═══ 2. Main vs Backup ════════════════════════════════ */
  /* Compare: pick a plant, then pick its mapped meters as Main and Backup; a meter already picked is not offered again.
     Several comparisons can be added for one plant. */
  const mbReviewLabel = () => L('ត្រូវត្រួតពិនិត្យ', 'Needs review');
  function mbBadge(r) {
    if (r.state === 'pending') return `<span class="badge badge-neutral">${L('រង់ចាំអំណាន', 'Waiting for readings')}</span>`;
    if (r.diff === null) return `<span class="badge badge-error">${L('មិនអាចគណនា % បាន', 'Percentage unavailable')}</span>`;
    if (r.needsReview) return `<span class="badge badge-${r.over ? 'error' : 'warning'}">${mbReviewLabel()}</span>`;
    return `<span class="badge badge-success">${i18n.t('mb_state_ok')}</span>`;
  }
  function _cmpCard(m) {
    const plants = GenReport.meterPlants().filter(r => GenMeter.byPlant(r.id).length);
    if (_cmp.pid && !plants.some(r => r.id === _cmp.pid)) _cmp = { pid: '', main: '', backup: '', reg: '', done: [] };
    const ms = _cmp.pid ? GenMeter.byPlant(_cmp.pid) : [];
    const used = new Set([_cmp.main, _cmp.backup].concat(_cmp.done.flatMap(d => [d.main, d.backup])).filter(Boolean));
    const free = ms.filter(x => !used.has(x.id));
    const mn = GenMeter.find(_cmp.main), bk = GenMeter.find(_cmp.backup);
    const regs = mn && bk ? (mn.regs || []).filter(c => (bk.regs || []).includes(c)) : [];
    if (_cmp.reg && !regs.includes(_cmp.reg)) _cmp.reg = '';
    const chip = (x, k) => x ? `<span class="cmp-chip"><strong>${UI.esc(x.serial)}</strong> <span class="muted-sm">${UI.esc(x.brand || '')} · ${x.role || '—'}</span><button type="button" class="cmp-x" data-cmp-clear="${k}" title="${L('ដកចេញ', 'Remove')}">✕</button></span>`
      : `<span class="cmp-chip cmp-empty">${L('ជ្រើសពីបញ្ជីខាងក្រោម', 'Pick from the list below')}</span>`;
    const avail = !_cmp.pid ? '' : free.length ? UI.table([{ label: L('នាឡិកាស្ទង់', 'Meter') }, { label: L('ខ្សែបណ្តាញ', 'Line') }, { label: 'Main / Backup' }, { label: L('លេខកូដស្រង់អំណាន', 'Reading codes') }, { label: L('ទិន្នន័យ', 'Data') }, { label: '' }],
        free.map(x => [`<strong>${UI.esc(x.serial)}</strong> <span class="muted-sm">${UI.esc(x.brand || '')}</span>`, x.point ? GenMeter.pointName(GenMeter.ptKey(x)) : '—', x.role || '—', (x.regs || []).map(c => GenConf.regLabel(c)).join(', ') || '—', x.data === 'HES' ? 'HES' : x.data === 'manual' ? L('ដោយដៃ', 'Manual') : '—',
          `<span style="white-space:nowrap">${_cmp.main ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-cmp-pick="main" data-id="${x.id}">${L('ជ្រើសជា Main', 'Set as Main')}</button>`} ${_cmp.backup ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-cmp-pick="backup" data-id="${x.id}">${L('ជ្រើសជា Backup', 'Set as Backup')}</button>`}</span>`]))
      : `<div class="muted-sm">${L('នាឡិកាស្ទង់ទាំងអស់របស់រោងចក្រនេះ ត្រូវបានជ្រើសរួចហើយ', 'All meters of this plant are already picked')}</div>`;
    const res = _cmp.done.length ? UI.table([{ label: 'Main' }, { label: 'Backup' }, { label: L('លេខកូដ', 'Code') }, { label: i18n.t('main_kwh'), align: 'r' }, { label: i18n.t('backup_kwh'), align: 'r' }, { label: i18n.t('diff_pct'), align: 'r' }, { label: L('គម្លាត kWh', 'Gap kWh'), align: 'r' }, { label: i18n.t('status') }, { label: '' }],
        _cmp.done.map((d, i) => { const a = GenMeter.find(d.main), c = GenMeter.find(d.backup); if (!a || !c) return null; const f = DataService.compareMainBackup(m, a, c, d.reg); if (!f) return null;
          return [UI.esc(a.serial), UI.esc(c.serial), UI.esc(GenConf.regLabel(d.reg)), UI.kwh(f.main), UI.kwh(f.backup), `<span class="${f.over ? 'err-txt' : ''}">${UI.num(f.diff, 2)}%</span>`, UI.kwh(f.gap),
            mbBadge(f),
            `<button type="button" class="btn btn-ghost btn-sm" data-cmp-del="${i}" title="${L('ដកចេញ', 'Remove')}">✕</button>`]; }).filter(Boolean)) : '';
    return `<div class="cmp-bar">
          <div class="form-group"><label class="form-label">${L('រោងចក្រ', 'Plant')} <span class="req">*</span></label><select class="form-input" id="cmp-plant"><option value="">—</option>${plants.map(r => `<option value="${r.id}"${r.id === _cmp.pid ? ' selected' : ''}>${UI.esc(r.name)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">Main <span class="req">*</span></label>${_cmp.pid ? chip(mn, 'main') : '<span class="cmp-chip cmp-empty">—</span>'}</div>
          <div class="form-group"><label class="form-label">Backup <span class="req">*</span></label>${_cmp.pid ? chip(bk, 'backup') : '<span class="cmp-chip cmp-empty">—</span>'}</div>
          <div class="form-group"><label class="form-label">${L('លេខកូដស្រង់អំណាន', 'Reading code')} <span class="req">*</span></label><div class="cmp-go"><select class="form-input" id="cmp-reg"${regs.length ? '' : ' disabled'}><option value="">—</option>${regs.map(c => `<option value="${c}"${c === _cmp.reg ? ' selected' : ''}>${UI.esc(GenConf.regLabel(c))}</option>`).join('')}</select>
            <button type="button" class="btn btn-primary btn-sm" id="cmp-run"${mn && bk && _cmp.reg ? '' : ' disabled'}>${L('ប្រៀបធៀប', 'Compare')}</button></div></div>
        </div>
        ${_cmp.pid ? `<div class="muted-sm" style="margin:10px 0 6px">${L('នាឡិកាស្ទង់ដែលភ្ជាប់នឹងរោងចក្រនេះ (មិនទាន់ជ្រើស)', 'Meters mapped to this plant (not picked yet)')}</div>${avail}` : `<div class="muted-sm" style="margin-top:8px">${L('ជ្រើសរោងចក្រ ដើម្បីមើលនាឡិកាស្ទង់ដែលភ្ជាប់ ហើយជ្រើស Main និង Backup ដើម្បីប្រៀបធៀប', 'Choose a plant to see its mapped meters, then pick the Main and the Backup to compare')}</div>`}
        ${res ? `<div class="muted-sm" style="margin:14px 0 6px">${L('លទ្ធផលប្រៀបធៀប', 'Results')}</div>${res}` : ''}`;
  }
  /* «Compare Main and Backup» opens as a popup */
  function _cmpModal(m) {
    _cmp = { pid: '', main: '', backup: '', reg: '', done: [] };
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide cmp-modal">
      <div class="modal-header"><div class="modal-title">${L('ប្រៀបធៀប Main និង Backup', 'Compare Main and Backup')} · ${UI.monthLabel(m)}</div></div>
      <div class="modal-body" id="cmp-body"></div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $b = bd.querySelector('#cmp-body');
    const draw = () => {
      $b.innerHTML = _cmpCard(m);
      const cp = $b.querySelector('#cmp-plant'); if (cp) cp.onchange = () => { _cmp = { pid: cp.value, main: '', backup: '', reg: '', done: [] }; draw(); };
      const cr = $b.querySelector('#cmp-reg'); if (cr) cr.onchange = () => { _cmp.reg = cr.value; draw(); };
      $b.querySelectorAll('[data-cmp-pick]').forEach(b => b.onclick = () => { _cmp[b.dataset.cmpPick] = b.dataset.id; draw(); });
      $b.querySelectorAll('[data-cmp-clear]').forEach(b => b.onclick = () => { _cmp[b.dataset.cmpClear] = ''; _cmp.reg = ''; draw(); });
      $b.querySelectorAll('[data-cmp-del]').forEach(b => b.onclick = () => { _cmp.done.splice(+b.dataset.cmpDel, 1); draw(); });
      const run = $b.querySelector('#cmp-run'); if (run) run.onclick = () => { _cmp.done.push({ main: _cmp.main, backup: _cmp.backup, reg: _cmp.reg }); _cmp.main = ''; _cmp.backup = ''; _cmp.reg = ''; draw(); };
    };
    draw();
    bd.querySelector('[data-x]').onclick = () => bd.remove();
  }
  function openComparisonAlert() {
    _mbFilter = 'alerts';
    Router.go('/gen/main-backup');
  }

  function _mainBackup() {
    const m = DataService.getMonth();
    const all = DataService.mainBackup(m, true);
    const limit = SetupData.thresholds().find(t => t.key === 'gen_mb').pct;
    const alerts = all.filter(r => r.raise);
    const review = all.filter(r => r.needsReview);
    const compared = all.filter(r => r.state !== 'pending');
    const list = { all, alerts, review, compared }[_mbFilter];
    const reviewLabel = mbReviewLabel();
    const comparedLabel = L('បានប្រៀបធៀប', 'Compared');
    const empty = {
      alerts: L('គ្មានការជូនដំណឹងខែនេះ', 'No alerts this month'),
      review: L('គ្មានគូរង់ចាំការត្រួតពិនិត្យ', 'No pairs awaiting review'),
      compared: L('មិនទាន់មានអំណានគ្រប់សម្រាប់ប្រៀបធៀបខែនេះ', 'No complete recorded meter pairs this month'),
    };

    const energy = (value, r) => value == null ? UI.kwh(value) : `${UI.kwh(value)} <span class="muted-sm">${r.reactive ? 'kVarh' : 'kWh'}</span>`;
    const rows = list.sort((a, b) => (b.gap || 0) - (a.gap || 0)).map(r => ({
      cls: r.raise ? 'row-alert' : '',
      attrs: `data-srch-item="${UI.esc([r.plantName, r.pair, r.line, r.reg].filter(Boolean).join(' · '))}"`,
      cells: [
        r.plantName ? `<strong>${UI.esc(r.plantName)}</strong>` : _pname(r.plant),
        UI.esc(r.pair) + (r.line ? `<div class="muted-sm">${UI.esc(r.line)}</div>` : ''), r.reg,
        r.practice ? `<span class="badge badge-neutral">${L('កំណត់ត្រា ELMS', 'ELMS records')}</span>` : UI.status(r.status),
        energy(r.main, r), energy(r.backup, r),
        `<span class="${r.over ? 'err-txt' : ''}">${r.diff == null ? '—' : UI.num(r.diff, 2) + '%'}</span>`, energy(r.gap, r),
        mbBadge(r),
      ],
    }));
    return {
      actions: `<button class="btn btn-primary btn-sm" id="mb-swap">${UI.icon('arrow-left-right')} ${L('ប្រៀបធៀប Main និង Backup', 'Compare Main and Backup')}</button>`,
      html: `<div class="kpi-grid" id="mb-summary">
          ${UI.kpi({ icon: 'sliders', label: i18n.t('alert_threshold'), value: limit + '%', sub: L('Main ធៀប Backup តាម Register', 'Main vs Backup per register') })}
          ${UI.kpi({ icon: 'alert-triangle', label: i18n.t('alerts'), value: alerts.length, sub: L('គម្លាតលើសកម្រិត ' + limit + '%', 'Difference above ' + limit + '%'), tone: alerts.length ? 'warn' : '', filter: 'alerts' })}
          ${UI.kpi({ icon: 'clipboard', label: reviewLabel, value: review.length, sub: L('គម្លាតដាច់ខាត', 'Absolute difference') + ' ≥ ' + limit + '%', tone: review.length ? 'warn' : '', filter: 'review' })}
          ${UI.kpi({ icon: 'check-circle', label: comparedLabel, value: compared.length, sub: L('ក្នុងចំណោម ' + all.length + ' គូតាម Register', 'Of ' + all.length + ' register pairs'), filter: 'compared' })}
        </div>` +
        UI.card({
          title: i18n.t('pg_gen_mb'),
          sub: _mbFilter === 'compared' ? comparedLabel : '',
          right: `<div class="view-switcher mb-filters" role="group" aria-label="${i18n.t('status')}">
            ${[['review', reviewLabel + ' (' + review.length + ')'], ['alerts', i18n.t('alerts')], ['all', i18n.t('all')]]
              .map(([key, label]) => `<button type="button" class="view-btn${_mbFilter === key ? ' active' : ''}" data-f="${key}" aria-pressed="${_mbFilter === key}">${label}</button>`).join('')}
          </div>`,
          body: UI.table([
            { label: i18n.t('plant') }, { label: 'Main / Backup' }, { label: i18n.t('register') }, { label: i18n.t('source') },
            { label: 'Main', align: 'r' }, { label: 'Backup', align: 'r' }, { label: i18n.t('diff_pct'), align: 'r' },
            { label: L('គម្លាត', 'Gap'), align: 'r' }, { label: i18n.t('status') },
          ], rows, { empty: empty[_mbFilter] || i18n.t('no_data') }),
          cls: 'pin-list mb-md mb-comparison',
        }),
      bind($c) {
        const sb = $c.querySelector('#mb-swap'); if (sb) sb.onclick = () => _swapModal('', true);
        $c.querySelectorAll('.mb-filters [data-f]').forEach(b => b.onclick = () => {
          if (_mbFilter === b.dataset.f) return;
          _mbFilter = b.dataset.f;
          Router.reload();
          $c.querySelector('.mb-filters .active')?.focus({ preventScroll: true });
        });
        UI.bindKpiFilters($c.querySelector('#mb-summary'), _mbFilter, key => { _mbFilter = key || 'all'; Router.reload(); });
      },
    };
  }

  /* ═══ 3. Test period & COD ════════════════════════════ */
  function _testCod() {
    const m = DataService.getMonth();
    const extra = Storage.get('test_extra') || [];
    const tests = DataService.TEST_PERIODS.concat(extra);

    const testRows = tests.map(t => {
      const inMonth = t.start.slice(0, 7) <= m && t.end.slice(0, 7) >= m;
      return { cls: inMonth ? 'row-hl' : '', cells: [
        t.id, `<strong>${t.plant}</strong>`, i18n.t(t.reason) + (t.meters && t.meters.length ? `<div class="muted-sm">${t.meters.map(UI.esc).join(', ')}</div>` : ''), t.start, t.end, UI.kwh(t.kwh),
        inMonth ? `<span class="badge badge-warning">${UI.monthLabel(m)}</span>` : '',
      ] };
    });

    const today = _monthEnd(m);
    const stRows = _filtered().map(r => {
      const ps = _periods(r.name);
      const now = _statusAt(r.name, today);
      const chain = _withEnds(ps).map(e => `<span style="white-space:nowrap">${_stBadge(e.st)} <span class="muted-sm">${e.from} – ${e.to || L('បច្ចុប្បន្ន', 'now')}${e.planned ? ' · ' + i18n.t('st_planned') : ''}</span></span>`).join('<br>');
      return { cls: ps.length ? 'row-hl' : '', cells: [
        `<strong>${UI.esc(r.name)}</strong>`, UI.esc(r.type), now ? _stBadge(now.st) : `<span class="muted-sm">${L('មិនទាន់កំណត់', 'Not set')}</span>`, chain || '<span class="muted-sm">—</span>',
        GenReport.value(r, m) === null ? '<span class="muted-sm">—</span>' : UI.kwh(GenReport.value(r, m)),
        `<button type="button" class="btn btn-ghost btn-sm" data-st-plant="${UI.esc(r.id)}" data-need="enter:gen" aria-haspopup="dialog">${UI.icon('edit', { cls: 'ic-inline' })} ${L('គ្រប់គ្រង', 'Manage')}</button>`,
      ] };
    }).sort((a, b) => (b.cls ? 1 : 0) - (a.cls ? 1 : 0));

    return {
      html:
        UI.card({ title: i18n.t('st_title'),
          body: UI.table([
            { label: L('រោងចក្រ', 'Plant') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('st_now') + ' · ' + UI.monthLabel(m) }, { label: i18n.t('st_history') },
            { label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net energy') + ' · ' + UI.monthLabel(m) + ' (kWh)', align: 'r' }, { label: '' },
          ], stRows), cls: 'pin-list mb-md' }) +
        UI.card({ title: i18n.t('test_periods'),
          body: UI.table([
            { label: 'ID' }, { label: i18n.t('plant') }, { label: i18n.t('test_reason') }, { label: i18n.t('start') }, { label: i18n.t('end') },
            { label: i18n.t('test_energy') + ' (kWh)', align: 'r' }, { label: '' },
          ], testRows) }),
      bind($c) {
        $c.querySelectorAll('[data-st-plant]').forEach(button => button.onclick = () => {
          const plant = GenReport.find(button.dataset.stPlant);
          if (plant) _plantStatusDialog(plant, button, true);
        });
      },
    };
  }


  /* ── Readings at a point in time (test start/end, COD day) ──
     Test: readings of both meters of each pair (Main and Backup) on the lines tested; each meter's test energy is kept,
     so Main vs Backup leaves the test out on both. A takes out the test energy of the Main (of the Backup when the Main is
     the meter under test). Energy = (end − start) × multiplier; kWh as Export − Import, kVarh per code. */
  function _kwhCodes(x) { return (x.regs || []).filter(c => _unitOf(c) === 'kWh'); }
  /* every reading code of the meter, kWh and kVar, in the order of the settings */
  function _unitOf(c) { const r = GenConf.reg(c); return r ? r.unit : (/^[12]\./.test(c) ? 'kWh' : 'kVar'); }
  function _allCodes(x) { const order = GenConf.regs().map(r => r.code); return (x.regs || []).slice().sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)); }
  function _codeSign(c) { const r = GenConf.reg(c), n = (r && r.note) || ''; return /import/i.test(n) || (!/export/i.test(n) && /^1\./.test(c)) ? -1 : 1; }
  function _energyMeters(plant, tested) {
    const all = plant ? GenMeter.byPlant(plant.id) : [];
    return all.filter(x => x.role === 'Main').map(x => {
      if (!(tested || []).includes(x.id)) return { m: x, forA: true };
      const b = all.find(y => y.role === 'Backup' && GenMeter.ptKey(y) === GenMeter.ptKey(x) && !(tested || []).includes(y.id));
      return b ? { m: b, viaBackup: x, forA: true } : { m: x, noBackup: true, forA: true };
    });
  }
  /* the Main of each line picked, and a Backup only when it is picked; forA marks the meter whose test energy is taken out of A
     (the Main; for a meter test of the Main, its Backup when that Backup is picked) */
  function _pairMeters(plant, tested, lines, picked) {
    const all = plant ? GenMeter.byPlant(plant.id).filter(x => lines.has(GenMeter.ptKey(x))) : [];
    const out = [];
    [...lines].forEach(k => {
      const at = all.filter(x => GenMeter.ptKey(x) === k), main = at.find(x => x.role === 'Main');
      const bk = at.find(x => x.role === 'Backup' && (picked || []).includes(x.id));
      const useB = main && bk && (tested || []).includes(main.id);
      if (main) out.push({ m: main, forA: !useB });
      if (bk) out.push({ m: bk, forA: !!useB || !main });
    });
    return out;
  }
  function _readTable(list, two, keep) {
    if (!list.length) return `<div class="muted-sm">${L('រោងចក្រនេះមិនទាន់មាននាឡិកាស្ទង់ Main ក្នុង ELMS ទេ', 'This plant has no Main meter in ELMS yet')}</div>`;
    const step = x => 10 ** -(Number(x.dec) || 0);
    const rows = list.flatMap(o => _allCodes(o.m).map(c => { const k = o.m.id + '|' + c, r = GenConf.reg(c), v = (keep || {})[k] || {};
      const decimals = Number(o.m.dec) || 0;
      const placeholder = '0'.repeat(Number(o.m.digits) || 1) + (decimals ? '.' + '0'.repeat(decimals) : '');
      const readingAttributes = two ? `type="number" min="0" step="${step(o.m)}"`
        : `type="text" inputmode="${decimals ? 'decimal' : 'numeric'}" placeholder="${placeholder}" aria-describedby="cod-reading-error-${UI.esc(k)}"`;
      return `<tr><td>${UI.esc(o.m.serial)} <span class="muted-sm">· ${o.m.line ? UI.esc(o.m.line) + ' · ' : ''}${o.m.role}${o.viaBackup ? ' · ' + L('ជំនួស Main កំពុងតេស្ត', 'instead of the Main under test') : ''}${o.noBackup ? ' · ' + L('គ្មាន Backup', 'no Backup') : ''}</span></td>
        <td>${UI.esc(c)}${r && r.note ? ` <span class="muted-sm">${UI.esc(r.note)}</span>` : ''}</td>
        <td><input class="form-input" ${readingAttributes} data-rd-a="${k}" value="${v.a === undefined ? '' : v.a}">${two ? '' : `<div class="err-txt muted-sm" id="cod-reading-error-${UI.esc(k)}" role="status"></div>`}</td>
        ${two ? `<td><input class="form-input" type="number" min="0" step="${step(o.m)}" data-rd-b="${k}" value="${v.b === undefined ? '' : v.b}"></td><td class="num" data-rd-e="${k}">—</td><td class="muted-sm">${_unitOf(c) === 'kVar' ? 'kVarh' : 'kWh'}</td>` : ''}</tr>`; }));
    return `<table class="pc-table pr-edit rd-rows"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>${L('លេខកូដស្រង់អំណាន', 'Reading code')}</th>
      <th>${two ? L('អំណានពេលចាប់ផ្តើម', 'Reading at start') : L('អំណាននៅថ្ងៃ COD', 'Reading on the COD day')} <span class="req">*</span></th>
      ${two ? `<th>${L('អំណានពេលបញ្ចប់', 'Reading at end')} <span class="req">*</span></th><th class="num">${L('ថាមពល', 'Energy')}</th><th></th>` : ''}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
  }
  function _codReadingError(value, meter, editing = false) {
    const digits = Number(meter.digits), decimals = Number(meter.dec) || 0;
    const [whole, fraction = ''] = value.split('.');
    if (!/^\d+(?:\.\d*)?$/.test(value) || !Number.isFinite(Number(value)) || (!editing && value.endsWith('.'))) {
      return L('អំណានត្រូវជាលេខមិនអវិជ្ជមាន', 'Enter a non-negative reading');
    }
    if (digits > 0 && whole.length > digits) return L('ខ្ទង់អំណានអតិបរមា ', 'Maximum reading digits: ') + digits;
    if (fraction.length > decimals || (!decimals && value.includes('.'))) {
      return L('ខ្ទង់ទសភាគអតិបរមា ', 'Maximum decimal places: ') + decimals;
    }
    return '';
  }

  function _limitCodReading(input, meter) {
    const feedback = input.nextElementSibling;
    let previous = input.value;
    let selection = [previous.length, previous.length];
    const showError = message => {
      feedback.textContent = message;
      input.setCustomValidity(message);
      input.classList.toggle('is-invalid', !!message);
      input.setAttribute('aria-invalid', String(!!message));
    };
    input.addEventListener('beforeinput', () => { selection = [input.selectionStart, input.selectionEnd]; });
    input.addEventListener('input', () => {
      const error = input.value ? _codReadingError(input.value, meter, true) : '';
      if (error) {
        input.value = previous;
        input.setSelectionRange(...selection);
      } else {
        previous = input.value;
      }
      showError(error);
    });
    input.addEventListener('blur', () => {
      if (input.value && !input.validity.customError) showError(_codReadingError(input.value, meter));
    });
  }

  /* reads the table; returns { vals, kwh, errs } */
  function _readCollect(root, list, two) {
    const vals = {}, errs = [], kvar = {}, byMeter = {}; let full = true, exp = 0, imp = 0, hasExp = false;
    list.forEach(o => _allCodes(o.m).forEach(c => {
      const k = o.m.id + '|' + c, ia = root.querySelector(`[data-rd-a="${k}"]`), ib = root.querySelector(`[data-rd-b="${k}"]`);
      const a = ia ? ia.value.trim() : '', b = ib ? ib.value.trim() : '';
      vals[k] = two ? { a, b } : { a };
      const lim = GenMeter.rollover(o.m.digits, o.m.dec);
      if (!two && ia?.validity.customError) {
        errs.push(o.m.serial + ' · ' + c + '៖ ' + ia.validationMessage);
        return;
      }
      if (a === '' || (two && b === '')) { full = false; return; }
      if (!two) {
        const error = _codReadingError(a, o.m);
        if (error) errs.push(o.m.serial + ' · ' + c + '៖ ' + error);
        return;
      }
      if (+a < 0 || (two && +b < 0) || (lim !== null && (+a > lim || (two && +b > lim)))) { errs.push(o.m.serial + ' · ' + c + '៖ ' + L('អំណានលើសខ្ទង់អំណាន', 'reading beyond the reading digits')); return; }
      if (two) { let d = +b - +a; if (d < 0 && lim !== null) d += lim + Math.pow(10, -(o.m.dec || 0)); const q = d * (o.m.mult || 1), e = _unitOf(c) === 'kVar' ? q : q * _codeSign(c); (byMeter[o.m.id] = byMeter[o.m.id] || {})[c] = Math.round(q); if (o.forA) { if (_unitOf(c) === 'kVar') kvar[c] = (kvar[c] || 0) + q; else if (_codeSign(c) > 0) { exp += q; hasExp = true; } else imp += q; }
        const td = root.querySelector(`[data-rd-e="${k}"]`); if (td) { td.textContent = UI.num(q, 0); td.title = `(${b} − ${a}) × ${o.m.mult || 1}`; } }
    }));
    if (!full) errs.unshift(two ? L('ត្រូវបញ្ចូលអំណានពេលចាប់ផ្តើម និងពេលបញ្ចប់ គ្រប់ជួរ', 'Enter the start and end reading in every row') : L('ត្រូវបញ្ចូលអំណាននៅថ្ងៃ COD គ្រប់ជួរ', 'Enter the reading on the COD day in every row'));
    Object.keys(kvar).forEach(c => kvar[c] = Math.round(kvar[c]));
    /* kWh: Export − Import when the meter has an Export code; with Import codes only, the energy measured on them */
    const kwh = hasExp ? exp - imp : imp;
    return { vals, kwh: Math.round(kwh), kvar, byMeter, full, errs };
  }
  function _testTimePicker(id, label) {
    const options = count => Array.from({ length: count }, (_, i) => {
      const value = String(i).padStart(2, '0');
      return `<option value="${value}">${value}</option>`;
    }).join('');
    return `<div class="test-time-picker">
      <input type="hidden" id="${id}">
      <button type="button" class="form-input test-time-trigger" popovertarget="${id}-picker" aria-label="${UI.esc(label)}">
        ${UI.icon('clock')} <span data-time-value>${L('ជ្រើសម៉ោង', 'Select time')}</span> ${UI.icon('chevron-down')}
      </button>
      <div id="${id}-picker" class="test-time-popover" popover="auto" role="group" aria-label="${UI.esc(label)}">
        <div class="test-time-parts">
          <label class="form-label">${L('ម៉ោង', 'Hour')}<select class="form-input" data-time-hour data-ss-off autofocus>${options(24)}</select></label>
          <label class="form-label">${L('នាទី', 'Minute')}<select class="form-input" data-time-minute data-ss-off>${options(60)}</select></label>
        </div>
        <div class="test-time-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-time-clear>${i18n.t('sr_clear')}</button>
          <button type="button" class="btn btn-primary btn-sm" data-time-apply>${L('ជ្រើស', 'Apply')}</button>
        </div>
      </div>
    </div>`;
  }

  function _bindTestTimePickers(root) {
    root.querySelectorAll('.test-time-picker').forEach(picker => {
      const input = picker.querySelector('input');
      const trigger = picker.querySelector('.test-time-trigger');
      const popover = picker.querySelector('[popover]');
      const hour = popover.querySelector('[data-time-hour]');
      const minute = popover.querySelector('[data-time-minute]');
      const clear = popover.querySelector('[data-time-clear]');
      const label = trigger.getAttribute('aria-label');
      popover.addEventListener('beforetoggle', event => {
        if (event.newState !== 'open') return;
        const [hours, minutes] = (input.value || '00:00').split(':');
        hour.value = hours;
        minute.value = minutes;
        clear.disabled = !input.value;
      });
      popover.addEventListener('toggle', event => {
        if (event.newState !== 'open') return;
        const { top, bottom, right } = trigger.getBoundingClientRect();
        const { offsetWidth, offsetHeight } = popover;
        popover.style.left = Math.max(8, Math.min(right - offsetWidth, window.innerWidth - offsetWidth - 8)) + 'px';
        popover.style.top = Math.max(8, bottom + offsetHeight + 6 <= window.innerHeight - 8
          ? bottom + 6 : top - offsetHeight - 6) + 'px';
      });
      const setValue = value => {
        input.value = value;
        trigger.querySelector('[data-time-value]').textContent = value || L('ជ្រើសម៉ោង', 'Select time');
        trigger.setAttribute('aria-label', value ? label + ' · ' + value : label);
        popover.hidePopover();
        trigger.focus({ preventScroll: true });
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };
      clear.onclick = () => setValue('');
      popover.querySelector('[data-time-apply]').onclick = () => setValue(hour.value + ':' + minute.value);
    });
  }

  function _testPeriodForm(bd, plant, onSave, saveButton) {
    const plantCode = GenReport.METER_CODE[plant.name] || plant.code || plant.name;
    bd.querySelector('[data-test-fields]').innerHTML = `
        <div class="form-group"><label class="form-label">${i18n.t('test_reason')} <span class="req">*</span></label>
          <select class="form-input" id="tp-reason"><option value="">—</option><option value="test_machine">${i18n.t('test_machine')}</option><option value="test_meter">${i18n.t('test_meter')}</option></select></div>
        <div id="tp-meters"></div>
        <div class="form-group"><label class="form-label">${i18n.t('start')} <span class="req">*</span></label>
          <div class="tp-dt"><input class="form-input" id="tp-sd" type="date" aria-label="${L('ថ្ងៃចាប់ផ្ដើម', 'Start date')}">${_testTimePicker('tp-st', L('ម៉ោងចាប់ផ្ដើម', 'Start time'))}</div></div>
        <div class="form-group"><label class="form-label">${i18n.t('end')} <span class="req">*</span></label>
          <div class="tp-dt"><input class="form-input" id="tp-ed" type="date" aria-label="${L('ថ្ងៃបញ្ចប់', 'End date')}">${_testTimePicker('tp-et', L('ម៉ោងបញ្ចប់', 'End time'))}</div></div>
        <div class="tp-dur" id="tp-dur"></div>
        <div class="form-group" id="tp-rd-wrap" hidden><label class="form-label">${L('អំណាននៅពេលចាប់ផ្តើម និងពេលបញ្ចប់តេស្ត', 'Readings at the start and end of the test')}</label>
          
          <div id="tp-reads"></div><div class="tp-dur" id="tp-kwh" style="margin-top:8px"></div></div>
        <div id="tp-err" role="status"></div>`;
    const val = k => bd.querySelector('#tp-' + k).value;
    const dt = w => val(w + 'd') && val(w + 't') ? val(w + 'd') + ' ' + val(w + 't') : '';
    const dur = () => {
      const s0 = dt('s'), e0 = dt('e'), $d = bd.querySelector('#tp-dur');
      if (!s0 || !e0) { $d.textContent = ''; return; }
      const h = (new Date(e0.replace(' ', 'T')) - new Date(s0.replace(' ', 'T'))) / 36e5;
      $d.innerHTML = h > 0 ? `${UI.icon('clock', { cls: 'ic-inline' })} ${L('រយៈពេល', 'Duration')}: <strong>${h >= 24 ? UI.num(h / 24, 1) + ' ' + L('ថ្ងៃ', 'days') : UI.num(h, h % 1 ? 1 : 0) + ' ' + L('ម៉ោង', 'hours')}</strong>` : '';
    };
    _bindTestTimePickers(bd);
    bd.querySelectorAll('.tp-dt input').forEach(i => i.addEventListener('input', dur)); dur();
    /* meter test: 1 plant → 2 meter(s) mapped to it → add more; a meter already in a row is not offered again */
    let mrows = [''];
    let drawM = () => {
      const $m = bd.querySelector('#tp-meters');
      const req = ' <span class="req">*</span>';
      const ms = GenMeter.byPlant(plant.id);
      if (!ms.length) { $m.innerHTML = `<div class="form-group"><label class="form-label">${L('នាឡិកាស្ទង់ដែលតេស្ត', 'Meters tested')}${req}</label><div class="muted-sm">${L('រោងចក្រនេះមិនទាន់មាននាឡិកាស្ទង់ភ្ជាប់ទេ៖ ភ្ជាប់ក្នុងទម្រង់រោងចក្រសិន', 'This plant has no mapped meter yet: map it in the plant form first')}</div></div>`; return; }
      mrows = mrows.filter(id => !id || ms.some(x => x.id === id)); if (!mrows.length) mrows = [''];
      $m.innerHTML = `<div class="form-group"><label class="form-label">${L('នាឡិកាស្ទង់ដែលតេស្ត', 'Meters tested')}${req}</label>
        <table class="pc-table pr-edit tp-rows"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>${L('ខ្សែបណ្តាញ', 'Line')}</th><th>Main / Backup</th><th></th></tr></thead><tbody>` +
        mrows.map((id, i) => { const x = GenMeter.find(id);
          return `<tr><td><select class="form-input" data-tp-m="${i}"><option value="">—</option>${ms.filter(o => o.id === id || !mrows.includes(o.id)).map(o => `<option value="${o.id}"${o.id === id ? ' selected' : ''}>${UI.esc(GenMeter.label(o))}</option>`).join('')}</select></td>
            <td class="muted-sm">${x && x.point ? GenMeter.pointName(GenMeter.ptKey(x)) : '—'}</td><td>${x ? x.role || '—' : '—'}</td>
            <td>${mrows.length > 1 ? `<button type="button" class="btn btn-ghost btn-sm pc-del" data-tp-del="${i}">✕</button>` : ''}</td></tr>`; }).join('') + '</tbody></table>' +
        (ms.some(o => !mrows.includes(o.id)) ? `<button type="button" class="btn btn-ghost btn-sm" data-tp-add style="margin-top:8px">${UI.icon('plus')} ${L('បន្ថែមនាឡិកាស្ទង់', 'Add a meter')}</button>` : `<div class="muted-sm" style="margin-top:8px">${L('នាឡិកាស្ទង់ទាំងអស់របស់រោងចក្រនេះ ត្រូវបានជ្រើសរួចហើយ', 'All meters of this plant are already picked')}</div>`) + '</div>';
      $m.querySelectorAll('[data-tp-m]').forEach(el => el.onchange = () => { mrows[+el.dataset.tpM] = el.value; drawM(); });
      $m.querySelectorAll('[data-tp-del]').forEach(el => el.onclick = () => { mrows.splice(+el.dataset.tpDel, 1); drawM(); });
      const a = $m.querySelector('[data-tp-add]'); if (a) a.onclick = () => { mrows.push(''); drawM(); };
    };
    let rkeep = {}, rlist = [];
    const calcR = () => { const r = _readCollect(bd, rlist, true); rkeep = r.vals;
      bd.querySelector('#tp-kwh').innerHTML = r.full && !r.errs.length ? `${L('ថាមពលតេស្ត', 'Test energy')}: <strong>${UI.kwh(r.kwh)} kWh</strong>${Object.keys(r.kvar).map(c => ` · ${UI.esc(c)} <strong>${UI.kwh(r.kvar[c])} kVarh</strong>`).join('')} · ${L('ដកចេញពីថាមពលចេញ', 'taken out of energy out')}` : '';
      return r; };
    const drawR = () => { const $w = bd.querySelector('#tp-rd-wrap');
      /* shown only once meters are picked: the Main on the lines of those meters */
      const picked = mrows.filter(Boolean).map(id => GenMeter.find(id)).filter(Boolean), lines = new Set(picked.map(GenMeter.ptKey));
      if (!lines.size) { $w.hidden = true; rlist = []; bd.querySelector('#tp-reads').innerHTML = ''; return; }
      rlist = _pairMeters(plant, val('reason') === 'test_meter' ? mrows.filter(Boolean) : [], lines, mrows.filter(Boolean));
      $w.hidden = false; bd.querySelector('#tp-reads').innerHTML = _readTable(rlist, true, rkeep);
      bd.querySelectorAll('#tp-reads input').forEach(i => i.addEventListener('input', calcR)); calcR(); };
    const drawM0 = drawM; drawM = () => { drawM0(); drawR(); };
    bd.querySelector('#tp-reason').addEventListener('change', drawM); drawM();
    saveButton.onclick = () => {
      const s0 = dt('s'), e0 = dt('e'), e = [];
      if (!val('reason')) e.push(L('ត្រូវជ្រើសមូលហេតុ', 'Choose the reason'));
      if (!mrows.some(Boolean)) e.push(L('ត្រូវជ្រើសនាឡិកាស្ទង់ដែលតេស្តយ៉ាងតិចមួយ', 'Choose at least one meter tested'));
      if (mrows.length > 1 && mrows.some(id => !id)) e.push(L('ជួរនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
      if (!s0 || !e0) e.push(L('ត្រូវបញ្ចូលថ្ងៃ និងម៉ោង ចាប់ផ្តើម និងបញ្ចប់', 'Enter the start and end date and time'));
      else if (e0 <= s0) e.push(L('ពេលបញ្ចប់ត្រូវនៅក្រោយពេលចាប់ផ្តើម', 'The end must be after the start'));
      const rd = calcR();
      if (mrows.some(Boolean)) { if (!rlist.length) e.push(L('រោងចក្រនេះត្រូវមាននាឡិកាស្ទង់ Main ដើម្បីគណនាថាមពលតេស្ត', 'The plant needs a Main meter to work out the test energy')); else e.push(...rd.errs); }
      if (e.length) { bd.querySelector('#tp-err').innerHTML = _msg(e, 'err'); return; }
      const extra = Storage.get('test_extra') || [];
      const t = { id: 'TP‑' + String(5 + extra.length).padStart(2, '0'), plant: plantCode, reason: bd.querySelector('#tp-reason').value,
        start: s0, end: e0, kwh: rd.kwh, kvar: rd.kvar, byMeter: rd.byMeter, reads: rd.vals, meters: mrows.filter(Boolean).map(id => (GenMeter.find(id) || {}).serial).filter(Boolean) };
      extra.push(t); Storage.set('test_extra', extra);
      DataService.logAudit(i18n.t('test_periods'), t.plant, t.start + ' → ' + t.end + (t.meters.length ? ' · ' + t.meters.join(', ') : ''));
      Toast.show(i18n.t('saved_ok'), 'success'); onSave();
    };
  }

  /* ═══ 5. Monthly energy out (A) ═══════════════════════ */
  /* A goes to level L1 by itself once the month's data is in: no reading waiting and no plant without a value */
  function _handover(m) {
    const waiting = new Set(SetupData.manualRows(m).filter(r => r.dept === 'gen' && r.waiting).map(r => String(r.key).split('|').slice(0, 3).join('|'))).size;
    const missing = DataService.genEnergy(m).filter(r => r.status === 'missing' && r.kind !== 'BESS' && r.code !== 'TH-115').length;
    return { ready: !waiting && !missing, waiting, missing };
  }
  function _energyOut() {
    const pick = DataService.getMonth();
    /* the report goes to September 2026: a later month shows the last month in the document */
    const lastDoc = [...GenReport.MONTHS].reverse().find(x => GenReport.rows().some(p => GenReport.value(p, x) !== null));
    const m = lastDoc && pick > lastDoc ? lastDoc : pick;
    const rows = DataService.genEnergy(m);
    const ho = _handover(m);
    const openMB = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const estimated = rows.filter(r => r.status === 'estimated').length;

    const total = DataService.dispatchTotal(rows);
    const energy = v => v == null ? UI.noData() : UI.mwh(v) + ' <small>MWh</small>';
    const route = r => r.direct == null ? '—' : r.direct ? i18n.t('direct_supply') : L('ទៅប្រព័ន្ធបញ្ជូន', 'to Transmission');
    const tableRows = rows.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [
      UI.esc(r.name), UI.esc(r.kind), UI.esc(r.kv),
      r.phys === null ? (r.status === 'na' ? `<span class="muted-sm">${L('មិនទាន់ដំណើរការ', 'Not energised')}</span>` : UI.noData())
        : `<span class="${r.phys < 0 ? 'err-txt' : ''}">${UI.kwh(r.phys)}</span>`,
      r.test ? UI.kwh(r.test) : '—', r.preCod ? UI.kwh(r.preCod) : '—',
      r.billable === null ? '—' : UI.kwh(r.billable),
      _gsCell(r, m),
      route(r), UI.status(r.status),
    ] }));
    const ms = DataService.yearMonths(m).filter(x => x <= m);
    const series = ms.map(x => DataService.dispatchTotal(DataService.genEnergy(x)));

    const hoTxt = ho.ready ? L('ប្រគល់ទៅកម្រិត L1 ដោយស្វ័យប្រវត្តិ', 'Handed to level L1 automatically')
      : L('រង់ចាំទិន្នន័យ', 'Waiting for data') + ' · ' + [ho.waiting ? ho.waiting + ' ' + L('អំណានរង់ចាំ', 'readings waiting') : '', ho.missing ? ho.missing + ' ' + L('រោងចក្រមិនទាន់មានទិន្នន័យថាមពល', 'plants without a value') : ''].filter(Boolean).join(' · ');
    const cfBadge = `<span class="badge ${ho.ready ? 'badge-success' : 'badge-warning'}">${UI.icon(ho.ready ? 'check' : 'clock')} ${hoTxt}</span>`;

    return {
      actions: `<button class="btn btn-ghost btn-sm" id="eo-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch'), value: energy(total), sub: UI.monthLabel(m) })}
          ${UI.kpi({ label: 'EDC', value: energy(DataService.dispatchTotal(rows.filter(r => r.owner === 'EDC'))) })}
          ${UI.kpi({ label: 'IPPs', value: energy(DataService.dispatchTotal(rows.filter(r => r.owner === 'IPPs'))) })}
          ${UI.kpi({ label: L('ស្ថានភាពទិន្នន័យប្រចាំខែ', 'Monthly data status'), value: ho.ready ? UI.icon('check', { cls: 'ic-kpi ok' }) : UI.icon('clock', { cls: 'ic-kpi' }), sub: ho.ready ? L('ស្វ័យប្រវត្តិ ពេលទិន្នន័យគ្រប់', 'automatic, once the data is in') : hoTxt,
              badge: (openMB ? `<span class="badge badge-error">${openMB} Main/Backup</span> ` : '') + (estimated ? `<span class="badge badge-warning">${estimated} ${i18n.t('st_estimated')}</span>` : ''), tone: ho.ready ? '' : 'warn' })}
        </div>` +
        UI.card({ title: i18n.t('pg_gen_out') + ' · ' + UI.monthLabel(m),
          right: cfBadge,
          body: UI.table([
            { label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') },
            { label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch') + ' (kWh)', align: 'r' }, { label: i18n.t('test_energy'), align: 'r' }, { label: i18n.t('pre_cod'), align: 'r' },
            { label: i18n.t('out_billable') + ' (kWh)', align: 'r' }, { label: i18n.t('gs_b') + ' (kWh)', align: 'r' }, { label: i18n.t('by_department') }, { label: i18n.t('status') },
          ], tableRows, { foot: [i18n.t('total'), '', '', UI.kwh(total), '—', '—', '—', '', '', ''] }) +
          ``, cls: 'pin-list mb-md' }) +
        planActualCard('eo-plan') + '<div class="mb-md"></div>' +
        UI.card({ title: L('ថាមពលបញ្ចេញសុទ្ធប្រចាំខែ', 'Monthly net dispatch') + ' (MWh)', body: '<div id="eo-chart"></div>' }),
      bind($c) {
        drawPlanActual($c.querySelector('#eo-plan'));
        Chart.bar($c.querySelector('#eo-chart'), [
          { label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch'), color: 'var(--c-chart-1)', data: series.map(v => v == null ? null : v / 1000) }
        ], ms.map(x => UI.monthLabel(x, true)), { unit: 'MWh', tickFormat: v => v.toLocaleString('en-US'), pointLabels: ms.map(x => UI.monthLabel(x)) });
        $c.querySelector('#eo-csv').onclick = () => ExportService.csv('ELMS_energy_out_A_' + m, [
          'Plant', 'Type', 'Voltage', 'Net dispatch kWh', 'Test kWh', 'Pre-COD kWh', 'Billable kWh', 'Hand-over', 'Data status', 'Source',
        ], rows.map(r => [r.name, r.kind, r.kv, r.phys ?? '', r.test ?? '', r.preCod ?? '', r.billable ?? '', route(r), r.status, r.src]));
      },
    };
  }

  /* ── «ថាមពលផលិត» and «ថាមពលនាំចូល»: the Tab 2 figures of «ថាមពលចេញ», split into plants and imports ── */
  function _docMonth() {
    const pick = DataService.getMonth();
    /* the monthly report goes to September 2026: a later month shows the last month in the report */
    const last = [...GenReport.MONTHS].reverse().find(x => GenReport.rows().some(p => GenReport.value(p, x) !== null));
    return last && pick > last ? last : pick;
  }
  const _sumKwh = list => { const v = list.map(r => r.phys).filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
  const _mwh = v => v == null ? UI.noData() : UI.mwh(v) + ' <small>MWh</small>';
  /* filters of the two pages, kept while ELMS is open; the table, totals, cards and chart follow them */
  const _splitF = { plant: { owner: '', kind: '', data: '' }, import: { country: '', data: '' } };
  const _dataOk = (F, r) => !F.data || (F.data === 'has') === (r.phys != null);
  function _fSelect(F, key, label, options) {
    return `<select id="sf-${key}" class="filter-select" aria-label="${label}"><option value="">${label}</option>` +
      options.map(([v, t]) => `<option value="${UI.esc(v)}"${F[key] === v ? ' selected' : ''}>${UI.esc(t)}</option>`).join('') + '</select>';
  }
  const _dataSel = F => _fSelect(F, 'data', L('គ្រប់ស្ថានភាពទិន្នន័យ', 'All data states'), [['has', L('មានទិន្នន័យ', 'With data')], ['none', L('«-» ក្នុងរបាយការណ៍', '«-» in the report')]]);
  /* put the selects beside the page search and reload the page when one changes */
  function _bindSplitFilters($c, F, html) {
    const controls = $c.querySelector('.filter-bar .filter-controls');
    if (!controls) return;
    controls.insertAdjacentHTML('beforeend', html + (Object.values(F).some(Boolean) ? `<button type="button" class="btn btn-ghost btn-sm" id="sf-clear">${L('សម្អាតតម្រង', 'Clear filters')}</button>` : ''));
    Object.keys(F).forEach(k => { const el = controls.querySelector('#sf-' + k); if (el) el.onchange = () => { F[k] = el.value; Router.reload(); }; });
    const clear = controls.querySelector('#sf-clear');
    if (clear) clear.onclick = () => { Object.keys(F).forEach(k => { F[k] = ''; }); Router.reload(); };
  }
  function _split(view, keep = () => true) {
    const m = _docMonth();
    const take = list => list.filter(r => !r.agg && (view === 'import' ? r.type === 't_import' : r.type !== 't_import') && keep(r));
    const rows = take(DataService.genEnergy(m));
    const ms = DataService.yearMonths(m).filter(x => x <= m);
    return { m, rows, ms, hist: ms.map(x => take(DataService.genEnergy(x))) };
  }
  const _netCell = r => r.phys == null ? UI.noData() : `<span class="${r.phys < 0 ? 'err-txt' : ''}">${UI.kwh(r.phys)}</span>`;
  const _withData = (rows, m) => UI.kpi({ label: L('ប្រភពមានទិន្នន័យ', 'Sources with data'), value: rows.filter(r => r.phys != null).length + ' / ' + rows.length,
    sub: L('«-» ក្នុងរបាយការណ៍', '«-» in the report') + ': ' + rows.filter(r => r.phys == null).length, status: UI.monthLabel(m) });

  function _generated() {
    const F = _splitF.plant;
    const all = _split('plant').rows;
    const kinds = [...new Set(all.filter(r => !F.owner || r.owner === F.owner).map(r => r.kind).filter(Boolean))].sort();
    if (F.kind && !kinds.includes(F.kind)) F.kind = '';
    const { m, rows, ms, hist } = _split('plant', r => (!F.owner || r.owner === F.owner) && (!F.kind || r.kind === F.kind) && _dataOk(F, r));
    const fHtml = _fSelect(F, 'owner', L('EDC និង IPPs', 'EDC and IPPs'), [['EDC', 'EDC'], ['IPPs', 'IPPs']]) + _fSelect(F, 'kind', L('គ្រប់ប្រភេទ', 'All types'), kinds.map(k => [k, k])) + _dataSel(F);
    const ml = UI.monthLabel(m);
    const edc = (F.owner === 'IPPs' || (F.kind && F.kind !== 'Fuel') ? [] : GenReport.rows().filter(p => p.src === 'EDC')).map(p => ({ p, f: GenForms.figures(p, m) })).filter(x => x.f.grossYtd != null || x.f.imp != null);
    const n = v => v == null ? UI.noData() : UI.kwh(v);
    const hrs = v => v == null ? UI.noData() : Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
    const tot = k => edc.reduce((t, x) => t + (+x.f[k] || 0), 0);
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="gg-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('ថាមពលផលិត', 'Generated energy'), value: _mwh(_sumKwh(rows)), sub: L('ថាមពលបញ្ចេញសុទ្ធ EDC និង IPPs', 'Net dispatch of EDC and IPPs'), status: ml })}
          ${UI.kpi({ label: 'EDC', value: _mwh(_sumKwh(rows.filter(r => r.owner === 'EDC'))), status: ml })}
          ${UI.kpi({ label: 'IPPs', value: _mwh(_sumKwh(rows.filter(r => r.owner === 'IPPs'))), status: ml })}
          ${_withData(rows, m)}
        </div>` +
        UI.card({ title: L('ថាមពលផលិត', 'Generated energy') + ' · ' + ml,
          body: UI.table([{ label: i18n.t('plant') }, { label: L('ម្ចាស់', 'Owner') }, { label: i18n.t('plant_type') },
            { label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch') + ' (kWh)', align: 'r' }, { label: i18n.t('status') }],
            rows.map(r => [UI.esc(r.name), UI.esc(r.owner), UI.esc(r.kind), _netCell(r), UI.status(r.status)]),
            { foot: [i18n.t('total'), '', '', n(_sumKwh(rows)), ''] }), cls: 'pin-list mb-md' }) +
        (edc.length ? UI.card({ title: L('រោងចក្រ EDC · ផលិតកម្មសរុប', 'EDC plants · gross generation') + ' · ' + ml,
          body: UI.table([{ label: i18n.t('plant') }, { label: L('ម៉ោងដំណើរការ', 'Running hours'), align: 'r' },
            { label: L('ផែនការផលិតឆ្នាំ', 'Gross plan, year') + ' (kWh)', align: 'r' }, { label: L('ផែនការផលិតខែ', 'Gross plan, month') + ' (kWh)', align: 'r' },
            { label: L('ផលិតសរុបពីដើមឆ្នាំ', 'Gross to date') + ' (kWh)', align: 'r' }, { label: L('ថាមពលនាំចូល', 'Import') + ' (kWh)', align: 'r' }],
            edc.map(({ p, f }) => [UI.esc(p.name), hrs(f.hours), n(f.gPlan), n(f.gmPlan), n(f.grossYtd), n(f.imp)]),
            { foot: [i18n.t('total'), '', UI.kwh(tot('gPlan')), UI.kwh(tot('gmPlan')), UI.kwh(tot('grossYtd')), UI.kwh(tot('imp'))] }), cls: 'mb-md' }) : '') +
        UI.card({ title: L('ថាមពលផលិតប្រចាំខែ', 'Monthly generated energy') + ' (MWh)', body: '<div id="gg-chart"></div>' }),
      bind($c) {
        _bindSplitFilters($c, F, fHtml);
        Chart.bar($c.querySelector('#gg-chart'), ['EDC', 'IPPs'].map((o, i) => ({ label: o, color: 'var(--c-chart-' + (i + 1) + ')',
          data: hist.map(list => { const v = _sumKwh(list.filter(r => r.owner === o)); return v == null ? null : v / 1000; }) })),
          ms.map(x => UI.monthLabel(x, true)), { unit: 'MWh', tickFormat: v => v.toLocaleString('en-US'), pointLabels: ms.map(x => UI.monthLabel(x)) });
        $c.querySelector('#gg-csv').onclick = () => ExportService.csv('ELMS_generated_' + m, ['Plant', 'Owner', 'Type', 'Net dispatch kWh', 'Data status', 'Source'],
          rows.map(r => [r.name, r.owner, r.kind, r.phys ?? '', r.status, r.src]));
      },
    };
  }

  function _imports() {
    const F = _splitF.import;
    /* country and voltage as written in the report's row names: Vietnam (230kV), Laos (22kV), Nam Phak Hybrid (Laos) … */
    const C0 = [['vn', L('វៀតណាម', 'Vietnam'), /^Vietnam/i], ['la', L('ឡាវ', 'Laos'), /^(Laos|Nam Phak)/i], ['th', L('ថៃ', 'Thailand'), /^Thailand/i]];
    const cOf = r => (C0.find(c => c[2].test(r.name)) || [null, '—'])[0];
    const { m, rows, ms, hist } = _split('import', r => (!F.country || cOf(r) === F.country) && _dataOk(F, r));
    const ml = UI.monthLabel(m);
    const C = C0.filter(c => !F.country || c[0] === F.country);
    const fHtml = _fSelect(F, 'country', L('គ្រប់ប្រទេស', 'All countries'), C0.map(c => [c[0], c[1]])) + _dataSel(F);
    const cName = k => (C0.find(c => c[0] === k) || [0, '—'])[1];
    const kvOf = r => { const x = r.name.match(/\(([\d/]+)\s*kV\)/i); return x ? x[1] + ' kV' : '—'; };
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="gi-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('ថាមពលនាំចូល', 'Imported energy'), value: _mwh(_sumKwh(rows)), sub: rows.length + ' ' + L('ប្រភព', 'sources'), status: ml })}
          ${C.map(c => UI.kpi({ label: c[1], value: _mwh(_sumKwh(rows.filter(r => cOf(r) === c[0]))), status: ml })).join('')}
        </div>` +
        UI.card({ title: L('ថាមពលនាំចូល', 'Imported energy') + ' · ' + ml,
          body: UI.table([{ label: L('កូដ', 'Code') }, { label: i18n.t('source') }, { label: L('ប្រទេស', 'Country') }, { label: i18n.t('voltage') },
            { label: L('ថាមពលនាំចូល', 'Imported energy') + ' (kWh)', align: 'r' }, { label: i18n.t('status') }],
            rows.map(r => [UI.esc(r.code), UI.esc(r.name), cName(cOf(r)), kvOf(r), _netCell(r), UI.status(r.status)]),
            { foot: [i18n.t('total'), '', '', '', UI.kwh(_sumKwh(rows)), ''] }), cls: 'pin-list mb-md' }) +
        UI.card({ title: L('ថាមពលនាំចូលប្រចាំខែតាមប្រទេស', 'Monthly imports by country') + ' (MWh)', body: '<div id="gi-chart"></div>' }),
      bind($c) {
        _bindSplitFilters($c, F, fHtml);
        Chart.bar($c.querySelector('#gi-chart'), C.map((c, i) => ({ label: c[1], color: 'var(--c-chart-' + (i + 1) + ')',
          data: hist.map(list => { const v = _sumKwh(list.filter(r => cOf(r) === c[0])); return v == null ? null : v / 1000; }) })),
          ms.map(x => UI.monthLabel(x, true)), { unit: 'MWh', tickFormat: v => v.toLocaleString('en-US'), pointLabels: ms.map(x => UI.monthLabel(x)) });
        $c.querySelector('#gi-csv').onclick = () => ExportService.csv('ELMS_imports_' + m, ['Code', 'Source', 'Country', 'Voltage', 'Imported energy kWh', 'Data status', 'Source document'],
          rows.map(r => [r.code, r.name, cName(cOf(r)), kvOf(r), r.phys ?? '', r.status, r.src]));
      },
    };
  }

  // A dispatch figure alone cannot establish energy received at the GS.
  function gsCheck() { return null; }
  function _gsCell(r, m) {
    if (r.agg) return '';
    if (r.direct) return `<span class="muted-sm">${i18n.t('gs_direct')}</span>`;
    const g = gsCheck(r, m);
    if (!g) return UI.noData();
    return `<div class="num">${UI.kwh(g.recv)}</div><div class="muted-sm">${UI.kwh(-g.diff)} kWh · ${UI.num(-g.pct, 2)}% <span class="badge ${g.over ? 'badge-warning' : 'badge-success'}" style="font-size:0.625rem;padding:1px 6px;">${i18n.t(g.over ? 'gs_over' : 'gs_ok')}</span></div>`;
  }

  /* ── Reading date of the plant beside the month-end cut-off ── */
  function readingDate(code, m) {
    const p = DataService.PLANTS.find(x => x.code === code);
    if (!p) return null;
    const end = SetupData.monthEnd(m);
    const last = +end.slice(8);
    const cutoff = end + ' 24:00';
    if (!p.offline) return { date: cutoff, cutoff, how: 'rd_hes', off: 0 };
    const rows = SetupData.manualRows(m).filter(r => r.dept === 'gen' && (r.node === code || r.code === code));
    if (!rows.length) return { date: cutoff, cutoff, how: 'rd_manual', off: 0 };   /* no meter entered by hand for this plant this month */
    if (rows.some(r => r.waiting || !r.curDate)) return { date: null, cutoff, how: 'rd_manual', waiting: true };
    const date = rows.map(r => r.curDate).sort()[0];
    return { date, cutoff, how: 'rd_manual', off: last - +date.slice(8, 10) };
  }
  function _rdLine(code, m) {
    const d = readingDate(code, m);
    if (!d || (!d.waiting && !d.off)) return '';   /* shown only when the reading date is not the cut-off */
    const st = d.waiting ? `<span class="err-txt">${i18n.t('rd_waiting')}</span>`
      : d.off ? `<span class="warn-txt">${i18n.t('rd_off', { n: d.off })}</span>` : `<span class="ok-txt">${i18n.t('rd_aligned')}</span>`;
    const md = x => x ? x.slice(5) : '—';   /* MM-DD 24:00 */
    return `<div class="muted-sm rd-line">${md(d.date)} (${i18n.t(d.how)}) / ${md(d.cutoff)} · ${st}</div>`;
  }

  /* ── Plan vs actual: energy out summed from January against the annual plan of the plants
     (Plan 2026 per plant, as in the Generation monthly report; no monthly plan in the documents) ── */
  function _paData() {
    const rr = GenReport.rows(), ms = GenReport.MONTHS;
    const plan = rr.reduce((t, r) => t + (+r.plan || 0), 0);
    let c = 0; const cum = ms.map(x => +((c += GenReport.total(rr, x)) / 1e9).toFixed(2));
    return { ms, cum, plan: +(plan / 1e9).toFixed(2), pct: plan ? c / plan * 100 : 0, flagged: rr.filter(r => GenReport.planFlags(r.plan).length).length };
  }
  function planActualCard(id) {
    const d = _paData(), last = d.ms[d.ms.length - 1];
    return UI.card({ title: L('ផែនការធៀបជាក់ស្តែង · ថាមពលចេញ ២០២៦', 'Plan vs actual · energy out 2026'),
      sub: L('ថាមពលចេញបូកបន្តពីមករា ធៀបនឹងផែនការប្រចាំឆ្នាំ · TWh', 'Energy out summed from January against the annual plan · TWh'),
      right: `<span class="badge badge-info">${L('សម្រេច', 'Reached')} ${UI.num(d.pct, 1)}% ${L('នៃផែនការឆ្នាំ', 'of the annual plan')} (${UI.monthLabel(last, true)})</span>`,
      body: `<div id="${id}"></div>` });
  }
  function drawPlanActual(el) {
    if (!el) return;
    const d = _paData();
    Chart.line(el, [{ label: L('ថាមពលចេញបូកបន្ត', 'Energy out, summed'), color: 'var(--c-chart-1)', data: d.cum }], d.ms.map(x => UI.monthLabel(x, true)),
      { unit: 'TWh', pointLabels: d.ms.map(x => UI.monthLabel(x)), refLines: [{ value: d.plan, label: L('ផែនការឆ្នាំ', 'Annual plan') + ' ' + UI.num(d.plan, 2) + ' TWh', color: 'var(--c-success)' }] });
  }

  /* ── Generation update helpers ── */
  function _today() { return new Date().toISOString().slice(0, 10); }
  /* status is shown as at the end of the selected month */
  function _monthEnd(m) { return SetupData.monthEnd(m); }
  function allSources() {
    return DataService.PLANTS.concat(DataService.IMPORT_SOURCES, Storage.get('gen_sources_extra') || []);
  }
  function _stBadge(st) {
    const cls = { st_commercial: 'badge-success', st_testing: 'badge-warning', st_suspended: 'badge-neutral', st_retired: 'badge-neutral', st_none: 'badge-neutral' }[st] || 'badge-neutral';
    return `<span class="badge ${cls}">${i18n.t(st)}</span>`;
  }
  const TYPES = ['t_coal', 't_hydro', 't_solar', 't_wind', 't_biomass', 't_diesel', 't_bess', 't_import', 't_ipp'];
  /* each status runs until the day before the next one starts */
  function _withEnds(ps) {
    return ps.map((p, i) => { const n = ps[i + 1]; let to = '';
      if (n) { const d = new Date(n.from + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); to = d.toISOString().slice(0, 10); }
      return Object.assign({}, p, { to }); });
  }
  function _saveStatus(name, list) { const all = Storage.get('gen_status_extra') || {}; all[name] = list; Storage.set('gen_status_extra', all); }
  function _renderStatusHistory(history, name, editFrom, onEdit, onDelete) {
    const ps = _withEnds(_periods(name));
    history.innerHTML = `<h3 class="fl-modal-section-title">${i18n.t('st_history')}</h3>
      ${UI.table([{ label: i18n.t('status') }, { label: L('ចាប់ពី', 'From') }, { label: L('ដល់', 'To') }, { label: L('ប្រភព', 'Source') }, { label: '' }],
        ps.map(p => ({ cls: p.from === editFrom ? 'row-hl' : '', cells: [
          _stBadge(p.st), UI.esc(p.from), p.to ? UI.esc(p.to) : `<span class="muted-sm">${L('បច្ចុប្បន្ន', 'now')}</span>`,
          p.planned ? L('COD · ទម្រង់រោងចក្រ', 'COD · plant form') : 'ELMS',
          p.planned ? '<span class="muted-sm">—</span>'
            : `<button type="button" class="btn btn-ghost btn-sm" data-ed="${UI.esc(p.from)}">${L('កែប្រែ', 'Edit')}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-dl="${UI.esc(p.from)}">${L('លុប', 'Delete')}</button>`,
        ] })), { empty: L('មិនទាន់មានស្ថានភាព', 'No status yet') })}
      <div data-history-error role="alert"></div>`;
    history.querySelectorAll('[data-ed]').forEach(button => button.onclick = () => onEdit(button.dataset.ed));
    history.querySelectorAll('[data-dl]').forEach(button => button.onclick = () => {
      const date = button.dataset.dl;
      const all = _periods(name);
      const i = all.findIndex(p => p.from === date && !p.planned);
      if (i < 0) return;
      const prev = all[i - 1], next = all[i + 1];
      if (prev && next && prev.st === next.st) {
        history.querySelector('[data-history-error]').innerHTML = _msg([L('លុបមិនបាន៖ ស្ថានភាពមុន និងបន្ទាប់ដូចគ្នា', 'Cannot delete: the status before and after would be the same')], 'err');
        return;
      }
      const confirm = UI.detailModal({
        id: L('លុបថ្ងៃស្ថានភាព', 'Delete status date'),
        sub: UI.esc(name + ' · ' + date),
        trigger: button,
        sections: [{ html: L('លុបស្ថានភាពនេះ? ស្ថានភាពមុនបន្តរហូតដល់ស្ថានភាពបន្ទាប់។', 'Delete this status? The previous status continues until the next one starts.') }],
      });
      confirm.classList.add('plant-status-delete-dialog');
      const footer = confirm.querySelector('.fl-modal-footer');
      const cancel = footer.querySelector('[data-x]');
      cancel.textContent = i18n.t('cancel');
      footer.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-danger" data-delete-status>${L('លុប', 'Delete')}</button>`);
      cancel.focus();
      footer.querySelector('[data-delete-status]').onclick = () => {
        const own = (Storage.get('gen_status_extra') || {})[name] || [];
        _saveStatus(name, own.filter(p => p.from !== date));
        DataService.logAudit(L('លុបថ្ងៃស្ថានភាព', 'Delete status date'), name, i18n.t(all[i].st) + ' · ' + date);
        Toast.show(i18n.t('saved_ok'), 'success');
        confirm.close();
        onDelete(date);
      };
    });
  }

  function _statusForm(bd, name, editFrom, onSave, saveButton) {
    const cur = editFrom ? _periods(name).find(p => p.from === editFrom && !p.planned) : null;
    bd.querySelector('[data-status-fields]').innerHTML = `
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('st_now')} <span class="req">*</span></label>
            <select class="form-input" id="sd-st"><option value="">—</option>${['st_testing', 'st_commercial', 'st_suspended', 'st_retired'].map(o => `<option value="${o}"${cur && cur.st === o ? ' selected' : ''}>${i18n.t(o)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${i18n.t('st_since')} <span class="req">*</span></label><input class="form-input" id="sd-from" type="date" value="${cur ? cur.from : ''}"></div>
        </div>
        <div class="form-group" id="sd-rd-wrap" hidden>
          <div id="sd-reads"></div></div>
        <div id="sd-err" role="status"></div>`;
    let rlist = [], rkeep = cur && cur.reads ? Object.fromEntries(Object.entries(cur.reads).map(([k, v]) => [k, { a: v }])) : {};
    const drawR = () => { const st = bd.querySelector('#sd-st').value, $w = bd.querySelector('#sd-rd-wrap');
      if (rlist.length) rkeep = _readCollect(bd, rlist, false).vals;
      const plant = st === 'st_commercial' ? GenReport.rows().find(r => r.name === name) : null;
      rlist = plant ? _energyMeters(plant, []) : []; $w.hidden = !plant;
      const $reads = bd.querySelector('#sd-reads');
      $reads.innerHTML = plant ? _readTable(rlist, false, rkeep) : '';
      rlist.forEach(({ m }) => _allCodes(m).forEach(c => _limitCodReading($reads.querySelector(`[data-rd-a="${m.id}|${c}"]`), m)));
    };
    bd.querySelector('#sd-st').addEventListener('change', drawR); drawR();
    saveButton.onclick = () => {
      const st = bd.querySelector('#sd-st').value, from = bd.querySelector('#sd-from').value;
      const e = [];
      const rd = st === 'st_commercial' && rlist.length ? _readCollect(bd, rlist, false) : null;
      if (rd) e.push(...rd.errs);
      if (!st) e.push(L('ត្រូវជ្រើសស្ថានភាព', 'Choose the status'));
      if (!from) e.push(L('ត្រូវបញ្ចូលថ្ងៃ', 'A date is required'));
      else if (st) {
        const ps = _periods(name).filter(p => !(cur && p.from === cur.from && !p.planned));
        if (ps.some(p => p.from === from)) e.push(L('មានស្ថានភាពនៅថ្ងៃនេះរួចហើយ', 'A status already starts on this date'));
        const prev = ps.filter(p => p.from < from).pop(), next = ps.find(p => p.from > from);
        if (prev && prev.st === st) e.push(L('ស្ថានភាពដូចគ្នានឹងស្ថានភាពមុន', 'Same status as the one before'));
        if (next && next.st === st) e.push(L('ស្ថានភាពដូចគ្នានឹងស្ថានភាពបន្ទាប់', 'Same status as the one after'));
        if (prev && prev.st === 'st_retired') e.push(L('រោងចក្រឈប់ប្រើរួចហើយ', 'The plant is already retired'));
      }
      if (e.length) { bd.querySelector('#sd-err').innerHTML = _msg(e, 'err'); return; }
      const own = ((Storage.get('gen_status_extra') || {})[name] || []).filter(p => !(cur && p.from === cur.from));
      const ent = { st, from }; if (rd) ent.reads = Object.fromEntries(Object.entries(rd.vals).map(([k, v]) => [k, +v.a]));
      own.push(ent); _saveStatus(name, own);
      DataService.logAudit(cur ? L('កែប្រែថ្ងៃស្ថានភាព', 'Edit status date') : i18n.t('st_add'), name, (cur ? i18n.t(cur.st) + ' · ' + cur.from + ' → ' : '') + i18n.t(st) + ' · ' + from);
      Toast.show(i18n.t('saved_ok'), 'success'); onSave();
    };
  }

  return { mount, unmount() {}, openComparisonAlert, gsCheck, readingDate, planActualCard, drawPlanActual, handover: _handover, meterModal: _gmModal, meterAdminTable: _meterAdminTable, meterDetail: _meterDetail, isAdminView: _isAdm, addressField: _plantAddressField, bindAddress: _bindPlantAddress };
})();
