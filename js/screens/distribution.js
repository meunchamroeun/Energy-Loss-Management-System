'use strict';
/* ═══════════════════════════════════════════════════════════
   Distribution — Menu OMMD › Loss Management › Distribution
   Study section 7 and 7.A (SRS DFR, SA 7.A.5, ERD 7.A.6).
   Levels 3–5: E = F1 + F2 per feeder pair (Open point), then each
   cabin / transformer against the monthly consumption uploaded to OMMD.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  dst_title:      { en: 'Distribution',                          km: 'ចែកចាយ' },
  dst_sub:        { en: 'Loss levels 3–5: feeder → cabin / transformer → customers, with the data status. Alerts go to the provinces, ranked by kWh.', km: 'Loss កម្រិត ៣–៥៖ Feeder → កាប៊ីន / ត្រង់ស្វូ → អតិថិជន ជាមួយស្ថានភាពទិន្នន័យ។ ការជូនដំណឹងផ្ញើទៅខេត្ត តម្រៀបតាម kWh។' },
  dst_sub_alerts: { en: 'Cabins above the alert threshold, sent to provinces and ranked by kWh', km: 'កាប៊ីនលើសកម្រិតជូនដំណឹង ផ្ញើទៅខេត្ត ហើយតម្រៀបតាម kWh' },
  dst_sub_trend:  { en: 'Loss by province against the 2026 plan, with the monthly trend', km: 'Loss តាមខេត្ត ធៀបផែនការ ២០២៦ ជាមួយនិន្នាការប្រចាំខែ' },
  alr_total:      { en: 'Total alerts',                        km: 'ការជូនដំណឹងសរុប' },
  alr_critical:   { en: 'Critical',                            km: 'ធ្ងន់ធ្ងរ' },
  alr_warning:    { en: 'Warning',                             km: 'ព្រមាន' },
  alr_view:       { en: 'View feeder',                         km: 'មើល Feeder' },
  alr_search:     { en: 'Search cabin, province or reason…',   km: 'ស្វែងរកកាប៊ីន ខេត្ត ឬមូលហេតុ…' },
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
  e_from_trn:     { en: 'E from Transmission',                   km: 'E ពីនាយកដ្ឋានបញ្ជូន' },
  cabin_out:      { en: 'Cabin meters',                          km: 'នាឡិកាស្ទង់កាប៊ីន' },
  l3_pair:        { en: 'L3 loss of the pair',                   km: 'Loss L3 នៃគូ' },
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
  r_nohes:        { en: 'Not on MultiDrive',                     km: 'មិនប្រើ MultiDrive' },
  r_overload:     { en: 'Overload',                              km: 'លើសបន្ទុក' },
  r_abnormal:     { en: 'Abnormal use',                          km: 'ការប្រើខុសប្រក្រតី' },
  r_reactive:     { en: 'Reactive energy check',                 km: 'ពិនិត្យថាមពល Reactive' },
  r_plant:        { en: 'Plant on the cabin',                    km: 'រោងចក្រ' },
  r_use:          { en: 'Energy use check',                      km: 'ពិនិត្យការប្រើថាមពល' },
  r_meter:        { en: 'Meter replaced',                        km: 'ប្តូរនាឡិកាស្ទង់' },
  r_theft:        { en: 'High loss, possible NTL',               km: 'Loss ខ្ពស់ អាចជា NTL' },
  severity:       { en: 'Severity (kWh × %)',                    km: 'ពិន្ទុធ្ងន់ធ្ងរ (kWh × %)' },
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

const DistributionScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _alrF = 'all', _alrQ = '';
  let _set = 'all', _pair = 'P1', _alertTab = 'raised', _feederSel = 'GS01‑F40';

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = {
      '/dst/feeders': _feeders, '/dst/pairs': _pairs, '/dst/check': _check, '/dst/period': _period,
      '/dst/cabin': _cabin, '/dst/alerts': _alerts, '/dst/province': _province,
    }[path] || _feeders;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: path === '/dst/alerts' ? i18n.t('dst_sub_alerts') : path === '/dst/province' ? i18n.t('dst_sub_trend') + ' · ' + UI.monthLabel(DataService.getMonth()) : i18n.t('dst_sub'), tabs: Sidebar.groupItems('dst'), active: path,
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
          sub: L('បញ្ចូលពី Diagram ខ្សែតែមួយ (កាប៊ីន DP) ជាមួយកាលបរិច្ឆេទ · ' , 'Entered from the single line diagram (DP cabins) with dates · ') + UI.monthLabel(m),
          right: `<select class="filter-select" id="d-feeder">${feeders.map(f => `<option ${f === _feederSel ? 'selected' : ''}>${f}</option>`).join('')}</select>`,
          body: `<div class="net-tree">
              <div class="net-node net-gs">${gs}</div><div class="net-arrow">→</div>
              <div class="net-node net-fd">${_feederSel}<small>${UI.gwh((TrnData.feederE(m).find(f => f.key === _feederSel) || {}).kwh, 2)} GWh · E</small></div><div class="net-arrow">→</div>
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
      html: UI.card({ title: L('Loss L3 តាមគូ Feeder', 'L3 loss by feeder pair') + ' · ' + UI.monthLabel(m),
          sub: L('E = F1 + F2 + TL + NTL · គណនាជាគូ ព្រោះ Open point ផ្លាស់បន្ទុករវាង Feeder · MWh', 'E = F1 + F2 + TL + NTL · computed per pair because the Open point moves load between feeders · MWh'),
          right: UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('pair') }, { label: i18n.t('set') }, { label: 'Feeder' }, { label: 'E (A)', align: 'r' }, { label: 'E (B)', align: 'r' },
            { label: i18n.t('e_from_trn'), align: 'r' }, { label: i18n.t('cabin_out'), align: 'r' }, { label: i18n.t('l3_pair'), align: 'r' }, { label: i18n.t('status') }], pairRows) +
            `<div class="note-line">${L('សំណុំ ២ មិនទាន់ភ្ជាប់ HES ដូច្នេះ L3 «បាត់ទិន្នន័យ»។', 'Set 2 is not on HES yet, so L3 is Missing.')}</div>`, cls: 'mb-md' }) +
        UI.card({ title: `${p.id} · ${p.a} ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} ${p.b}`, sub: L('ពណ៌ខៀវ = ផ្គត់ផ្គង់ពី Feeder A · ពណ៌បៃតង = Feeder B · ស្ថានភាពនៅចុងខែ', 'Blue = supplied from feeder A · green = feeder B · state at month end'),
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
          ${UI.kpi({ label: i18n.t('rs_period'), value: cs.length - same, sub: L('មិនគណនា L4/L5 ទេ', 'L4/L5 not calculated'), badge: UI.sampleBadge(), tone: 'warn' })}
          ${UI.kpi({ label: L('Billing ខែនេះ', 'Billing this month'), value: d.billingUploaded ? UI.icon('check', { cls: 'ic-kpi ok' }) : UI.icon('minus', { cls: 'ic-kpi' }), sub: d.billingUploaded ? L('បាន Upload ចូល OMMD', 'uploaded to OMMD') : i18n.t('rs_billing'), badge: UI.status(d.billingUploaded ? 'measured' : 'missing') })}
        </div>` +
        UI.card({ title: i18n.t('pg_dst_period') + ' · ' + UI.monthLabel(m),
          sub: L('Loss កម្រិត ៤–៥ គណនាតែពេលទិន្នន័យ EDC CHECK និង Billing ស្ថិតក្នុងរយៈពេលដូចគ្នា។ រយៈពេលទាំងពីរបង្ហាញនៅជិតលទ្ធផល។', 'Loss levels 4–5 are calculated only when EDC CHECK and billing data cover the same period. Both periods are shown next to the result.'),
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
  function _cabin() {
    const m = DataService.getMonth();
    const d = DstData.month(m);
    const cs = d.cabins.filter(c => c.type === 'check' && (_set === 'all' || String(c.set) === String(_set)))
      .sort((a, b) => (b.lossKwh || -1e12) - (a.lossKwh || -1e12));
    const ok = cs.filter(c => c.lossPct !== null);
    const chk = ok.reduce((s, c) => s + c.check, 0), sale = ok.reduce((s, c) => s + c.sale, 0);
    const rows = cs.map(c => ({ cls: c.lossPct !== null && c.lossPct < 0 ? 'row-hl' : '', cells: [
      `<strong>${c.dp}</strong>`, c.feeder, c.kva + ' kVA',
      c.check === null ? UI.noData() : UI.kwh(c.check), c.sale === null || c.sale === undefined ? UI.noData() : UI.kwh(c.sale),
      c.lossPct === null ? '—' : UI.kwh(c.lossKwh), UI.lossPct(c.lossPct, { warn: 5, crit: 8 }),
      c.lossPct === null ? `${UI.status('missing')} <span class="muted-sm">${reasonTxt(c.reason)}</span>` : UI.status(c.lossStatus),
    ] }));
    const p210 = DstData.P210.map(r => {
      const missing = r.check === 0;
      const pct = missing ? null : (r.check - r.sale) / r.check * 100;
      return [UI.monthLabel(r.m), UI.kwh(r.check), UI.kwh(r.sale),
        missing ? `${UI.noData()} ${UI.status('missing')}` : (r.partial ? `${UI.num(pct, 2)}% ${UI.status('partial')}` : `${UI.lossPct(pct)} ${UI.status('measured')}`)];
    });

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('កាប៊ីនគណនាបាន', 'Cabins calculated'), value: ok.length + ' <small>/ ' + cs.length + '</small>', sub: L('ផ្សេងទៀត៖ គ្មានអំណាន ឬរយៈពេលមិនដូចគ្នា', 'others: no reading or not the same period'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: 'Loss ' + L('កាប៊ីន', 'cabins'), value: ok.length ? UI.pct((chk - sale) / chk * 100) : UI.noData(), sub: ok.length ? UI.kwh(chk - sale) + ' kWh' : i18n.t('no_data_hint'), badge: UI.sampleBadge() })}
          ${UI.kpi({ label: L('រូបមន្ត', 'Formula'), value: '<small>(EDC CHECK − ' + L('ប្រើប្រាស់', 'sold') + ') ÷ EDC CHECK</small>', sub: L('ជាមួយស្ថានភាពទិន្នន័យ', 'with the data status'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: L('ខែអវិជ្ជមាន', 'Negative'), value: ok.filter(c => c.lossPct < 0).length, sub: L('ទុកចេញពីចំណាត់ថ្នាក់ រហូតដល់ពិនិត្យ', 'held out of rankings until reviewed'), badge: UI.sampleBadge() })}
        </div>` +
        UI.card({ title: i18n.t('pg_dst_cabin') + ' · ' + UI.monthLabel(m), sub: L('កាប៊ីនដែលមាន EDC CHECK · តម្រៀបតាម Loss kWh · តម្លៃទទេមិនបង្ហាញជា 0% ទេ', 'Cabins with EDC CHECK · sorted by loss kWh · a blank is never shown as 0%'), right: setSelect() + UI.sampleBadge(),
          body: UI.table([{ label: i18n.t('cabin') }, { label: 'Feeder' }, { label: 'kVA' }, { label: i18n.t('check_total'), align: 'r' }, { label: i18n.t('sale_kwh'), align: 'r' },
            { label: i18n.t('diff_kwh'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], rows), cls: 'mb-md' }) +
        UI.card({ title: L('ប្រវត្តិកាប៊ីន P210', 'Cabin history · P210'), sub: L('EDC CHECK ស្មើ 0 បង្ហាញ «គ្មានទិន្នន័យ» · ខែមិនពេញបង្ហាញ «មិនពេញ»', 'EDC CHECK of 0 shows No data · a partial month shows Partial'),
          right: UI.studyBadge(''),
          body: UI.table([{ label: i18n.t('month') }, { label: 'EDC CHECK', align: 'r' }, { label: i18n.t('sale_kwh'), align: 'r' }, { label: 'Loss' }], p210) +
            `<div class="note-line">${L('តម្លៃទទេមិនបង្ហាញជា 0% ទេ។', 'A blank is never shown as 0%.')}</div>` }),
      bind: bindSet,
    };
  }

  /* ═══ 6. Alerts to provinces ══════════════════════════ */
  function _alerts() {
    const m = DataService.getMonth();
    /* a provincial role sees only its own province */
    const own = Access.province();
    const all = DstData.alerts(m).filter(a => !own || a.province === own);
    const raised = all.filter(a => a.raised), held = all.filter(a => !a.raised);
    const T = DstData.THRESHOLD;
    const list = _alertTab === 'raised' ? raised : held;
    const holdTxt = a => a.negative ? i18n.t('hold_neg') : a.noData ? i18n.t('hold_nodata') : i18n.t('hold_small');
    const stBadge = s => s === 'ack' ? `<span class="badge badge-success">${i18n.t('st_ack')}</span>` : s === 'sent' ? `<span class="badge badge-info">${i18n.t('st_sent')}</span>` : `<span class="badge badge-warning">${i18n.t('st_new')}</span>`;
    const rows = list.map((a, i) => [
      _alertTab === 'raised' ? `<div class="rank-no">${i + 1}</div>` : '',
      i18n.t('pv_' + a.province), `<strong>${UI.esc(a.cabin)}</strong>`, UI.monthLabel(a.month),
      a.pct === null ? UI.noData() : `<span class="${a.negative ? 'err-txt' : ''}">${UI.num(a.pct, 2)}%</span>`,
      a.kwh === null ? UI.noData() : UI.num(a.kwh), a.severity === null ? '—' : UI.num(a.severity, 0),
      i18n.t(a.grp), _alertTab === 'raised' ? stBadge(a.state) : `<span class="muted-sm">${holdTxt(a)}</span>`,
      UI.srcBadge(a.src, ''),
      _alertTab === 'raised' && a.state === 'new' ? `<button class="btn btn-primary btn-sm" data-send="${UI.esc(a.key)}" data-need="enter:dst">${i18n.t('send')}</button>`
        : _alertTab === 'raised' && a.state === 'sent' ? `<button class="btn btn-ghost btn-sm" data-ack="${UI.esc(a.key)}" data-need="enter:dst">${i18n.t('ack')}</button>` : '',
    ]);

    /* severity groups (sample alert layout): critical = 2 × the % threshold, warning = other raised, held = kept out */
    const sev = a => !a.raised ? 'info' : (a.pct !== null && a.pct >= T.pct * 2) ? 'critical' : 'warning';
    const cnt = k => all.filter(a => sev(a) === k).length;
    const SEC = { critical: i18n.t('alr_critical'), warning: i18n.t('alr_warning'), info: i18n.t('held_out') };
    const ICO = { critical: UI.icon('alert-triangle'), warning: UI.icon('alert-triangle'), info: UI.icon('clock') };
    const card = a => `<div class="alr-card alr-card--${sev(a)}" data-alr="${sev(a)}" data-q="${UI.esc((a.cabin + ' ' + i18n.t('pv_' + a.province) + ' ' + i18n.t(a.grp)).toLowerCase())}">
        <div class="alr-card-icon">${ICO[sev(a)]}</div>
        <div class="alr-card-body">
          <div class="alr-card-head"><span class="alr-card-title">${UI.esc(a.cabin)} · ${a.pct === null ? UI.noData() : UI.num(a.pct, 2) + '%'}${a.kwh === null ? '' : ' · ' + UI.num(a.kwh) + ' kWh'}</span>
            <div class="alr-card-meta">${a.raised && a.state === 'new' ? '<span class="alr-pulse-dot"></span>' : ''}<span class="alr-time">${UI.monthLabel(a.month)}</span></div></div>
          <div class="alr-card-desc">${i18n.t(a.grp)}${a.raised ? (a.severity === null ? '' : ' · ' + i18n.t('severity') + ' ' + UI.num(a.severity, 0)) : ' · ' + holdTxt(a)}</div>
          <div class="alr-card-foot"><span class="alr-zone-chip">${i18n.t('pv_' + a.province)}</span>${a.raised ? stBadge(a.state) : ''}
            <button class="alr-view-btn" data-go="/dst/feeders">${i18n.t('alr_view')} ${UI.icon('arrow-right')}</button></div>
        </div></div>`;
    const sections = ['critical', 'warning', 'info'].map(k => {
      const items = all.filter(a => sev(a) === k);
      if (!items.length) return '';
      return `<div class="alr-section" data-sec="${k}"><div class="alr-section-head"><span class="alr-section-dot alr-section-dot--${k}"></span><span class="alr-section-label">${SEC[k]}</span><span class="alr-section-count">${items.length}</span></div>
        <div class="alr-section-cards">${items.map(card).join('')}</div></div>`;
    }).join('');
    const tile = (cls, ic, v, l) => `<div class="alr-kpi-card ${cls ? 'alr-kpi-card--' + cls : ''}"><div class="alr-kpi-icon alr-kpi-icon--${cls || 'total'}">${UI.icon(ic)}</div><div class="alr-kpi-body"><div class="alr-kpi-val">${v}</div><div class="alr-kpi-label">${l}</div></div></div>`;

    return {
      html: `<div class="alr-kpi-row">
          ${tile('', 'bell', all.length, i18n.t('alr_total'))}
          ${tile('critical', 'alert-triangle', cnt('critical'), i18n.t('alr_critical'))}
          ${tile('warning', 'alert-triangle', cnt('warning'), i18n.t('alr_warning'))}
          ${tile('ok', 'clock', cnt('info'), i18n.t('held_out'))}
        </div>
        <div class="note-line" style="margin:-4px 0 12px;">${i18n.t('alert_threshold')}: <strong>${T.pct}% · ${UI.num(T.kwh)} kWh</strong> · ${L('% និង kWh រួមគ្នា · កំណត់តាមកម្រិត', '% and kWh together · per level')} ·
          ${own ? L('ខេត្តរបស់អ្នក', 'Your province') + ': <strong>' + i18n.t('pv_' + own) + '</strong> · ' + L('ឃើញតែការជូនដំណឹងនៃខេត្តនេះ', 'only alerts of this province are shown') : L('កំពង់ចាម · សីហា ២០២៦', 'Kampong Cham · Aug 2026') + ': <strong>14</strong> ' + L('កាប៊ីនក្នុងបញ្ជី · តម្រៀបតាម kWh', 'cabins listed · ranked by kWh')}</div>
        <div class="alr-toolbar card">
          <div class="alr-tabs">
            <button class="alr-tab${_alrF === 'all' ? ' alr-tab--active' : ''}" data-af="all">${i18n.t('all')} <span class="alr-tab-badge">${all.length}</span></button>
            <button class="alr-tab${_alrF === 'critical' ? ' alr-tab--active' : ''}" data-af="critical">${i18n.t('alr_critical')} <span class="alr-tab-badge alr-tab-badge--critical">${cnt('critical')}</span></button>
            <button class="alr-tab${_alrF === 'warning' ? ' alr-tab--active' : ''}" data-af="warning">${i18n.t('alr_warning')} <span class="alr-tab-badge alr-tab-badge--warning">${cnt('warning')}</span></button>
            <button class="alr-tab${_alrF === 'info' ? ' alr-tab--active' : ''}" data-af="info">${i18n.t('held_out')} <span class="alr-tab-badge">${cnt('info')}</span></button>
          </div>
          <div class="alr-search-wrap"><span class="alr-search-icon">${UI.icon('search')}</span>
            <input id="alr-search" class="alr-search" type="text" placeholder="${UI.esc(i18n.t('alr_search'))}" autocomplete="off" value="${UI.esc(_alrQ)}"></div>
        </div>
        <div id="alr-list" style="margin-bottom:var(--space-md);">${sections || `<div class="alr-empty"><div class="alr-empty-title">${i18n.t('att_none')}</div></div>`}</div>` +
        UI.card({ title: i18n.t('pg_dst_alerts'),
          sub: L('ខេត្តទទួលការជូនដំណឹង ជាមួយកាប៊ីន Loss និងមូលហេតុណែនាំ', 'Provinces receive the alert with the cabin, loss and suggested reason'),
          right: `<div class="view-switcher"><button class="view-btn${_alertTab === 'raised' ? ' active' : ''}" data-t="raised">${i18n.t('raised')} (${raised.length})</button><button class="view-btn${_alertTab === 'held' ? ' active' : ''}" data-t="held">${i18n.t('held_out')} (${held.length})</button></div>`,
          body: UI.table([{ label: '#' }, { label: i18n.t('province') }, { label: i18n.t('cabin') }, { label: i18n.t('month') }, { label: '%', align: 'r' }, { label: 'kWh', align: 'r' },
            { label: i18n.t('severity'), align: 'r' }, { label: i18n.t('reason') }, { label: i18n.t('status') }, { label: i18n.t('source') }, { label: '' }], rows) +
            `<div class="note-line">${L('Loss អវិជ្ជមាន និង #DIV/0! មិនចូលចំណាត់ថ្នាក់ទេ រហូតដល់មានការពិនិត្យ។ ភាគបែងទទេបង្ហាញ «គ្មានទិន្នន័យ»។', 'Negative loss and #DIV/0! stay out of the ranking until reviewed. An empty denominator shows "No data".')}</div>` }),
      bind($c) {
        $c.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { _alertTab = b.dataset.t; Router.reload(); });
        const filt = () => {
          const q = _alrQ.toLowerCase();
          $c.querySelectorAll('.alr-card').forEach(el => { el.style.display = (_alrF === 'all' || el.dataset.alr === _alrF) && (!q || el.dataset.q.includes(q)) ? '' : 'none'; });
          $c.querySelectorAll('.alr-section').forEach(sec => { sec.style.display = [...sec.querySelectorAll('.alr-card')].some(c => c.style.display !== 'none') ? '' : 'none'; });
        };
        $c.querySelectorAll('[data-af]').forEach(b => b.onclick = () => { _alrF = b.dataset.af; $c.querySelectorAll('[data-af]').forEach(x => x.classList.toggle('alr-tab--active', x === b)); filt(); });
        const sb = $c.querySelector('#alr-search');
        if (sb) sb.oninput = () => { _alrQ = sb.value.trim(); filt(); };
        filt();
        $c.querySelectorAll('.alr-view-btn[data-go]').forEach(b => b.onclick = () => Router.go(b.dataset.go));
        $c.querySelectorAll('[data-send]').forEach(b => b.onclick = () => { DstData.setAlertState(b.dataset.send, 'sent'); Toast.show(i18n.t('st_sent'), 'success'); Sidebar.render(); TopBar.render(); Router.reload(); });
        $c.querySelectorAll('[data-ack]').forEach(b => b.onclick = () => UI.prompt({ title: i18n.t('st_ack'), message: L('កំណត់សម្គាល់ពីខេត្ត', 'Note from the province'), confirmText: i18n.t('save'),
          onConfirm: note => { DstData.setAlertState(b.dataset.ack, 'ack', note); Toast.show(i18n.t('st_ack'), 'success'); Sidebar.render(); TopBar.render(); Router.reload(); } }));
      },
    };
  }

  /* ═══ 7. Loss by province against the plan ════════════ */
  function _province() {
    /* a provincial role sees only its own province */
    const own = Access.provinceInfo();
    const P = own ? DstData.PROVINCES.filter(p => p.ab === own.ab) : DstData.PROVINCES, T = DstData.PROV_TOTAL;
    const rows = P.map(p => ({ cls: p.y26 < 0 ? 'row-hl' : '', cells: [
      `<strong>${i18n.L(p.km, p.en)}</strong>`, p.plan.toFixed(2) + '%', p.y24.toFixed(2) + '%', p.y25.toFixed(2) + '%', UI.lossPct(p.y26, { warn: 5, crit: 6 }),
      `<span class="muted-sm">${(p.y26 - p.plan).toFixed(2)}</span>`,
      p.neg ? `<span class="badge ${p.neg >= 4 ? 'badge-error' : 'badge-warning'}">${p.neg}</span>` : '0',
    ] }));
    const units = DstData.UNITS_2026.filter(u => !own || u.en === own.en).map(u => [i18n.L(u.km, u.en), u.plan + '%', UI.lossPct(u.y26), u.neg, `<span class="muted-sm">${u.range}</span>`]);
    const sub = P.filter(p => p.sub).map(p => [i18n.L(p.km, p.en), p.sub + '%', '0', UI.noData() + ' ' + UI.status('missing')]);

    return {
      month: false,
      actions: `<button class="btn btn-ghost btn-sm" id="pv-csv">${i18n.t('export_csv')}</button>`,
      html: (own && P[0] ? `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.L(P[0].km, P[0].en) + ' · ' + i18n.t('ytd_2026'), value: P[0].y26.toFixed(2) + '%', sub: i18n.t('plan_2026') + ' ' + P[0].plan.toFixed(2) + '%' })}
          ${UI.kpi({ label: '2025', value: P[0].y25.toFixed(2) + '%', sub: '2024 · ' + P[0].y24.toFixed(2) + '%' })}
          ${UI.kpi({ label: i18n.t('vs_plan'), value: (P[0].y26 - P[0].plan).toFixed(2), sub: L('ពិន្ទុភាគរយ', 'percentage points') })}
          ${UI.kpi({ label: i18n.t('neg_months'), value: P[0].neg, sub: L('ខែអវិជ្ជមាន មិនចូលចំណាត់ថ្នាក់', 'negative months are kept out of rankings'), tone: P[0].neg ? 'warn' : '' })}
        </div>` : `<div class="kpi-grid">
          ${UI.kpi({ label: L('សរុប EDC', 'EDC total') + ' · ' + i18n.t('ytd_2026'), value: '2.21%', sub: i18n.t('plan_2026') + ' 5.60%', badge: UI.studyBadge('') })}
          ${UI.kpi({ label: '15 ' + L('ខេត្ត', 'provinces') + ' · ' + i18n.t('ytd_2026'), value: T.y26.toFixed(2) + '%', sub: i18n.t('plan_2026') + ' ' + T.plan.toFixed(2) + '%', badge: UI.studyBadge('') })}
          ${UI.kpi({ label: L('ជាក់ស្តែង ធៀបផែនការ', 'Actual vs plan'), value: '≈ ⅓', sub: L('EDC ២.២១% ធៀបផែនការ ៥.៦០%', 'EDC 2.21% against plan 5.60%'), badge: UI.studyBadge('') })}
          ${UI.kpi({ label: L('ព្រះសីហនុ', 'Sihanoukville'), value: '−0.89%', sub: L('៦ ក្នុង ៩ ខែអវិជ្ជមាន → បញ្ហាវាស់ ឬថ្ងៃកត់', '6 of 9 months negative → metering or cut‑off problem'), badge: UI.studyBadge(''), tone: 'neg' })}
        </div>`) +
        (own ? '' : UI.card({ title: UI.icon('trend-down') + ' ' + i18n.t('dash_trend'), sub: i18n.t('dash_trend_sub'), body: '<div id="pv-trend"></div>' + `<div class="note-line">${i18n.t('excluded_negative')}</div>`, cls: 'mb-md' })) +
        UI.card({ title: i18n.t('pg_dst_province') + ' · ' + i18n.t('ytd_2026'), sub: L('ផែនការ ២០២៦ ធៀប Loss មករា–កញ្ញា ២០២៦ (%)', 'Plan 2026 against loss Jan–Sep 2026 (%)'), right: UI.studyBadge(''),
          body: '<div id="pv-chart"></div>' + `<div class="note-line">${P.map(p => p.ab + ' = ' + i18n.L(p.km, p.en)).join(' · ')}</div>`, cls: 'mb-md' }) +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('Loss តាមខេត្ត ២០២៤–២០២៦', 'Loss by province, 2024–2026'), sub: L('ខេត្តដែលមាន Loss អវិជ្ជមាន មានពណ៌ខុសគ្នា', 'Provinces with negative loss are highlighted'), right: UI.studyBadge(''),
            body: UI.table([{ label: i18n.t('province') }, { label: i18n.t('plan_2026'), align: 'r' }, { label: '2024', align: 'r' }, { label: '2025', align: 'r' },
              { label: i18n.t('ytd_2026'), align: 'r' }, { label: i18n.t('vs_plan'), align: 'r' }, { label: i18n.t('neg_months'), align: 'r' }], rows,
              { foot: own ? null : [i18n.L(T.km, T.en), T.plan.toFixed(2) + '%', T.y24.toFixed(2) + '%', T.y25.toFixed(2) + '%', T.y26.toFixed(2) + '%', (T.y26 - T.plan).toFixed(2), '–'] }) })}
          <div>
            ${UI.card({ title: L('Loss តាមអង្គភាព មករា–កញ្ញា ២០២៦', 'Loss by unit, Jan–Sep 2026'), right: UI.studyBadge(''),
              body: UI.table([{ label: L('អង្គភាព', 'Unit') }, { label: i18n.t('plan') }, { label: '9 ' + L('ខែ', 'months') }, { label: L('ខែអវិជ្ជមាន', 'Neg.'), align: 'r' }, { label: L('ជួរប្រចាំខែ %', 'Monthly range %') }], units), cls: 'mb-md' })}
            ${UI.card({ title: i18n.t('sub_trn'), sub: L('Loss រវាងចំណុចប្រគល់ និងថាមពលចូលចែកចាយ តាមខេត្ត · យកពីផ្នែកបញ្ជូន', 'Loss between the hand-over point and the distribution input, by province · from the Transmission part'), right: UI.studyBadge(''),
              body: UI.table([{ label: i18n.t('province') }, { label: L('អត្រាសន្មត', 'Assumed rate'), align: 'r' }, { label: L('តម្លៃទទួល', 'Value received'), align: 'r' }, { label: 'ELMS' }], sub) })}
          </div>
        </div>`,
      bind($c) {
        const tr = $c.querySelector('#pv-trend');
        if (tr) {
          const ms = DataService.MONTHS, bs = ms.map(DataService.balance);
          Chart.line(tr, [
            { label: i18n.t('trn_series') + ' (L1+L2)', color: 'var(--c-chart-1)', data: bs.map(b => +b.trn.pct.toFixed(2)) },
            { label: i18n.t('dst_series') + ' (L3–L5)', color: 'var(--c-chart-2)', data: bs.map(b => b.dst.pct), flags: bs.map(b => b.dst.negative) },
          ], ms.map(x => UI.monthLabel(x, true)), { unit: '%', refLines: [{ value: 5.6, color: 'var(--c-success)', label: L('ផែនការចែកចាយ 5.6%', 'Distribution plan 5.6%') }] });
        }
        Chart.bar($c.querySelector('#pv-chart'), [
          { label: i18n.t('plan_2026'), color: 'var(--c-border-2)', data: P.map(p => p.plan) },
          { label: i18n.t('ytd_2026'), color: 'var(--c-chart-3)', data: P.map(p => p.y26) },
        ], P.map(p => p.ab), { unit: '%', height: 240 });
        $c.querySelector('#pv-csv').onclick = () => ExportService.csv('ELMS_loss_by_province_2026', ['Province', 'Plan 2026 %', '2024 %', '2025 %', 'Jan-Sep 2026 %', 'Negative months 2026'],
          P.map(p => [p.en, p.plan, p.y24, p.y25, p.y26, p.neg]));
      },
    };
  }

  return { mount, unmount() {} };
})();
