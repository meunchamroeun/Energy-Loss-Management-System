'use strict';
/* ═══════════════════════════════════════════════════════════
   Energy balance — Menu OMMD › Loss Management › Energy balance
   Five levels A → B → E → F → customers, TL and NTL, and the
   monthly confirmation of energy and loss by department.
   Study section 2, 3 (TL/NTL: NTL = total loss − TL, an estimate)
   and 9 (one month in OMMD). The Dashboard page is dashboard.js.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  bal_title:      { en: 'Energy balance',                        km: 'Energy balance' },
  bal_sub:        { en: 'One balance from plant to customer, for every department, with the data status.', km: 'Balance តែមួយ ពីរោងចក្រដល់អតិថិជន សម្រាប់គ្រប់នាយកដ្ឋាន ជាមួយស្ថានភាពទិន្នន័យ។' },
  wf_title:       { en: 'From plant to customer',                km: 'ពីរោងចក្រដល់អតិថិជន' },
  wf_a:           { en: 'Energy out of plants',                  km: 'ថាមពលចេញពីរោងចក្រ' },
  wf_direct:      { en: 'Direct supply 22/35 kV',                km: 'ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV' },
  wf_atrn:        { en: 'Into the transmission network',         km: 'ចូលបណ្តាញបញ្ជូន' },
  wf_l1:          { en: 'Transmission line loss',                km: 'Loss ខ្សែបញ្ជូន' },
  wf_b:           { en: 'Received at the substations',           km: 'ទទួលនៅអនុស្ថានីយ៍' },
  wf_l2:          { en: 'Loss inside substations',               km: 'Loss ក្នុងអនុស្ថានីយ៍' },
  wf_cd:          { en: 'Large customers at the GS',             km: 'អតិថិជនធំនៅ GS' },
  wf_e:           { en: 'Out on 22 kV feeders',                  km: 'ចេញតាម Feeder 22 kV' },
  wf_din:         { en: 'Distribution input (22 kV feeders + direct supply)', km: 'ថាមពលចូលចែកចាយ (Feeder 22 kV + ផ្គត់ផ្គង់ផ្ទាល់)' },
  wf_l35:         { en: 'Distribution loss',                     km: 'Loss ចែកចាយ' },
  wf_cust:        { en: 'Customers · monthly consumption',       km: 'អតិថិជន · ថាមពលប្រើប្រាស់ប្រចាំខែ' },
  recon:          { en: 'Reconciliation Generation {{lr}} Transmission', km: 'ការផ្ទៀងផ្ទាត់ ផលិតកម្ម {{lr}} បញ្ជូន' },
  recon_gen:      { en: 'Energy out of all plants (Generation)', km: 'ថាមពលចេញពីរោងចក្រទាំងអស់ (ផលិតកម្ម)' },
  recon_trn:      { en: 'Energy in at the substations (Transmission)', km: 'ថាមពលចូលអនុស្ថានីយ៍ (បញ្ជូន)' },
  recon_res:      { en: 'Residual',                              km: 'សំណល់' },
  monthly_table:  { en: 'Levels by month, 2026',                 km: 'កម្រិតតាមខែ ឆ្នាំ ២០២៦' },
  tl:             { en: 'TL · Technical loss',                   km: 'TL · Loss បច្ចេកទេស' },
  ntl:            { en: 'NTL · Non‑technical loss',              km: 'NTL · Loss មិនមែនបច្ចេកទេស' },
  tl_short:       { en: 'TL',                                    km: 'TL' },
  ntl_short:      { en: 'NTL',                                   km: 'NTL' },
  tl_method:      { en: 'TL is estimated from line lengths, conductor types and transformer sizes. NTL = total loss − TL, shown as an estimate.', km: 'TL ប៉ាន់ស្មានពីប្រវែងខ្សែ ប្រភេទខ្សែ និងទំហំត្រង់ស្វូ។ NTL = Loss សរុប − TL ហើយបង្ហាញជាតម្លៃប៉ាន់ស្មាន។' },
  ntl_review:     { en: 'NTL below zero: review the period and the meters', km: 'NTL តិចជាងសូន្យ៖ ពិនិត្យរយៈពេល និងនាឡិកាស្ទង់' },
  ntl_cabins:     { en: 'Cabins with the highest estimated NTL', km: 'កាប៊ីនដែល NTL ប៉ាន់ស្មានខ្ពស់បំផុត' },
  cf_matrix:      { en: 'Confirmation by month and department', km: 'ការផ្ទៀងផ្ទាត់តាមខែ និងនាយកដ្ឋាន' },
  cf_check:       { en: 'Checks before confirming',             km: 'ការពិនិត្យមុនផ្ទៀងផ្ទាត់' },
  cf_locked:      { en: 'Confirmed',     km: 'បានផ្ទៀងផ្ទាត់' },
  cf_request:     { en: 'Reopen',                       km: 'បើកវិញ' },
  cf_request_msg: { en: 'Reason for reopening. It is written to the audit log.', km: 'មូលហេតុនៃការបើកវិញ។ កត់ក្នុង Audit log។' },
  cf_requested:   { en: 'Reopened · confirm again',     km: 'បានបើកវិញ · ត្រូវផ្ទៀងផ្ទាត់ម្តងទៀត' },
  cf_go:          { en: 'Open',                                 km: 'បើក' },
  cf_order:       { en: 'Order of work each month',             km: 'លំដាប់ការងារប្រចាំខែ' },
  audit_recent:   { en: 'Recent activity',                      km: 'សកម្មភាពថ្មីៗ' },
  ok:             { en: 'OK',                                   km: 'ត្រឹមត្រូវ' },
});

const BalanceScreen = (() => {
  const L = (km, en) => i18n.L(km, en);

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = { '/bal/levels': _levels, '/bal/tl-ntl': _tlntl, '/bal/confirm': _confirm }[path] || _levels;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: i18n.t('bal_sub'), tabs: Sidebar.groupItems('bal'), active: path, actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    if (body.bind) body.bind($c);
  }

  const G = v => v === null || v === undefined ? UI.noData() : UI.num(v / 1e6, 1);

  /* ═══ 1. Five levels ══════════════════════════════════ */
  function _levels() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const gen = DataService.genEnergy(m).reduce((s, r) => s + (r.phys || 0), 0);
    const P = DstData.pilotLevels(m);
    const dIn = b.dst.inKwh;

    /* waterfall rows: [label, value, kind, status, level] — kind: total | loss | part */
    const rows = [
      ['wf_a', b.A, 'total', 'measured'],
      ['wf_direct', b.direct, 'part', 'manual'],
      ['wf_atrn', b.aTrn, 'total', 'measured'],
      ['wf_l1', b.l1.kwh, 'loss', b.l1.status, b.l1.pct],
      ['wf_b', b.B, 'total', 'measured'],
      ['wf_l2', b.l2.kwh, 'loss', b.l2.status, b.l2.pct],
      ['wf_cd', b.CD, 'part', 'measured'],
      ['wf_e', b.E, 'total', 'measured'],
      ['wf_din', dIn, 'total', 'measured'],
      ['wf_l35', b.dst.kwh, 'loss', b.dst.status, b.dst.pct],
      ['wf_cust', b.dst.sold, 'total', b.dst.status],
    ];
    const max = b.A;
    const wf = rows.map(([k, v, kind, st, pct]) => {
      const w = v === null ? 0 : Math.max(0.4, Math.abs(v) / max * 100);
      return `<div class="wf-row wf-${kind}">
        <div class="wf-label">${i18n.t(k)}</div>
        <div class="wf-track">${v === null ? UI.noData() : `<div class="wf-bar" style="width:${kind === 'loss' ? Math.max(1.2, w * 12) : w}%"></div>`}</div>
        <div class="wf-val">${v === null ? '' : G(v) + ' GWh'}${pct !== undefined && pct !== null ? ` <span class="wf-pct">${UI.num(pct, 2)}%</span>` : ''}</div>
        <div class="wf-st">${UI.status(st)}</div>
      </div>`;
    }).join('');

    const recon = UI.table([{ label: '' }, { label: 'GWh', align: 'r' }, { label: i18n.t('status') }], [
      [i18n.t('recon_gen'), G(gen), UI.status('measured')],
      [i18n.t('recon_trn'), G(b.aTrn), UI.status('measured')],
      [i18n.t('wf_direct'), G(b.direct), UI.status('manual')],
      [`<strong>${i18n.t('recon_res')}</strong>`, `<strong>${UI.num((gen - b.aTrn - b.direct) / 1e6, 1)}</strong>`, ''],
    ]);

    const lv = [
      [i18n.t('nm_l1'), i18n.t('lv_l1'), 'trn', b.aTrn, b.B, b.l1.kwh, b.l1.pct, b.l1.status],
      [i18n.t('nm_l2'), i18n.t('lv_l2'), 'trn', b.B, b.CD + b.E, b.l2.kwh, b.l2.pct, b.l2.status],
      [i18n.t('nm_dst_tot'), L('ថាមពលចែកចាយ − ថាមពលប្រើប្រាស់', 'dispatched − sold'), 'dst', dIn, b.dst.sold, b.dst.kwh, b.dst.pct, b.dst.status],
      ['└ ' + i18n.t('nm_l3'), 'GS01‑F40 / GS11‑F9', 'dst', null, null, P.l3.kwh, P.l3.pct, P.l3.status],
      ['└ ' + i18n.t('nm_cab'), L('កាប៊ីន EDC CHECK លើ GS01‑F40', 'EDC CHECK cabins on GS01‑F40'), 'dst', null, null, P.l4.kwh, P.l4.pct, P.l4.status],
      ['└ ' + i18n.t('nm_cab'), L('កាប៊ីន EDC CHECK លើ GS11‑F9', 'EDC CHECK cabins on GS11‑F9'), 'dst', null, null, P.l5.kwh, P.l5.pct, P.l5.status],
    ].map(r => [r[0].startsWith('└') ? `<span class="muted">${r[0]}</span>` : `<strong>${r[0]}</strong>`, r[1], UI.deptChip(r[2]),
      r[3] === null ? '—' : G(r[3]), r[4] === null ? '—' : G(r[4]),
      r[5] === null || r[5] === undefined ? UI.noData() : (Math.abs(r[5]) < 1e6 ? UI.num(r[5]) + ' kWh' : G(r[5])), UI.lossPct(r[6]), UI.status(r[7])]);

    const ms = DataService.MONTHS;
    const mrows = ms.map(x => {
      const bb = DataService.balance(x);
      const cf = DataService.confirmation(x);
      const ic = d => UI.dot(cf[d].state === 'confirmed' ? 'ok' : cf[d].state === 'pending' ? 'pend' : 'no');
      return { cls: x === m ? 'row-hl' : '', cells: [`<a class="link" data-m="${x}">${UI.monthLabel(x)}</a>`, G(bb.A), UI.lossPct(bb.l1.pct, { warn: 3, crit: 5 }), UI.lossPct(bb.l2.pct, { warn: 3, crit: 5 }),
        UI.lossPct(bb.trn.pct, { warn: 3, crit: 5 }), UI.lossPct(bb.dst.pct), UI.status(bb.dst.status), ic('gen') + ic('trn') + ic('dst')] };
    });

    return {
      actions: `<button class="btn btn-ghost btn-sm" id="bl-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('wf_title') + ' · ' + UI.monthLabel(m), sub: L('GWh · Loss ពង្រីក ×12 ដើម្បីឱ្យមើលឃើញ', 'GWh · loss bars scaled ×12 to be visible'), body: `<div class="wf">${wf}</div>` })}
          ${UI.card({ title: i18n.t('recon', { lr: UI.icon('arrow-left-right', { cls: 'ic-inline' }) }), sub: L('ថាមពលផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV ជាជួរដាច់ដោយឡែក', 'Direct supply at 22/35 kV is its own line'), body: recon })}
        </div>` +
        UI.card({ title: i18n.t('pg_bal_levels') + ' · ' + UI.monthLabel(m), sub: L('Loss កាប៊ីនគណនាតែពេល EDC CHECK និង Billing ស្ថិតក្នុងរយៈពេលដូចគ្នា', 'Cabin loss is calculated only when EDC CHECK and billing cover the same period'),
          body: UI.table([{ label: 'Loss' }, { label: L('ពី → ទៅ', 'From → to') }, { label: i18n.t('department') },
            { label: i18n.t('energy_in') + ' (GWh)', align: 'r' }, { label: i18n.t('energy_out') + ' (GWh)', align: 'r' }, { label: 'Loss', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], lv),
          cls: 'mb-md' }) +
        UI.card({ title: i18n.t('monthly_table'), sub: L('ចុចខែ ដើម្បីមើល · ', 'Click a month to open it · ') + UI.icon('check', { cls: 'ic-inline' }) + L(' = បានផ្ទៀងផ្ទាត់ (ផលិតកម្ម · បញ្ជូន · ចែកចាយ)', ' = confirmed (Generation · Transmission · Distribution)'),
          body: UI.table([{ label: i18n.t('month') }, { label: L('ថាមពលចេញ (GWh)', 'Energy out (GWh)'), align: 'r' }, { label: i18n.t('nm_l1'), align: 'r' }, { label: i18n.t('nm_l2'), align: 'r' }, { label: i18n.t('dash_kpi_trn'), align: 'r' },
            { label: i18n.t('dash_kpi_dst'), align: 'r' }, { label: i18n.t('status') }, { label: i18n.t('pg_bal_confirm') }], mrows) }),
      bind($c) {
        $c.querySelectorAll('[data-m]').forEach(a => a.onclick = () => { DataService.setMonth(a.dataset.m); Router.reload(); });
        $c.querySelector('#bl-csv').onclick = () => ExportService.csv('ELMS_energy_balance_2026', ['Month', 'Energy out kWh', 'Direct supply kWh', 'Received at substations kWh', 'Line loss kWh', 'Line loss %', 'Substation loss kWh', 'Substation loss %', 'Large customers kWh', '22 kV feeders kWh', 'Distribution loss kWh', 'Distribution loss %', 'Consumption kWh', 'Distribution status'],
          ms.map(x => { const bb = DataService.balance(x); return [x, Math.round(bb.A), Math.round(bb.direct), Math.round(bb.B), Math.round(bb.l1.kwh), bb.l1.pct.toFixed(3), Math.round(bb.l2.kwh), bb.l2.pct.toFixed(3), Math.round(bb.CD), Math.round(bb.E),
            bb.dst.kwh === null ? '' : Math.round(bb.dst.kwh), bb.dst.pct === null ? '' : bb.dst.pct, bb.dst.sold === null ? '' : Math.round(bb.dst.sold), bb.dst.status]; }));
      },
    };
  }

  /* ═══ 2. TL and NTL ═══════════════════════════════════
     TL shares are estimates until the TL method and network data are agreed with EDC (study section 3, 10). */
  const TL_SHARE = { l1: 0.97, l2: 0.94 };
  const TL_DST_PCT = 1.6; /* % of distribution input, estimated from line and transformer data */

  function tlntl(m) {
    const b = DataService.balance(m);
    const l1tl = b.l1.kwh * TL_SHARE.l1, l2tl = b.l2.kwh * TL_SHARE.l2;
    const dtl = b.dst.kwh === null ? null : b.dst.inKwh * TL_DST_PCT / 100;
    return {
      l1: { total: b.l1.kwh, tl: l1tl, ntl: b.l1.kwh - l1tl, base: b.aTrn, st: b.l1.status },
      l2: { total: b.l2.kwh, tl: l2tl, ntl: b.l2.kwh - l2tl, base: b.B, st: b.l2.status },
      dst: { total: b.dst.kwh, tl: dtl, ntl: dtl === null ? null : b.dst.kwh - dtl, base: b.dst.inKwh, st: b.dst.status },
    };
  }

  function _tlntl() {
    const m = DataService.getMonth();
    const t = tlntl(m);
    const pct = (v, base) => v === null ? UI.noData() : UI.num(v / base * 100, 2) + '%';
    const row = (lv, name, x) => [`<strong>${lv}</strong>`, x.total === null ? UI.noData() : G(x.total), pct(x.total, x.base),
      x.tl === null ? UI.noData() : G(x.tl), pct(x.tl, x.base),
      x.ntl === null ? UI.noData() : `<span class="${x.ntl < 0 ? 'err-txt' : ''}">${G(x.ntl)}</span>`, pct(x.ntl, x.base),
      x.total === null ? UI.status('missing') : UI.status('estimated') + (x.ntl < 0 ? ` <span class="muted-sm">${i18n.t('ntl_review')}</span>` : '')];
    const tot = ['total', 'tl', 'ntl'].map(k => [t.l1, t.l2, t.dst].every(x => x[k] !== null) ? t.l1[k] + t.l2[k] + t.dst[k] : null);

    const ms = DataService.MONTHS;
    const series = ms.map(x => { const r = tlntl(x).dst; return r.total === null ? { tl: null, ntl: null } : { tl: +(r.tl / r.base * 100).toFixed(2), ntl: +(r.ntl / r.base * 100).toFixed(2) }; });

    const d = DstData.month(m);
    const cab = d.cabins.filter(c => c.type === 'check' && c.lossPct !== null).map(c => {
      const tlp = 2.0 + (c.kva >= 1000 ? 0.4 : 0); /* transformer + LV network TL estimate */
      return { c, tlp, ntlp: c.lossPct - tlp, ntlk: c.check * (c.lossPct - tlp) / 100 };
    }).sort((a, b) => b.ntlk - a.ntlk).slice(0, 8);

    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('Loss សរុប', 'Total loss') + ' · ' + UI.monthLabel(m), value: tot[0] === null ? UI.noData() : G(tot[0]) + ' <small>GWh</small>', sub: L('បញ្ជូន + ចែកចាយ', 'transmission + distribution') })}
          ${UI.kpi({ label: i18n.t('tl'), value: tot[1] === null ? UI.noData() : G(tot[1]) + ' <small>GWh</small>', sub: L('ខ្សែ និងត្រង់ស្វូ', 'lines and transformers'), badge: UI.status('estimated') })}
          ${UI.kpi({ label: i18n.t('ntl'), value: tot[2] === null ? UI.noData() : G(tot[2]) + ' <small>GWh</small>', sub: L('លួចភ្លើង នាឡិកាស្ទង់ខុស Billing ខ្វះ', 'theft, wrong meters, missed billing'), badge: UI.status('estimated'), tone: 'warn' })}
          ${UI.kpi({ label: L('NTL ចែកចាយ', 'Distribution NTL'), value: t.dst.ntl === null ? UI.noData() : pct(t.dst.ntl, t.dst.base), sub: L('នៃថាមពលចូលចែកចាយ', 'of distribution input'), badge: UI.status(t.dst.total === null ? 'missing' : 'estimated') })}
        </div>` +
        UI.card({ title: i18n.t('pg_bal_tlntl') + ' · ' + UI.monthLabel(m), sub: i18n.t('tl_method'),
          body: UI.table([{ label: 'Loss' }, { label: L('Loss សរុប (GWh)', 'Total loss (GWh)'), align: 'r' }, { label: '%', align: 'r' },
            { label: 'TL (GWh)', align: 'r' }, { label: '%', align: 'r' }, { label: 'NTL (GWh)', align: 'r' }, { label: '%', align: 'r' }, { label: i18n.t('status') }], [
            row(i18n.t('nm_l1'), '', t.l1), row(i18n.t('nm_l2'), '', t.l2), row(i18n.t('dash_kpi_dst'), '', t.dst),
          ], { foot: [i18n.t('total'), tot[0] === null ? UI.noData() : G(tot[0]), '', tot[1] === null ? UI.noData() : G(tot[1]), '', tot[2] === null ? UI.noData() : G(tot[2]), '', ''] }), cls: 'mb-md' }) +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('TL និង NTL ចែកចាយ តាមខែ (%)', 'Distribution TL and NTL by month (%)'), sub: L('ខែគ្មានទិន្នន័យបង្ហាញជាចន្លោះ', 'A month with no data is shown as a gap'), body: '<div id="tl-chart"></div>' })}
          ${UI.card({ title: i18n.t('ntl_cabins'), sub: UI.monthLabel(m) + ' · ' + L('កាប៊ីន EDC CHECK រយៈពេលដូចគ្នា', 'EDC CHECK cabins, same period'),
            body: cab.length ? UI.table([{ label: i18n.t('cabin') }, { label: 'Feeder' }, { label: 'Loss %', align: 'r' }, { label: 'NTL %', align: 'r' }, { label: 'NTL kWh', align: 'r' }],
              cab.map(x => [`<strong>${x.c.dp}</strong>`, x.c.feeder, UI.lossPct(x.c.lossPct, { warn: 5, crit: 8 }),
                `<span class="${x.ntlp < 0 ? 'err-txt' : ''}">${UI.num(x.ntlp, 2)}%</span>`, UI.num(x.ntlk)])) : `<div class="empty-cell">${UI.noData()}</div>` })}
        </div>`,
      bind($c) {
        Chart.bar($c.querySelector('#tl-chart'), [
          { label: 'TL', color: 'var(--c-chart-1)', data: series.map(s => s.tl) },
          { label: 'NTL', color: 'var(--c-chart-5)', data: series.map(s => s.ntl) },
        ], ms.map(x => UI.monthLabel(x, true)), { unit: '%', height: 230 });
      },
    };
  }

  /* ═══ 3. Monthly confirmation ═════════════════════════
     Order of work from study section 9; a confirmed month is locked (BR‑06). */
  function _confirm() {
    const m = DataService.getMonth();
    const cf = DataService.confirmation(m);
    const b = DataService.balance(m);
    const ms = DataService.MONTHS;
    const mb = DataService.mainBackup(m).filter(r => r.state === 'mb_state_open').length;
    const est = DataService.genEnergy(m).filter(r => r.status === 'estimated').length;
    const rd = TrnData.readings(m).filter(r => !r.complete).length;
    const trnAl = TrnData.alerts(m).length;
    const d = DstData.month(m);
    const sameN = d.cabins.filter(c => c.type === 'check' && c.lossPct !== null).length;

    const stBadge = s => s.state === 'confirmed' ? `<span class="badge badge-success">${UI.icon('check')} ${i18n.t('cf_confirmed')}</span>`
      : s.state === 'pending' ? `<span class="badge badge-warning">${i18n.t('cf_pending')}</span>` : `<span class="badge badge-neutral">${i18n.t('cf_not_ready')}</span>`;
    const chk = UI.checkLine;

    const depts = [
      { d: 'gen', route: '/gen/energy-out', what: L('ថាមពលចេញពីរោងចក្រ', 'Energy out of plants'), value: G(b.A) + ' GWh',
        checks: [chk(mb === 0, L(`ការជូនដំណឹង Main/Backup នៅបើក៖ ${mb}`, `Open Main/Backup alerts: ${mb}`)), chk(est === 0, L(`តម្លៃប៉ាន់ស្មាន៖ ${est}`, `Estimated values: ${est}`))] },
      { d: 'trn', route: '/trn/cutoff', what: L('ថាមពលទទួល និងចេញនៅអនុស្ថានីយ៍ និង Loss បញ្ជូន', 'Energy in and out at substations, and transmission loss'), value: UI.pct(b.trn.pct),
        checks: [chk(rd === 0, L(`GS មិនទាន់មានអំណានគ្រប់៖ ${rd}`, `GS with readings missing: ${rd}`)), chk(trnAl === 0, L(`ការជូនដំណឹងបញ្ជូន៖ ${trnAl}`, `Transmission alerts: ${trnAl}`))] },
      { d: 'dst', route: null, what: i18n.t('dash_kpi_dst'), value: UI.pct(b.dst.pct),
        checks: [chk(d.billingUploaded, d.billingUploaded ? L('ថាមពលប្រើប្រាស់ Upload ចូល OMMD រួច', 'Consumption uploaded to OMMD') : i18n.t('rs_billing')),
          chk(sameN > 0, L(`កាប៊ីនរយៈពេលដូចគ្នា៖ ${sameN}`, `Cabins in the same period: ${sameN}`)), chk(!b.dst.negative, b.dst.negative ? L('Loss អវិជ្ជមាន ត្រូវពិនិត្យ', 'Negative loss to review') : L('គ្មាន Loss អវិជ្ជមាន', 'No negative loss'))] },
    ];

    const cards = depts.map(x => {
      const s = cf[x.d];
      const canDst = x.d === 'dst' && s.state !== 'confirmed' && d.billingUploaded;
      const act = s.state === 'confirmed'
        ? `<div class="muted-sm">${i18n.t('cf_confirmed_by', { who: UI.who(s.by), date: s.date })}</div><div class="lock-line">${UI.icon('check-circle')} ${i18n.t('cf_locked')} <button class="btn btn-ghost btn-sm" data-req="${x.d}" data-need="confirm:${x.d}">${i18n.t('cf_request')}</button></div>`
        : x.route ? `<button class="btn btn-primary btn-sm" data-go="${x.route}">${i18n.t('cf_go')} →</button>`
        : canDst ? `<button class="btn btn-primary btn-sm" data-cfdst="1" data-need="confirm:dst">${i18n.t('cf_confirm_btn')}</button>`
        : `<button class="btn btn-ghost btn-sm" disabled data-need="confirm:dst">${i18n.t('cf_confirm_btn')}</button>`;
      return `<div class="cf-card">
        <div class="cf-head"><div><div class="cf-dept">${UI.deptLabel(x.d)}</div><div class="muted-sm">${x.what}</div></div>${stBadge(s)}</div>
        <div class="cf-val">${x.value}</div>
        <div class="cf-checks">${x.checks.join('')}</div>
        <div class="cf-act">${act}</div>
      </div>`;
    }).join('');

    const matrix = ms.map(x => {
      const c = DataService.confirmation(x);
      const cell = s => s.state === 'confirmed' ? `${UI.dot('ok', UI.who(s.by) + ' · ' + s.date)} <span class="muted-sm">${s.date.slice(5)}</span>` : UI.dot(s.state === 'pending' ? 'pend' : 'no');
      return { cls: x === m ? 'row-hl' : '', cells: [`<a class="link" data-m="${x}">${UI.monthLabel(x)}</a>`, cell(c.gen), cell(c.trn), cell(c.dst)] };
    });

    const steps = [
      [L('ក្នុងខែ', 'During the month'), 'HES, EDC‑ICT', L('Load Profile និងអំណានចូល OMMD', 'Load profile and readings come into OMMD')],
      [L('ថ្ងៃស្រង់លេខ', 'Reading day'), L('បុគ្គលិករោងចក្រ និង GS', 'Plant and GS staff'), L('បញ្ចូលអំណាននាឡិកាស្ទង់ Offline', 'Enter readings of offline meters')],
      [L('ចុងខែ ២៤:០០', 'Month end 24:00'), 'Oone Billing', L('ចេញវិក្កយបត្រស្វ័យប្រវត្តិ', 'Automatic billing')],
      [L('ក្រោយចុងខែ', 'After month end'), i18n.t('role_gen'), L('ផ្ទៀងផ្ទាត់ថាមពលចេញពីរោងចក្រ', 'Confirm energy out of plants')],
      [L('ក្រោយចុងខែ', 'After month end'), i18n.t('role_trn'), L('ផ្ទៀងផ្ទាត់ថាមពលនៅអនុស្ថានីយ៍ និង Loss បញ្ជូន', 'Confirm substation energy and transmission loss')],
      [L('ក្រោយ Upload', 'After the upload'), i18n.t('role_dst'), L('Loss Feeder កាប៊ីន និងត្រង់ស្វូ', 'Feeder, cabin and transformer loss')],
      [L('ចុងវដ្ត', 'End of cycle'), L('ខេត្ត ថ្នាក់ដឹកនាំ', 'Provinces, management'), L('ការជូនដំណឹងទៅខេត្ត · Dashboard', 'Alerts to provinces · Dashboard')],
    ];
    const log = (Storage.get('audit') || []).slice(0, 8);

    return {
      html: `<div class="cf-grid">${cards}</div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('cf_matrix'), body: UI.table([{ label: i18n.t('month') }, { label: i18n.t('role_gen') }, { label: i18n.t('role_trn') }, { label: i18n.t('role_dst') }], matrix) })}
          <div>
            ${UI.card({ title: i18n.t('cf_order'), body: `<ol class="steps">${steps.map(s => `<li><div class="st-when">${s[0]}</div><div><strong>${s[1]}</strong><div class="muted-sm">${s[2]}</div></div></li>`).join('')}</ol>`, cls: 'mb-md' })}
            ${UI.card({ title: i18n.t('audit_recent'), body: log.length ? UI.table([{ label: L('ពេល', 'Time') }, { label: L('អ្នកប្រើ', 'User') }, { label: L('សកម្មភាព', 'Action') }], log.map(a => [`<span class="muted-sm">${a.at}</span>`, UI.esc(a.user), `${UI.esc(a.what)} · ${UI.esc(a.target)}`]))
              : `<div class="empty-cell">${L('មិនទាន់មានសកម្មភាព', 'No activity yet')}</div>` })}
          </div>
        </div>`,
      bind($c) {
        $c.querySelectorAll('[data-go]').forEach(b2 => b2.onclick = () => Router.go(b2.dataset.go));
        $c.querySelectorAll('[data-m]').forEach(a => a.onclick = () => { DataService.setMonth(a.dataset.m); Router.reload(); });
        const $d = $c.querySelector('[data-cfdst]');
        if ($d) $d.onclick = () => Modal.confirm({ title: i18n.t('cf_confirm_btn'), message: L(`ផ្ទៀងផ្ទាត់ Loss ចែកចាយ សម្រាប់ ${UI.monthLabel(m)}?`, `Confirm distribution loss for ${UI.monthLabel(m)}?`), confirmText: i18n.t('confirm'),
          onConfirm: () => { const u = AuthService.getUser(); DataService.setConfirmed(m, 'dst', u ? u.name : 'role_dst'); DataService.logAudit(i18n.t('pg_bal_confirm'), i18n.t('role_dst'), UI.monthLabel(m)); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); } });
        $c.querySelectorAll('[data-req]').forEach(b2 => b2.onclick = () => UI.prompt({ title: i18n.t('cf_request') + ' · ' + UI.deptLabel(b2.dataset.req) + ' · ' + UI.monthLabel(m),
          message: i18n.t('cf_request_msg'), confirmText: i18n.t('cf_request'),
          onConfirm: r => { if (!r) return; const sv = Storage.get('confirm_' + m) || {}; sv[b2.dataset.req] = { state: 'pending', reopened: true }; Storage.set('confirm_' + m, sv);
            DataService.logAudit(i18n.t('cf_request'), UI.deptLabel(b2.dataset.req) + ' · ' + UI.monthLabel(m), r); Toast.show(i18n.t('cf_requested'), 'success'); Router.reload(); } }));
      },
    };
  }

  return { mount, unmount() {}, tlntl };
})();
