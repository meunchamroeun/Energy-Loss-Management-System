'use strict';
/* ═══════════════════════════════════════════════════════════
   Dashboard — Generation Department (landing page): dispatch against
   plan, the plants → substations flow (GenGrid), alerts and rankings.
   levelsTable / flowHTML stay for the Loss reports.
   ═══════════════════════════════════════════════════════════ */
const DashboardScreen = (() => {
  const L = (km, en) => i18n.L(km, en);

  i18n.add({
    db_total:      { en: 'Total loss',                     km: 'Loss សរុប' },
    db_total_meta: { en: 'All loss ÷ energy out of plants', km: 'Loss ទាំងអស់ ÷ ថាមពលចេញពីរោងចក្រ' },
    db_gwh_lost:   { en: 'MWh lost',                       km: 'MWh បាត់បង់' },
    db_vs_plan:    { en: 'vs {{p}} plan',                  km: 'ធៀបផែនការ {{p}}' },
    db_on_plan:    { en: 'Within plan',                    km: 'ក្នុងផែនការ' },
    db_over_plan:  { en: 'Above plan',                     km: 'លើសផែនការ' },
    db_no_dst:     { en: 'Waiting for billing',            km: 'រង់ចាំ Billing' },
    db_tl_est:     { en: 'TL (estimate)',                  km: 'TL (ប៉ាន់ស្មាន)' },
    db_ntl_est:    { en: 'NTL (estimate)',                 km: 'NTL (ប៉ាន់ស្មាន)' },
    db_trend:      { en: 'Distribution loss trend, 2026',  km: 'និន្នាការ Loss ចែកចាយ ឆ្នាំ ២០២៦' },
    db_trend_sub:  { en: 'TL (amber) + NTL (red) stacked · plan {{p}}', km: 'TL (លឿង) + NTL (ក្រហម) តម្រួតគ្នា · ផែនការ {{p}}' },
    db_plan_line:  { en: 'Plan {{p}}',                     km: 'ផែនការ {{p}}' },
    db_top_fd:     { en: 'Top loss feeders',               km: 'ទ្វារចរន្ត Loss ខ្ពស់បំផុត' },
    db_top_fd_sub: { en: 'Feeder pairs by feeder loss · pilot', km: 'គូទ្វារចរន្ត តាម Loss ទ្វារចរន្ត · សាកល្បង' },
    db_months:     { en: '{{n}} months with billing',      km: 'មាន Billing {{n}} ខែ' },
  });

  /* ═══ Generation dashboard: only what belongs to the Generation Department ═══ */
  const TYPE_ORDER = ['Hydro', 'Coal', 'Import', 'Laos (Hydro)', 'Solar', 'Fuel', 'Biomass', 'BESS'];
  const isPlanYear = m => m.slice(0, 4) === '2026';   /* the plant plans in ELMS are the 2026 plans */
  function _gen(m) {
    const rows = GenReport.rows();
    const val = (r, x) => GenReport.value(r, x);
    const total = x => rows.some(r => val(r, x) != null) ? GenReport.total(rows, x) : null;
    const mwh = x => x == null ? null : x / 1e3;
    const monthPlan = x => {
      const plans = GenReport.monthlyPlans(x);
      return rows.reduce((a, r) => a + (plans[r.id] ?? 0), 0);
    };
    const year = DataService.yearMonths(m);
    const upTo = year.filter(x => x <= m);
    const planned = rows.filter(r => (+r.plan || 0) > 0);
    return {
      rows, m,
      out: mwh(total(m)),
      prev: upTo.length > 1 ? mwh(total(upTo[upTo.length - 2])) : null,
      plan: monthPlan(m) / 1e3,
      ytd: upTo.reduce((a, x) => a + total(x), 0) / 1e3,
      annual: isPlanYear(m) ? rows.reduce((a, r) => a + (+r.plan || 0), 0) / 1e3 : 0,
      byMonth: year.map(x => x <= m ? mwh(total(x)) : null),
      planByMonth: year.map(x => monthPlan(x) / 1e3),
      reported: planned.filter(r => val(r, m) !== null && val(r, m) !== undefined).length,
      planned: planned.length,
      year,
    };
  }

  function mount() {
    /* a Transmission Department user lands on the Transmission dashboard (national grid, line and GS loss) */
    if (typeof Access !== 'undefined' && !Access.isAdmin() && (Access.role() || {}).dept === 'trn') return _trn();
    /* the Distribution Department and the Loss Management Office land on the distribution dashboard (LBP 09-2026, DP plan) */
    if (typeof Access !== 'undefined' && !Access.isAdmin() && ['role_dst', 'role_loss'].includes((Access.role() || {}).role)) return _dst();
    const m = DataService.getMonth();
    const g = _gen(m);
    const alerts = DataService.alerts(m).filter(a => a.dept === 'gen' && Access.alertVisible(a));
    const $c = document.getElementById('content');
    $c.innerHTML =
      UI.pageHeader({ title: UI.titleFor('/dashboard'), sub: L('ផលិតកម្ម · ថាមពលបញ្ចេញពីរោងចក្រ និងការនាំចូល', 'Generation · energy dispatched by plants and imports') }) +
      `<div class="db2">` +
      `<div class="db-hero">${_hero(g)}</div>` +
      GenGrid.html(m) +
      `<div class="dashboard-grid db-reveal" style="margin-bottom:var(--space-md);">
        ${UI.card({ title: UI.icon('activity') + ' ' + L('ថាមពលបញ្ចេញប្រចាំខែ ធៀបផែនការ ឆ្នាំ ' + UI.khDigits(m.slice(0, 4)), 'Monthly dispatch vs plan, ' + m.slice(0, 4)), sub: L('ផែនការ (ប្រផេះ) · ជាក់ស្តែង (ពណ៌) · GWh', 'Plan (grey) · actual (colour) · GWh'), cls: 'col-span-2', body: '<div id="db-gen-chart"></div>' })}
        ${UI.card({ title: UI.icon('alert-triangle') + ' ' + L('ត្រូវយកចិត្តទុកដាក់', 'Needs attention'), sub: UI.monthLabel(m), right: `<span class="badge ${alerts.length ? 'badge-error' : 'badge-success'}">${alerts.length}</span>`, body: _rail(alerts) })}
      </div>` +
      `<div class="dashboard-grid-2 db-reveal">
        ${UI.card({ title: UI.icon('layers') + ' ' + L('ថាមពលតាមប្រភេទប្រភព', 'Energy by source type'), sub: UI.monthLabel(m), body: _byType(g) })}
        ${UI.card({ title: UI.icon('zap') + ' ' + L('រោងចក្របញ្ចេញថាមពលច្រើនបំផុត', 'Top plants by dispatch'), sub: UI.monthLabel(m), body: _topPlants(g) })}
      </div></div>`;
    Chart.bar($c.querySelector('#db-gen-chart'), [
      { label: L('ផែនការ', 'Plan'), color: 'var(--c-border-2)', data: g.planByMonth.map(v => v ? Math.round(v / 100) / 10 : null) },
      { label: L('ជាក់ស្តែង', 'Actual'), color: 'var(--c-chart-1, #4F46E5)', data: g.byMonth.map(v => v === null ? null : Math.round(v / 100) / 10) },
    ], g.year.map(x => UI.monthLabel(x, true)), { unit: 'GWh', height: 240, pointLabels: g.year.map(x => UI.monthLabel(x)) });
    UI.bindPage($c);
    _animate($c);
    GenGrid.start($c, m);
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  function _trn() {
    const $c = document.getElementById('content');
    const body = TrnDashboard.page();
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor('/dashboard'), ytd: true, sub: L('នាយកដ្ឋានបញ្ជូន · ថាមពលចូល Loss ខ្សែ និង Loss ក្នុង GS', 'Transmission Department · energy in, line loss and loss inside the GS') }) + body.html;
    UI.bindPage($c, { onExport: body.onExport });
    body.bind($c);
    _animate($c);
  }

  function _dst() {
    const $c = document.getElementById('content');
    const body = DstDashboard.page();
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor('/dashboard'), sub: L('នាយកដ្ឋានអាជីវកម្មចែកចាយ · Loss ចែកចាយតាមអង្គភាព ធៀបផែនការ · LBP 09-2026', 'Distribution Department · distribution loss by unit against plan · LBP 09-2026') }) + body.html;
    UI.bindPage($c, { onExport: body.onExport });
    body.bind($c);
    _animate($c);
  }

  /* ── KPI cards ── */
  const _reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const _motion = () => Storage.get('motion') !== 'off' && !_reduced();
  let _prev = {};

  function _spark(vals, cls) {
    const v = vals.filter(x => x !== null && !isNaN(x));
    if (v.length < 2) return '';
    const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 32;
    const pts = vals.map((x, i) => x === null || x === undefined || isNaN(x) ? null : [i / (vals.length - 1) * W, H - 3 - (hi === lo ? .5 : (x - lo) / (hi - lo)) * (H - 6)]).filter(Boolean);
    const d = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
    return `<svg class="db-spark ${cls || ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>`;
  }
  function _hero(g) {
    const pct = (a, b) => a != null && b ? a / b * 100 : null;
    const delta = (now, before) => {
      if (now === null || before === null || before === undefined) return '';
      const d = now - before;
      return `<span class="db-delta ${Math.abs(d) < 1e-9 ? '' : d >= 0 ? 'good' : 'bad'}">${d >= 0 ? '▲' : '▼'} ${UI.num(Math.abs(d), 1)} MWh</span> <span class="db-delta-of">${L('ធៀបខែមុន', 'vs last month')}</span>`;
    };
    /* same counts as the «ថាមពលផលិត» and «ថាមពលនាំចូល» pages: rows of Tab 2 with a figure («-» = none) */
    const ge = g.out === null ? [] : DataService.genEnergy(g.m);
    const pl = ge.filter(r => r.type !== 't_import'), withVal = pl.filter(r => r.status === 'doc').length;
    const imp = ge.filter(r => r.type === 't_import');
    const impMwh = imp.length ? imp.reduce((a, r) => a + (r.phys || 0), 0) / 1e3 : null;
    const vsPlan = pct(g.out, g.plan), vsYear = pct(g.ytd, g.annual);
    const GO = { out: '/gen/energy-out', plan: '/gen/annual-plan', ytd: '/report/gen-monthly', data: '/gen/generated', imp: '/gen/imports' };
    const card = (i, o) => `<div class="db-kpi${o.tone ? ' ' + o.tone : ''}" style="--i:${i}"${GO[o.key] ? ` data-kpi-go="${GO[o.key]}"` : ''}>
      <div class="db-kpi-top"><span class="db-kpi-dot" style="background:${o.color}"></span><span class="db-kpi-label" title="${UI.esc(o.label)}">${o.label}</span></div>
      <div class="db-kpi-val"><span class="num" data-to="${o.value === null ? '' : o.value}" data-dec="${o.dec}" data-key="${o.key}">${o.value === null ? '—' : UI.num(o.value, o.dec)}</span><span class="db-kpi-unit">${o.unit}</span></div>
      <div class="db-kpi-sub">${o.sub || ''}</div>
      ${o.spark || ''}${o.bar !== undefined ? `<div class="db-kpi-bar"><i style="width:${Math.min(100, o.bar)}%"></i>${o.mark !== undefined ? `<b style="left:${o.mark}%"></b>` : ''}</div>` : ''}
    </div>`;
    return [
      card(0, { key: 'out', label: L('ថាមពលបញ្ចេញសរុប', 'Total dispatch'), color: '#4F46E5', value: g.out, dec: 1, unit: 'MWh', sub: delta(g.out, g.prev), spark: _spark(g.byMonth, 'gen') }),
      card(1, { key: 'plan', label: L('ធៀបផែនការខែ', 'Against the monthly plan'), color: '#0891B2', value: vsPlan, dec: 1, unit: '%', tone: vsPlan !== null && vsPlan < 90 ? 'bad' : '',
        sub: g.plan ? `${L('ផែនការ', 'Plan')} ${UI.num(g.plan, 0)} MWh` : L('មិនទាន់មានផែនការ', 'No plan yet'), bar: vsPlan === null ? 0 : vsPlan }),
      card(2, { key: 'ytd', label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), color: '#0D9488', value: g.ytd, dec: 0, unit: 'MWh',
        sub: g.annual ? `${UI.num(vsYear, 1)}% ${L('នៃផែនការឆ្នាំ', 'of the annual plan')}` : L('មិនទាន់មានផែនការ', 'No plan yet'), bar: vsYear === null ? 0 : vsYear }),
      card(3, { key: 'data', label: L('រោងចក្រមានទិន្នន័យ', 'Plants reported'), color: '#7C3AED', value: pl.length ? withVal / pl.length * 100 : null, dec: 0, unit: '%',
        sub: pl.length ? `${withVal} / ${pl.length} ${L('រោងចក្រ', 'plants')} · «-» ${pl.length - withVal}` : '', bar: pl.length ? withVal / pl.length * 100 : 0 }),
      card(4, { key: 'imp', label: L('ថាមពលនាំចូល', 'Imports'), color: '#64748B', value: impMwh, dec: 1, unit: 'MWh',
        sub: imp.length ? `${imp.length} ${L('ប្រភព', 'sources')} · ${L('វៀតណាម ឡាវ ថៃ', 'Vietnam, Laos, Thailand')}` : '' }),
    ].join('');
  }

  /* energy by source type: share bars */
  function _byType(g) {
    const sums = {};
    g.rows.forEach(r => { const v = GenReport.value(r, g.m); if (v > 0) sums[r.type] = (sums[r.type] || 0) + v / 1e3; });
    const tot = Object.values(sums).reduce((a, b) => a + b, 0);
    const color = k => (GenGrid.TYPE[k === 'Laos (Hydro)' ? 'Import' : k] || {}).c || '#94A3B8';
    const rows = TYPE_ORDER.filter(k => sums[k]).sort((a, b) => sums[b] - sums[a]).map(k => ({
      id: k, sub: UI.num(sums[k] / tot * 100, 1) + '%', bar: sums[k] / tot * 100, color: color(k), val: UI.num(sums[k], 0) + ' MWh' }));
    return `<div style="padding:4px 0;">${UI.rankRows(rows)}</div>`;
  }
  function _topPlants(g) {
    const list = g.rows.map(r => ({ r, v: (GenReport.value(r, g.m) || 0) / 1e3 })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 8);
    const max = list.length ? list[0].v : 1;
    return `<div style="padding:4px 0;">${UI.rankRows(list.map(({ r, v }) => ({ id: UI.esc(r.name), sub: UI.esc(r.src + ' · ' + r.type), bar: v / max * 100, val: UI.num(v, 0) + ' MWh' })))}</div>`;
  }

  /* attention rail: open Generation alerts */
  function _rail(alerts) {
    if (!alerts.length) return `<div class="db-rail-ok">${UI.icon('check-circle')} ${L('គ្មានអ្វីត្រូវយកចិត្តទុកដាក់', 'Nothing needs attention')}</div>`;
    return `<div class="db-rail">${alerts.slice(0, 5).map((a, i) => `
      <div class="db-rail-row" style="--i:${i}"><span class="db-rail-dot bad"></span>
        <div class="db-rail-body"><div class="db-rail-where">${UI.esc(a.where)}</div><div class="db-rail-meta">${i18n.t(a.type)}${a.example ? ' · ' + i18n.t('al_example') : ''}</div></div>
        <div class="db-rail-val">${a.pct === null || a.pct === undefined ? '' : UI.num(a.pct, 2) + '%'}<div class="db-rail-kwh">${a.kwh === null || a.kwh === undefined ? '' : UI.num(a.kwh) + ' ' + (a.unit || 'kWh')}</div></div></div>`).join('')}
      ${Access.canRoute('/dst/alerts') ? `<div class="card-action db-rail-more" data-go="/dst/alerts">${i18n.t('details')} →</div>` : ''}</div>`;
  }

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
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .05 });
    $c.querySelectorAll('.db-reveal').forEach(n => io.observe(n));
  }

  /* ── Five-level flow: plants → substations → (large customers | 22 kV feeders) → customers ── */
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
    const lossTxt = (pct, kwh) => pct === null ? UI.noData() : `${UI.num(pct, 2)}% · ${UI.mwh(kwh, 2)} MWh`;

    return `<div class="flow">
      ${node('node_a', UI.mwh(b.aTrn) + ' MWh', L('ទៅបណ្តាញបញ្ជូន', 'into transmission'), 'flow-gen')}
      ${arrow(i18n.t('nm_l1'), lossTxt(b.l1.pct, b.l1.kwh), UI.status(b.l1.status), i18n.t('role_trn'))}
      ${node('node_b', UI.mwh(b.B) + ' MWh', '', 'flow-trn')}
      ${arrow(i18n.t('nm_l2'), lossTxt(b.l2.pct, b.l2.kwh), UI.status(b.l2.status), i18n.t('role_trn'))}
      <div class="flow-split">
        ${node('node_cd', UI.mwh(b.CD) + ' MWh', L('ស្រង់លេខថ្ងៃទី ២៧', 'read on day 27'), 'flow-dst flow-small')}
        ${node('node_e', UI.mwh(b.E) + ' MWh', L('ផ្គត់ផ្គង់ទៅចែកចាយ', 'handed to Distribution'), 'flow-dst')}
      </div>
      ${arrow(i18n.t('dash_kpi_dst'), lossTxt(b.dst.pct, b.dst.kwh), UI.status(b.dst.status), i18n.t('role_dst'))}
      ${node('node_cust', dstMissing ? UI.noData() : UI.mwh(b.dst.sold) + ' MWh', L('ថាមពលប្រើប្រាស់ Upload ចូល OMMD', 'consumption uploaded to OMMD'), 'flow-dst')}
    </div>
    <div class="flow-direct">
      <span class="flow-direct-line"></span>
      ${i18n.t('direct_supply')}: <strong>${UI.mwh(b.direct)} MWh</strong> — ${L('មិនឆ្លងកាត់អនុស្ថានីយ៍បញ្ជូន ចូលផ្ទាល់ទៅចែកចាយ', 'does not pass a transmission substation, goes straight to Distribution')} ${UI.sampleBadge()}
    </div>`;
  }

  function _levelsTable(b) {
    const P0 = DataService.PILOT_LEVELS, PL = DstData.pilotLevels(b.month);
    const P = { l3: Object.assign({}, P0.l3, PL.l3), l4: Object.assign({}, P0.l4, PL.l4), l5: Object.assign({}, P0.l5, PL.l5) };
    const pilot = (p) => L(p.note_km, p.note_en);
    const N = {
      l1: L('Loss ខ្សែបញ្ជូន', 'Transmission line loss'), l2: L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'),
      dst: L('Loss ចែកចាយសរុប', 'Distribution loss, total'), l3: L('Loss ទ្វារចរន្ត 22 kV', '22 kV feeder loss'),
      l4: L('Loss កាប៊ីន · GS01‑F40', 'Cabin loss · GS01‑F40'), l5: L('Loss កាប៊ីន · GS11‑F9', 'Cabin loss · GS11‑F9'),
    };
    const sub = x => `<span class="lv-sub">${x}</span>`;
    const rows = [
      [`<strong>${N.l1}</strong>`, i18n.t('lv_l1'), UI.deptChip('trn'), UI.mwh(b.l1.kwh, 2), UI.lossPct(b.l1.pct, { warn: 3, crit: 5 }), UI.status(b.l1.status)],
      [`<strong>${N.l2}</strong>`, i18n.t('lv_l2'), UI.deptChip('trn'), UI.mwh(b.l2.kwh, 2), UI.lossPct(b.l2.pct, { warn: 3, crit: 5 }), UI.status(b.l2.status)],
      [`<strong>${N.dst}</strong>`, L('ថាមពលចែកចាយ − ថាមពលប្រើប្រាស់', 'dispatched − sold'), UI.deptChip('dst'), b.dst.kwh === null ? UI.noData() : UI.mwh(b.dst.kwh, 2), UI.lossPct(b.dst.pct), UI.status(b.dst.status)],
      [sub(N.l3), pilot(P.l3), UI.deptChip('dst'), UI.kwh(P.l3.kwh) + ' kWh', UI.lossPct(P.l3.pct), UI.status(P.l3.status)],
      [sub(N.l4), pilot(P.l4), UI.deptChip('dst'), P.l4.kwh === null ? UI.noData() : UI.kwh(P.l4.kwh) + ' kWh', UI.lossPct(P.l4.pct), UI.status(P.l4.status)],
      [sub(N.l5), pilot(P.l5), UI.deptChip('dst'), P.l5.kwh === null ? UI.noData() : UI.kwh(P.l5.kwh) + ' kWh', UI.lossPct(P.l5.pct), UI.status(P.l5.status)],
    ];
    return UI.table([
      { label: L('Loss', 'Loss') }, { label: L('ពី → ទៅ', 'From → to') }, { label: i18n.t('department') },
      { label: L('Loss (MWh)', 'Loss (MWh)'), align: 'r' }, { label: 'Loss %', align: 'r' }, { label: i18n.t('status') },
    ], rows, { cls: 'levels-table' }) +
      `<div class="note-line">${L('Loss ទ្វារចរន្ត និង Loss កាប៊ីន តាមគូទ្វារចរន្ត សំណុំ ១ (GS01‑F40 / GS11‑F9)។ Loss កាប៊ីនគណនាតែពេល EDC CHECK និង Billing ស្ថិតក្នុងរយៈពេលដូចគ្នា។', 'Feeder and cabin loss by feeder pair, Set 1 (GS01‑F40 / GS11‑F9). Cabin loss is calculated only when EDC CHECK and billing cover the same period.')}</div>`;
  }



  return { mount, unmount() { GenGrid.stop(); TrnGrid.stop(); if (typeof DstGrid !== 'undefined') DstGrid.stop(); }, levelsTable: _levelsTable, flowHTML: _flowHTML };
})();
