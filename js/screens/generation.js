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
  rd_note:       { en: 'Reading date of plant / cut-off 24:00', km: 'ថ្ងៃអំណានរោងចក្រ / ថ្ងៃកត់ ២៤:០០' },
  rd_hes:        { en: 'HES',                         km: 'HES' },
  rd_manual:     { en: 'manual',                      km: 'ដោយដៃ' },
  rd_waiting:    { en: 'reading waiting',             km: 'រង់ចាំអំណាន' },
  rd_aligned:    { en: 'aligned to month end',        km: 'ស្របនឹងចុងខែ' },
  rd_off:        { en: '{{n}} day(s) before month end', km: 'មុនចុងខែ {{n}} ថ្ងៃ' },
  mc_title:      { en: 'Monthly confirmation by plant', km: 'ការបញ្ជាក់ប្រចាំខែ តាមរោងចក្រ' },
  mc_sub:        { en: 'Energy out, data status and open Main/Backup alerts', km: 'ថាមពលចេញ ស្ថានភាពទិន្នន័យ និងការជូនដំណឹង Main/Backup' },
  mc_btn:        { en: 'Confirm energy out',          km: 'បញ្ជាក់ថាមពលចេញ' },
  mc_open_mb:    { en: 'Open Main/Backup',            km: 'Main/Backup នៅបើក' },
  mc_by:         { en: 'Confirmed by',                km: 'បញ្ជាក់ដោយ' },
  mc_at:         { en: 'Confirmed on',                km: 'កាលបរិច្ឆេទបញ្ជាក់' },
  mc_not_yet:    { en: 'Not confirmed',               km: 'មិនទាន់បញ្ជាក់' },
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
  src_mw:        { en: 'Capacity (MW)',               km: 'អានុភាព (MW)' },
  src_owner:     { en: 'Owner',                       km: 'ម្ចាស់' },
  own_EDC:       { en: 'EDC',                         km: 'EDC' },
  own_IPP:       { en: 'IPP',                         km: 'IPP' },
  own_import:    { en: 'Import',                      km: 'នាំចូល' },
  t_wind:        { en: 'Wind',                        km: 'ខ្យល់' },
  t_diesel:      { en: 'Diesel/HFO',                  km: 'ម៉ាស៊ូត/ប្រេងធ្ងន់' },
  t_bess:        { en: 'Battery storage (BESS)',      km: 'ប្រព័ន្ធស្តុកថាមពល (BESS)' },
  t_import:      { en: 'Import',                      km: 'នាំចូល' },
  t_ipp:         { en: 'IPP purchase',                km: 'ទិញពី IPP' },
  st_testing:    { en: 'Testing',                     km: 'តេស្ត' },
  st_commercial: { en: 'Commercial operation',        km: 'ដំណើរការពាណិជ្ជកម្ម' },
  st_suspended:  { en: 'Suspended',                   km: 'ផ្អាក' },
  st_retired:    { en: 'Retired',                     km: 'ឈប់ប្រើ' },
  st_none:       { en: 'Not started',                 km: 'មិនទាន់ចាប់ផ្តើម' },
  st_now:        { en: 'Status',                      km: 'ស្ថានភាព' },
  st_since:      { en: 'Since',                       km: 'ចាប់ពី' },
  st_planned:    { en: 'planned',                     km: 'គ្រោង' },
  st_title:      { en: 'Status by date',              km: 'ស្ថានភាពតាមថ្ងៃ' },
  st_sub:        { en: 'Testing → commercial operation (COD) → suspended → retired. ELMS uses the status in force on each day: test energy is taken out of energy out; energy before COD is shown separately, because the tariff before and after COD differs.', km: 'តេស្ត → ដំណើរការពាណិជ្ជកម្ម (COD) → ផ្អាក → ឈប់ប្រើ។ ELMS ប្រើស្ថានភាពដែលជាធរមានក្នុងថ្ងៃនីមួយៗ៖ ថាមពលតេស្តត្រូវដកចេញពីថាមពលចេញ; ថាមពលមុន COD បង្ហាញដាច់ដោយឡែក ព្រោះតម្លៃភ្លើងមុន និងក្រោយ COD ខុសគ្នា។' },
  st_add:        { en: 'Add status date',             km: 'បន្ថែមថ្ងៃស្ថានភាព' },
  st_history:    { en: 'Status history',              km: 'ប្រវត្តិស្ថានភាព' },
  rollover:      { en: 'Rollover at',                 km: 'វិលខួបនៅ' },
  registers:     { en: 'Registers',                   km: 'Register' },
  gs_b:          { en: 'Received at GS',              km: 'ទទួលនៅ GS' },
  gwf_title:      { en: 'Monthly work flow',           km: 'លំហូរការងារប្រចាំខែ' },
  gwf_1:          { en: 'Data in',                     km: 'ទិន្នន័យចូល' },
  gwf_1s:         { en: 'HES or manual entry in OMMD', km: 'HES ឬបញ្ចូលដោយដៃក្នុង OMMD' },
  gwf_2:          { en: 'Checks',                      km: 'ការពិនិត្យ' },
  gwf_2s:         { en: 'Value status · Main/Backup',  km: 'ស្ថានភាពតម្លៃ · Main/Backup' },
  gwf_3:          { en: 'Calculation',                 km: 'ការគណនា' },
  gwf_3s:         { en: 'Gross, auxiliary, net · test and wheeling out', km: 'សរុប ប្រើក្នុង សុទ្ធ · ដកតេស្ត និង wheeling' },
  gwf_4:          { en: 'Compare with GS',             km: 'ប្រៀបធៀបនឹង GS' },
  gwf_4s:         { en: 'Energy out beside energy received at GS', km: 'ថាមពលចេញ ក្បែរថាមពលទទួលនៅ GS' },
  gwf_5:          { en: 'Confirm', km: 'បញ្ជាក់' },
  gwf_5s:         { en: 'Generation Dept',             km: 'នាយកដ្ឋានផលិតកម្ម' },
  gwf_6:          { en: 'Hand over to Transmission',   km: 'ប្រគល់ទៅប្រព័ន្ធបញ្ជូន' },
  gwf_6s:         { en: 'Received by Transmission',    km: 'ប្រព័ន្ធបញ្ជូនទទួល' },
  gwf_waiting:    { en: '{{n}} reading(s) waiting',    km: 'រង់ចាំអំណាន {{n}}' },
  gwf_open:       { en: '{{n}} open alert(s)',         km: 'ការជូនដំណឹងនៅបើក {{n}}' },
  gwf_est:        { en: '{{n}} estimated',             km: 'ប៉ាន់ស្មាន {{n}}' },
  gwf_over:       { en: '{{n}} plant(s) to check',     km: 'រោងចក្រត្រូវពិនិត្យ {{n}}' },
  gwf_done:       { en: 'Done',                        km: 'រួចរាល់' },
  gwf_todo:       { en: 'Waiting',                     km: 'រង់ចាំ' },
  gwf_note:       { en: 'Every step keeps who, when and why (System Configuration › Audit log).', km: 'គ្រប់ជំហានរក្សាទុក អ្នកណា ពេលណា និងហេតុអ្វី (ការកំណត់ប្រព័ន្ធ › Audit log)។' },
  lk_locked:     { en: 'Confirmed and handed over · values cannot be changed', km: 'បានបញ្ជាក់ និងប្រគល់ · មិនអាចកែប្រែតម្លៃបាន' },
  lk_request:    { en: 'Change after confirming', km: 'កែប្រែក្រោយបញ្ជាក់' },
  lk_request_msg:{ en: 'Reason for changing values after confirming. It is written to the audit log.', km: 'មូលហេតុនៃការកែប្រែក្រោយបញ្ជាក់។ កត់ក្នុង Audit log។' },
  lk_reject:     { en: 'Reject',                      km: 'បដិសេធ' },
  lk_reopened:   { en: 'Open for changes · confirm and hand over again', km: 'អាចកែប្រែបាន · ត្រូវបញ្ជាក់ និងប្រគល់ម្តងទៀត' },
  lk_reason:     { en: 'Reason',                      km: 'មូលហេតុ' },
  pa_note:       { en: 'No monthly energy-out plan is set yet, so only the actual is drawn. Enter the plan in System Configuration › Plans to draw the plan line.', km: 'មិនទាន់កំណត់ផែនការថាមពលចេញប្រចាំខែ ដូច្នេះបង្ហាញតែជាក់ស្តែង។ បញ្ចូលផែនការនៅ ការកំណត់ប្រព័ន្ធ › ផែនការ ដើម្បីបង្ហាញខ្សែផែនការ។' },
});

const GenerationScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _mbFilter = 'alerts';
  let _cmp = { pid: '', main: '', backup: '', reg: '', done: [] };   /* Main vs Backup: compare two meters of one plant */

  function _tabs() { return Sidebar.groupItems('gen'); }

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = {
      '/gen/plants': _plants, '/gen/meters': _meters, '/gen/report': _report, '/gen/manual': _manualEntry, '/gen/main-backup': _mainBackup, '/gen/test-cod': _testCod,
      '/gen/energy-out': _energyOut, '/gen/confirm': _monthConfirm,
    }[path] || _plants;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: (Sidebar.findItem(path) ? i18n.t(Sidebar.findItem(path).label) : UI.titleFor(path)),
      actions: body.actions || '',
      bar: body.bar !== false,
    }) + body.html;
    UI.bindPage($c);
    if (body.bind) body.bind($c);
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
    _rowDetails($c);
  }
  /* Every row of every table in the Generation tabs opens its details (buttons, links and fields in the row keep their own action) */
  function _rowDetails($c) {
    $c.classList.add('gen-rows');
    if ($c._rowDetails) return;
    $c._rowDetails = true;
    $c.addEventListener('click', e => {
      if (!$c.classList.contains('gen-rows') || !location.hash.startsWith('#/gen/')) return;
      const tr = e.target.closest('table tbody tr');
      if (!tr || !$c.contains(tr) || e.target.closest('button, a, select, input, textarea, label, [data-go], [data-plant], .ss-box')) return;
      const table = tr.closest('table'), heads = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
      const cells = [...tr.children];
      if (!cells.length || tr.querySelector('.empty-cell') || (cells.length === 1 && cells[0].colSpan > 1)) return;
      const clean = td => { const c = td.cloneNode(true); c.querySelectorAll('button, select, input').forEach(x => x.remove()); return c.innerHTML.trim(); };
      const card = tr.closest('.card'), title = card && card.querySelector('.card-title') ? card.querySelector('.card-title').textContent.trim() : document.title;
      const rows = cells.map((td, i) => [heads[i] || '', clean(td)]).filter(([h, v]) => v && v !== '—' && (h || v));
      UI.detailModal({ id: UI.esc(cells[0].textContent.trim() || title), sub: UI.esc(title),
        sections: [{ title: L('ព័ត៌មានលម្អិត', 'Details'), html: `<table class="dt-kv">${rows.map(([h, v]) => `<tr><th>${UI.esc(h)}</th><td>${v}</td></tr>`).join('')}</table>` }] });
    });
  }

  /* ═══ Manual entry: many meters at once (meters without a network) ═══
     One row for each manual meter and register, last month's reading filled in.
     Enter saves the cell in the list and moves down; Shift+Enter goes back; F5 jumps
     to the next row not yet entered; paste many cells from Excel; one "Save all".
     Unsaved values stay as a draft. Each value gets the status "entered by hand". */
  let _mnPlant = '';
  const _mnKey = 'gen_manual_readings', _mnDraft = 'gen_manual_draft';
  function _mnPrev(m) { const [y, mo] = m.split('-').map(Number); const d = new Date(Date.UTC(y, mo - 2, 1)); return d.toISOString().slice(0, 7); }
  function _mnSeed(serial, reg, m) {   /* sample reading for months with no saved value */
    let h = 0; for (const ch of serial + reg) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const base = 10000 + (h % 900000), [y, mo] = m.split('-').map(Number), step = 300 + (h % 900);
    return Math.round((base + ((y - 2025) * 12 + mo) * step) * 100) / 100;
  }
  function _mnRead(m, k) { const all = Storage.get(_mnKey) || {}; return (all[m] || {})[k]; }
  function _mnLast(serial, reg, m) { const p = _mnPrev(m), r = _mnRead(p, serial + '|' + reg); return r ? r.v : _mnSeed(serial, reg, p); }
  function _manualEntry() {
    const m = DataService.getMonth(), locked = GenReport.locked(m);
    const meters = GenMeter.list().filter(x => x.data === 'manual');
    const plants = [...new Set(meters.map(x => x.plantId).filter(Boolean))].map(id => GenReport.find(id)).filter(Boolean);
    const list = meters.filter(x => !_mnPlant || x.plantId === _mnPlant);
    const drafts = (Storage.get(_mnDraft) || {})[m] || {};
    const rows = [];
    list.forEach(x => (x.regs || []).forEach(reg => {
      const k = x.serial + '|' + reg, saved = _mnRead(m, k), p = GenReport.find(x.plantId);
      rows.push({ k, x, reg, plant: p ? p.name : L('មិនទាន់ភ្ជាប់រោងចក្រ', 'Not mapped to a plant'), last: _mnLast(x.serial, reg, m), prevE: (_mnLast(x.serial, reg, m) - _mnLast(x.serial, reg, _mnPrev(m))) * (+x.mult || 1),
        val: drafts[k] !== undefined ? drafts[k] : saved ? String(saved.v) : '', saved, draft: drafts[k] !== undefined });
    }));
    const done = rows.filter(r => r.saved).length;
    const opts = `<option value="">${L('នាឡិកាស្ទង់បញ្ចូលដោយដៃទាំងអស់', 'All manual meters')}</option>` + plants.map(p => `<option value="${p.id}"${p.id === _mnPlant ? ' selected' : ''}>${UI.esc(p.name)}</option>`).join('');
    const body = rows.map((r, i) => `<tr data-i="${i}">
        <td><strong>${UI.esc(r.x.serial)}</strong>${r.x.role ? ' · ' + UI.esc(r.x.role) : ''}<div class="muted-sm">${UI.esc(r.plant)}</div></td>
        <td>${UI.esc(GenConf.regLabel ? GenConf.regLabel(r.reg) : r.reg)}</td>
        <td class="ta-r">${UI.num(r.last, 2)}</td>
        <td><input class="form-input mn-in" data-i="${i}" inputmode="decimal" value="${UI.esc(r.val)}" ${locked ? 'disabled' : ''} style="min-width:140px;text-align:right"></td>
        <td class="ta-r" data-e="${i}">—</td><td data-c="${i}">—</td>
        <td>${r.saved ? `<span class="badge badge-info">${L('បញ្ចូលដោយដៃ', 'Entered by hand')}</span><div class="muted-sm">${UI.esc(r.saved.by)} · ${UI.esc(r.saved.at)}</div>` : r.draft ? `<span class="badge badge-warning">${L('សេចក្តីព្រាង', 'Draft')}</span>` : '—'}</td>
        <td><label class="btn btn-ghost btn-sm" title="${L('រូបថតផ្ទាំងនាឡិកា (ស្រេចចិត្ត)', 'Photo of the meter display (optional)')}">📷<input type="file" accept="image/*" data-ph="${i}" hidden ${locked ? 'disabled' : ''}></label><span class="muted-sm" data-phn="${i}">${r.saved && r.saved.photo ? UI.esc(r.saved.photo) : ''}</span></td>
      </tr>`).join('');
    return {
      bar: false,
      actions: `<button class="btn btn-primary btn-sm" id="mn-save" data-need="enter:gen" ${locked ? 'disabled' : ''}>${L('រក្សាទុកទាំងអស់', 'Save all')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់បញ្ចូលដោយដៃ', 'Manual meters'), value: list.length, sub: UI.monthLabel(m) })}
          ${UI.kpi({ label: L('បានបញ្ចូល', 'Entered'), value: done + ' / ' + rows.length, sub: L('អំណាន × Register', 'reading × register'), tone: done < rows.length ? 'warn' : '' })}
        </div>` +
        UI.card({ title: L('បញ្ចូលអំណានដោយដៃ', 'Manual entry') + ' · ' + UI.monthLabel(m),
          right: `<select class="form-input" id="mn-plant" style="min-width:220px">${opts}</select>`,
          body: (locked ? `<div class="alert alert-error" style="margin-bottom:8px">${L('ថាមពលចេញខែនេះបានបញ្ជាក់រួច។ ចុច «កែប្រែក្រោយបញ្ជាក់» ក្នុងការបញ្ជាក់ប្រចាំខែ ដើម្បីកែ។', 'Energy out of this month is confirmed. Use “Change after confirming” in Monthly confirmation to change it.')}</div>` : '') +
            `<div class="muted-sm" style="margin-bottom:8px">${L('Enter៖ ទៅនាឡិកាស្ទង់បន្ទាប់ · Shift+Enter៖ ត្រឡប់ក្រោយ · F5៖ ទៅជួរមិនទាន់បញ្ចូល · បិទភ្ជាប់ (Paste) ច្រើនក្រឡាពី Excel', 'Enter: next meter · Shift+Enter: back · F5: next row not yet entered · paste many cells from Excel')}</div>` +
            `<div class="table-wrap"><table class="data-table"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>Register</th><th class="ta-r">${L('ខែមុន', 'Last month')}</th><th>${L('ខែនេះ', 'This month')}</th><th class="ta-r">${L('ថាមពល (kWh)', 'Energy (kWh)')}</th><th>${L('ពិនិត្យ', 'Check')}</th><th>${i18n.t('status')}</th><th>${L('រូបថត', 'Photo')}</th></tr></thead>
            <tbody>${body || `<tr><td colspan="8" class="empty-cell">${L('គ្មាននាឡិកាស្ទង់បញ្ចូលដោយដៃ', 'No manual meter')}</td></tr>`}</tbody></table></div>`,
        }),
      bind($c) {
        const ins = [...$c.querySelectorAll('.mn-in')], photos = {};
        const warnPct = 20;
        const calc = i => {
          const r = rows[i], raw = ins[i].value.trim(), eC = $c.querySelector(`[data-e="${i}"]`), cC = $c.querySelector(`[data-c="${i}"]`);
          if (raw === '') { eC.textContent = '—'; cC.innerHTML = '—'; return 'empty'; }
          const v = +raw, mult = +r.x.mult || 1;
          if (isNaN(v) || !/^\d+(\.\d{1,2})?$/.test(raw)) { eC.textContent = '—'; cC.innerHTML = `<span class="err-txt">${L('លេខ ទសភាគយ៉ាងច្រើន ២ ខ្ទង់', 'Number, at most 2 decimals')}</span>`; return 'err'; }
          let d = v - r.last;
          if (d < 0) {
            const max = GenMeter.rollover(r.x.digits, r.x.dec);
            if (max !== null && r.last > max * 0.9) d = max - r.last + v;   /* register passed its maximum and started again from 0 */
            else { eC.textContent = '—'; cC.innerHTML = `<span class="err-txt">${L('តិចជាងខែមុន', 'Smaller than last month')}</span>`; return 'err'; }
          }
          const e = d * mult; eC.textContent = UI.num(e, 2);
          if (r.prevE > 0 && Math.abs(e - r.prevE) / r.prevE * 100 > warnPct) { cC.innerHTML = `<span class="warn-txt">${L('ប្រែប្រួលលើស ±' + warnPct + '% ធៀបខែមុន', 'Change over ±' + warnPct + '% against last month')}</span>`; return 'warn'; }
          cC.innerHTML = `<span class="ok-txt">${L('ត្រឹមត្រូវ', 'OK')}</span>`; return 'ok';
        };
        const draft = () => { const all = Storage.get(_mnDraft) || {}; all[m] = {}; ins.forEach((x, i) => { const r = rows[i]; if (x.value.trim() !== (r.saved ? String(r.saved.v) : '')) all[m][r.k] = x.value.trim(); }); Storage.set(_mnDraft, all); };
        ins.forEach((x, i) => {
          calc(i);
          x.addEventListener('input', () => { calc(i); draft(); });
          x.addEventListener('keydown', ev => {
            if (ev.key === 'Enter') { ev.preventDefault(); const n = ins[i + (ev.shiftKey ? -1 : 1)]; if (n) { n.focus(); n.select(); } }
            else if (ev.key === 'F5') { ev.preventDefault(); const n = ins.find((y, j) => j > i && !y.value.trim()) || ins.find(y => !y.value.trim()); if (n) n.focus(); else Toast.show(L('បានបញ្ចូលគ្រប់ជួរ', 'Every row is entered'), 'success'); }
          });
          x.addEventListener('paste', ev => {
            const t = (ev.clipboardData || window.clipboardData).getData('text'); const vals = t.split(/\r?\n/).map(l => l.split('\t')[0].trim().replace(/,/g, '')).filter(v => v !== '');
            if (vals.length < 2) return; ev.preventDefault();
            vals.forEach((v, j) => { if (ins[i + j]) { ins[i + j].value = v; calc(i + j); } }); draft();
          });
        });
        $c.querySelectorAll('[data-ph]').forEach(f => f.onchange = () => { const i = +f.dataset.ph; photos[i] = f.files[0] ? f.files[0].name : ''; $c.querySelector(`[data-phn="${i}"]`).textContent = photos[i]; });
        const ps = $c.querySelector('#mn-plant'); if (ps) ps.onchange = () => { _mnPlant = ps.value; Router.reload(); };
        const sb = $c.querySelector('#mn-save'); if (sb) sb.onclick = () => {
          if (GenReport.locked(m)) return;
          const res = ins.map((x, i) => calc(i)); const bad = res.filter(r => r === 'err').length;
          if (bad) { Toast.show(L(`មាន ${bad} ជួរពណ៌ក្រហម ត្រូវកែមុនរក្សាទុក`, `${bad} red rows to fix before saving`), 'error'); const j = res.indexOf('err'); ins[j].focus(); return; }
          const all = Storage.get(_mnKey) || {}; all[m] = all[m] || {}; const who = (AuthService.getUser && AuthService.getUser() || {}).name || 'generation';
          const at = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Phnom_Penh', hour12: false }).slice(0, 17); let n = 0;
          ins.forEach((x, i) => { const v = x.value.trim(), r = rows[i]; if (v === '' || (r.saved && String(r.saved.v) === v && !photos[i])) return;
            all[m][r.k] = { v: +v, by: who, at, src: 'hand', photo: photos[i] || (r.saved && r.saved.photo) || '' }; n++;
            DataService.logAudit(L('បញ្ចូលអំណានដោយដៃ', 'Manual reading'), r.x.serial + ' · ' + r.reg, UI.monthLabel(m) + ' · ' + v); });
          Storage.set(_mnKey, all); const d = Storage.get(_mnDraft) || {}; delete d[m]; Storage.set(_mnDraft, d);
          Toast.show(L(`បានរក្សាទុក ${n} អំណាន`, `${n} readings saved`), 'success'); Router.reload();
        };
        const first = ins.find(y => !y.value.trim()); if (first && !locked) first.focus();
      },
    };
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
        return UI.kpi({ label: L('នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'), value: all.length, sub: L('ភ្ជាប់រោងចក្រ ', 'mapped ') + mp + ' · ' + L('មិនទាន់ភ្ជាប់ ', 'not mapped ') + (all.length - mp), ring: all.length ? mp / all.length * 100 : 0 }); })()}
      ${(() => { const n = GenReport.rows().filter(r => !GenMeter.byPlant(r.id).some(x => x.role === 'Main')).length;
        return UI.kpi({ label: L('រោងចក្រគ្មាន Main', 'Plants without a Main meter'), value: n, sub: L('ត្រូវភ្ជាប់នាឡិកាស្ទង់ក្នុងទម្រង់រោងចក្រ', 'map meters in the plant form'), tone: n ? 'warn' : '' }); })()}
      ${UI.kpi({ label: i18n.t('gen_kpi_mb'), value: open, sub: UI.monthLabel(m) + ' · ' + L('កម្រិត 0.4%', 'threshold 0.4%'), badge: UI.sampleBadge(), tone: open ? 'warn' : '' })}
    </div>`;

    const rr = _filtered();
    const ms = DataService.MONTHS;
    const plantRows = rr.map(r => {
      const v = GenReport.value(r, m), y = GenReport.ytd(r, m);
      const st = _statusAt(r.name, _monthEnd(m));
      return { cls: GenReport.entered(r, m) ? 'row-hl' : '', cells: [
        `<span class="badge badge-neutral">${r.src}</span>`, UI.esc(r.type),
        `<a class="link" data-plant="${r.id}">${UI.esc(r.name)}</a>${r.code ? ` <span class="muted-sm">${UI.esc(r.code)}${r.mw ? ' · ' + r.mw + ' MW' : ''}${r.kv ? ' · ' + r.kv + ' kV' : ''}</span>` : ''}`,
        _meterCountCell(r),
        r.plan ? (GenReport.planFlags(r.plan).length ? `<span class="warn-txt" title="${UI.esc(L('ត្រូវពិនិត្យ', 'To review') + ': ' + GenReport.planFlags(r.plan).join(' · '))}">${UI.icon('alert-triangle', { cls: 'ic-inline' })}</span> ` : '') + UI.kwh(r.plan) : '—',
        v === null ? `<span class="muted-sm">${L('មិនទាន់មាន', 'Not yet')}</span>` : v === 0 ? '-' : `<span class="${v < 0 ? 'err-txt' : ''}">${UI.kwh(v)}</span>`,
        UI.kwh(y), r.plan ? UI.num(y / r.plan * 100, 2) + '%' : '—',
        st ? _stBadge(st.st) + `<div class="muted-sm">${st.from}${st.planned ? ' · ' + i18n.t('st_planned') : ''}</div>` : `<span class="muted-sm">${L('មិនទាន់កំណត់', 'Not set')}</span>`,
        `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-edit="${r.id}" data-need="enter:gen">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-del="${r.id}" data-need="enter:gen">${L('លុប', 'Delete')}</button></span>`,
      ] };
    });
    const sumBy = src => { const l = rr.filter(r => !src || r.src === src); return [GenReport.total(l, m), l.reduce((t, r) => t + GenReport.ytd(r, m), 0), l.reduce((t, r) => t + r.plan, 0)]; };
    const [gm, gy, gp] = sumBy(null);

    return {
      html: kpis +
        UI.card({ title: i18n.t('src_list') + ` <span class="badge badge-neutral">${rr.length}</span>`, sub: 'kWh',
          body: UI.table([
            { label: L('ប្រភព', 'Source') }, { label: L('ប្រភេទ', 'Type') }, { label: L('រោងចក្រ', 'Plant') }, { label: L('នាឡិកាស្ទង់', 'Meters') }, { label: L('ផែនការ ២០២៦', 'Plan 2026'), align: 'r' },
            { label: UI.monthLabel(m), align: 'r' }, { label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), align: 'r' }, { label: L('អត្រា (%)', 'Rate (%)'), align: 'r' },
            { label: i18n.t('st_now') }, { label: '' },
          ], plantRows, { foot: [i18n.t('total'), '', rr.length + ' ' + L('រោងចក្រ', 'plants'), GenMeter.list().filter(x => x.plantId).length + ' ' + L('ក្នុង ELMS', 'in ELMS'), UI.kwh(gp), UI.kwh(gm), UI.kwh(gy), gp ? UI.num(gy / gp * 100, 2) + '%' : '', '', ''] }) +
          `` }),
      actions: `<button class="btn btn-primary btn-sm" id="src-add" data-need="enter:gen">${UI.icon('plus')} ${i18n.t('src_add')}</button>`,
      bind($c) {
        $c.querySelectorAll('[data-plant]').forEach(a => a.addEventListener('click', () => {
          const r = GenReport.find(a.dataset.plant), code = r && GenReport.METER_CODE[r.name];
          if (r && GenMeter.byPlant(r.id).length) _plantMetersModal(r);
          else if (code) _meterModal(code); else Toast.show(L('មិនទាន់មានបញ្ជីនាឡិកាស្ទង់សម្រាប់រោងចក្រនេះ', 'No meter list for this plant yet'), 'info');
        }));
        const b = $c.querySelector('#src-add'); if (b) b.onclick = () => _plantModal(null);
        $c.querySelectorAll('[data-edit]').forEach(x => x.onclick = () => _plantModal(x.dataset.edit));
        $c.querySelectorAll('[data-del]').forEach(x => x.onclick = () => {
          const r = GenReport.find(x.dataset.del);
          if (GenReport.hasData(r)) { Toast.show(GenReport.remove(r.id)[0], 'warning', 5000); return; }
          Modal.confirm({ title: L('លុបរោងចក្រ', 'Delete plant') + ' · ' + UI.esc(r.name), message: L('លុបរោងចក្រនេះចេញពីបញ្ជី? ការលុបត្រូវកត់ក្នុង Audit log។', 'Delete this plant from the list? The delete is kept in the audit log.'),
            confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
            onConfirm: () => { const e = GenReport.remove(r.id); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success'); Router.reload(); } });
        });
      },
    };
  }

  /* ═══ Meters tab: master list of plant meters (separate from plants) ═══ */
  function _meters() {
    const all = GenMeter.list();
    const T = DataService.GEN_TOTALS, inv = DataService.GEN_INVENTORY;
    const mapped = all.filter(m => m.plantId).length, manual = all.filter(m => m.data === 'manual').length, fromO = all.filter(m => m.src === 'OMMD').length;
    const plants = GenReport.rows().filter(p => all.some(m => m.plantId === p.id));
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      ${UI.kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'), value: all.length, sub: 'OMMD ' + fromO + ' · ELMS ' + (all.length - fromO) })}
      ${UI.kpi({ icon: 'network', label: L('ភ្ជាប់នឹងរោងចក្រ', 'Mapped to a plant'), value: mapped + ' / ' + all.length, sub: all.length - mapped ? L('មិនទាន់ភ្ជាប់ ', 'not mapped ') + (all.length - mapped) : L('ភ្ជាប់ទាំងអស់', 'all mapped'), tone: all.length - mapped ? 'warn' : 'ok', ring: all.length ? mapped / all.length * 100 : 0 })}
      ${UI.kpi({ icon: 'wrench', label: L('បញ្ចូលដោយដៃ', 'Entered by hand'), value: manual, sub: L('នាឡិកាស្ទង់គ្មាន HES', 'meters without HES') })}
    </div>`;
    const sel = (id, list) => `<select class="form-input gm-f" id="${id}">${list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
    const filters = `<div class="gm-filters">
      <input class="form-input gm-f" id="gmf-q" placeholder="${L('ស្វែងរកលេខសេរី ម៉ាក ម៉ូដែល…', 'Search serial, brand, model…')}">
      ${sel('gmf-plant', [['', L('រោងចក្រទាំងអស់', 'All plants')], ['-', L('មិនទាន់ភ្ជាប់', 'Not mapped')]].concat(plants.map(p => [p.id, UI.esc(p.name)])))}
      ${sel('gmf-src', [['', L('ប្រភពទាំងអស់', 'All sources')], ['OMMD', 'OMMD'], ['ELMS', 'ELMS']])}
      ${sel('gmf-role', [['', L('តួនាទីទាំងអស់', 'All roles')], ['Main', 'Main'], ['Backup', 'Backup']])}
      ${sel('gmf-data', [['', L('ទិន្នន័យទាំងអស់', 'All data')], ['HES', 'HES'], ['manual', L('ដោយដៃ', 'Manual')]])}
    </div>`;
    const invTable = UI.table([
      { label: L('ប្រភេទប្រភព', 'Source type') }, { label: L('រោងចក្រ', 'Plants'), align: 'r' },
      { label: 'Landis+Gyr', align: 'r' }, { label: 'EDMI', align: 'r' }, { label: 'Mitsubishi', align: 'r' }, { label: 'CEWE', align: 'r' },
      { label: i18n.t('meters'), align: 'r' }, { label: L('កូដរោងចក្រ', 'Plant codes') },
    ], inv.map(r => [i18n.t(r.type), r.plants, r.lg, r.edmi, r.mit, r.cewe, `<strong>${r.meters}</strong>`, `<span class="muted-sm">${r.codes}</span>`]),
    { foot: [i18n.t('total'), T.rows, T.lg, T.edmi, T.mit, T.cewe, T.meters, ''] });
    return {
      bar: false,
      html: kpis +
        UI.card({ title: L('បញ្ជីនាឡិកាស្ទង់', 'Meter list') + ` <span class="badge badge-neutral" id="gm-count">${all.length}</span>`,
          body: filters + '<div id="gm-table"></div>' +
            ``, cls: 'mb-md' }) +
        UI.card({ title: i18n.t('gen_inventory'), right: UI.studyBadge('5.A.1'), body: invTable }),
      actions: `<button class="btn btn-primary btn-sm" id="gm-add" data-need="enter:gen">${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</button>`,
      bind($c) {
        const $t = $c.querySelector('#gm-table');
        const v = id => $c.querySelector('#' + id).value;
        function draw() {
          const q = v('gmf-q').trim().toLowerCase(), pl = v('gmf-plant');
          const list = GenMeter.list().filter(m => (!q || [m.serial, m.brand, m.model].join(' ').toLowerCase().includes(q)) &&
            (!pl || (pl === '-' ? !m.plantId : m.plantId === pl)) && (!v('gmf-src') || m.src === v('gmf-src')) &&
            (!v('gmf-role') || m.role === v('gmf-role')) && (!v('gmf-data') || m.data === v('gmf-data')));
          $t.innerHTML = _meterTable(list, GenMeter.list().length);
          $c.querySelector('#gm-count').textContent = list.length === GenMeter.list().length ? list.length : list.length + ' / ' + GenMeter.list().length;
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
        }
        $c.querySelectorAll('.gm-f').forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', draw));
        draw();
        const add = () => _gmModal(null, { onDone: () => Router.reload() });
        const g = $c.querySelector('#gm-add'); if (g) g.onclick = add;
        $t.addEventListener('click', e => {
          const ed = e.target.closest('[data-gm-edit]'), del = e.target.closest('[data-gm-del]'), nw = e.target.closest('[data-gm-new]'), pl = e.target.closest('[data-gm-plant]'), mp = e.target.closest('[data-gm-map]');
          if (nw) add();
          if (mp) _pickPlant(mp.dataset.gmMap);
          if (pl) { const p = GenReport.find(pl.dataset.gmPlant); if (p) _plantMetersModal(p); }
          if (ed) _gmModal(ed.dataset.gmEdit, { onDone: () => Router.reload() });
          if (del) {
            const mt = GenMeter.find(del.dataset.gmDel);
            if (mt.plantId) { Toast.show(GenMeter.remove(mt.id)[0], 'warning', 5000); return; }
            Modal.confirm({ title: L('លុបនាឡិកាស្ទង់', 'Delete meter') + ' · ' + UI.esc(mt.serial), message: L('លុបនាឡិកាស្ទង់នេះចេញពីបញ្ជី? ការលុបត្រូវកត់ក្នុង Audit log។', 'Delete this meter from the list? The delete is kept in the audit log.'),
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
    if (first) first.focus();
    else { const e = bd.querySelector('#pm-err, #gm-err'); if (e) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  /* ── report-based plants: type filter of the Generation filter bar ── */
  function _filtered() {
    const map = { t_fuel: ['Fuel'], t_hydro: ['Hydro', 'Laos (Hydro)'], t_coal: ['Coal'], t_biomass: ['Biomass'], t_solar: ['Solar'] };
    const f = typeof ModuleTop !== 'undefined' ? ModuleTop.getFilter('gen', 'type') : 'all';
    return GenReport.rows().filter(r => f === 'all' || (map[f] || []).includes(r.type));
  }
  /* status periods by plant name: entered in ELMS; ODMPI COD date from the Planning Dept */
  function _periods(name) {
    /* COD entered in the plant form starts status “commercial” */
    const pl = GenReport.rows().find(p => p.name === name), cod = (pl && pl.cod) || (name === 'ODMPI' ? '2026-12-01' : '');
    const base = cod ? [{ st: 'st_commercial', from: cod, planned: true }] : [];
    return base.concat((Storage.get('gen_status_extra') || {})[name] || []).sort((a, b) => a.from.localeCompare(b.from));
  }
  /* COD: the start date of status “commercial” in Status by date */
  function _codOf(name) { const c = name && (_periods(name).find(p => p.planned) || _periods(name).find(p => p.st === 'st_commercial')); return c ? c.from : ''; }
  function _statusAt(name, date) {
    const ps = _periods(name).filter(e => e.from <= date);
    return ps.length ? ps[ps.length - 1] : null;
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
          <div class="form-group"><label class="form-label">${L('ម្ចាស់', 'Owner')} <span class="req">*</span></label><select class="form-input" id="pm-own"><option value="">—</option>${[['EDC', 'EDC'], ['IPP', 'IPP'], ['Import', L('នាំចូល', 'Import')]].map(([v, t]) => `<option value="${v}"${id && v === GenReport.ownOf(r) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${L('ឈ្មោះម្ចាស់រោងចក្រ', 'Plant owner name')} <span class="req">*</span></label><input class="form-input" id="pm-owner" value="${UI.esc(r.owner || (id && r.src === 'EDC' ? 'EDC' : ''))}"></div>
          <div class="form-group"><label class="form-label">${L('ក្រុមហ៊ុន', 'Company')} ${id ? '' : '<span class="req">*</span>'} ${UI.sampleBadge()}</label><select class="form-input" id="pm-site"><option value="">—</option>${opt(GenReport.OMMD_SITES, r.site)}</select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${L('ទីតាំង', 'Location')} ${id ? '' : '<span class="req">*</span>'}</label><select class="form-input" id="pm-prov"><option value="">—</option>${opt(GenReport.PROVINCES, r.prov)}</select></div>
          <div class="form-group"><label class="form-label">${L('អានុភាពដំឡើង (MW)', 'Installed capacity (MW)')} <span class="req">*</span></label><input class="form-input" id="pm-mw" inputmode="decimal" value="${r.mw === undefined ? '' : r.mw}"></div>
        </div>
        <div class="gm-step">${L('ការភ្ជាប់បណ្តាញ', 'Grid connection')}</div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${L('តង់ស្យុងភ្ជាប់', 'Connection voltage')} <span class="req">*</span></label><select class="form-input" id="pm-kv"><option value="">—</option>${GenReport.KVS.map(k => `<option value="${k}"${String(r.kv) === k ? ' selected' : ''}>${k} kV</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ផ្គត់ផ្គង់ផ្ទាល់ 22 ឬ 35 kV', 'Direct supply 22 or 35 kV')} <span class="req">*</span></label><select class="form-input" id="pm-direct"><option value="">—</option><option value="no"${id && r.direct !== 'yes' ? ' selected' : ''}>${L('គ្មាន', 'No')}</option><option value="yes"${r.direct === 'yes' ? ' selected' : ''}>${L('មាន', 'Yes')}</option></select></div>
        </div>
        <div class="gm-step">${L('COD និងផែនការ', 'COD and plan')}</div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Commercial Operations Date (COD)</label><input class="form-input" id="pm-cod" type="date" value="${r.cod || _codOf(r.name) || ''}"><div class="form-hint">${L('ពីនាយកដ្ឋានផែនការ · ចាប់ផ្តើមស្ថានភាព «ពាណិជ្ជកម្ម»', 'From the Planning Dept · starts status “commercial”')}</div></div>
          <div class="form-group"><label class="form-label">${L('ផែនការប្រចាំឆ្នាំ ២០២៦ (kWh)', 'Annual plan 2026 (kWh)')} <span class="req">*</span></label><input class="form-input" id="pm-plan" inputmode="numeric" value="${r.plan === '' ? '' : r.plan}"><div class="form-hint" id="pm-plan-flag"></div></div>
        </div>
        <div class="form-group"><label class="form-label">${L('កំណត់សម្គាល់', 'Note')}</label><input class="form-input" id="pm-note" value="${UI.esc(r.note || '')}"></div>
        ${id ? `<div class="form-group" id="pm-why-g" style="display:none"><label class="form-label">${L('មូលហេតុកែប្រែផែនការ', 'Reason for changing the plan')} <span class="req">*</span></label><input class="form-input" id="pm-planWhy"></div>` : ''}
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
    bd.querySelector('#pm-own').onchange = () => render();
    const free = () => GenMeter.list().filter(m => !m.plantId || m.plantId === id || rows.some(x => x.meterId === m.id));
    /* start reading shown with the meter's digits, 0 by default (8 digits, 2 decimals: 00000000.00) */
    const padRead = (v, dg, dc) => {
      dg = parseInt(dg, 10) || 0; dc = parseInt(dc, 10) || 0;
      const n = v === undefined || v === null || String(v).trim() === '' ? 0 : +String(v).replace(/,/g, '');
      if (isNaN(n)) return String(v);
      const [ip, fp = ''] = n.toFixed(dc).split('.');
      return (dg ? ip.padStart(dg, '0') : ip) + (dc ? '.' + fp : '');
    };
    function render() {
      const $e = bd.querySelector('#pm-err'); if ($e) $e.innerHTML = '';
      if (!rows.length) { $map.innerHTML = `<div class="muted-sm" style="padding:10px;border:1px dashed var(--c-border,#ccc);border-radius:8px">${L('មិនទាន់មាននាឡិកាស្ទង់', 'No meter yet')}</div>`; return; }
      const meters = free(); ptSync();
      rows.forEach(x => { const m0 = GenMeter.find(x.meterId), cs = m0 ? m0.regs || [] : []; x.regs = x.regs || {}; cs.forEach(k => { const v0 = x.regs[k] || {}; if (v0.first === undefined || v0.first === null || String(v0.first).trim() === '') x.regs[k] = Object.assign({}, v0, { first: 0 }); }); if (cs.length > 1 && x.regs && x.regs[cs[0]]) cs.slice(1).forEach(k => { x.regs[k] = Object.assign({}, x.regs[k], { install: x.regs[cs[0]].install }); }); });
      const R = ' <span class="req">*</span>';
      /* one line per reading code (as the meter register list): meter, line, type, role and data once per meter; tariff, install date, start reading and unit per code */
      const head = [L('នាឡិកាស្ទង់', 'Meter'), L('ខ្សែបណ្តាញ', 'Line'), L('ប្រភេទ', 'Type') + R, L('តួនាទី', 'Role') + R, L('វិធីទទួលទិន្នន័យ', 'How data comes in') + R,
        L('ផ្ទាក់នាឡិកា', 'Meter unit'), L('លេខកូដស្រង់អំណាន', 'Reading code'), L('តារាងតម្លៃ', 'Tariff') + R, L('ថ្ងៃដំឡើង', 'Install date') + R, L('អំណានចាប់ផ្តើម', 'Start reading') + R, ''];
      let body = '';
      rows.forEach((x, i) => {
        const mt = GenMeter.find(x.meterId), codes = mt ? (mt.regs || []) : [];
        const ptOpts = v => `<option value="">—</option>${GenMeter.POINTS.map(p => `<option value="${p.id}"${p.id === v ? ' selected' : ''}>${L(p.km, p.en)}</option>`).join('')}`;
        const roleOpts = v => `<option value="">—</option>${['Main', 'Backup'].map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}`;
        const dataLbl = x.data === 'HES' ? 'HES' : x.data === 'manual' ? L('បញ្ចូលដោយដៃ', 'Entered by hand') : '—';
        /* the first line edits the meter; each next line shows the same meter and data, and has its own line, type and role (they start as the first line's) */
        const lead = (j, c) => {
          if (j === 0) return `<td><select class="form-input fr-meter" data-r="${i}" data-f="meterId"><option value="">—</option>${meters.filter(m => m.id === x.meterId || !rows.some(y => y.meterId === m.id)).map(m => `<option value="${m.id}"${m.id === x.meterId ? ' selected' : ''}>${UI.esc(m.serial)} · ${m.brand}</option>`).join('')}</select></td>
            <td><input class="form-input fr-line" maxlength="40" data-r="${i}" data-f="line" value="${UI.esc(x.line || '')}" title="${L('ឈ្មោះខ្សែ ទុកទទេបានពេលមានខ្សែតែមួយ', 'Line name; may stay blank when there is one line')}"></td>
            <td><select class="form-input fr-line" data-r="${i}" data-f="point">${ptOpts(x.point)}</select></td>
            <td><select class="form-input fr-role" data-r="${i}" data-f="role">${roleOpts(x.role)}</select></td>
            <td><select class="form-input fr-data" data-r="${i}" data-f="data"><option value="">—</option>${[['HES', 'HES'], ['manual', L('បញ្ចូលដោយដៃ', 'Entered by hand')]].map(([v, t]) => `<option value="${v}"${v === x.data ? ' selected' : ''}>${t}</option>`).join('')}</select></td>`;
          const v = (x.regs || {})[c] || {}, mt0 = GenMeter.find(x.meterId);
          return `<td><div class="form-input is-ro fr-meter">${mt0 ? UI.esc(mt0.serial) + ' · ' + UI.esc(mt0.brand) : '—'}</div></td>
            <td><input class="form-input fr-line" maxlength="40" data-rc="${i}" data-c="${UI.esc(c)}" data-f="line" value="${UI.esc(v.line === undefined ? x.line || '' : v.line)}"></td>
            <td><select class="form-input fr-line" data-rc="${i}" data-c="${UI.esc(c)}" data-f="point">${ptOpts(v.point === undefined ? x.point : v.point)}</select></td>
            <td><select class="form-input fr-role" data-rc="${i}" data-c="${UI.esc(c)}" data-f="role">${roleOpts(v.role === undefined ? x.role : v.role)}</select></td>
            <td><div class="form-input is-ro fr-data">${dataLbl}</div></td>`;
        };
        const del = `<td class="fr-del"><button class="btn btn-ghost btn-sm" data-r-del="${i}" title="${L('ដកចេញ', 'Remove')}">✕</button></td>`;
        if (!codes.length) {
          body += `<tr class="fr-first">${lead(0)}<td colspan="5" class="muted-sm">${mt ? L('នាឡិកាស្ទង់នេះមិនទាន់មានលេខកូដស្រង់អំណាន៖ បន្ថែមក្នុងទម្រង់នាឡិកាស្ទង់', 'This meter has no reading code yet: add it in the meter form') : L('ជ្រើសនាឡិកាស្ទង់សិន', 'Choose the meter first')}</td>${del}</tr>`;
          return;
        }
        codes.forEach((c, j) => {
          const rg = GenConf.reg(c), ti = pt.findIndex(t => t.meterId === mt.id && t.reg === c), t = pt[ti] || {}, v = (x.regs || {})[c] || {};
          body += `<tr class="${j === 0 ? 'fr-first' : 'fr-next'}">${lead(j, c)}
            <td><span class="pt-unit">${UI.esc(rg ? rg.unit : '')}</span></td>
            <td class="fr-code"><code>${UI.esc(c)}</code>${rg && rg.note ? ` <span class="muted-sm">${UI.esc(rg.note)}</span>` : ''}</td>
            <td><select class="form-input fr-tf pt-f${t.tariff ? '' : ' tf-empty'}" data-i="${ti}" data-k="tariff"><option value="">${L('ជ្រើសតារាងតម្លៃ', 'Choose a tariff')}</option>${GenConf.tariffs().filter(y => !rg || y.unit === rg.unit).map(y => `<option value="${UI.esc(y.code)}"${y.code === t.tariff ? ' selected' : ''}>${UI.esc(y.code)} · ${UI.esc(y.name)}</option>`).join('')}</select></td>
            <td>${j === 0 ? `<input class="form-input fr-date" type="date" data-rc="${i}" data-c="${UI.esc(c)}" data-f="install" data-all="1" value="${UI.esc(v.install || '')}">` : `<div class="form-input is-ro fr-date" data-inst="${i}">${UI.esc((((x.regs || {})[codes[0]] || {}).install || '').split('-').reverse().join('/') || '—')}</div>`}</td>
            <td><input class="form-input fr-num" inputmode="decimal" data-dig="${parseInt(mt.digits, 10) || ''}" data-dec="${parseInt(mt.dec, 10) || 0}" title="${parseInt(mt.digits, 10) ? L('យ៉ាងច្រើន ' + parseInt(mt.digits, 10) + ' ខ្ទង់ និងទសភាគ ' + (parseInt(mt.dec, 10) || 0) + ' ខ្ទង់', 'At most ' + parseInt(mt.digits, 10) + ' digits and ' + (parseInt(mt.dec, 10) || 0) + ' decimals') : ''}" data-rc="${i}" data-c="${UI.esc(c)}" data-f="first" value="${UI.esc(padRead(v.first, mt.digits, mt.dec))}"></td>
            ${j === 0 ? del : '<td></td>'}</tr>`;
        });
      });
      $map.innerHTML = `<div class="table-wrap"><table class="data-table fr-reg"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
      $map.querySelectorAll('[data-r]').forEach(el => el.onchange = () => { const x = rows[+el.dataset.r]; x[el.dataset.f] = el.value;
        if (el.dataset.f === 'meterId') { const m = GenMeter.find(el.value); x.data = m ? m.data || '' : ''; x.regs = m ? GenMeter.regStart(m) : {}; }
        if (['meterId', 'point', 'role'].includes(el.dataset.f)) render(); });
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
        if (el.dataset.all) $map.querySelectorAll(`[data-inst="${el.dataset.rc}"]`).forEach(d => { d.textContent = el.value ? el.value.split('-').reverse().join('/') : '—'; });
      });
      $map.querySelectorAll('.pt-f').forEach(el => el.onchange = () => { const t = pt[+el.dataset.i]; if (t) { t.tariff = el.value; el.classList.toggle('tf-empty', !el.value); } });
      $map.querySelectorAll('[data-r-del]').forEach(el => el.onclick = () => { rows.splice(+el.dataset.rDel, 1); render(); });
    }
    if (preMeter && !rows.some(x => x.meterId === preMeter)) rows.push({ meterId: preMeter, point: '', line: '', role: '', data: (GenMeter.find(preMeter) || {}).data || '', regs: GenMeter.regStart(GenMeter.find(preMeter) || {}) });
    render();
    bd.querySelector('[data-map-add]').onclick = () => {
      const left = free().filter(m => !rows.some(x => x.meterId === m.id));
      if (!left.length) { Toast.show(L('គ្មាននាឡិកាស្ទង់ទំនេរ៖ សូមបង្កើតនាឡិកាស្ទង់ថ្មី', 'No free meter: create a new meter'), 'info'); return; }
      rows.push({ meterId: '', point: '', line: '', role: '', data: '', regs: {} }); render();
    };
    bd.querySelector('[data-map-new]').onclick = () => _gmModal(null, { onDone: mid => { rows.push({ meterId: mid, point: '', line: '', role: '', data: (GenMeter.find(mid) || {}).data || '', regs: GenMeter.regStart(GenMeter.find(mid) || {}) }); render(); } });
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    const pIn = bd.querySelector('#pm-plan'), oldPlan = id ? +r.plan : 0;
    const pChk = () => {
      const f = GenReport.planFlags(pIn.value, oldPlan || null), now = +String(pIn.value).replace(/,/g, '');
      bd.querySelector('#pm-plan-flag').innerHTML = f.length ? `<span class="warn-txt">⚠ ${L('ត្រូវពិនិត្យ', 'To review')}: ${f.join(' · ')}</span>` : '';
      const w = bd.querySelector('#pm-why-g'); if (w) w.style.display = id && now !== oldPlan ? '' : 'none';
    };
    pIn.addEventListener('input', pChk); pChk();
    const fxSync = () => { const c = GenFormula.fxCurrent(bd.querySelector('#pm-fx').value); const ex = bd.querySelector('#pm-fx-expr'); ex.textContent = c ? L('ថាមពលចេញ', 'Energy out') + ' = ' + GenFormula.expr(c.terms) + ' · ' + c.ver + ' · ' + L('ពី', 'from') + ' ' + c.from : '—'; ex.title = ex.textContent; };
    bd.querySelector('#pm-fx').addEventListener('change', fxSync); fxSync();
    bd.querySelector('[data-ok]').onclick = () => {
      const v = k => bd.querySelector('#pm-' + k).value;
      const x = { code: v('code'), src: v('own') === 'EDC' ? 'EDC' : v('own') ? 'IPPs' : '', own: v('own'), kind: v('kind'), type: v('type'), name: v('name'), prov: v('prov'), mw: v('mw'), kv: v('kv'), direct: v('direct'),
        owner: v('owner'), site: v('site'), cod: v('cod'), plan: v('plan'), note: v('note'), planWhy: id ? v('planWhy') : '', tariffs: (ptSync(), pt.filter(t => rows.some(x => x.meterId === t.meterId))), lat: r.lat, lng: r.lng };
      const fx = bd.querySelector('#pm-fx').value;
      const codOld = r.cod || _codOf(r.name) || '';
      const tfMiss = x.tariffs.filter(t => !t.tariff).map(t => (GenMeter.find(t.meterId) || {}).serial + ' · ' + t.reg);
      const e = (tfMiss.length ? [L('ត្រូវជ្រើសតារាងតម្លៃ៖ ', 'Choose a tariff: ') + tfMiss.join(', ')] : []).concat(GenReport.check(x, id || null)).concat(x.cod !== codOld && [x.cod, codOld].some(d => d && _lockedDate(d)) ? [L('COD ស្ថិតក្នុងខែដែលថាមពលចេញបានបញ្ជាក់រួច', 'COD is in a month whose energy out is already confirmed')] : []).concat(GenMeter.checkMap(rows, !id)).concat(!id && !fx ? [L('ត្រូវជ្រើសរូបមន្តថាមពលចេញ', 'Choose the energy-out formula')] : []);
      if (e.length) { bd.querySelector('#pm-err').innerHTML = _msg(e, 'err'); _markReq(bd); return; }
      const e2 = id ? GenReport.edit(id, x) : GenReport.add(x);
      if (e2.length) { bd.querySelector('#pm-err').innerHTML = _msg(e2, 'err'); return; }
      const pid = id || (GenReport.rows().find(p => p.name === x.name.trim()) || {}).id;
      GenMeter.assign(pid, x.name.trim(), rows);
      GenFormula.setUse(pid, fx, x.name.trim());
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ── meter form: create a meter in ELMS (meters in OMMD come from OMMD and are only mapped, not created) ── */
  function _gmModal(mid, opts) {
    opts = opts || {};
    const m = mid ? GenMeter.find(mid) : { src: 'ELMS', serial: '', brand: '', model: '', type: '', digits: '', dec: '', regs: [], data: '', install: '', first: '', seal: '' };
    const fromOmmd = m.src === 'OMMD';   /* an OMMD meter: device fields come from OMMD and are shown read-only */
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const sel = (id, list, v) => `<select class="form-input" id="${id}"><option value="">—</option>${list.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${val}"${String(val) === String(v) ? ' selected' : ''}>${lab}</option>`; }).join('')}</select>`;
    const inp = (id, v, ph, extra) => `<input class="form-input" id="${id}" value="${UI.esc(v === undefined || v === null ? '' : String(v))}"${extra || ''}>`;
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${mid ? L('កែប្រែនាឡិកាស្ទង់', 'Edit meter') + ' · ' + UI.esc(m.serial) : L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</div></div>
      <div class="modal-body">
        <div class="gm-step">${L('ឧបករណ៍', 'Device')}</div>
        <div class="form-row" style="grid-template-columns:1fr">
          <div class="form-group"><label class="form-label">${L('លេខសេរី', 'Serial number')} <span class="req">*</span></label>${inp('gm-serial', m.serial, '', fromOmmd ? ' readonly' : '')}</div>
        </div>
        <div class="form-row" style="grid-template-columns:1fr 1fr 1fr">
          <div class="form-group"><label class="form-label">${L('ម៉ាក', 'Brand')} <span class="req">*</span></label>${sel('gm-brand', GenMeter.BRANDS, m.brand)}</div>
          <div class="form-group"><label class="form-label">${L('ម៉ូដែល', 'Model')}</label>${inp('gm-model', m.model)}</div>
          <div class="form-group"><label class="form-label">${L('ប្រភេទឧបករណ៍', 'Device type')} <span class="req">*</span></label>${sel('gm-type', GenMeter.TYPES.map(t => [t, t === 'Mechanical' ? L('មេកានិច', 'Mechanical') : t]), m.type)}</div>
        </div>
        <div class="gm-step">${L('នាឡិកាស្ទង់', 'Meter')}</div>
        <div class="form-group"><label class="form-label">${L('មេគុណ/ខ្ទង់អំណាន/ខ្ទង់ទសភាគ', 'Multiplier / reading digits / decimals')} <span class="req">*</span></label>
          <div class="gm-mdd">${inp('gm-mult', m.mult !== undefined ? m.mult : (mid ? 1 : ''), '', ' inputmode="decimal" title="' + L('មេគុណ', 'Multiplier') + '"')}${inp('gm-dig', m.digits, '', ' inputmode="numeric" title="' + L('ខ្ទង់អំណាន', 'Reading digits') + '"')}${inp('gm-dec', m.dec, '', ' inputmode="numeric" title="' + L('ខ្ទង់ទសភាគ', 'Decimals') + '"')}</div></div>
        <div class="form-group"><div class="rg-top"><label class="form-label">Register <span class="req">*</span></label><span class="rg-acts"><a class="link" data-rg-add>${UI.icon('plus', { cls: 'ic-inline' })} ${L('បន្ថែម', 'Add')}</a><a class="link" data-rg-del>${UI.icon('x', { cls: 'ic-inline' })} ${L('លុប', 'Delete')}</a></span></div>
          <div class="rg-table" id="gm-regs"></div></div>
        <div class="form-group"><label class="form-label">${L('បិទសំណរដោយ', 'Sealed by')}</label>${inp('gm-seal', m.seal)}</div>
        <div id="gm-err"></div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
        
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = s => bd.querySelector(s);
    function syncSrc() { ['#gm-brand', '#gm-model', '#gm-type'].forEach(k => { $(k).disabled = fromOmmd; }); }
    function syncCalc() {
      const r = GenMeter.rollover($('#gm-dig').value, $('#gm-dec').value);
      return r;
    }
    /* registers: one row per register (unit, code, note), like the Oone reading code table; click a row, then Delete */
    let rg = (m.regs || []).map(c => ({ unit: (GenConf.reg(c) || {}).unit || 'kWh', code: c, note: (m.regNotes || {})[c] || '' })), rgSel = -1;
    const rgRender = () => {
      const opt = u => GenConf.regs().filter(r => !u || r.unit === u);
      $('#gm-regs').innerHTML = `<div class="rg-row rg-h"><span>${L('ផ្ទាក់នាឡិកា', 'Meter unit')}</span><span>Register</span><span>${L('ចំណាំ/សម្គាល់', 'Note')}</span></div>` +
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
    syncSrc(); syncCalc();
    $('[data-x]').onclick = () => bd.remove();
    $('[data-ok]').onclick = () => {
      const x = { src: fromOmmd ? 'OMMD' : 'ELMS', serial: $('#gm-serial').value, brand: $('#gm-brand').value, model: $('#gm-model').value, type: $('#gm-type').value,
        mult: $('#gm-mult').value, digits: $('#gm-dig').value, dec: $('#gm-dec').value, regs: rg.map(r => r.code), regNotes: rg.reduce((o, r) => { if (r.code && r.note.trim()) o[r.code] = r.note.trim(); return o; }, {}),
        seal: $('#gm-seal').value };
      const res = mid ? GenMeter.edit(mid, x) : GenMeter.add(x);
      if (res.errors.length) { $('#gm-err').innerHTML = _msg(res.errors, 'err'); _markReq(bd); return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success');
      if (opts.onDone) opts.onDone(res.id);
    };
  }

  /* ── meter table (Meters tab) ── */
  function _meterTable(list, total) {
    if (!total) return `<div class="gm-empty">${UI.icon('gauge')}<div><strong>${L('មិនទាន់មាននាឡិកាស្ទង់ក្នុង ELMS', 'No meter in ELMS yet')}</strong><div class="muted-sm">${L('នាឡិកាស្ទង់ពី OMMD បង្ហាញដោយស្វ័យប្រវត្តិ · បង្កើតក្នុង ELMS តែនាឡិកាស្ទង់ដែលគ្មានក្នុង OMMD', 'Meters in OMMD appear by themselves · create in ELMS only meters that are not in OMMD')}</div></div><button class="btn btn-primary btn-sm" data-gm-new data-need="enter:gen">${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</button></div>`;
    if (!list.length) return `<div class="muted-sm" style="padding:12px 0">${L('គ្មាននាឡិកាស្ទង់ត្រូវនឹងការច្រោះ', 'No meter matches the filter')}</div>`;
    const plantName = (pid, mid) => { const p = pid && GenReport.find(pid); return p ? `<a class="link" data-gm-plant="${p.id}">${UI.esc(p.name)}</a>` : `<span class="warn-txt">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</span> <a class="link" data-gm-map="${mid}" data-need="enter:gen">${L('ភ្ជាប់', 'Map')}</a>`; };
    return UI.table([
      { label: L('លេខសេរី', 'Serial') }, { label: L('ប្រភព', 'Source') }, { label: L('ម៉ាក · ប្រភេទ', 'Brand · type') }, { label: L('រោងចក្រ', 'Plant') },
      { label: L('ខ្សែបណ្តាញ', 'Line') }, { label: L('តួនាទី', 'Role') },
      { label: L('ទិន្នន័យ', 'Data') }, { label: '' },
    ], list.map(m => [
      `<strong>${UI.esc(m.serial)}</strong>`, `<span class="badge ${m.src === 'OMMD' ? 'badge-neutral' : 'badge-info'}">${m.src}</span>`, UI.esc(m.brand) + (m.model ? ' ' + UI.esc(m.model) : '') + ' · ' + (m.type === 'Mechanical' ? L('មេកានិច', 'Mechanical') : m.type),
      plantName(m.plantId, m.id), m.point ? GenMeter.pointName(m.point, m.line || '') : '—', m.role || '—',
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
  function _newPlants() { return GenReport.rows().filter(r => String(r.id).charAt(0) === 'N'); }
  function _newPlantState(r) {
    if (!GenMeter.byPlant(r.id).some(x => x.role === 'Main')) return `<span class="badge badge-warning">${L('គ្មាននាឡិកាស្ទង់ Main', 'No Main meter')}</span>`;
    if (!GenFormula.versions(r.id).length) return `<a class="link" data-go="/setup/formulas">${L('មិនទាន់មានរូបមន្ត', 'No formula yet')}</a>`;
    return `<span class="badge badge-neutral">${L('រង់ចាំអំណាន', 'Waiting for reading')}</span>`;
  }

  /* ── Swap Main ↔ Backup at a metering point, from a date ── */
  function _swapModal(pid0) {
    const mo = DataService.getMonth();
    const pts = pid => { const ms0 = GenMeter.byPlant(pid).filter(m => m.point); return [...new Set(ms0.map(GenMeter.ptKey))].filter(k => { const at = ms0.filter(m => GenMeter.ptKey(m) === k); return at.some(m => m.role === 'Main') && at.some(m => m.role === 'Backup'); }); };
    const plants = GenReport.rows().filter(p => pts(p.id).length);
    if (!plants.length) { Toast.show(L('គ្មានរោងចក្រដែលមានទាំង Main និង Backup ក្នុង ELMS៖ ភ្ជាប់នាឡិកាស្ទង់ក្នុងទម្រង់រោងចក្រសិន', 'No plant has both a Main and a Backup in ELMS: map the meters in the plant form first'), 'info'); return; }
    const t = new Date().toISOString().slice(0, 10);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide sw-modal">
      <div class="modal-header"><div class="modal-title">${L('ប្រៀបធៀប និងប្តូរ Main ↔ Backup', 'Compare and swap Main ↔ Backup')} · ${UI.monthLabel(mo)}</div></div>
      <div class="modal-body">
        <div id="sw-err"></div>
        <div class="form-group"><label class="form-label">${i18n.t('plant')} <span class="req">*</span></label><select class="form-input" id="sw-plant"><option value="">—</option>${plants.map(p => `<option value="${p.id}"${p.id === pid0 ? ' selected' : ''}>${UI.esc(p.name)}</option>`).join('')}</select></div>
        <div class="sw-step"><span>① ${L('ប្រៀបធៀប', 'Compare')}</span><span class="sw-reg"><label class="muted-sm">${L('លេខកូដស្រង់អំណាន', 'Reading code')}</label><select class="form-input" id="sw-reg"><option value="2.8.0">kWh · 2.8.0 · Export</option><option value="1.8.0">kWh · 1.8.0 · Import</option></select></span></div>
        <div id="sw-list"></div>
        <div class="sw-step sw-step2">② ${L('ប្តូរ Main ↔ Backup', 'Swap Main ↔ Backup')} <span class="muted-sm">${L('បើគ្រាន់តែមើល ចុច «បិទ»', 'Only looking? Click “Close”')}</span></div>
        <div id="sw-now"></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${L('ចាប់ពីថ្ងៃ', 'From')} <span class="req">*</span></label><input class="form-input" id="sw-from" type="date"></div>
          <div class="form-group"><label class="form-label">${i18n.t('reason')} <span class="req">*</span></label><input class="form-input" id="sw-reason"></div>
        </div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-primary" data-ok data-need="enter:gen">${L('រក្សាទុកការប្តូរ', 'Save the swap')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = q => bd.querySelector(q);
    /* 1 plant → 2 meter → 3 Main or Backup → 4 add more; a meter already in a row is not offered again */
    let rows = [{ id: '', role: '' }];
    const draw = () => {
      const pid = $('#sw-plant').value, okPts = pid ? pts(pid) : [];
      const ms = pid ? GenMeter.byPlant(pid).filter(m => okPts.includes(GenMeter.ptKey(m))) : [];
      if (!pid) { $('#sw-list').innerHTML = `<div class="muted-sm">${L('ជ្រើសរោងចក្រសិន', 'Choose the plant first')}</div>`; $('#sw-now').innerHTML = ''; return; }
      const used = id => rows.some(r => r.id === id);
      $('#sw-list').innerHTML = `<table class="pc-table pr-edit sw-rows"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>${L('ខ្សែបណ្តាញ', 'Line')}</th><th>${L('តួនាទីបច្ចុប្បន្ន', 'Role now')}</th><th class="ta-r">kWh</th><th class="ta-r">${L('ខុសពី Main %', 'vs Main %')}</th><th>${L('តួនាទីថ្មី', 'New role')}</th><th></th></tr></thead><tbody>` +
        rows.map((r, i) => { const m = GenMeter.find(r.id), reg = $('#sw-reg').value;
          const cur = m && ms.find(x => GenMeter.ptKey(x) === GenMeter.ptKey(m) && x.role === 'Main'), f = m && cur && m.id !== cur.id && (cur.regs || []).includes(reg) && (m.regs || []).includes(reg) ? _cmpFig(mo, pid, cur, m, reg) : null;
          const own = m && cur && m.id === cur.id ? (ms.find(x => GenMeter.ptKey(x) === GenMeter.ptKey(m) && x.role === 'Backup') || null) : null, fo = own ? _cmpFig(mo, pid, cur, own, reg) : null;
          const kwh = f ? UI.kwh(f.backup) : fo ? UI.kwh(fo.main) : '—';
          const vs = f ? `<span class="${f.over ? 'err-txt' : ''}">${UI.num(f.diff, 2)}%</span> ${f.over ? `<span class="badge badge-error">${L('លើស 0.4%', 'Over 0.4%')}</span>` : `<span class="badge badge-success">≤ 0.4%</span>`}` : m && cur && m.id === cur.id ? '<span class="muted-sm">Main</span>' : '—';
          return `<tr><td><select class="form-input" data-sw-m="${i}"><option value="">—</option>${ms.filter(x => x.id === r.id || !used(x.id)).map(x => `<option value="${x.id}"${x.id === r.id ? ' selected' : ''}>${UI.esc(x.serial)} · ${UI.esc(x.brand || '')}</option>`).join('')}</select></td>
            <td class="muted-sm">${m ? GenMeter.pointName(GenMeter.ptKey(m)) : '—'}</td><td>${m ? m.role : '—'}</td><td class="ta-r num">${kwh}</td><td class="ta-r">${vs}</td>
            <td><select class="form-input" data-sw-r="${i}"${m ? '' : ' disabled'}><option value="">—</option>${['Main', 'Backup'].map(o => `<option${o === r.role ? ' selected' : ''}>${o}</option>`).join('')}</select></td>
            <td>${rows.length > 1 ? `<button type="button" class="btn btn-ghost btn-sm pc-del" data-sw-del="${i}">✕</button>` : ''}</td></tr>`; }).join('') + '</tbody></table>' +
        (ms.some(x => !used(x.id)) ? `<button type="button" class="btn btn-ghost btn-sm" data-sw-add style="margin-top:8px">${UI.icon('plus')} ${L('បន្ថែមនាឡិកាស្ទង់', 'Add a meter')}</button>` : `<div class="muted-sm" style="margin-top:8px">${L('នាឡិកាស្ទង់ទាំងអស់របស់រោងចក្រនេះ ត្រូវបានជ្រើសរួចហើយ', 'All meters of this plant are already picked')}</div>`);
      /* result per metering point: Main now → Main new */
      const pts2 = [...new Set(rows.map(r => GenMeter.find(r.id)).filter(Boolean).map(GenMeter.ptKey))];
      $('#sw-now').innerHTML = pts2.map(pt => { const cur = ms.find(x => GenMeter.ptKey(x) === pt && x.role === 'Main'), nw = rows.filter(r => r.role === 'Main' && GenMeter.find(r.id) && GenMeter.ptKey(GenMeter.find(r.id)) === pt).map(r => GenMeter.find(r.id));
        return `<div class="sw-now"><span class="muted-sm">${GenMeter.pointName(pt)}</span><span>Main ${L('បច្ចុប្បន្ន', 'now')}: <strong>${cur ? UI.esc(cur.serial) : '—'}</strong></span><span class="sw-arrow">${UI.icon('arrow-right', { cls: 'ic-inline' })}</span><span>Main ${L('ថ្មី', 'new')}: <strong>${nw.length ? nw.map(x => UI.esc(x.serial)).join(', ') : '—'}</strong></span></div>`; }).join('');
      bd.querySelectorAll('[data-sw-m]').forEach(el => el.onchange = () => { rows[+el.dataset.swM] = { id: el.value, role: '' }; draw(); });
      bd.querySelectorAll('[data-sw-r]').forEach(el => el.onchange = () => { rows[+el.dataset.swR].role = el.value; draw(); });
      bd.querySelectorAll('[data-sw-del]').forEach(el => el.onclick = () => { rows.splice(+el.dataset.swDel, 1); draw(); });
      const ad = bd.querySelector('[data-sw-add]'); if (ad) ad.onclick = () => { rows.push({ id: '', role: '' }); draw(); };
    };
    $('#sw-plant').onchange = () => { rows = [{ id: '', role: '' }]; draw(); }; $('#sw-reg').onchange = draw; draw();
    $('[data-x]').onclick = () => bd.remove();
    $('[data-ok]').onclick = () => {
      const pid = $('#sw-plant').value, from = $('#sw-from').value, reason = $('#sw-reason').value, e = [];
      if (!pid) e.push(L('ត្រូវជ្រើសរោងចក្រ', 'Choose the plant'));
      if (rows.some(r => !r.id)) e.push(L('ជួរនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
      if (rows.some(r => r.id && !r.role)) e.push(L('ជួរនីមួយៗត្រូវជ្រើសតួនាទីថ្មី (Main ឬ Backup)', 'Each row needs a new role (Main or Backup)'));
      /* one new Main per metering point; a point whose Main changes gets a swap from the date */
      const byPt = {};
      rows.filter(r => r.id && r.role).forEach(r => { const m = GenMeter.find(r.id); (byPt[GenMeter.ptKey(m)] = byPt[GenMeter.ptKey(m)] || []).push({ m, role: r.role }); });
      const changes = [];
      Object.keys(byPt).forEach(pt => {
        const mains = byPt[pt].filter(x => x.role === 'Main');
        if (mains.length > 1) e.push(L('ខ្សែបណ្តាញ «' + GenMeter.pointName(pt) + '» មាន Main ច្រើនជាងមួយ', 'Point “' + GenMeter.pointName(pt) + '” has more than one Main'));
        else if (!mains.length) e.push(L('ខ្សែបណ្តាញ «' + GenMeter.pointName(pt) + '» ត្រូវមាន Main ថ្មីមួយ', 'Point “' + GenMeter.pointName(pt) + '” needs one new Main'));
        else if (mains[0].m.role !== 'Main') changes.push({ point: pt, newMainId: mains[0].m.id });
      });
      if (!e.length && !changes.length) e.push(L('គ្មានការផ្លាស់ប្តូរ៖ Main ថ្មី ដូច Main បច្ចុប្បន្ន', 'Nothing changes: the new Main is the Main now'));
      if (!e.length) changes.forEach(c => { if (!e.length) e.push(...GenMeter.swap({ pid, point: c.point, newMainId: c.newMainId, from, reason }, (GenReport.find(pid) || {}).name || pid)); });
      const x = { from };
      if (e.length) { $('#sw-err').innerHTML = _msg(e, 'err'); _markReq(bd); return; }
      bd.remove(); Toast.show(x.from <= t ? L('បានប្តូរ Main ↔ Backup', 'Main and Backup swapped') : L('បានរក្សាទុក · ចូលជាធរមានថ្ងៃ ', 'Saved · takes effect on ') + x.from, 'success'); Router.reload();
    };
  }

  function _plantMetersModal(p) {
    const ms = GenMeter.byPlant(p.id).sort((a, b) => (GenMeter.ptKey(a) + a.role).localeCompare(GenMeter.ptKey(b) + b.role));
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${UI.esc(p.name)} · ${i18n.t('meters')}</div></div>
      <div class="modal-body">${UI.table([{ label: L('ខ្សែបណ្តាញ', 'Line') }, { label: L('តួនាទី', 'Role') }, { label: L('លេខសេរី', 'Serial') }, { label: L('ប្រភព', 'Source') }, { label: L('ម៉ាក', 'Brand') }, { label: 'Register' }, { label: L('ទិន្នន័យ', 'Data') }],
        ms.map(m => [GenMeter.pointName(GenMeter.ptKey(m)), m.role, `<strong>${UI.esc(m.serial)}</strong>`, m.src, UI.esc(m.brand), m.regs.map(c => GenConf.regLabel(c)).join(', '), m.data === 'HES' ? 'HES' : L('ដោយដៃ', 'Manual')]))}</div>
      <div class="modal-footer"><button class="btn btn-ghost" data-sw data-need="enter:gen">${UI.icon('arrow-left-right')} ${L('ប្តូរ Main ↔ Backup', 'Swap Main ↔ Backup')}</button><button class="btn btn-ghost" data-ed data-need="enter:gen">${L('កែប្រែការភ្ជាប់', 'Edit mapping')}</button><button class="btn btn-primary" data-x>${i18n.t('close')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    if (typeof Access !== 'undefined' && Access.apply) Access.apply(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    const ed = bd.querySelector('[data-ed]'); if (ed) ed.onclick = () => { bd.remove(); _plantModal(p.id); };
    const sw = bd.querySelector('[data-sw]'); if (sw) sw.onclick = () => { bd.remove(); _swapModal(p.id); };
  }

  /* ═══ Net energy by month (dispatching) ════════════════ */
  function _report() {
    const m = DataService.getMonth();
    const ms = DataService.MONTHS;
    const rr = _filtered();
    const cell = (r, x) => {
      const v = GenReport.value(r, x), e = GenReport.entered(r, x), lk = GenReport.locked(x);
      const txt = v === null ? '<span class="muted-sm">—</span>' : v === 0 ? '-' : `<span class="${v < 0 ? 'err-txt' : ''}">${UI.kwh(v)}</span>`;
      return `<a class="gr-cell${e ? ' gr-entered' : ''}${x === m ? ' gr-cur' : ''}" data-cell="${r.id}|${x}" title="${lk ? L('ថាមពលចេញបានបញ្ជាក់', 'Energy out confirmed') : L('ចុចដើម្បីបញ្ចូល', 'Click to enter')}">${txt}</a>`;
    };
    const body = rr.map(r => ({ cells: [`<span class="badge badge-neutral">${r.src}</span>`, UI.esc(r.type), `<strong>${UI.esc(r.name)}</strong>`, r.plan ? UI.kwh(r.plan) : '—']
      .concat(ms.map(x => cell(r, x))).concat([`<strong>${UI.kwh(GenReport.ytd(r, ms[ms.length - 1]))}</strong>`]) }));
    const foot = src => { const l = rr.filter(r => !src || r.src === src);
      return { cls: 'row-agg', cells: [`<strong>${src ? 'Total ' + src : 'Grand Total'}</strong>`, '', '', UI.kwh(l.reduce((t, r) => t + r.plan, 0))].concat(ms.map(x => UI.kwh(GenReport.total(l, x)))).concat([`<strong>${UI.kwh(l.reduce((t, r) => t + GenReport.ytd(r, ms[ms.length - 1]), 0))}</strong>`]) }; };
    const tot = src => GenReport.total(rr.filter(r => !src || r.src === src), m);
    const ytdAll = rr.reduce((t, r) => t + GenReport.ytd(r, m), 0), planAll = rr.reduce((t, r) => t + r.plan, 0);
    const missing = rr.filter(r => r.type !== 'BESS' && GenReport.value(r, m) === null).length;
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net energy dispatched') + ' · ' + UI.monthLabel(m), value: UI.gwh(tot(null)) + ' <small>GWh</small>', sub: 'EDC ' + UI.gwh(tot('EDC')) + ' · IPPs ' + UI.gwh(tot('IPPs')) + ' GWh' })}
          ${UI.kpi({ icon: 'activity', label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), value: UI.gwh(ytdAll) + ' <small>GWh</small>', sub: L('ផែនការ ២០២៦ ', 'Plan 2026 ') + UI.gwh(planAll) + ' GWh', ring: planAll ? ytdAll / planAll * 100 : 0, tone: 'ok' })}
          ${UI.kpi({ icon: 'clipboard', label: L('មិនទាន់មានតម្លៃ', 'No value yet'), value: missing, sub: UI.monthLabel(m) + ' · ' + L('រោងចក្រ', 'plants'), tone: missing ? 'warn' : 'ok' })}
          ${UI.kpi({ icon: GenReport.locked(m) ? 'check-circle' : 'clock', label: i18n.t('pg_bal_confirm'), value: GenReport.locked(m) ? L('បានបញ្ជាក់', 'Confirmed') : L('មិនទាន់បញ្ជាក់', 'Not confirmed'), sub: GenReport.locked(m) ? L('បើកខែវិញ ដើម្បីកែប្រែ', 'reopen the month to edit') : L('អាចបញ្ចូល និងកែប្រែបាន', 'values can be entered and changed'), tone: GenReport.locked(m) ? '' : 'warn' })}
        </div>` +
        UI.card({ title: L('ថាមពលបញ្ចេញសុទ្ធក្នុងប្រព័ន្ធបញ្ជូនជាតិ ឆ្នាំ២០២៦', 'Net energy dispatched into the national grid, 2026') + ' (kWh)',
          
          body: `<div class="gr-wrap">${UI.table([{ label: L('ប្រភព', 'Source') }, { label: L('ប្រភេទ', 'Type') }, { label: L('រោងចក្រ', 'Plant') }, { label: L('ផែនការ ២០២៦', 'Plan 2026'), align: 'r' }]
            .concat(ms.map(x => ({ label: UI.monthLabel(x, true), align: 'r' }))).concat([{ label: L('សរុប', 'Total'), align: 'r' }]), body.concat([foot('EDC'), foot('IPPs'), foot(null)]))}</div>` }),
      bind($c) {
        $c.querySelectorAll('[data-cell]').forEach(a => a.onclick = () => { const [id, x] = a.dataset.cell.split('|'); _valueModal(GenReport.find(id), x); });
      },
    };
  }
  function _valueModal(r, m) {
    const v = GenReport.value(r, m);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${UI.esc(r.name)} · ${UI.monthLabel(m)}</div></div>
      <div class="modal-body">
        <div class="muted-sm" style="margin-bottom:8px">${r.src} · ${UI.esc(r.type)} · ${L('តម្លៃបច្ចុប្បន្ន', 'Current value')}: <strong>${v === null ? '—' : UI.kwh(v) + ' kWh'}</strong>${GenReport.locked(m) ? ' · ' + UI.icon('lock', { cls: 'ic-inline' }) + ' ' + L('ថាមពលចេញបានបញ្ជាក់', 'Energy out confirmed') : ''}</div>
        <div class="form-group"><label class="form-label">${L('ថាមពលបញ្ចេញសុទ្ធ (kWh)', 'Net energy dispatched (kWh)')}</label><input class="form-input" id="vm-v" inputmode="decimal" value="${v === null ? '' : v}"></div>
        <div id="vm-msg"></div>
      </div>
      <div class="modal-footer">${GenReport.entered(r, m) ? `<button class="btn btn-ghost" data-clear style="margin-right:auto">${L('លុបតម្លៃ', 'Delete value')}</button>` : ''}<button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-need="enter:gen" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    if (typeof Access !== 'undefined' && Access.apply) Access.apply(bd);
    const $i = bd.querySelector('#vm-v'); $i.focus(); $i.select();
    let warned = '';
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    const clr = bd.querySelector('[data-clear]');
    if (clr) clr.onclick = () => {
      if (GenReport.locked(m)) { bd.querySelector('#vm-msg').innerHTML = _msg([GenReport.checkValue(r, m, 0).errors[0]], 'err'); return; }
      GenReport.clearValue(r, m); bd.remove(); Toast.show(L('បានលុបតម្លៃ', 'Value deleted'), 'success'); Router.reload();
    };
    const ok = bd.querySelector('[data-ok]');
    if (ok) ok.onclick = () => {
      const raw = $i.value, res = GenReport.checkValue(r, m, raw);
      if (res.errors.length) { bd.querySelector('#vm-msg').innerHTML = _msg(res.errors, 'err'); warned = ''; return; }
      if (res.warnings.length && warned !== raw) { warned = raw; bd.querySelector('#vm-msg').innerHTML = _msg(res.warnings, 'warn') + `<div class="muted-sm">${L('ចុច «រក្សាទុក» ម្តងទៀត ដើម្បីបញ្ជាក់', 'Click “Save” again to confirm')}</div>`; return; }
      GenReport.setValue(r, m, raw); bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }
  function _msg(list, kind) {
    const c = kind === 'err' ? 'var(--c-error)' : 'var(--c-warning)';
    return `<div style="color:${c};font-size:13px;margin:6px 0;line-height:1.6">${list.map(t => UI.icon('alert-triangle', { cls: 'ic-inline' }) + ' ' + t).join('<br>')}</div>`;
  }

  function _meterModal(code) {
    const p = allSources().find(x => x.code === code);
    if (!p.meters) { Toast.show(L('មិនទាន់មាននាឡិកាស្ទង់សម្រាប់រោងចក្រនេះ', 'No meters for this plant yet'), 'info'); return; }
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
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${code} · ${i18n.t('meters')} ${UI.sampleBadge()}</div></div>
      <div class="modal-body">${UI.table([
        { label: i18n.t('meter') }, { label: i18n.t('role') }, { label: i18n.t('serial') }, { label: i18n.t('brand') },
        { label: i18n.t('meter_type') }, { label: i18n.t('registers') }, { label: i18n.t('source') },
      ], rows)}
      </div>
      <div class="modal-footer"><button class="btn btn-primary" data-x>${i18n.t('close')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
  }

  /* ═══ 2. Main vs Backup ════════════════════════════════ */
  /* Compare: pick a plant, then pick its mapped meters as Main and Backup; a meter already picked is not offered again.
     Several comparisons can be added for one plant. */
  function _cmpFig(m, pid, mn, bk, reg) {
    const r = GenReport.find(pid), base = Math.abs(GenReport.value(r, m) || 1250000);
    const h = str => { let x = 0; for (const c of str) x = (x * 31 + c.charCodeAt(0)) % 100000; return x / 100000; };
    /* the same figures as the Main vs Backup list below when this plant and reading code are in it */
    const code = GenReport.METER_CODE[r.name], row = code && DataService.mainBackup(m).find(x => x.plant === code && x.reg === reg && x.main !== null);
    const main = row ? Math.round(row.main) : Math.round(base * (reg === '2.8.0' ? 1 : 0.03));
    const diff = row ? row.diff : (h(mn.serial + bk.serial + reg + m) - 0.5) * 1.2;
    const backup = Math.round(main * (1 - diff / 100));
    return { main, backup, diff, gap: Math.abs(main - backup), over: Math.abs(diff) > 0.4 };
  }
  function _cmpCard(m) {
    const plants = GenReport.rows().filter(r => GenMeter.byPlant(r.id).length);
    if (_cmp.pid && !plants.some(r => r.id === _cmp.pid)) _cmp = { pid: '', main: '', backup: '', reg: '', done: [] };
    const ms = _cmp.pid ? GenMeter.byPlant(_cmp.pid) : [];
    const used = new Set([_cmp.main, _cmp.backup].concat(_cmp.done.flatMap(d => [d.main, d.backup])).filter(Boolean));
    const free = ms.filter(x => !used.has(x.id));
    const mn = GenMeter.find(_cmp.main), bk = GenMeter.find(_cmp.backup);
    const regs = mn && bk ? (mn.regs || []).filter(c => (bk.regs || []).includes(c)) : [];
    if (_cmp.reg && !regs.includes(_cmp.reg)) _cmp.reg = '';
    const chip = (x, k) => x ? `<span class="cmp-chip"><strong>${UI.esc(x.serial)}</strong> <span class="muted-sm">${UI.esc(x.brand || '')} · ${x.role || '—'}</span><button type="button" class="cmp-x" data-cmp-clear="${k}" title="${L('ដកចេញ', 'Remove')}">✕</button></span>`
      : `<span class="cmp-chip cmp-empty">${L('ជ្រើសពីបញ្ជីខាងក្រោម', 'Pick from the list below')}</span>`;
    const avail = !_cmp.pid ? '' : free.length ? UI.table([{ label: L('នាឡិកាស្ទង់', 'Meter') }, { label: L('ខ្សែបណ្តាញ', 'Line') }, { label: L('តួនាទី', 'Role') }, { label: L('លេខកូដស្រង់អំណាន', 'Reading codes') }, { label: L('ទិន្នន័យ', 'Data') }, { label: '' }],
        free.map(x => [`<strong>${UI.esc(x.serial)}</strong> <span class="muted-sm">${UI.esc(x.brand || '')}</span>`, x.point ? GenMeter.pointName(GenMeter.ptKey(x)) : '—', x.role || '—', (x.regs || []).map(c => GenConf.regLabel(c)).join(', ') || '—', x.data === 'HES' ? 'HES' : x.data === 'manual' ? L('ដោយដៃ', 'Manual') : '—',
          `<span style="white-space:nowrap">${_cmp.main ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-cmp-pick="main" data-id="${x.id}">${L('ជ្រើសជា Main', 'Set as Main')}</button>`} ${_cmp.backup ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-cmp-pick="backup" data-id="${x.id}">${L('ជ្រើសជា Backup', 'Set as Backup')}</button>`}</span>`]))
      : `<div class="muted-sm">${L('នាឡិកាស្ទង់ទាំងអស់របស់រោងចក្រនេះ ត្រូវបានជ្រើសរួចហើយ', 'All meters of this plant are already picked')}</div>`;
    const res = _cmp.done.length ? UI.table([{ label: 'Main' }, { label: 'Backup' }, { label: L('លេខកូដ', 'Code') }, { label: i18n.t('main_kwh'), align: 'r' }, { label: i18n.t('backup_kwh'), align: 'r' }, { label: i18n.t('diff_pct'), align: 'r' }, { label: L('គម្លាត kWh', 'Gap kWh'), align: 'r' }, { label: i18n.t('status') }, { label: '' }],
        _cmp.done.map((d, i) => { const a = GenMeter.find(d.main), c = GenMeter.find(d.backup); if (!a || !c) return null; const f = _cmpFig(m, _cmp.pid, a, c, d.reg);
          return [UI.esc(a.serial), UI.esc(c.serial), UI.esc(GenConf.regLabel(d.reg)), UI.kwh(f.main), UI.kwh(f.backup), `<span class="${f.over ? 'err-txt' : ''}">${UI.num(f.diff, 2)}%</span>`, UI.kwh(f.gap),
            f.over ? `<span class="badge badge-error">${L('លើស 0.4%', 'Over 0.4%')}</span>` : `<span class="badge badge-success">${L('ក្នុងកម្រិត 0.4%', 'Within 0.4%')}</span>`,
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
  function _mainBackup() {
    const m = DataService.getMonth();
    const all = DataService.mainBackup(m);
    const list = _mbFilter === 'open' ? all.filter(r => r.state === 'mb_state_open') : _mbFilter === 'alerts' ? all.filter(r => r.raise) : all;
    const open = all.filter(r => r.state === 'mb_state_open').length;
    const ack = all.filter(r => r.state === 'mb_state_ack').length;
    const small = all.filter(r => r.over && !r.raise).length;

    const stBadge = r => r.state === 'mb_state_open' ? `<span class="badge badge-error">${i18n.t('mb_state_open')}</span>`
      : r.state === 'mb_state_ack' ? `<span class="badge badge-info">${i18n.t('mb_state_ack')}</span>`
      : `<span class="badge badge-success">${i18n.t('mb_state_ok')}</span>`;

    const rows = list.sort((a, b) => (b.gap || 0) - (a.gap || 0)).map(r => ({
      cls: r.raise ? 'row-alert' : '',
      cells: [
        _pname(r.plant), r.pair, r.reg, `${i18n.t(r.source)} ${UI.status(r.status)}`,
        UI.kwh(r.main), UI.kwh(r.backup),
        `<span class="${r.over ? 'err-txt' : ''}">${UI.num(r.diff, 2)}%</span>`, UI.kwh(r.gap),
        stBadge(r) + (r.reason ? `<div class="muted-sm">${UI.esc(r.reason)}</div>` : ''),
        r.state === 'mb_state_open' ? `<button class="btn btn-ghost btn-sm" data-ack="${UI.esc(r.key)}" data-need="enter:gen">${i18n.t('mb_ack_btn')}</button>` : '',
      ],
    }));
    const sw = GenMeter.swaps().slice().sort((a, b) => b.from.localeCompare(a.from));
    const swRows = sw.map(x => [x.from, `<strong>${UI.esc(x.plant)}</strong>`, GenMeter.pointName(x.point), `${UI.esc(x.oldMain)} → <strong>${UI.esc(x.newMain)}</strong>`, UI.esc(x.reason), `<span class="muted-sm">${UI.esc(x.by || '—')}</span>`,
      x.applied ? `<span class="badge badge-success">${L('ចូលជាធរមាន', 'In effect')}</span>` : `<span class="badge badge-info">${L('នឹងចូលជាធរមាន', 'Starts later')}</span>`,
      x.applied ? '' : `<button class="btn btn-ghost btn-sm" data-swx="${x.id}" data-need="enter:gen" title="${L('លុប', 'Cancel')}">✕</button>`]);

    return {
      actions: `<button class="btn btn-primary btn-sm" id="mb-swap">${UI.icon('arrow-left-right')} ${L('ប្រៀបធៀប និងប្តូរ Main ↔ Backup', 'Compare and swap Main ↔ Backup')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('alert_threshold'), value: '0.4%', sub: L('Main ធៀប Backup តាម register', 'Main vs Backup per register'), badge: UI.studyBadge('5.A') })}
          ${UI.kpi({ label: i18n.t('mb_state_open'), value: open, sub: UI.monthLabel(m), tone: open ? 'warn' : '', badge: UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('mb_state_ack'), value: ack, sub: L('មានមូលហេតុកត់ត្រា', 'reason recorded'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: L('លើស 0.4% តែគម្លាតតូច', 'Over 0.4% but small gap'), value: small, sub: L('មិនជូនដំណឹង (kWh អប្បបរមា)', 'no alert (minimum kWh)'), badge: UI.confirmBadge() })}
        </div>` +
        UI.card({
          title: i18n.t('pg_gen_mb'),
          right: `<div class="view-switcher">
            <button class="view-btn${_mbFilter === 'open' ? ' active' : ''}" data-f="open">${i18n.t('mb_state_open')} (${open})</button>
            <button class="view-btn${_mbFilter === 'alerts' ? ' active' : ''}" data-f="alerts">${i18n.t('alerts')}</button>
            <button class="view-btn${_mbFilter === 'all' ? ' active' : ''}" data-f="all">${i18n.t('all')}</button></div>`,
          body: UI.table([
            { label: i18n.t('plant') }, { label: 'Main / Backup' }, { label: i18n.t('register') }, { label: i18n.t('source') },
            { label: i18n.t('main_kwh'), align: 'r' }, { label: i18n.t('backup_kwh'), align: 'r' }, { label: i18n.t('diff_pct'), align: 'r' },
            { label: L('គម្លាត kWh', 'Gap kWh'), align: 'r' }, { label: i18n.t('status') }, { label: '' },
          ], rows, { empty: _mbFilter === 'open' ? `${UI.icon('check-circle', { cls: 'ic-inline' })} ${L('គ្មានការជូនដំណឹងនៅបើក', 'No alert open')}` : L('គ្មានការជូនដំណឹងខែនេះ', 'No alerts this month') }) +
          ``,
          cls: 'mb-md',
        }) +
        UI.card({ title: L('ប្រវត្តិប្តូរ Main ↔ Backup', 'Main ↔ Backup swaps'),
          body: UI.table([{ label: L('ចាប់ពីថ្ងៃ', 'From') }, { label: i18n.t('plant') }, { label: L('ខ្សែបណ្តាញ', 'Line') }, { label: 'Main' }, { label: i18n.t('reason') }, { label: L('ដោយ', 'By') }, { label: i18n.t('status') }, { label: '' }],
            swRows, { empty: L('មិនទាន់មានការប្តូរ', 'No swap yet') }) }),
      bind($c) {
        const sb = $c.querySelector('#mb-swap'); if (sb) sb.onclick = () => _swapModal('');
        $c.querySelectorAll('[data-swx]').forEach(b => b.onclick = () => Modal.confirm({ title: L('លុបការប្តូរ Main ↔ Backup', 'Cancel the swap'), message: L('ការប្តូរនេះមិនទាន់ចូលជាធរមាន។ លុបវាចេញ?', 'This swap has not started yet. Cancel it?'), confirmText: L('លុប', 'Cancel swap'),
          onConfirm: () => { const e = GenMeter.cancelSwap(b.dataset.swx); Toast.show(e.length ? e[0] : L('បានលុប', 'Cancelled'), e.length ? 'warning' : 'success'); Router.reload(); } }));
        $c.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { _mbFilter = b.dataset.f; Router.reload(); });
        $c.querySelectorAll('[data-ack]').forEach(b => b.onclick = () => UI.prompt({
          title: i18n.t('mb_ack_btn') + ' · ' + b.dataset.ack,
          message: i18n.t('mb_ack_prompt'),
          confirmText: i18n.t('mb_ack_btn'),
          onConfirm: reason => {
            DataService.ackMainBackup(m, b.dataset.ack, reason);
            Toast.show(i18n.t('mb_acked'), 'success');
            Sidebar.render(); TopBar.render(); Router.reload();
          },
        }));
      },
    };
  }

  /* ═══ 3. Test period & COD ════════════════════════════ */
  function _testCod() {
    const m = DataService.getMonth();
    const gen = DataService.genEnergy(m);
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
        `<button class="btn btn-ghost btn-sm" data-st-plant="${UI.esc(r.name)}" data-need="enter:gen" title="${L('កែប្រែ ឬលុបថ្ងៃស្ថានភាព', 'Edit or delete status dates')}">${UI.icon('edit', { cls: 'ic-inline' })} ${L('គ្រប់គ្រង', 'Manage')}</button>`,
      ] };
    }).sort((a, b) => (b.cls ? 1 : 0) - (a.cls ? 1 : 0));

    return {
      actions: `<button class="btn btn-ghost btn-sm" id="st-add" data-need="enter:gen">${UI.icon('plus')} ${i18n.t('st_add')}</button> <button class="btn btn-primary btn-sm" id="tp-add" data-need="enter:gen">${UI.icon('plus')} ${i18n.t('add_test')}</button>`,
      html:
        UI.card({ title: i18n.t('st_title'), right: UI.sampleBadge(),
          body: UI.table([
            { label: L('រោងចក្រ', 'Plant') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('st_now') + ' · ' + UI.monthLabel(m) }, { label: i18n.t('st_history') },
            { label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net energy') + ' · ' + UI.monthLabel(m) + ' (kWh)', align: 'r' }, { label: '' },
          ], stRows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('test_periods'),
          body: UI.table([
            { label: 'ID' }, { label: i18n.t('plant') }, { label: i18n.t('test_reason') }, { label: i18n.t('start') }, { label: i18n.t('end') },
            { label: i18n.t('test_energy') + ' (kWh)', align: 'r' }, { label: '' },
          ], testRows) }),
      bind($c) {
        const t = $c.querySelector('#tp-add'); if (t) t.onclick = () => _addTestModal();
        const s2 = $c.querySelector('#st-add'); if (s2) s2.onclick = () => _addStatusModal();
        $c.querySelectorAll('[data-st-plant]').forEach(b => b.onclick = () => _statusListModal(b.dataset.stPlant));
      },
    };
  }

  function _addTestModal() {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide tp-modal">
      <div class="modal-header"><div class="modal-title">${i18n.t('add_test')}</div></div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">${i18n.t('plant')} <span class="req">*</span></label>
          <select class="form-input" id="tp-plant"><option value="">—</option>${DataService.PLANTS.map(p => { const g = GenReport.rows().find(r => GenReport.METER_CODE[r.name] === p.code); return `<option value="${p.code}">${g && g.name !== p.code ? UI.esc(g.name) + ' · ' : ''}${p.code}${p.name && p.name !== p.code ? ' · ' + UI.esc(p.name) : ''}</option>`; }).join('')}</select></div>
        <div class="form-group"><label class="form-label">${i18n.t('test_reason')} <span class="req">*</span></label>
          <select class="form-input" id="tp-reason"><option value="">—</option><option value="test_machine">${i18n.t('test_machine')}</option><option value="test_meter">${i18n.t('test_meter')}</option></select></div>
        <div id="tp-meters"></div>
        <div class="form-group"><label class="form-label">${i18n.t('start')} <span class="req">*</span></label>
          <div class="tp-dt"><input class="form-input" id="tp-sd" type="date"><input class="form-input" id="tp-st" type="time"></div></div>
        <div class="form-group"><label class="form-label">${i18n.t('end')} <span class="req">*</span></label>
          <div class="tp-dt"><input class="form-input" id="tp-ed" type="date"><input class="form-input" id="tp-et" type="time"></div></div>
        <div class="tp-dur" id="tp-dur"></div>
        <div id="tp-err"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    const val = k => bd.querySelector('#tp-' + k).value;
    const dt = w => val(w + 'd') && val(w + 't') ? val(w + 'd') + ' ' + val(w + 't') : '';
    const dur = () => {
      const s0 = dt('s'), e0 = dt('e'), $d = bd.querySelector('#tp-dur');
      if (!s0 || !e0) { $d.textContent = ''; return; }
      const h = (new Date(e0.replace(' ', 'T')) - new Date(s0.replace(' ', 'T'))) / 36e5;
      $d.innerHTML = h > 0 ? `${UI.icon('clock', { cls: 'ic-inline' })} ${L('រយៈពេល', 'Duration')}: <strong>${h >= 24 ? UI.num(h / 24, 1) + ' ' + L('ថ្ងៃ', 'days') : UI.num(h, h % 1 ? 1 : 0) + ' ' + L('ម៉ោង', 'hours')}</strong>` : '';
    };
    bd.querySelectorAll('.tp-dt input').forEach(i => i.addEventListener('input', dur)); dur();
    /* meter test: 1 plant → 2 meter(s) mapped to it → add more; a meter already in a row is not offered again */
    const meterOf = code => GenReport.rows().filter(r => GenReport.METER_CODE[r.name] === code || r.name === code).flatMap(r => GenMeter.byPlant(r.id));
    let mrows = [''];
    const drawM = () => {
      const $m = bd.querySelector('#tp-meters'), code = val('plant');
      const need = val('reason') === 'test_meter', req = need ? ' <span class="req">*</span>' : '';
      const ms = code ? meterOf(code) : [];
      if (!code) { $m.innerHTML = ''; return; }
      if (!ms.length) { $m.innerHTML = `<div class="form-group"><label class="form-label">${L('នាឡិកាស្ទង់ដែលតេស្ត', 'Meters tested')}${req}</label><div class="muted-sm">${L('រោងចក្រនេះមិនទាន់មាននាឡិកាស្ទង់ភ្ជាប់ទេ៖ ភ្ជាប់ក្នុងទម្រង់រោងចក្រសិន', 'This plant has no mapped meter yet: map it in the plant form first')}</div></div>`; return; }
      mrows = mrows.filter(id => !id || ms.some(x => x.id === id)); if (!mrows.length) mrows = [''];
      $m.innerHTML = `<div class="form-group"><label class="form-label">${L('នាឡិកាស្ទង់ដែលតេស្ត', 'Meters tested')}${req}${val('reason') === 'test_machine' ? ` <span class="muted-sm">(${L('តេស្តម៉ាស៊ីន៖ មិនបង្ខំ', 'machine test: optional')})</span>` : ''}</label>
        <table class="pc-table pr-edit tp-rows"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')}</th><th>${L('ខ្សែបណ្តាញ', 'Line')}</th><th>${L('តួនាទី', 'Role')}</th><th></th></tr></thead><tbody>` +
        mrows.map((id, i) => { const x = GenMeter.find(id);
          return `<tr><td><select class="form-input" data-tp-m="${i}"><option value="">—</option>${ms.filter(o => o.id === id || !mrows.includes(o.id)).map(o => `<option value="${o.id}"${o.id === id ? ' selected' : ''}>${UI.esc(o.serial)} · ${UI.esc(o.brand || '')}</option>`).join('')}</select></td>
            <td class="muted-sm">${x && x.point ? GenMeter.pointName(GenMeter.ptKey(x)) : '—'}</td><td>${x ? x.role || '—' : '—'}</td>
            <td>${mrows.length > 1 ? `<button type="button" class="btn btn-ghost btn-sm pc-del" data-tp-del="${i}">✕</button>` : ''}</td></tr>`; }).join('') + '</tbody></table>' +
        (ms.some(o => !mrows.includes(o.id)) ? `<button type="button" class="btn btn-ghost btn-sm" data-tp-add style="margin-top:8px">${UI.icon('plus')} ${L('បន្ថែមនាឡិកាស្ទង់', 'Add a meter')}</button>` : `<div class="muted-sm" style="margin-top:8px">${L('នាឡិកាស្ទង់ទាំងអស់របស់រោងចក្រនេះ ត្រូវបានជ្រើសរួចហើយ', 'All meters of this plant are already picked')}</div>`) + '</div>';
      $m.querySelectorAll('[data-tp-m]').forEach(el => el.onchange = () => { mrows[+el.dataset.tpM] = el.value; drawM(); });
      $m.querySelectorAll('[data-tp-del]').forEach(el => el.onclick = () => { mrows.splice(+el.dataset.tpDel, 1); drawM(); });
      const a = $m.querySelector('[data-tp-add]'); if (a) a.onclick = () => { mrows.push(''); drawM(); };
    };
    bd.querySelector('#tp-plant').addEventListener('change', () => { mrows = ['']; drawM(); });
    bd.querySelector('#tp-reason').addEventListener('change', drawM); drawM();
    bd.querySelector('[data-ok]').onclick = () => {
      const s0 = dt('s'), e0 = dt('e'), e = [];
      if (!val('plant')) e.push(L('ត្រូវជ្រើសរោងចក្រ', 'Choose the plant'));
      if (!val('reason')) e.push(L('ត្រូវជ្រើសមូលហេតុ', 'Choose the reason'));
      if (val('reason') === 'test_meter' && val('plant') && !mrows.some(Boolean)) e.push(L('ត្រូវជ្រើសនាឡិកាស្ទង់ដែលតេស្តយ៉ាងតិចមួយ', 'Choose at least one meter tested'));
      if (mrows.length > 1 && mrows.some(id => !id)) e.push(L('ជួរនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
      if (!s0 || !e0) e.push(L('ត្រូវបញ្ចូលថ្ងៃ និងម៉ោង ចាប់ផ្តើម និងបញ្ចប់', 'Enter the start and end date and time'));
      else if (e0 <= s0) e.push(L('ពេលបញ្ចប់ត្រូវនៅក្រោយពេលចាប់ផ្តើម', 'The end must be after the start'));
      if (e.length) { bd.querySelector('#tp-err').innerHTML = _msg(e, 'err'); return; }
      const extra = Storage.get('test_extra') || [];
      const t = { id: 'TP‑' + String(5 + extra.length).padStart(2, '0'), plant: bd.querySelector('#tp-plant').value, reason: bd.querySelector('#tp-reason').value,
        start: s0, end: e0, kwh: 186400, meters: mrows.filter(Boolean).map(id => (GenMeter.find(id) || {}).serial).filter(Boolean) };
      extra.push(t); Storage.set('test_extra', extra);
      DataService.logAudit(i18n.t('test_periods'), t.plant, t.start + ' → ' + t.end + (t.meters.length ? ' · ' + t.meters.join(', ') : ''));
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ 5. Monthly energy out (A) ═══════════════════════ */
  function _energyOut() {
    const m = DataService.getMonth();
    const rows = DataService.genEnergy(m);
    const b = DataService.balance(m);
    const cf = DataService.confirmation(m).gen;
    const openMB = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const estimated = rows.filter(r => r.status === 'estimated').length;

    const name = r => r.agg === 'imports' ? L('នាំចូល (វៀតណាម EVN, ឡាវ EDL)', 'Imports (Vietnam EVN, Laos EDL)') + ' ' + UI.confirmBadge()
      : r.agg === 'other_trn' ? L('រោងចក្រផ្សេងទៀត (230/115 kV)', 'Other plants (230/115 kV)')
      : r.agg === 'other_direct' ? L('រោងចក្រផ្សេងទៀត (ផ្គត់ផ្គង់ផ្ទាល់)', 'Other plants (direct supply)')
      : _pname(r.code) + _rdLine(r.code, m);

    const sum = k => rows.reduce((s, r) => s + (r[k] || 0), 0);
    const tableRows = rows.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [
      name(r), r.type ? i18n.t(r.type) : '—', r.kv,
      r.phys === null ? (r.status === 'na' ? `<span class="muted-sm">${L('មិនទាន់ដំណើរការ', 'Not energised')}</span>` : UI.noData())
        : `<span class="${r.phys < 0 ? 'err-txt' : ''}">${UI.kwh(r.phys)}</span>`,
      r.test ? UI.kwh(r.test) : '—', r.preCod ? UI.kwh(r.preCod) : '—',
      r.billable === null ? '—' : UI.kwh(r.billable),
      _gsCell(r, m),
      r.direct ? `<span class="badge badge-info">${i18n.t('direct_supply')}</span>` : L('ទៅប្រព័ន្ធបញ្ជូន', 'to Transmission'),
      UI.status(r.status),
    ] })).concat(_newPlants().map(r => ({ cells: [`<strong>${UI.esc(r.name)}</strong>`, UI.esc(r.type), r.kv ? r.kv + ' kV' : '—', UI.noData(), '—', '—', '—', '—',
      r.direct === 'yes' ? `<span class="badge badge-info">${i18n.t('direct_supply')}</span>` : L('ទៅប្រព័ន្ធបញ្ជូន', 'to Transmission'), _newPlantState(r)] })));

    const ms = DataService.MONTHS;
    const bs = ms.map(DataService.balance);

    const cfBadge = cf.state === 'confirmed'
      ? `<span class="badge badge-success">${UI.icon('check')} ${i18n.t('cf_confirmed_by', { who: UI.who(cf.by), date: cf.date })}</span>`
      : `<button class="btn btn-primary btn-sm" id="eo-confirm" data-need="confirm:gen">${i18n.t('cf_confirm_btn')}</button>`;

    return {
      actions: `<button class="btn btn-ghost btn-sm" id="eo-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('out_physical'), value: UI.gwh(sum('phys')) + ' <small>GWh</small>', sub: UI.monthLabel(m), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('out_a') + ' (230/115 kV)', value: UI.gwh(b.aTrn) + ' <small>GWh</small>', sub: L('ភ្ជាប់នាឡិកាស្ទង់រោងចក្រ → នាឡិកាស្ទង់ខ្សែ GS', 'plant meter → GS line meter'), badge: m === '2026-10' ? UI.studyBadge('6.A.1') : UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('direct_supply'), value: UI.gwh(b.direct) + ' <small>GWh</small>', sub: L('ជួរដាច់ដោយឡែក', 'separate line'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('pg_bal_confirm'), value: cf.state === 'confirmed' ? UI.icon('check', { cls: 'ic-kpi ok' }) : UI.icon('clock', { cls: 'ic-kpi' }), sub: cf.state === 'confirmed' ? cf.date : i18n.t('cf_pending'),
              badge: (openMB ? `<span class="badge badge-error">${openMB} Main/Backup</span> ` : '') + (estimated ? `<span class="badge badge-warning">${estimated} ${i18n.t('st_estimated')}</span>` : ''), tone: cf.state === 'confirmed' ? '' : 'warn' })}
        </div>` +
        UI.card({ title: i18n.t('pg_gen_out') + ' · ' + UI.monthLabel(m), 
          right: cfBadge,
          body: UI.table([
            { label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') },
            { label: i18n.t('out_physical') + ' (kWh)', align: 'r' }, { label: i18n.t('test_energy'), align: 'r' }, { label: i18n.t('pre_cod'), align: 'r' },
            { label: i18n.t('out_billable') + ' (kWh)', align: 'r' }, { label: i18n.t('gs_b') + ' (kWh)', align: 'r' }, { label: i18n.t('by_department') }, { label: i18n.t('status') },
          ], tableRows, { foot: [i18n.t('total'), '', '', UI.kwh(sum('phys')), UI.kwh(sum('test')), UI.kwh(sum('preCod')), UI.kwh(sum('billable')), '', '', ''] }) +
          ``, cls: 'mb-md' }) +
        planActualCard('eo-plan') + '<div class="mb-md"></div>' +
        UI.card({ title: i18n.t('out_trend'), sub: L('ទៅបណ្តាញបញ្ជូន និងផ្គត់ផ្គង់ផ្ទាល់', 'Into transmission and direct supply'), right: UI.sampleBadge(), body: '<div id="eo-chart"></div>' }),
      bind($c) {
        drawPlanActual($c.querySelector('#eo-plan'));
        Chart.bar($c.querySelector('#eo-chart'), [
          { label: L('ទៅបណ្តាញបញ្ជូន', 'Into transmission'), color: 'var(--c-chart-1)', data: bs.map(x => +(x.aTrn / 1e6).toFixed(1)) },
          { label: i18n.t('direct_supply'), color: 'var(--c-chart-3)', data: bs.map(x => +(x.direct / 1e6).toFixed(1)) },
        ], ms.map(x => UI.monthLabel(x, true)), { stacked: true });

        $c.querySelector('#eo-csv').onclick = () => ExportService.csv('ELMS_energy_out_A_' + m, [
          'Plant', 'Type', 'Voltage', 'Physical kWh', 'Test kWh', 'Pre-COD kWh', 'Billable kWh', 'Hand-over', 'Data status', 'Source',
        ], rows.map(r => [r.agg || r.code, r.type ? i18n.t(r.type) : '', r.kv, r.phys === null ? '' : Math.round(r.phys), Math.round(r.test || 0), Math.round(r.preCod || 0),
          r.billable === null ? '' : Math.round(r.billable), r.direct ? 'Direct supply' : 'To Transmission', r.status, 'sample']));

        const $cf = $c.querySelector('#eo-confirm');
        if ($cf) $cf.onclick = () => _confirmMonth(m);
      },
    };
  }

  /* ── Check at GS: energy received at the GS connection point (sample values,
        derived per plant and month like the other sample readings) ── */
  function _u(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
  function gsCheck(r, m) {
    if (!r || r.agg || r.direct || r.phys === null || r.phys <= 0) return null;
    const pct = 0.05 + 0.45 * _u('gs' + r.code + m);
    const recv = r.phys * (1 - pct / 100);
    return { recv, diff: r.phys - recv, pct, over: pct > 0.4 };
  }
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
    const [y, mo] = m.split('-').map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    const cutoff = m + '-' + String(last).padStart(2, '0') + ' 24:00';
    if (!p.offline) return { date: cutoff, cutoff, how: 'rd_hes', off: 0 };
    const rows = SetupData.manualRows(m).filter(r => r.dept === 'gen' && r.node === code);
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
      { unit: '', refLines: [{ value: d.plan, label: L('ផែនការឆ្នាំ', 'Annual plan') + ' ' + UI.num(d.plan, 2) + ' TWh', color: 'var(--c-success)' }] });
  }

  /* ── Confirm the month for Generation (shared by Energy out and Monthly confirmation) ── */
  function _confirmMonth(m) {
    const openMB = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const estimated = DataService.genEnergy(m).filter(r => r.status === 'estimated').length;
    if (openMB) { Toast.show(i18n.t('gen_confirm_block'), 'warning', 4500); _mbFilter = 'open'; Router.go('/gen/main-backup'); return; }
    Modal.confirm({
      title: i18n.t('mc_btn'), message: i18n.t('gen_confirm_q', { month: UI.monthLabel(m) }) +
        (estimated ? '<br><br>' + UI.icon('alert-triangle', { cls: 'ic-inline warn' }) + ' ' + L(estimated + ' តម្លៃប៉ាន់ស្មាន នឹងត្រូវបញ្ជាក់ជាមួយខែនេះ។', estimated + ' estimated value(s) are confirmed with this month.') : ''),
      confirmText: i18n.t('confirm'),
      onConfirm: () => {
        const u = AuthService.getUser();
        DataService.setConfirmed(m, 'gen', u ? u.name : 'Generation Dept');
        DataService.logAudit(i18n.t('pg_bal_confirm'), i18n.t('role_gen'), UI.monthLabel(m));
        Toast.show(i18n.t('gen_confirmed'), 'success');
        Router.reload();
      },
    });
  }

  /* ═══ 6. Monthly confirmation ═════════════════════════ */
  function _monthConfirm() {
    const m = DataService.getMonth();
    const rows = DataService.genEnergy(m).filter(r => !r.agg);
    const mb = DataService.mainBackup(m);
    const cf = DataService.confirmation(m).gen;
    const done = cf.state === 'confirmed';
    const openOf = code => mb.filter(r => r.plant === code && r.state === 'mb_state_open').length;
    const openAll = mb.filter(r => r.state === 'mb_state_open').length;
    const sumA = rows.reduce((t, r) => t + (r.billable || 0), 0);
    const cnt = st => rows.filter(r => r.status === st).length;
    const right = done
      ? `<span class="badge badge-success">${UI.icon('check')} ${i18n.t('cf_confirmed_by', { who: UI.who(cf.by), date: cf.date })}</span>`
      : `<button class="btn btn-primary btn-sm" id="mc-confirm" data-need="confirm:gen"${openAll ? ` disabled title="${UI.esc(L('ដោះស្រាយការជូនដំណឹង Main/Backup សិន', 'Clear the Main/Backup alerts first'))}"` : ''}>${i18n.t('mc_btn')}</button>`;
    /* next to "Confirm energy out": what still stops it, or that it is ready */
    const gate = done ? '' : openAll
      ? `<div class="cf-gate cf-gate-warn mb-md">${UI.icon('alert-triangle')}<div><strong>${L('មិនទាន់អាចបញ្ជាក់ថាមពលចេញបាន', 'Energy out cannot be confirmed yet')}</strong><span>${L(`Main/Backup ${openAll} នៅបើក · ដោះស្រាយ ហើយបិទការជូនដំណឹងសិន`, `${openAll} Main/Backup alert${openAll > 1 ? 's' : ''} open · clear and close ${openAll > 1 ? 'them' : 'it'} first`)}</span></div><button type="button" class="btn btn-sm cf-gate-btn" data-mb-open>${L('ពិនិត្យ', 'Review')} ${UI.icon('arrow-right', { cls: 'ic-inline' })}</button></div>`
      : `<div class="cf-gate cf-gate-ok mb-md">${UI.icon('check-circle')}<div><strong>${L('រួចរាល់ · អាចបញ្ជាក់ថាមពលចេញបាន', 'Ready · energy out can be confirmed')}</strong><span>${L('គ្មានការជូនដំណឹង Main/Backup នៅបើក', 'No Main/Backup alert open')}</span></div></div>`;
    const lock = !done ? (cf.reopened ? `<div class="lock-line mb-md">${UI.icon('alert-triangle', { cls: 'ic-inline warn' })} ${i18n.t('lk_reopened')}</div>` : '')
      : `<div class="lock-line mb-md">${UI.icon('check-circle')} ${i18n.t('lk_locked')} <button class="btn btn-ghost btn-sm" id="lk-req" data-need="confirm:gen">${i18n.t('lk_request')}</button></div>`;
    const trs = rows.map(r => [
      _pname(r.code), i18n.t(r.type), r.billable === null ? (r.status === 'na' ? `<span class="muted-sm">${L('មិនទាន់ដំណើរការ', 'Not energised')}</span>` : UI.noData()) : UI.kwh(r.billable),
      UI.status(r.status),
      openOf(r.code) ? `<span class="badge badge-error">${openOf(r.code)}</span>` : '—',
      done ? UI.who(cf.by) : `<span class="muted-sm">${i18n.t('mc_not_yet')}</span>`, done ? cf.date : '—',
    ]).concat(_newPlants().map(r => [`<strong>${UI.esc(r.name)}</strong>`, UI.esc(r.type), UI.noData(), _newPlantState(r), '—', '—', '—']));
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="mc-csv">${i18n.t('export_csv')}</button>`,
      html: _workflow(m, done) + lock + `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: i18n.t('out_a') + ' · ' + L('រោងចក្រក្នុងបញ្ជី', 'listed plants'), value: UI.gwh(sumA) + ' <small>GWh</small>', sub: UI.monthLabel(m) })}
          ${UI.kpi({ icon: 'check-circle', label: i18n.t('st_measured'), value: `${cnt('measured')}/${rows.length}`, sub: L('អំណានពី HES', 'read from HES'), tone: 'ok' })}
          ${UI.kpi({ icon: 'clipboard', label: i18n.t('st_manual') + ' · ' + i18n.t('st_estimated'), value: cnt('manual') + cnt('estimated'), sub: `${cnt('manual')} ${i18n.t('st_manual')} · ${cnt('estimated')} ${i18n.t('st_estimated')}`, tone: cnt('estimated') ? 'warn' : '' })}
          ${UI.kpi({ icon: 'alert-triangle', label: i18n.t('mc_open_mb'), value: openAll, sub: openAll ? L('ត្រូវដោះស្រាយមុនបញ្ជាក់', 'to clear before confirming') : L('អាចបញ្ជាក់បាន', 'ready to confirm'), tone: openAll ? 'warn' : 'ok' })}
        </div>` + gate +
        UI.card({ title: i18n.t('mc_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('mc_sub'), right,
          body: UI.table([{ label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('out_a') + ' (kWh)', align: 'r' }, { label: i18n.t('status') },
            { label: i18n.t('mc_open_mb'), align: 'r' }, { label: i18n.t('mc_by') }, { label: i18n.t('mc_at') }], trs,
            { foot: [i18n.t('total'), '', UI.kwh(sumA), '', openAll || '—', '', ''] }), cls: 'mb-md' }) +
        planActualCard('mc-plan'),
      bind($c) {
        drawPlanActual($c.querySelector('#mc-plan'));
        const mo = $c.querySelector('[data-mb-open]'); if (mo) mo.onclick = () => { _mbFilter = 'open'; Router.go('/gen/main-backup'); };
        const b = $c.querySelector('#mc-confirm');
        if (b) b.onclick = () => _confirmMonth(m);
        const rq = $c.querySelector('#lk-req');
        if (rq) rq.onclick = () => UI.prompt({ title: i18n.t('lk_request') + ' · ' + UI.monthLabel(m), message: i18n.t('lk_request_msg'), confirmText: i18n.t('lk_request'),
          onConfirm: r => { if (!r) return; _reopen(m, r); Toast.show(i18n.t('lk_reopened'), 'success'); Router.reload(); } });
        $c.querySelector('#mc-csv').onclick = () => ExportService.csv('ELMS_generation_confirmation_' + m,
          ['Plant', 'Type', 'Energy out A kWh', 'Data status', 'Open Main/Backup', 'Confirmed by', 'Confirmed on'],
          rows.map(r => [r.code, i18n.t(r.type), r.billable === null ? '' : Math.round(r.billable), r.status, openOf(r.code), done ? UI.who(cf.by) : '', done ? cf.date : '']));
      },
    };
  }

  /* ── Generation update helpers ── */
  function _today() { return new Date().toISOString().slice(0, 10); }
  /* status is shown as at the end of the selected month */
  function _monthEnd(m) { const [y, mo] = m.split('-').map(Number); return m + '-' + String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, '0'); }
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
  const _lockedDate = d => DataService.MONTHS.includes(d.slice(0, 7)) && GenReport.locked(d.slice(0, 7));
  function _saveStatus(name, list) { const all = Storage.get('gen_status_extra') || {}; all[name] = list; Storage.set('gen_status_extra', all); }
  function _statusListModal(name) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const draw = () => {
      const ps = _withEnds(_periods(name));
      bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${L('ស្ថានភាពតាមថ្ងៃ', 'Status by date')} · ${UI.esc(name)}</div></div>
      <div class="modal-body">
        <div class="muted-sm mb-md">${L('ស្ថានភាពនីមួយៗមានតែថ្ងៃចាប់ផ្តើម ហើយបន្តរហូតដល់ថ្ងៃមុនស្ថានភាពបន្ទាប់ចាប់ផ្តើម។', 'Each status has a start date only and runs until the day before the next one starts.')}</div>
        ${ps.length ? UI.table([{ label: i18n.t('status') }, { label: L('ចាប់ពី', 'From') }, { label: L('ដល់', 'To') }, { label: L('ប្រភព', 'Source') }, { label: '' }],
          ps.map(p => [_stBadge(p.st), p.from, p.to || `<span class="muted-sm">${L('បច្ចុប្បន្ន', 'now')}</span>`,
            p.planned ? L('COD · ទម្រង់រោងចក្រ', 'COD · plant form') : 'ELMS',
            p.planned ? '<span class="muted-sm">—</span>' : _lockedDate(p.from) ? `<span class="muted-sm" title="${L('ខែបានបញ្ជាក់រួច', 'Month confirmed')}">${UI.icon('check-circle', { cls: 'ic-inline' })} ${L('បានបញ្ជាក់', 'Confirmed')}</span>`
              : `<button class="btn btn-ghost btn-sm" data-ed="${p.from}">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-dl="${p.from}">${L('លុប', 'Delete')}</button>`]))
          : `<div class="muted-sm">${L('មិនទាន់មានស្ថានភាព', 'No status yet')}</div>`}
        <div id="sl-err"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-primary" data-add>${UI.icon('plus')} ${i18n.t('st_add')}</button></div></div>`;
      bd.querySelector('[data-x]').onclick = () => { bd.remove(); Router.reload(); };
      bd.querySelector('[data-add]').onclick = () => _addStatusModal(name, null, draw);
      bd.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => _addStatusModal(name, b.dataset.ed, draw));
      bd.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => {
        const all = _periods(name), i = all.findIndex(p => p.from === b.dataset.dl && !p.planned);
        const prev = all[i - 1], next = all[i + 1];
        if (prev && next && prev.st === next.st) { bd.querySelector('#sl-err').innerHTML = _msg([L('លុបមិនបាន៖ ស្ថានភាពមុន និងបន្ទាប់ដូចគ្នា', 'Cannot delete: the status before and after would be the same')], 'err'); return; }
        Modal.confirm({ title: L('លុបថ្ងៃស្ថានភាព', 'Delete status date') + ' · ' + b.dataset.dl, message: L('លុបស្ថានភាពនេះ? ស្ថានភាពមុនបន្តរហូតដល់ស្ថានភាពបន្ទាប់។ ការលុបត្រូវកត់ក្នុង Audit log។', 'Delete this status? The status before it runs on until the next one. The delete is kept in the audit log.'),
          onConfirm: () => {
            const own = ((Storage.get('gen_status_extra') || {})[name] || []), gone = own.find(p => p.from === b.dataset.dl);
            _saveStatus(name, own.filter(p => p.from !== b.dataset.dl));
            DataService.logAudit(L('លុបថ្ងៃស្ថានភាព', 'Delete status date'), name, (gone ? i18n.t(gone.st) : '') + ' · ' + b.dataset.dl);
            Toast.show(i18n.t('saved_ok'), 'success'); draw();
          } });
      });
    };
    document.getElementById('modal-container').appendChild(bd);
    draw();
  }
  function _addStatusModal(name0, editFrom, after) {
    const cur = editFrom ? _periods(name0).find(p => p.from === editFrom && !p.planned) : null;
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${cur ? L('កែប្រែថ្ងៃស្ថានភាព', 'Edit status date') : i18n.t('st_add')}</div></div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">${L('រោងចក្រ', 'Plant')}</label>
          <select class="form-input" id="sd-src"${name0 ? ' disabled' : ''}><option value="">—</option>${GenReport.rows().map(r => `<option${r.name === name0 ? ' selected' : ''}>${UI.esc(r.name)}</option>`).join('')}</select></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('st_now')}</label>
            <select class="form-input" id="sd-st"><option value="">—</option>${['st_testing', 'st_commercial', 'st_suspended', 'st_retired'].map(o => `<option value="${o}"${cur && cur.st === o ? ' selected' : ''}>${i18n.t(o)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${i18n.t('st_since')}</label><input class="form-input" id="sd-from" type="date" value="${cur ? cur.from : ''}"></div>
        </div>
        <div id="sd-err"></div>
        
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      const name = bd.querySelector('#sd-src').value, st = bd.querySelector('#sd-st').value, from = bd.querySelector('#sd-from').value;
      const e = [];
      if (!name) e.push(L('ត្រូវជ្រើសរោងចក្រ', 'Choose the plant'));
      if (!st) e.push(L('ត្រូវជ្រើសស្ថានភាព', 'Choose the status'));
      if (!from) e.push(L('ត្រូវបញ្ចូលថ្ងៃ', 'A date is required'));
      else if (name && st) {
        const ps = _periods(name).filter(p => !(cur && p.from === cur.from && !p.planned));
        if (_lockedDate(from)) e.push(L('ថ្ងៃនេះស្ថិតក្នុងខែដែលថាមពលចេញបានបញ្ជាក់រួច', 'This date is in a month whose energy out is confirmed'));
        if (ps.some(p => p.from === from)) e.push(L('មានស្ថានភាពនៅថ្ងៃនេះរួចហើយ', 'A status already starts on this date'));
        const prev = ps.filter(p => p.from < from).pop(), next = ps.find(p => p.from > from);
        if (prev && prev.st === st) e.push(L('ស្ថានភាពដូចគ្នានឹងស្ថានភាពមុន', 'Same status as the one before'));
        if (next && next.st === st) e.push(L('ស្ថានភាពដូចគ្នានឹងស្ថានភាពបន្ទាប់', 'Same status as the one after'));
        if (prev && prev.st === 'st_retired') e.push(L('រោងចក្រឈប់ប្រើរួចហើយ', 'The plant is already retired'));
      }
      if (e.length) { bd.querySelector('#sd-err').innerHTML = _msg(e, 'err'); return; }
      const own = ((Storage.get('gen_status_extra') || {})[name] || []).filter(p => !(cur && p.from === cur.from));
      own.push({ st, from }); _saveStatus(name, own);
      DataService.logAudit(cur ? L('កែប្រែថ្ងៃស្ថានភាព', 'Edit status date') : i18n.t('st_add'), name, (cur ? i18n.t(cur.st) + ' · ' + cur.from + ' → ' : '') + i18n.t(st) + ' · ' + from);
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); if (after) after(); else Router.reload();
    };
  }
  function _reopen(m, reason) {
    const saved = Storage.get('confirm_' + m) || {};
    saved.gen = { state: 'pending', reopened: true };
    Storage.set('confirm_' + m, saved);
    DataService.logAudit(i18n.t('lk_request'), i18n.t('role_gen') + ' · ' + UI.monthLabel(m), reason || '');
  }
  function _workflow(m, done) {
    const waiting = SetupData.manualRows(m).filter(r => r.dept === 'gen' && r.waiting).length;
    const mb = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const rows = DataService.genEnergy(m).filter(r => !r.agg);
    const est = rows.filter(r => r.status === 'estimated').length;
    const over = rows.filter(r => { const g = gsCheck(r, m); return g && g.over; }).length;
    const steps = [
      ['gwf_1', 'gwf_1s', waiting ? 'warn' : 'ok', waiting ? i18n.t('gwf_waiting', { n: waiting }) : i18n.t('gwf_done'), '/meter/manual'],
      ['gwf_2', 'gwf_2s', mb ? 'warn' : 'ok', [mb ? i18n.t('gwf_open', { n: mb }) : '', est ? i18n.t('gwf_est', { n: est }) : ''].filter(Boolean).join(' · ') || i18n.t('gwf_done'), '/gen/main-backup'],
      ['gwf_3', 'gwf_3s', 'ok', i18n.t('gwf_done'), '/gen/energy-out'],
      ['gwf_4', 'gwf_4s', over ? 'warn' : 'ok', over ? i18n.t('gwf_over', { n: over }) : i18n.t('gwf_done'), '/gen/energy-out'],
      ['gwf_5', 'gwf_5s', done ? 'ok' : 'todo', done ? i18n.t('gwf_done') : i18n.t('gwf_todo'), null],
      ['gwf_6', 'gwf_6s', done ? 'ok' : 'todo', done ? i18n.t('gwf_done') : i18n.t('gwf_todo'), null],
    ];
    const ic = { ok: 'check', warn: 'alert-triangle', todo: 'clock' };
    const body = `<div class="gwf">${steps.map(([t, s, st, msg, link], i) => `
      <div class="gwf-step gwf-${st}"${link ? ` data-go="${link}" role="link" tabindex="0"` : ''}>
        <div class="gwf-num">${i + 1}</div>
        <div class="gwf-t">${i18n.t(t)}</div>
        <div class="gwf-s">${i18n.t(s)}</div>
        <div class="gwf-m">${UI.icon(ic[st], { cls: 'ic-inline' })} ${msg}</div>
      </div>`).join('')}</div>`;
    return UI.card({ title: i18n.t('gwf_title') + ' · ' + UI.monthLabel(m), body, cls: 'mb-md' });
  }

  return { mount, unmount() {}, gsCheck, readingDate, planActualCard, drawPlanActual };
})();
