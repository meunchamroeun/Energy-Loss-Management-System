'use strict';
/* ═══════════════════════════════════════════════════════════
   Chart — SVG chart helpers (style from the sample prototype)
   null values are drawn as gaps, never as zero.
   ═══════════════════════════════════════════════════════════ */
const Chart = (() => {

  function _ticks(min, max, count = 4) {
    if (min === max) max = min + 1;
    const span = max - min;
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
    return s + (unit && unit !== '%' ? ' ' : '') + (unit || '');
  }

  const valueFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  function pointValue({ value, unit }) {
    return valueFormat.format(value) + (unit && unit !== '%' ? ' ' : '') + unit;
  }

  function pointMark(points, point, kind) {
    const index = points.push(point) - 1;
    const label = [point.label, point.series, pointValue(point)].filter(Boolean).join(' · ');
    return `class="chart-mark chart-mark-${kind}" data-chart-point="${index}" tabindex="0" role="button" aria-label="${UI.esc(label)}"`;
  }

  function bindPoints(container, points, { onDetail, near = false } = {}) {
    if (!points.length) return;
    container.classList.add('chart-interactive');
    const svg = container.querySelector('svg');
    const marks = svg.querySelectorAll('[data-chart-point]');
    const tooltip = document.createElement('div');
    tooltip.className = 'chart-point-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.hidden = true;
    const label = document.createElement('div');
    label.className = 'chart-point-tooltip-label';
    const value = document.createElement('div');
    value.className = 'chart-point-tooltip-value';
    tooltip.append(label, value);
    container.appendChild(tooltip);
    let active;

    function locate(event) {
      const direct = event.target.closest('[data-chart-point]');
      if (direct || !near) return direct;
      const matrix = svg.getScreenCTM();
      if (!matrix) return null;
      let best = null, distance = 18 ** 2;
      points.forEach(({ x, y }, index) => {
        const dx = matrix.a * x + matrix.c * y + matrix.e - event.clientX;
        const dy = matrix.b * x + matrix.d * y + matrix.f - event.clientY;
        const squared = dx * dx + dy * dy;
        if (squared < distance) { best = marks[index]; distance = squared; }
      });
      return best;
    }

    function hide() {
      active?.classList.remove('chart-mark-active');
      active = null;
      tooltip.hidden = true;
    }

    function show(mark, event) {
      if (!mark) { hide(); return; }
      if (mark !== active) {
        hide();
        const point = points[+mark.dataset.chartPoint];
        label.textContent = point.label;
        value.textContent = [point.series, pointValue(point)].filter(Boolean).join(' · ');
        tooltip.hidden = false;
        mark.classList.add('chart-mark-active');
        active = mark;
      }
      const bounds = container.getBoundingClientRect();
      const box = mark.getBoundingClientRect();
      const anchorX = event ? event.clientX : box.left + box.width / 2;
      const anchorY = event ? event.clientY : box.top;
      const left = anchorX - bounds.left - tooltip.offsetWidth / 2;
      const top = anchorY - bounds.top - tooltip.offsetHeight - 10;
      tooltip.style.left = Math.max(0, Math.min(left, bounds.width - tooltip.offsetWidth)) + 'px';
      tooltip.style.top = (top >= 0 ? top : (event ? anchorY : box.bottom) - bounds.top + 10) + 'px';
    }

    function open(mark) {
      if (!mark) return;
      const point = points[+mark.dataset.chartPoint];
      hide();
      if (onDetail) {
        onDetail(point, mark);
        return;
      }
      const chartTitle = container.closest('.card')?.querySelector('.card-title')?.textContent.trim() || '';
      const fields = point.fields || [point, ...points.filter(other => other !== point && other.index === point.index)]
        .map(item => [item.series || i18n.L('តម្លៃ', 'Value'), pointValue(item)]);
      UI.detailModal({ id: UI.esc(point.label), sub: UI.esc(chartTitle), fields, trigger: mark });
    }

    svg.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') show(locate(e), e); });
    svg.addEventListener('pointerleave', hide);
    svg.addEventListener('focusin', e => show(e.target.closest('[data-chart-point]')));
    svg.addEventListener('focusout', hide);
    svg.addEventListener('click', e => open(locate(e)));
    svg.addEventListener('keydown', e => {
      if (e.key === 'Escape') hide();
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const mark = e.target.closest('[data-chart-point]');
      if (!mark) return;
      e.preventDefault();
      open(mark);
    });
  }

  /* ── Line chart (multi series, negatives allowed) ─────── */
  function line(container, datasets, xLabels, { unit = '%', refLines = [], height = 220, pointLabels = xLabels, onDetail } = {}) {
    /* a month with no figure (null, undefined or not a number) is a gap, never drawn */
    datasets = datasets.map(d => Object.assign({}, d, { data: xLabels.map((_, i) => Number.isFinite(d.data[i]) ? d.data[i] : null) }));
    const W = 600, H = height, padL = unit.length > 1 ? 68 : 44, padR = 16, padT = 16, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const vals = datasets.flatMap(d => d.data).filter(v => v !== null && v !== undefined)
      .concat(refLines.map(r => r.value));
    if (!vals.length) vals.push(0, 1);
    const ticks = _ticks(Math.min(0, ...vals), Math.max(0, ...vals) * 1.1);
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

    const points = [];
    datasets.forEach((ds, seriesIndex) => {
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
        const x = toX(i), y = toY(v);
        const mark = pointMark(points, { x, y, index: i, seriesIndex, label: pointLabels[i], series: ds.label, value: v, unit }, 'line');
        g += `<circle ${mark} cx="${x}" cy="${y}" r="${flag ? 5 : 3.5}" fill="${flag ? 'var(--c-surface)' : ds.color}" stroke="${flag ? 'var(--c-error)' : 'var(--c-surface)'}" stroke-width="2"/>`;
      });
    });

    container.innerHTML = `<div class="chart-container"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${g}</svg></div>` +
      `<div class="line-chart-legend">${datasets.map(d => `<span class="line-legend-item"><span class="line-legend-line" style="background:${d.color}"></span>${d.label}</span>`).join('')}</div>`;
    bindPoints(container, points, { near: true, onDetail });
  }

  /* ── Bar chart (grouped or stacked) ────────────────────── */
  function bar(container, datasets, xLabels, { unit = '', stacked = false, height = 220, pointLabels = xLabels, tickFormat = _fmt, onDetail } = {}) {
    /* a month with no figure (null, undefined or not a number) is a gap, never drawn */
    datasets = datasets.map(d => Object.assign({}, d, { data: xLabels.map((_, i) => Number.isFinite(d.data[i]) ? d.data[i] : null) }));
    const W = 600, H = height, padL = unit.length > 1 ? 68 : 48, padR = 12, padT = 14, padB = 30;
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
      <text x="${padL - 6}" y="${toY(v) + 4}" text-anchor="end" class="chart-axis-label">${UI.esc(String(tickFormat(v, unit)))}</text>`).join('');
    const points = [];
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
        const mark = pointMark(points, { index: i, seriesIndex: j, label: pointLabels[i], series: d.label, value: v, unit }, 'bar');
        g += `<rect ${mark} x="${x}" y="${y1}" width="${bw - 1}" height="${Math.max(1, y2 - y1)}" rx="2" fill="${d.color}"/>`;
        if (stacked) base += v;
      });
    });

    container.innerHTML = `<div class="chart-container"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${g}</svg></div>` +
      (datasets.length > 1 ? `<div class="line-chart-legend">${datasets.map(d => `<span class="line-legend-item"><span class="line-legend-line" style="background:${d.color};height:8px;width:12px"></span>${d.label}</span>`).join('')}</div>` : '');
    bindPoints(container, points, { onDetail });
  }

  /* ── Donut (from the sample) ───────────────────────────── */
  function donut(container, segments, { centerLabel = '', centerSub = '', onDetail } = {}) {
    const cx = 80, cy = 80, r = 60, sw = 22;
    const points = [];
    let position = 0;
    const at = pct => {
      const angle = pct / 100 * 2 * Math.PI - Math.PI / 2;
      return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r].join(',');
    };
    const paths = segments.map((s, index) => {
      if (!Number.isFinite(s.pct) || s.pct <= 0) return '';
      const arc = Math.min(s.pct, 100 - position);
      if (arc <= 0) return '';
      const label = s.label || i18n.L('ចំណែក', 'Share');
      const mark = pointMark(points, { label, index, value: s.pct, unit: '%', fields: s.fields }, 'arc');
      const style = `fill="none" stroke="${s.color}" stroke-width="${sw}"`;
      const start = at(position);
      position += arc;
      if (arc === 100) return `<circle ${mark} cx="${cx}" cy="${cy}" r="${r}" ${style}/>`;
      return `<path ${mark} d="M${start} A${r},${r} 0 ${arc > 50 ? 1 : 0} 1 ${at(position)}" ${style}/>`;
    }).join('');
    container.innerHTML = `
      <svg viewBox="0 0 160 160" class="donut-svg">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--c-surface-2)" stroke-width="${sw}"/>
        ${paths}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" style="font-size:1.1rem;font-weight:700;fill:var(--c-text)">${centerLabel}</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" style="font-size:0.6rem;fill:var(--c-muted)">${centerSub}</text>
      </svg>`;
    bindPoints(container, points, { onDetail });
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
  function stackedTrend(container, { tech, ntl, months, pointLabels = months, plan = null, planLabel = '', onDetail }) {
    const W = 580, H = 220, padL = 40, padR = 70, padT = 20, padB = 34;
    const cw = W - padL - padR, ch = H - padT - padB;
    const n = months.length;
    tech = months.map((_, i) => Number.isFinite(tech[i]) ? tech[i] : null);
    ntl = months.map((_, i) => Number.isFinite(ntl[i]) ? ntl[i] : null);
    const tot = tech.map((t, i) => t === null || ntl[i] === null ? null : t + ntl[i]);
    const vals = tot.filter(v => v !== null).concat(tech.filter(v => v !== null), plan !== null ? [plan] : [], ntl.filter(v => v !== null));
    if (!vals.length) vals.push(0, 1);
    const ticks = _ticks(Math.min(0, ...vals), Math.max(0, ...vals) * 1.15);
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
    const points = [];
    const percent = value => pointValue({ value, unit: '%' });
    let shapes = '';
    runs.forEach(run => {
      const base = toY(Math.max(0, yMin));
      const techPts = run.map(i => `${toX(i)},${toY(tech[i])}`).join(' ');
      shapes += `<polygon points="${toX(run[0])},${base} ${techPts} ${toX(run[run.length - 1])},${base}" fill="#F59E0B" fill-opacity="0.18"/>`;
      const totPts = run.map(i => `${toX(i)},${toY(tot[i])}`);
      const back = run.slice().reverse().map(i => `${toX(i)},${toY(tech[i])}`);
      shapes += `<polygon points="${totPts.concat(back).join(' ')}" fill="#EF4444" fill-opacity="0.18"/>`;
      shapes += `<polyline points="${totPts.join(' ')}" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      shapes += run.map(i => {
        const x = toX(i), y = toY(tot[i]), series = i18n.L('Loss សរុប', 'Total loss');
        const fields = [['TL', percent(tech[i])], ['NTL', percent(ntl[i])], [series, percent(tot[i])]];
        if (plan !== null) fields.push([i18n.L('ផែនការ', 'Plan'), percent(plan)]);
        const mark = pointMark(points, { x, y, index: i, label: pointLabels[i], series, value: tot[i], unit: '%', fields }, 'line');
        return `<circle ${mark} cx="${x}" cy="${y}" r="3" fill="#EF4444" stroke="var(--c-surface)" stroke-width="1.5"/>`;
      }).join('');
    });
    const last = [...tot.keys()].reverse().find(i => tot[i] !== null);
    if (last !== undefined) shapes += `<text x="${toX(last)}" y="${toY(tot[last]) - 8}" text-anchor="middle" fill="#EF4444" font-size="9" font-weight="700">${tot[last].toFixed(2)}%</text>`;
    container.innerHTML = `<div class="chart-container" style="overflow:visible;"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;">${grid}${shapes}${xl}</svg></div>`;
    bindPoints(container, points, { near: true, onDetail });
  }

  return { line, bar, donut, miniDonut, stackedTrend };
})();
