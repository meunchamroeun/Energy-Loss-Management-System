'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnPeriod — the Transmission figures for the period chosen in the filter bar:
   the month, or «ពីដើមឆ្នាំ» (January to the month, UI.isYtd()).
   Each monthly figure (DataService.balance, TrnData.gsLoss / lineLoss / sources /
   cdEnergy / feederE / sld) is added month by month; percentages are worked out
   again from the sums; counts, kV, MVA and shares are not added.
   Readings completeness (24:00 of the month end) stays the chosen month.
   ═══════════════════════════════════════════════════════════ */
const TrnPeriod = (() => {
  const NO_ADD = new Set(['kv', 'n', 'mva', 'w', 'share', 'meters', 'hes', 'offline', 'manualIn', 'mw', 'pct', 'reg', 'id', 'code', 'cls']);
  const ytd = () => typeof UI !== 'undefined' && UI.isYtd();
  /* the month shown: a month after the last month in the department's workbooks shows that last month
     (same rule as the line list); months without workbooks keep the sample figures */
  function eff(m) {
    const last = typeof TrnData !== 'undefined' && TrnData.docLast ? TrnData.docLast() : null;
    return last && m > last ? last : m;
  }
  /* months of the period that have data */
  function months(m) {
    m = eff(m);
    if (!ytd()) return [m];
    const ms = DataService.MONTHS.filter(x => x.slice(0, 4) === m.slice(0, 4) && x <= m && DataService.balance(x).aTrn != null);
    return ms.length ? ms : [m];
  }
  const label = m => ytd() ? UI.ytdLabel(eff(m)) : UI.monthLabel(eff(m));
  /* workbook rows differ from month to month: add them by key (line name + kV, GS code), not by position */
  function sumBy(all, key, fix) {
    const by = new Map();
    all.forEach(rows => rows.forEach(r => {
      const k = r[key], o = by.get(k);
      if (!o) by.set(k, Object.assign({}, r));
      else ['send', 'recv', 'loss', 'eIn', 'eOut', 'tr', 'kwh'].forEach(f => { if (typeof r[f] === 'number') o[f] = (o[f] || 0) + r[f]; });
    }));
    return [...by.values()].map(fix);
  }
  const isYtd = m => ytd() && months(m).length > 1;

  /* add the same structure month by month: numbers are added, other values come from the last month */
  function sum(list, key) {
    const last = list[list.length - 1];
    if (typeof last === 'number' || last === null) {
      if (key && NO_ADD.has(key)) return last;
      const nums = list.filter(v => typeof v === 'number' && isFinite(v));
      return nums.length ? nums.reduce((a, b) => a + b, 0) : null;
    }
    if (Array.isArray(last)) return last.map((_, i) => sum(list.map(x => (x || [])[i]), key));
    if (last && typeof last === 'object') {
      const out = {};
      Object.keys(last).forEach(k => { out[k] = sum(list.map(x => x ? x[k] : null), k); });
      return out;
    }
    if (key === 'status' || key === 'st') return worst(list);
    return last;
  }
  const worst = list => ['missing', 'partial', 'estimated', 'manual'].find(s => list.includes(s)) || list[list.length - 1];
  const each = (m, fn) => months(m).map(fn);

  function balance(m) {
    const ms = months(m);
    if (ms.length < 2) return DataService.balance(ms[0]);
    const bs = ms.map(DataService.balance), b = sum(bs);
    b.month = eff(m);
    b.l1.pct = b.aTrn ? b.l1.kwh / b.aTrn * 100 : null;
    b.l2.pct = b.B ? b.l2.kwh / b.B * 100 : null;
    b.trn.pct = b.aTrn ? b.trn.kwh / b.aTrn * 100 : null;
    b.dst.pct = b.dst.kwh != null && b.dst.inKwh ? b.dst.kwh / b.dst.inKwh * 100 : null;
    ['l1', 'l2', 'trn', 'dst'].forEach(k => { b[k].status = worst(bs.map(x => x[k].status)); });
    return b;
  }
  function gsLoss(m) {
    const ms = months(m);
    if (ms.length < 2) return TrnData.gsLoss(ms[0]);
    const all = ms.map(TrnData.gsLoss);
    if (all.every(rows => rows.length && rows[0].doc)) return sumBy(all, 'code', r => Object.assign(r, { pct: r.eIn ? r.loss / r.eIn * 100 : null }));
    const rows = sum(all);
    rows.forEach((r, i) => { r.pct = r.eIn ? r.loss / r.eIn * 100 : null; r.status = worst(all.map(x => x[i].status)); });
    return rows;
  }
  function lineLoss(m) {
    const ms = months(m);
    if (ms.length < 2) return TrnData.lineLoss(ms[0]);
    const all = ms.map(TrnData.lineLoss);
    if (all.every(rows => rows.length && rows[0].doc)) return sumBy(all, 'key', r => Object.assign(r, { pct: r.send ? r.loss / r.send * 100 : null }));
    const rows = sum(all);
    rows.forEach((r, i) => {
      r.status = worst(all.map(x => x[i].status));
      // A partial receiving total cannot be compared with a full period of sending.
      if (!r.agg && all.some(rows => rows[i].recv == null)) r.recv = null;
      if (!r.agg) { r.loss = r.send != null && r.recv != null ? r.send - r.recv : null; r.pct = r.loss != null && r.send ? r.loss / r.send * 100 : null; }
    });
    return rows;
  }
  function lossByZone(m) {
    const zones = {};
    lineLoss(m).filter(r => !r.agg && r.loss != null).forEach(r => {
      const z = zones[r.zone] = zones[r.zone] || { zone: r.zone, send: 0, loss: 0, n: 0, max: null };
      z.send += r.send; z.loss += r.loss; z.n++;
      if (!z.max || r.pct > z.max.pct) z.max = r;
    });
    return Object.values(zones).map(z => Object.assign(z, { pct: z.loss / z.send * 100 })).sort((a, b) => b.pct - a.pct);
  }
  function sources(m) {
    const ms = months(m);
    if (ms.length < 2) return TrnData.sources(ms[0]);
    const all = ms.map(TrnData.sources);
    if (!all.every(s => s.doc)) return sum(all);
    /* a source can start during the year: add the source lists by name */
    const out = sum(all.map(s => ({ rows: s.rows.map(r => ({ key: r.key, n: r.n, kwh: r.kwh, status: r.status, bess: r.bess })), total: s.total })));
    out.rows.forEach((r, i) => { r.list = sumBy(all.map(s => s.rows[i].list), 'name', x => x); r.n = r.list.filter(x => x.kwh).length; });
    out.imports = sumBy(all.map(s => s.imports), 'code', x => x);
    out.doc = true;
    return out;
  }
  const cdEnergy = m => months(m).length < 2 ? TrnData.cdEnergy(months(m)[0]) : sum(each(m, TrnData.cdEnergy));
  const feederE = m => months(m).length < 2 ? TrnData.feederE(months(m)[0]) : sum(each(m, TrnData.feederE));
  function sld(m) {
    const ms = months(m);
    if (ms.length < 2) return TrnData.sld(ms[0]);
    const d = sum(ms.map(TrnData.sld));
    d.gx.pct = d.gx.eIn ? d.gx.loss / d.gx.eIn * 100 : null;
    d.b = balance(m); d.month = eff(m);
    return d;
  }
  /* alerts of every month of the period */
  const alerts = m => [].concat(...each(m, TrnData.alerts));

  /* export of a page without a data table (dashboard, single line diagram): CSV or Excel; PDF is the print of the page */
  function download(kind, name, header, rows) {
    if (kind === 'pdf') return false;
    const file = 'ELMS_' + name + '_' + (ytd() ? 'YTD_' : '') + DataService.getMonth();
    if (kind === 'csv') { ExportService.csv(file, header, rows); return true; }
    const title = name === 'trn_dashboard' ? i18n.L('ផ្ទាំងព័ត៌មានបញ្ជូន', 'Transmission dashboard')
      : name === 'trn_sld_national' ? i18n.L('ប្លង់បណ្តាញជាតិ', 'National grid diagram')
        : 'SLD · ' + name.slice(8);
    LossReportExport.workbook({
      filename: file, organization: 'EDC · ELMS', period: label(DataService.getMonth()), signoff: [],
      sheets: [{ name: 'Transmission', title, columns: header.map((label, i) => ({ label, width: i < 3 ? 32 : 20 })), rows }],
    });
    return true;
  }

  return { eff, download, months, label, isYtd, sum, balance, gsLoss, lineLoss, lossByZone, sources, cdEnergy, feederE, sld, alerts };
})();
