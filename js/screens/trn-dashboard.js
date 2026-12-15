'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnDashboard — dashboard of the Transmission Department, laid out like the
   Generation dashboard: five headline cards, the energy flow (TrnGrid: national
   grid → GS → bays, from the Transmission master data in ELMS), the monthly
   loss trend with what needs attention, and two rankings (loss inside GS, line loss).
   Shown on /dashboard for a Transmission Department user, and on /trn/dashboard.
   ═══════════════════════════════════════════════════════════ */
const TrnDashboard = (() => {
  const L = (km, en) => i18n.L(km, en);
  const esc = v => UI.esc(String(v ?? ''));
  const pctOf = (a, b) => a == null || !b ? null : a / b * 100;

  function _spark(vals) {
    const v = vals.filter(x => x !== null && !isNaN(x));
    if (v.length < 2) return '';
    const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 32;
    const pts = vals.map((x, i) => x === null || x === undefined || isNaN(x) ? null : [i / (vals.length - 1) * W, H - 3 - (hi === lo ? .5 : (x - lo) / (hi - lo)) * (H - 6)]).filter(Boolean);
    return `<svg class="db-spark gen" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="M${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L')}"/></svg>`;
  }
  const card = (i, o) => `<div class="db-kpi${o.tone ? ' ' + o.tone : ''}" style="--i:${i}"${o.go ? ` data-kpi-go="${o.go}"` : ''}>
      <div class="db-kpi-top"><span class="db-kpi-dot" style="background:${o.color}"></span><span class="db-kpi-label" title="${esc(o.label)}">${o.label}</span></div>
      <div class="db-kpi-val"><span class="num" data-to="${o.value == null ? '' : o.value}" data-dec="${o.dec}" data-key="trn_${o.key}">${o.value == null ? '—' : UI.num(o.value, o.dec)}</span><span class="db-kpi-unit">${o.unit}</span></div>
      <div class="db-kpi-sub">${o.sub || ''}</div>
      ${o.spark || ''}${o.bar !== undefined ? `<div class="db-kpi-bar"><i style="width:${Math.min(100, Math.max(0, o.bar))}%"></i></div>` : ''}
    </div>`;

  function _hero(m, b, months) {
    const upTo = months.filter(x => x <= m);
    const bal = months.map(x => x > m ? null : DataService.balance(x));
    const prev = upTo.length > 1 ? DataService.balance(upTo[upTo.length - 2]) : null;
    const y = DataService.ytd(m);
    const ein = b.aTrn == null ? null : b.aTrn / 1e3, pein = prev && prev.aTrn != null ? prev.aTrn / 1e3 : null;
    const d = !TrnPeriod.isYtd(m) && ein != null && pein != null ? ein - pein : null;
    const delta = d == null ? '' : `<span class="db-delta ${Math.abs(d) < 1e-9 ? '' : d >= 0 ? 'good' : 'bad'}">${d >= 0 ? '▲' : '▼'} ${UI.num(Math.abs(d), 0)} MWh</span> <span class="db-delta-of">${L('ធៀបខែមុន', 'vs last month')}</span>`;
    const ms = TrnMeter.list(), mapped = ms.filter(x => x.bayId).length;
    const series = f => bal.map(x => x && x.aTrn != null ? f(x) : null);
    return [
      card(0, { key: 'in', go: '/trn/sources', label: L('ថាមពលចូលបញ្ជូន', 'Energy into transmission'), color: '#4F46E5', value: ein, dec: 0, unit: 'MWh', sub: delta || (TrnPeriod.isYtd(m) ? TrnPeriod.label(m) : L('ពីរោងចក្រ និងការនាំចូល', 'from plants and imports')), spark: _spark(series(x => x.aTrn / 1e3)) }),
      card(1, { key: 'trn', go: '/trn/loss', label: L('Loss បញ្ជូនសរុប', 'Total transmission loss'), color: '#DC2626', value: b.trn.pct, dec: 2, unit: '%', tone: b.trn.pct != null && b.trn.pct >= 3 ? 'bad' : '',
        sub: `${L('ពីដើមឆ្នាំ', 'Year to date')} ${y.trnPct == null ? '—' : UI.num(y.trnPct, 2) + '%'} · ${b.trn.kwh == null ? '—' : UI.num(b.trn.kwh / 1e3, 0)} MWh`, spark: _spark(series(x => x.trn.pct)) }),
      card(2, { key: 'l1', go: '/trn/loss', label: L('Line Loss (L1)', 'Line loss (L1)'), color: '#2563EB', value: b.l1.pct, dec: 2, unit: '%',
        sub: `${b.l1.kwh == null ? '—' : UI.num(b.l1.kwh / 1e3, 0)} MWh · ${L('ខ្សែ 115/230 kV', '115/230 kV lines')}`, spark: _spark(series(x => x.l1.pct)) }),
      card(3, { key: 'l2', go: '/trn/loss', label: L('Loss ក្នុង GS (L2)', 'Loss inside GS (L2)'), color: '#F97316', value: b.l2.pct, dec: 2, unit: '%',
        sub: `${b.l2.kwh == null ? '—' : UI.num(b.l2.kwh / 1e3, 0)} MWh · ${L('ត្រង់ស្វូ និង MV', 'transformers and MV')}`, spark: _spark(series(x => x.l2.pct)) }),
      card(4, { key: 'mapped', go: '/trn/meters', label: L('នាឡិកាស្ទង់ភ្ជាប់ទ្វារចរន្ត', 'Meters mapped to a feeder'), color: '#64748B', value: ms.length ? mapped / ms.length * 100 : null, dec: 0, unit: '%',
        sub: `${UI.num(mapped)} / ${UI.num(ms.length)} ${L('នាឡិកាស្ទង់', 'meters')}`, bar: ms.length ? mapped / ms.length * 100 : 0 }),
    ].join('');
  }

  function page() {
    const m = TrnPeriod.eff(DataService.getMonth()), b = TrnPeriod.balance(m), per = TrnPeriod.label(m);
    const months = DataService.yearMonths(m);
    const alerts = [].concat(...TrnPeriod.months(m).map(x => DataService.alerts(x))).filter(a => a.dept === 'trn' && (typeof Access === 'undefined' || Access.alertVisible(a)));
    const g = TrnGrid.model(m);
    return {
      html: `<div class="db2">` +
        `<div class="db-hero">${_hero(m, b, months)}</div>` +
        TrnGrid.html(m) +
        `<div class="dashboard-grid db-reveal" style="margin-bottom:var(--space-md);">
          ${UI.card({ title: UI.icon('activity') + ' ' + L('Loss បញ្ជូនប្រចាំខែ ឆ្នាំ ' + UI.khDigits(m.slice(0, 4)), 'Monthly transmission loss, ' + m.slice(0, 4)), sub: L('Line Loss (L1) + Loss ក្នុង GS (L2) · % នៃថាមពលចូល', 'Line loss (L1) + loss inside GS (L2) · % of energy in'), cls: 'col-span-2', body: '<div id="td-trend"></div>' })}
          ${UI.card({ title: UI.icon('alert-triangle') + ' ' + L('ត្រូវយកចិត្តទុកដាក់', 'Needs attention'), sub: per, right: `<span class="badge ${alerts.length ? 'badge-error' : 'badge-success'}">${alerts.length}</span>`, body: _rail(alerts) })}
        </div>` +
        `<div class="dashboard-grid-2 db-reveal">
          ${UI.card({ title: UI.icon('layers') + ' ' + L('GS ដែលមាន Loss ត្រង់ស្វូខ្ពស់', 'GS with the highest transformer loss'), sub: per + ' · ' + L('ថាមពលចូល − ថាមពលចេញ', 'energy in − energy out'), body: _topGs(g, m) })}
          ${UI.card({ title: UI.icon('network') + ' ' + L('Line Loss តាមខ្សែ', 'Line loss by line'), sub: per + ' · ' + L('ថាមពលផ្ញើ − ថាមពលទទួល', 'energy sent − energy received'), body: _lines(m) })}
        </div></div>`,
      /* Export: CSV / Excel of the headline figures, the GS and the lines; PDF prints the page */
      onExport(kind) {
        const n = v => v == null ? '' : Math.round(v * 100) / 100;
        const rows = [
          [L('សង្ខេប', 'Summary'), L('ថាមពលចូលបញ្ជូន', 'Energy into transmission'), '', n(b.aTrn / 1e3), '', ''],
          [L('សង្ខេប', 'Summary'), 'Line Loss (L1)', '', n(b.l1.kwh / 1e3), n(b.l1.pct), ''],
          [L('សង្ខេប', 'Summary'), 'Loss GS (L2)', '', n(b.l2.kwh / 1e3), n(b.l2.pct), ''],
          [L('សង្ខេប', 'Summary'), L('Loss បញ្ជូនសរុប', 'Total transmission loss'), '', n(b.trn.kwh / 1e3), n(b.trn.pct), ''],
        ].concat(g.nodes.filter(x => !x.imp).map(x => ['GS', x.code + (x.ab ? ' · ' + x.ab : ''), x.name, x.site ? n(x.site.ein) : '', x.site ? n(x.site.pct) : '', x.site ? x.site.bays.length + ' / ' + x.site.meters.length : '']))
          .concat(g.edges.map(e => [L('ខ្សែ', 'Line'), (e.lines.join(', ') || '—') + ' · ' + e.kv + ' kV', e.from + ' → ' + e.to, n(e.send), n(e.pct), n(e.loss)]));
        return TrnPeriod.download(kind, 'trn_dashboard', [L('ផ្នែក', 'Part'), L('ឈ្មោះ', 'Name'), L('ព័ត៌មាន', 'Detail'), 'MWh', '%', L('ទ្វារ / នាឡិកា · Loss MWh', 'Feeders / meters · loss MWh')], rows);
      },
      bind($c) {
        const data = months.map(x => { const bx = DataService.balance(x); return x > m || bx.aTrn == null ? null : bx; });
        Chart.bar($c.querySelector('#td-trend'), [
          { label: 'L1 · Line', color: '#2563EB', data: data.map(bx => bx ? +pctOf(bx.l1.kwh, bx.aTrn).toFixed(2) : null) },
          { label: 'L2 · GS', color: '#F97316', data: data.map(bx => bx ? +pctOf(bx.l2.kwh, bx.aTrn).toFixed(2) : null) },
        ], months.map(x => UI.monthLabel(x, true)), { unit: '%', stacked: true, height: 240, pointLabels: months.map(x => UI.monthLabel(x)) });
        TrnGrid.start($c, m);
        $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
        $c.querySelectorAll('.db-reveal').forEach(n => n.classList.add('is-in'));
      },
    };
  }

  /* what needs attention: the open Transmission alerts (same rail as Generation) */
  function _rail(alerts) {
    if (!alerts.length) return `<div class="db-rail-ok">${UI.icon('check-circle')} ${L('គ្មានអ្វីត្រូវយកចិត្តទុកដាក់', 'Nothing needs attention')}</div>`;
    return `<div class="db-rail">${alerts.slice(0, 5).map((a, i) => `
      <div class="db-rail-row" data-srch-item style="--i:${i}"><span class="db-rail-dot bad"></span>
        <div class="db-rail-body"><div class="db-rail-where">${esc(a.where)}</div><div class="db-rail-meta">${i18n.t(a.type)}${a.example ? ' · ' + i18n.t('al_example') : ''}</div></div>
        <div class="db-rail-val">${a.pct == null ? '' : UI.num(a.pct, 2) + '%'}<div class="db-rail-kwh">${a.kwh == null ? '' : UI.num(a.kwh) + ' ' + (a.unit || 'kWh')}</div></div></div>`).join('')}
      ${typeof Access === 'undefined' || Access.canRoute('/dst/alerts') ? `<div class="card-action db-rail-more" data-go="/dst/alerts">${i18n.t('details')} →</div>` : ''}</div>`;
  }
  const lossColor = p => p >= 3 ? '#DC2626' : p >= 2 ? '#F97316' : p >= 1 ? '#EAB308' : '#16A34A';
  function _topGs(g, m) {
    const rows = TrnPeriod.gsLoss(m);
    if (rows.length && rows[0].doc) {
      const top = rows.filter(r => r.loss > 0 && r.pct != null).sort((a, b) => b.loss - a.loss).slice(0, 8), mx = top.length ? top[0].loss : 1;
      return `<div style="padding:4px 0;">${UI.rankRows(top.map(r => ({ id: esc(r.code + (r.name && r.name !== r.code ? ' · ' + r.name : '')), sub: L('ត្រង់ស្វូ', 'Transformers') + ' · ' + UI.num(r.pct, 2) + '%',
        bar: r.loss / mx * 100, color: lossColor(r.pct * 5), val: UI.num(r.loss / 1e3, 0) + ' MWh' })))}</div>`;
    }
    const list = g.sites.filter(x => x.pct != null && x.loss != null).sort((a, b) => b.loss - a.loss).slice(0, 8);
    const max = list.length ? list[0].loss : 1;
    return `<div style="padding:4px 0;">${UI.rankRows(list.map(x => ({ id: esc(x.s.code + (x.s.short ? ' · ' + x.s.short : '')), sub: esc(x.s.name) + ' · ' + UI.num(x.pct, 2) + '%',
      bar: x.loss / max * 100, color: lossColor(x.pct), val: UI.num(x.loss, 0) + ' MWh' })))}</div>`;
  }
  function _lines(m) {
    const list = TrnPeriod.lineLoss(m).filter(r => !r.agg && r.pct != null && (!r.doc || r.send >= 1e6)).sort((a, b) => b.pct - a.pct).slice(0, 8);
    const max = list.length ? list[0].pct : 1;
    return `<div style="padding:4px 0;">${UI.rankRows(list.map(r => ({ id: r.doc ? esc(r.name) : 'Line ' + esc(r.id), sub: (r.doc ? 'Line ' + esc(r.id) : esc(r.from + ' → ' + r.to)) + ' · ' + r.kv + ' kV',
      bar: r.pct / max * 100, color: lossColor(r.pct), val: UI.num(r.pct, 2) + '%', right: UI.num(r.loss / 1e3, 0) + ' MWh' })))}</div>`;
  }

  return { page };
})();
