'use strict';
/* ═══════════════════════════════════════════════════════════
   Energy balance — Menu OMMD › Loss Management › Energy balance
   Five levels A → B → E → F → customers, TL and NTL.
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
  wf_e:           { en: 'Out on 22 kV feeders',                  km: 'ចេញតាមទ្វារចរន្ត 22 kV' },
  wf_din:         { en: 'Distribution dispatch (LBP)',           km: 'ថាមពលចែកចាយ (LBP)' },
  wf_l35:         { en: 'Distribution loss',                     km: 'Loss ចែកចាយ' },
  wf_cust:        { en: 'Customers · monthly consumption',       km: 'អតិថិជន · ថាមពលប្រើប្រាស់ប្រចាំខែ' },
  wf_trnout:      { en: 'Out of the GS (sold by Transmission)',  km: 'ចេញពី GS (ថាមពលលក់របស់បញ្ជូន)' },
  recon:          { en: 'Reconciliation Generation {{lr}} Transmission', km: 'ការប្រៀបធៀប ផលិតកម្ម {{lr}} បញ្ជូន' },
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
  audit_recent:   { en: 'Recent activity',                      km: 'សកម្មភាពថ្មីៗ' },
  ok:             { en: 'OK',                                   km: 'ត្រឹមត្រូវ' },
});

const BalanceScreen = (() => {
  const L = (km, en) => i18n.L(km, en);

  function mount(params, path) {
    const $c = document.getElementById('content');
    const page = { '/bal/levels': _levels, '/bal/tl-ntl': _tlntl }[path] || _levels;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: i18n.t('bal_sub'), tabs: Sidebar.groupItems('bal'), active: path, actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    if (body.bind) body.bind($c);
  }

  const G = v => v === null || v === undefined ? UI.noData() : UI.num(v / 1e3, 1);

  /* ═══ 1. Five levels ══════════════════════════════════ */
  /* the month of the page: after the last LBP month (Sep 2026) the documents have no distribution figure, so that month is shown */
  const balMonth = m => (typeof DstLbp !== 'undefined' ? DstLbp.clamp(m) : m);
  const balNote = m => balMonth(m) !== m ? `<div class="note-line">${L('ខែ ' + UI.monthLabel(m) + ' មិនទាន់មានក្នុងឯកសារ LBP · បង្ហាញខែ ' + UI.monthLabel(balMonth(m)), UI.monthLabel(m) + ' is not in the LBP document yet · showing ' + UI.monthLabel(balMonth(m)))}</div>` : '';

  function _levels() {
    const m0 = DataService.getMonth(), m = balMonth(m0);
    const b = DataService.balance(m);
    const dIn = b.dst.inKwh;
    const trnOut = b.aTrn === null ? null : b.aTrn - b.trn.kwh;

    /* waterfall rows: [label, value, kind, status, level] — kind: total | loss | part */
    const rows = [
      ['wf_atrn', b.aTrn, 'total', b.trn.status],
      ['wf_l1', b.l1.kwh, 'loss', b.l1.status, b.l1.pct],
      ['wf_b', b.B, 'total', b.l2.status],
      ['wf_l2', b.l2.kwh, 'loss', b.l2.status, b.l2.pct],
      ['wf_trnout', trnOut, 'total', b.trn.status],
      ['wf_din', dIn, 'total', b.dst.status],
      ['wf_l35', b.dst.kwh, 'loss', b.dst.status, b.dst.pct],
      ['wf_cust', b.dst.sold, 'total', b.dst.status],
    ];
    const max = b.aTrn || 1;
    const wf = rows.map(([k, v, kind, st, pct]) => {
      const w = v === null ? 0 : Math.max(0.4, Math.abs(v) / max * 100);
      return `<div class="wf-row wf-${kind}">
        <div class="wf-label">${i18n.t(k)}</div>
        <div class="wf-track">${v === null ? UI.noData() : `<div class="wf-bar" style="width:${kind === 'loss' ? Math.max(1.2, w * 12) : w}%"></div>`}</div>
        <div class="wf-val">${v === null ? '' : G(v) + ' MWh'}${pct !== undefined && pct !== null ? ` <span class="wf-pct">${UI.num(pct, 2)}%</span>` : ''}</div>
        <div class="wf-st">${UI.status(st)}</div>
      </div>`;
    }).join('');

    const lv = [
      [i18n.t('nm_l1'), i18n.t('lv_l1'), 'trn', b.aTrn, b.B, b.l1.kwh, b.l1.pct, b.l1.status],
      [i18n.t('nm_l2'), i18n.t('lv_l2'), 'trn', b.B, trnOut, b.l2.kwh, b.l2.pct, b.l2.status],
      [i18n.t('nm_dst_tot'), L('ថាមពលចែកចាយ − ថាមពលប្រើប្រាស់', 'dispatched − sold'), 'dst', dIn, b.dst.sold, b.dst.kwh, b.dst.pct, b.dst.status],
    ].map(r => [r[0].startsWith('└') ? `<span class="muted">${r[0]}</span>` : `<strong>${r[0]}</strong>`, r[1], UI.deptChip(r[2]),
      r[3] === null ? '—' : G(r[3]), r[4] === null ? '—' : G(r[4]),
      r[5] === null || r[5] === undefined ? UI.noData() : (Math.abs(r[5]) < 1e6 ? UI.num(r[5]) + ' kWh' : G(r[5])), UI.lossPct(r[6]), UI.status(r[7])]);

    const ms = DataService.MONTHS;
    const mrows = ms.map(x => {
      const bb = DataService.balance(x);
      return { cls: x === m ? 'row-hl' : '', cells: [`<a class="link" data-m="${x}">${UI.monthLabel(x)}</a>`, G(bb.aTrn), UI.lossPct(bb.l1.pct, { warn: 3, crit: 5 }), UI.lossPct(bb.l2.pct, { warn: 3, crit: 5 }),
        UI.lossPct(bb.trn.pct, { warn: 3, crit: 5 }), UI.lossPct(bb.dst.pct), UI.status(bb.dst.status)] };
    });

    return {
      actions: `<button class="btn btn-ghost btn-sm" id="bl-csv">${i18n.t('export_csv')}</button>`,
      html: balNote(m0) + UI.card({ title: i18n.t('wf_title') + ' · ' + UI.monthLabel(m), cls: 'mb-md',
          sub: L('MWh · Loss ពង្រីក ×12 ដើម្បីឱ្យមើលឃើញ · បញ្ជូនពី Monthly Loss · ចែកចាយពី LBP 09-2026 (ឯកសារពីរផ្សេងគ្នា)', 'MWh · loss bars scaled ×12 · transmission from Monthly Loss · distribution from LBP 09-2026 (two documents)'), body: `<div class="wf">${wf}</div>` }) +
        UI.card({ title: i18n.t('pg_bal_levels') + ' · ' + UI.monthLabel(m), sub: L('Loss ចែកចាយ = (ថាមពលចែកចាយ − ថាមពលលក់) ÷ ថាមពលចែកចាយ · ជួរ EDC ក្នុង LBP', 'Distribution loss = (dispatched − sold) ÷ dispatched · EDC row of LBP'),
          body: UI.table([{ label: 'Loss' }, { label: L('ពី → ទៅ', 'From → to') }, { label: i18n.t('department') },
            { label: i18n.t('energy_in') + ' (MWh)', align: 'r' }, { label: i18n.t('energy_out') + ' (MWh)', align: 'r' }, { label: 'Loss', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') }], lv),
          cls: 'mb-md' }) +
        UI.card({ title: i18n.t('monthly_table'), sub: L('ចុចខែ ដើម្បីមើល', 'Click a month to open it'),
          body: UI.table([{ label: i18n.t('month') }, { label: L('ថាមពលចូលបញ្ជូន (MWh)', 'Into transmission (MWh)'), align: 'r' }, { label: i18n.t('nm_l1'), align: 'r' }, { label: i18n.t('nm_l2'), align: 'r' }, { label: i18n.t('dash_kpi_trn'), align: 'r' },
            { label: i18n.t('dash_kpi_dst'), align: 'r' }, { label: i18n.t('status') }], mrows) }),
      bind($c) {
        $c.querySelectorAll('[data-m]').forEach(a => a.onclick = () => { DataService.setMonth(a.dataset.m); Router.reload(); });
        $c.querySelector('#bl-csv').onclick = () => ExportService.csv('ELMS_energy_balance_2026', ['Month', 'Into transmission kWh', 'Received at substations kWh', 'Line loss kWh', 'Line loss %', 'Substation loss kWh', 'Substation loss %', 'Distribution dispatch kWh', 'Distribution loss kWh', 'Distribution loss %', 'Sold kWh', 'Distribution status'],
          ms.map(x => { const bb = DataService.balance(x); if (bb.aTrn === null) return [x, '', '', '', '', '', '', '', '', '', '', bb.dst.status]; return [x, Math.round(bb.aTrn), Math.round(bb.B), Math.round(bb.l1.kwh), bb.l1.pct.toFixed(3), Math.round(bb.l2.kwh), bb.l2.pct.toFixed(3), bb.dst.inKwh === null ? '' : Math.round(bb.dst.inKwh),
            bb.dst.kwh === null ? '' : Math.round(bb.dst.kwh), bb.dst.pct === null ? '' : bb.dst.pct, bb.dst.sold === null ? '' : Math.round(bb.dst.sold), bb.dst.status]; }));
      },
    };
  }

  /* ═══ 2. TL and NTL ═══════════════════════════════════
     No document splits the loss into TL and NTL: the minutes of 19-11-2026 say the branch separates them on site.
     The page shows the loss of the documents and what the inspections recorded in ELMS found. */
  function tlntl(m) {
    const b = DataService.balance(m);
    const nul = { tl: null, ntl: null };
    return {
      l1: { total: b.l1.kwh, base: b.aTrn, st: b.l1.status, ...nul },
      l2: { total: b.l2.kwh, base: b.B, st: b.l2.status, ...nul },
      dst: { total: b.dst.kwh, base: b.dst.inKwh, st: b.dst.status, ...nul },
    };
  }

  function _tlntl() {
    const m0 = DataService.getMonth(), m = balMonth(m0);
    const t = tlntl(m);
    const pct = (v, base) => v === null || !base ? UI.noData() : UI.num(v / base * 100, 2) + '%';
    const row = (lv, x) => [`<strong>${lv}</strong>`, x.total === null ? UI.noData() : G(x.total), pct(x.total, x.base), UI.noData(), UI.noData(), UI.status(x.total === null ? 'missing' : x.st)];
    const tot = [t.l1, t.l2, t.dst].every(x => x.total !== null) ? t.l1.total + t.l2.total + t.dst.total : null;
    /* what the inspections found (Loss Office / branches, DstMaster) */
    const insp = typeof DstMaster !== 'undefined' ? DstMaster.list('insp') : [];
    const kind = c => (DstMaster.cause(c) || [])[1] || 'other';
    const done = insp.filter(x => ['done', 'closed'].includes(x.status));
    const cnt = k => done.filter(x => kind(x.cause) === k).length;
    const kwhOf = k => done.filter(x => kind(x.cause) === k).reduce((s0, x) => s0 + (Number(x.kwh) || 0), 0);
    const iRows = [['TL', cnt('TL'), UI.num(kwhOf('TL'))], ['NTL', cnt('NTL'), UI.num(kwhOf('NTL'))], [L('ផ្សេងៗ', 'Other'), cnt('other'), UI.num(kwhOf('other'))]];
    return {
      html: balNote(m0) + `<div class="kpi-grid">
          ${UI.kpi({ status: UI.monthLabel(m), label: L('Loss សរុប', 'Total loss') + ' · ' + UI.monthLabel(m), value: tot === null ? UI.noData() : G(tot) + ' <small>MWh</small>', sub: L('បញ្ជូន + ចែកចាយ', 'transmission + distribution'), badge: UI.status(tot === null ? 'missing' : 'doc') })}
          ${UI.kpi({ status: UI.monthLabel(m), label: i18n.t('tl'), value: UI.noData(), sub: L('ឯកសារមិនបែងចែក TL', 'no document gives TL') })}
          ${UI.kpi({ status: UI.monthLabel(m), label: i18n.t('ntl'), value: UI.noData(), sub: L('ឯកសារមិនបែងចែក NTL', 'no document gives NTL') })}
          ${UI.kpi({ status: UI.monthLabel(m), label: L('ការចុះពិនិត្យរួច', 'Inspections done'), value: done.length + ' <small>/ ' + insp.length + '</small>', sub: 'TL ' + cnt('TL') + ' · NTL ' + cnt('NTL') })}
        </div>` +
        UI.card({ title: i18n.t('pg_bal_tlntl') + ' · ' + UI.monthLabel(m), sub: L('សាខាញែក TL ពី NTL ដោយចុះពិនិត្យទីតាំង (កំណត់ហេតុ ១៩-១១-២០២៦)', 'The branch separates TL from NTL on site (minutes 19-11-2026)'), cls: 'mb-md',
          body: UI.table([{ label: 'Loss' }, { label: L('Loss សរុប (MWh)', 'Total loss (MWh)'), align: 'r' }, { label: '%', align: 'r' },
            { label: 'TL', align: 'r' }, { label: 'NTL', align: 'r' }, { label: i18n.t('status') }], [
            row(i18n.t('nm_l1'), t.l1), row(i18n.t('nm_l2'), t.l2), row(i18n.t('dash_kpi_dst'), t.dst),
          ], { foot: [i18n.t('total'), tot === null ? UI.noData() : G(tot), '', '', '', ''] }) }) +
        UI.card({ title: L('លទ្ធផលការចុះពិនិត្យ តាមប្រភេទមូលហេតុ', 'Inspection results by kind of cause'), sub: L('ការចុះពិនិត្យដែលពិនិត្យរួច ឬបិទ ក្នុង ELMS', 'Inspections marked done or closed in ELMS'),
          body: UI.table([{ label: L('ប្រភេទ', 'Kind') }, { label: L('ចំនួន', 'Count'), align: 'r' }, { label: 'kWh', align: 'r' }], iRows) +
            (done.length ? '' : `<div class="note-line">${L('មិនទាន់មានការចុះពិនិត្យរួច · កត់ត្រាលទ្ធផលនៅទំព័រ «ការចុះពិនិត្យ»', 'No inspection done yet · record results on the Inspections page')}</div>`) }),
    };
  }

  return { mount, unmount() {}, tlntl };
})();
