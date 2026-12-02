'use strict';
/* ═══════════════════════════════════════════════════════════
   Dashboard — Energy balance summary (landing page)
   Five levels A → B → E → F → customers, monthly.
   ═══════════════════════════════════════════════════════════ */
const DashboardScreen = (() => {
  const L = (km, en) => i18n.L(km, en);

  function mount() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    const y = DataService.ytd(m);
    const alerts = DataService.alerts(m);
    const cf = DataService.confirmation(m);
    const isOct = m === '2026-10';
    const mShort = UI.monthLabel(m, true);

    const $c = document.getElementById('content');
    $c.innerHTML =
      UI.pageHeader({
        title: i18n.t('dash_title'),
        sub: i18n.t('dash_sub', { month: UI.monthLabel(m) }) + ' · ' + i18n.t('cutoff_month_end'),
        actions: UI.sampleBadge(),
      }) +

      /* ── KPIs ── */
      `<div class="kpi-grid">
        ${UI.kpi({ label: i18n.t('dash_kpi_a'), value: UI.gwh(b.A) + ' <small>GWh</small>',
          sub: L('រួមទាំង ' + UI.gwh(b.direct) + ' GWh ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'incl. ' + UI.gwh(b.direct) + ' GWh direct supply 22/35 kV'),
          badge: (isOct ? UI.studyBadge('6.A.1') + ' ' : '') + UI.sampleBadge() })}
        ${UI.kpi({ label: i18n.t('dash_kpi_trn'), value: UI.pct(b.trn.pct),
          sub: i18n.t('dash_ytd', { m: mShort }) + ': <strong>' + UI.pct(y.trnPct) + '</strong>' + (isOct ? ' · ' + L('ការសិក្សា 2.70%', 'study 2.70%') : ''),
          badge: UI.srcBadge(b.trn.src, isOct ? '6.A.1' : '') })}
        ${UI.kpi({ label: i18n.t('dash_kpi_dst'), value: UI.pct(b.dst.pct),
          sub: b.dst.pct === null ? i18n.t('dash_dst_missing')
             : i18n.t('dash_ytd', { m: UI.monthLabel(DataService.MONTHS[y.dstMonths - 1], true) }) + ': <strong>' + UI.pct(y.dstPct) + '</strong> · ' + L('ការសិក្សា 2.21%', 'study 2.21%'),
          badge: UI.status(b.dst.status) + ' ' + UI.srcBadge(b.dst.src, '7.A.1'), tone: b.dst.negative ? 'neg' : '' })}
        ${UI.kpi({ label: i18n.t('dash_kpi_alerts'), value: alerts.length,
          sub: L('តម្រៀបតាម kWh · ', 'ranked by kWh · ') + [['gen', L('ផលិតកម្ម', 'Gen')], ['trn', L('បញ្ជូន', 'Trans')], ['dst', L('ចែកចាយ', 'Dist')]].map(([d, n]) => n + ' ' + alerts.filter(a => a.dept === d).length).join(' · '),
          badge: UI.sampleBadge() })}
      </div>` +

      /* ── Flow ── */
      UI.card({ title: i18n.t('dash_flow'), sub: i18n.t('dash_flow_sub'), right: UI.statusLegend(), body: _flowHTML(b), cls: 'mb-md' }) +

      UI.card({ title: i18n.t('dash_levels'), sub: UI.monthLabel(m), body: _levelsTable(b) + (isOct ? `<div class="note-line warn">⚠ ${i18n.t('dash_trn_note')} ${UI.confirmBadge()}</div>` : ''), cls: 'mb-md' }) +

      `<div class="dashboard-grid">
        ${UI.card({ title: i18n.t('dash_trend'), sub: i18n.t('dash_trend_sub'), cls: 'col-span-2', body: '<div id="dash-trend"></div>' +
          `<div class="note-line">○ ${i18n.t('excluded_negative')}</div>` })}
        ${UI.card({ title: i18n.t('dash_confirm'), sub: UI.monthLabel(m), body: _confirmHTML(cf), right: `<span class="card-action" data-go="/bal/confirm">${i18n.t('details')} →</span>` })}
      </div>
      <div class="dashboard-grid-2">
        ${UI.card({ title: i18n.t('dash_top_alerts'), sub: L('% លើសកម្រិត តម្រៀបតាម kWh', '% over threshold, ranked by kWh'), body: _alertsHTML(alerts.slice(0, 5)) })}
        ${UI.card({ title: i18n.t('dash_coverage'), sub: L('Smart Meter ភ្ជាប់ HES ធៀបនឹងសរុប', 'Smart Meters on HES vs total'), body: _coverageHTML() })}
      </div>`;

    _trendChart();
    UI.bindPage($c);
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  /* ── Five-level flow: A → B → (C,D | E) → F → customers ── */
  function _flowHTML(b) {
    const node = (key, val, extra = '', cls = '') => `
      <div class="flow-node ${cls}">
        <div class="flow-node-label">${i18n.t(key)}</div>
        <div class="flow-node-val">${val}</div>
        ${extra ? `<div class="flow-node-extra">${extra}</div>` : ''}
      </div>`;
    const arrow = (lv, loss, status, dept) => `
      <div class="flow-arrow">
        <div class="flow-lv">${lv}</div>
        <div class="flow-line"></div>
        <div class="flow-loss">${loss}</div>
        <div class="flow-st">${status}</div>
        ${dept ? `<div class="flow-dept">${dept}</div>` : ''}
      </div>`;
    const dstMissing = b.dst.pct === null;
    const lossTxt = (pct, kwh) => pct === null ? UI.noData() : `${UI.num(pct, 2)}% · ${UI.gwh(kwh, 2)} GWh`;

    return `<div class="flow">
      ${node('node_a', UI.gwh(b.aTrn) + ' GWh', L('ទៅបណ្តាញបញ្ជូន', 'into transmission'), 'flow-gen')}
      ${arrow('L1', lossTxt(b.l1.pct, b.l1.kwh), UI.status(b.l1.status), i18n.t('role_trn'))}
      ${node('node_b', UI.gwh(b.B) + ' GWh', '', 'flow-trn')}
      ${arrow('L2', lossTxt(b.l2.pct, b.l2.kwh), UI.status(b.l2.status), i18n.t('role_trn'))}
      <div class="flow-split">
        ${node('node_cd', UI.gwh(b.CD) + ' GWh', L('ស្រង់លេខថ្ងៃទី ២៧', 'read on day 27'), 'flow-dst flow-small')}
        ${node('node_e', UI.gwh(b.E) + ' GWh', L('ប្រគល់ទៅចែកចាយ', 'handed to Distribution'), 'flow-dst')}
      </div>
      ${arrow('L3–L5', lossTxt(b.dst.pct, b.dst.kwh), UI.status(b.dst.status), i18n.t('role_dst'))}
      ${node('node_cust', dstMissing ? UI.noData() : UI.gwh(b.dst.sold) + ' GWh', L('ថាមពលប្រើប្រាស់ Upload ចូល OMMD', 'consumption uploaded to OMMD'), 'flow-dst')}
    </div>
    <div class="flow-direct">
      <span class="flow-direct-line"></span>
      ${i18n.t('direct_supply')}: <strong>${UI.gwh(b.direct)} GWh</strong> — ${L('មិនឆ្លងកាត់អនុស្ថានីយ៍បញ្ជូន ចូលផ្ទាល់ទៅចែកចាយ', 'does not pass a transmission substation, goes straight to Distribution')} ${UI.sampleBadge()}
    </div>`;
  }

  function _levelsTable(b) {
    const P = DataService.PILOT_LEVELS;
    const pilot = (p) => L(p.note_km, p.note_en);
    const rows = [
      ['L1', 'A = B + TL + NTL', i18n.t('lv_l1'), UI.deptChip('trn'), UI.gwh(b.l1.kwh, 2), UI.lossPct(b.l1.pct, { warn: 3, crit: 5 }), UI.status(b.l1.status)],
      ['L2', 'B = C + D + E + TL + NTL', i18n.t('lv_l2'), UI.deptChip('trn'), UI.gwh(b.l2.kwh, 2), UI.lossPct(b.l2.pct, { warn: 3, crit: 5 }), UI.status(b.l2.status)],
      [{ html: 'L3–L5' }, L('ចែកចាយសរុប EDC', 'EDC distribution total'), L('ថាមពលចែកចាយ − ថាមពលប្រើប្រាស់', 'dispatched − sold'), UI.deptChip('dst'), b.dst.kwh === null ? UI.noData() : UI.gwh(b.dst.kwh, 2), UI.lossPct(b.dst.pct), UI.status(b.dst.status)],
      ['L3', 'E = F1 + F2 + TL + NTL', pilot(P.l3), UI.deptChip('dst'), UI.kwh(P.l3.kwh) + ' kWh', UI.lossPct(P.l3.pct), UI.status(P.l3.status)],
      ['L4', 'F1 = F1‑1 + F1‑2 + TL + NTL', pilot(P.l4), UI.deptChip('dst'), UI.kwh(P.l4.kwh) + ' kWh', UI.lossPct(P.l4.pct), UI.status(P.l4.status)],
      ['L5', 'F2 = F2‑1 + F2‑2 + TL + NTL', pilot(P.l5), UI.deptChip('dst'), P.l5.kwh === null ? UI.noData() : UI.kwh(P.l5.kwh), UI.lossPct(P.l5.pct), UI.status(P.l5.status)],
    ].map(r => r.map(c => (c && c.html) ? c.html : c));
    return UI.table([
      { label: i18n.t('level') }, { label: i18n.t('formula') }, { label: L('ពី → ទៅ', 'From → to') }, { label: i18n.t('department') },
      { label: L('Loss (GWh)', 'Loss (GWh)'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') },
    ], rows, { cls: 'levels-table' }) +
      `<div class="note-line">${L('L3–L5 តាមគូ Feeder ជាគំរូ (សំណុំ ១)។ L4 និង L5 គណនាតែពេល EDC CHECK និង Billing ស្ថិតក្នុងរយៈពេលដូចគ្នា។', 'L3–L5 by feeder pair are pilot sample values (Set 1). L4 and L5 are calculated only when EDC CHECK and billing cover the same period.')}</div>`;
  }

  function _trendChart() {
    const ms = DataService.MONTHS;
    const bs = ms.map(DataService.balance);
    Chart.line(document.getElementById('dash-trend'), [
      { label: i18n.t('trn_series') + ' (L1+L2)', color: 'var(--c-chart-1)', data: bs.map(b => +b.trn.pct.toFixed(2)) },
      { label: i18n.t('dst_series') + ' (L3–L5)', color: 'var(--c-chart-2)', data: bs.map(b => b.dst.pct), flags: bs.map(b => b.dst.negative) },
    ], ms.map(m => UI.monthLabel(m, true)), { unit: '%', refLines: [{ value: 5.6, color: 'var(--c-success)', label: L('ផែនការចែកចាយ 5.6%', 'Distribution plan 5.6%') }] });
  }

  function _confirmHTML(cf) {
    const st = s => s.state === 'confirmed' ? `<span class="badge badge-success">✓ ${i18n.t('cf_confirmed')}</span>`
      : s.state === 'pending' ? `<span class="badge badge-warning">${i18n.t('cf_pending')}</span>`
      : `<span class="badge badge-neutral">${i18n.t('cf_not_ready')}</span>`;
    const what = {
      gen: L('ថាមពលចេញ (A)', 'Energy out (A)'),
      trn: L('B, E និង Loss L1–L2', 'B, E and loss L1–L2'),
      dst: L('Loss L3–L5', 'Loss L3–L5'),
    };
    return `<div class="confirm-list">${DataService.DEPTS.map(d => `
      <div class="confirm-row">
        <div><div class="confirm-dept">${UI.deptLabel(d)}</div><div class="confirm-what">${what[d]}${cf[d].date ? ' · ' + cf[d].date : ''}</div></div>
        ${st(cf[d])}
      </div>`).join('')}</div>`;
  }

  function _alertsHTML(list) {
    return `<div class="rank-list">${list.map((a, i) => `
      <div class="rank-row">
        <div class="rank-no">${i + 1}</div>
        <div class="rank-body">
          <div class="rank-where">${UI.esc(a.where)}</div>
          <div class="rank-meta">${UI.deptChip(a.dept)} ${i18n.L(a.type_km, a.type_en)} · ${UI.monthLabel(a.month)} ${a.src === 'study' ? UI.studyBadge('7.A.1') : ''}</div>
        </div>
        <div class="rank-val">
          <div>${a.kwh === null ? UI.noData() : UI.num(a.kwh) + ' kWh'}</div>
          <div class="rank-pct">${a.pct === null ? '' : UI.num(a.pct, 2) + '%'}</div>
        </div>
      </div>`).join('')}</div>`;
  }

  function _coverageHTML() {
    return DataService.COVERAGE.map(c => {
      const p = c.hes / c.total * 100;
      return `<div class="cov-row">
        <div class="cov-head"><span>${UI.deptLabel(c.dept)}</span><strong>${c.hes} / ${c.total} · ${UI.num(p, 0)}%</strong></div>
        <div class="cov-bar"><div class="cov-fill" style="width:${p}%"></div></div>
        <div class="cov-sub">${i18n.L(c.label_km, c.label_en)} ${UI.srcBadge(c.src, c.src === 'study' ? '7.A.1' : '')}</div>
      </div>`;
    }).join('');
  }

  return { mount, unmount() {} };
})();
