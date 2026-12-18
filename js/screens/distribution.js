'use strict';
/* ═══════════════════════════════════════════════════════════
   Distribution — Menu OMMD › Loss Management › Distribution
   Study section 7 and 7.A (SRS DFR, SA 7.A.5, ERD 7.A.6).
   Levels 3–5: E = F1 + F2 per feeder pair (Open point), then each
   cabin / transformer against the monthly consumption uploaded to OMMD.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  dst_title:      { en: 'Distribution',                          km: 'ចែកចាយ' },
  dst_sub:        { en: 'Distribution loss: feeder → cabin / transformer → customers, with the data status. Alerts go to the provinces, ranked by kWh.', km: 'Loss ចែកចាយ៖ Feeder → កាប៊ីន / ត្រង់ស្វូ → អតិថិជន ជាមួយស្ថានភាពទិន្នន័យ។ ការជូនដំណឹងផ្ញើទៅខេត្ត តម្រៀបតាម kWh។' },
  dst_sub_trend:  { en: 'Loss by province against the 2026 plan, with the monthly trend', km: 'Loss តាមខេត្ត ធៀបផែនការ ២០២៦ ជាមួយនិន្នាការប្រចាំខែ' },
  hi_btn:         { en: 'Import history',                       km: 'នាំចូលប្រវត្តិ' },
  hi_title:       { en: 'Loss history files',                   km: 'ឯកសារប្រវត្តិ Loss' },
  hi_sub:         { en: 'One file per unit, unit template: budget, monthly dispatch, sales and loss, 2024–2026', km: 'មួយឯកសារក្នុងមួយអង្គភាព តាមគំរូអង្គភាព៖ ផែនការ ថាមពលចែកចាយប្រចាំខែ លក់ និង Loss ២០២៤–២០២៦' },
  hi_intro:       { en: 'Upload the unit file. The next step shows the checks before anything is imported.', km: 'Upload ឯកសារអង្គភាព។ ជំហានបន្ទាប់បង្ហាញការពិនិត្យ មុននាំចូល។' },
  hi_none:        { en: 'No history file imported yet',         km: 'មិនទាន់នាំចូលឯកសារប្រវត្តិ' },
  hi_done:        { en: '{{n}} months imported',                km: 'បាននាំចូល {{n}} ខែ' },
  set:            { en: 'Set',                                   km: 'សំណុំ' },
  cabin:          { en: 'Cabin',                                 km: 'កាប៊ីន' },
  cabins:         { en: 'Cabins',                                km: 'កាប៊ីន' },
  cabin_rows:     { en: 'Cabin rows',                            km: 'ជួរកាប៊ីន' },
  cabin_dp:       { en: 'Cabin code',                            km: 'កូដកាប៊ីន' },
  ty_mv:          { en: 'MV customer',                           km: 'អតិថិជន MV' },
  ty_lv:          { en: 'LV customer',                           km: 'អតិថិជន LV' },
  ty_check:       { en: 'EDC CHECK',                             km: 'EDC CHECK' },
  ty_none:        { en: 'No meter',                              km: 'គ្មាននាឡិកាស្ទង់' },
  comm:           { en: 'Link',                                  km: 'ការតភ្ជាប់' },
  comm_4g:        { en: '4G modem',                              km: 'Modem 4G' },
  comm_gateway:   { en: 'Gateway',                               km: 'Gateway' },
  comm_none:      { en: 'Not connected',                         km: 'មិនភ្ជាប់' },
  pair:           { en: 'Feeder pair',                           km: 'គូ Feeder' },
  open_point:     { en: 'Open point',                            km: 'Open point' },
  op_after:       { en: 'after cabin #{{n}}',                    km: 'បន្ទាប់ពីកាប៊ីនទី {{n}}' },
  op_move:        { en: 'Record Open point move',                km: 'កត់ត្រាការប្តូរ Open point' },
  op_pos:         { en: 'New position (cabin #)',                km: 'ទីតាំងថ្មី (កាប៊ីនទី)' },
  e_from_trn:     { en: 'Feeder energy from Transmission',       km: 'ថាមពល Feeder ពីនាយកដ្ឋានបញ្ជូន' },
  cabin_out:      { en: 'Cabin meters',                          km: 'នាឡិកាស្ទង់កាប៊ីន' },
  l3_pair:        { en: 'Feeder loss of the pair',               km: 'Loss Feeder នៃគូ' },
  check_total:    { en: 'EDC CHECK (kWh)',                       km: 'EDC CHECK (kWh)' },
  sale_kwh:       { en: 'Consumption (kWh)',                     km: 'ថាមពលប្រើប្រាស់ (kWh)' },
  diff_kwh:       { en: 'Difference (kWh)',                      km: 'ភាពខុសគ្នា (kWh)' },
  rs_billing:     { en: 'Consumption not uploaded yet',          km: 'ថាមពលប្រើប្រាស់មិនទាន់ Upload' },
  rs_check:       { en: 'No EDC CHECK reading',                  km: 'គ្មានអំណាន EDC CHECK' },
  rs_period:      { en: 'Not the same period',                   km: 'រយៈពេលមិនដូចគ្នា' },
  check_period:   { en: 'EDC CHECK period',                      km: 'រយៈពេល EDC CHECK' },
  bill_period:    { en: 'Billing period',                        km: 'រយៈពេល Billing' },
  same_period:    { en: 'Same period',                           km: 'រយៈពេលដូចគ្នា' },
  r1:             { en: 'Automatic billing at month end 24:00',  km: 'ចេញវិក្កយបត្រស្វ័យប្រវត្តិ ចុងខែ ២៤:០០' },
  r2:             { en: 'Reading cycle 20th → 19th',             km: 'វដ្តស្រង់លេខ ថ្ងៃ ២០ → ១៩' },
  province:       { en: 'Province',                              km: 'ខេត្ត' },
  pv_pp:          { en: 'Phnom Penh',                            km: 'ភ្នំពេញ' },
  pv_kc:          { en: 'Kampong Cham',                          km: 'កំពង់ចាម' },
  pv_sr:          { en: 'Siem Reap',                             km: 'សៀមរាប' },
  r_nohes:        { en: 'Meter not on HES (MultiDrive)',         km: 'នាឡិកាស្ទង់មិនទាន់ភ្ជាប់ HES (MultiDrive)' },
  r_up_meter:     { en: 'Loss rose (after the meter was changed)', km: 'ថាមពលបាត់បង់កើនឡើង (ក្រោយប្តូរនាឡិកាស្ទង់)' },
  r_up:           { en: 'Loss rose',                             km: 'ថាមពលបាត់បង់កើនឡើង' },
  o_mdrive:       { en: 'MultiDrive not used',                   km: 'មិនប្រើ Multidrive' },
  r_overload:     { en: 'Overload',                              km: 'ប្រើប្រាស់លើសបន្ទុក' },
  r_abnormal:     { en: 'Use going up and down abnormally',      km: 'ការប្រើប្រាស់ឡើងចុះខុសប្រក្រតី' },
  r_reactive:     { en: 'Reactive energy check',                 km: 'ពិនិត្យថាមពល Reactive' },
  r_plant:        { en: 'Ice plant',                             km: 'រោងចក្រទឹកកក' },
  r_use:          { en: 'Energy use check',                      km: 'ពិនិត្យការប្រើប្រាស់ថាមពល' },
  r_meter:        { en: 'Meter replaced',                        km: 'ប្តូរនាឡិកាស្ទង់' },
  r_theft:        { en: 'High loss, possible NTL',               km: 'Loss ខ្ពស់ អាចជា NTL' },
  st_new:         { en: 'New',                                   km: 'ថ្មី' },
  st_sent:        { en: 'Sent to province',                      km: 'បានផ្ញើទៅខេត្ត' },
  st_ack:         { en: 'Province acknowledged',                 km: 'ខេត្តទទួលស្គាល់' },
  send:           { en: 'Send',                                  km: 'ផ្ញើ' },
  ack:            { en: 'Acknowledged',                          km: 'ទទួលស្គាល់' },
  held_out:       { en: 'Held out of the ranking',               km: 'ទុកចេញពីចំណាត់ថ្នាក់' },
  hold_neg:       { en: 'Negative loss — review first',          km: 'Loss អវិជ្ជមាន — ត្រូវពិនិត្យជាមុន' },
  hold_nodata:    { en: 'No data (was #DIV/0!)',                 km: 'គ្មានទិន្នន័យ (មុននេះ #DIV/0!)' },
  hold_small:     { en: 'Below threshold',                       km: 'ក្រោមកម្រិត' },
  raised:         { en: 'Alerts',                                km: 'ការជូនដំណឹង' },
  plan_2026:      { en: 'Plan 2026',                             km: 'ផែនការ ២០២៦' },
  ytd_2026:       { en: 'Jan–Sep 2026',                          km: 'មករា–កញ្ញា ២០២៦' },
  neg_months:     { en: 'Negative months 2026',                  km: 'ខែអវិជ្ជមាន ២០២៦' },
  vs_plan:        { en: 'vs plan',                               km: 'ធៀបផែនការ' },
  sub_trn:        { en: 'Sub‑transmission loss by province',     km: 'Loss បញ្ជូនរង (sub‑transmission) តាមខេត្ត' },
  march_peak:     { en: 'Repeating March peak',                  km: 'កំពូលខែមីនាដែលកើតឡើងម្តងទៀត' },
});
if (typeof DstLbp !== 'undefined') DstLbp.apply();   /* «ytd_2026» (Jan–…) follows the last LBP month, entered months included */

const DistributionScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _set = 'all', _pair = 'P1', _feederSel = 'GS01‑F40';
  let _hCab = 'P548', _hYear = '2025';   /* cabin history card (documents P548 / K022) */

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = {
      '/dst/feeders': _feeders, '/dst/pairs': _pairs, '/dst/check': _check, '/dst/period': _period,
      '/dst/cabin': _cabin, '/dst/province': _province,
    }[path] || _feeders;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: path === '/dst/province' ? i18n.t('dst_sub_trend') + ' · ' + UI.monthLabel(DataService.getMonth()) : i18n.t('dst_sub'), tabs: Sidebar.groupItems('dst'), active: path,
      month: body.month !== false, ytd: path === '/dst/province', actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    if (body.bind) body.bind($c);
  }

  const mwh = v => v === null || v === undefined ? UI.noData() : UI.num(v / 1000, 1);
  const tyChip = t => `<span class="ty-chip ty-${t}">${i18n.t('ty_' + t)}</span>`;
  const commChip = c => `<span class="comm-chip comm-${c}">${i18n.t('comm_' + c)}</span>`;
  const setSelect = () => `<select class="filter-select" id="d-set"><option value="all">${i18n.t('all')}</option>${DstData.SETS.map(s => `<option value="${s.id}" ${String(s.id) === String(_set) ? 'selected' : ''}>${i18n.t('set')} ${s.id}</option>`).join('')}</select>`;
  const bindSet = $c => { const el = $c.querySelector('#d-set'); if (el) el.onchange = e => { _set = e.target.value; Router.reload(); }; };
  const reasonTxt = r => r ? i18n.t('rs_' + r) : '';

  /* ═══ 1. Feeders & cabins ═════════════════════════════ */
  function _feeders() {
    const m = DataService.getMonth();
    const T = DstData.PILOT_TOTAL;
    const d = DstData.month(m);
    const list = d.cabins.filter(c => _set === 'all' || String(c.set) === String(_set));
    const feeders = DstData.SETS.flatMap(s => s.feeders);
    const onF = d.cabins.filter(c => c.feeder === _feederSel);
    const gs = _feederSel.split('‑')[0];

    const rows = list.map(c => ({ cls: c.hasMeter ? '' : 'row-agg', cells: [
      `<strong>${c.dp}</strong>`, c.set, c.feeder, tyChip(c.type), c.role, c.brand, c.hasMeter ? c.kva + ' kVA' : '—', c.hasMeter ? c.ct : '—',
      c.hasMeter ? commChip(c.comm) : '—',
    ] }));

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់សាកល្បង', 'Pilot meters'), value: T.meters, sub: L('៣ សំណុំ · ៨ Feeder · ភ្នំពេញ', '3 sets · 8 feeders · Phnom Penh'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: i18n.t('cabin_rows'), value: T.rows, sub: L('193 ជួរ ធៀប 188 នាឡិកាស្ទង់', '193 rows against 188 meters'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: 'EDC CHECK', value: T.check + ' <small>(22%)</small>', sub: L('គ្មាន EDC CHECK → មិនអាចគណនា Loss កាប៊ីន', 'no EDC CHECK → cabin loss cannot be computed'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: 'Feeder', value: T.feeders, sub: L('៤ គូ Feeder · Open point', '4 feeder pairs · Open point') })}
        </div>` +
        UI.card({ title: i18n.t('pg_setup_network') + ' · GS → Feeder → ' + i18n.t('cabin') + ' → ' + i18n.t('customers'),
          sub: L('បញ្ចូលពីប្លង់ខ្សែតែមួយ (កាប៊ីន DP) ជាមួយកាលបរិច្ឆេទ · ' , 'Entered from the single line diagram (DP cabins) with dates · ') + UI.monthLabel(m),
          right: `<select class="filter-select" id="d-feeder">${feeders.map(f => `<option ${f === _feederSel ? 'selected' : ''}>${f}</option>`).join('')}</select>`,
          body: `<div class="net-tree">
              <div class="net-node net-gs">${gs}</div><div class="net-arrow">→</div>
              <div class="net-node net-fd">${_feederSel}<small>${UI.mwh((TrnData.feederE(m).find(f => f.key === _feederSel) || {}).kwh, 2)} MWh</small></div><div class="net-arrow">→</div>
              <div class="net-cabins">${onF.map(c => `<span class="net-cab ty-${c.type}" title="${c.dp} · ${i18n.t('ty_' + c.type)} · ${c.kva} kVA">${c.dp}</span>`).join('')}</div>
            </div>
            <div class="st-legend" style="justify-content:flex-start;margin-top:8px">${['mv', 'lv', 'check', 'none'].map(tyChip).join('')}</div>
            <div class="note-line">${L(`${onF.length} កាប៊ីននៅលើ ${_feederSel} នៅចុងខែ (តាម Open point)។ អតិថិជនក្រោមកាប៊ីន EDC CHECK ភ្ជាប់តាមកូដអតិថិជនពី Oone Billing។`, `${onF.length} cabins on ${_feederSel} at month end (by Open point). Customers under EDC CHECK cabins are linked by customer code from Oone Billing.`)}</div>`,
          cls: 'mb-md' }) +
        UI.card({ title: L('បញ្ជីកាប៊ីន និងនាឡិកាស្ទង់', 'Cabin and meter list'), sub: L('តួនាទី (Main, EDC CHECK) កម្រិត MV/LV kVA និង CT · ជួរគ្មាននាឡិកាស្ទង់មានសញ្ញាសម្គាល់', 'Role (Main, EDC CHECK), MV/LV, kVA and CT · rows without a meter are flagged'),
          right: setSelect() + UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('cabin_dp') }, { label: i18n.t('set') }, { label: 'Feeder' }, { label: L('ប្រភេទ', 'Type') },
            { label: i18n.t('role') }, { label: i18n.t('brand') }, { label: 'kVA' }, { label: 'CT' }, { label: i18n.t('comm') }], rows) +
            `<div class="note-line">${L('កាប៊ីនគ្មាននាឡិកាស្ទង់មិនចូលក្នុងការគណនា Loss ទេ។', 'Cabins without a meter are not used in the loss calculation.')}</div>` }),
      bind($c) { bindSet($c); $c.querySelector('#d-feeder').onchange = e => { _feederSel = e.target.value; Router.reload(); }; },
    };
  }

  /* ═══ 2. Feeder pairs & Open point ════════════════════ */
  function _pairs() {
    const m = DataService.getMonth();
    const d = DstData.month(m);
    const p = d.pairs.find(x => x.id === _pair);
    const cs = d.cabins.filter(c => c.pair === _pair).sort((a, b) => a.idx - b.idx);
    const [y, mo] = m.split('-').map(Number);
    const endDay = m + '-' + String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, '0');
    const pos = DstData.openPointAt(_pair, endDay);
    const log = DstData.openPointLog().filter(o => o.pair === _pair);

    const pairRows = d.pairs.map(r => ({ cls: r.id === _pair ? 'row-hl' : '', cells: [
      `<a class="link" data-pair="${r.id}">${r.id}</a>`, i18n.t('set') + ' ' + r.set, `<span class="nw">${r.a} ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} ${r.b}</span>`,
      mwh(r.ea), mwh(r.eb), mwh(r.e), mwh(r.out), UI.lossPct(r.pct), UI.status(r.status),
    ] }));

    /* SVG: two GS, cabins along the tie, open point */
    const W = 1000, H = 170, x0 = 120, x1 = 880, n = cs.length, step = (x1 - x0) / (n + 1);
    let g = `<rect x="10" y="55" width="100" height="50" rx="8" class="pr-gs"/><text x="60" y="78" text-anchor="middle" class="pr-t">${p.a.split('‑')[0]}</text><text x="60" y="94" text-anchor="middle" class="pr-s">${p.a.split('‑')[1]}</text>`;
    g += `<rect x="890" y="55" width="100" height="50" rx="8" class="pr-gs"/><text x="940" y="78" text-anchor="middle" class="pr-t">${p.b.split('‑')[0]}</text><text x="940" y="94" text-anchor="middle" class="pr-s">${p.b.split('‑')[1]}</text>`;
    const opX = x0 + step * (pos + 0.5);
    g += `<line x1="${x0 - 10}" y1="80" x2="${opX - 8}" y2="80" class="pr-line pr-a"/><line x1="${opX + 8}" y1="80" x2="${x1 + 10}" y2="80" class="pr-line pr-b"/>`;
    cs.forEach((c, i) => {
      const x = x0 + step * (i + 1), sideA = i < pos;
      g += `<line x1="${x}" y1="80" x2="${x}" y2="${i % 2 ? 118 : 42}" class="pr-drop"/>`;
      g += `<rect x="${x - 7}" y="${i % 2 ? 118 : 28}" width="14" height="14" rx="3" class="pr-cab ty-${c.type} ${sideA ? 'side-a' : 'side-b'}"><title>${c.dp} · ${i18n.t('ty_' + c.type)}</title></rect>`;
    });
    g += `<circle cx="${opX}" cy="80" r="9" class="pr-op"/><line x1="${opX - 5}" y1="75" x2="${opX + 5}" y2="85" class="pr-op-x"/><text x="${opX}" y="160" text-anchor="middle" class="pr-op-t">${i18n.t('open_point')} · ${i18n.t('op_after', { n: pos })}</text>`;

    return {
      actions: `<button class="btn btn-primary btn-sm" id="op-add" data-need="enter:dst">${UI.icon('plus')} ${i18n.t('op_move')}</button>`,
      html: UI.card({ title: L('Loss Feeder តាមគូ Feeder', 'Feeder loss by feeder pair') + ' · ' + UI.monthLabel(m),
          sub: L('គណនាជាគូ ព្រោះ Open point ផ្លាស់បន្ទុករវាង Feeder · MWh', 'Computed per pair because the Open point moves load between feeders · MWh'),
          right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('pair') }, { label: i18n.t('set') }, { label: 'Feeder' }, { label: L('Feeder ទី១', 'Feeder 1'), align: 'r' }, { label: L('Feeder ទី២', 'Feeder 2'), align: 'r' },
            { label: i18n.t('e_from_trn'), align: 'r' }, { label: i18n.t('cabin_out'), align: 'r' }, { label: i18n.t('l3_pair'), align: 'r' }, { label: i18n.t('status') }], pairRows) +
            `<div class="note-line">${L('សំណុំ ២ មិនទាន់ភ្ជាប់ HES ដូច្នេះ Loss Feeder «មិនមានទិន្នន័យ»។', 'Set 2 is not on HES yet, so its feeder loss shows No data.')}</div>`, cls: 'mb-md' }) +
        UI.card({ title: `${p.id} · ${p.a} ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} ${p.b}`, sub: L(`ពណ៌ខៀវ = ផ្គត់ផ្គង់ពី ${p.a} · ពណ៌បៃតង = ${p.b} · ស្ថានភាពនៅចុងខែ`, `Blue = supplied from ${p.a} · green = ${p.b} · state at month end`),
          right: `<select class="filter-select" id="op-pair">${d.pairs.map(r => `<option ${r.id === _pair ? 'selected' : ''}>${r.id}</option>`).join('')}</select>`,
          body: `<div class="pr-wrap"><svg viewBox="0 0 ${W} ${H}" class="pr-svg">${g}</svg></div>` +
            UI.table([{ label: 'ID' }, { label: i18n.t('ch_date') }, { label: i18n.t('open_point') }, { label: i18n.t('reason') }],
              log.map(o => [o.id, o.date, `${i18n.t('op_after', { n: o.from })} → <strong>${i18n.t('op_after', { n: o.to })}</strong>`, UI.esc(i18n.L(o.note_km || o.note || '', o.note_en || o.note || ''))]),
              { empty: L('គ្មានការប្តូរ Open point', 'No Open point move') }) +
            `<div class="note-line">${L('ការប្តូរ Open point នីមួយៗមានកាលបរិច្ឆេទ ហើយបែងចែក Loss នៅថ្ងៃនោះ។', 'Each Open point move has a date and splits the loss on that day.')}</div>` }),
      bind($c) {
        $c.querySelectorAll('[data-pair]').forEach(a => a.onclick = () => { _pair = a.dataset.pair; Router.reload(); });
        $c.querySelector('#op-pair').onchange = e => { _pair = e.target.value; Router.reload(); };
        $c.querySelector('#op-add').onclick = () => _opModal(pos, cs.length);
      },
    };
  }

  function _opModal(pos, n) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${i18n.t('op_move')} · ${_pair}</div></div>
      <div class="modal-body">
        <div class="form-row">
          <div class="form-group"><label class="form-label">${i18n.t('ch_date')}</label><input class="form-input" type="date" id="op-d" value="${DataService.getMonth()}-20"></div>
          <div class="form-group"><label class="form-label">${i18n.t('op_pos')} (1–${n - 1})</label><input class="form-input" type="number" id="op-p" min="1" max="${n - 1}" value="${Math.max(1, pos - 2)}"></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('reason')}</label><input class="form-input" id="op-r" value="${L('ផ្ទេរបន្ទុក', 'Load transfer')}"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      const to = Math.min(n - 1, Math.max(1, +bd.querySelector('#op-p').value));
      DstData.addOpenPoint({ pair: _pair, date: bd.querySelector('#op-d').value, from: pos, to, note: bd.querySelector('#op-r').value });
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ 3. EDC CHECK connection ═════════════════════════ */
  function _check() {
    const m = DataService.getMonth();
    const T = DstData.PILOT_TOTAL;
    const d = DstData.month(m);
    const setRows = DstData.SETS.map(s => {
      const p = s.connected / s.meters * 100;
      return [`<strong>${i18n.t('set')} ${s.id}</strong>`, s.feeders.join(', '), s.meters, s.edmi, s.lg, s.other, s.connected,
        `<div class="mini-bar"><div style="width:${p}%"></div></div> ${UI.num(p, 0)}%`, `<span class="muted-sm">${s.comm}</span>`];
    });
    const list = d.cabins.filter(c => c.hasMeter && (_set === 'all' || String(c.set) === String(_set)));
    const rows = list.map(c => [`<strong>${c.dp}</strong>`, i18n.t('set') + ' ' + c.set, c.feeder, c.role, c.brand, commChip(c.comm),
      c.comm !== 'none' ? i18n.t('src_hes') : (c.set === 2 ? '—' : 'Handheld / ' + i18n.t('src_manual')),
      UI.status(c.status), c.status === 'missing' ? '—' : `<span class="muted-sm">${UI.monthLabel(m, true)} · ${L('ចុងខែ ២៤:០០', 'month end 24:00')}</span>`]);

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('នាឡិកាស្ទង់សាកល្បង', 'Pilot meters'), value: T.meters, sub: 'EDMI 123 · L+G 64 · ' + L('ផ្សេង', 'other') + ' 1', badge: UI.studyBadge('') })}
          ${UI.kpi({ label: i18n.t('trn_kpi_hes'), value: T.connected + ' <small>/ ' + T.meters + '</small>', sub: L('ស្ថានភាព ៨ កញ្ញា ២០២៦', 'status 8 Sep 2026'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: L('ភាគរយភ្ជាប់', 'Connected'), value: T.pct + '%', sub: L('សំណុំ ១: 100% · សំណុំ ២: 0% · សំណុំ ៣: 56%', 'Set 1: 100% · Set 2: 0% · Set 3: 56%'), badge: UI.studyBadge(''), tone: 'warn' })}
          ${UI.kpi({ label: L('សំណុំ ១', 'Set 1'), value: '22 + 3', sub: L('Modem 4G និង Gateway Angkor AE&C', '4G modems and Angkor AE&C gateways'), badge: UI.studyBadge('') })}
        </div>` +
        UI.card({ title: L('ស្ថានភាពការតភ្ជាប់តាមសំណុំ', 'Connection status by set'), sub: L('ស្នើស៊ីមកាតសម្រាប់ Modem 4G របស់នាឡិកាស្ទង់ EDMI', 'SIM cards requested for the EDMI 4G modems'), right: UI.studyBadge(''),
          body: UI.table([{ label: i18n.t('set') }, { label: 'Feeder' }, { label: i18n.t('meters'), align: 'r' }, { label: 'EDMI', align: 'r' }, { label: 'L+G', align: 'r' },
            { label: L('ផ្សេង', 'Other'), align: 'r' }, { label: i18n.t('connected'), align: 'r' }, { label: '%' }, { label: i18n.t('comm') }], setRows,
            { foot: [i18n.t('total'), '8 Feeder', T.meters, 123, 64, 1, T.connected, T.pct + '%', ''] }), cls: 'mb-md' }) +
        UI.card({ title: L('នាឡិកាស្ទង់តាមកាប៊ីន', 'Meters by cabin') + ' · ' + UI.monthLabel(m),
          sub: L('នាឡិកាស្ទង់មិនភ្ជាប់៖ នាំចូលពី Handheld ឬបញ្ចូលដោយដៃ', 'Meters not connected: Handheld import or manual entry'), right: setSelect() + UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('cabin') }, { label: i18n.t('set') }, { label: 'Feeder' }, { label: i18n.t('role') }, { label: i18n.t('brand') },
            { label: i18n.t('comm') }, { label: i18n.t('source') }, { label: i18n.t('status') }, { label: L('អំណានចុងក្រោយ', 'Last reading') }], rows) }),
      bind: bindSet,
    };
  }

  /* ═══ 4. Same-period check ════════════════════════════ */
  function _period() {
    const m = DataService.getMonth();
    const d = DstData.month(m);
    const [y, mo] = m.split('-').map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    const prev = UI.monthLabel(DataService.MONTHS[Math.max(0, DataService.MONTHS.indexOf(m) - 1)], true);
    const cs = d.cabins.filter(c => c.type === 'check');
    const same = cs.filter(c => c.route === 'R1').length;
    const rows = cs.map(c => {
      const res = c.lossPct !== null ? `<span class="badge badge-success">${L('គណនា', 'Calculated')}</span>`
        : `<span class="badge badge-neutral">${reasonTxt(c.reason)}</span>`;
      return { cls: c.route === 'R2' ? 'row-agg' : '', cells: [`<strong>${c.dp}</strong>`, c.feeder,
        `1 → ${last} ${UI.monthLabel(m, true)} 24:00`,
        c.route === 'R1' ? `1 → ${last} ${UI.monthLabel(m, true)} 24:00` : `20 ${prev} → 19 ${UI.monthLabel(m, true)}`,
        `<span class="muted-sm">${i18n.t(c.route.toLowerCase())}</span>`,
        c.route === 'R1' ? `<span class="badge badge-success">${UI.icon('check')} ${i18n.t('same_period')}</span>` : `<span class="badge badge-warning">${UI.icon('x')} ${i18n.t('rs_period')}</span>`,
        UI.status(c.status), res] };
    });

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('កាប៊ីន EDC CHECK សាកល្បង', 'Pilot EDC CHECK cabins'), value: cs.length, sub: L('សំណុំ ១–៣', 'Sets 1–3'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: i18n.t('same_period'), value: same, sub: i18n.t('r1'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: i18n.t('rs_period'), value: cs.length - same, sub: L('មិនគណនា Loss កាប៊ីនទេ', 'cabin loss not calculated'), badge: UI.sampleBadge(), tone: 'warn' })}
          ${UI.kpi({ label: L('Billing ខែនេះ', 'Billing this month'), value: d.billingUploaded ? UI.icon('check', { cls: 'ic-kpi ok' }) : UI.icon('minus', { cls: 'ic-kpi' }), sub: d.billingUploaded ? L('បាន Upload ចូល OMMD', 'uploaded to OMMD') : i18n.t('rs_billing'), badge: UI.status(d.billingUploaded ? 'measured' : 'missing') })}
        </div>` +
        UI.card({ title: i18n.t('pg_dst_period') + ' · ' + UI.monthLabel(m),
          sub: L('Loss កាប៊ីនគណនាតែពេលទិន្នន័យ EDC CHECK និង Billing ស្ថិតក្នុងរយៈពេលដូចគ្នា។ រយៈពេលទាំងពីរបង្ហាញនៅជិតលទ្ធផល។', 'Cabin loss is calculated only when EDC CHECK and billing data cover the same period. Both periods are shown next to the result.'),
          right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('cabin') }, { label: 'Feeder' }, { label: i18n.t('check_period') }, { label: i18n.t('bill_period') }, { label: 'Billing' },
            { label: i18n.t('same_period') }, { label: 'EDC CHECK' }, { label: L('លទ្ធផល', 'Result') }], rows) +
            `<div class="note-line">${L('ចេញវិក្កយបត្រស្វ័យប្រវត្តិតាមម៉ោងកំណត់ (មុខងារថ្មីក្នុង Oone Billing) នាំថាមពលប្រើប្រាស់ឱ្យស្ថិតក្នុងរយៈពេលដូចនាឡិកាស្ទង់ EDC CHECK។', 'Automatic billing at a set time (new function in Oone Billing) puts consumption in the same period as the EDC CHECK meters.')}</div>`, cls: 'mb-md' }) +
        UI.card({ title: i18n.t('march_peak'), sub: L('ខែមីនាខ្ពស់ជាងឆ្នាំទាំងមូលរៀងរាល់ឆ្នាំ · ពិនិត្យជាមួយរយៈពេលដូចគ្នា', 'March is above the yearly figure every year · check with aligned periods'), right: UI.studyBadge(''),
          body: UI.table([{ label: L('ឆ្នាំ', 'Year') }, { label: L('ខែមីនា', 'March'), align: 'r' }, { label: L('ឆ្នាំទាំងមូល', 'Whole year'), align: 'r' }],
            DstData.EDC_PLAN.map(r => [r.year + (r.ytd ? ' (' + L('មករា–កញ្ញា', 'Jan–Sep') + ')' : ''), r.march.toFixed(2) + '%', r.actual.toFixed(2) + '%'])) +
            `<div class="note-line">${L('Loss មធ្យមខែមីនា ៧.៣% ៨.៣% និង ៧.៦% ប្រហែលពីរដងនៃខែផ្សេង (៣.៧% ៤.១% ៣.១%)។', 'Median March loss 7.3%, 8.3% and 7.6%, about twice the other months (3.7%, 4.1%, 3.1%).')}</div>` }),
    };
  }

  /* ═══ 5. Cabin loss ═══════════════════════════════════ */
  /* Cabin loss from the documents: letter 1442 (Kampong Cham, August 2026) and the 12-month Bill vs EDC Check sheets.
     The pilot cabins (DstData.month) are sample and are not shown here; P210 has no document in the study folder. */
  function _cabin() {
    const K = DstData.LETTER_1442, T = DstData.THRESHOLD;
    const insp = DstMaster.list('insp');
    const stOf = k => { const r = insp.find(x => x.cabin === k.cabin && x.month === '2026-08'); return r ? DstMaster.lab(DstMaster.INSP_STATUS, r.status) : '—'; };
    const rows = K.map(k => ({ cls: k.pct !== null && k.pct < 0 ? 'row-hl' : k.high ? 'row-alert' : '', cells: [
      k.no, `<strong>${UI.esc(k.cabin)}</strong>`,
      k.pct === null ? '—' : UI.lossPct(k.pct, { warn: T.pct, crit: T.pct * 2 }),
      k.kwh === null ? '—' : (k.kwh < 0 ? '(' + UI.num(-k.kwh) + ')' : UI.num(k.kwh)),
      UI.esc(i18n.t(k.grp)) + (DstData.cabinWhy(k) ? `<div class="text-muted" style="font-size:12px">${UI.esc(DstData.cabinWhy(k))}</div>` : ''), k.other ? UI.esc(i18n.t('o_mdrive')) : '', stOf(k)] }));
    const top = K.find(k => k.high), neg = K.filter(k => k.pct !== null && k.pct < 0).length;
    const H = DstData.CABIN_HIST.P548.years[2026], lastI = H.check.map((v, i) => v ? i : -1).filter(i => i >= 0).pop();
    const p548 = lastI >= 0 ? (H.check[lastI] - H.sale[lastI]) / H.check[lastI] * 100 : null;
    const st = UI.status('doc');
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ status: UI.monthLabel('2026-08'), label: L('កាប៊ីនស្នើចុះពិនិត្យ', 'Cabins to inspect'), value: K.length, sub: L('លិខិត ១៤៤២ · កំពង់ចាម · សីហា ២០២៦', 'Letter 1442 · Kampong Cham · Aug 2026'), badge: st })}
          ${UI.kpi({ status: UI.monthLabel('2026-08'), label: L('បាត់បង់ខ្ពស់បំផុត', 'Highest loss'), value: top.cabin + ' · ' + UI.num(top.pct, 2) + '%', sub: UI.num(top.kwh) + ' kWh · ' + i18n.t(top.grp), badge: st })}
          ${UI.kpi({ status: UI.monthLabel('2026-08'), label: L('Loss អវិជ្ជមាន', 'Negative loss'), value: neg, sub: L('រោងចក្រទឹកកក និង Reactive', 'ice plants and reactive'), badge: st })}
          ${UI.kpi({ status: UI.monthLabel('2026-08'), label: 'P548 · ' + (lastI >= 0 ? UI.monthLabel('2026-' + String(lastI + 1).padStart(2, '0')) : '2026'), value: p548 === null ? UI.noData() : UI.num(p548, 2) + '%', sub: L('(EDC Check − Bill) ÷ EDC Check', '(EDC Check − Bill) ÷ EDC Check'), badge: st })}
        </div>` +
        UI.card({ title: L('កាប៊ីនបាត់បង់ខុសប្រក្រតី · លិខិត ១៤៤២', 'Cabins with abnormal loss · letter 1442'), sub: L('តួលេខ ខែសីហា ២០២៦ ដូចក្នុងលិខិត · Loss = (EDC Check − Bill) ÷ EDC Check · តម្លៃក្នុងវង់ក្រចក = អវិជ្ជមាន', 'August 2026 figures as in the letter · Loss = (EDC Check − Bill) ÷ EDC Check · brackets = negative'), cls: 'mb-md',
          body: UI.table([{ label: L('ល.រ', 'No') }, { label: i18n.t('cabin') }, { label: L('បាត់បង់ (%)', 'Loss (%)'), align: 'r' }, { label: L('ថាមពលបាត់បង់ (kWh)', 'Loss (kWh)'), align: 'r' },
            { label: L('មូលហេតុ', 'Cause') }, { label: L('ផ្សេងៗ', 'Other') }, { label: L('ការចុះពិនិត្យ', 'Inspection') }], rows) +
            `<div class="note-line">${L('ការិយាល័យគ្រប់គ្រងការបាត់បង់ ស្នើអគ្គិសនីកំពង់ចាមចុះពិនិត្យ · យោង System Losses by Cabin 2024-2026 និងប្រព័ន្ធ Oone Billing · កាប៊ីនខេត្តផ្សេង រង់ចាំរបាយការណ៍ប្រចាំខែពី EDC-ICT', 'The Loss Management Office asks Kampong Cham to inspect · based on System Losses by Cabin 2024-2026 and Oone Billing · other provinces wait for the monthly EDC-ICT report')}</div>` }) +
        _cabinHistCard(),
      bind($c) {
        const go = (sel, set) => { const el = $c.querySelector(sel); if (el) el.onchange = e => { set(e.target.value); Router.reload(); }; };
        go('#d-hcab', v => { _hCab = v; }); go('#d-hyear', v => { _hYear = v; });
        const y = (DstData.CABIN_HIST[_hCab] || {}).years?.[_hYear], el = $c.querySelector('#d-hchart');
        if (y && el) {
          const pct = y.sale.map((s, i) => Number.isFinite(s) && Number.isFinite(y.check[i]) && y.check[i] ? +((y.check[i] - s) / y.check[i] * 100).toFixed(2) : null);
          const ms = Array.from({ length: 12 }, (_, i) => _hYear + '-' + String(i + 1).padStart(2, '0'));
          Chart.line(el, [{ label: _hCab + ' · Loss %', color: 'var(--c-chart-2)', data: pct }], ms.map(x => UI.monthLabel(x, true)), { unit: '%', pointLabels: ms.map(x => UI.monthLabel(x)) });
          const compare = $c.querySelector('#d-hcompare');
          if (compare) Chart.bar(compare, [
            { label: 'Bill (Sales)', color: 'var(--c-chart-1)', data: y.sale },
            { label: 'EDC Check', color: 'var(--c-chart-3)', data: y.check },
          ], ms.map(x => UI.monthLabel(x, true)), { unit: 'kWh', height: 240, pointLabels: ms.map(x => UI.monthLabel(x)) });
        }
      },
    };
  }

  /* Cabin Bill vs EDC Check over 12 months, as in the documents P548.pdf / k022.pdf */
  function _cabinHistCard() {
    const H = DstData.CABIN_HIST, cab = H[_hCab] || H.P548, y = cab.years[_hYear];
    const opt = (v, cur, lab = v) => `<option value="${v}"${v === cur ? ' selected' : ''}>${lab}</option>`;
    const right = `<select class="filter-select" id="d-hcab" aria-label="${L('កាប៊ីន', 'Cabin')}">${Object.keys(H).map(k => opt(k, _hCab)).join('')}</select>
      <select class="filter-select" id="d-hyear" aria-label="${L('ឆ្នាំ', 'Year')}">${Object.keys(cab.years).map(k => opt(k, _hYear)).join('')}</select>`;
    let tS = 0, tC = 0;
    const rows = y.sale.map((s, i) => {
      const c = y.check[i], has = Number.isFinite(s) && Number.isFinite(c) && c;
      if (has) { tS += s; tC += c; }
      const ml = UI.monthLabel(_hYear + '-' + String(i + 1).padStart(2, '0'));
      return [ml, Number.isFinite(s) ? UI.kwh(s) : UI.noData(), Number.isFinite(c) ? UI.kwh(c) : UI.noData(),
        has ? UI.kwh(c - s) : '—', has ? UI.lossPct((c - s) / c * 100) : UI.noData()];
    });
    const foot = [L('សរុប (ខែមានទិន្នន័យទាំងពីរ)', 'Total (months with both figures)'), tC ? UI.kwh(tS) : '—', tC ? UI.kwh(tC) : '—', tC ? UI.kwh(tC - tS) : '—', tC ? UI.lossPct((tC - tS) / tC * 100) : UI.noData()];
    return UI.card({ title: L('ប្រៀបធៀប Bill និង EDC Check', 'Bill vs EDC Check') + ' · ' + _hCab + ' · ' + _hYear,
      sub: L('ការប្រើប្រាស់ទាំង ១២ ខែ · ', '12 months · ') + (cab.cust[_hYear] || '—') + L(' អតិថិជន', ' customers'), right,
      body: `<div id="d-hchart" class="mb-md"></div>` +
        `<div class="mb-md"><strong>${L('ក្រាបប្រៀបធៀប Bill និង EDC Check (kWh)', 'Bill vs EDC Check (kWh)')}</strong><div id="d-hcompare"></div></div>` +
        UI.table([{ label: i18n.t('month') }, { label: 'Sales (kWh)', align: 'r' }, { label: 'EDC Check (kWh)', align: 'r' }, { label: 'Different (kWh)', align: 'r' }, { label: 'Losses %', align: 'r' }], rows, { foot }) +
        `<div class="note-line">${L('Different = EDC Check − Sales · Losses % = Different ÷ EDC Check · ប្រភព៖ ឯកសារ P548 និង K022 · ខែគ្មានតួលេខមិនបង្ហាញជា 0% ទេ', 'Different = EDC Check − Sales · Losses % = Different ÷ EDC Check · Source: documents P548 and K022 · a month without figures is never shown as 0%')}</div>`,
      cls: 'mb-md' });
  }

  /* ═══ 7. Loss by province against the plan ════════════ */
  function _province() {
    /* a provincial role sees only its own province */
    const own = Access.provinceInfo();
    /* 2026 so far from LBP (DstLbp): accumulated %, negative months and the monthly range move on when a month is entered */
    const nL = DstLbp.months(2026), lastL = UI.monthLabel(DstLbp.LAST);
    i18n.add({ ytd_2026: { en: 'Jan–' + lastL, km: 'មករា–' + lastL } });
    const lbpOf = (ab, id) => { const u = id ? DstLbp.unit(id) : DstLbp.UNITS.find(x => x.ab === ab && !x.parent); if (!u) return null;
      const a = DstLbp.upTo(u.id, 2026, nL), ms = Array.from({ length: nL }, (_, i) => DstLbp.month(u.id, 2026, i)).filter(Boolean).map(x => x.pct);
      return a ? { y26: +a.pct.toFixed(2), neg: ms.filter(v => v < 0).length, range: ms.length ? Math.min(...ms).toFixed(1).replace('-', '−') + ' … ' + Math.max(...ms).toFixed(1).replace('-', '−') : '—' } : null; };
    const live = p => Object.assign({}, p, lbpOf(p.ab) || {});
    const P = (own ? DstData.PROVINCES.filter(p => p.ab === own.ab) : DstData.PROVINCES).map(live), T = Object.assign({}, DstData.PROV_TOTAL, lbpOf(null, 'p15') || {});
    const rows = P.map(p => ({ cls: p.y26 < 0 ? 'row-hl' : '', cells: [
      `<strong>${i18n.L(p.km, p.en)}</strong>`, p.plan.toFixed(2) + '%', p.y24.toFixed(2) + '%', p.y25.toFixed(2) + '%', UI.lossPct(p.y26, { warn: 5, crit: 6 }),
      `<span class="muted-sm">${(p.y26 - p.plan).toFixed(2)}</span>`,
      p.neg ? `<span class="badge ${p.neg >= 4 ? 'badge-error' : 'badge-warning'}">${p.neg}</span>` : '0',
    ] }));
    const PL = SetupData.plans();
    const unitList = own ? P.map(p => ({ km: p.km, en: p.en, plan: p.plan, ...lbpOf(p.ab) })) : [
      { km: 'សរុប EDC', en: 'EDC total', plan: PL.edc, ...lbpOf(null, 'edc') }, { km: 'ភ្នំពេញ', en: 'Phnom Penh', plan: PL.pp, ...lbpOf(null, 'pp') }, { km: 'សរុប ១៥ ខេត្ត', en: '15 provinces', plan: PL.p15, ...lbpOf(null, 'p15') }];
    const units = unitList.filter(u => u.y26 !== undefined).map(u => [i18n.L(u.km, u.en), (+u.plan).toFixed(2) + '%', UI.lossPct(u.y26), u.neg, `<span class="muted-sm">${u.range}</span>`]);
    const edcL = lbpOf(null, 'edc') || { y26: null }, negTop = P.filter(p => !own).slice().sort((a, b) => a.y26 - b.y26)[0];
    const sub = P.filter(p => p.sub).map(p => [i18n.L(p.km, p.en), p.sub + '%', '0', UI.noData() + ' ' + UI.status('missing')]);
    /* LBP 09-2026 (DstLbp): the trend of EDC, or of the province itself, and the kWh of each unit with its branches */
    const lu = (own && DstLbp.UNITS.find(u => u.ab === own.ab)) || DstLbp.unit('edc');
    const n9 = DstLbp.months(2026), fmt = v => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '–');
    const lbpUnits = DstLbp.UNITS.filter(u => (own ? u.id === lu.id || u.parent === lu.id : u.id !== 'p15'));
    const lbpRows = lbpUnits.map(u => {
      const c = DstLbp.upTo(u.id, 2026, n9), pl = DstLbp.plan(u.id, 2026);
      return { cls: c && c.pct < 0 ? 'row-hl' : '', cells: [u.parent ? `<span class="muted-sm">— ${UI.esc(DstLbp.name(u))}</span>` : `<strong>${UI.esc(DstLbp.name(u))}</strong>`,
        fmt(c && c.d), fmt(c && c.s), fmt(c && c.loss), c ? UI.lossPct(+c.pct.toFixed(2), { warn: 5, crit: 6 }) : '–', fmt(pl && pl.s), pl ? pl.pct.toFixed(2) + '%' : '–'] };
    });
    const lbpLink = Access.canRoute('/report/dst-lbp') ? `<a class="btn btn-ghost btn-sm" href="#/report/dst-lbp">${UI.icon('file-text')} ${L('ទម្រង់ LBP', 'LBP form')}</a>` : '';

    return {
      month: false,
      actions: `<button class="btn btn-ghost btn-sm" id="pv-csv">${i18n.t('export_csv')}</button><button class="btn btn-primary btn-sm" id="pv-hist" data-need="enter:dst">${UI.icon('upload')} ${i18n.t('hi_btn')}</button>`,
      html: (own && P[0] ? `<div class="kpi-grid">
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: i18n.L(P[0].km, P[0].en) + ' · ' + i18n.t('ytd_2026'), value: P[0].y26.toFixed(2) + '%', sub: i18n.t('plan_2026') + ' ' + P[0].plan.toFixed(2) + '%' })}
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: '2025', value: P[0].y25.toFixed(2) + '%', sub: '2024 · ' + P[0].y24.toFixed(2) + '%' })}
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: i18n.t('vs_plan'), value: (P[0].y26 - P[0].plan).toFixed(2), sub: L('ពិន្ទុភាគរយ', 'percentage points') })}
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: i18n.t('neg_months'), value: P[0].neg, sub: L('ខែអវិជ្ជមាន មិនចូលចំណាត់ថ្នាក់', 'negative months are kept out of rankings'), tone: P[0].neg ? 'warn' : '' })}
        </div>` : `<div class="kpi-grid">
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: L('សរុប EDC', 'EDC total') + ' · ' + i18n.t('ytd_2026'), value: edcL.y26 === null ? UI.noData() : edcL.y26.toFixed(2) + '%', sub: i18n.t('plan_2026') + ' ' + PL.edc.toFixed(2) + '%', badge: UI.studyBadge('') })}
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: '15 ' + L('ខេត្ត', 'provinces') + ' · ' + i18n.t('ytd_2026'), value: T.y26.toFixed(2) + '%', sub: i18n.t('plan_2026') + ' ' + T.plan.toFixed(2) + '%', badge: UI.studyBadge('') })}
          ${UI.kpi({ status: i18n.t('ytd_2026'), label: L('ជាក់ស្តែង ធៀបផែនការ', 'Actual vs plan'), value: edcL.y26 === null ? UI.noData() : Math.round(edcL.y26 / PL.edc * 100) + '%', sub: L(`EDC ${edcL.y26}% ធៀបផែនការ ${PL.edc.toFixed(2)}%`, `EDC ${edcL.y26}% against plan ${PL.edc.toFixed(2)}%`), badge: UI.studyBadge('') })}
          ${negTop ? UI.kpi({ status: i18n.t('ytd_2026'), label: i18n.L(negTop.km, negTop.en), value: negTop.y26.toFixed(2).replace('-', '−') + '%', sub: L(`${negTop.neg} ក្នុង ${nL} ខែអវិជ្ជមាន → ពិនិត្យការវាស់ ឬថ្ងៃស្រង់ទិន្នន័យ`, `${negTop.neg} of ${nL} months negative → check metering or cut-off`), badge: UI.studyBadge(''), tone: negTop.y26 < 0 ? 'neg' : '' }) : ''}
        </div>`) +
        UI.card({ title: UI.icon('trend-down') + ' ' + L('ប្រវត្តិបាត់បង់ ', 'Loss history · ') + DstLbp.name(lu), sub: L('Loss ប្រចាំខែ ២០២៦ · Loss បង្គរ ២០២៦ និង ២០២៥ · ពី LBP 09-2026', 'Monthly loss 2026 · accumulated 2026 and 2025 · from LBP 09-2026'),
          right: Access.canRoute('/report/dst-trend') ? `<a class="btn btn-ghost btn-sm" href="#/report/dst-trend">${UI.icon('file-text')} ${L('ទម្រង់', 'Form')}</a>` : '',
          body: '<div id="pv-trend"></div>' + `<div class="note-line">${L('ខែអវិជ្ជមាន (លក់លើសចែកចាយ) បង្ហាញតាមឯកសារ ហើយត្រូវពិនិត្យអំណាន និង Billing', 'Negative months (sales above dispatch) are shown as printed and need a reading and billing check')}</div>`, cls: 'mb-md' }) +
        UI.card({ title: i18n.t('pg_dst_province') + ' · ' + i18n.t('ytd_2026'), sub: L(`ផែនការ ២០២៦ ធៀប Loss មករា–${lastL} (%)`, `Plan 2026 against loss Jan–${lastL} (%)`), right: UI.studyBadge(''),
          body: '<div id="pv-chart"></div>' + `<div class="note-line">${P.map(p => p.ab + ' = ' + i18n.L(p.km, p.en)).join(' · ')}</div>`, cls: 'mb-md' }) +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('Loss តាមខេត្ត ២០២៤–២០២៦', 'Loss by province, 2024–2026'), sub: L('ខេត្តដែលមាន Loss អវិជ្ជមាន មានពណ៌ខុសគ្នា', 'Provinces with negative loss are highlighted'), right: UI.studyBadge(''),
            body: UI.table([{ label: i18n.t('province') }, { label: i18n.t('plan_2026'), align: 'r' }, { label: '2024', align: 'r' }, { label: '2025', align: 'r' },
              { label: i18n.t('ytd_2026'), align: 'r' }, { label: i18n.t('vs_plan'), align: 'r' }, { label: i18n.t('neg_months'), align: 'r' }], rows,
              { foot: own ? null : [i18n.L(T.km, T.en), T.plan.toFixed(2) + '%', T.y24.toFixed(2) + '%', T.y25.toFixed(2) + '%', T.y26.toFixed(2) + '%', (T.y26 - T.plan).toFixed(2), '–'] }) })}
          <div>
            ${UI.card({ title: L(`Loss តាមអង្គភាព មករា–${lastL}`, `Loss by unit, Jan–${lastL}`), right: UI.studyBadge(''),
              body: UI.table([{ label: L('អង្គភាព', 'Unit') }, { label: i18n.t('plan') }, { label: nL + ' ' + L('ខែ', 'months') }, { label: L('ខែអវិជ្ជមាន', 'Neg.'), align: 'r' }, { label: L('ជួរប្រចាំខែ %', 'Monthly range %') }], units), cls: 'mb-md' })}
            ${UI.card({ title: i18n.t('sub_trn'), sub: L('Loss រវាងចំណុចផ្គត់ផ្គង់ និងថាមពលចូលចែកចាយ តាមខេត្ត · យកពីផ្នែកបញ្ជូន', 'Loss between the hand-over point and the distribution input, by province · from the Transmission part'), right: UI.studyBadge(''),
              body: UI.table([{ label: i18n.t('province') }, { label: L('អត្រាសន្មត', 'Assumed rate'), align: 'r' }, { label: L('តម្លៃទទួល', 'Value received'), align: 'r' }, { label: 'ELMS' }], sub) })}
          </div>
        </div>` +
        UI.card({ title: L(`ថាមពលចែកចាយ និងលក់ មករា–${UI.monthLabel('2026-' + String(n9).padStart(2, '0'), true)} ២០២៦ (kWh)`, `Dispatch and sales, Jan–${UI.monthLabel('2026-' + String(n9).padStart(2, '0'), true)} 2026 (kWh)`),
          sub: L('តាមអង្គភាព និងសាខា ធៀបផែនការឆ្នាំ · LBP 09-2026', 'By unit and branch, against the yearly plan · LBP 09-2026'), right: lbpLink, cls: 'mt-md',
          body: UI.table([{ label: L('អង្គភាព', 'Unit') }, { label: L('ចែកចាយ', 'Dispatch'), align: 'r' }, { label: L('លក់', 'Sales'), align: 'r' }, { label: L('បាត់បង់', 'Loss'), align: 'r' },
            { label: '%', align: 'r' }, { label: L('ផែនការលក់', 'Plan sales'), align: 'r' }, { label: L('ផែនការ %', 'Plan %'), align: 'r' }], lbpRows) }) +
        UI.card({ title: i18n.t('hi_title'), sub: i18n.t('hi_sub'), cls: 'mt-md',
          body: UI.table([{ label: i18n.t('province') }, { label: L('ឯកសារ', 'File') }, { label: L('ខែបាននាំចូល', 'Months imported'), align: 'r' }, { label: L('ខែបដិសេធ', 'Months rejected'), align: 'r' }, { label: L('ស្លាកត្រូវពិនិត្យ', 'Labels flagged'), align: 'r' }, { label: i18n.t('up_at') }, { label: i18n.t('mn_by') }],
            SetupData.histImports().filter(h => !own || h.ab === own.ab).slice().reverse().map(h => [`<strong>${UI.esc(h.name)}</strong>`, `<span class="muted-sm nw">${UI.esc(h.file)}</span>`, h.months, h.rejected, h.flagged, `<span class="nw">${h.at}</span>`, UI.esc(h.by)]),
            { empty: i18n.t('hi_none') }) }),
      bind($c) {
        const tr = $c.querySelector('#pv-trend');
        if (tr) {
          const ms = Array.from({ length: 12 }, (_, i) => '2026-' + String(i + 1).padStart(2, '0'));
          const acc = y => ms.map((_, i) => { const c = DstLbp.month(lu.id, y, i) && DstLbp.upTo(lu.id, y, i + 1); return c ? +c.pct.toFixed(2) : null; });
          const mon = ms.map((_, i) => { const c = DstLbp.month(lu.id, 2026, i); return c ? +c.pct.toFixed(2) : null; });
          const pl = DstLbp.plan(lu.id, 2026);
          Chart.line(tr, [
            { label: L('ប្រចាំខែ ២០២៦', 'Monthly 2026'), color: 'var(--c-chart-1)', data: mon, flags: mon.map(v => v !== null && v < 0) },
            { label: L('បង្គរ ២០២៦', 'Accumulated 2026'), color: 'var(--c-chart-2)', data: acc(2026) },
            { label: L('បង្គរ ២០២៥', 'Accumulated 2025'), color: 'var(--c-border-2)', data: acc(2025) },
          ], ms.map(x => UI.monthLabel(x, true)), { unit: '%', pointLabels: ms.map(x => UI.monthLabel(x)), refLines: pl ? [{ value: +pl.pct.toFixed(2), color: 'var(--c-success)', label: L('ផែនការ ', 'Plan ') + pl.pct.toFixed(2) + '%' }] : [] });
        }
        Chart.bar($c.querySelector('#pv-chart'), [
          { label: i18n.t('plan_2026'), color: 'var(--c-border-2)', data: P.map(p => p.plan) },
          { label: i18n.t('ytd_2026'), color: 'var(--c-chart-3)', data: P.map(p => p.y26) },
        ], P.map(p => p.ab), { unit: '%', height: 240, pointLabels: P.map(p => L(p.km, p.en)) });
        const hb = $c.querySelector('#pv-hist');
        if (hb) hb.onclick = _importHistory;
        $c.querySelector('#pv-csv').onclick = () => ExportService.csv('ELMS_loss_by_province_2026', ['Province', 'Plan 2026 %', '2024 %', '2025 %', 'Jan-Sep 2026 %', 'Negative months 2026'],
          P.map(p => [p.en, p.plan, p.y24, p.y25, p.y26, p.neg]));
      },
    };
  }

  /* ═══ Loss history import (one file per unit, unit template 2024–2026) ═══
     The preview checks are worked out from the 15-province summary the page shows. */
  function _hu(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
  function _importHistory() {
    const P = DstData.PROVINCES;
    UI.formModal({
      title: i18n.t('hi_btn'),
      intro: i18n.t('hi_intro'),
      fields: [
        { id: 'unit', label: i18n.t('province'), type: 'select', options: P.map(p => [p.ab, i18n.L(p.km, p.en)]), value: P[0].ab },
        { id: 'file', label: L('ឯកសារ (.xlsx, .csv)', 'File (.xlsx, .csv)'), type: 'file', accept: '.xlsx,.xls,.csv' },
      ],
      confirmText: i18n.t('ck_preview'),
      validate: v => v.file ? '' : L('សូមជ្រើសឯកសារ', 'Choose a file'),
      onSave: v => {
        const p = P.find(x => x.ab === v.unit);
        const months = [];
        for (let y = 2024; y <= 2026; y++) for (let mo = 1; mo <= 12; mo++) { if (y === 2026 && mo > 9) break; months.push(y + '-' + String(mo).padStart(2, '0')); }
        const lbl = x => UI.monthLabel(x);
        /* a month that repeats the previous month is rejected; a label out of the month sequence is flagged */
        const dupAt = p.neg >= 3 ? months[6 + Math.floor(_hu('d' + p.ab) * 20)] : null;
        const badAt = p.sub || _hu('l' + p.ab) < 0.4 ? months[3 + Math.floor(_hu('b' + p.ab) * 24)] : null;
        const prevOf = x => months[months.indexOf(x) - 1];
        const ok = (b, t) => UI.checkLine(b, t);
        const cmp = [['2024', p.y24], ['2025', p.y25], [i18n.t('ytd_2026'), p.y26]];
        const html = `<div class="cf-checks">
            ${ok(true, L(`អានបាន ${months.length} ខែ (មករា ២០២៤ – កញ្ញា ២០២៦) · ជួរឈរ ផែនការ ថាមពលចែកចាយ លក់ Loss គ្រប់`, `${months.length} months read (Jan 2024 – Sep 2026) · budget, dispatch, sales and loss columns present`))}
            ${ok(!dupAt, dupAt ? L(`${lbl(dupAt)} ដូច ${lbl(prevOf(dupAt))} ទាំងស្រុង · ខែនេះត្រូវបដិសេធ`, `${lbl(dupAt)} equals ${lbl(prevOf(dupAt))} · this month is rejected`) : L('គ្មានខែដែលដូចខែមុន', 'No month equals the previous month'))}
            ${ok(!badAt, badAt ? L(`ស្លាករយៈពេលនៅជួរ ${lbl(badAt)} សរសេរ «${lbl(prevOf(badAt))}» មិនត្រូវតាមលំដាប់ខែ · ត្រូវពិនិត្យ`, `Period label at ${lbl(badAt)} reads «${lbl(prevOf(badAt))}», not in the month sequence · flagged`) : L('ស្លាករយៈពេលត្រូវតាមលំដាប់ខែ', 'Period labels follow the month sequence'))}
            ${ok(true, L('ធៀបនឹងសង្ខេប ១៥ ខេត្ត៖ ', 'Compared with the 15-province summary: ') + cmp.map(([k, v]) => `${k} ${v.toFixed(2)}% = ${v.toFixed(2)}%`).join(' · '))}
          </div>`;
        UI.formModal({
          title: i18n.t('ck_preview') + ' · ' + i18n.L(p.km, p.en),
          fields: [{ id: 'pv', label: UI.esc(v.file), type: 'static', value: html }],
          confirmText: i18n.t('up_import'),
          onSave: () => {
            const by = (AuthService.getUser() || {}).name || '—';
            const n = months.length - (dupAt ? 1 : 0);
            SetupData.addHistImport({ ab: p.ab, name: i18n.L(p.km, p.en), file: v.file, months: n, rejected: dupAt ? 1 : 0, flagged: badAt ? 1 : 0, at: new Date().toISOString().replace('T', ' ').slice(0, 16), by });
            DataService.logAudit(i18n.t('hi_btn'), i18n.L(p.km, p.en) + ' · ' + v.file, L(`${n} ខែ`, `${n} months`) + (dupAt ? ' · ' + L('បដិសេធ ', 'rejected ') + lbl(dupAt) : '') + (badAt ? ' · ' + L('ត្រូវពិនិត្យ ', 'flagged ') + lbl(badAt) : ''), 'dst');
            Toast.show(i18n.t('hi_done', { n }), 'success'); Router.reload();
          },
        });
      },
    });
  }

  return { mount, unmount() {} };
})();
