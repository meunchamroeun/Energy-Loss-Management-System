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
    const W = 600, H = height, padL = 44, padR = 16, padT = 16, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const vals = datasets.flatMap(d => d.data).filter(v => v !== null && v !== undefined)
      .concat(refLines.map(r => r.value));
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
    const W = 600, H = height, padL = 48, padR = 12, padT = 14, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const n = xLabels.length;
    const sums = xLabels.map((_, i) => datasets.reduce((s, d) => s + Math.max(0, d.data[i] || 0), 0));
    const maxV = stacked ? Math.max(...sums) : Math.max(...datasets.flatMap(d => d.data.filter(v => v !== null)));
    const minV = Math.min(0, ...datasets.flatMap(d => d.data.filter(v => v !== null)));
    const ticks = _ticks(minV, maxV * 1.08);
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

  return { line, bar, donut };
})();
