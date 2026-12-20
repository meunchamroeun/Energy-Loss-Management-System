'use strict';
/* ═══════════════════════════════════════════════════════════
   Loss Reports — one page for the three departments.
   Segmented control: Generation | Transmission | Distribution | All levels.
   A department sees its own view plus All levels; management, the loss
   office and administrators see every view (Access.reportViews).
   Every figure comes from the same services as the other pages.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  rv_gen:        { en: 'Generation',                     km: 'ផលិតកម្ម' },
  rv_trn:        { en: 'Transmission',                   km: 'បញ្ជូន' },
  rv_dst:        { en: 'Distribution',                   km: 'ចែកចាយ' },
  rv_all:        { en: 'All-level summary',              km: 'សង្ខេបគ្រប់កម្រិត' },
  rp_sub:        { en: 'By department, with the five-level summary', km: 'តាមនាយកដ្ឋាន និងសង្ខេប ៥ កម្រិត' },
  rp_gen_title:  { en: 'Energy out by plant',            km: 'ថាមពលចេញតាមរោងចក្រ' },
  rp_gen_rank:   { en: 'Plants by energy out',       km: 'រោងចក្រតាមថាមពលចេញ' },
  rp_dst_prov:   { en: 'Loss by province against the 2026 plan', km: 'Loss តាមខេត្ត ធៀបផែនការ ២០២៦' },
  rp_dst_cab:    { en: 'Top cabins by loss kWh',         km: 'កាប៊ីន Loss kWh ខ្ពស់បំផុត' },
  rp_all_title:  { en: 'Energy balance · plant to customer', km: 'តុល្យភាពថាមពល · ពីរោងចក្រដល់អតិថិជន' },
  rp_all_sub:    { en: 'Energy at each metering point, as exported', km: 'ថាមពលនៅចំណុចវាស់នីមួយៗ ដូចឯកសារនាំចេញ' },
  rp_all_note:   { en: 'Pilot levels L3–L5 cover only the pilot feeders and EDC CHECK cabins, a different scope from total distribution loss.', km: 'កម្រិតសាកល្បង L3–L5 គ្របតែ ទ្វារចរន្ត សាកល្បង និងកាប៊ីន EDC CHECK ប៉ុណ្ណោះ វិសាលភាពខុសពី Loss ចែកចាយសរុប។' },
  rp_phys_inj:   { en: 'Physical injection',             km: 'ថាមពលចាក់ចូលបណ្តាញ' },
  rp_sold:       { en: 'Sold to customers',              km: 'លក់ឱ្យអតិថិជន' },
});

const ReportsScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _view = null, _for = null;
  const ORDER = ['gen', 'trn', 'dst', 'all'];

  function mount() {
    const views = Access.reportViews();
    const me = Access.me();
    /* a department opens on its own view */
    if (_for !== (me && me.login) || !views.includes(_view)) { _for = me && me.login; _view = views[0]; }
    const body = { gen: _gen, trn: _trn, dst: _dst, all: _all }[_view]();
    const $c = document.getElementById('content');
    /* Excel / PDF / CSV: from the Export menu of the filter bar only */
    const actions = body.actions || '';
    $c.innerHTML = UI.pageHeader({ title: i18n.t('pg_trn_report'), sub: views.length === 1 ? UI.deptLabel(views[0]) : i18n.t('rp_sub'), actions, ytd: _view === 'trn' }) + body.html;
    $c.querySelector('.filter-controls').insertAdjacentHTML('afterbegin',
      views.length < 2 ? '' : `<div class="view-switcher">${ORDER.filter(v => views.includes(v)).map(v => `<button class="view-btn${v === _view ? ' active' : ''}" data-rv="${v}">${i18n.t('rv_' + v)}</button>`).join('')}</div>`);
    $c.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { _view = b.dataset.rv; Router.reload(); });
    const exportReport = kind => {
      if (kind !== 'xls' && kind !== 'pdf') return false;
      if (!Access.reportViews().includes(_view)) return true;
      const report = LossReportExport.build(_view, DataService.getMonth());
      if (kind === 'xls') LossReportExport.workbook(report);
      else LossReportExport.pdf(report);
      return true;
    };
    UI.bindPage($c, { onExport: exportReport });
    if (body.bind) body.bind($c);
    $c.querySelector('#rp-pdf')?.remove();
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  const att = (items) => `<div class="card" style="flex:1;"><div class="card-header"><div class="card-title">${UI.icon('alert-triangle')} ${i18n.t('att_title')}</div><span class="badge ${items.length ? 'badge-error' : 'badge-success'}">${items.length}</span></div><div>${UI.attention(items)}</div></div>`;
  const row = (left, right) => `<div class="fl-main-grid elms-main-row" style="margin-bottom:var(--space-md);">${left}<div style="display:flex;flex-direction:column;gap:var(--space-md);min-width:0;">${right}</div></div>`;
  const rankCard = (title, sub, rows) => `<div class="card"><div class="card-header"><div><div class="card-title">${title}</div><div class="card-subtitle">${sub}</div></div></div><div style="padding:4px 0;">${UI.rankRows(rows)}</div></div>`;

  /* ═══ Generation ═════════════════════════════════════ */
  function _gen() {
    const m = DataService.getMonth();
    const rows = DataService.genEnergy(m);
    const energy = list => {
      const v = DataService.dispatchTotal(list);
      return v == null ? UI.noData() : UI.mwh(v) + ' <small>MWh</small>';
    };
    const plants = rows.filter(r => !r.agg);
    const mb = DataService.mainBackup(m);
    const ho = GenerationScreen.handover(m);
    const max = Math.max(...plants.map(r => r.phys || 0));
    const rank = plants.filter(r => r.phys !== null).sort((a, c) => c.phys - a.phys).slice(0, 10)
      .map(r => ({ id: r.code, sub: `${i18n.t(r.type)} · ${r.direct ? '22 kV' : r.kv}`, val: UI.mwh(r.phys, 1), bar: Math.max(0, r.phys) / (max || 1) * 100, color: 'var(--c-primary)', right: i18n.t('st_' + r.status) }));
    const items = mb.filter(r => r.state === 'mb_state_open').map(r => ({ id: `${r.plant} · ${r.pair}`, val: UI.num(r.diff, 2) + '%', sub: L('Main ធៀប Backup លើស 0.4%', 'Main vs Backup above 0.4%'), sev: 'error' }))
      .concat(plants.filter(r => r.status === 'estimated' || r.status === 'missing').map(r => ({ id: r.code, val: i18n.t('st_' + r.status), sub: i18n.t('pg_gen_out'), sev: 'warning' })));
    const gs = r => { const g = GenerationScreen.gsCheck(r, m); return r.direct ? i18n.t('direct_supply') : g ? `${UI.num(-g.pct, 2)}% <span class="badge ${g.over ? 'badge-warning' : 'badge-success'}" style="font-size:0.625rem;padding:1px 6px;">${i18n.t(g.over ? 'gs_over' : 'gs_ok')}</span>` : '—'; };
    const name = r => UI.esc(r.name);
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="rg-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch'), value: energy(rows), sub: UI.monthLabel(m) })}
          ${UI.kpi({ icon: 'activity', label: 'EDC', value: energy(rows.filter(r => r.owner === 'EDC')) })}
          ${UI.kpi({ icon: 'split', label: 'IPPs', value: energy(rows.filter(r => r.owner === 'IPPs')) })}
          ${UI.kpi({ icon: 'check-circle', label: L('ប្រភពមានទិន្នន័យ', 'Sources with data'), value: plants.filter(r => r.phys != null).length + ' / ' + plants.length, sub: L('«-» ក្នុងរបាយការណ៍', '«-» in the report') + ': ' + plants.filter(r => r.phys == null).length })}
        </div>` +
        row(rankCard(UI.icon('zap') + ' ' + i18n.t('rp_gen_rank'), 'MWh · ' + UI.monthLabel(m) + ' · ' + L('១០ ខ្ពស់បំផុត', 'top 10'), rank), att(items)) +
        UI.card({ title: i18n.t('rp_gen_title') + ' · ' + UI.monthLabel(m), sub: L('ថាមពលបញ្ចេញសុទ្ធតាមរោងចក្រ', 'Net dispatch by plant'),
          body: UI.table([{ label: i18n.t('plant') }, { label: i18n.t('plant_type') }, { label: i18n.t('voltage') }, { label: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch') + ' (kWh)', align: 'r' }, { label: i18n.t('out_billable') + ' (kWh)', align: 'r' }, { label: i18n.t('gs_check'), align: 'r' }, { label: i18n.t('status') }],
            rows.map(r => ({ cls: r.agg ? 'row-agg' : '', cells: [name(r), UI.esc(r.kind), UI.esc(r.kv), r.phys === null ? UI.noData() : UI.kwh(r.phys), r.billable === null ? '—' : UI.kwh(r.billable), r.agg ? '' : gs(r), UI.status(r.status)] })),
            { foot: [i18n.t('total'), '', '', UI.kwh(DataService.dispatchTotal(rows)), '—', '', ''] }), cls: 'mb-md' }) +
        GenerationScreen.planActualCard('rg-plan'),
      bind($c) {
        GenerationScreen.drawPlanActual($c.querySelector('#rg-plan'));
        $c.querySelector('#rg-csv').onclick = () => ExportService.csv('ELMS_generation_report_' + m, ['Plant', 'Type', 'Voltage', 'Net dispatch kWh', 'Billable kWh', 'Data status'],
          rows.map(r => [r.name, r.kind, r.kv, r.phys ?? '', r.billable ?? '', r.status]));
      },
    };
  }

  /* ═══ Transmission: the current report (consolidated and per substation) ═══ */
  function _trn() {
    const m = DataService.getMonth();
    /* the month, or January to the month («ពីដើមឆ្នាំ»): TrnPeriod */
    const b = TrnPeriod.balance(m);
    const body = TransmissionScreen.report();
    const segs = TrnPeriod.lineLoss(m).filter(s => !s.agg && s.pct !== null && (!s.doc || s.send >= 1e6)).sort((a, c) => c.pct - a.pct).slice(0, 10);
    const docM = TrnData.isDoc(TrnPeriod.months(m)[0]), per = TrnPeriod.label(m);
    const rd = TrnData.readings(m), ok = rd.filter(r => r.complete).length;
    body.html = `<div class="kpi-grid">
        ${UI.kpi({ icon: 'activity', status: per, label: i18n.t('nm_l1'), value: UI.num(b.l1.pct, 2) + '%', sub: UI.mwh(b.l1.kwh, 2) + ' MWh', badge: UI.status(b.l1.status) })}
        ${UI.kpi({ icon: 'activity', status: per, label: i18n.t('nm_l2'), value: UI.num(b.l2.pct, 2) + '%', sub: UI.mwh(b.l2.kwh, 2) + ' MWh', badge: UI.status(b.l2.status) })}
        ${UI.kpi({ icon: 'layers', status: per, label: L('Loss បញ្ជូន', 'Transmission loss'), value: UI.num(b.trn.pct, 2) + '%', sub: UI.mwh(b.trn.kwh, 2) + ' MWh' })}
        ${docM ? UI.kpi({ icon: 'zap', status: per, label: i18n.t('energy_in'), value: UI.mwh(b.aTrn, 0) + ' MWh', sub: L('ថាមពលលក់ ', 'Sold ') + UI.mwh(b.aTrn - b.trn.kwh, 0) + ' MWh' })
          : UI.kpi({ icon: 'check-circle', label: L('GS អំណានគ្រប់', 'GS with all readings'), value: `${ok}/${rd.length}`, sub: L('ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០', 'cut-off 24:00'), tone: ok === rd.length ? 'ok' : 'warn' })}
      </div>` +
      row(rankCard(UI.icon('activity') + ' ' + i18n.t('mt_lines'), i18n.t('mt_lines_sub'),
        segs.map(s => ({ id: s.doc ? s.name : 'Line ' + s.id, sub: s.doc ? `CB ${[...new Set(String(s.id).split(/[,\s]+/).filter(Boolean))].join(', ')} · ${s.kv} kV` : `${s.from} → ${s.to} · ${s.kv} kV`, val: UI.num(s.pct, 2) + '%', bar: s.pct / 5 * 100, color: s.pct >= 3 ? '#EF4444' : s.pct >= 2 ? '#F59E0B' : '#10B981', right: UI.num(s.loss / 1e3) + ' MWh' }))), ModuleTop.trnAttentionCard(m)) +
      body.html;
    const bindReport = body.bind;
    body.bind = root => {
      bindReport?.(root);
      root.querySelectorAll('.elms-main-row .fl-crit-item[data-detail]').forEach(el => {
        RecordDetails.bind(el, () => ModuleTop.trnDetail(el.dataset.detail, m, el));
      });
    };
    return body;
  }

  /* ═══ Distribution: figures of the Loss Office letter LBP 09-2026 (DstLbp), same as the dashboard and /report/dst-lbp ═══ */
  /* cabins with abnormal loss, from the data in use: Loss = (EDC Check − Oone Billing) ÷ EDC Check;
     the cause is the one recorded in Distribution › Inspections (ការចុះពិនិត្យ), never typed here */
  function cabinCard(T) {
    const title = L('កាប៊ីនបាត់បង់ខុសប្រក្រតី', 'Cabins with abnormal loss');
    const B = typeof DstBilling !== 'undefined' ? DstBilling : null;
    if (!B || !B.hasData()) return UI.card({ title, sub: L('មិនមានទិន្នន័យ', 'No data'), cls: 'mb-md' });
    const m = B.lossMonth();
    const FLAG = { needs_review: L('Mapping កាប៊ីនមិនទាន់បញ្ជាក់', 'cabin mapping not confirmed'), unknown_side: L('មិនទាន់ដឹងខាងវាស់ MV/LV', 'meter side MV/LV unknown'), no_meter: L('អតិថិជនខ្លះគ្មាននាឡិកាស្ទង់', 'some customers have no meter'),
      partial_billing: L('Billing មិនគ្រប់', 'partial Billing'), period_mismatch: L('រយៈពេលអំណានមិនត្រូវ', 'reading periods differ'), duplicate: L('អំណានស្ទួន', 'duplicate reading'), ambiguous_placement: L('ទីតាំងអតិថិជនមិនច្បាស់', 'customer placement unclear') };
    const insp = DstMaster.list('insp');
    const why = (code, r) => {
      const x = insp.filter(i => i.cabin === code && i.month === m).pop();
      if (x) { const c = DstMaster.cause(x.cause); return (c ? i18n.L(c[2], c[3]) : '') + (x.detail ? ' · ' + x.detail : '') + ' <span class="muted-sm">(' + UI.esc(DstMaster.lab(DstMaster.INSP_STATUS, x.status)) + ')</span>'; }
      const fl = r.flags.filter(f => FLAG[f]);
      if (fl.length) return '<span class="muted-sm">' + UI.esc(L('មិនទាន់ចុះពិនិត្យ · ត្រូវផ្ទៀងផ្ទាត់៖ ', 'Not inspected yet · check: ') + fl.map(f => FLAG[f]).join(', ')) + '</span>';
      return '<span class="muted-sm">' + UI.esc(L('មិនទាន់ចុះពិនិត្យ', 'Not inspected yet')) + '</span>';
    };
    /* only comparable cabins (mapping, meter side and period confirmed) enter the report; a provisional difference
       (EDC Check and Billing exist but are not confirmed) is only counted, never listed (billing-integration-study.md) */
    const all = B.compareLoss({ month: m }), has = all.filter(r => r.comparable), prov = all.filter(r => !r.comparable && r.difference !== null);
    const rows = has.filter(r => r.pct > T.pct || r.pct < 0).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
    const rest = L('កាប៊ីន ', 'Cabins: ') + has.length + ' / ' + all.length + L(' ផ្ទៀងផ្ទាត់រួច អាចគណនា Loss បាន', ' verified, loss can be worked out') +
      ' · ' + prov.length + L(' កាប៊ីនមានតែភាពខុសគ្នាបណ្តោះអាសន្ន (Mapping ខាងវាស់ ឬវគ្គមិនទាន់បញ្ជាក់) មិនដាក់ក្នុងរបាយការណ៍', ' cabins have only a provisional difference (mapping, meter side or period not confirmed) and stay out of the report') +
      ' · ' + L('កាប៊ីនផ្សេង មិនទាន់មានទិន្នន័យសម្រាប់គណនា', 'the others have no data to compute');
    return UI.card({ title: title + ' · ' + UI.monthLabel(m),
      sub: L('(EDC Check − Billing) ÷ EDC Check · លើស ', '(EDC Check − Billing) ÷ EDC Check · above ') + T.pct + L('% ឬអវិជ្ជមាន · មូលហេតុពី «ការចុះពិនិត្យ»', '% or negative · cause from «Inspections»'),
      body: rows.length ? UI.table([{ label: L('កាប៊ីន', 'Cabin') }, { label: 'EDC Check kWh', align: 'r' }, { label: 'Billing kWh', align: 'r' }, { label: 'Loss %', align: 'r' }, { label: 'Loss kWh', align: 'r' }, { label: L('មូលហេតុ', 'Cause') }],
        rows.map(r => [`<strong>${UI.esc(r.cabin.code)}</strong>`, r.check === null ? '—' : UI.num(r.check), r.billed === null ? '—' : UI.num(r.billed),
          UI.lossPct(r.pct, { warn: T.pct, crit: T.pct * 2 }), UI.num(r.loss), why(r.cabin.code, r)])) + `<div class="muted-sm" style="margin-top:8px">${UI.esc(rest)}</div>`
        : `<div class="text-muted">${L('គ្មានកាប៊ីនលើសកម្រិត', 'No cabin over the limit')} · ${UI.esc(rest)}</div>`, cls: 'mb-md' });
  }

  function _dst() {
    const m = DataService.getMonth();
    const lm = DstLbp.clamp(m), y = +lm.slice(0, 4), mi = +lm.slice(5) - 1, late = lm !== m;
    const one = DstLbp.month('edc', y, mi), acc = DstLbp.span('edc', y, 0, mi);
    const planOf = ab => { const x = DstData.PROVINCES.find(q => q.ab === ab); return x ? x.plan : null; };
    const edcPlan = SetupData.plans().edc;
    /* each province: accumulated % from January, plan, and the months of the year with a negative loss */
    const P = DstLbp.provinces().map(u => { const a = DstLbp.span(u.id, y, 0, mi), e = DstLbp.year(u.id, y) || { d: [], s: [] };
      const neg = e.d.slice(0, mi + 1).filter((d, k) => Number.isFinite(d) && Number.isFinite(e.s[k]) && d - e.s[k] < 0).length;
      return { km: u.km, en: u.en, ab: u.ab, pct: a ? a.pct : null, plan: planOf(u.ab), neg }; }).filter(p => p.pct !== null).sort((a, c) => c.pct - a.pct);
    const T = DstData.THRESHOLD;
    const over = P.filter(p => p.plan !== null && p.pct > p.plan).length;
    const span = L(`មករា–${UI.monthLabel(lm)}`, `Jan–${UI.monthLabel(lm)}`);
    const items = P.filter(p => p.neg || p.pct < 0).map(p => ({ id: i18n.L(p.km, p.en), val: i18n.t('mt_neg_months', { n: p.neg }), sub: p.pct.toFixed(2) + '% · ' + L('ផែនការ', 'plan') + ' ' + (p.plan === null ? '—' : p.plan.toFixed(2) + '%'), sev: p.pct < 0 ? 'error' : 'warning' }));
    const col = p => p.pct < 0 ? '#3B82F6' : p.plan !== null && p.pct > p.plan ? '#EF4444' : p.plan !== null && p.pct > p.plan * 0.8 ? '#F59E0B' : '#10B981';
    const src = `<div class="note-box mb-md">${L(`ប្រភព៖ ${DstLbp.SOURCE} (ការិយាល័យគ្រប់គ្រងការបាត់បង់) · មានតួលេខ មករា ២០២៤ – ${UI.monthLabel(DstLbp.LAST)}`, `Source: ${DstLbp.SOURCE} (Loss Management Office) · figures Jan 2024 – ${UI.monthLabel(DstLbp.LAST)}`)}${late ? L(` · ${UI.monthLabel(m)} មិនទាន់មានតួលេខ បង្ហាញ ${UI.monthLabel(lm)}`, ` · ${UI.monthLabel(m)} has no figures yet; ${UI.monthLabel(lm)} is shown`) : ''}</div>`;
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="rd-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'activity', label: L('Loss EDC', 'EDC loss') + ' · ' + UI.monthLabel(lm), value: one ? UI.num(one.pct, 2) + '%' : UI.noData(), sub: L('ប្រចាំខែ', 'month') })}
          ${UI.kpi({ icon: 'layers', label: L('Loss EDC បង្គរ', 'EDC loss, accumulated'), value: acc ? UI.num(acc.pct, 2) + '%' : UI.noData(), sub: span + ' · ' + L('ផែនការ', 'plan') + ' ' + edcPlan.toFixed(2) + '%', tone: acc && acc.pct > edcPlan ? 'warn' : 'ok' })}
          ${UI.kpi({ icon: 'trend-down', label: L('ខេត្តលើសផែនការ', 'Provinces above plan'), value: `${over}/${P.length}`, sub: span, tone: over ? 'warn' : 'ok' })}
          ${UI.kpi({ icon: 'alert-triangle', label: L('ខេត្តមានខែអវិជ្ជមាន', 'Provinces with negative months'), value: P.filter(p => p.neg).length, sub: span })}
        </div>` +
        row(rankCard(UI.icon('trend-down') + ' ' + i18n.t('rp_dst_prov'), span + ' · ' + L('% បង្គរ ធៀបផែនការ', 'accumulated % against plan'),
          P.map(p => ({ id: i18n.L(p.km, p.en), sub: L('ផែនការ', 'plan') + ' ' + (p.plan === null ? '—' : p.plan.toFixed(2) + '%'), val: p.pct.toFixed(2) + '%', bar: p.plan ? Math.abs(p.pct) / p.plan * 100 : 0, color: col(p), right: i18n.t('mt_neg_months', { n: p.neg }) }))).replace('class="card"', 'class="card mt-rank-names"'), att(items)) +
        cabinCard(T),
      bind($c) {
        $c.querySelector('#rd-csv').onclick = () => ExportService.csv('ELMS_distribution_report_' + lm, ['Province', 'Plan %', 'Accumulated % ' + span, 'Negative months'],
          P.map(p => [p.en, p.plan, +p.pct.toFixed(2), p.neg]));
      },
    };
  }

  /* ═══ All levels: the Dashboard figures ═════════════ */
  function _all() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    return {
      html: `<div class="kpi-grid">
          ${UI.kpi({ icon: 'zap', label: i18n.t('nm_a'), value: UI.mwh(b.A) + ' <small>MWh</small>', sub: i18n.t('direct_supply') + ' ' + UI.mwh(b.direct, 1) + ' MWh' })}
          ${UI.kpi({ icon: 'activity', label: i18n.t('nm_l1'), value: UI.num(b.l1.pct, 2) + '%', sub: UI.mwh(b.l1.kwh, 2) + ' MWh', badge: UI.status(b.l1.status) })}
          ${UI.kpi({ icon: 'activity', label: i18n.t('nm_l2'), value: UI.num(b.l2.pct, 2) + '%', sub: UI.mwh(b.l2.kwh, 2) + ' MWh', badge: UI.status(b.l2.status) })}
          ${UI.kpi({ icon: 'layers', label: i18n.t('dash_kpi_dst'), value: b.dst.pct === null ? UI.noData() : UI.num(b.dst.pct, 2) + '%', sub: b.dst.sold === null ? i18n.t('dash_dst_missing') : i18n.t('rp_sold') + ' ' + UI.mwh(b.dst.sold, 1) + ' MWh', badge: UI.status(b.dst.status) })}
        </div>` +
        /* report layout: loss by level first (the result), then the energy balance it comes from; both are in the export */
        UI.card({ title: UI.icon('layers') + ' ' + i18n.t('dash_levels'), sub: UI.monthLabel(m), right: UI.statusLegend(),
          body: DashboardScreen.levelsTable(b) + `<div class="note-box" style="margin-top:10px">${i18n.t('rp_all_note')}</div>`, cls: 'mb-md' }) +
        UI.card({ title: UI.icon('zap') + ' ' + i18n.t('rp_all_title'), sub: i18n.t('rp_all_sub') + ' · ' + UI.monthLabel(m),
          body: UI.table([{ label: L('ចំណុច', 'Point') }, { label: L('ធាតុ', 'Item') }, { label: 'MWh', align: 'r' }],
            [['A', i18n.t('nm_a'), b.A], ['A (DS)', i18n.t('direct_supply'), b.direct], ['B', i18n.t('node_b'), b.B], ['C + D', i18n.t('customers'), b.CD],
              ['E', i18n.t('node_e'), b.E], ['', i18n.t('rp_sold'), b.dst.sold]]
              .map(([pt, item, kwh]) => [pt ? `<strong>${pt}</strong>` : '', item, kwh === null || kwh === undefined ? UI.noData() : UI.mwh(kwh, 2)])), cls: 'mb-md' }),
    };
  }

  return { mount, unmount() {} };
})();

