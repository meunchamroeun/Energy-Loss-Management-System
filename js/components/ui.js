'use strict';
/* ═══════════════════════════════════════════════════════════
   UI — shared helpers for ELMS screens
   (format, data status, sample badge, page header, tables)
   ═══════════════════════════════════════════════════════════ */
const UI = (() => {
  const L = (km, en) => i18n.L(km, en);

  const MONTHS_KM = ['មករា','កុម្ភៈ','មីនា','មេសា','ឧសភា','មិថុនា','កក្កដា','សីហា','កញ្ញា','តុលា','វិច្ឆិកា','ធ្នូ'];
  const MONTHS_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const KH_DIGITS = '០១២៣៤៥៦៧៨៩';

  function khDigits(s) { return String(s).replace(/[0-9]/g, d => KH_DIGITS[d]); }

  function monthLabel(key, short = false) {
    const [y, m] = key.split('-').map(Number);
    if (i18n.isKhmer()) return MONTHS_KM[m - 1] + (short ? '' : ' ' + khDigits(y));
    return MONTHS_EN[m - 1] + (short ? '' : ' ' + y);
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── Numbers ───────────────────────────────────────────── */
  function num(v, dec = 0) {
    if (v === null || v === undefined || v === '' || !Number.isFinite(Number(v))) return '—';   /* a missing value never prints as "null" or "NaN" */
    return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  /* A missing value is shown as "No data", never as 0 */
  function kwh(v, dec = 0)  { const s = num(v, dec); return s === '—' ? noData() : s; }
  function mwh(v, dec = 1)  { return v === null || v === undefined || !Number.isFinite(Number(v)) ? noData() : num(v / 1e3, dec); }
  function pct(v, dec = 2)  { return v === null || v === undefined || !Number.isFinite(Number(v)) ? noData() : num(v, dec) + '%'; }
  function noData() { return `<span class="nodata" title="${esc(i18n.t('no_data_hint'))}">${i18n.t('no_data')}</span>`; }

  function lossColor(v, warn = 3, crit = 5) {
    if (!Number.isFinite(v)) return 'var(--c-muted)';
    if (v < 0) return '#3B82F6';
    if (v >= crit) return '#EF4444';
    return v >= warn ? '#F59E0B' : '#10B981';
  }

  function lossValue(text, v, { warn = 3, crit = 5 } = {}) {
    if (!Number.isFinite(v)) return esc(text);
    let cls = 'normal';
    if (v < 0) cls = 'negative';
    else if (v >= crit) cls = 'critical';
    else if (v >= warn) cls = 'warning';
    return `<span class="loss-pct ${cls}">${esc(text)}</span>`;
  }

  function lossPct(v, thresholds) {
    return v == null ? noData() : lossValue(num(v, 2) + '%', v, thresholds);
  }

  /* ── Data status chip (on every value) ─────────────────── */
  const STATUS = {
    measured:  { cls: 'st-measured',  key: 'st_measured' },
    estimated: { cls: 'st-estimated', key: 'st_estimated' },
    manual:    { cls: 'st-manual',    key: 'st_manual' },
    missing:   { cls: 'st-missing',   key: 'st_missing' },
    partial:   { cls: 'st-partial',   key: 'st_partial' },
    doc:       { cls: 'st-measured',  key: 'st_doc' },      /* figure taken from the department's workbook */
  };
  function status(st) {
    if (st === 'na') return `<span class="st-chip st-na">—</span>`;
    const s = STATUS[st] || STATUS.missing;
    return `<span class="st-chip ${s.cls}"><i></i>${i18n.t(s.key)}</span>`;
  }
  function statusLegend() {
    return `<div class="st-legend">${['measured', 'estimated', 'manual', 'missing'].map(status).join('')}</div>`;
  }

  /* ── Source badges ─────────────────────────────────────── */
  /* Demo rule: no sample / study / to-confirm labels in the UI. Data sources and open points
     are documented in README.md and in code comments only. */
  function sampleBadge() { return ''; }
  function studyBadge() { return ''; }
  function srcBadge() { return ''; }
  function confirmBadge() { return ''; }

  /* Who confirmed: a department key (role_…) is shown in the UI language; a person's name as is */
  function who(by) { return by && String(by).startsWith('role_') ? i18n.t(by) : (by || ''); }
  function deptLabel(d) { return i18n.t({ gen: 'role_gen', trn: 'role_trn', dst: 'role_dst' }[d] || d); }
  function deptChip(d) { return `<span class="dept-chip dept-${d}">${deptLabel(d)}</span>`; }

  /* ── Period: chips Month | Last month | YTD | Custom ──────
     ELMS works per month. Month = latest month, Last month = the one
     before it, YTD = January up to the selected month (on pages that
     have it), Custom = pick any month. */
  function _mode() { return Storage.get('period_mode') || ''; }
  function isYtd() { return _mode() === 'ytd'; }
  function _latest() { return DataService.latestDataMonth(); }
  function _prev() { const ms = DataService.MONTHS; return ms[ms.indexOf(_latest()) - 1]; }
  function activePreset() {
    const m = DataService.getMonth(), md = _mode();
    if (md === 'ytd') return 'ytd';
    if (md === 'custom') return 'custom';
    return m === _latest() ? 'month' : m === _prev() ? 'last' : 'custom';
  }
  function ytdLabel(m) { return i18n.L(`មករា–${monthLabel(m, true)} (YTD)`, `Jan–${monthLabel(m, true)} (YTD)`); }

  function monthSelect() {
    return `<div class="period-month-picker">${monthYearPicker({ id: 'page-month', value: DataService.getMonth() })}</div>`;
  }
  function bindMonthSelect(root) {
    bindMonthYearPicker(root);
    root.querySelector('#page-month')?.addEventListener('change', e => {
      DataService.setMonth(e.target.value);
      Router.reload();
    });
  }

  const EXPORT_ICO = {
    dl:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    chev: '<svg class="export-dd-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>',
    csv:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    xls:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    pdf:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  };
  function exportDD() {
    return `<div class="export-dd-wrap">
      <button class="export-dd-btn" data-exp-btn>${EXPORT_ICO.dl} ${i18n.t('exp_btn')} ${EXPORT_ICO.chev}</button>
      <div class="export-dd-menu" data-exp-menu style="display:none;">
        <div class="export-dd-label">${i18n.t('exp_label')}</div>
        <button class="export-dd-item" data-exp="csv">${EXPORT_ICO.csv} CSV (.csv)</button>
        <button class="export-dd-item" data-exp="xls">${EXPORT_ICO.xls} Excel (.xls)</button>
        <button class="export-dd-item" data-exp="pdf">${EXPORT_ICO.pdf} PDF</button>
      </div>
    </div>`;
  }
  function _tableRows(t) {
    /* rows hidden by the page search are left out */
    return [...t.querySelectorAll('tr')].filter(tr => !tr.classList.contains('srch-hide') && tr.style.display !== 'none')
      .map(tr => [...tr.children].map(td => td.innerText.replace(/\s+/g, ' ').trim()));
  }
  function _doExport(kind, root) {
    const name = 'ELMS_' + (Router.current() || 'page').replace(/\//g, '_').replace(/^_/, '') + '_' + (isYtd() ? 'YTD_' : '') + DataService.getMonth();
    if (kind === 'pdf') { window.print(); return; }
    const searching = typeof SearchKit !== 'undefined' && SearchKit.query();
    const legacy = root.querySelector('[data-legacy-csv]');
    if (kind === 'csv' && legacy && !searching) { legacy.click(); return; }
    /* with a search: the first table that still has rows, filtered rows only */
    const t = searching ? ([...root.querySelectorAll('table.data-table')].find(x => [...x.querySelectorAll('tbody tr')].some(tr => !tr.classList.contains('srch-hide'))) || root.querySelector('table.data-table'))
      : root.querySelector('table.data-table');
    if (!t) { Toast.show(i18n.t('no_data'), 'info'); return; }
    const rows = _tableRows(t);
    if (kind === 'csv') { ExportService.csv(name, rows[0], rows.slice(1)); return; }
    const html = '<html><head><meta charset="UTF-8"></head><body><table border="1">' +
      rows.map((r, i) => '<tr>' + r.map(c => (i ? '<td>' : '<th>') + esc(c) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table></body></html>';
    const blob = new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name + '.xls'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ── Page header (title, subtitle with the period, status pill) + filter bar ──
     The sub-pages of a sidebar item are a segmented control (view-btn) in the
     filter bar. ytd: the page can show January–month figures. */
  /* "?" next to the title: opens the matching Knowledge Base section */
  const HELP = { dashboard: 'intro', gen: 'g_pages', trn: 'trn', feeder: 'dst', cabin: 'dst' };
  const HELP_PATH = { '/setup/registers': 'g_setup', '/setup/tariffs': 'g_setup', '/setup/formulas': 'formulas', '/setup/thresholds': 'status', '/dst/alerts': 'status' };
  function helpBtn(path) {
    const it = typeof Sidebar !== 'undefined' ? Sidebar.navItemFor(path) : null;
    const s = HELP_PATH[path] || (it && HELP[it.id]);
    return s ? ` <button type="button" class="kb-help-btn" data-kb="${s}" title="${esc(i18n.t('kb_help'))}" aria-label="${esc(i18n.t('kb_help'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></button>` : '';
  }
  function pageHeader({ title, sub, actions = '', month = true, pill = '', ytd = false, bar = true }) {
    const path = Router.current() || '';
    const m = DataService.getMonth();
    const top = typeof ModuleTop !== 'undefined' ? ModuleTop.forRoute(path) : null;
    const p = pill || (top && top.pill ? top.pill(m) : '');
    /* Transmission data ends at the last document month: show the month the figures come from */
    const pm = path.indexOf('/trn/') === 0 && typeof TrnPeriod !== 'undefined' ? TrnPeriod.eff(m) : m;
    const period = month ? ((isYtd() && ytd) ? ytdLabel(pm) : monthLabel(pm)) + ' · ' + i18n.t('cutoff_2400') : '';
    const subLine = [sub, period].filter(Boolean).join(' · ');
    const back = path.indexOf('/setup/') === 0 && path !== '/setup/audit' ? `<button class="btn btn-ghost settings-back-btn" data-go="/setup">${icon('chevron-left')} ${i18n.t('back_config')}</button>` : '';
    return `
      <div class="page-header">
        ${back}
        <div class="page-header-row">
          <div>
            <h1>${title}${helpBtn(path)}</h1>
            ${subLine ? `<p>${subLine}</p>` : ''}
          </div>
          <div class="page-header-actions">${p}${actions}</div>
        </div>
      </div>` + (bar ? filterBar({ path, month, top, ytd }) : '');
  }

  /* Page title = sidebar item (sub-pages are the segmented control); setup pages keep their own name */
  function titleFor(path) {
    const it = Sidebar.findItem(path);
    if (!it) return '';
    return i18n.t(path.indexOf('/setup/') === 0 ? it.label : it.navLabel);
  }

  function filterBar({ path, month, top, ytd }) {
    const ok = r => typeof Access === 'undefined' || Access.canRoute(r);
    /* pages listed under an expandable sidebar item (Generation, Transmission) need no second row of tabs */
    const nav = Sidebar.navItemFor(path);
    let seg = (path.indexOf('/gen/') === 0 && !(nav && nav.id === 'meters')) || (nav && nav.id === 'meters') || (nav && nav.expand) ? [] : Sidebar.segFor(path).filter(s => ok(s.route));
    if (path.indexOf('/setup/') === 0) seg = Sidebar.PAGES.filter(x => x.route.indexOf('/setup/') === 0 && ok(x.route)).map(x => ({ route: x.route, label: i18n.t(x.label) }));
    const segHtml = seg.length > 1 ? `<div class="view-switcher">${seg.map(s => `<button class="view-btn${s.route === path ? ' active' : ''}" data-seg="${s.route}">${s.label}</button>`).join('')}</div>` : '';
    const fl = top && top.filters ? top.filters(DataService.getMonth()) : [];
    const flHtml = fl.map(f => `<select class="filter-select" data-mfilter="${f.id}">${f.options.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(ModuleTop.getFilter(top.id, f.id)) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`).join('');
    const act = activePreset();
    const presets = month ? `<div class="filter-sep"></div>
      <div class="date-filter-group"><div class="date-presets">
        ${[['month', 'pr_month'], ['last', 'pr_last'], ['ytd', 'pr_ytd'], ['custom', 'pr_custom']].map(([k, l]) => `<button class="date-preset${act === k ? ' active' : ''}" data-preset="${k}">${i18n.t(l)}</button>`).join('')}
      </div></div>${act === 'custom' ? monthSelect() : ''}` : '';
    const ind = month && isYtd() && !ytd ? `<div class="filter-sep"></div><span class="filter-indicator">${i18n.t('ytd_na', { m: monthLabel(DataService.getMonth()) })}</span>` : '';
    return `<div class="filter-bar">
        <div class="filter-controls">${segHtml}${flHtml}</div>
        ${presets}${ind}
        <div class="filter-sep"></div>
        ${exportDD()}
      </div>`;
  }

  function bindPage(root, { onExport, moduleTop = true } = {}) {
    bindMonthSelect(root);
    const path = Router.current();
    root.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => Router.go(b.dataset.seg)));
    root.querySelectorAll('[data-kb]').forEach(b => b.addEventListener('click', () => Router.go('/knowledge', { s: b.dataset.kb })));
    root.querySelectorAll('.settings-back-btn[data-go]').forEach(b => b.addEventListener('click', () => Router.go(b.dataset.go)));
    root.querySelectorAll('[data-mfilter]').forEach(sel => sel.addEventListener('change', () => {
      const top = ModuleTop.forRoute(path);
      if (top) ModuleTop.setFilter(top.id, sel.dataset.mfilter, sel.value);
      Router.reload();
    }));
    root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.preset;
      if (k === 'month') { Storage.set('period_mode', ''); DataService.setMonth(_latest()); }
      else if (k === 'last') { Storage.set('period_mode', ''); DataService.setMonth(_prev()); }
      else Storage.set('period_mode', k);
      Router.reload();
    }));
    /* export dropdown (CSV / Excel / PDF) */
    root.querySelectorAll('[data-exp-btn]').forEach(btn => {
      const menu = btn.parentElement.querySelector('[data-exp-menu]');
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const open = menu.style.display !== 'none';
        menu.style.display = open ? 'none' : '';
        btn.classList.toggle('active', !open);
      });
      if (onExport) menu.querySelector('[data-exp="xls"]').innerHTML = EXPORT_ICO.xls + ' Excel (.xlsx)';
      menu.querySelectorAll('[data-exp]').forEach(it => it.addEventListener('click', () => {
        menu.style.display = 'none';
        btn.classList.remove('active');
        if (!onExport || !onExport(it.dataset.exp)) _doExport(it.dataset.exp, root);
      }));
    });
    if (!document.body.dataset.expBound) {
      document.body.dataset.expBound = '1';
      document.addEventListener('click', () => document.querySelectorAll('[data-exp-menu]').forEach(mn => { mn.style.display = 'none'; }));
    }
    /* older per-page CSV buttons move into the Export menu */
    root.querySelectorAll('.page-header-actions [id$="-csv"]').forEach(b => { b.setAttribute('data-legacy-csv', ''); b.style.display = 'none'; });
    /* module KPIs, ranking and attention row */
    if (moduleTop && typeof ModuleTop !== 'undefined') ModuleTop.inject(root, path);
    drawRings(root);
    /* after the page's own bind (filter cards are set there): next tick */
    setTimeout(() => bindKpiLinks(root));
    if (typeof SearchKit !== 'undefined') SearchKit.attach(root, path);
  }
  function drawRings(root) {
    root.querySelectorAll('[data-ring]').forEach(el => Chart.miniDonut(el, +el.dataset.ring, el.dataset.ringColor || 'var(--c-primary)'));
  }

  /* ── KPI card (sample kpi-card): icon + label, value, sub-line,
     coloured status line, ring on the right ─────────────── */
  function kpi({ label, value, sub = '', badge = '', tone = '', icon: ic = '', ring = null, ringColor = '', status = '', filter = null, go = '', jump = '' }) {
    const name = ic || (tone === 'warn' ? 'alert-triangle' : tone === 'neg' ? 'trend-down' : 'activity');
    let r = ring;
    if (r === null || r === undefined) {
      const t = String(value).replace(/<[^>]+>/g, '');
      const mt = t.match(/(-?[\d.,]+)\s*%/);
      const fr = t.match(/^\s*([\d,]+)\s*\/\s*([\d,]+)\s*$/);
      /* a ring only for a real share: a % value or a ratio a/b; a plain count gets none */
      r = mt ? Math.min(100, Math.abs(parseFloat(mt[1].replace(/,/g, ''))))
        : fr && +fr[2].replace(/,/g, '') ? +fr[1].replace(/,/g, '') / +fr[2].replace(/,/g, '') * 100 : null;
    }
    const col = ringColor || (tone === 'warn' ? '#F59E0B' : tone === 'neg' ? '#3B82F6' : tone === 'ok' ? '#10B981' : 'var(--c-primary)');
    const line = badge && badge.trim() ? badge : status ? status
      : tone === 'warn' ? i18n.t('kpi_attention') : tone === 'neg' ? i18n.t('kpi_review') : monthLabel(DataService.getMonth());
    const cls = tone === 'warn' ? 'up' : tone === 'ok' ? 'down' : 'neutral';
    /* filter: the card filters the table below it (UI.bindKpiFilters); '' = the card that clears the filter */
    const f = filter === null || filter === undefined ? (go ? `" data-kpi-go="${esc(go)}` : jump ? `" data-kpi-jump="${esc(jump)}` : '')
      : ` kpi-filter" data-kpi-filter="${esc(filter)}" role="button" tabindex="0" aria-pressed="false`;
    return `<div class="kpi-card elms-kpi${r === null ? '' : ' has-ring'}${f}">
      <div class="kpi-card-category"${_tip(label, 20)}>${icon(name)} ${label}</div>
      <div class="kpi-card-value">${value}</div>
      <div class="kpi-card-label"${_tip(sub, 28)}>${sub}</div>
      ${line !== sub ? `<div class="kpi-card-delta ${cls}"${_tip(line, 28)}>${line}</div>` : ''}
      ${r === null ? '' : `<div class="kpi-indicator" data-ring="${r}" data-ring-color="${col}"></div>`}
    </div>`;
  }

  /* Every other KPI card (and the dashboard cards) opens its details:
     data-kpi-go → that page · data-kpi-jump → that element · otherwise the first card after the KPI row (the table or chart
     the number comes from), scrolled into view and highlighted for a moment */
  function bindKpiLinks(root) {
    const cards = [...root.querySelectorAll('.kpi-card.elms-kpi:not(.kpi-filter):not(.kpi-click), .db-kpi:not(.kpi-click)')];
    const after = el => [...root.querySelectorAll('.card:not(.srch-empty), .db-card, .chart-card')].find(c => !c.contains(el) && !c.querySelector('.kpi-card, .db-kpi') && !c.hidden && c.getClientRects().length &&
      (el.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING));
    cards.forEach(c => {
      const go = c.dataset.kpiGo && (typeof Access === 'undefined' || Access.canRoute(c.dataset.kpiGo)) ? c.dataset.kpiGo : '';
      const target = go ? null : (c.dataset.kpiJump ? root.querySelector(c.dataset.kpiJump) : after(c.closest('.kpi-grid, .kpi-grid-3, .db-kpis') || c));
      if (!go && !target) return;
      c.classList.add('kpi-click');
      c.setAttribute('role', 'button'); c.tabIndex = 0;
      const name = go ? (Sidebar.findItem(go) ? i18n.t(Sidebar.findItem(go).label) : go) : (target.querySelector('.card-title')?.textContent.trim() || '');
      c.title = go ? L('ចុចដើម្បីបើក ', 'Click to open ') + name : L('ចុចដើម្បីមើលលម្អិត', 'Click to see the details') + (name ? ' · ' + name : '');
      const open = () => {
        if (go) { Router.go(go); return; }
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.classList.remove('kpi-target'); void target.offsetWidth; target.classList.add('kpi-target');
        setTimeout(() => target.classList.remove('kpi-target'), 1600);
      };
      c.addEventListener('click', e => { if (!e.target.closest('a, button, select, input')) open(); });
      c.addEventListener('keydown', e => { if (e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
    });
  }

  /* KPI cards made with { filter }: click (or Enter / Space) picks that filter, a second click clears it.
     current: the filter in use · onPick(key): apply it to the table · target: element scrolled into view */
  function bindKpiFilters(root, current, onPick, target) {
    const cards = [...root.querySelectorAll('.kpi-filter')];
    if (!cards.length) return { set: () => {} };
    const set = key => cards.forEach(c => { const on = c.dataset.kpiFilter === key && key !== ''; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on); });
    const pick = c => {
      const k = c.dataset.kpiFilter, next = c.classList.contains('active') || k === '' ? '' : k;
      set(next); onPick(next);
      if (target && target.getBoundingClientRect().top > window.innerHeight * 0.6) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    cards.forEach(c => {
      c.title = c.title || L('ចុចដើម្បីច្រោះតារាង', 'Click to filter the table');
      c.addEventListener('click', () => pick(c));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } });
    });
    set(current || '');
    return { set };
  }

  /* ── Ranking card rows with a loss bar (sample fl-rank style) ──
     rows: [{ key, id, sub, val, pct, bar (0–100), color, right }] */
  function rankRow(r, { summary = false } = {}) {
    const tag = summary ? 'summary' : 'div';
    return `<${tag} class="fl-rank-row" ${!summary && r.key ? `data-detail="${esc(r.key)}"` : ''}>
      <span class="fl-rank-left"><span class="fl-rank-id">${summary ? icon('chevron-right', { cls: 'fl-rank-toggle' }) : ''}<span>${r.id}</span></span><span class="fl-rank-sub">${r.sub || ''}</span></span>
      <span class="fl-rank-bar-col">${r.bar === undefined ? '' : `<span class="loss-bar-cell"><span class="loss-bar-track" style="max-width:none;"><span class="loss-bar-fill" style="display:block;width:${Math.max(0, Math.min(100, r.bar || 0))}%;background:${r.color || 'var(--c-primary)'};"></span></span></span>`}</span>
      <span class="fl-rank-right"><span class="fl-rank-pct" style="color:${r.color || 'var(--c-text)'};">${r.val}</span><span class="fl-rank-ntl">${r.right || ''}</span></span>
    </${tag}>`;
  }
  function rankRows(rows, empty) {
    if (!rows.length) return `<div class="empty-cell" style="padding:18px;text-align:center;color:var(--c-muted);font-size:0.8125rem;">${empty || i18n.t('no_data')}</div>`;
    return rows.map(r => rankRow(r)).join('');
  }
  /* ── "Requires attention" items (sample fl-crit style) ──
     items: [{ key, id, val, sub, meta, sev: 'error'|'warning'|'info' }] */
  function attention(items, empty) {
    if (!items.length) return `<div style="padding:14px 0;text-align:center;color:var(--c-success);font-size:0.8125rem;">${icon('check')} ${empty || i18n.t('att_none')}</div>`;
    return items.map(a => `<div class="fl-crit-item" ${a.key ? `data-detail="${esc(a.key)}"` : ''}>
        <div class="fl-crit-header"><span class="fl-crit-id${a.plain ? ' is-text' : ''}">${a.id}</span><span class="badge badge-${a.sev || 'warning'}">${a.val}</span></div>
        <div class="fl-crit-sub">${a.sub || ''}</div>
        ${a.meta ? `<div class="fl-crit-meta">${a.meta}</div>` : ''}
      </div>`).join('');
  }

  /* ── Read-only details. Fields are plain text; KPIs, sections and badges use trusted markup. ── */
  let detailCount = 0;
  function detailModal({ id, badge = '', sub = '', kpis = [], fields = [], sections = [], insight = null, trigger = document.activeElement }) {
    const key = 'fl-detail-' + (++detailCount);
    const closeLabel = esc(i18n.t('close'));
    const row = (label, value, color = '') =>
      `<tr><th scope="row">${label}</th><td${color ? ` style="color:${esc(color)}"` : ''}>${value}</td></tr>`;
    const rows = [
      ...kpis.map(kpi => row(kpi.label, kpi.value ?? '—', kpi.color)),
      ...fields.map(([label, value, color]) => row(esc(label), esc(value ?? '—'), color)),
    ];
    const content = rows.length
      ? [{ title: i18n.t('details'), html: `<table class="dt-kv"><tbody>${rows.join('')}</tbody></table>` }, ...sections]
      : sections;
    const bd = document.createElement('dialog');
    bd.className = 'fl-modal-backdrop';
    bd.setAttribute('aria-labelledby', key);
    if (sub) bd.setAttribute('aria-describedby', key + '-sub');
    bd.innerHTML = `<div class="fl-modal">
      <header class="fl-modal-header">
        <div class="fl-modal-identity">
          <div class="fl-modal-title"><h2 class="fl-modal-id" id="${key}">${id}</h2>${badge}</div>
          ${sub ? `<p class="fl-modal-subtitle" id="${key}-sub">${sub}</p>` : ''}
        </div>
        <button type="button" class="fl-modal-close" data-x aria-label="${closeLabel}" autofocus>${icon('x')}</button>
      </header>
      <div class="fl-modal-body" tabindex="0">
        ${content.map((s, index) => `<section class="fl-modal-section"${s.title ? ` aria-labelledby="${key}-section-${index}"` : ''}>
          ${s.title ? `<h3 class="fl-modal-section-title" id="${key}-section-${index}">${s.title}</h3>` : ''}
          ${s.html}
        </section>`).join('')}
        ${insight ? `<div class="fl-modal-insight ${insight.level || 'warning'}">${insight.text}</div>` : ''}
      </div>
      <footer class="fl-modal-footer"><button type="button" class="btn btn-ghost" data-x>${closeLabel}</button></footer>
    </div>`;
    bd.querySelectorAll('.fl-modal-section table:not(.dt-kv)').forEach(table => {
      const section = table.closest('.fl-modal-section');
      let wrap = table.closest('.table-wrap');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'table-wrap';
        table.before(wrap);
        wrap.appendChild(table);
      }
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby') || key);
    });
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelectorAll('[data-x]').forEach(b => b.onclick = () => bd.close());
    bd.addEventListener('click', e => { if (e.target === bd) bd.close(); });
    bd.addEventListener('close', () => {
      bd.remove();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    }, { once: true });
    bd.showModal();
    return bd;
  }

  /* ── Card ──────────────────────────────────────────────── */
  /* full text of a cell or label, shown on hover when the line is cut with … */
  const _tip = (v, min = 24) => { const t = String(v === null || v === undefined ? '' : v).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > min ? ` title="${esc(t)}"` : ''; };
  function card({ title, sub = '', right = '', body = '', cls = '', id = '' }) {
    return `<div class="card ${cls}" ${id ? `id="${id}"` : ''}>
      ${title ? `<div class="card-header"><div><div class="card-title">${title}</div>${sub ? `<div class="card-subtitle"${_tip(sub, 40)}>${sub}</div>` : ''}</div><div class="card-right">${right}</div></div>` : ''}
      ${body}
    </div>`;
  }

  /* ── Table: columns [{label, align, cls}], rows [[html,…]] ─ */
  function table(columns, rows, { foot = null, empty = null, cls = '' } = {}) {
    const unit = l => String(l).replace(/(^|[^\w<])(kWh|kVarh|kVar|GWh|MWh|MW|kV|USD|KHR)(?![\w"=])/g, '$1<span class="unit">$2</span>');   /* units keep their case */
    const th = columns.map(c => `<th class="${c.align === 'r' ? 'ta-r' : ''} ${c.cls || ''}"${_tip(c.label, 16)}>${unit(c.label)}</th>`).join('');
    const body = rows.length
      ? rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}${r.attrs ? ' ' + r.attrs : ''}>${(r.cells || r).map((v, i) => `<td class="${columns[i] && columns[i].align === 'r' ? 'ta-r num' : ''}"${/<(select|input|button)/.test(String(v)) ? '' : _tip(v)}>${v === null || v === undefined ? '' : v}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${columns.length}" class="empty-cell">${empty || i18n.t('no_data')}</td></tr>`;
    const tf = foot ? `<tfoot><tr>${foot.map((v, i) => `<td class="${columns[i] && columns[i].align === 'r' ? 'ta-r num' : ''}">${v}</td>`).join('')}</tr></tfoot>` : '';
    return `<div class="table-wrap"><table class="data-table ${cls}"><thead><tr>${th}</tr></thead><tbody>${body}</tbody>${tf}</table></div>`;
  }

  /* ── Small prompt modal (reason entry) ─────────────────── */
  function prompt({ title, message, placeholder = '', confirmText, onConfirm }) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal">
        <div class="modal-header"><div class="modal-title">${title}</div></div>
        <div class="modal-body">
          <p style="font-size:0.875rem;color:var(--c-text-2);margin-bottom:10px;">${message}</p>
          <textarea class="form-input" rows="3" placeholder="${esc(placeholder)}" style="resize:vertical"></textarea>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button>
          <button class="btn btn-primary" data-ok>${confirmText || i18n.t('save')}</button>
        </div>
      </div>`;
    document.getElementById('modal-container').appendChild(backdrop);
    const ta = backdrop.querySelector('textarea');
    ta.focus();
    backdrop.querySelector('[data-x]').onclick = () => backdrop.remove();
    backdrop.querySelector('[data-ok]').onclick = () => { const v = ta.value.trim(); backdrop.remove(); onConfirm && onConfirm(v); };
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
  }

  /* ── Icon library: SVG only, same style as the sidebar (24×24, stroke, currentColor) ──
     No emoji or Unicode symbols are used as icons anywhere in the UI. */
  const ICON_PATHS = {
    'check':            '<polyline points="20 6 9 17 4 12"/>',
    'download':         '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    'edit':             '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    'home':             '<path d="m3 10 9-7 9 7"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
    'map-pin':          '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    'x':                '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    'lock':             '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'alert-triangle':   '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    'wrench':           '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    'ruler':            '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0z"/><path d="M14.5 12.5l2-2"/><path d="M11.5 9.5l2-2"/><path d="M8.5 6.5l2-2"/><path d="M17.5 15.5l2-2"/>',
    'arrow-left-right': '<path d="M8 3L4 7l4 4"/><path d="M4 7h16"/><path d="M16 21l4-4-4-4"/><path d="M20 17H4"/>',
    'clock':            '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'minus':            '<line x1="5" y1="12" x2="19" y2="12"/>',
    'plus':             '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    'sun':              '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    'moon':             '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    'feeder':           '<path d="M2 9h20"/><path d="M6 9v7"/><path d="M12 9v7"/><path d="M18 9v7"/><path d="M3 16h6"/><path d="M9 16h6"/><path d="M15 16h6"/>',
    'chevron-right':    '<polyline points="9 18 15 12 9 6"/>',
    'chevron-left':     '<polyline points="15 18 9 12 15 6"/>',
    'arrow-right':      '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    'activity':         '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    'zap':              '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    'trend-down':       '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>',
    'zap':              '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    'layers':           '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    'split':            '<path d="M12 22V12"/><path d="M12 12L5 4"/><path d="M12 12l7-8"/><polyline points="5 9 5 4 10 4"/><polyline points="14 4 19 4 19 9"/>',
    'check-circle':     '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    'gauge':            '<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    'database':         '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    'users':            '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'clipboard':        '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
    'network':          '<circle cx="12" cy="5" r="3"/><circle cx="4" cy="19" r="3"/><circle cx="20" cy="19" r="3"/><line x1="12" y1="8" x2="4" y2="16"/><line x1="12" y1="8" x2="20" y2="16"/>',
    'function':         '<path d="M9 20c2 0 3-1 3.5-4l1.5-8c.5-3 1.5-4 3.5-4"/><line x1="8" y1="11" x2="16" y2="11"/>',
    'sliders':          '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    'search':           '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    'bell':             '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    'chevron-down':     '<polyline points="6 9 12 15 18 9"/>',
    'upload':           '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    'calendar':         '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    'file-text':        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  };
  function icon(name, { size = null, cls = '', title = '' } = {}) {
    const p = ICON_PATHS[name] || ICON_PATHS['minus'];
    const st = size ? ` style="width:${size}px;height:${size}px"` : '';
    return `<svg class="ic ic-${name} ${cls}"${st} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${title ? `<title>${esc(title)}</title>` : ''}${p}</svg>`;
  }
  /* Status dot used in confirmation and upload matrices: ok | pend | no */
  function dot(state, title = '') {
    const n = state === 'ok' ? 'check' : state === 'pend' ? 'clock' : 'minus';
    return `<span class="cf-dot ${state}"${title ? ` title="${esc(title)}"` : ''}>${icon(n)}</span>`;
  }
  /* Check line used before confirming or importing: ok → check, otherwise alert-triangle */
  function checkLine(ok, text) { return `<div class="chk ${ok ? 'ok' : 'no'}"><span>${icon(ok ? 'check' : 'alert-triangle')}</span>${text}</div>`; }

  /* ── Form modal: fields [{ id, label, type: text|number|date|datetime-local|select|file|textarea, value, options:[[v,label]], half }] ──
     validate(values) returns an error string or ''. */
  function formModal({ title, intro = '', fields, confirmText, validate, onSave }) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const fld = f => {
      const v = f.value === undefined || f.value === null ? '' : f.value;
      const input = f.type === 'select'
        ? `<select class="form-input" id="fm-${f.id}">${f.options.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`
        : f.type === 'month' ? monthYearPicker({ id: 'fm-' + f.id, value: v || DataService.getMonth() })
        : f.type === 'textarea' ? `<textarea class="form-input" id="fm-${f.id}" rows="2">${esc(v)}</textarea>`
        : f.type === 'static' ? `<div class="form-static">${v}</div>`
        : `<input class="form-input" id="fm-${f.id}" type="${f.type || 'text'}" value="${esc(v)}" ${f.step ? `step="${f.step}"` : ''} ${f.accept ? `accept="${f.accept}"` : ''}${f.readonly ? ' readonly disabled' : ''}>`;
      return `<div class="form-group"><label class="form-label">${String(f.label).replace(/\s*\*\s*$/, ' <span class="req">*</span>')}</label>${input}${f.hint ? `<div class="form-hint">${f.hint}</div>` : ''}</div>`;
    };
    const rows = []; let buf = [];
    fields.forEach(f => { if (f.half) { buf.push(f); if (buf.length === 2) { rows.push(`<div class="form-row">${buf.map(fld).join('')}</div>`); buf = []; } } else { if (buf.length) { rows.push(`<div class="form-row">${buf.map(fld).join('')}</div>`); buf = []; } rows.push(fld(f)); } });
    if (buf.length) rows.push(`<div class="form-row">${buf.map(fld).join('')}</div>`);
    bd.innerHTML = `<div class="modal">
      <div class="modal-header"><div class="modal-title">${title}</div></div>
      <div class="modal-body">${intro ? `<p class="form-intro">${intro}</p>` : ''}${rows.join('')}<div class="form-err" hidden></div></div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${confirmText || i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bindMonthYearPicker(bd);
    const get = () => Object.fromEntries(fields.filter(f => f.type !== 'static').map(f => { const el = bd.querySelector('#fm-' + f.id); return [f.id, f.type === 'file' ? (el.files[0] ? el.files[0].name : '') : el.value.trim()]; }));
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    bd.querySelector('[data-ok]').onclick = () => {
      const v = get();
      const err = validate ? validate(v) : '';
      const $e = bd.querySelector('.form-err');
      if (err) { $e.textContent = err; $e.hidden = false; return; }
      bd.remove(); onSave && onSave(v);
    };
    return bd;
  }

  /* ── Placeholder for menus not built yet ───────────────── */
  const NextStepScreen = {
    mount(params, path) {
      const item = Sidebar.findItem(path);
      const $c = document.getElementById('content');
      $c.innerHTML = pageHeader({ title: item ? i18n.t(item.label) : path, sub: item ? i18n.t(item.groupLabel) : '', month: false }) +
        `<div class="card next-step">
          <div class="next-step-icon">${icon('wrench', { size: 40 })}</div>
          <div class="next-step-title">${i18n.t('next_step')}</div>
          <div class="next-step-desc">${i18n.t('next_step_desc')}</div>
          <button class="btn btn-primary" onclick="Router.go('/dashboard')">${i18n.t('back_dashboard')}</button>
        </div>`;
    },
    unmount() {},
  };

  /* units keep their case everywhere (kWh, kVarh, GWh, kV, USD …), also inside headers and labels styled in capitals */
  const UNIT_RE = /(^|[^A-Za-z])(kVarh|kVar|kWh|MWh|GWh|kVA|kW|MW|kV|USD|KHR)(?![A-Za-z])/g;
  function fixUnits(root) {
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
      const el = n.parentElement;
      if (!el || el.closest('.unit, .unit-wrap, script, style, textarea, input, option, svg')) return NodeFilter.FILTER_REJECT;
      UNIT_RE.lastIndex = 0; if (!UNIT_RE.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      return getComputedStyle(el).textTransform === 'uppercase' ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    const hits = []; while (w.nextNode()) hits.push(w.currentNode);
    hits.forEach(n => {
      const f = document.createElement('span'); f.className = 'unit-wrap'; let last = 0, m; const t = n.nodeValue; UNIT_RE.lastIndex = 0;   /* one span, so a flex parent keeps one item */
      while ((m = UNIT_RE.exec(t))) {
        const at = m.index + m[1].length;
        f.append(t.slice(last, at)); const sp = document.createElement('span'); sp.className = 'unit'; sp.textContent = m[2]; f.append(sp); last = at + m[2].length;
      }
      f.append(t.slice(last)); n.replaceWith(f);
    });
  }
  (function watchUnits() {
    let q = null;
    const run = () => { q = null; fixUnits(document.getElementById('content')); document.querySelectorAll('.modal, .modal-overlay, .drawer, [role="dialog"]').forEach(fixUnits); };
    const start = () => new MutationObserver(() => { if (!q) q = requestAnimationFrame(run); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  /* The selected YYYY-MM is kept in a hidden input that fires 'change'. */
  function monthYearPicker({ id, value }) {
    const label = esc(i18n.t('month'));
    return `<div class="myp">
      <input type="hidden" id="${esc(id)}" value="${esc(value)}">
      <button type="button" class="form-input myp-btn" aria-haspopup="dialog" aria-expanded="false" aria-label="${label}" aria-describedby="${esc(id)}-label">${icon('calendar', { cls: 'myp-ic' })}<span class="myp-val" id="${esc(id)}-label">${monthLabel(value)}</span>${icon('chevron-down', { cls: 'myp-chev' })}</button>
      <div class="myp-pop" role="dialog" aria-label="${label}" hidden>
        <div class="myp-head">
          <button type="button" class="myp-nav" data-y="-1" aria-label="${L('ឆ្នាំមុន', 'Previous year')}">${icon('chevron-left')}</button>
          <button type="button" class="myp-year" aria-label="${L('ជ្រើសឆ្នាំ', 'Choose the year')}" title="${L('ចុចដើម្បីជ្រើសឆ្នាំ', 'Click to choose the year')}"></button>
          <button type="button" class="myp-nav" data-y="1" aria-label="${L('ឆ្នាំបន្ទាប់', 'Next year')}">${icon('chevron-right')}</button>
        </div>
        <fieldset class="myp-grid" aria-label="${label}"></fieldset>
        <div class="myp-foot"><button type="button" class="btn btn-ghost btn-sm" data-today>${L('ខែនេះ', 'This month')}</button></div>
      </div></div>`;
  }
  let activeMonthPicker;
  document.addEventListener('click', e => {
    if (activeMonthPicker && !activeMonthPicker.element.contains(e.target)) activeMonthPicker.close();
  });
  window.addEventListener('resize', () => activeMonthPicker?.place());
  document.addEventListener('scroll', e => {
    if (activeMonthPicker && !activeMonthPicker.element.contains(e.target)) activeMonthPicker.place();
  }, true);
  function bindMonthYearPicker(root) {
    root.querySelectorAll('.myp:not([data-myp-on])').forEach(w => {
      w.dataset.mypOn = '1';
      const inp = w.querySelector('input[type="hidden"]'), btn = w.querySelector('.myp-btn'), pop = w.querySelector('.myp-pop');
      const year = w.querySelector('.myp-year'), grid = w.querySelector('.myp-grid');
      const previous = w.querySelector('[data-y="-1"]'), next = w.querySelector('[data-y="1"]');
      const topLayer = typeof pop.showPopover === 'function';
      if (topLayer) pop.setAttribute('popover', 'manual');
      const now = new Date(), cur = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
      let y = +inp.value.slice(0, 4), mode = 'month', y0 = y - 5;   /* mode: 'month' (12 months) or 'year' (12 years from y0) */
      const yl = n => i18n.isKhmer() ? khDigits(n) : String(n);
      const showYear = () => {
        year.innerHTML = mode === 'year' ? yl(y0) + ' – ' + yl(y0 + 11) : yl(y) + icon('chevron-down', { cls: 'myp-year-chev' });
        year.classList.toggle('on', mode === 'year');
        year.setAttribute('aria-expanded', mode === 'year');
      };
      const draw = () => {
        showYear();
        grid.classList.toggle('myp-years', mode === 'year');
        if (mode === 'year') {
          previous.disabled = y0 <= 1; next.disabled = y0 + 11 >= 9999;
          const now = new Date().getFullYear();
          grid.innerHTML = Array.from({ length: 12 }, (_, i) => y0 + i).map(n =>
            `<button type="button" class="myp-m${n === y ? ' active' : ''}${n === now ? ' now' : ''}" data-yr="${n}">${yl(n)}</button>`).join('');
          return;
        }
        previous.disabled = y <= 1;
        next.disabled = y >= 9999;
        grid.innerHTML = MONTHS_EN.map((_, i) => {
          const k = String(y).padStart(4, '0') + '-' + String(i + 1).padStart(2, '0');
          return `<button type="button" class="myp-m${k === inp.value ? ' active' : ''}${k === cur ? ' now' : ''}" data-m="${k}">${monthLabel(k, true)}</button>`;
        }).join('');
      };
      const place = () => {
        if (!w.isConnected) { open(false); return; }
        const rect = btn.getBoundingClientRect();
        const width = pop.offsetWidth, height = pop.offsetHeight;
        const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
        if (!topLayer) { pop.style.left = left - rect.left + 'px'; return; }
        const below = rect.bottom + 6;
        pop.style.left = left + 'px';
        pop.style.top = Math.max(8, below + height <= window.innerHeight - 8 ? below : rect.top - height - 6) + 'px';
      };
      const open = on => {
        if (on) activeMonthPicker?.close();
        else if (topLayer && pop.matches(':popover-open')) pop.hidePopover();
        pop.hidden = !on;
        btn.setAttribute('aria-expanded', on);
        w.classList.toggle('open', on);
        if (on) {
          activeMonthPicker = { element: w, close: () => open(false), place };
          y = +inp.value.slice(0, 4); mode = 'month';
          draw();
          if (topLayer) pop.showPopover();
          place();
        } else if (activeMonthPicker?.element === w) {
          activeMonthPicker = undefined;
        }
      };
      btn.addEventListener('click', () => { btn.focus(); open(pop.hidden); });
      pop.addEventListener('click', e => {
        const n = e.target.closest('[data-y]');
        if (n && !n.disabled) { if (mode === 'year') y0 += 12 * n.dataset.y; else y += +n.dataset.y; draw(); return; }
        if (e.target.closest('.myp-year')) { mode = mode === 'year' ? 'month' : 'year'; y0 = y - 5; draw(); return; }
        const yr = e.target.closest('[data-yr]');
        /* a year applies at once: the same month in the chosen year */
        if (yr) { y = +yr.dataset.yr; mode = 'month'; }
        const m = e.target.closest('[data-m]');
        const selected = yr ? String(y).padStart(4, '0') + inp.value.slice(4) : m?.dataset.m || (e.target.closest('[data-today]') ? cur : '');
        if (!selected) return;
        inp.value = selected;
        w.querySelector('.myp-val').textContent = monthLabel(selected);
        open(false); btn.focus(); inp.dispatchEvent(new Event('change', { bubbles: true }));
      });
      w.addEventListener('focusout', e => { if (!pop.hidden && e.relatedTarget && !w.contains(e.relatedTarget)) open(false); });
      w.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { e.preventDefault(); e.stopPropagation(); if (mode === 'year') { mode = 'month'; draw(); return; } open(false); btn.focus(); } });
    });
  }

  /* pinned list (card class «pin-list»): scrolled to the list, the card fits the screen with a gap above it,
     the table keeps its own scroll (sideways too) and the column header stays pinned.
     --pin-head = space above the table in the card (title, filters), --pin-foot = space under it (notes, margin). */
  function pinList(root) {
    (root || document).querySelectorAll('.pin-list').forEach(card => {
      if (card._pin) return; card._pin = true;
      const set = () => {
        const wrap = card.querySelector('.table-wrap'); if (!wrap) return;
        const r = wrap.getBoundingClientRect(), c = card.getBoundingClientRect(), cs = getComputedStyle(card);
        card.style.setProperty('--pin-head', Math.max(0, r.top - c.top - parseFloat(cs.paddingTop)) + 'px');
        card.style.setProperty('--pin-foot', Math.max(0, c.bottom - parseFloat(cs.paddingBottom) - r.bottom) + parseFloat(cs.marginBottom) + 'px');
      };
      set(); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(set).observe(card);
    });
  }

  return {
    L, esc, fixUnits, pinList, monthYearPicker, bindMonthYearPicker, bindKpiFilters, bindKpiLinks, khDigits, monthLabel, num, kwh, mwh, pct, lossPct, lossValue, lossColor, noData,
    icon, dot, checkLine, formModal, status, statusLegend, sampleBadge, studyBadge, srcBadge, confirmBadge, who, deptLabel, deptChip,
    monthSelect, bindMonthSelect, pageHeader, filterBar, titleFor, bindPage, drawRings, kpi, rankRow, rankRows, attention, detailModal, isYtd, ytdLabel, activePreset, card, table, prompt, NextStepScreen,
  };
})();

/* Date fields: a calendar to choose from in every browser (Safari shows none by itself).
   Click the field or its calendar icon to open the picker; typing still works. */
(() => {
  document.addEventListener('click', e => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || el.type !== 'date' || el.disabled || el.readOnly) return;
    try { if (typeof el.showPicker === 'function') el.showPicker(); } catch (_) { /* not allowed here: typing still works */ }
  });
})();
