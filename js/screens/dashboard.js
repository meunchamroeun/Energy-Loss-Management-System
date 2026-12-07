'use strict';
/* ═══════════════════════════════════════════════════════════
   Dashboard — Energy balance summary (landing page)
   Five levels A → B → E → F → customers, monthly.
   ═══════════════════════════════════════════════════════════ */
const DashboardScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _dept = 'all', _deptFor = null;

  i18n.add({
    db_total:      { en: 'Total loss',                     km: 'Loss សរុប' },
    db_total_meta: { en: '(L1 + L2 + L3–L5) ÷ (A + direct supply 22/35 kV)', km: '(L1 + L2 + L3–L5) ÷ (A + ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV)' },
    db_gwh_lost:   { en: 'GWh lost',                       km: 'GWh បាត់បង់' },
    db_vs_plan:    { en: 'vs {{p}} plan',                  km: 'ធៀបផែនការ {{p}}' },
    db_on_plan:    { en: 'Within plan',                    km: 'ក្នុងផែនការ' },
    db_over_plan:  { en: 'Above plan',                     km: 'លើសផែនការ' },
    db_no_dst:     { en: 'Waiting for billing',            km: 'រង់ចាំ Billing' },
    db_tl_est:     { en: 'TL (estimate)',                  km: 'TL (ប៉ាន់ស្មាន)' },
    db_ntl_est:    { en: 'NTL (estimate)',                 km: 'NTL (ប៉ាន់ស្មាន)' },
    db_trend:      { en: 'Distribution loss trend, 2026',  km: 'និន្នាការ Loss ចែកចាយ ឆ្នាំ ២០២៦' },
    db_trend_sub:  { en: 'TL (amber) + NTL (red) stacked · plan {{p}}', km: 'TL (លឿង) + NTL (ក្រហម) តម្រួតគ្នា · ផែនការ {{p}}' },
    db_plan_line:  { en: 'Plan {{p}}',                     km: 'ផែនការ {{p}}' },
    db_top_fd:     { en: 'Top loss feeders',               km: 'Feeder Loss ខ្ពស់បំផុត' },
    db_top_fd_sub: { en: 'Feeder pairs by feeder loss · pilot', km: 'គូ Feeder តាម Loss Feeder · សាកល្បង' },
    db_months:     { en: '{{n}} months with billing',      km: 'មាន Billing {{n}} ខែ' },
  });

  /* Totals for the month, or Jan → month when the YTD preset is on */
  function _agg(m) {
    const ms = UI.isYtd() ? DataService.MONTHS.slice(0, DataService.MONTHS.indexOf(m) + 1) : [m];
    const t = { A: 0, aTrn: 0, l1: 0, l2: 0, trn: 0, dIn: 0, dLoss: 0, dA: 0, dTrn: 0, dMonths: 0, tl: 0, ntl: 0 };
    ms.forEach(x => {
      const b = DataService.balance(x);
      t.A += b.A; t.aTrn += b.aTrn; t.B = (t.B || 0) + b.B; t.l1 += b.l1.kwh; t.l2 += b.l2.kwh; t.trn += b.trn.kwh;
      if (b.dst.kwh !== null) {
        const q = BalanceScreen.tlntl(x).dst;
        t.dIn += b.dst.inKwh; t.dLoss += b.dst.kwh; t.dA += b.A; t.dTrn += b.trn.kwh; t.dMonths++;
        t.tl += q.tl; t.ntl += q.ntl;
      }
    });
    t.trnPct = t.trn / t.aTrn * 100;
    t.dstPct = t.dMonths ? t.dLoss / t.dIn * 100 : null;
    t.totPct = t.dMonths ? (t.dTrn + t.dLoss) / t.dA * 100 : null;
    t.totKwh = t.dMonths ? t.dTrn + t.dLoss : null;
    t.n = ms.length;
    return t;
  }

  function mount() {
    const m = DataService.getMonth();
    const b = DataService.balance(m);
    /* a department user starts with its own department selected */
    const me = Access.me();
    if (_deptFor !== (me && me.login)) {
      _deptFor = me && me.login;
      const r = Access.role();
      _dept = r && !Access.isAdmin() && DataService.DEPTS.includes(r.dept) ? r.dept : 'all';
    }
    const alerts = DataService.alerts(m).filter(a => Access.alertVisible(a) && (_dept === 'all' || a.dept === _dept));
    const cf = DataService.confirmation(m);
    const t = _agg(m);

    const $c = document.getElementById('content');
    const motionOn = _motion();
    $c.innerHTML =
      UI.pageHeader({ title: UI.titleFor('/dashboard'), sub: i18n.t('dash_sub', { month: '' }).replace(/\s·\s*$/, ''), ytd: true,
        actions: `<button class="btn btn-ghost btn-sm db-motion" id="db-motion" aria-pressed="${motionOn}" title="${L('បិទ/បើកចលនា', 'Turn animation off/on')}">${motionOn ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>'} ${motionOn ? L('បិទចលនា', 'Pause animation') : L('បើកចលនា', 'Play animation')}</button>` }) +
      `<div class="db2">` +
      /* 1 ── hero KPI strip */
      `<div class="db-hero">${_hero(t, m, cf)}</div>` +
      /* 2 ── energy-flow strip: A → B → Distribution → customers, losses peel off */
      UI.card({ title: UI.icon('layers') + ' ' + i18n.t('dash_flow'), sub: L('ទទឹងខ្សែ = ថាមពល (GWh) · ផ្នែកក្រហម = Loss', 'Band width = energy (GWh) · red = loss'), right: UI.statusLegend(), body: _sankey(b), cls: 'mb-md db-reveal' }) +
      /* 3 ── trend (2/3) + attention rail (1/3) */
      `<div class="dashboard-grid db-reveal" style="margin-bottom:var(--space-md);">
        ${UI.card({ title: UI.icon('trend-down') + ' ' + i18n.t('db_trend'), sub: i18n.t('db_trend_sub', { p: PLAN_TXT() }), cls: 'col-span-2',
          right: `<div class="trend-legend">
            <div class="trend-legend-item"><div class="trend-legend-swatch" style="background:#F59E0B;"></div><span>TL</span></div>
            <div class="trend-legend-item"><div class="trend-legend-swatch" style="background:#EF4444;"></div><span>NTL</span></div>
            <div class="trend-legend-item"><div class="trend-legend-line" style="border-color:#10B981;"></div><span style="color:#10B981;font-weight:600;">${i18n.t('db_plan_line', { p: PLAN_TXT() })}</span></div></div>`,
          body: '<div id="dash-trend"></div>' })}
        ${UI.card({ title: UI.icon('alert-triangle') + ' ' + L('ត្រូវយកចិត្តទុកដាក់', 'Needs attention'), sub: UI.monthLabel(m), right: `<span class="badge ${alerts.length ? 'badge-error' : 'badge-success'}">${alerts.length}</span>`, body: _rail(alerts, cf) })}
      </div>` +
      /* 4 ── levels table */
      UI.card({ title: i18n.t('dash_levels'), sub: UI.monthLabel(m), body: _levelsTable(b), cls: 'mb-md db-reveal' }) +
      /* 5 ── top loss feeders + meter coverage */
      `<div class="dashboard-grid-2 db-reveal">
        ${UI.card({ title: UI.icon('activity') + ' ' + i18n.t('db_top_fd'), sub: i18n.t('db_top_fd_sub') + ' · ' + UI.monthLabel(m), body: _topFeeders(m) })}
        ${UI.card({ title: i18n.t('dash_coverage'), sub: L('Smart Meter ភ្ជាប់ HES ធៀបនឹងសរុប', 'Smart Meters on HES vs total'), body: _coverageHTML() })}
      </div></div>`;

    /* department filter on the left of the filter bar, as on the other pages */
    $c.querySelector('.filter-controls').insertAdjacentHTML('afterbegin', `<select class="filter-select" id="db-dept">
      <option value="all">${i18n.t('mt_all_depts')}</option>${DataService.DEPTS.map(d => `<option value="${d}" ${_dept === d ? 'selected' : ''}>${UI.deptLabel(d)}</option>`).join('')}</select>`);
    $c.querySelector('#db-dept').addEventListener('change', e => { _dept = e.target.value; Router.reload(); });
    _trendChart();
    UI.bindPage($c);
    _animate($c);
    $c.querySelector('#db-motion').addEventListener('click', () => { Storage.set('motion', _motion() ? 'off' : 'on'); Router.reload(); });
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  /* ── Rich KPI cards (sample kpi-rich-card) ── */
  /* EDC distribution loss plan from System Configuration › Plans (5.60% unless changed) */
  const PLAN_V = () => SetupData.plans().edc;
  const PLAN_TXT = () => PLAN_V().toFixed(2) + '%';
  const G = v => v === null ? UI.noData() : UI.num(v / 1e6, 2);
  const period = t => t.n > 1 ? i18n.t('dash_ytd', { m: UI.monthLabel(DataService.getMonth(), true) }) : UI.monthLabel(DataService.getMonth());
  function _bench(pct, scale, mark, markLabel, cls) {
    const w = pct === null ? 0 : Math.max(0, Math.min(100, pct / scale * 100));
    return `<div class="krc-bench-bar-wrap"><div class="krc-bench-bar-track">
        <div class="krc-bench-bar-fill ${cls}" style="width:${w}%"></div>
        ${mark !== null ? `<div class="krc-bench-bar-marker" style="left:${mark / scale * 100}%"></div>` : ''}
      </div><div class="krc-bench-bar-labels"><span>0%</span>${mark !== null ? `<span class="bench-label" style="left:${mark / scale * 100}%">${markLabel}</span>` : ''}<span>${scale}%</span></div></div>`;
  }
  const stat = (l, v, cls = '') => `<div class="krc-stat"><span class="krc-stat-label">${l}</span><span class="krc-stat-val ${cls}">${v}</span></div>`;
  const sub = (cls, l, v, mwh) => `<div class="krc-sub-card ${cls}"><div class="krc-sub-card-label">${l}</div><div class="krc-sub-card-val">${v}</div><div class="krc-sub-card-mwh">${mwh}</div></div>`;

  function _krcTotal(t, b) {
    const miss = t.totPct === null;
    return `<div class="kpi-rich-card">
      <div class="krc-header"><span class="krc-label">${i18n.t('db_total')}</span>
        <span class="krc-status-badge ${miss ? 'amber' : 'green'}">${miss ? i18n.t('db_no_dst') : period(t)}</span></div>
      <div class="krc-main-row">
        <div><div class="krc-value ${miss ? '' : 'amber'}">${miss ? UI.noData() : UI.num(t.totPct, 2) + '%'}</div><div class="krc-meta">${i18n.t('db_total_meta')}</div></div>
        <div class="krc-mwh"><div class="krc-mwh-val">${G(t.totKwh)}</div><div class="krc-mwh-label">${i18n.t('db_gwh_lost')}</div></div>
      </div>
      <div class="krc-sub-cards">
        ${sub('amber', i18n.t('dash_kpi_trn'), UI.num(t.trnPct, 2) + '%', G(t.trn) + ' GWh')}
        ${sub('red', i18n.t('dash_kpi_dst'), t.dstPct === null ? UI.noData() : UI.num(t.dstPct, 2) + '%', G(t.dMonths ? t.dLoss : null) + ' GWh')}
      </div>
      <div class="krc-stat-row">
        ${stat(i18n.t('dash_kpi_a'), UI.gwh(t.A) + ' GWh')}
        ${stat(i18n.t('direct_supply'), UI.gwh(b.direct) + ' GWh')}
        ${t.n > 1 ? stat('L3–L5', i18n.t('db_months', { n: t.dMonths })) : stat(i18n.t('status'), UI.status(b.dst.status))}
      </div>
    </div>`;
  }
  function _krcTrn(t) {
    return `<div class="kpi-rich-card">
      <div class="krc-header"><span class="krc-label">${i18n.t('dash_kpi_trn')}</span><span class="krc-status-badge green">${period(t)}</span></div>
      <div class="krc-main-row">
        <div><div class="krc-value">${UI.num(t.trnPct, 2)}%</div><div class="krc-meta">${L('ធៀបនឹងថាមពលចូលបណ្តាញបញ្ជូន', 'of energy into transmission')}</div></div>
        <div class="krc-mwh"><div class="krc-mwh-val">${G(t.trn)}</div><div class="krc-mwh-label">GWh</div></div>
      </div>
      ${_bench(t.trnPct, 5, null, '', 'amber')}
      <div class="krc-sub-cards">
        ${sub('amber', 'L1 · A → B', UI.num(t.l1 / t.aTrn * 100, 2) + '%', G(t.l1) + ' GWh')}
        ${sub('amber', 'L2 · B → C, D, E', UI.num(t.l2 / (t.aTrn - t.l1) * 100, 2) + '%', G(t.l2) + ' GWh')}
      </div>
      <div class="krc-stat-row">${stat(L('ចូលបណ្តាញបញ្ជូន', 'Into transmission'), UI.gwh(t.aTrn) + ' GWh')}${stat(i18n.t('department'), `<span class="nw">${i18n.t('role_trn')}</span>`)}</div>
    </div>`;
  }
  function _krcDst(t, b) {
    const miss = t.dstPct === null, over = !miss && t.dstPct > PLAN_V();
    return `<div class="kpi-rich-card">
      <div class="krc-header"><span class="krc-label">${i18n.t('dash_kpi_dst')}</span>
        <span class="krc-status-badge ${miss ? 'amber' : over ? 'red' : 'green'}">${miss ? i18n.t('db_no_dst') : over ? i18n.t('db_over_plan') : i18n.t('db_on_plan')}</span></div>
      <div class="krc-main-row">
        <div><div class="krc-value ${miss ? '' : over ? 'red' : 'green'}">${miss ? UI.noData() : UI.num(t.dstPct, 2) + '%'}</div>
          <div class="krc-meta">${i18n.t('db_vs_plan', { p: '<span class="green">' + PLAN_TXT() + '</span>' })}</div></div>
        <div class="krc-mwh"><div class="krc-mwh-val">${G(t.dMonths ? t.dLoss : null)}</div><div class="krc-mwh-label">GWh</div></div>
      </div>
      ${_bench(t.dstPct, 10, PLAN_V(), PLAN_V().toFixed(1) + '%', over ? 'red' : 'amber')}
      <div class="krc-sub-cards">
        ${sub('amber', i18n.t('db_tl_est'), t.dMonths ? UI.num(t.tl / t.dIn * 100, 2) + '%' : UI.noData(), G(t.dMonths ? t.tl : null) + ' GWh')}
        ${sub('red', i18n.t('db_ntl_est'), t.dMonths ? UI.num(t.ntl / t.dIn * 100, 2) + '%' : UI.noData(), G(t.dMonths ? t.ntl : null) + ' GWh')}
      </div>
      <div class="krc-stat-row">${stat(L('ថាមពលចែកចាយ', 'Dispatched'), G(t.dMonths ? t.dIn : null) + ' GWh')}${stat(L('ថាមពលលក់', 'Sold'), G(t.dMonths ? t.dIn - t.dLoss : null) + ' GWh')}</div>
    </div>`;
  }

  /* ── motion: on unless the user or the OS asks for less ── */
  const _reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const _motion = () => Storage.get('motion') !== 'off' && !_reduced();
  let _prev = {};   /* last shown values: numbers count from here on a month change */

  /* sparkline: 0..1 path with pathLength 1 so it can draw in */
  function _spark(vals, cls) {
    const v = vals.filter(x => x !== null && !isNaN(x));
    if (v.length < 2) return '';
    const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 32;
    const pts = vals.map((x, i) => x === null ? null : [i / (vals.length - 1) * W, H - 3 - (hi === lo ? .5 : (x - lo) / (hi - lo)) * (H - 6)]).filter(Boolean);
    const d = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
        return `<svg class="db-spark ${cls || ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>`;
  }
  function _hero(t, m, cf) {
    const ms = DataService.MONTHS.slice(0, DataService.MONTHS.indexOf(m) + 1);
    const bs = ms.map(x => DataService.balance(x));
    const prev = bs.length > 1 ? bs[bs.length - 2] : null, cur = bs[bs.length - 1];
    const delta = (now, before, unit, better) => {   /* better: 'up' or 'down' */
      if (now === null || before === null || before === undefined) return '';
      const d = now - before, good = better === 'up' ? d >= 0 : d <= 0;
      return `<span class="db-delta ${Math.abs(d) < 1e-9 ? '' : good ? 'good' : 'bad'}">${d >= 0 ? '▲' : '▼'} ${UI.num(Math.abs(d), unit === '%' ? 2 : 1)}${unit === '%' ? ' pp' : ' ' + unit}</span> <span class="db-delta-of">${L('ធៀបខែមុន', 'vs last month')}</span>`;
    };
    const cov = DataService.COVERAGE.reduce((a, c) => ({ h: a.h + c.hes, n: a.n + c.total }), { h: 0, n: 0 });
    const covPct = cov.n ? cov.h / cov.n * 100 : 0;
    const nConf = DataService.DEPTS.filter(d => cf[d].state === 'confirmed').length;
    const over = t.dstPct !== null && t.dstPct > PLAN_V();
    const card = (i, o) => `<div class="db-kpi${o.tone ? ' ' + o.tone : ''}" style="--i:${i}">
      <div class="db-kpi-top"><span class="db-kpi-dot" style="background:${o.color}"></span><span class="db-kpi-label" title="${UI.esc(o.label)}">${o.label}</span></div>
      <div class="db-kpi-val"><span class="num" data-to="${o.value === null ? '' : o.value}" data-dec="${o.dec}" data-key="${o.key}">${o.value === null ? '—' : UI.num(o.value, o.dec)}</span><span class="db-kpi-unit">${o.unit}</span></div>
      <div class="db-kpi-sub">${o.badge ? o.badge + ' ' : ''}${o.sub || ''}</div>
      ${o.spark || ''}${o.bar !== undefined ? `<div class="db-kpi-bar"><i style="width:${Math.min(100, o.bar)}%"></i>${o.mark !== undefined ? `<b style="left:${o.mark}%"></b>` : ''}</div>` : ''}
    </div>`;
    return [
      card(0, { key: 'A', label: L('ថាមពលចេញពីរោងចក្រ', 'Energy out of plants'), color: '#4F46E5', value: t.A / 1e6, dec: 1, unit: 'GWh', sub: delta(cur.A / 1e6, prev && prev.A / 1e6, 'GWh', 'up'), spark: _spark(bs.map(x => x.A), 'gen') }),
      card(1, { key: 'B', label: L('ថាមពលទទួលនៅអនុស្ថានីយ៍', 'Received at substations'), color: '#0891B2', value: t.B / 1e6, dec: 1, unit: 'GWh', sub: delta(cur.B / 1e6, prev && prev.B / 1e6, 'GWh', 'up'), spark: _spark(bs.map(x => x.B), 'trn') }),
      card(2, { key: 'tot', label: i18n.t('db_total'), color: '#64748B', value: t.totPct, dec: 2, unit: '%', sub: t.totPct === null ? i18n.t('db_no_dst') : delta(cur.dst.pct === null ? null : (cur.trn.kwh + cur.dst.kwh) / cur.A * 100, prev && prev.dst.pct !== null ? (prev.trn.kwh + prev.dst.kwh) / prev.A * 100 : null, '%', 'down'), spark: _spark(bs.map(x => x.dst.pct === null ? null : (x.trn.kwh + x.dst.kwh) / x.A * 100), 'neutral') }),
      card(3, { key: 'dst', label: i18n.t('dash_kpi_dst'), color: '#0D9488', value: t.dstPct, dec: 2, unit: '%', tone: over ? 'bad' : '',
        badge: t.dstPct === null ? '' : `<span class="db-kpi-badge ${over ? 'bad' : 'ok'}">${over ? i18n.t('db_over_plan') : i18n.t('db_on_plan')}</span>`,
        sub: t.dstPct === null ? i18n.t('db_no_dst') : `${L('ផែនការ', 'Plan')} ${PLAN_TXT()}`,
        bar: t.dstPct === null ? 0 : t.dstPct / 10 * 100, mark: PLAN_V() / 10 * 100 }),
      card(4, { key: 'cov', label: L('ភាពពេញលេញទិន្នន័យ', 'Data completeness'), color: '#7C3AED', value: covPct, dec: 0, unit: '%', sub: `${L('នាឡិកាស្ទង់ HES', 'meters on HES')} ${cov.h}/${cov.n} · ${L('បានបញ្ជាក់', 'confirmed')} ${nConf}/${DataService.DEPTS.length}`, bar: covPct }),
    ].join('');
  }

  /* energy flow as bands: width ∝ GWh; each loss peels off downward in red */
  function _sankey(b) {
    const W = 1000, H = 230, top = 40, maxH = 92, X = [90, 380, 670, 930];
    const v = [b.aTrn, b.B, b.CD + b.E, b.dst.sold];
    const loss = [b.l1.kwh, b.l2.kwh, b.dst.kwh];
    const pct = [b.l1.pct, b.l2.pct, b.dst.pct];
    const h = x => x === null ? 0 : Math.max(3, x / v[0] * maxH);
    const col = ['#4F46E5', '#0891B2', '#0D9488', '#7C3AED'];
    const names = [L('រោងចក្រ', 'Plants'), L('អនុស្ថានីយ៍ (GS)', 'Substations (GS)'), L('ចែកចាយ', 'Distribution'), i18n.t('node_cust')];
    const lv = [L('Loss ខ្សែបញ្ជូន', 'Transmission line loss'), L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'), L('Loss ចែកចាយ', 'Distribution loss')];
    let bands = '', losses = '', nodes = '', flows = '';
    for (let i = 0; i < 3; i++) {
      const x0 = X[i] + 14, x1 = X[i + 1] - 14, h0 = h(v[i]), h1 = v[i + 1] === null ? h0 - h(loss[i]) : h(v[i + 1]), mx = (x0 + x1) / 2;
      bands += `<path class="db-band" style="--d:${i * 160}ms" fill="url(#g${i})" d="M${x0},${top} C${mx},${top} ${mx},${top} ${x1},${top} L${x1},${top + h1} C${mx},${top + h1} ${mx},${top + h0} ${x0},${top + h0} Z"/>`;
      flows += `<path class="db-flow" style="--fs:${(2.4 + i * .3).toFixed(1)}s" d="M${x0},${top + h1 / 2} C${mx},${top + h1 / 2} ${mx},${top + h0 / 2} ${x1},${top + h1 / 2}"/>`;
      if (loss[i] !== null) {
        const lh = Math.max(5, loss[i] / v[0] * maxH), y0 = top + h0 - lh, lx = x0 + 40, ly = H - 34;
        losses += `<path class="db-loss" style="--d:${700 + i * 160}ms" d="M${x0},${y0} C${lx},${y0} ${lx},${y0} ${lx + 10},${ly - 10} L${lx + 10 + lh},${ly - 10} C${lx + lh},${y0 + lh} ${lx},${y0 + lh} ${x0},${y0 + lh} Z"/>
          <g class="db-loss-lbl" style="--d:${800 + i * 160}ms"><text x="${lx + 18 + lh}" y="${ly - 6}" class="db-t-lv">${lv[i]}</text><text x="${lx + 18 + lh}" y="${ly + 10}" class="db-t-loss">${UI.num(pct[i], 2)}% · ${UI.gwh(loss[i], 1)} GWh</text></g>`;
      } else {
        losses += `<g class="db-loss-lbl" style="--d:800ms"><text x="${x0 + 40}" y="${H - 24}" class="db-t-lv">${lv[i]}</text><text x="${x0 + 40}" y="${H - 8}" class="db-t-wait">${i18n.t('db_no_dst')}</text></g>`;
      }
    }
    v.forEach((x, i) => {
      const hh = x === null ? h(v[i - 1]) : h(x);
      nodes += `<g class="db-node" style="--d:${i * 120}ms"><rect x="${X[i] - 14}" y="${top}" width="28" height="${hh}" rx="4" fill="${col[i]}"${x === null ? ' opacity=".25"' : ''}/>
        <text x="${i === 3 ? X[i] + 14 : i === 0 ? X[i] - 14 : X[i]}" y="${top - 22}" text-anchor="${i === 3 ? 'end' : i === 0 ? 'start' : 'middle'}" class="db-t-name">${UI.esc(names[i])}</text>
        <text x="${i === 3 ? X[i] + 14 : i === 0 ? X[i] - 14 : X[i]}" y="${top - 7}" text-anchor="${i === 3 ? 'end' : i === 0 ? 'start' : 'middle'}" class="db-t-val">${x === null ? '—' : UI.gwh(x, 1) + ' GWh'}</text></g>`;
    });
    const grads = [0, 1, 2].map(i => `<linearGradient id="g${i}" x1="0" x2="1"><stop offset="0" stop-color="${col[i]}" stop-opacity=".55"/><stop offset="1" stop-color="${col[i + 1]}" stop-opacity=".55"/></linearGradient>`).join('');
    return `<div class="db-sankey"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('លំហូរថាមពល និង Loss', 'Energy flow and loss')}"><defs>${grads}</defs>${bands}${flows}${losses}${nodes}</svg></div>
      <div class="flow-direct"><span class="flow-direct-line"></span>${i18n.t('direct_supply')}: <strong>${UI.gwh(b.direct)} GWh</strong> — ${L('មិនឆ្លងកាត់អនុស្ថានីយ៍បញ្ជូន ចូលផ្ទាល់ទៅចែកចាយ', 'does not pass a transmission substation, goes straight to Distribution')}</div>`;
  }

  /* attention rail: alerts first, then confirmations not done */
  function _rail(alerts, cf) {
    const conf = DataService.DEPTS.filter(d => (_dept === 'all' || d === _dept) && cf[d].state !== 'confirmed');
    if (!alerts.length && !conf.length) return `<div class="db-rail-ok">${UI.icon('check-circle')} ${L('គ្មានអ្វីត្រូវយកចិត្តទុកដាក់', 'Nothing needs attention')}</div>`;
    return `<div class="db-rail">${alerts.slice(0, 5).map((a, i) => `
      <div class="db-rail-row" style="--i:${i}"><span class="db-rail-dot bad"></span>
        <div class="db-rail-body"><div class="db-rail-where">${UI.esc(a.where)}</div><div class="db-rail-meta">${UI.deptChip(a.dept)} ${i18n.L(a.type_km, a.type_en)}</div></div>
        <div class="db-rail-val">${a.pct === null ? '' : UI.num(a.pct, 2) + '%'}<div class="db-rail-kwh">${a.kwh === null ? '' : UI.num(a.kwh) + ' kWh'}</div></div></div>`).join('')}
      ${conf.map((d, i) => `<div class="db-rail-row" style="--i:${alerts.length + i}"><span class="db-rail-dot warn"></span>
        <div class="db-rail-body"><div class="db-rail-where">${UI.deptLabel(d)}</div><div class="db-rail-meta">${L('មិនទាន់បញ្ជាក់ខែ', 'Month not confirmed')}</div></div>
        <div class="db-rail-val"><span class="badge badge-warning">${cf[d].state === 'pending' ? i18n.t('cf_pending') : i18n.t('cf_not_ready')}</span></div></div>`).join('')}
      ${Access.canRoute('/bal/confirm') ? `<div class="card-action db-rail-more" data-go="/bal/confirm">${i18n.t('details')} →</div>` : ''}</div>`;
  }

  /* count-up numbers, staggered entrance, draw-in — once per render; off when motion is off */
  function _animate($c) {
    const on = _motion();
    document.documentElement.dataset.motion = on ? 'on' : 'off';
    $c.querySelectorAll('.num[data-to]').forEach(el => {
      const to = parseFloat(el.dataset.to), dec = +el.dataset.dec, key = el.dataset.key;
      if (isNaN(to)) return;
      const from = _prev[key] === undefined ? 0 : _prev[key]; _prev[key] = to;
      if (!on || from === to) { el.textContent = UI.num(to, dec); return; }
      const t0 = performance.now(), ms = 800;
      const step = now => { const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = UI.num(from + (to - from) * e, dec); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    if (!on) { $c.querySelectorAll('.db-reveal').forEach(n => n.classList.add('is-in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .15 });
    $c.querySelectorAll('.db-reveal').forEach(n => io.observe(n));
  }

  function _topFeeders(m) {
    const ps = DstData.month(m).pairs.slice().sort((a, b) => (b.pct === null ? -1 : b.pct) - (a.pct === null ? -1 : a.pct));
    return ps.map(p => {
      const col = p.pct === null ? 'var(--c-muted)' : p.pct > 5 ? '#EF4444' : p.pct > 3 ? '#F59E0B' : '#10B981';
      const w = p.pct === null ? 0 : Math.min(110, p.pct / 5 * 110);
      return `<div class="feeder-rank-item" data-go="/dst/pairs">
        <span class="feeder-rank-id">${p.id}</span>
        <div class="feeder-rank-bar-wrap">
          <div class="feeder-rank-bar-row"><div class="feeder-rank-bar" style="width:${w}px;background:${col};opacity:.8;"></div>
            <span class="feeder-rank-pct" style="color:${col};">${p.pct === null ? UI.noData() : UI.num(p.pct, 2) + '%'}</span></div>
          <div class="feeder-rank-sub">${p.a} / ${p.b} · ${i18n.t('set')} ${p.set}</div>
        </div>
        <span class="feeder-rank-arrow">${UI.icon('chevron-right')}</span>
      </div>`;
    }).join('');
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
    const P0 = DataService.PILOT_LEVELS, PL = DstData.pilotLevels(b.month);
    const P = { l3: Object.assign({}, P0.l3, PL.l3), l4: Object.assign({}, P0.l4, PL.l4), l5: Object.assign({}, P0.l5, PL.l5) };
    const pilot = (p) => L(p.note_km, p.note_en);
    const N = {
      l1: L('Loss ខ្សែបញ្ជូន', 'Transmission line loss'), l2: L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'),
      dst: L('Loss ចែកចាយសរុប', 'Distribution loss, total'), l3: L('Loss Feeder 22 kV', '22 kV feeder loss'),
      l4: L('Loss កាប៊ីន', 'Cabin loss'), l5: L('Loss កាប៊ីន', 'Cabin loss'),
    };
    const sub = x => `<span class="lv-sub">${x}</span>`;
    const rows = [
      [`<strong>${N.l1}</strong>`, i18n.t('lv_l1'), UI.deptChip('trn'), UI.gwh(b.l1.kwh, 2), UI.lossPct(b.l1.pct, { warn: 3, crit: 5 }), UI.status(b.l1.status)],
      [`<strong>${N.l2}</strong>`, i18n.t('lv_l2'), UI.deptChip('trn'), UI.gwh(b.l2.kwh, 2), UI.lossPct(b.l2.pct, { warn: 3, crit: 5 }), UI.status(b.l2.status)],
      [`<strong>${N.dst}</strong>`, L('ថាមពលចែកចាយ − ថាមពលប្រើប្រាស់', 'dispatched − sold'), UI.deptChip('dst'), b.dst.kwh === null ? UI.noData() : UI.gwh(b.dst.kwh, 2), UI.lossPct(b.dst.pct), UI.status(b.dst.status)],
      [sub(N.l3), pilot(P.l3), UI.deptChip('dst'), UI.kwh(P.l3.kwh) + ' kWh', UI.lossPct(P.l3.pct), UI.status(P.l3.status)],
      [sub(N.l4), pilot(P.l4), UI.deptChip('dst'), P.l4.kwh === null ? UI.noData() : UI.kwh(P.l4.kwh) + ' kWh', UI.lossPct(P.l4.pct), UI.status(P.l4.status)],
      [sub(N.l5), pilot(P.l5), UI.deptChip('dst'), P.l5.kwh === null ? UI.noData() : UI.kwh(P.l5.kwh) + ' kWh', UI.lossPct(P.l5.pct), UI.status(P.l5.status)],
    ];
    return UI.table([
      { label: L('Loss', 'Loss') }, { label: L('ពី → ទៅ', 'From → to') }, { label: i18n.t('department') },
      { label: L('Loss (GWh)', 'Loss (GWh)'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') },
    ], rows, { cls: 'levels-table' }) +
      `<div class="note-line">${L('Loss Feeder និង Loss កាប៊ីន តាមគូ Feeder សំណុំ ១ (GS01‑F40 / GS11‑F9)។ Loss កាប៊ីនគណនាតែពេល EDC CHECK និង Billing ស្ថិតក្នុងរយៈពេលដូចគ្នា។', 'Feeder and cabin loss by feeder pair, Set 1 (GS01‑F40 / GS11‑F9). Cabin loss is calculated only when EDC CHECK and billing cover the same period.')}</div>`;
  }

  function _trendChart() {
    const ms = DataService.MONTHS;
    const q = ms.map(x => { const b = DataService.balance(x), d = BalanceScreen.tlntl(x).dst; return b.dst.pct === null || b.dst.negative ? null : { tl: d.tl / d.base * 100, ntl: d.ntl / d.base * 100 }; });
    Chart.stackedTrend(document.getElementById('dash-trend'), {
      tech: q.map(v => v && +v.tl.toFixed(2)), ntl: q.map(v => v && +v.ntl.toFixed(2)),
      months: ms.map(x => UI.monthLabel(x, true)), plan: PLAN_V(), planLabel: PLAN_TXT(),
    });
  }

  function _confirmHTML(cf) {
    const st = s => s.state === 'confirmed' ? `<span class="badge badge-success">${UI.icon('check')} ${i18n.t('cf_confirmed')}</span>`
      : s.state === 'pending' ? `<span class="badge badge-warning">${i18n.t('cf_pending')}</span>`
      : `<span class="badge badge-neutral">${i18n.t('cf_not_ready')}</span>`;
    const what = {
      gen: L('ថាមពលចេញ', 'Energy out'),
      trn: L('B, E និង Loss L1–L2', 'B, E and loss L1–L2'),
      dst: L('Loss L3–L5', 'Loss L3–L5'),
    };
    return `<div class="confirm-list">${DataService.DEPTS.filter(d => _dept === 'all' || d === _dept).map(d => `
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
    return DataService.COVERAGE.filter(c => _dept === 'all' || c.dept === _dept).map(c => {
      const p = c.hes / c.total * 100;
      return `<div class="cov-row">
        <div class="cov-head"><span>${UI.deptLabel(c.dept)}</span><strong>${c.hes} / ${c.total} · ${UI.num(p, 0)}%</strong></div>
        <div class="cov-bar"><div class="cov-fill" style="width:${p}%"></div></div>
        <div class="cov-sub">${i18n.L(c.label_km, c.label_en)} ${UI.srcBadge(c.src, c.src === 'study' ? '7.A.1' : '')}</div>
      </div>`;
    }).join('');
  }

  return { mount, unmount() {}, levelsTable: _levelsTable, flowHTML: _flowHTML };
})();