/* ═══════════════════════════════════════════════════════════
   Generation reports — sub-pages of «Loss Reports» in the sidebar.
   Each page shows the Generation Department's paper form as it is
   printed (GenForms), and exports it to CSV, Excel and PDF.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  rp_gen_monthly_sub:  { en: 'Production, net dispatch and fuel, in the Generation Department form', km: 'ថាមពលផលិត ថាមពលបញ្ចេញ និងប្រេងឥន្ធនៈ តាមទម្រង់របស់នាយកដ្ឋានផលិតកម្ម' },
  rp_gen_meters_sub:   { en: 'Meters by plant and brand, in the Generation Department form', km: 'ចំនួននាឡិកាស្ទង់តាមរោងចក្រ និងម៉ាក តាមទម្រង់របស់នាយកដ្ឋានផលិតកម្ម' },
  rp_gen_register_sub: { en: 'Each plant meter: meter ID, brand, model and communication', km: 'នាឡិកាស្ទង់នីមួយៗ៖ លេខសម្គាល់ ម៉ាក ម៉ូដែល និងការតភ្ជាប់' },
  rp_gf_tab1:          { en: 'Production and import', km: 'ថាមពលផលិត និងនាំចូល' },
  rp_gf_tab2:          { en: 'Net dispatch by month', km: 'ថាមពលបញ្ចេញសុទ្ធតាមខែ' },
  rp_gf_tab7:          { en: 'Fuel', km: 'ប្រេងឥន្ធនៈ' },
  pg_rep_trn_monthly:  { en: 'Monthly transmission loss report', km: 'របាយការណ៍ថាមពលបាត់បង់ប្រចាំខែ' },
  pg_rep_trn_cover:    { en: 'Cover letter', km: 'លិខិតជូន' },
  pg_rep_trn_graph:    { en: 'Energy transmitted', km: 'ក្រាបថាមពលបញ្ជូន' },
  pg_rep_trn_compare:  { en: 'Year comparison', km: 'ប្រៀបធៀបឆ្នាំ' },
  pg_rep_trn_aux:   { en: 'Auxiliary usage', km: 'ការប្រើប្រាស់ផ្ទាល់តាម GS' },
  pg_rep_trn_concept:   { en: 'Loss calculation', km: 'គោលការណ៍គណនា Loss' },
  pg_rep_trn_border:   { en: 'Border lines', km: 'ខ្សែព្រំដែន' },
  pg_rep_trn_src:      { en: 'Sources', km: 'ប្រភព' },
  pg_rep_trn_gs:       { en: 'By GS', km: 'តាម GS' },
  pg_rep_trn_lines:    { en: 'Transmission lines', km: 'ខ្សែបញ្ជូន' },
  pg_rep_trn_busbar:   { en: 'Busbar and transformers', km: 'Bus Bar និងត្រង់ស្វូ' },
  pg_rep_trn_system:   { en: 'Monthly loss', km: 'Loss ប្រចាំខែ' },
  pg_rep_trn_readings: { en: 'Energy reading sheet', km: 'តារាងសម្រង់ថាមពល' },
  rp_trn_readings_sub: { en: 'Month-end readings of every meter in a GS, with the energy of each register', km: 'លេខអំណានចុងខែ នៃនាឡិកាស្ទង់នីមួយៗក្នុង GS និងថាមពលតាម Register' },
  pg_rep_trn_meters:   { en: 'GS meter summary', km: 'ចំនួននាឡិកាស្ទង់តាម GS' },
  pg_rep_trn_register: { en: 'GS meter details', km: 'ព័ត៌មានលម្អិតនាឡិកាស្ទង់ GS' },
  rp_trn_monthly_sub:  { en: 'Energy and loss of the national transmission system, in the Transmission Department form', km: 'ថាមពល និងការបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ តាមទម្រង់របស់នាយកដ្ឋានបញ្ជូន' },
  rp_trn_meters_sub:   { en: 'Meters by site and brand, Main and Backup', km: 'ចំនួននាឡិកាស្ទង់តាមទីតាំង និងម៉ាក Main និង Backup' },
  rp_trn_register_sub: { en: 'Each bay and its meters: CT, VT, meter ID, brand and class, as in «All GS METER»', km: 'ទ្វារចរន្ត និងនាឡិកាស្ទង់នីមួយៗ៖ CT VT អត្តលេខ ម៉ាក និងកម្រិតលម្អៀង តាម «All GS METER»' },
  /* Distribution Department and Loss Management Office forms (DstForms) */
  rp_lbp_group: { en: 'LBP reports', km: 'របាយការណ៍ LBP' },
  pg_rep_dst_lbp: { en: 'Monthly summary', km: 'របាយការណ៍សរុបប្រចាំខែ' },
  pg_rep_dst_edc: { en: 'EDC loss history', km: 'ប្រវត្តិបាត់បង់ EDC' },
  pg_rep_dst_pp: { en: 'Phnom Penh loss history', km: 'ប្រវត្តិបាត់បង់ភ្នំពេញ' },
  pg_rep_dst_p15: { en: '15 provinces summary', km: 'របាយការណ៍សរុប ១៥ ខេត្ត' },
  pg_rep_dst_trend: { en: 'Province and branch history', km: 'ប្រវត្តិតាមខេត្ត និងសាខា' },
  pg_rep_dst_cabin:    { en: 'Cabin: Bill vs EDC Check', km: 'កាប៊ីន៖ Bill ធៀប EDC Check' },
  pg_rep_dst_inspect:  { en: 'Cabins to inspect (letter)', km: 'លិខិតស្នើពិនិត្យកាប៊ីន' },
  rp_dst_lbp_sub:      { en: 'Monthly letter of the Loss Management Office: dispatch, sales and loss % by unit against the yearly plan', km: 'លិខិតប្រចាំខែរបស់ការិយាល័យគ្រប់គ្រងការបាត់បង់៖ ថាមពលចែកចាយ លក់ និង % បាត់បង់តាមអង្គភាព ធៀបផែនការឆ្នាំ' },
  rp_dst_trend_sub:    { en: 'One unit by month: Budget, dispatch, sales, loss and accumulated %', km: 'អង្គភាពមួយតាមខែ៖ Budget ចែកចាយ លក់ បាត់បង់ និង % បង្គរ' },
  rp_dst_cabin_sub:    { en: 'Twelve months of Bill (sales) and EDC Check on one cabin', km: 'ការប្រើប្រាស់ ១២ខែ របស់ Bill និង EDC Check លើកាប៊ីនមួយ' },
  rp_dst_inspect_sub:  { en: 'Cabins with abnormal loss and their cause, in the letter form', km: 'កាប៊ីនបាត់បង់ខុសប្រក្រតី និងមូលហេតុ តាមទម្រង់លិខិត' },
});

const GenReportSheetsScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  const monthlySheets = { '/report/gen-monthly': 'tab1', '/report/gen-dispatch': 'tab2', '/report/gen-fuel': 'tab7' };
  const _f = {};   /* filters per page: q, src, type, brand */
  const PAGES = {
    '/report/gen-monthly':  { label: 'pg_rep_gen_monthly',  sub: 'rp_gen_monthly_sub',  file: 'ELMS_Monthly_Production', filters: ['src', 'type'] },
    '/report/gen-meters':   { label: 'pg_rep_gen_meters',   sub: 'rp_gen_meters_sub',   file: 'ELMS_Plant_Meter_Summary', filters: ['type', 'brand'] },
    '/report/gen-register': { label: 'pg_rep_gen_register', sub: 'rp_gen_register_sub', file: 'ELMS_Plant_Meter_Details', filters: ['type', 'brand'] },
    /* Transmission Department forms (TrnForms), same page model */
    '/report/trn-cover':    { label: 'pg_rep_trn_cover',    sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'cover', search: false },
    '/report/trn-graph':    { label: 'pg_rep_trn_graph',    sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'graph', search: false },
    '/report/trn-compare':  { label: 'pg_rep_trn_compare',  sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'compare', search: false },
    '/report/trn-aux':   { label: 'pg_rep_trn_aux',   sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: ['gs'], trn: true, part: 'aux' },
    '/report/trn-concept':   { label: 'pg_rep_trn_concept',   sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'concept', search: false },
    '/report/trn-border':   { label: 'pg_rep_trn_border',   sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'border', search: false },
    '/report/trn-src':      { label: 'pg_rep_trn_src',      sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'src' },
    '/report/trn-gs':       { label: 'pg_rep_trn_gs',       sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: ['gs'], trn: true, part: 'gs' },
    '/report/trn-lines':    { label: 'pg_rep_trn_lines',    sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: ['voltage'], trn: true, part: 'lines' },
    '/report/trn-busbar':   { label: 'pg_rep_trn_busbar',   sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: ['gs'], trn: true, part: 'gsloss' },
    '/report/trn-system':   { label: 'pg_rep_trn_system',   sub: 'rp_trn_monthly_sub',  file: 'ELMS_Transmission_Loss', filters: [], trn: true, part: 'monthly', search: false },
    '/report/trn-readings': { label: 'pg_rep_trn_readings', sub: 'rp_trn_readings_sub', file: 'ELMS_GS_Energy_Readings', filters: ['site'], trn: true },
    '/report/trn-meters':   { label: 'pg_rep_trn_meters',   sub: 'rp_trn_meters_sub',   file: 'ELMS_GS_Meter_Summary', filters: ['stype', 'tbrand'], trn: true },
    '/report/trn-register': { label: 'pg_rep_trn_register', sub: 'rp_trn_register_sub', file: 'ELMS_GS_Meter_Details', filters: ['stype', 'tbrand'], trn: true },
    /* Distribution Department and Loss Management Office forms (DstForms), from LBP 09-2026, P548/K022 and letter 1442 */
    '/report/dst-lbp':     { label: 'pg_rep_dst_lbp',     sub: 'rp_dst_lbp_sub',     file: 'ELMS_Distribution_Loss', filters: [], dst: true },
    '/report/dst-edc': { label: 'pg_rep_dst_edc', sub: 'rp_dst_trend_sub', file: 'ELMS_LBP_EDC', filters: [], dst: true },
    '/report/dst-pp': { label: 'pg_rep_dst_pp', sub: 'rp_dst_trend_sub', file: 'ELMS_LBP_PP', filters: [], dst: true },
    '/report/dst-p15': { label: 'pg_rep_dst_p15', sub: 'rp_dst_lbp_sub', file: 'ELMS_LBP_P15', filters: [], dst: true },
    '/report/dst-trend':   { label: 'pg_rep_dst_trend',   sub: 'rp_dst_trend_sub',   file: 'ELMS_Distribution_Loss_History', filters: ['dunit'], dst: true },
    '/report/dst-cabin':   { label: 'pg_rep_dst_cabin',   sub: 'rp_dst_cabin_sub',   file: 'ELMS_Cabin_Bill_vs_Check', filters: ['cabin'], dst: true },
    '/report/dst-inspect': { label: 'pg_rep_dst_inspect', sub: 'rp_dst_inspect_sub', file: 'ELMS_Cabin_Inspection', filters: ['iunit'], dst: true },
  };

  function sheetsFor(path, m, f) {
    if (PAGES[path] && PAGES[path].part) return TrnForms.monthlySheets(m, f, PAGES[path].part);
    if (path === '/report/trn-readings') return [TrnForms.readings(m, f)];
    if (path === '/report/trn-meters') return [TrnForms.meterSummary(m, f)];
    if (path === '/report/trn-register') return [TrnForms.meterRegister(m, f)];
    if (path === '/report/dst-lbp') return [DstForms.lbp(m, f)];
    if (path === '/report/dst-edc') return [DstForms.trend(m, { dunit: 'edc', q: f.q })];
    if (path === '/report/dst-pp') return [DstForms.trend(m, { dunit: 'pp', q: f.q })];
    if (path === '/report/dst-p15') return [DstForms.lbp(m, { provinces: true, q: f.q })];
    if (path === '/report/dst-trend') return [DstForms.trend(m, f)];
    if (path === '/report/dst-cabin') return [DstForms.cabin(m, f)];
    if (path === '/report/dst-inspect') return [DstForms.inspect(m, f)];
    if (path === '/report/gen-meters') return [GenForms.meterSummary(m, f)];
    if (path === '/report/gen-register') return [GenForms.meterRegister(m, f)];
    return [GenForms.tab1(m, f), GenForms.tab2(m, f), GenForms.tab7(m, f)];
  }
  const OPTS = {
    src:   () => [['', L('ប្រភពទាំងអស់', 'All sources')], ...GenReport.SRCS.map(x => [x, x])],
    type:  path => [['', L('ប្រភេទទាំងអស់', 'All types')], ...(path === '/report/gen-monthly' ? GenReport.TYPES : GenForms.meterTypes()).map(x => [x, x])],
    brand: () => [['', L('ម៉ាកទាំងអស់', 'All brands')], ...GenForms.BRANDS],
    voltage: () => [['', L('គ្រប់តង់ស្យុង','All voltages')],['230','230 kV'],['115','115 kV']],
    gs: () => [['', L('គ្រប់ GS','All GS')], ...TrnReportData.tr[9].map(([id,name])=>[id.replace(/ /g,''),id+' · '+name])],
    stype:  () => [['', L('ប្រភេទទីតាំងទាំងអស់', 'All site types')], ...TrnSite.TYPES.map(t => [t.id, L(t.km, t.en)])],
    tbrand: () => [['', L('ម៉ាកទាំងអស់', 'All brands')], ...TrnMeter.BRANDS.map(b => [b, b])],
    site:   () => TrnForms.readingSites().map(x => [x.id, x.code + ' · ' + x.name]),
    dunit:  () => DstForms.trendUnits(),
    cabin:  () => DstForms.CABINS().map(c => [c, L('កាប៊ីន ', 'Cabin ') + c]),
    iunit:  () => [['', L('អង្គភាពទាំងអស់', 'All units')], ...DstForms.inspUnits()],
    imonth: () => [['', L('គ្រប់ខែ', 'All months')], ...DstForms.inspMonths().map(x => [x, UI.monthLabel ? UI.monthLabel(x) : x])],
  };
  /* filters that leave rows out (the others choose what to show: a unit, a cabin, a site) */
  const FILTERS = ['src', 'type', 'brand', 'gs', 'voltage', 'stype', 'tbrand', 'iunit', 'imonth'];
  const PH = {
    '/report/gen-monthly':  ['ស្វែងរករោងចក្រ ឬលេខកូដ', 'Search plant or code'],
    '/report/gen-meters':   ['ស្វែងរករោងចក្រ', 'Search plant'],
    '/report/gen-register': ['ស្វែងរករោងចក្រ លេខនាឡិកាស្ទង់ ឬម៉ូដែល', 'Search plant, meter ID or model'],
    '/report/trn-monthly':  ['ស្វែងរកប្រភព', 'Search source'],
    '/report/trn-cover':    ['ស្វែងរក', 'Search'],
    '/report/trn-graph':    ['ស្វែងរក', 'Search'],
    '/report/trn-compare':  ['ស្វែងរក', 'Search'],
    '/report/trn-aux':   ['ស្វែងរក', 'Search'],
    '/report/trn-concept':   ['ស្វែងរក', 'Search'],
    '/report/trn-border':   ['ស្វែងរក', 'Search'],
    '/report/trn-src':      ['ស្វែងរកប្រភព', 'Search source'],
    '/report/trn-gs':       ['ស្វែងរក GS', 'Search GS'],
    '/report/trn-lines':    ['ស្វែងរកខ្សែ ឬ GS', 'Search line or GS'],
    '/report/trn-busbar':   ['ស្វែងរក GS', 'Search GS'],
    '/report/trn-system':   ['ស្វែងរក', 'Search'],
    '/report/trn-readings': ['ស្វែងរកទ្វារចរន្ត ឬលេខនាឡិកាស្ទង់', 'Search bay or meter ID'],
    '/report/trn-meters':   ['ស្វែងរកទីតាំង', 'Search site'],
    '/report/trn-register': ['ស្វែងរកទីតាំង ទ្វារចរន្ត ឬលេខនាឡិកាស្ទង់', 'Search site, bay or meter ID'],
    '/report/dst-lbp':      ['ស្វែងរកអង្គភាព ខែ ឬតម្លៃ', 'Search unit, month, or value'],
    '/report/dst-edc':      ['ស្វែងរកឆ្នាំ ប្រភេទទិន្នន័យ ឬតម្លៃ', 'Search year, metric, or value'],
    '/report/dst-pp':       ['ស្វែងរកឆ្នាំ ប្រភេទទិន្នន័យ ឬតម្លៃ', 'Search year, metric, or value'],
    '/report/dst-p15':      ['ស្វែងរកខេត្ត ខែ ឬតម្លៃ', 'Search province, month, or value'],
    '/report/dst-trend':    ['ស្វែងរកឆ្នាំ ប្រភេទទិន្នន័យ ឬតម្លៃ', 'Search year, metric, or value'],
    '/report/dst-cabin':    ['ស្វែងរកកាប៊ីន ឆ្នាំ ប្រភេទទិន្នន័យ ឬតម្លៃ', 'Search cabin, year, metric, or value'],
    '/report/dst-inspect':  ['ស្វែងរកកាប៊ីន អតិថិជន អង្គភាព ឬតម្លៃ', 'Search cabin, customer, unit, or value'],
  };

  function mount(params, path, { scrollTop = 0 } = {}) {
    /* the old single route of the monthly loss report opens its first part */
    if (path === '/report/trn-monthly') { setTimeout(() => { history.replaceState(null, '', '#/report/trn-src'); Router.go('/report/trn-src'); }); return; }
    const route = path;
    const sheet = monthlySheets[route];
    // Share search and filters across all three monthly sheets.
    if (sheet) path = '/report/gen-monthly';
    const page = PAGES[path] || PAGES['/report/gen-monthly'];
    const f = _f[path] || (_f[path] = { q: '', src: '', type: '', brand: '', gs: '', voltage: '', stype: '', tbrand: '', site: '', dunit: 'p15', cabin: '', iunit: '', imonth: '' });
    if (path === '/report/dst-cabin' && !f.cabin) f.cabin = DstForms.CABINS()[0] || '';
    if (path === '/report/trn-readings' && !f.site) f.site = (TrnForms.readingSites()[0] || {}).id || '';
    const m = DataService.getMonth();
    const $c = document.getElementById('content');
    const monthly = path === '/report/gen-monthly';
    const lbp = page.dst && !['/report/dst-cabin', '/report/dst-inspect'].includes(path);
    const period = lbp ? DstLbp.clamp(m) : m;
    const file = page.file + '_' + (page.trn && UI.isYtd() ? 'YTD_' : '') + period;
    const current = () => {
      const key = page.part || sheet;
      /* a search or filter keeps only some rows: the totals are then the total of the rows shown, and the form says so (screen and export) */
      const narrowed = (page.search !== false && f.q) || page.filters.some(k => FILTERS.includes(k) && f[k]);
      const sheets = sheetsFor(path, DataService.getMonth(), f).map(x => (narrowed && (!page.part || x.key === key)
        ? { ...x, note: (x.note ? x.note + ' · ' : '') + (['/report/dst-lbp', '/report/dst-p15'].includes(path)
          ? L('Search បង្ហាញតែអង្គភាពដែលត្រូវគ្នា; តម្លៃមិនត្រូវបានគណនាឡើងវិញទេ ហើយក្រាហ្វ/សេចក្តីសង្ខេបត្រូវបានលាក់', 'Search shows matching units only; values are unchanged and the chart/summary are hidden')
          : L('បង្ហាញតាមការស្វែងរក ឬតម្រង៖ សរុប = សរុបនៃជួរដែលបង្ហាញ', 'Shown by search or filter: totals are of the rows shown')) } : x));
      return { sheets, shown: monthly || page.part ? sheets.find(x => x.key === key) || sheets[0] : sheets[0] };
    };
    /* each Distribution report names its own source: LBP for the letter and the history, the cabin files, letter 1442 */
    const lastLbp = UI.monthLabel(DstLbp.LAST);
    const note = page.dst
      ? (path === '/report/dst-cabin'
        ? L('ឯកសារនាយកដ្ឋានអាជីវកម្មចែកចាយ · P548.pdf និង k022.pdf (Bill ធៀប EDC Check ២០២៤–២០២៦) · កាប៊ីនផ្សេងទៀតរង់ចាំរបាយការណ៍ Loss កាប៊ីនពី EDC-ICT។',
          'Distribution Department records · P548.pdf and k022.pdf (Bill vs EDC Check 2024–2026) · other cabins await the EDC-ICT cabin loss report.')
        : path === '/report/dst-inspect'
        ? L('ឯកសារនាយកដ្ឋានអាជីវកម្មចែកចាយ · លិខិតលេខ ១៤៤២ គបថ ស្នើចុះពិនិត្យកាប៊ីន (កំពង់ចាម) និងការចុះពិនិត្យដែលបានកត់ក្នុងប្រព័ន្ធ។',
          'Distribution Department records · letter 1442 asking to inspect cabins (Kampong Cham) and the inspections recorded in ELMS.')
        : L(`ការិយាល័យគ្រប់គ្រងការបាត់បង់ · LBP មានតួលេខ មករា ២០២៤ – ${lastLbp}` + (DataService.getMonth() > DstLbp.LAST ? ` · ${UI.monthLabel(DataService.getMonth())} មិនទាន់បញ្ចូល បង្ហាញ ${lastLbp}។` : '។'),
          `Loss Management Office · LBP holds Jan 2024 – ${lastLbp}` + (DataService.getMonth() > DstLbp.LAST ? ` · ${UI.monthLabel(DataService.getMonth())} is not entered yet; ${lastLbp} is shown.` : '.')))
      : page.trn
      ? (path === '/report/trn-readings'
        ? L('អំណានចុងខែ មករា–តុលា ២០២៦ តាមលេខនាឡិកា។ ក្រឡាទទេជាអំណានខ្វះ ឬមិនត្រូវគ្នា។','Month-end readings, Jan–Oct 2026. Missing or unmatched registers are blank.')
        : page.part
        ? L('ឯកសារនាយកដ្ឋានបញ្ជូន · មករា–តុលា ២០២៦ · ព្រំដែនដល់សីហា ឬកញ្ញា · ប្រៀបធៀប ២០២៤–២០២៦។ Excel និង PDF នាំចេញគ្រប់ផ្នែកដែលមានទិន្នន័យ។',
          'Department records · Jan–Oct 2026 · border through Aug or Sep · comparison 2024–2026. Excel and PDF include all available sections.')
        : L('ពីទិន្នន័យមេ (ទីតាំង ទ្វារចរន្ត នាឡិកាស្ទង់) · ទីតាំង និងទ្វារចរន្តដែលចាប់ផ្តើមប្រើក្រោយខែដែលបានជ្រើស មិនបង្ហាញ។ CT និង VT នៅលើទ្វារចរន្ត។',
          'From the master data (sites, bays, meters) · sites and bays that start after the chosen month are not shown. CT and VT are kept on the bay.'))
      : monthly
      ? (sheet !== 'tab7' && DataService.getMonth().startsWith('2026-') ? L(
        'ឯកសារដើមបង្ហាញផែនការឆ្នាំរបស់ Atapeu 1 និង Nam Phak Hybrid ខុសគ្នារវាងតារាងទី ១ និងទី ២។ តារាងនីមួយៗប្រើតម្លៃតាមទំព័រដើម។ ផលបូកតាមជួរខែកញ្ញា លើសចំនួនសរុបក្នុងឯកសារ ០,០១ kWh។',
        'The annual plans for Atapeu 1 and Nam Phak Hybrid differ between the two sheets. Each sheet follows its source page. September rows sum to 0.01 kWh above the printed total.') : '')
      : L('បញ្ជីប្រើការភ្ជាប់រោងចក្របច្ចុប្បន្ន និងថ្ងៃចាប់ផ្តើមប្រើក្នុង ELMS។ នាឡិកាស្ទង់ដែលគ្មានថ្ងៃចាប់ផ្តើមប្រើ បង្ហាញគ្រប់ខែ។',
          'Uses current plant assignments and start-of-use dates in ELMS. Meters without a start date appear in every month.');
    /* every Transmission page keeps all the period buttons; the yearly parts already run January to the month */
    $c.innerHTML = UI.pageHeader({ title: monthly ? i18n.t('rp_gf_' + sheet) : i18n.t(page.label), sub: monthly ? i18n.t(page.label) : page.part ? i18n.t('pg_rep_trn_monthly') : i18n.t(page.sub), ytd: !page.dst && (page.trn || !monthly) })
      + (note ? `<div class="gfr-note">${note}</div>` : "") + `<div class="gfr-viewport" id="gfr-view"></div>`;

    /* search and filters, on the left of the filter bar */
    const fc = $c.querySelector('.filter-bar .filter-controls');
    if (fc) fc.insertAdjacentHTML('afterbegin', (page.search === false ? '' : `<div class="srch-group" data-gfr-search>${SearchKit.searchBox({ id: 'gfr-q', placeholder: L(...PH[path]), value: f.q })}</div>`)
      + page.filters.map(k => `<select class="filter-select" data-gfr-f="${k}">${OPTS[k](path).map(([v, t]) => `<option value="${UI.esc(v)}"${v === f[k] ? ' selected' : ''}>${UI.esc(t)}</option>`).join('')}</select>`).join(''));

    const $v = $c.querySelector('#gfr-view');
    /* a long form shows at once: its first tables (or rows) now, the rest on the next frame */
    let drawn = 0;
    const FIRST_BLOCKS = 3, FIRST_ROWS = 120;
    const later = (token, fn) => requestAnimationFrame(() => setTimeout(() => { if (token === drawn && $v.isConnected) fn(); }));
    const paperHtml = shown => {
      const token = ++drawn;
      // Render the full sheet before restoring a position beyond the first batch.
      if (scrollTop || $c.scrollTop) return GenForms.html(shown);
      const tail = { motto: false, org: false, title: '' };
      if (shown.blocks.length > FIRST_BLOCKS) {
        later(token, () => {
          const tmp = document.createElement('div');
          tmp.innerHTML = GenForms.html({ ...shown, ...tail, blocks: shown.blocks.slice(FIRST_BLOCKS) });
          $v.querySelector('.gfr-paper')?.append(...tmp.querySelector('.gfr-paper').children);
        });
        return GenForms.html({ ...shown, blocks: shown.blocks.slice(0, FIRST_BLOCKS), sign: null, note: '' });
      }
      const big = shown.blocks.length && shown.blocks[0].body.length > FIRST_ROWS * 1.5 ? shown.blocks[0] : null;
      if (big) {
        /* the rows that follow keep the cells of a row span above them out, so they go into the same table body */
        later(token, () => {
          const tmp = document.createElement('div');
          tmp.innerHTML = GenForms.html({ ...shown, ...tail, blocks: [{ ...big, body: big.body.slice(FIRST_ROWS) }, ...shown.blocks.slice(1)] });
          const rest = tmp.querySelector('.gfr-paper'), paper = $v.querySelector('.gfr-paper');
          if (!paper) return;
          const first = rest.querySelector('.gfr-table');
          paper.querySelector('.gfr-table tbody').append(...first.querySelector('tbody').children);
          (first.closest('.gfr-block') || first).remove();
          paper.append(...rest.children);
        });
        return GenForms.html({ ...shown, blocks: [{ ...big, body: big.body.slice(0, FIRST_ROWS) }], sign: null, note: '' });
      }
      return GenForms.html(shown);
    };
    const draw = () => {
      const { shown } = current();
      /* no data still shows the report: its title, table heads and sign lines, with one «no data» row */
      const filtered = f.q || page.filters.some(k => f[k]);
      const msg = filtered ? L('គ្មានលទ្ធផលតាមការស្វែងរក ឬតម្រងនេះ', 'No results for this search or filter') : L('គ្មានទិន្នន័យសម្រាប់ ', 'No data for ') + UI.monthLabel(DataService.getMonth());
      const fill = sh => {
        const n = (sh.cols || []).length || Math.max(1, ...sh.blocks.flatMap(b => (b.head || []).map(r => r.reduce((t, c) => t + (c.cs || 1), 0))));
        let blocks = sh.blocks.map(b => b.head && b.head.length && !b.body.length && !b.text && !b.chart ? { ...b, body: [[{ v: msg, cs: n, al: 'c' }]] } : b);
        if (!blocks.some(b => (b.head && b.head.length) || b.text || b.chart)) blocks = [{ text: [msg], head: [], body: [] }];
        return { ...sh, blocks };
      };
      const none = GenForms.empty(shown);
      $v.innerHTML = (none && filtered ? `<div class="gfr-note">${msg} <button type="button" class="btn btn-ghost btn-sm" data-gfr-reset>${L('សម្អាតតម្រង', 'Clear filters')}</button></div>` : '')
        + (none ? GenForms.html(fill(shown)) : paperHtml(shown));
      $v.querySelector('[data-gfr-reset]')?.addEventListener('click', () => { Object.assign(f, { q: '', src: '', type: '', brand: '', gs: '', voltage: '', stype: '', tbrand: '', iunit: '', imonth: '' }); Router.reload(); });   /* the GS of the reading sheet stays */
    };
    draw();
    const box = $c.querySelector('[data-gfr-search]');
    if (box) {
      const input = box.querySelector('.srch-input');
      input.addEventListener('input', () => { f.q = input.value; });
      SearchKit.bindBox($c, box, q => {
        if (!box.isConnected) return;
        f.q = q;
        draw();
      });
    }
    $c.querySelectorAll('[data-gfr-f]').forEach(sel => sel.addEventListener('change', () => { f[sel.dataset.gfrF] = sel.value; draw(); }));
    /* export what is shown: the filtered sheets */
    const exportForm = kind => {
      if (!['csv', 'xls', 'pdf'].includes(kind)) return false;
      if (!Access.canRoute(route)) return true;
      const { sheets, shown } = current();
      const list = sheets.filter(x => !GenForms.empty(x));
      if (!list.length) { Toast.show(i18n.t('no_data'), 'info'); return true; }
      if (kind === 'csv') GenForms.csvFile(shown, file + (monthly || page.part ? '_' + shown.sheet.replace(/[\s.]+/g, '') : ''));
      else if (kind === 'xls') GenForms.workbook(list, file);
      else GenForms.pdf(path === '/report/dst-lbp' ? DstForms.summaryPages(shown) : list, file);
      return true;
    };
    UI.bindPage($c, { onExport: exportForm });
  }
  function openInspection(cabin) {
    const path = '/report/dst-inspect';
    _f[path] = { q: cabin, iunit: '' };
    Router.go(path);
  }
  return { mount, openInspection };
})();
