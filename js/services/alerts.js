'use strict';
/* ═══════════════════════════════════════════════════════════
   AlertService — the alerts of all three departments in one list
   (Monitoring › Alerts, the sidebar badge and the bell).

   Limits come from Configuration › Thresholds (SetupData.thresholds()).
   Sources: recorded meter comparisons and labelled prototype alerts.

   Status flow:
     new → ack (reason) → sent (Distribution only) → inspected (finding) → closed
     Generation and Transmission: new → ack → closed.
   The department in charge acknowledges, sends and closes; a provincial
   role records "Inspected" for its own province. Every step goes to the
   audit log. Study references stay in README and code comments only
   (FR alerts, DFR‑08).
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  al_example:      { en: 'Sample alert',          km: 'ការជូនដំណឹងគំរូ' },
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

  function archivedExamples(m) {
    const out = [];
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
    return out.map(alert => ({ ...alert, example: true }));
  }

  /* ── Collect the alerts of a month ── */
  function collect(m, includeExamples = true) {
    const out = [];

    DataService.mainBackup(m).filter(r => r.raise).forEach(r => {
      out.push({ key: 'gen|mb|' + m + '|' + r.key, dept: 'gen', type: 'al_mb',
        where: [r.plantName, r.pair, r.line, r.reg].filter(Boolean).join(' · '),
        pct: r.diff, kwh: r.gap, unit: r.reactive ? 'kVarh' : 'kWh', month: m, limit: r.limit,
        link: '/gen/main-backup', ref: r.key, src: 'manual',
        legacy: r.state === 'mb_state_ack' ? { st: 'ack', reason: r.reason } : null });
    });

    const period = SetupData.recordedReadingPeriod(m);
    if (Object.keys(period.current).some(key => key.startsWith('trn|'))) {
      const readings = SetupData.manualRows(m).filter(r => r.dept === 'trn' && r.saved);
      const backups = new Map(readings.filter(r => r.role === 'Backup').map(r => [r.pair, r]));
      const threshold = th('trn_mb');
      for (const main of readings.filter(r => r.role === 'Main')) {
        const backup = backups.get(main.pair);
        if (!backup) continue;
        const a = SetupData.recordedMeterEnergy(period, main.key, null, null, main.mult);
        const b = SetupData.recordedMeterEnergy(period, backup.key, null, null, backup.mult);
        if (!a || !b || a.start !== b.start || a.end !== b.end) continue;
        const gap = Math.abs(a.energy - b.energy);
        const pct = a.energy ? (a.energy - b.energy) / a.energy * 100 : b.energy === 0 ? 0 : null;
        if (gap < (threshold.kwh || 0) || (pct !== null && Math.abs(pct) <= threshold.pct)) continue;
        out.push({ key: 'trn|mbm|' + m + '|' + main.pair, dept: 'trn', type: 'al_mb', where: main.node + ' · ' + main.name,
          pct, kwh: gap, month: m, limit: threshold.pct, link: '/trn/loss', src: 'manual' });
      }
    }

    if (includeExamples && DataService.hasSampleMonth(m)) {
      const existing = new Set(out.map(alert => alert.key));
      out.push(...archivedExamples(m).filter(alert => !existing.has(alert.key)));
    }
    const saved = Storage.get(KEY) || {};
    out.forEach(a => {
      const s = saved[a.key] || a.legacy || {};
      a.state = s.st || 'new';
      a.ackReason = s.reason || '';
      a.finding = s.cause ? { cause: s.cause, action: s.action, date: s.date } : null;
      a.sev = sev(a);
    });
    const energyRank = alert => alert.unit === 'kVarh' || alert.kwh === null ? -1 : Math.abs(alert.kwh);
    return out.sort((x, y) => energyRank(y) - energyRank(x));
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
    if (a.example) return null;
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
