'use strict';
/* ═══════════════════════════════════════════════════════════
   DstForms — the report forms of the Distribution Department and its Loss Management Office,
   drawn like the documents in Doc/Study Requirements/នាយកដ្ឋានអាជីវកម្មចែកចាយ:
   · lbp     — «LBP 09-2026» pages 1–2: letter, table by unit (branches under their province), chart, sign-off
   · trend   — pages 3–34: one unit 2024–2026 (Budget, Jan–Dec, Total), line chart
   · cabin   — P548 / K022: Bill (Sales) against EDC Check, 2024–2026
   · inspect — letter 1442: the cabins to inspect and their cause
   Same sheet model as GenForms / TrnForms (screen, PDF, Excel, CSV).
   ═══════════════════════════════════════════════════════════ */
const DstForms = (() => {
  const KM_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const kh = s => UI.khDigits(s);
  const pad = n => String(n).padStart(2, '0');
  const C = (v, o = {}) => Object.assign({ v }, o);
  const H = (v, o = {}) => Object.assign({ v, h: true, b: true, al: 'c' }, o);
  const N = (v, fmt = 'int', o = {}) => Object.assign({ v: Number.isFinite(v) ? v : null, fmt, al: 'r' }, o);
  const P = (pct, o = {}) => N(Number.isFinite(pct) ? pct / 100 : null, 'pct', o);   /* DstLbp keeps % as 2.21, the sheet a fraction */
  const ORG = ['អគ្គិសនីកម្ពុជា', 'នាយកដ្ឋានអាជីវកម្មចែកចាយ'];
  const OFFICE = 'ការិយាល័យគ្រប់គ្រងការបាត់បង់ថាមពលអគ្គិសនី';
  const LUNAR = 'ថ្ងៃ............ ខែ............ ឆ្នាំ............ ព.ស. ............';
  const place = m => { const [y, mo] = m.split('-').map(Number), nx = mo === 12 ? [y + 1, 1] : [y, mo + 1]; return `រាជធានីភ្នំពេញ, ថ្ងៃទី........ ខែ${KM_MONTHS[nx[1] - 1]} ឆ្នាំ${kh(nx[0])}`; };
  const fp = v => (v * 100).toFixed(2) + '%';
  const pctText = p => kh(p.toFixed(2)) + '%';
  const svgText = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const blank = (cs = 1) => C('', { cs });

  /* ── chart of percentages over categories (months or units): bars and/or lines, values as fractions ── */
  function pctChart(widths, title, cats, series, o = {}) {
    const U = 10, W = widths.reduce((a, b) => a + b, 0) * U, Hh = o.height || 440;
    const x0 = o.x0 || 120, x1 = W - 40, top = 74, bottom = Hh - (o.rotate ? 120 : 40), ph = bottom - top, band = (x1 - x0) / cats.length;
    const vals = series.flatMap(s => s.vals.filter(Number.isFinite));
    const step = (() => { const span = Math.max(0.01, (vals.length ? Math.max(...vals) : 0.05) - Math.min(0, ...vals)); return [0.0025, 0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.2].find(k => span / k <= 8) || 0.5; })();
    const lo = Math.min(0, Math.floor(Math.min(0, ...vals) / step) * step), hi = Math.max(step, Math.ceil(Math.max(0, ...vals) / step) * step + (o.headroom === false ? 0 : step));
    const y = v => bottom - (v - lo) / (hi - lo) * ph;
    const out = [`<svg viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${svgText(title)}">`,
      `<text x="${W / 2}" y="30" text-anchor="middle" font-size="26" font-weight="700" fill="#111">${svgText(title)}</text>`];
    for (let v = lo; v <= hi + 1e-9; v += step) out.push(`<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke="${Math.abs(v) < 1e-9 ? '#555' : '#d9d9d9'}"/>`, `<text x="${x0 - 8}" y="${y(v) + 5}" text-anchor="end" font-size="15" fill="#333">${fp(v)}</text>`);
    out.push(`<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${ph}" fill="none" stroke="#111"/>`);
    const bars = series.filter(s => s.type === 'bar'), lines = series.filter(s => s.type !== 'bar');
    const bw = band * Math.min(0.36, 0.8 / Math.max(1, bars.length));
    cats.forEach((_, i) => bars.forEach((s, k) => {
      const v = s.vals[i]; if (!Number.isFinite(v)) return;
      const x = x0 + i * band + band / 2 - bw * bars.length / 2 + k * bw, ya = y(Math.max(0, v)), yb = y(Math.min(0, v));
      out.push(`<rect x="${x}" y="${ya}" width="${bw}" height="${Math.max(1, yb - ya)}" fill="${s.color}"/>`);
      if (o.barLabels !== false) out.push(`<text transform="translate(${x + bw / 2 + 5} ${ya - 6}) rotate(-90)" font-size="13" fill="#222">${fp(v)}</text>`);
    }));
    lines.forEach(s => {
      const pts = s.vals.map((v, i) => (Number.isFinite(v) ? [x0 + i * band + band / 2, y(v)] : null));
      const seg = pts.filter(Boolean).map(([a, b]) => `${a},${b}`).join(' ');
      if (seg) out.push(`<polyline points="${seg}" fill="none" stroke="${s.color}" stroke-width="2.5"${s.solid === false ? ' stroke-dasharray="5 5"' : ''}/>`);
      pts.forEach((p, i) => { if (!p) return;
        out.push(`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="${s.color}" stroke-width="2.5"/>`);
        if (s.labels !== false) out.push(`<text x="${p[0]}" y="${p[1] - 12}" text-anchor="middle" font-size="14" font-weight="700" fill="${s.color}">${fp(s.vals[i])}</text>`); });
    });
    cats.forEach((c, i) => out.push(o.rotate
      ? `<text transform="translate(${x0 + i * band + band / 2 + 5} ${bottom + 10}) rotate(-60)" text-anchor="end" font-size="15" fill="#333">${svgText(c)}</text>`
      : `<text x="${x0 + i * band + band / 2}" y="${bottom + 24}" text-anchor="middle" font-size="15" fill="#333">${svgText(c)}</text>`));
    let lx = x0;
    series.forEach(s => {
      out.push(s.type === 'bar' ? `<rect x="${lx}" y="${top - 26}" width="22" height="12" fill="${s.color}"/>`
        : `<line x1="${lx}" x2="${lx + 22}" y1="${top - 20}" y2="${top - 20}" stroke="${s.color}" stroke-width="2.5"${s.solid === false ? ' stroke-dasharray="5 4"' : ''}/>`,
        `<text x="${lx + 28}" y="${top - 15}" font-size="14" fill="#111">${svgText(s.label)}</text>`);
      lx += 48 + String(s.label).length * 9;
    });
    out.push('</svg>');
    return out.join('');
  }

  /* ═══ 1. LBP pages 1–2: total loss on the distribution network, by unit ═══ */
  /* the rows of the table: every province, its branches under it; then 15 provinces and EDC */
  function lbpRows() {
    const rows = [];
    DstLbp.UNITS.filter(u => !u.parent && !['edc', 'p15'].includes(u.id)).forEach(u => {
      rows.push({ u, no: rows.filter(r => r.no).length + 1 });
      DstLbp.branches(u.id).forEach(b => rows.push({ u: b, branch: true }));
    });
    return rows;
  }
  function lbp(m) {
    const mc = DstLbp.clamp(m), y = +mc.slice(0, 4), n = +mc.slice(5, 7);
    const has = !!DstLbp.upTo('edc', y, n) && DstLbp.month('edc', y, n - 1);
    const first = Math.max(0, n - 3);   /* the 3 months shown one by one: first..n-1 (0-based) */
    const singles = [0, 1, 2].map(k => first + k).map(i => (i < n ? i : null));
    const label = i => (i === null ? '' : KM_MONTHS[i]);
    const head = [
      [H('ល.រ', { rs: 2 }), H('អង្គភាព', { rs: 2 }), H('ថាមពលចែកចាយ (kWh)', { cs: 5 }), H('ថាមពលលក់ (kWh)', { cs: 5 }), H('ថាមពលបាត់បង់ (%)', { cs: 5 }), H(`ផែនការឆ្នាំ ${kh(y)}`, { cs: 2 })],
      [...[0, 1, 2].flatMap(() => [H(first ? kh(pad(first)) + 'ខែ' : '-'), ...singles.map(i => H(label(i))), H(kh(pad(n)) + 'ខែ')]).slice(0, 15), H('ថាមពលលក់ (kWh)'), H('បាត់បង់')],
    ];
    const cellsOf = (id, o = {}) => {
      const prior = first ? DstLbp.upTo(id, y, first) : null, cum = DstLbp.upTo(id, y, n), pl = DstLbp.plan(id, y);
      const one = i => (i === null ? null : DstLbp.month(id, y, i));
      const parts = [prior, ...singles.map(one), cum];
      return [...parts.map(p => N(p && p.d, 'int', o)), ...parts.map(p => N(p && p.s, 'int', o)), ...parts.map(p => P(p && p.pct, o)), N(pl && pl.s, 'int', o), P(pl && pl.pct, o)];
    };
    const body = has ? lbpRows().map(r => (r.branch
      ? [C(''), C('- ' + r.u.km, { it: true }), ...cellsOf(r.u.id)]
      : [C(kh(r.no), { al: 'c' }), C(r.u.km, { b: !!DstLbp.branches(r.u.id).length }), ...cellsOf(r.u.id, DstLbp.branches(r.u.id).length ? { b: true } : {})])) : [];
    if (has) body.push(
      { total: true, cells: [C('', {}), C(DstLbp.unit('p15').km, { b: true }), ...cellsOf('p15', { b: true })] },
      { total: true, cells: [C('', {}), C('សរុបចែកចាយ EDC', { b: true }), ...cellsOf('edc', { b: true })] });
    const cols = [5, 24, ...Array(10).fill(14), ...Array(5).fill(8), 14, 8];
    const units = DstLbp.UNITS.filter(u => !u.parent && u.id !== 'p15');
    const cum = u => DstLbp.upTo(u.id, y, n), pl = u => DstLbp.plan(u.id, y);
    const edc = DstLbp.upTo('edc', y, n), edcPlan = DstLbp.plan('edc', y);
    const over = units.filter(u => u.id !== 'edc' && cum(u) && pl(u) && cum(u).pct > pl(u).pct);
    const neg = lbpRows().filter(r => singles.some(i => i !== null && (DstLbp.month(r.u.id, y, i) || {}).pct < 0));
    const top3 = units.filter(u => u.id !== 'edc' && cum(u)).sort((a, b) => cum(b).pct - cum(a).pct).slice(0, 3);
    const chart = has ? pctChart(cols, `ថាមពលបាត់បង់សរុប ${kh(pad(n))}ខែ ឆ្នាំ${kh(y)} ធៀបនឹងផែនការ`, units.map(u => u.ab === 'EDC' ? 'EDC' : u.km.replace(/^សរុប/, '')),
      [{ type: 'bar', label: `បាត់បង់ ${kh(pad(n))}ខែ`, color: '#1f5fa8', vals: units.map(u => (cum(u) ? cum(u).pct / 100 : null)) },
       { type: 'bar', label: 'ផែនការ', color: '#e08a1e', vals: units.map(u => (pl(u) ? pl(u).pct / 100 : null)) }], { rotate: true, height: 520 }) : '';
    const closing = has ? [
      `ថាមពលបាត់បង់សរុបលើប្រព័ន្ធបណ្តាញចែកចាយ EDC រយៈពេល ${kh(pad(n))}ខែ ឆ្នាំ${kh(y)} ស្មើនឹង ${pctText(edc.pct)}${edcPlan ? ` ${edc.pct <= edcPlan.pct ? 'ទាបជាង' : 'ខ្ពស់ជាង'}ផែនការ ${pctText(edcPlan.pct)}` : ''}។`,
      over.length ? `អង្គភាពដែលបាត់បង់លើសផែនការ៖ ${over.map(u => `${u.km} ${pctText(cum(u).pct)} (ផែនការ ${pctText(pl(u).pct)})`).join(', ')}។` : 'គ្មានអង្គភាពណាបាត់បង់លើសផែនការឆ្នាំទេ។',
      top3.length ? `អង្គភាពបាត់បង់ខ្ពស់ជាងគេ៖ ${top3.map(u => `${u.km} ${pctText(cum(u).pct)}`).join(', ')}។` : '',
      neg.length ? `អង្គភាពមានបាត់បង់អវិជ្ជមាន (ថាមពលលក់លើសថាមពលចែកចាយ) ក្នុងខែ ${singles.filter(i => i !== null).map(i => KM_MONTHS[i]).join(' ')}៖ ${[...new Set(neg.map(r => r.u.km))].join(', ')} — គួរពិនិត្យអំណាន និង Billing។` : '',
      'អាស្រ័យហេតុនេះ សូមលោកនាយក មេត្តាពិនិត្យ និងសម្រេចដោយក្តីអនុគ្រោះ។',
    ].filter(Boolean) : [];
    return { key: 'lbp', sheet: 'LBP', tab: has ? `${KM_MONTHS[n - 1]} ${kh(y)}` : '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: true,
      title: `តារាងបាត់បង់ថាមពលសរុបលើប្រព័ន្ធបណ្តាញចែកចាយអគ្គិសនីកម្ពុជា\nខែ${KM_MONTHS[n - 1]} ឆ្នាំ${kh(y)}`, cols,
      blocks: has ? [
        { text: [OFFICE, 'លេខៈ ................ គបថ', 'សូមគោរពជូន លោកនាយកអគ្គិសនីចែកចាយ', 'តាមរយៈ៖ លោកនាយករងទទួលបន្ទុកអាជីវកម្មចែកចាយ',
          `កម្មវត្ថុ៖ របាយការណ៍ស្តីពីការបាត់បង់ថាមពលអគ្គិសនីលើប្រព័ន្ធបណ្តាញចែកចាយ ប្រចាំខែ${KM_MONTHS[n - 1]} ឆ្នាំ${kh(y)}។`], head: [], body: [] },
        { head, body },
        { chart, head: [], body: [] },
        { text: closing, head: [], body: [] },
      ] : [],
      note: has && m > DstLbp.LAST ? `LBP មានតួលេខដល់ ${UI.monthLabel(DstLbp.LAST)} · តារាងនេះបង្ហាញ ${UI.monthLabel(DstLbp.LAST)}។` : `ប្រភព៖ ${DstLbp.SOURCE} · % = (ចែកចាយ − លក់) ÷ ចែកចាយ · ផែនការ = Budget ឆ្នាំ`,
      sign: { left: ['បានឃើញ', LUNAR, place(mc), 'នាយកអគ្គិសនីចែកចាយ'], right: ['', LUNAR, place(mc), 'ការិ.គ្រប់គ្រងការបាត់បង់ថាមពលអគ្គិសនី ប្រធាន'] } };
  }

  /* ═══ 2. Loss history of one unit, 2024–2026 (LBP pages 3–34) ═══ */
  const TREND_YEARS = [2024, 2025, 2026];
  function trend(m, f = {}) {
    const id = f.dunit || 'edc', u = DstLbp.unit(id) || DstLbp.unit('edc'), mc = DstLbp.clamp(m), cy = +mc.slice(0, 4), cn = +mc.slice(5, 7);
    const cut = (yr, i) => yr < cy || (yr === cy && i < cn);
    const cols = [9, 34, 15, ...KM_MONTHS.map(() => 13), 16];
    const head = [[H('ឆ្នាំ'), H('បរិយាយ'), H('Budget'), ...EN_MONTHS.map(x => H(x)), H('Total')]];
    const blocks = [];
    const acc = yr => { const e = DstLbp.year(u.id, yr); let D = 0, S = 0; return KM_MONTHS.map((_, i) => { if (!e || !cut(yr, i) || !Number.isFinite(e.d[i])) return null; D += e.d[i]; S += e.s[i]; return D ? (D - S) / D : null; }); };
    TREND_YEARS.filter(yr => yr <= cy).forEach(yr => {
      const e = DstLbp.year(u.id, yr); if (!e) return;
      const d = e.d.map((v, i) => (cut(yr, i) ? v : null)), s = e.s.map((v, i) => (cut(yr, i) ? v : null));
      const loss = d.map((v, i) => (Number.isFinite(v) && Number.isFinite(s[i]) ? v - s[i] : null));
      const sum = a => (a.some(Number.isFinite) ? a.reduce((t, v) => t + (Number.isFinite(v) ? v : 0), 0) : null);
      const D = sum(d), S = sum(s), pl = DstLbp.plan(u.id, yr);
      const rows = [];
      const row = (label, b, vals, total, fmt = 'int', o = {}) => rows.push([C(label, o), N(b, fmt === 'pct' ? 'pct' : 'int', o), ...vals.map(v => N(v, fmt, o)), N(total, fmt, o)]);
      if (e.dEdc) row('Total Power Dispatch EDC', null, e.dEdc.map((v, i) => (cut(yr, i) ? v : null)), sum(e.dEdc.map((v, i) => (cut(yr, i) ? v : null))));
      if (e.d15) row('Total Power Dispatch 15 EDC Provinces', null, e.d15.map((v, i) => (cut(yr, i) ? v : null)), sum(e.d15.map((v, i) => (cut(yr, i) ? v : null))));
      row('Total Power Dispatch (kWh)', e.bd, d, D);
      row('Sales Volume (kWh)', e.bs, s, S);
      row('Distribution Loss (kWh)', pl ? e.bd - e.bs : null, loss, D !== null ? D - S : null);
      rows.push([C('Distribution Loss (%)'), P(pl && pl.pct), ...d.map((v, i) => N(Number.isFinite(loss[i]) && v ? loss[i] / v : null, 'pct')), N(D ? (D - S) / D : null, 'pct')]);
      const a = acc(yr);
      rows.push([C('Accumulated Distribution Loss (%)', { b: true }), C(''), ...a.map(v => N(v, 'pct', { b: true })), N(D ? (D - S) / D : null, 'pct', { b: true })]);
      rows[0].unshift(C(kh(yr), { rs: rows.length, al: 'c', b: true }));
      blocks.push({ head: blocks.length ? [] : head, body: rows });
    });
    const e = DstLbp.year(u.id, cy), monthly = KM_MONTHS.map((_, i) => (e && cut(cy, i) && Number.isFinite(e.d[i]) && e.d[i] ? (e.d[i] - e.s[i]) / e.d[i] : null));
    const series = [{ label: `Loss ${cy} (ប្រចាំខែ)`, color: '#1f5fa8', vals: monthly },
      { label: `Accumulated ${cy}`, color: '#c0392b', vals: acc(cy) },
      ...(DstLbp.year(u.id, cy - 1) ? [{ label: `Accumulated ${cy - 1}`, color: '#7f8c8d', vals: acc(cy - 1), solid: false, labels: false }] : [])];
    if (blocks.length) blocks.unshift({ chart: pctChart(cols, `ប្រវត្តិបាត់បង់ថាមពល ${u.km} ${kh(TREND_YEARS[0])}-${kh(cy)}`, KM_MONTHS, series), head: [], body: [] });
    return { key: 'trend', sheet: 'Trend ' + (u.ab || u.id), tab: u.km, unit: 'Unit : kWh', org: true, orgLines: ORG, motto: false, landscape: true,
      title: `ប្រវត្តិបាត់បង់ថាមពល ${u.km}\n${u.en} · ${kh(TREND_YEARS[0])}-${kh(cy)}`, cols, blocks,
      note: `ប្រភព៖ ${DstLbp.SOURCE} ទំព័រ ${kh(u.page)} · Budget % = (Budget ចែកចាយ − Budget លក់) ÷ Budget ចែកចាយ · Accumulated = ពីខែមករា${m > DstLbp.LAST ? ' · LBP មានតួលេខដល់ ' + UI.monthLabel(DstLbp.LAST) : ''}`,
      sign: { left: ['បានឃើញ', LUNAR, place(mc), 'នាយកអគ្គិសនីចែកចាយ'], right: ['', LUNAR, place(mc), 'ការិ.គ្រប់គ្រងការបាត់បង់ថាមពលអគ្គិសនី ប្រធាន'] } };
  }
  const trendUnits = () => DstLbp.UNITS.map(u => [u.id, (u.parent ? '  — ' : '') + DstLbp.name(u) + (u.ab ? ' · ' + u.ab : '')]);

  /* ═══ 3. Cabin: Bill (Sales) against EDC Check, 12 months, 2024–2026 ═══ */
  const CABINS = () => Object.keys(DstData.CABIN_HIST || {});
  function cabin(m, f = {}) {
    const code = f.cabin || CABINS()[0], c = (DstData.CABIN_HIST || {})[code];
    const cols = [6, 22, 8, ...KM_MONTHS.map(() => 11), 14];
    if (!c) return { key: 'cabin', sheet: 'Cabin', title: '', cols, blocks: [] };
    const years = Object.keys(c.years).sort();
    const head = [[H('ល.រ'), H('បរិយាយ'), H('Unit'), ...KM_MONTHS.map(x => H(x)), H('សរុប')]];
    const blocks = [], series = [];
    const COLORS = ['#7f8c8d', '#1f5fa8', '#c0392b'];
    years.forEach((yr, k) => {
      const { sale, check } = c.years[yr];
      const both = sale.map((v, i) => Number.isFinite(v) && Number.isFinite(check[i]));
      const diff = sale.map((v, i) => (both[i] ? check[i] - v : null));
      const pct = diff.map((v, i) => (v !== null && check[i] ? v / check[i] : null));
      const sum = a => (a.some(Number.isFinite) ? a.reduce((t, v) => t + (Number.isFinite(v) ? v : 0), 0) : null);
      const S = sum(sale.filter((_, i) => both[i])), K = sum(check.filter((_, i) => both[i]));
      if (!sale.some(Number.isFinite) && !check.some(Number.isFinite)) return;
      blocks.push({ caption: `ឆ្នាំ ${kh(yr)} · អតិថិជន ${kh((c.cust || {})[yr] ?? '-')} នាក់`, head, body: [
        [C(kh(1), { al: 'c' }), C('Sales (Bill)'), C('kWh', { al: 'c' }), ...sale.map(v => N(v)), N(sum(sale))],
        [C(kh(2), { al: 'c' }), C('EDC Check'), C('kWh', { al: 'c' }), ...check.map(v => N(v)), N(sum(check))],
        [C(kh(3), { al: 'c' }), C('Different (EDC Check − Sales)'), C('kWh', { al: 'c' }), ...diff.map(v => N(v)), N(K !== null ? K - S : null)],
        { total: true, cells: [C(kh(4), { al: 'c' }), C('Losses %', { b: true }), C('%', { al: 'c' }), ...pct.map(v => N(v, 'pct', { b: true })), N(K ? (K - S) / K : null, 'pct', { b: true })] },
      ] });
      series.push({ label: 'Losses ' + yr, color: COLORS[k % 3], vals: pct, solid: yr === years.at(-1) || undefined });
    });
    if (blocks.length) blocks.unshift({ chart: pctChart(cols, `ការបាត់បង់កាប៊ីន ${code} ប្រចាំខែ`, KM_MONTHS, series, { headroom: true }), head: [], body: [] });
    return { key: 'cabin', sheet: 'Cabin ' + code, tab: code, unit: 'Unit : kWh', org: true, orgLines: ORG, motto: false, landscape: true,
      title: `ការប្រៀបធៀបការបាត់បង់ក្នុងឆ្នាំ${years.map(kh).join(' ')} — កាប៊ីន ${code}\nការប្រើប្រាស់ទាំង១២ខែរបស់ Bill និង EDC Check`, cols, blocks,
      note: 'Losses % = (EDC Check − Sales) ÷ EDC Check · ខែដែលខ្វះតួលេខណាមួយ ទុកទទេ និងមិនបូកក្នុងសរុប Losses %',
      sign: { left: ['', '', '', ''], right: ['', LUNAR, place(m), OFFICE] } };
  }

  /* ═══ 4. Letter 1442: cabins to inspect ═══ */
  const inspMonths = () => [...new Set(DstMaster.list('insp').map(x => x.month).filter(Boolean))].sort().reverse();
  function inspect(m, f = {}) {
    const list = DstMaster.list('insp').filter(x => (!f.iunit || x.unit === f.iunit) && (!f.imonth || x.month === f.imonth)
      && (!f.q || [x.cabin, x.cust, x.detail, x.other].some(t => String(t || '').toLowerCase().includes(f.q.toLowerCase()))));
    const months = [...new Set(list.map(x => x.month).filter(Boolean))].sort();
    const mon = mm => (mm ? `${KM_MONTHS[+mm.slice(5, 7) - 1]} ${kh(mm.slice(0, 4))}` : '');
    const span = months.length === 1 ? mon(months[0]) : months.length ? `${mon(months[0])} – ${mon(months.at(-1))}` : '';
    const cols = [6, 18, 20, 12, 14, 12, 36, 14, 18];
    const head = [[H('ល.រ'), H('ប៉ុស្តិ៍-បន្ទប់ភ្លើង'), H('ឈ្មោះអតិថិជន'), H('អង្គភាព'), H(`បាត់បង់ខែ${months.length === 1 ? KM_MONTHS[+months[0].slice(5, 7) - 1] : ''} (%)`), H('ថាមពលបាត់បង់ (kWh)'), H('មូលហេតុ'), H('ស្ថានភាព'), H('ផ្សេងៗ')]];
    const body = list.map((x, i) => {
      const cs = DstMaster.cause(x.cause);
      return [C(kh(i + 1), { al: 'c' }), C(x.cabin), C(x.cust || ''), C(x.unit, { al: 'c' }), P(x.pct === '' ? null : +x.pct), N(x.kwh === '' ? null : +x.kwh),
        C([cs ? i18n.L(cs[2], cs[3]) : '', x.detail].filter(Boolean).join(' — ')), C(DstMaster.lab(DstMaster.INSP_STATUS, x.status)), C([x.result, x.other, x.src].filter(Boolean).join(' · '))];
    });
    const units = [...new Set(list.map(x => x.unit))];
    const to = units.length === 1 ? DstMaster.unitName(units[0]) : 'អង្គភាពពាក់ព័ន្ធ';
    return { key: 'inspect', sheet: 'Inspection', tab: span, unit: '', org: true, orgLines: ORG, motto: true, landscape: true,
      title: 'តារាងកាប៊ីនដែលត្រូវពិនិត្យការបាត់បង់ថាមពល', cols,
      blocks: list.length ? [
        { text: ['លេខៈ ................ គបថ', `សូមគោរពជូន លោកប្រធាន ${to}`,
          `កម្មវត្ថុ៖ ស្នើសុំពិនិត្យកាប៊ីនដែលមានការបាត់បង់ថាមពលខុសប្រក្រតី${span ? ' ប្រចាំខែ' + span : ''}។`,
          'យោង៖ - ឯកសារ System Losses by Cabin 2024-2025-2026_Province (ICT)', '- ទិន្នន័យ Oone Billing'], head: [], body: [] },
        { head, body },
        { text: ['អាស្រ័យហេតុនេះ សូមលោកប្រធាន មេត្តាចាត់ក្រុមការងារចុះពិនិត្យ និងរាយការណ៍លទ្ធផលមកវិញ ដោយក្តីអនុគ្រោះ។'], head: [], body: [] },
      ] : [],
      note: `ពីបញ្ជីការពិនិត្យក្នុង ELMS (${kh(list.length)} កាប៊ីន) · % = (EDC Check − លក់) ÷ EDC Check`,
      sign: { left: ['', '', '', OFFICE], right: ['', LUNAR, place(months.at(-1) || m), 'នាយកដ្ឋានអាជីវកម្មចែកចាយ'] } };
  }
  const inspUnits = () => [...new Set(DstMaster.list('insp').map(x => x.unit).filter(Boolean))].map(c => [c, c + ' · ' + DstMaster.unitName(c)]);

  return { KM_MONTHS, pctChart, lbp, trend, cabin, inspect, trendUnits, CABINS, inspMonths, inspUnits };
})();
