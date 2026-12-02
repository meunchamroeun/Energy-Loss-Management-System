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
  mc_sub:        { en: 'Energy out A, data status and open Main/Backup alerts · confirming locks the month for Generation', km: 'ថាមពលចេញ A ស្ថានភាពទិន្នន័យ និងការជូនដំណឹង Main/Backup ដែលនៅបើក · ការបញ្ជាក់ចាក់សោខែសម្រាប់ផលិតកម្ម' },
  mc_btn:        { en: 'Confirm month',               km: 'បញ្ជាក់ខែ' },
  mc_open_mb:    { en: 'Open Main/Backup',            km: 'Main/Backup នៅបើក' },
  mc_by:         { en: 'Confirmed by',                km: 'បញ្ជាក់ដោយ' },
  mc_at:         { en: 'Confirmed on',                km: 'កាលបរិច្ឆេទបញ្ជាក់' },
  mc_not_yet:    { en: 'Not confirmed',               km: 'មិនទាន់បញ្ជាក់' },
  pa_title:      { en: 'Plan vs actual · energy out, Jan–Oct 2026', km: 'ផែនការធៀបជាក់ស្តែង · ថាមពលចេញ មករា–តុលា ២០២៦' },
  pa_actual:     { en: 'Actual energy out (A)',       km: 'ថាមពលចេញជាក់ស្តែង (A)' },
  pa_no_plan:    { en: 'Plan not set',                km: 'មិនទាន់កំណត់ផែនការ' },
  pa_plan:       { en: 'Plan',                        km: 'ផែនការ' },
  pa_plan_n:     { en: 'Plan set for {{n}} months',   km: 'បានកំណត់ផែនការ {{n}} ខែ' },
  pa_note_set:   { en: 'The plan comes from System Configuration › Plans. Months without a plan are left empty.', km: 'ផែនការមកពី ការកំណត់ប្រព័ន្ធ › ផែនការ។ ខែដែលគ្មានផែនការ ទុកទទេ។' },
  pa_note:       { en: 'No monthly energy-out plan is set yet, so only the actual is drawn. Enter the plan in System Configuration › Plans to draw the plan line.', km: 'មិនទាន់កំណត់ផែនការថាមពលចេញប្រចាំខែ ដូច្នេះបង្ហាញតែជាក់ស្តែង។ បញ្ចូលផែនការនៅ ការកំណត់ប្រព័ន្ធ › ផែនការ ដើម្បីបង្ហាញខ្សែផែនការ។' },
});

const GenerationScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _mbFilter = 'alerts';

  function _tabs() { return Sidebar.groupItems('gen'); }

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = {
      '/gen/plants': _plants, '/gen/main-backup': _mainBackup, '/gen/test-cod': _testCod,
      '/gen/energy-out': _energyOut, '/gen/confirm': _monthConfirm,
    }[path] || _plants;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: i18n.t('gen_sub'),
      tabs: _tabs(), active: path,
      actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    if (body.bind) body.bind($c);
  }

  /* ═══ 1. Plants & meters ═══════════════════════════════ */
  function _plants() {
    const T = DataService.GEN_TOTALS;
    const m = DataService.getMonth();
    const open = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const inv = DataService.GEN_INVENTORY;

    const kpis = `<div class="kpi-grid">
      ${UI.kpi({ label: i18n.t('gen_kpi_plants'), value: T.rows, sub: L('ឥន្ធនៈ ៩ · វារីអគ្គិសនី ៩ · ធ្យូងថ្ម ៥ · ជីវម៉ាស ៣ · សូឡា ២២', 'Fuel 9 · Hydro 9 · Coal 5 · Biomass 3 · Solar 22'), badge: UI.studyBadge('5.A.1') })}
      ${UI.kpi({ label: i18n.t('gen_kpi_meters'), value: T.meters, sub: 'L&G 202 · EDMI 114 · Mitsubishi 6 · CEWE 2', status: L('ភ្ជាប់ HES ', 'on HES ') + (T.meters - DataService.GEN_OFFLINE_METERS) + '/' + T.meters, ring: (T.meters - DataService.GEN_OFFLINE_METERS) / T.meters * 100, tone: 'ok', badge: UI.studyBadge('5.A.1') })}
      ${UI.kpi({ label: i18n.t('gen_kpi_offline'), value: DataService.GEN_OFFLINE_METERS, sub: L('ស្រង់លេខ ហើយបញ្ចូលក្នុង OMMD', 'read on site and entered in OMMD'), badge: UI.sampleBadge() })}
      ${UI.kpi({ label: i18n.t('gen_kpi_mb'), value: open, sub: UI.monthLabel(m) + ' · ' + L('កម្រិត 0.4%', 'threshold 0.4%'), badge: UI.sampleBadge(), tone: open ? 'warn' : '' })}
    </div>`;

    const invTable = UI.table([
      { label: L('ប្រភេទប្រភព', 'Source type') }, { label: i18n.t('gen_kpi_plants'), align: 'r' },
      { label: 'Landis+Gyr', align: 'r' }, { label: 'EDMI', align: 'r' }, { label: 'Mitsubishi', align: 'r' }, { label: 'CEWE', align: 'r' },
      { label: i18n.t('meters'), align: 'r' }, { label: L('កូដរោងចក្រ', 'Plant codes') },
    ], inv.map(r => [i18n.t(r.type), r.plants, r.lg, r.edmi, r.mit, r.cewe, `<strong>${r.meters}</strong>`, `<span class="muted-sm">${r.codes}</span>`]),
    { foot: [i18n.t('total'), T.rows, T.lg, T.edmi, T.mit, T.cewe, T.meters, ''] });

    const plantRows = DataService.PLANTS.map(p => [
      `<a class="link" data-plant="${p.code}">${p.code}</a>`, i18n.t(p.type), p.kv,
      `<span class="badge ${p.lc === 'lc_trial' ? 'badge-warning' : 'badge-success'}">${i18n.t(p.lc)}</span>`,
      p.meters, p.offline ? `<span class="warn-txt">${p.offline}</span>` : '0',
      p.offline === p.meters ? i18n.t('offline_meter') : p.offline ? L('ចម្រុះ', 'Mixed') : i18n.t('smart_meter'),
      p.cod, p.direct ? `<span class="badge badge-info">${i18n.t('direct_supply')}</span>` : L('នាឡិកាស្ទង់ខ្សែ GS', 'GS line meter'),
    ]);

    return {
      html: kpis +
        UI.card({ title: i18n.t('gen_inventory'), sub: i18n.t('gen_inventory_src'), right: UI.studyBadge('5.A.1'), body: invTable, cls: 'mb-md' }) +
        UI.card({ title: i18n.t('gen_plant_list'), sub: L('ចុចកូដរោងចក្រ ដើម្បីមើលនាឡិកាស្ទង់ Main និង Backup', 'Click a plant code to see its Main and Backup meters'), right: UI.sampleBadge(),
          body: UI.table([
            { label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') }, { label: i18n.t('lifecycle') },
            { label: i18n.t('meters'), align: 'r' }, { label: 'Offline', align: 'r' }, { label: i18n.t('meter_type') }, { label: i18n.t('cod_date') },
            { label: L('ភ្ជាប់ទៅកម្រិត ១', 'Link to level 1') },
          ], plantRows) }),
      bind($c) { $c.querySelectorAll('[data-plant]').forEach(a => a.addEventListener('click', () => _meterModal(a.dataset.plant))); },
    };
  }

  function _meterModal(code) {
    const p = DataService.PLANTS.find(x => x.code === code);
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
        (p.kv === '22 kV' ? 'CT 400/5 · VT 22000/110' : 'CT 1200/1 · VT 230000/110'),
        p.kv === '22 kV' ? '16,000' : '2,509,090.9',
        offline ? UI.status('manual') : UI.status('measured'),
      ]);
    }
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${code} · ${i18n.t('meters')} ${UI.sampleBadge()}</div></div>
      <div class="modal-body">${UI.table([
        { label: i18n.t('meter') }, { label: i18n.t('role') }, { label: i18n.t('serial') }, { label: i18n.t('brand') },
        { label: i18n.t('meter_type') }, { label: 'CT / VT' }, { label: i18n.t('multiplier'), align: 'r' }, { label: i18n.t('source') },
      ], rows)}
      <div class="note-line">${L('លេខស៊េរីរក្សាទុកជាអត្ថបទ។ មេគុណ = CT × VT។ Rollover ត្រូវបានគ្រប់គ្រងដោយអំណានចុងក្រោយ និងដំបូង។', 'Serial numbers are kept as text. Multiplier = CT × VT. Rollover is handled with a final and an initial reading.')}</div></div>
      <div class="modal-footer"><button class="btn btn-primary" data-x>${i18n.t('close')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
  }

  /* ═══ 2. Main vs Backup ════════════════════════════════ */
  function _mainBackup() {
    const m = DataService.getMonth();
    const all = DataService.mainBackup(m);
    const list = _mbFilter === 'alerts' ? all.filter(r => r.raise) : all;
    const open = all.filter(r => r.state === 'mb_state_open').length;
    const ack = all.filter(r => r.state === 'mb_state_ack').length;
    const small = all.filter(r => r.over && !r.raise).length;

    const stBadge = r => r.state === 'mb_state_open' ? `<span class="badge badge-error">${i18n.t('mb_state_open')}</span>`
      : r.state === 'mb_state_ack' ? `<span class="badge badge-info">${i18n.t('mb_state_ack')}</span>`
      : `<span class="badge badge-success">${i18n.t('mb_state_ok')}</span>`;

    const rows = list.sort((a, b) => (b.gap || 0) - (a.gap || 0)).map(r => ({
      cls: r.raise ? 'row-alert' : '',
      cells: [
        `<strong>${r.plant}</strong>`, r.pair, r.reg, `${i18n.t(r.source)} ${UI.status(r.status)}`,
        UI.kwh(r.main), UI.kwh(r.backup),
        `<span class="${r.over ? 'err-txt' : ''}">${UI.num(r.diff, 2)}%</span>`, UI.kwh(r.gap),
        stBadge(r) + (r.reason ? `<div class="muted-sm">${UI.esc(r.reason)}</div>` : ''),
        r.state === 'mb_state_open' ? `<button class="btn btn-ghost btn-sm" data-ack="${UI.esc(r.key)}" data-need="enter:gen">${i18n.t('mb_ack_btn')}</button>` : '',
      ],
    }));

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('alert_threshold'), value: '0.4%', sub: L('Main ធៀប Backup តាម register', 'Main vs Backup per register'), badge: UI.studyBadge('5.A') })}
          ${UI.kpi({ label: i18n.t('mb_state_open'), value: open, sub: UI.monthLabel(m), tone: open ? 'warn' : '', badge: UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('mb_state_ack'), value: ack, sub: L('មានមូលហេតុកត់ត្រា', 'reason recorded'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: L('លើស 0.4% តែគម្លាតតូច', 'Over 0.4% but small gap'), value: small, sub: L('មិនជូនដំណឹង (kWh អប្បបរមា)', 'no alert (minimum kWh)'), badge: UI.confirmBadge() })}
        </div>` +
        UI.card({
          title: i18n.t('pg_gen_mb'), sub: i18n.t('mb_rule'),
          right: `<div class="view-switcher">
            <button class="view-btn${_mbFilter === 'alerts' ? ' active' : ''}" data-f="alerts">${i18n.t('alerts')}</button>
            <button class="view-btn${_mbFilter === 'all' ? ' active' : ''}" data-f="all">${i18n.t('all')}</button></div>`,
          body: UI.table([
            { label: i18n.t('plant') }, { label: 'Main / Backup' }, { label: i18n.t('register') }, { label: i18n.t('source') },
            { label: i18n.t('main_kwh'), align: 'r' }, { label: i18n.t('backup_kwh'), align: 'r' }, { label: i18n.t('diff_pct'), align: 'r' },
            { label: L('គម្លាត kWh', 'Gap kWh'), align: 'r' }, { label: i18n.t('status') }, { label: '' },
          ], rows, { empty: L('គ្មានការជូនដំណឹងខែនេះ', 'No alerts this month') }) +
          `<div class="note-line">${L('ការត្រួតពិនិត្យដំណើរការផងដែរ ពេលបញ្ចូលអំណានដោយដៃ។ ពេល Main និង Backup មិនត្រូវគ្នា ប្រើ Main ជាលំនាំដើម។', 'The check also runs when a reading is entered by hand. When Main and Backup disagree, Main is used by default.')}</div>`,
        }),
      bind($c) {
        $c.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { _mbFilter = b.dataset.f; Router.reload(); });
        $c.querySelectorAll('[data-ack]').forEach(b => b.onclick = () => UI.prompt({
          title: i18n.t('mb_ack_btn') + ' · ' + b.dataset.ack,
          message: i18n.t('mb_ack_prompt'),
          placeholder: L('CT Backup ត្រូវប្តូរ', 'Backup CT to be replaced'),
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
        t.id, `<strong>${t.plant}</strong>`, i18n.t(t.reason), t.start, t.end, UI.kwh(t.kwh),
        inMonth ? `<span class="badge badge-warning">${UI.monthLabel(m)}</span>` : '',
      ] };
    });

    const codRows = DataService.COD_TARIFF.map(c => {
      const g = gen.find(r => r.code === c.plant) || {};
      return [
        `<strong>${c.plant}</strong>`, c.cod + (c.confirm ? ' ' + UI.confirmBadge() : ''), UI.num(c.tariff, 2), c.from,
        g.phys === null || g.phys === undefined ? '<span class="muted-sm">—</span>' : UI.kwh(g.preCod),
        c.note_km ? L(c.note_km, c.note_en) : '',
      ];
    });

    return {
      actions: `<button class="btn btn-primary btn-sm" id="tp-add" data-need="enter:gen">${UI.icon('plus')} ${i18n.t('add_test')}</button>`,
      html:
        UI.card({ title: i18n.t('test_periods'), sub: L('ថាមពលតេស្តត្រូវដកចេញពីថាមពលផលិតដែលគិតលុយបាន ប៉ុន្តែនៅក្នុងថាមពលបញ្ចូលជាក់ស្តែង', 'Test energy is taken out of billable generation but stays in physical injection'), right: UI.sampleBadge(),
          body: UI.table([
            { label: 'ID' }, { label: i18n.t('plant') }, { label: i18n.t('test_reason') }, { label: i18n.t('start') }, { label: i18n.t('end') },
            { label: i18n.t('test_energy') + ' (kWh)', align: 'r' }, { label: '' },
          ], testRows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('cod_table'), sub: L('ពីនាយកដ្ឋានផែនការ · ថាមពលមុន COD តាមដានដោយឡែក', 'From the Planning Dept · energy before COD is tracked separately'), right: UI.sampleBadge(),
          body: UI.table([
            { label: i18n.t('plant') }, { label: i18n.t('cod_date') }, { label: i18n.t('tariff'), align: 'r' }, { label: i18n.t('valid_from') },
            { label: i18n.t('pre_cod') + ' · ' + UI.monthLabel(m) + ' (kWh)', align: 'r' }, { label: i18n.t('note') },
          ], codRows) }),
      bind($c) {
        $c.querySelector('#tp-add').onclick = () => _addTestModal();
      },
    };
  }

  function _addTestModal() {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${i18n.t('add_test')}</div></div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">${i18n.t('plant')}</label>
          <select class="form-input" id="tp-plant">${DataService.PLANTS.map(p => `<option>${p.code}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">${i18n.t('test_reason')}</label>
          <select class="form-input" id="tp-reason"><option value="test_machine">${i18n.t('test_machine')}</option><option value="test_meter">${i18n.t('test_meter')}</option></select></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('start')}</label><input class="form-input" id="tp-s" type="datetime-local" value="2026-10-20T08:00"></div>
          <div class="form-group"><label class="form-label">${i18n.t('end')}</label><input class="form-input" id="tp-e" type="datetime-local" value="2026-10-20T17:00"></div>
        </div>
        <div class="note-line">${L('ELMS គណនាថាមពលតេស្តពី Load Profile ក្នុងរយៈពេលនេះ។', 'ELMS takes the test energy from the load profile in this period.')}</div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      const extra = Storage.get('test_extra') || [];
      const t = { id: 'TP‑' + String(5 + extra.length).padStart(2, '0'), plant: bd.querySelector('#tp-plant').value, reason: bd.querySelector('#tp-reason').value,
        start: bd.querySelector('#tp-s').value.replace('T', ' '), end: bd.querySelector('#tp-e').value.replace('T', ' '), kwh: 186400 };
      extra.push(t); Storage.set('test_extra', extra);
      DataService.logAudit(i18n.t('test_periods'), t.plant, t.start + ' → ' + t.end);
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

    const name = r => r.agg === 'imports' ? L('នាំចូល (EVN, EGAT, EDL)', 'Imports (EVN, EGAT, EDL)') + ' ' + UI.confirmBadge()
      : r.agg === 'other_trn' ? L('រោងចក្រផ្សេងទៀត (230/115 kV)', 'Other plants (230/115 kV)')
      : r.agg === 'other_direct' ? L('រោងចក្រផ្សេងទៀត (ផ្គត់ផ្គង់ផ្ទាល់)', 'Other plants (direct supply)')
      : `<strong>${r.code}</strong>` + _rdLine(r.code, m);

    const sum = k => rows.reduce((s, r) => s + (r[k] || 0), 0);
    const tableRows = rows.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [
      name(r), r.type ? i18n.t(r.type) : '—', r.kv,
      r.phys === null ? (r.status === 'na' ? `<span class="muted-sm">${L('មិនទាន់ដំណើរការ', 'Not energised')}</span>` : UI.noData())
        : `<span class="${r.phys < 0 ? 'err-txt' : ''}">${UI.kwh(r.phys)}</span>`,
      r.test ? UI.kwh(r.test) : '—', r.preCod ? UI.kwh(r.preCod) : '—',
      r.billable === null ? '—' : UI.kwh(r.billable),
      _gsCell(r, m),
      r.direct ? `<span class="badge badge-info">${i18n.t('direct_supply')}</span>` : 'A → L1',
      UI.status(r.status),
    ] }));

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
          ${UI.kpi({ label: i18n.t('direct_supply'), value: UI.gwh(b.direct) + ' <small>GWh</small>', sub: L('ជួរដាច់ដោយឡែកក្នុងកម្រិត ១', 'separate line in level 1'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('pg_bal_confirm'), value: cf.state === 'confirmed' ? UI.icon('check', { cls: 'ic-kpi ok' }) : UI.icon('clock', { cls: 'ic-kpi' }), sub: cf.state === 'confirmed' ? cf.date : i18n.t('cf_pending'),
              badge: (openMB ? `<span class="badge badge-error">${openMB} Main/Backup</span> ` : '') + (estimated ? `<span class="badge badge-warning">${estimated} ${i18n.t('st_estimated')}</span>` : ''), tone: cf.state === 'confirmed' ? '' : 'warn' })}
        </div>` +
        UI.card({ title: i18n.t('pg_gen_out') + ' · ' + UI.monthLabel(m), sub: L('ថាមពលចេញ = Export − Import − Auxiliary − Wheeling តាមរូបមន្តរោងចក្រ · ថាមពលអវិជ្ជមានត្រូវរក្សាសញ្ញា', 'Energy out = Export − Import − Auxiliary − Wheeling by plant formula · negative values keep their sign'),
          right: cfBadge,
          body: UI.table([
            { label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') },
            { label: i18n.t('out_physical') + ' (kWh)', align: 'r' }, { label: i18n.t('test_energy'), align: 'r' }, { label: i18n.t('pre_cod'), align: 'r' },
            { label: i18n.t('out_billable') + ' (kWh)', align: 'r' }, { label: i18n.t('gs_check') + ' (kWh)', align: 'r' }, { label: i18n.t('by_department') }, { label: i18n.t('status') },
          ], tableRows, { foot: [i18n.t('total'), '', '', UI.kwh(sum('phys')), UI.kwh(sum('test')), UI.kwh(sum('preCod')), UI.kwh(sum('billable')), '', '', ''] }) +
          `<div class="note-line">${UI.icon('clock', { cls: 'ic-inline' })} <strong>${i18n.t('rd_note')}</strong> · ${L('ថ្ងៃអំណានក្រោមឈ្មោះរោងចក្រនីមួយៗ ធៀបនឹងថ្ងៃកត់ចុងខែ', 'each plant shows its reading date under its name, next to the month-end cut-off')} · ${i18n.t('gs_check')}: ${i18n.t('gs_check_sub')}</div>`, cls: 'mb-md' }) +
        planActualCard('eo-plan') + '<div class="mb-md"></div>' +
        UI.card({ title: i18n.t('out_trend'), sub: L('ទៅបណ្តាញបញ្ជូន និងផ្គត់ផ្គង់ផ្ទាល់', 'Into transmission and direct supply'), right: UI.sampleBadge(), body: '<div id="eo-chart"></div>' }),
      bind($c) {
        drawPlanActual($c.querySelector('#eo-plan'));
        Chart.bar($c.querySelector('#eo-chart'), [
          { label: L('ទៅបណ្តាញបញ្ជូន (A)', 'Into transmission (A)'), color: 'var(--c-chart-1)', data: bs.map(x => +(x.aTrn / 1e6).toFixed(1)) },
          { label: i18n.t('direct_supply'), color: 'var(--c-chart-3)', data: bs.map(x => +(x.direct / 1e6).toFixed(1)) },
        ], ms.map(x => UI.monthLabel(x, true)), { stacked: true });

        $c.querySelector('#eo-csv').onclick = () => ExportService.csv('ELMS_energy_out_A_' + m, [
          'Plant', 'Type', 'Voltage', 'Physical kWh', 'Test kWh', 'Pre-COD kWh', 'Billable kWh', 'Hand-over', 'Data status', 'Source',
        ], rows.map(r => [r.agg || r.code, r.type ? i18n.t(r.type) : '', r.kv, r.phys === null ? '' : Math.round(r.phys), Math.round(r.test || 0), Math.round(r.preCod || 0),
          r.billable === null ? '' : Math.round(r.billable), r.direct ? 'Direct supply' : 'A to L1', r.status, 'sample']));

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
    if (!d) return '';
    const st = d.waiting ? `<span class="err-txt">${i18n.t('rd_waiting')}</span>`
      : d.off ? `<span class="warn-txt">${i18n.t('rd_off', { n: d.off })}</span>` : `<span class="ok-txt">${i18n.t('rd_aligned')}</span>`;
    const md = x => x ? x.slice(5) : '—';   /* MM-DD 24:00 */
    return `<div class="muted-sm rd-line">${md(d.date)} (${i18n.t(d.how)}) / ${md(d.cutoff)} · ${st}</div>`;
  }

  /* ── Plan vs actual (no plan figure in the data: shown as Plan not set) ── */
  /* the plan comes from System Configuration › Plans; months without a plan are left empty */
  function planActualCard(id) {
    const n = DataService.MONTHS.filter(x => SetupData.genPlan(x) !== null).length;
    return UI.card({ title: i18n.t('pa_title'), sub: i18n.t('pa_actual') + (n ? ' · ' + i18n.t('pa_plan') : '') + ' · GWh',
      right: n ? `<span class="badge badge-info">${i18n.t('pa_plan_n', { n })}</span>` : `<span class="badge badge-neutral">${i18n.t('pa_no_plan')}</span>`,
      body: `<div id="${id}"></div><div class="note-line">${n ? i18n.t('pa_note_set') : i18n.t('pa_note')}</div>` });
  }
  function drawPlanActual(el) {
    if (!el) return;
    const ms = DataService.MONTHS;
    /* A handed to level 1 (230/115 kV), the same figure as Energy out (A) */
    const actual = ms.map(x => +(DataService.balance(x).aTrn / 1e6).toFixed(1));
    const plan = ms.map(x => SetupData.genPlan(x));
    if (plan.some(v => v !== null)) {
      Chart.line(el, [{ label: i18n.t('pa_actual'), color: 'var(--c-chart-1)', data: actual }, { label: i18n.t('pa_plan'), color: 'var(--c-success)', data: plan }], ms.map(x => UI.monthLabel(x, true)), { unit: 'GWh' });
    } else Chart.bar(el, [{ label: i18n.t('pa_actual'), color: 'var(--c-chart-1)', data: actual }], ms.map(x => UI.monthLabel(x, true)), { unit: 'GWh' });
  }

  /* ── Confirm the month for Generation (shared by Energy out and Monthly confirmation) ── */
  function _confirmMonth(m) {
    const openMB = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const estimated = DataService.genEnergy(m).filter(r => r.status === 'estimated').length;
    if (openMB) { Toast.show(i18n.t('gen_confirm_block'), 'warning', 4500); Router.go('/gen/main-backup'); return; }
    Modal.confirm({
      title: i18n.t('mc_btn'), message: i18n.t('gen_confirm_q', { month: UI.monthLabel(m) }) +
        (estimated ? '<br><br>' + UI.icon('alert-triangle', { cls: 'ic-inline warn' }) + ' ' + L(estimated + ' តម្លៃប៉ាន់ស្មាន ត្រូវអនុម័តជាមួយការបញ្ជាក់នេះ។', estimated + ' estimated value(s) are approved with this confirmation.') : ''),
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
      : `<button class="btn btn-primary btn-sm" id="mc-confirm" data-need="confirm:gen">${i18n.t('mc_btn')}</button>`;
    const trs = rows.map(r => [
      `<strong>${r.code}</strong>`, i18n.t(r.type), r.billable === null ? (r.status === 'na' ? `<span class="muted-sm">${L('មិនទាន់ដំណើរការ', 'Not energised')}</span>` : UI.noData()) : UI.kwh(r.billable),
      UI.status(r.status),
      openOf(r.code) ? `<span class="badge badge-error">${openOf(r.code)}</span>` : '—',
      done ? UI.who(cf.by) : `<span class="muted-sm">${i18n.t('mc_not_yet')}</span>`, done ? cf.date : '—',
    ]);
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="mc-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: i18n.t('out_a') + ' · ' + L('រោងចក្រក្នុងបញ្ជី', 'listed plants'), value: UI.gwh(sumA) + ' <small>GWh</small>', sub: UI.monthLabel(m) })}
          ${UI.kpi({ icon: 'check-circle', label: i18n.t('st_measured'), value: `${cnt('measured')}/${rows.length}`, sub: L('អំណានពី HES', 'read from HES'), tone: 'ok' })}
          ${UI.kpi({ icon: 'clipboard', label: i18n.t('st_manual') + ' · ' + i18n.t('st_estimated'), value: cnt('manual') + cnt('estimated'), sub: `${cnt('manual')} ${i18n.t('st_manual')} · ${cnt('estimated')} ${i18n.t('st_estimated')}`, tone: cnt('estimated') ? 'warn' : '' })}
          ${UI.kpi({ icon: 'alert-triangle', label: i18n.t('mc_open_mb'), value: openAll, sub: openAll ? L('ត្រូវដោះស្រាយមុនបញ្ជាក់', 'to clear before confirming') : L('អាចបញ្ជាក់បាន', 'ready to confirm'), tone: openAll ? 'warn' : 'ok' })}
        </div>` +
        UI.card({ title: i18n.t('mc_title') + ' · ' + UI.monthLabel(m), sub: i18n.t('mc_sub'), right,
          body: UI.table([{ label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('out_a') + ' (kWh)', align: 'r' }, { label: i18n.t('status') },
            { label: i18n.t('mc_open_mb'), align: 'r' }, { label: i18n.t('mc_by') }, { label: i18n.t('mc_at') }], trs,
            { foot: [i18n.t('total'), '', UI.kwh(sumA), '', openAll || '—', '', ''] }), cls: 'mb-md' }) +
        planActualCard('mc-plan'),
      bind($c) {
        drawPlanActual($c.querySelector('#mc-plan'));
        const b = $c.querySelector('#mc-confirm');
        if (b) b.onclick = () => _confirmMonth(m);
        $c.querySelector('#mc-csv').onclick = () => ExportService.csv('ELMS_generation_confirmation_' + m,
          ['Plant', 'Type', 'Energy out A kWh', 'Data status', 'Open Main/Backup', 'Confirmed by', 'Confirmed on'],
          rows.map(r => [r.code, i18n.t(r.type), r.billable === null ? '' : Math.round(r.billable), r.status, openOf(r.code), done ? UI.who(cf.by) : '', done ? cf.date : '']));
      },
    };
  }

  return { mount, unmount() {}, gsCheck, readingDate, planActualCard, drawPlanActual };
})();
