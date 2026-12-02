'use strict';
/* ═══════════════════════════════════════════════════════════
   AlertService — the alerts of all three departments in one list
   (Monitoring › Alerts, the sidebar badge and the bell).

   Limits come from Configuration › Thresholds (SetupData.thresholds()).
   Sources: DataService.mainBackup (Generation), TrnData.alerts
   (Transmission), DstData.alerts and the feeder pairs (Distribution).

   Status flow:
     new → ack (reason) → sent (Distribution only) → inspected (finding) → closed
     Generation and Transmission: new → ack → closed.
   The department in charge acknowledges, sends and closes; a provincial
   role records "Inspected" for its own province. Every step goes to the
   audit log. Study references stay in README and code comments only
   (FR alerts, DFR‑08).
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  al_st_new:       { en: 'New',                   km: 'ថ្មី' },
  al_st_ack:       { en: 'Acknowledged',          km: 'បានទទួលស្គាល់' },
  al_st_sent:      { en: 'Sent to province',      km: 'បានផ្ញើទៅខេត្ត' },
  al_st_inspected: { en: 'Inspected',             km: 'បានចុះពិនិត្យ' },
  al_st_closed:    { en: 'Closed',                km: 'បានបិទ' },
  al_balance:      { en: 'Negative or too large balance', km: 'តុល្យភាពអវិជ្ជមាន ឬធំពេក' },
});

const AlertService = (() => {
  const DEPTS = ['gen', 'trn', 'dst'];
  const IN_CHARGE = { gen: 'role_gen', trn: 'role_trn', dst: 'role_dst' };
  const FLOW = { gen: ['new', 'ack', 'closed'], trn: ['new', 'ack', 'closed'], dst: ['new', 'ack', 'sent', 'inspected', 'closed'] };
  const KEY = 'alert_flow';

  function th(key) { return SetupData.thresholds().find(t => t.key === key) || {}; }

  /* ── Collect the alerts of a month ── */
  function collect(m) {
    const out = [];

    /* Generation: Main vs Backup over the limit (% and kWh together) */
    const gmb = th('gen_mb');
    DataService.mainBackup(m).forEach(r => {
      if (r.gap === null || !(Math.abs(r.diff) > gmb.pct && r.gap >= gmb.kwh)) return;
      out.push({ key: 'gen|mb|' + m + '|' + r.key, dept: 'gen', type: 'al_mb', where: r.plant + ' ' + r.pair + ' · ' + r.reg,
        pct: r.diff, kwh: r.gap, month: m, limit: gmb.pct, link: '/gen/main-backup', ref: r.key,
        legacy: r.state === 'mb_state_ack' ? { st: 'ack', reason: r.reason } : null, src: 'sample' });
    });
    /* Generation: Offline meter readings still waiting at month end */
    SetupData.manualRows(m).filter(r => r.dept === 'gen' && r.waiting).forEach(r => out.push({
      key: 'gen|miss|' + m + '|' + r.key, dept: 'gen', type: 'al_missing', where: r.node + ' · ' + r.point,
      pct: null, kwh: null, month: m, link: '/gen/main-backup', src: 'sample' }));

    /* Generation and Transmission: Main / Backup check run when an offline reading is saved (Meter data › Manual) */
    const mm = SetupData.manualChecks(m);
    Object.keys(mm).forEach(k => {
      const c = mm[k];
      if (!c.raise) return;
      out.push({ key: c.dept + '|mbm|' + m + '|' + k, dept: c.dept, type: 'al_mb', where: c.node + ' · ' + c.name, pct: c.diff, kwh: c.gap, month: m,
        limit: th(c.dept + '_mb').pct, link: c.dept === 'gen' ? '/gen/main-backup' : '/trn/loss', src: 'manual' });
    });

    /* Transmission: Main vs Backup, negative or too large balance, missing reading */
    const TYPE = { 'Main vs Backup': 'al_mb', 'Missing reading': 'al_missing', 'Negative loss': 'al_balance' };
    TrnData.alerts(m).forEach(a => out.push({ key: 'trn|' + m + '|' + a.where, dept: 'trn', type: TYPE[a.type_en] || 'al_balance', where: a.where,
      pct: a.pct, kwh: a.kwh, month: a.month, limit: TYPE[a.type_en] === 'al_mb' ? th('trn_mb').pct : null, link: '/trn/loss', src: a.src }));

    /* Distribution: cabin loss, negative loss and no EDC CHECK data, by province */
    const dstSt = Storage.get('dst_alert_state') || {};
    DstData.alerts(m).forEach(a => {
      const type = a.raised ? 'al_cabin' : a.negative ? 'al_negative' : a.noData ? 'al_nocheck' : null;
      if (!type) return;
      const old = dstSt[a.key];
      out.push({ key: 'dst|' + a.key, dept: 'dst', type, where: a.cabin, province: a.province, reason: a.grp,
        pct: a.pct, kwh: a.kwh, month: a.month, limit: type === 'al_cabin' ? th('dst_cab').pct : null,
        link: '/dst/cabin', src: a.src, legacy: old === 'sent' ? { st: 'sent' } : old === 'ack' ? { st: 'inspected' } : null });
    });
    /* Distribution: feeder pair loss over the limit */
    const fd = th('dst_fd');
    DstData.month(m).pairs.forEach(p => {
      if (p.pct === null || p.loss === null || !(p.pct >= fd.pct && p.loss >= fd.kwh)) return;
      out.push({ key: 'dst|fd|' + m + '|' + p.id, dept: 'dst', type: 'al_feeder', where: p.id + ' · ' + p.a + ' / ' + p.b, province: 'pp',
        pct: p.pct, kwh: p.loss, month: m, limit: fd.pct, link: '/dst/feeders', src: p.src || 'sample' });
    });

    const saved = Storage.get(KEY) || {};
    out.forEach(a => {
      const s = saved[a.key] || a.legacy || {};
      a.state = s.st || 'new';
      a.ackReason = s.reason || '';
      a.finding = s.cause ? { cause: s.cause, action: s.action, date: s.date } : null;
      a.sev = sev(a);
    });
    /* ranked by kWh, largest first; alerts without kWh at the end */
    return out.sort((x, y) => (y.kwh === null ? -1 : Math.abs(y.kwh)) - (x.kwh === null ? -1 : Math.abs(x.kwh)));
  }

  /* critical: twice the % limit or more · info: no data to rank · warning: the rest */
  function sev(a) {
    if (a.type === 'al_missing' || a.type === 'al_nocheck') return 'info';
    if (a.pct !== null && a.limit && Math.abs(a.pct) >= a.limit * 2) return 'critical';
    return 'warning';
  }
  function group(st) { return st === 'new' ? 'new' : st === 'closed' ? 'closed' : 'prog'; }

  /* ── Rights ── */
  function depts() {
    if (Access.isAdmin()) return DEPTS.slice();
    const r = Access.role();
    if (!r || !r.view) return [];
    const own = Object.keys(IN_CHARGE).find(d => IN_CHARGE[d] === r.role);
    if (own) return [own];
    if (r.role === 'role_prov') return ['dst'];
    return DEPTS.slice();   /* management, loss office, ICT: all departments, read only */
  }
  function visible(a) {
    if (!depts().includes(a.dept)) return false;
    const p = Access.province();
    return !p || a.province === p;
  }
  function inCharge(a) {
    if (Access.isAdmin()) return true;
    const r = Access.role();
    return !!(r && r.enter && r.role === IN_CHARGE[a.dept]);
  }
  function canInspect(a) {
    if (a.dept !== 'dst') return false;
    if (Access.isAdmin()) return true;
    const r = Access.role();
    return !!(r && r.role === 'role_prov' && a.province === Access.province());
  }
  /* the next step this user may take on an alert, or null */
  function nextStep(a) {
    const f = FLOW[a.dept], i = f.indexOf(a.state), nx = f[i + 1];
    if (!nx) return null;
    if (nx === 'inspected') return canInspect(a) ? nx : null;
    return inCharge(a) ? nx : null;
  }

  function list(m) { return collect(m).filter(visible); }
  function openCount(m) { return list(m).filter(a => a.state !== 'closed').length; }
  function isClosed(key) { const s = (Storage.get(KEY) || {})[key]; return !!(s && s.st === 'closed'); }

  /* ── Move an alert one step, with the audit log ── */
  const AUDIT = { ack: 'Alert acknowledged', sent: 'Alert sent to province', inspected: 'Alert inspected', closed: 'Alert closed' };
  function step(a, to, data) {
    if (nextStep(a) !== to) return false;
    const all = Storage.get(KEY) || {};
    const cur = Object.assign({ st: a.state, reason: a.ackReason }, a.finding || {}, all[a.key] || {});
    cur.st = to;
    if (to === 'ack') cur.reason = data.reason;
    if (to === 'inspected') Object.assign(cur, { cause: data.cause, action: data.action, date: data.date });
    all[a.key] = cur;
    Storage.set(KEY, all);
    /* Generation Main/Backup: the Main / Backup page shows the same acknowledgement */
    if (to === 'ack' && a.dept === 'gen' && a.ref) {
      const ack = Storage.get('mb_ack_' + a.month) || {};
      ack[a.ref] = data.reason;
      Storage.set('mb_ack_' + a.month, ack);
    }
    const detail = to === 'ack' ? data.reason : to === 'inspected' ? [data.cause, data.action, data.date].join(' · ') : '';
    DataService.logAudit(AUDIT[to], a.where + ' · ' + a.month, detail, a.dept);
    return true;
  }

  return { DEPTS, FLOW, collect, list, openCount, isClosed, depts, visible, inCharge, canInspect, nextStep, step, group };
})();
