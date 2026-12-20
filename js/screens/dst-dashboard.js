'use strict';
/* ═══════════════════════════════════════════════════════════
   DstDashboard — dashboard of the Distribution Department and the Loss Management Office,
   laid out like the Generation and Transmission dashboards:
   · five headline cards from «LBP 09-2026» (EDC, Phnom Penh, 15 provinces, against the yearly plan);
   · the monthly and accumulated loss of EDC, with what needs attention;
   · units against their plan, dispatch and sales by month;
   · the Phnom Penh and Kandal distribution network from the DP plan (DCC, 18/11/2026) and the cabin inspections.
   Shown on /dashboard for role_dst and role_loss.
   ═══════════════════════════════════════════════════════════ */
const DstDashboard = (() => {
  const L = (km, en) => i18n.L(km, en);
  const esc = v => UI.esc(String(v ?? ''));
  const DP_URL = () => encodeURI(DstLbp.DP.file);

  function _spark(vals) {
    const v = vals.filter(x => x !== null && !isNaN(x));
    if (v.length < 2) return '';
    const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 32;
    const pts = vals.map((x, i) => x === null || x === undefined || isNaN(x) ? null : [i / (vals.length - 1) * W, H - 3 - (hi === lo ? .5 : (x - lo) / (hi - lo)) * (H - 6)]).filter(Boolean);
    return `<svg class="db-spark gen" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="M${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L')}"/></svg>`;
  }
  const card = (i, o) => `<div class="db-kpi${o.tone ? ' ' + o.tone : ''}" style="--i:${i}"${o.go ? ` data-kpi-go="${o.go}"` : ''}>
      <div class="db-kpi-top"><span class="db-kpi-dot" style="background:${o.color}"></span><span class="db-kpi-label" title="${esc(o.label)}">${o.label}</span></div>
      <div class="db-kpi-val"><span class="num" data-to="${o.value == null ? '' : o.value}" data-dec="${o.dec}" data-key="dst_${o.key}">${o.value == null ? '—' : UI.num(o.value, o.dec)}</span><span class="db-kpi-unit">${o.unit}</span></div>
      <div class="db-kpi-sub">${o.sub || ''}</div>
      ${o.spark || ''}${o.bar !== undefined ? `<div class="db-kpi-bar"><i style="width:${Math.min(100, Math.max(0, o.bar))}%"></i></div>` : ''}
    </div>`;
  const pctTxt = v => (v == null ? '—' : UI.num(v, 2) + '%');
  const lossColor = (p, plan) => (p < 0 ? '#7C3AED' : plan && p > plan ? '#DC2626' : plan && p > plan * 0.8 ? '#F97316' : '#16A34A');

  /* the period of the document: the month chosen, inside Jan 2024 – Sep 2026 */
  function period() {
    const mc = DstLbp.clamp(DataService.getMonth()), y = +mc.slice(0, 4), n = +mc.slice(5, 7);
    return { mc, y, n, ok: !!DstLbp.month('edc', y, n - 1), label: UI.monthLabel(mc) };
  }
  const accSeries = (id, y, n) => Array.from({ length: 12 }, (_, i) => (i < n && DstLbp.month(id, y, i) ? +DstLbp.upTo(id, y, i + 1).pct.toFixed(2) : null));
  const monSeries = (id, y, n) => Array.from({ length: 12 }, (_, i) => { const c = i < n ? DstLbp.month(id, y, i) : null; return c ? +c.pct.toFixed(2) : null; });
  const lastMonths = (p, k = 3) => Array.from({ length: Math.min(k, p.n) }, (_, j) => p.n - 1 - j);

  function _hero(p) {
    const ytd = id => DstLbp.upTo(id, p.y, p.n), plan = id => DstLbp.plan(id, p.y);
    const e = ytd('edc'), ep = plan('edc'), mo = DstLbp.month('edc', p.y, p.n - 1), prev = p.n > 1 ? DstLbp.month('edc', p.y, p.n - 2) : null;
    const pp = ytd('pp'), ppPlan = plan('pp'), pv = ytd('p15'), pvPlan = plan('p15');
    const units = DstLbp.UNITS.filter(u => !['edc', 'p15'].includes(u.id));
    const over = units.filter(u => { const c = ytd(u.id), pl = plan(u.id); return c && pl && c.pct > pl.pct; });
    const neg = units.filter(u => lastMonths(p).some(i => (DstLbp.month(u.id, p.y, i) || {}).pct < 0));
    const d = mo && prev ? mo.pct - prev.pct : null;
    const delta = d == null ? '' : `<span class="db-delta ${d <= 0 ? 'good' : 'bad'}">${d >= 0 ? '▲' : '▼'} ${UI.num(Math.abs(d), 2)} pt</span> <span class="db-delta-of">${L('ធៀបខែមុន', 'vs last month')}</span>`;
    return [
      card(0, { key: 'edc', go: '/dst/province', label: L(`Loss ចែកចាយ EDC មករា–${UI.monthLabel(p.mc, true)}`, `EDC distribution loss, Jan–${UI.monthLabel(p.mc, true)}`), color: '#4F46E5', value: e && +e.pct.toFixed(2), dec: 2, unit: '%',
        tone: e && ep && e.pct > ep.pct ? 'bad' : '', sub: `${L('ផែនការ', 'Plan')} ${pctTxt(ep && ep.pct)} · ${e ? UI.num(e.loss / 1e6, 1) : '—'} GWh`, spark: _spark(accSeries('edc', p.y, p.n)), bar: e && ep ? e.pct / ep.pct * 100 : undefined }),
      card(1, { key: 'month', go: '/report/dst-edc', label: L('Loss EDC ខែ', 'EDC loss in ') + UI.monthLabel(p.mc, true), color: '#0EA5E9', value: mo && +mo.pct.toFixed(2), dec: 2, unit: '%',
        sub: delta || (mo ? `${UI.num(mo.d / 1e6, 1)} GWh ${L('ចែកចាយ', 'dispatched')}` : ''), spark: _spark(monSeries('edc', p.y, p.n)) }),
      card(2, { key: 'pp', go: '/dst/province', label: L('ក្រុងភ្នំពេញ (បង្គរ)', 'Phnom Penh (to date)'), color: '#2563EB', value: pp && +pp.pct.toFixed(2), dec: 2, unit: '%',
        sub: `${L('ផែនការ', 'Plan')} ${pctTxt(ppPlan && ppPlan.pct)} · ${pp ? UI.num(pp.d / 1e6, 0) : '—'} GWh`, spark: _spark(accSeries('pp', p.y, p.n)) }),
      card(3, { key: 'p15', go: '/dst/province', label: L('១៥ ខេត្ត (បង្គរ)', '15 provinces (to date)'), color: '#F97316', value: pv && +pv.pct.toFixed(2), dec: 2, unit: '%',
        sub: `${L('ផែនការ', 'Plan')} ${pctTxt(pvPlan && pvPlan.pct)} · ${pv ? UI.num(pv.d / 1e6, 0) : '—'} GWh`, spark: _spark(accSeries('p15', p.y, p.n)) }),
      card(4, { key: 'watch', go: '/report/dst-lbp', label: L('អង្គភាពត្រូវតាមដាន', 'Units to watch'), color: '#DC2626', value: over.length + neg.length, dec: 0, unit: L('អង្គភាព', 'units'), tone: over.length ? 'bad' : '',
        sub: `${UI.num(over.length)} ${L('លើសផែនការ', 'over plan')} · ${UI.num(neg.length)} ${L('មានខែអវិជ្ជមាន (៣ខែចុង)', 'with a negative month (last 3)')}` }),
    ].join('');
  }

  /* what needs attention: units over plan, negative months, open inspections, alerts */
  function _rail(p) {
    const items = [];
    DstLbp.UNITS.filter(u => !['edc', 'p15'].includes(u.id)).forEach(u => {
      const c = DstLbp.upTo(u.id, p.y, p.n), pl = DstLbp.plan(u.id, p.y);
      if (c && pl && c.pct > pl.pct) items.push({ sev: 'bad', where: DstLbp.name(u), meta: L('បាត់បង់លើសផែនការ', 'Loss above plan') + ' ' + pctTxt(pl.pct), val: pctTxt(c.pct), go: '/report/dst-trend' });
      const negs = lastMonths(p).filter(i => (DstLbp.month(u.id, p.y, i) || {}).pct < 0);
      if (negs.length) { const i = negs[0], mm = DstLbp.month(u.id, p.y, i);
        items.push({ sev: 'warn', where: DstLbp.name(u), meta: L('លក់លើសចែកចាយ ខែ', 'Sales above dispatch in ') + UI.monthLabel(p.y + '-' + String(i + 1).padStart(2, '0'), true) + ' · ' + L('ពិនិត្យអំណាន និង Billing', 'check readings and billing'), val: pctTxt(mm.pct), kwh: UI.num(mm.loss) + ' kWh', go: '/dst/province' }); }
    });
    const open = DstMaster.list('insp').filter(x => ['open', 'doing'].includes(x.status));
    if (open.length) items.push({ sev: 'insp', where: L('កាប៊ីនរង់ចាំការពិនិត្យ', 'Cabins waiting for inspection'), meta: [...new Set(open.map(x => x.unit))].join(', ') + ' · ' + L('លិខិត ១៤៤២', 'letter 1442'), val: UI.num(open.length), go: '/report/dst-inspect' });
    const order = { bad: 0, insp: 1, warn: 2 };
    items.sort((a, b) => order[a.sev] - order[b.sev]);
    if (!items.length) return `<div class="db-rail-ok">${UI.icon('check-circle')} ${L('គ្មានអ្វីត្រូវយកចិត្តទុកដាក់', 'Nothing needs attention')}</div>`;
    return `<div class="db-rail">${items.slice(0, 6).map((a, i) => `
      <div class="db-rail-row" style="--i:${i};cursor:pointer" data-go="${a.go}"><span class="db-rail-dot ${a.sev === 'bad' ? 'bad' : 'warn'}"></span>
        <div class="db-rail-body"><div class="db-rail-where">${esc(a.where)}</div><div class="db-rail-meta">${esc(a.meta)}</div></div>
        <div class="db-rail-val">${a.val}<div class="db-rail-kwh">${a.kwh || ''}</div></div></div>`).join('')}
      ${items.length > 6 ? `<div class="card-action db-rail-more" data-go="/report/dst-lbp">${L('មើលទាំងអស់', 'See all')} (${items.length}) →</div>` : ''}</div>`;
  }

  /* units against their yearly plan, highest first */
  function _units(p) {
    const list = DstLbp.UNITS.filter(u => !u.parent && !['edc', 'p15'].includes(u.id)).map(u => ({ u, c: DstLbp.upTo(u.id, p.y, p.n), pl: DstLbp.plan(u.id, p.y) }))
      .filter(x => x.c).sort((a, b) => b.c.pct - a.c.pct);
    const max = Math.max(...list.map(x => Math.max(x.c.pct, x.pl ? x.pl.pct : 0)), 1);
    const more = list.length > 8 && Access.canRoute('/dst/province') ? `<div class="card-action db-rail-more" data-go="/dst/province">${L('អង្គភាពទាំងអស់', 'All units')} (${UI.num(list.length)}) →</div>` : '';
    return `<div style="padding:4px 0;">${UI.rankRows(list.slice(0, 8).map(x => ({ id: esc(DstLbp.name(x.u)), sub: `${L('ផែនការ', 'Plan')} ${pctTxt(x.pl && x.pl.pct)} · ${UI.num(x.c.d / 1e6, 1)} GWh`,
      bar: Math.max(0, x.c.pct) / max * 100, color: lossColor(x.c.pct, x.pl && x.pl.pct), val: pctTxt(x.c.pct), right: x.pl ? (x.c.pct - x.pl.pct >= 0 ? '+' : '') + UI.num(x.c.pct - x.pl.pct, 2) + ' pt' : '' })))}${more}</div>`;
  }

  /* the DP plan: Phnom Penh and Kandal network (DCC) */
  function _dp() {
    const D = DstLbp.DP, trTotal = D.tr.reduce((t, x) => t + x[1], 0);
    const stat = (v, l) => `<div class="dsd-stat"><div class="dsd-stat-v">${UI.num(v)}</div><div class="dsd-stat-l">${l}</div></div>`;
    return `<div class="dsd-dp">
      <div class="dsd-section-label">${L('សង្ខេបបណ្តាញ', 'Network inventory')}</div>
      <div class="dsd-stats">${stat(D.gs.length, L('អនុស្ថានីយ GS', 'Substations (GS)'))}<div class="dsd-stat"><div class="dsd-stat-v dsd-stat-v-long">${L('មិនទាន់មានទិន្នន័យ', 'Data unavailable')}</div><div class="dsd-stat-l">${L('ទ្វារចរន្ត 22 kV', 'Feeder 22 kV')}</div></div>${stat(D.lbs, 'LBS')}${stat(trTotal, L('ស្លាក MVA', 'MVA labels'))}${stat(D.codes, L('កូដប៉ុស្តិ៍/កាប៊ីន', 'Post / cabin codes'))}</div>
      <details class="dsd-disclosure">
        <summary><span class="dsd-disclosure-title">${L('ស្លាក MVA លើប្លង់', 'MVA labels on the plan')}</span><span class="dsd-disclosure-count">${UI.khDigits(String(trTotal))} ${L('ស្លាក', 'labels')}</span>${UI.icon('chevron-right')}</summary>
        <div class="dsd-disclosure-body"><div class="dsd-tr">${D.tr.map(([k, n]) => `<span class="badge badge-neutral">${esc(k)} × ${n}</span>`).join(' ')}</div></div>
      </details>
      <details class="dsd-disclosure">
        <summary><span class="dsd-disclosure-title">${L('បញ្ជីអនុស្ថានីយ GS', 'Substation (GS) list')}</span><span class="dsd-disclosure-count">${UI.khDigits(String(D.gs.length))} ${L('ទីតាំង', 'locations')}</span>${UI.icon('chevron-right')}</summary>
        <div class="dsd-disclosure-body"><div class="dsd-gs">${D.gs.map(g => `<span class="dsd-chip"${(D.src || []).includes(g) ? ` title="${L('ប្រភពចូលពីក្រៅតំបន់ · មិនដាក់លើផែនទី', 'Source from outside the area · not placed on the map')}" style="opacity:.6;border-style:dashed"` : ''}>${esc(g)}${D.alias && D.alias[g] ? ` <span class="muted-sm">= ${esc(D.alias[g])}</span>` : ''}</span>`).join('')}</div></div>
      </details>
      <details class="dsd-disclosure dsd-notes">
        <summary><span class="dsd-disclosure-title">${L('ប្រភព និងកំណត់សម្គាល់', 'Source and notes')}</span>${UI.icon('chevron-right')}</summary>
        <div class="dsd-disclosure-body">
          <div class="note-line">${L('ចំនួនរាប់ពីស្លាកលើប្លង់ (ប្លង់គ្មានតារាងសរុប) · ប្លង់មិនមានបញ្ជីទ្វារចរន្ត និងត្រង់ស្វូពេញលេញ · ខ្សែដាច់ៗ = ប្រភពពីក្រៅតំបន់', 'Counts are of the labels on the plan (the plan has no totals) · the plan does not include a complete feeder and transformer list · dashed = source from outside the area')}</div>
          <div class="note-line">${L('ប្លង់ប្រព័ន្ធចែកចាយ ភ្នំពេញ និងកណ្តាល · ធ្វើបច្ចុប្បន្នភាព', 'Phnom Penh and Kandal distribution diagram · updated')} ${i18n.L(UI.khDigits(D.updated.split('-').reverse().join('/')), D.updated.split('-').reverse().join('/'))} · ${esc(D.by)}
            · <a href="${DP_URL()}" target="_blank" rel="noopener">${UI.icon('file-text')} ${L('បើកប្លង់ DP (PDF)', 'Open DP plan (PDF)')}</a></div>
        </div>
      </details>
    </div>`;
  }

  /* cabin inspections: by status and by kind of cause */
  function _insp() {
    const list = DstMaster.list('insp');
    const by = (arr, f) => arr.reduce((o, x) => (o[f(x)] = (o[f(x)] || 0) + 1, o), {});
    const st = by(list, x => x.status), kind = by(list, x => (DstMaster.cause(x.cause) || [, 'other'])[1]);
    const total = list.length || 1;
    const KIND = [['TL', L('បច្ចេកទេស (TL)', 'Technical (TL)'), '#2563EB'], ['NTL', L('មិនមែនបច្ចេកទេស (NTL)', 'Non-technical (NTL)'), '#DC2626'], ['other', L('ផ្សេងៗ', 'Other'), '#64748B']];
    return `<div class="dsd-insp">
      <section class="dsd-insp-section">
        <h3 class="dsd-section-label">${L('ស្ថានភាពការចុះពិនិត្យ', 'Inspection status')}</h3>
        <div class="dsd-stats dsd-insp-stats">${DstMaster.INSP_STATUS.map(([k, km, en]) => `<div class="dsd-stat"><div class="dsd-stat-v">${UI.num(st[k] || 0)}</div><div class="dsd-stat-l">${L(km, en)}</div></div>`).join('')}</div>
      </section>
      <section class="dsd-insp-section">
        <h3 class="dsd-section-label">${L('ចែកតាមប្រភេទមូលហេតុ', 'By cause type')}</h3>
        ${UI.rankRows(KIND.map(([k, l, c]) => ({ id: l, sub: '', bar: (kind[k] || 0) / total * 100, color: c, val: UI.num(kind[k] || 0) })))}
      </section>
      <div class="note-line">${L('ពីលិខិត ១៤៤២ និងការចុះពិនិត្យក្នុង ELMS', 'From letter 1442 and the inspections recorded in ELMS')}
        ${Access.canRoute('/report/dst-inspect') ? ` · <a href="#/report/dst-inspect">${L('ទម្រង់លិខិត', 'Letter form')}</a>` : ''}</div>
    </div>`;
  }

  function page() {
    const p = period();
    if (!p.ok) return { html: `<div class="card"><div class="card-body">${UI.noData()}</div></div>`, bind() {}, onExport: () => false };
    const yk = UI.khDigits(p.y);
    return {
      html: `<div class="db2">` +
        `<div class="db-hero">${_hero(p)}</div>` +
        (typeof DstGrid !== 'undefined' ? DstGrid.html() : '') +
        (DataService.getMonth() > DstLbp.LAST ? `<div class="gfr-note">${L(`LBP មានតួលេខដល់ ${UI.monthLabel(DstLbp.LAST)} · ផ្ទាំងនេះបង្ហាញ ${UI.monthLabel(DstLbp.LAST)} · បញ្ចូលខែថ្មីនៅ «បញ្ចូល LBP ប្រចាំខែ»`, `LBP has figures up to ${UI.monthLabel(DstLbp.LAST)} · this dashboard shows ${UI.monthLabel(DstLbp.LAST)} · enter a new month in «Monthly LBP input»`)}</div>` : '') +
        `<div class="dashboard-grid db-reveal" style="margin-bottom:var(--space-md);">
          ${UI.card({ title: UI.icon('activity') + ' ' + L('Loss ចែកចាយ EDC ឆ្នាំ ' + yk, 'EDC distribution loss, ' + p.y), sub: L('ប្រចាំខែ · បង្គរ · បង្គរឆ្នាំមុន · ខ្សែបៃតង = ផែនការ', 'Monthly · accumulated · last year accumulated · green line = plan'), cls: 'col-span-2',
            right: Access.canRoute('/report/dst-edc') ? `<a class="btn btn-ghost btn-sm" href="#/report/dst-edc">${UI.icon('file-text')} ${L('ទម្រង់', 'Form')}</a>` : '', body: '<div id="dd-trend"></div>' })}
          ${UI.card({ title: UI.icon('alert-triangle') + ' ' + L('ត្រូវយកចិត្តទុកដាក់', 'Needs attention'), sub: p.label, body: _rail(p) })}
        </div>` +
        `<div class="dashboard-grid-2 db-reveal" style="margin-bottom:var(--space-md);">
          ${UI.card({ title: UI.icon('layers') + ' ' + L('Loss តាមអង្គភាព ធៀបផែនការ', 'Loss by unit against plan'), sub: L(`មករា–${UI.monthLabel(p.mc, true)} ${yk}`, `Jan–${UI.monthLabel(p.mc, true)} ${p.y}`) + ' · LBP 09-2026',
            right: Access.canRoute('/report/dst-lbp') ? `<a class="btn btn-ghost btn-sm" href="#/report/dst-lbp">${UI.icon('file-text')} LBP</a>` : '', body: _units(p) })}
          ${UI.card({ title: UI.icon('zap') + ' ' + L('ថាមពលចែកចាយ និងលក់ EDC ប្រចាំខែ', 'EDC dispatch and sales by month'), sub: 'GWh · ' + p.y, body: '<div id="dd-energy"></div>' })}
        </div>` +
        `<div class="dashboard-grid-2 db-reveal">
          ${UI.card({ title: UI.icon('network') + ' ' + L('បណ្តាញចែកចាយ ភ្នំពេញ និងកណ្តាល (DP)', 'Phnom Penh and Kandal network (DP)'), sub: L('ប្លង់ប្រតិបត្តិការ និងប្រព័ន្ធចែកចាយ ក្នុងភ្នំពេញ និងខេត្តកណ្តាល', esc(DstLbp.DP.title)), body: _dp() })}
          ${UI.card({ title: UI.icon('clipboard') + ' ' + L('ការចុះពិនិត្យកាប៊ីន', 'Cabin inspections'), sub: L('តាមស្ថានភាព និងប្រភេទមូលហេតុ', 'By status and kind of cause'), body: _insp() })}
        </div></div>`,
      onExport(kind) {
        if (!['csv', 'xls'].includes(kind)) return false;
        const rows = DstLbp.UNITS.map(u => { const c = DstLbp.upTo(u.id, p.y, p.n), pl = DstLbp.plan(u.id, p.y);
          return [u.en, u.parent ? (DstLbp.unit(u.parent) || {}).en : '', c ? Math.round(c.d) : '', c ? Math.round(c.s) : '', c ? Math.round(c.loss) : '', c ? c.pct.toFixed(2) : '', pl ? Math.round(pl.s) : '', pl ? pl.pct.toFixed(2) : '']; });
        ExportService.csv(`ELMS_distribution_dashboard_${p.mc}`, ['Unit', 'Province', `Dispatch Jan-${p.mc} kWh`, 'Sales kWh', 'Loss kWh', 'Loss %', `Plan sales ${p.y} kWh`, 'Plan %'], rows);
        return true;
      },
      bind($c) {
        const ms = Array.from({ length: 12 }, (_, i) => p.y + '-' + String(i + 1).padStart(2, '0'));
        const pl = DstLbp.plan('edc', p.y);
        const mon = monSeries('edc', p.y, p.n);
        Chart.line($c.querySelector('#dd-trend'), [
          { label: L('ប្រចាំខែ ', 'Monthly ') + p.y, color: 'var(--c-chart-1)', data: mon, flags: mon.map(v => v !== null && v < 0) },
          { label: L('បង្គរ ', 'Accumulated ') + p.y, color: 'var(--c-chart-2)', data: accSeries('edc', p.y, p.n) },
          ...(DstLbp.year('edc', p.y - 1) ? [{ label: L('បង្គរ ', 'Accumulated ') + (p.y - 1), color: 'var(--c-border-2)', data: accSeries('edc', p.y - 1, 12) }] : []),
        ], ms.map(x => UI.monthLabel(x, true)), { unit: '%', height: 240, pointLabels: ms.map(x => UI.monthLabel(x)), refLines: pl ? [{ value: +pl.pct.toFixed(2), color: 'var(--c-success)', label: L('ផែនការ ', 'Plan ') + pl.pct.toFixed(2) + '%' }] : [] });
        const e = DstLbp.year('edc', p.y);
        Chart.bar($c.querySelector('#dd-energy'), [
          { label: L('ចែកចាយ', 'Dispatch'), color: 'var(--c-chart-1)', data: e.d.map((v, i) => (i < p.n && Number.isFinite(v) ? Math.round(v / 1e5) / 10 : null)) },
          { label: L('លក់', 'Sales'), color: 'var(--c-chart-3)', data: e.s.map((v, i) => (i < p.n && Number.isFinite(v) ? Math.round(v / 1e5) / 10 : null)) },
        ], ms.map(x => UI.monthLabel(x, true)), { unit: 'GWh', height: 240, pointLabels: ms.map(x => UI.monthLabel(x)) });
        $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
        if (typeof DstGrid !== 'undefined') DstGrid.start($c);
        $c.querySelectorAll('.db-reveal').forEach(n => n.classList.add('is-in'));
      },
    };
  }

  return { page };
})();
