'use strict';
/* ═══════════════════════════════════════════════════════════
   Monitoring › Alerts — the alerts of all departments
   Route /dst/alerts (kept). Layout of the sample alerts page:
   count tiles, filter pills, cards grouped by severity.
   Data and rights: AlertService.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  al_sub:        { en: 'Alerts of all departments by the limits in Configuration › Thresholds, ranked by kWh', km: 'ការជូនដំណឹងនៃគ្រប់នាយកដ្ឋាន តាមកម្រិតក្នុង ការកំណត់ › កម្រិតជូនដំណឹង តម្រៀបតាម kWh' },
  al_total:      { en: 'All alerts',            km: 'ការជូនដំណឹងទាំងអស់' },
  al_prog:       { en: 'In progress',           km: 'កំពុងដោះស្រាយ' },
  al_sev_critical: { en: 'Critical',            km: 'ធ្ងន់ធ្ងរ' },
  al_sev_warning:  { en: 'Warning',             km: 'ព្រមាន' },
  al_sev_info:     { en: 'Missing data',        km: 'ទិន្នន័យបាត់' },
  al_all_st:     { en: 'All statuses',          km: 'គ្រប់ស្ថានភាព' },
  al_do_ack:     { en: 'Acknowledge',           km: 'ទទួលស្គាល់' },
  al_do_sent:    { en: 'Send to province',      km: 'ផ្ញើទៅខេត្ត' },
  al_do_inspected: { en: 'Record inspection',   km: 'កត់ការចុះពិនិត្យ' },
  al_do_closed:  { en: 'Close',                 km: 'បិទ' },
  al_reason_q:   { en: 'Reason for the acknowledgement', km: 'មូលហេតុនៃការទទួលស្គាល់' },
  al_reason_need:{ en: 'Enter a reason first',  km: 'សូមបញ្ចូលមូលហេតុជាមុន' },
  al_cause:      { en: 'Cause found',           km: 'មូលហេតុដែលរកឃើញ' },
  al_action:     { en: 'Action taken',          km: 'វិធានការដែលបានធ្វើ' },
  al_date:       { en: 'Inspection date',       km: 'ថ្ងៃចុះពិនិត្យ' },
  al_find_need:  { en: 'Enter the cause, the action and the date', km: 'សូមបញ្ចូលមូលហេតុ វិធានការ និងថ្ងៃ' },
  al_limits:     { en: 'Limits',                km: 'កម្រិត' },
  al_none:       { en: 'No alerts for this filter', km: 'គ្មានការជូនដំណឹងសម្រាប់ការត្រងនេះ' },
  al_none_sub:   { en: 'Change the department, the severity or the month', km: 'ប្តូរនាយកដ្ឋាន ភាពធ្ងន់ធ្ងរ ឬខែ' },
  al_own_prov:   { en: 'Your province: {{p}} · only the Distribution alerts of this province are shown', km: 'ខេត្តរបស់អ្នក៖ {{p}} · បង្ហាញតែការជូនដំណឹងចែកចាយនៃខេត្តនេះ' },
  al_read_only:  { en: 'Read only: the department in charge acknowledges and closes', km: 'មើលប៉ុណ្ណោះ៖ នាយកដ្ឋានទទួលបន្ទុកជាអ្នកទទួលស្គាល់ និងបិទ' },
});

const AlertsScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _dept = 'all', _st = 'all', _who = null;

  const SEV_ICON = { critical: 'alert-triangle', warning: 'alert-triangle', info: 'clock' };
  const ST_BADGE = { new: 'badge-warning', ack: 'badge-info', sent: 'badge-info', inspected: 'badge-info', closed: 'badge-success' };
  const stBadge = s => `<span class="badge ${ST_BADGE[s]}">${i18n.t('al_st_' + s)}</span>`;
  const alertBadge = a => AlertService.isNotice(a) ? `<span class="badge badge-warning">${i18n.t('mb_state_open')}</span>` : '';   /* shown only: no status badge */
  function destination(a) {
    // Historical inspection alerts belong to the inspection report, not the Billing dashboard.
    if (a.dept === 'dst' && a.src === 'study') return '/report/dst-inspect';
    if (a.type === 'al_missing' || a.src === 'manual' && a.key.includes('|mbm|')) return '/meter/manual';
    return a.link;
  }

  function viewButton(a) {
    const path = destination(a);
    const item = Sidebar.findItem(path);
    if (!item || !Access.canRoute(path)) {
      return `<button type="button" class="alr-view-btn">${i18n.t('details')} ${UI.icon('arrow-right')}</button>`;
    }
    return `<button type="button" class="alr-view-btn" data-go="${UI.esc(path)}" title="${UI.esc(a.where)}">
      ${UI.esc(i18n.t(item.label))} ${UI.icon('arrow-right')}</button>`;
  }

  function openRecord(a, trigger) {
    const path = destination(a);
    if (!trigger.dataset.go || !Access.canRoute(path)) return showDetail(a, trigger);
    if (UI.isYtd()) Storage.set('period_mode', '');
    if (a.month !== DataService.getMonth()) DataService.setMonth(a.month);
    if (path === '/report/dst-inspect') {
      GenReportSheetsScreen.openInspection(a.where);
      return;
    }
    if (path === '/trn/loss') {
      ModuleTop.setFilter('trn', 'zone', 'all');
      ModuleTop.setFilter('trn', 'kv', 'all');
    }
    SearchKit.syncKey(path);
    SearchKit.setQuery(a.where);
    if (path === '/meter/manual') return MeterScreen.openReadingAlert(a);
    if (path === '/gen/main-backup') return GenerationScreen.openComparisonAlert();
    Router.go(path);
  }

  const placeOf = a => (a.province ? i18n.t('pv_' + a.province) + ' · ' : '') + a.where;
  function showDetail(a, trigger) {
    const fields = [
      [i18n.t('department'), UI.deptLabel(a.dept)],
      [L('ប្រភេទការជូនដំណឹង', 'Alert type'), i18n.t(a.type)],
      [L('ភាពធ្ងន់ធ្ងរ', 'Severity'), i18n.t('al_sev_' + a.sev)],
      [L('ភាគរយ', 'Percentage'), a.pct == null ? '—' : UI.num(a.pct, 2) + '%'],
      [L('បរិមាណថាមពល', 'Energy'), a.kwh == null ? '—' : UI.num(a.kwh) + ' ' + (a.unit || 'kWh')],
    ];
    if (a.limit != null) fields.push([i18n.t('al_limits'), UI.num(a.limit, 2) + '%']);
    if (a.reason) fields.push([i18n.t('reason'), i18n.t(a.reason)]);
    if (a.example) fields.push([i18n.t('source'), i18n.t('al_example')]);
    UI.detailModal({ id: UI.esc(placeOf(a)), sub: UI.esc(UI.monthLabel(a.month)), badge: alertBadge(a), fields, trigger });
  }

  function flowLine(a) {
    const f = AlertService.FLOW[a.dept], at = f.indexOf(a.state);
    return `<div class="alr-flow">${f.map((s, i) => `<span class="alr-flow-step${i < at ? ' done' : i === at ? ' cur' : ''}">${i18n.t('al_st_' + s)}</span>`).join('<span class="alr-flow-sep">›</span>')}</div>`;
  }

  function card(a) {
    const vals = [a.pct === null ? UI.noData() : UI.num(a.pct, 2) + '%', a.kwh === null ? '' : UI.num(a.kwh) + ' ' + (a.unit || 'kWh')].filter(Boolean).join(' · ');
    return `<div class="alr-card alr-card--${a.sev}" data-key="${UI.esc(a.key)}">
      <div class="alr-card-icon">${UI.icon(SEV_ICON[a.sev])}</div>
      <div class="alr-card-body">
        <div class="alr-card-head"><button type="button" class="alr-card-title record-title-link">${UI.esc(placeOf(a))} · ${vals}</button>
          <div class="alr-card-meta"><span class="alr-time">${UI.monthLabel(a.month)}</span></div></div>
        <div class="alr-card-desc">${i18n.t(a.type)}${a.reason ? ' · ' + i18n.t(a.reason) : ''}</div>
        <div class="alr-card-foot">${UI.deptChip(a.dept)}${a.province ? `<span class="alr-zone-chip">${i18n.t('pv_' + a.province)}</span>` : ''}${alertBadge(a)}${a.example ? `<span class="badge badge-neutral">${i18n.t('al_example')}</span>` : ''}
          <span class="alr-foot-gap"></span>
          ${viewButton(a)}</div>
      </div></div>`;
  }

  function mount(params, path) {
    const $c = document.getElementById('content');
    const m = DataService.getMonth();
    const me = Access.me();
    if (!me || me.login !== _who) { _who = me && me.login; _dept = 'all'; _st = 'all'; }   /* filters start fresh for each account */
    const D = AlertService.depts();
    if (_dept !== 'all' && !D.includes(_dept)) _dept = 'all';
    if (D.length === 1) _dept = D[0];
    const all = AlertService.list(m);
    const inDept = all.filter(a => _dept === 'all' || a.dept === _dept);
    /* shown only: the boxes and pills filter by severity, not by a status */
    const shown = inDept.filter(a => _st === 'all' || a.sev === _st);
    const cnt = g => inDept.filter(a => a.sev === g).length;

    const tile = (cls, ic, v, l, f) => `<div class="alr-kpi-card ${cls ? 'alr-kpi-card--' + cls : ''}${_st === f ? ' alr-kpi-card--on' : ''}" data-st="${f}" role="button" tabindex="0">
      <div class="alr-kpi-icon alr-kpi-icon--${cls || 'total'}">${UI.icon(ic)}</div><div class="alr-kpi-body"><div class="alr-kpi-val">${v}</div><div class="alr-kpi-label">${l}</div></div></div>`;
    const tabs = (D.length > 1 ? ['all'].concat(D) : D).map(d => `<button class="alr-tab${_dept === d ? ' alr-tab--active' : ''}" data-dept="${d}">${d === 'all' ? i18n.t('all') : UI.deptLabel(d)}
        <span class="alr-tab-badge">${d === 'all' ? all.length : all.filter(a => a.dept === d).length}</span></button>`).join('');
    const stPills = [['all', 'all'], ['critical', 'al_sev_critical'], ['warning', 'al_sev_warning'], ['info', 'al_sev_info']]
      .map(([k, l]) => `<button class="view-btn${_st === k ? ' active' : ''}" data-st="${k}">${i18n.t(l)}</button>`).join('');

    const SEC = ['critical', 'warning', 'info'];
    const sections = SEC.map(k => {
      const items = shown.filter(a => a.sev === k);
      if (!items.length) return '';
      return `<div class="alr-section"><div class="alr-section-head"><span class="alr-section-dot alr-section-dot--${k}"></span><span class="alr-section-label">${i18n.t('al_sev_' + k)}</span><span class="alr-section-count">${items.length}</span></div>
        <div class="alr-section-cards">${items.map(card).join('')}</div></div>`;
    }).join('');

    /* limits of the departments the user sees, from Configuration › Thresholds */
    const th = SetupData.thresholds().filter(t => D.includes(t.dept) && (_dept === 'all' || t.dept === _dept) && t.pct !== undefined && (t.key !== 'dst_fd' || Access.isAdmin()));   /* feeder pairs: pilot, administrators only */
    const limits = th.map(t => `${UI.deptLabel(t.dept)} · ${i18n.t(t.alert)} <strong>${t.pct}%${t.kwh == null ? '' : ' · ' + UI.num(t.kwh) + ' kWh'}</strong>`).join(' &nbsp;·&nbsp; ');
    const own = Access.province();
    const workflow = inDept.filter(a => !AlertService.isNotice(a));
    const anyStep = workflow.some(a => AlertService.inCharge(a) || AlertService.canInspect(a));

    $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: AlertService.depts().length === 1 ? L(`ការជូនដំណឹងរបស់${UI.deptLabel(AlertService.depts()[0])} តាមកម្រិតក្នុង ការកំណត់ › កម្រិតជូនដំណឹង តម្រៀបតាម kWh`, `Alerts of the ${UI.deptLabel(AlertService.depts()[0])} by the limits in Configuration › Thresholds, ranked by kWh`) : i18n.t('al_sub') }) +
      `<div class="alr-kpi-row">
        ${tile('', 'bell', inDept.length, i18n.t('al_total'), 'all')}
        ${tile('warning', 'alert-triangle', cnt('critical'), i18n.t('al_sev_critical'), 'critical')}
        ${tile('info', 'alert-triangle', cnt('warning'), i18n.t('al_sev_warning'), 'warning')}
        ${tile('', 'clock', cnt('info'), i18n.t('al_sev_info'), 'info')}
      </div>
      <div class="note-line" style="margin:-4px 0 12px;">${limits ? i18n.t('al_limits') + ': ' + limits : ''}
        ${own ? '<br>' + i18n.t('al_own_prov', { p: '<strong>' + i18n.t('pv_' + own) + '</strong>' }) : ''}</div>
      <div class="alr-toolbar card">
        <div class="alr-tabs">${tabs}</div>
        <div class="view-switcher">${stPills}</div>
      </div>
      <div id="alr-list">${sections || `<div class="alr-empty">${UI.icon('check-circle')}<div class="alr-empty-title">${i18n.t('al_none')}</div><div class="alr-empty-sub">${i18n.t('al_none_sub')}</div></div>`}</div>`;
    UI.bindPage($c);

    $c.querySelectorAll('[data-dept]').forEach(b => b.onclick = () => { _dept = b.dataset.dept; Router.reload(); });
    $c.querySelectorAll('[data-st]').forEach(b => {
      const go = () => { _st = b.classList.contains('alr-kpi-card') && _st === b.dataset.st ? 'all' : b.dataset.st; Router.reload(); };
      b.onclick = go;
      b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
    const shownByKey = new Map(shown.map(a => [a.key, a]));
    $c.querySelectorAll('.alr-card[data-key]').forEach(el => {
      const trigger = el.querySelector('.record-title-link');
      const button = el.querySelector('.alr-view-btn');
      button.onclick = () => openRecord(shownByKey.get(el.dataset.key), button);
      el.addEventListener('click', e => {
        const control = e.target.closest('button, a, input, select, textarea, label');
        if (control && control !== trigger) return;
        showDetail(shownByKey.get(el.dataset.key), trigger);
      });
    });
    $c.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
      const a = all.find(x => x.key === b.closest('.alr-card').dataset.key);
      if (a) _doStep(a, b.dataset.step);
    });
  }

  function _done(a, to) {
    Toast.show(i18n.t('al_st_' + to) + ' · ' + a.where, 'success');
    Sidebar.render(); TopBar.render(); Router.reload();
  }
  function _doStep(a, to) {
    if (to === 'ack') {
      UI.prompt({ title: i18n.t('al_do_ack') + ' · ' + UI.esc(a.where), message: i18n.t('al_reason_q'), confirmText: i18n.t('al_do_ack'),
        onConfirm: reason => {
          if (!reason) { Toast.show(i18n.t('al_reason_need'), 'error'); return; }
          if (AlertService.step(a, 'ack', { reason })) _done(a, 'ack');
        } });
      return;
    }
    if (to === 'inspected') { _inspect(a); return; }
    if (AlertService.step(a, to, {})) _done(a, to);
  }

  /* province records the finding: cause found, action taken, date */
  function _inspect(a) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const today = new Date().toISOString().slice(0, 10);
    bd.innerHTML = `<div class="modal">
        <div class="modal-header"><div class="modal-title">${i18n.t('al_do_inspected')} · ${UI.esc(placeOf(a))}</div></div>
        <div class="modal-body">
          <label class="form-label">${i18n.t('al_cause')}</label><textarea class="form-input" rows="2" data-f="cause" style="resize:vertical"></textarea>
          <label class="form-label" style="margin-top:10px;">${i18n.t('al_action')}</label><textarea class="form-input" rows="2" data-f="action" style="resize:vertical"></textarea>
          <label class="form-label" style="margin-top:10px;">${i18n.t('al_date')}</label><input type="date" class="form-input" data-f="date" value="${today}">
        </div>
        <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div>
      </div>`;
    document.getElementById('modal-container').appendChild(bd);
    const v = f => bd.querySelector(`[data-f="${f}"]`).value.trim();
    bd.querySelector('[data-f="cause"]').focus();
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    bd.querySelector('[data-ok]').onclick = () => {
      const d = { cause: v('cause'), action: v('action'), date: v('date') };
      if (!d.cause || !d.action || !d.date) { Toast.show(i18n.t('al_find_need'), 'error'); return; }
      bd.remove();
      if (AlertService.step(a, 'inspected', d)) _done(a, 'inspected');
    };
  }

  return { mount, unmount() {} };
})();
