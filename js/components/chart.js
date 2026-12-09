'use strict';
/* ═══════════════════════════════════════════════════════════
   Chart — SVG chart helpers (style from the sample prototype)
   null values are drawn as gaps, never as zero.
   ═══════════════════════════════════════════════════════════ */
const Chart = (() => {

  function _ticks(min, max, count = 4) {
    const span = max - min || 1;
    const raw = span / count;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(f => f * mag).find(s => s >= raw) || raw;
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
    const out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(6));
    return out;
  }

  function _fmt(v, unit) {
    const s = Math.abs(v) >= 10000 ? (v / 1000).toFixed(1) + 'k' : (Number.isInteger(v) ? v : v.toFixed(1));
    return s + (unit || '');
  }

  /* ── Line chart (multi series, negatives allowed) ─────── */
  function line(container, datasets, xLabels, { unit = '%', refLines = [], height = 220 } = {}) {
    /* a month with no figure (null, undefined or not a number) is a gap, never drawn */
    datasets = datasets.map(d => Object.assign({}, d, { data: xLabels.map((_, i) => Number.isFinite(d.data[i]) ? d.data[i] : null) }));
    const W = 600, H = height, padL = 44, padR = 16, padT = 16, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const vals = datasets.flatMap(d => d.data).filter(v => v !== null && v !== undefined)
      .concat(refLines.map(r => r.value));
    if (!vals.length) vals.push(0, 1);
    const ticks = _ticks(Math.min(0, ...vals), Math.max(...vals) * 1.1);
    const yMin = ticks[0], yMax = ticks[ticks.length - 1];
    const n = xLabels.length;
    const toX = i => padL + (n === 1 ? cw / 2 : i * cw / (n - 1));
    const toY = v => padT + ch - ((v - yMin) / (yMax - yMin)) * ch;

    let g = ticks.map(v => `
      <line x1="${padL}" y1="${toY(v)}" x2="${W - padR}" y2="${toY(v)}" class="chart-grid-line" stroke-dasharray="${v === 0 ? '0' : '4 3'}" ${v === 0 ? 'stroke-width="1.5"' : ''}/>
      <text x="${padL - 6}" y="${toY(v) + 4}" text-anchor="end" class="chart-axis-label">${_fmt(v, unit)}</text>`).join('');
    g += xLabels.map((l, i) => `<text x="${toX(i)}" y="${H - 8}" text-anchor="middle" class="chart-axis-label">${l}</text>`).join('');
    g += refLines.map(r => `
      <line x1="${padL}" y1="${toY(r.value)}" x2="${W - padR}" y2="${toY(r.value)}" stroke="${r.color}" stroke-width="1.5" stroke-dasharray="6 4"/>
      <text x="${W - padR}" y="${toY(r.value) - 4}" text-anchor="end" fill="${r.color}" font-size="10" font-weight="600">${r.label}</text>`).join('');

    datasets.forEach(ds => {
      let d = '', pen = false;
      ds.data.forEach((v, i) => {
        if (v === null || v === undefined) { pen = false; return; }
        d += (pen ? ' L ' : ' M ') + toX(i) + ',' + toY(v); pen = true;
      });
      g += `<path d="${d}" fill="none" stroke="${ds.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      ds.data.forEach((v, i) => {
        if (v === null || v === undefined) {
          g += `<text x="${toX(i)}" y="${toY(yMin) - 6}" text-anchor="middle" fill="var(--c-muted)" font-size="11">—</text>`;
          return;
        }
        const flag = ds.flags && ds.flags[i];
        g += `<circle cx="${toX(i)}" cy="${toY(v)}" r="${flag ? 5 : 3.5}" fill="${flag ? 'var(--c-surface)' : ds.color}" stroke="${flag ? 'var(--c-error)' : 'var(--c-surface)'}" stroke-width="2"><title>${ds.label}: ${v}${unit}</title></circle>`;
      });
    });

    container.innerHTML = `<div class="chart-container"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${g}</svg></div>` +
      `<div class="line-chart-legend">${datasets.map(d => `<span class="line-legend-item"><span class="line-legend-line" style="background:${d.color}"></span>${d.label}</span>`).join('')}</div>`;
  }

  /* ── Bar chart (grouped or stacked) ────────────────────── */
  function bar(container, datasets, xLabels, { unit = '', stacked = false, height = 220 } = {}) {
    /* a month with no figure (null, undefined or not a number) is a gap, never drawn */
    datasets = datasets.map(d => Object.assign({}, d, { data: xLabels.map((_, i) => Number.isFinite(d.data[i]) ? d.data[i] : null) }));
    const W = 600, H = height, padL = 48, padR = 12, padT = 14, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const n = xLabels.length;
    const sums = xLabels.map((_, i) => datasets.reduce((s, d) => s + Math.max(0, d.data[i] || 0), 0));
    const maxV = stacked ? Math.max(...sums) : Math.max(...datasets.flatMap(d => d.data.filter(v => v !== null)));
    const minV = Math.min(0, ...datasets.flatMap(d => d.data.filter(v => v !== null)));
    const ticks = _ticks(minV, (Number.isFinite(maxV) && maxV > 0 ? maxV : 1) * 1.08);
    const yMin = ticks[0], yMax = ticks[ticks.length - 1];
    const toY = v => padT + ch - ((v - yMin) / (yMax - yMin)) * ch;
    const slot = cw / n, gw = slot * 0.62;
    const bw = stacked ? gw : gw / datasets.length;

    let g = ticks.map(v => `
      <line x1="${padL}" y1="${toY(v)}" x2="${W - padR}" y2="${toY(v)}" class="chart-grid-line" stroke-dasharray="4 3"/>
      <text x="${padL - 6}" y="${toY(v) + 4}" text-anchor="end" class="chart-axis-label">${_fmt(v, unit)}</text>`).join('');
    xLabels.forEach((l, i) => {
      const x0 = padL + i * slot + (slot - gw) / 2;
      g += `<text x="${padL + i * slot + slot / 2}" y="${H - 8}" text-anchor="middle" class="chart-axis-label">${l}</text>`;
      let base = 0;
      datasets.forEach((d, j) => {
        const v = d.data[i];
        if (v === null || v === undefined) {
          if (!stacked || j === 0) g += `<text x="${x0 + (stacked ? gw / 2 : j * bw + bw / 2)}" y="${toY(0) - 4}" text-anchor="middle" fill="var(--c-muted)" font-size="11">—</text>`;
          return;
        }
        const x = stacked ? x0 : x0 + j * bw;
        const y1 = toY(stacked ? base + v : Math.max(v, 0));
        const y2 = toY(stacked ? base : Math.min(v, 0));
        g += `<rect x="${x}" y="${y1}" width="${bw - 1}" height="${Math.max(1, y2 - y1)}" rx="2" fill="${d.color}"><title>${d.label}: ${v}${unit}</title></rect>`;
        if (stacked) base += v;
      });
    });

    container.innerHTML = `<div class="chart-container"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${g}</svg></div>` +
      (datasets.length > 1 ? `<div class="line-chart-legend">${datasets.map(d => `<span class="line-legend-item"><span class="line-legend-line" style="background:${d.color};height:8px;width:12px"></span>${d.label}</span>`).join('')}</div>` : '');
  }

  /* ── Donut (from the sample) ───────────────────────────── */
  function donut(container, segments, { centerLabel = '', centerSub = '' } = {}) {
    const cx = 80, cy = 80, r = 60, sw = 22, circ = 2 * Math.PI * r;
    let cum = 0;
    const paths = segments.map(s => {
      const arc = (s.pct / 100) * circ, off = -cum;
      cum += arc;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${sw}" stroke-dasharray="${arc} ${circ - arc}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})"/>`;
    }).join('');
    container.innerHTML = `
      <svg viewBox="0 0 160 160" class="donut-svg">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--c-surface-2)" stroke-width="${sw}"/>
        ${paths}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" style="font-size:1.1rem;font-weight:700;fill:var(--c-text)">${centerLabel}</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" style="font-size:0.6rem;fill:var(--c-muted)">${centerSub}</text>
      </svg>`;
  }


  /* ── Mini donut (KPI ring), as in the sample ─────────── */
  function miniDonut(container, pct, color = 'var(--c-primary)') {
    const r = 20, circ = 2 * Math.PI * r;
    const v = Math.max(0, Math.min(100, pct || 0));
    const arc = (v / 100) * circ;
    container.innerHTML = `
      <svg viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="${r}" fill="none" stroke="var(--c-surface-2)" stroke-width="6"/>
        <circle cx="24" cy="24" r="${r}" fill="none" stroke="${color}" stroke-width="6"
          stroke-dasharray="${arc} ${circ}" stroke-dashoffset="${circ / 4}"
          transform="rotate(-90 24 24)" stroke-linecap="round"/>
      </svg>`;
  }

  /* ── Stacked TL / NTL trend with a plan line (sample style).
     Months with null are left out of the line (gap), never drawn as 0. */
  function stackedTrend(container, { tech, ntl, months, plan = null, planLabel = '' }) {
    const W = 580, H = 220, padL = 40, padR = 70, padT = 20, padB = 34;
    const cw = W - padL - padR, ch = H - padT - padB;
    const n = months.length;
    const ok = v => v !== null && v !== undefined && Number.isFinite(v);   /* undefined (a month with no figures yet) counts as missing */
    tech = tech.map(v => ok(v) ? v : null); ntl = ntl.map(v => ok(v) ? v : null);
    const tot = tech.map((t, i) => t === null || ntl[i] === null ? null : t + ntl[i]);
    const vals = tot.filter(v => v !== null).concat(tech.filter(v => v !== null), plan !== null ? [plan] : [], ntl.filter(v => v !== null));
    if (!vals.length) vals.push(0, 1);
    const ticks = _ticks(Math.min(0, ...vals), Math.max(...vals) * 1.15);
    const yMin = ticks[0], yMax = ticks[ticks.length - 1];
    const toX = i => padL + (n === 1 ? cw / 2 : i * cw / (n - 1));
    const toY = v => padT + ch - ((v - yMin) / (yMax - yMin)) * ch;
    let grid = ticks.map(v => `<line x1="${padL}" y1="${toY(v)}" x2="${W - padR}" y2="${toY(v)}" stroke="var(--c-border)" stroke-dasharray="2 3"/>
      <text x="${padL - 5}" y="${toY(v) + 3.5}" text-anchor="end" fill="var(--c-muted)" font-size="9">${_fmt(v, '%')}</text>`).join('');
    if (plan !== null) grid += `<line x1="${padL}" y1="${toY(plan)}" x2="${W - padR}" y2="${toY(plan)}" stroke="#10B981" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.8"/>
      <text x="${W - padR + 4}" y="${toY(plan) + 3.5}" fill="#10B981" font-size="8.5" font-weight="600">${planLabel || plan + '%'}</text>`;
    const xl = months.map((m, i) => `<text x="${toX(i)}" y="${H - 6}" text-anchor="middle" fill="var(--c-muted)" font-size="9">${m}</text>`).join('');
    /* contiguous runs without null */
    const runs = []; let cur = [];
    tot.forEach((v, i) => { if (v === null) { if (cur.length) runs.push(cur); cur = []; } else cur.push(i); });
    if (cur.length) runs.push(cur);
    let shapes = '';
    runs.forEach(run => {
      const base = toY(Math.max(0, yMin));
      const techPts = run.map(i => `${toX(i)},${toY(tech[i])}`).join(' ');
      shapes += `<polygon points="${toX(run[0])},${base} ${techPts} ${toX(run[run.length - 1])},${base}" fill="#F59E0B" fill-opacity="0.18"/>`;
      const totPts = run.map(i => `${toX(i)},${toY(tot[i])}`);
      const back = run.slice().reverse().map(i => `${toX(i)},${toY(tech[i])}`);
      shapes += `<polygon points="${totPts.concat(back).join(' ')}" fill="#EF4444" fill-opacity="0.18"/>`;
      shapes += `<polyline points="${totPts.join(' ')}" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      shapes += run.map(i => `<circle cx="${toX(i)}" cy="${toY(tot[i])}" r="3" fill="#EF4444" stroke="var(--c-surface)" stroke-width="1.5"><title>${months[i]}: ${tot[i].toFixed(2)}%</title></circle>`).join('');
    });
    const last = [...tot.keys()].reverse().find(i => tot[i] !== null);
    if (last !== undefined) shapes += `<text x="${toX(last)}" y="${toY(tot[last]) - 8}" text-anchor="middle" fill="#EF4444" font-size="9" font-weight="700">${tot[last].toFixed(2)}%</text>`;
    container.innerHTML = `<div class="chart-container" style="overflow:visible;"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;">${grid}${shapes}${xl}</svg></div>`;
  }

  return { line, bar, donut, miniDonut, stackedTrend };
})();
