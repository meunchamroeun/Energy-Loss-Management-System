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
    if (v === null || v === undefined || Number.isNaN(v)) return null;
    return Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  /* A missing value is shown as "No data", never as 0 */
  function kwh(v, dec = 0)  { const s = num(v, dec); return s === null ? noData() : s; }
  function gwh(v, dec = 1)  { return v === null || v === undefined ? noData() : num(v / 1e6, dec); }
  function pct(v, dec = 2)  { return v === null || v === undefined ? noData() : num(v, dec) + '%'; }
  function noData() { return `<span class="nodata" title="${esc(i18n.t('no_data_hint'))}">${i18n.t('no_data')}</span>`; }

  function lossPct(v, { warn = 3, crit = 5 } = {}) {
    if (v === null || v === undefined) return noData();
    let cls = 'normal';
    if (v < 0) cls = 'negative';
    else if (v >= crit) cls = 'critical';
    else if (v >= warn) cls = 'warning';
    return `<span class="loss-pct ${cls}">${num(v, 2)}%</span>`;
  }

  /* ── Data status chip (on every value) ─────────────────── */
  const STATUS = {
    measured:  { cls: 'st-measured',  key: 'st_measured' },
    estimated: { cls: 'st-estimated', key: 'st_estimated' },
    manual:    { cls: 'st-manual',    key: 'st_manual' },
    missing:   { cls: 'st-missing',   key: 'st_missing' },
    partial:   { cls: 'st-partial',   key: 'st_partial' },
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
  function sampleBadge() { return `<span class="src-badge src-sample" title="${esc(i18n.t('sample_note'))}">${i18n.t('sample_data')}</span>`; }
  function studyBadge(ref) { return `<span class="src-badge src-study" title="${esc(ref || '')}">${i18n.t('study_source')}${ref ? ' · ' + esc(ref) : ''}</span>`; }
  function srcBadge(src, ref) { return src === 'study' ? studyBadge(ref) : sampleBadge(); }
  function confirmBadge() { return `<span class="src-badge src-confirm">${i18n.t('to_confirm')}</span>`; }

  function deptLabel(d) { return i18n.t({ gen: 'role_gen', trn: 'role_trn', dst: 'role_dst' }[d] || d); }
  function deptChip(d) { return `<span class="dept-chip dept-${d}">${deptLabel(d)}</span>`; }

  /* ── Month selector (global, monthly data) ─────────────── */
  function monthSelect() {
    const cur = DataService.getMonth();
    return `<label class="month-select"><span>${i18n.t('month')}</span>
      <select class="filter-select" data-month-select>
        ${DataService.MONTHS.slice().reverse().map(m => `<option value="${m}" ${m === cur ? 'selected' : ''}>${monthLabel(m)}</option>`).join('')}
      </select></label>`;
  }
  function bindMonthSelect(root) {
    root.querySelectorAll('[data-month-select]').forEach(sel => sel.addEventListener('change', e => {
      DataService.setMonth(e.target.value);
      Router.reload();
    }));
  }

  /* ── Page header + page tabs ───────────────────────────── */
  function pageHeader({ title, sub, actions = '', tabs = null, active = null, month = true }) {
    return `
      <div class="page-header">
        <div class="page-header-row">
          <div>
            <div class="page-crumb">${i18n.t('ommd')} › ${i18n.t('module_name')}</div>
            <h1>${title}</h1>
            ${sub ? `<p>${sub}</p>` : ''}
          </div>
          <div class="page-header-actions">${month ? monthSelect() : ''}${actions}</div>
        </div>
        ${tabs ? `<div class="page-tabs">${tabs.map(t => `
          <button class="page-tab${t.route === active ? ' active' : ''}" data-route="${t.route}">${t.label}${t.badge ? `<span class="page-tab-badge">${t.badge}</span>` : ''}</button>`).join('')}</div>` : ''}
      </div>`;
  }
  function bindPage(root) {
    bindMonthSelect(root);
    root.querySelectorAll('.page-tab[data-route]').forEach(b => b.addEventListener('click', () => Router.go(b.dataset.route)));
  }

  /* ── KPI card ──────────────────────────────────────────── */
  function kpi({ label, value, sub = '', badge = '', tone = '' }) {
    return `<div class="kpi-card ${tone ? 'kpi-' + tone : ''}">
      <div class="kpi-card-category">${label}</div>
      <div class="kpi-card-value">${value}</div>
      <div class="kpi-card-label">${sub}</div>
      ${badge ? `<div class="kpi-badge-row">${badge}</div>` : ''}
    </div>`;
  }

  /* ── Card ──────────────────────────────────────────────── */
  function card({ title, sub = '', right = '', body = '', cls = '', id = '' }) {
    return `<div class="card ${cls}" ${id ? `id="${id}"` : ''}>
      ${title ? `<div class="card-header"><div><div class="card-title">${title}</div>${sub ? `<div class="card-subtitle">${sub}</div>` : ''}</div><div class="card-right">${right}</div></div>` : ''}
      ${body}
    </div>`;
  }

  /* ── Table: columns [{label, align, cls}], rows [[html,…]] ─ */
  function table(columns, rows, { foot = null, empty = null, cls = '' } = {}) {
    const th = columns.map(c => `<th class="${c.align === 'r' ? 'ta-r' : ''} ${c.cls || ''}">${c.label}</th>`).join('');
    const body = rows.length
      ? rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${(r.cells || r).map((v, i) => `<td class="${columns[i] && columns[i].align === 'r' ? 'ta-r num' : ''}">${v === null || v === undefined ? '' : v}</td>`).join('')}</tr>`).join('')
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

  /* ── Placeholder for menus not built yet ───────────────── */
  const NextStepScreen = {
    mount(params, path) {
      const item = Sidebar.findItem(path);
      const $c = document.getElementById('content');
      $c.innerHTML = pageHeader({ title: item ? i18n.t(item.label) : path, sub: item ? i18n.t(item.groupLabel) : '', month: false }) +
        `<div class="card next-step">
          <div class="next-step-icon">🛠</div>
          <div class="next-step-title">${i18n.t('next_step')}</div>
          <div class="next-step-desc">${i18n.t('next_step_desc')}</div>
          <button class="btn btn-primary" onclick="Router.go('/dashboard')">${i18n.t('back_dashboard')}</button>
        </div>`;
    },
    unmount() {},
  };

  return {
    L, esc, khDigits, monthLabel, num, kwh, gwh, pct, lossPct, noData,
    status, statusLegend, sampleBadge, studyBadge, srcBadge, confirmBadge, deptLabel, deptChip,
    monthSelect, bindMonthSelect, pageHeader, bindPage, kpi, card, table, prompt, NextStepScreen,
  };
})();
