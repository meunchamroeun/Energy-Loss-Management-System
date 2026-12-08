'use strict';
/* ═══════════════════════════════════════════════════════════
   GridFlow — animated energy flow for the Dashboard ("live grid").
   Plants → substations → distribution → customers, drawn as icon nodes
   joined by glowing conductors. Small particles travel along the line
   (one requestAnimationFrame loop, getPointAtLength). At each loss point a
   red particle falls out of the line into the loss figure and sparks.
   Motion: entrance once, then the loop; paused by the card's button,
   when the tab is hidden, when the card is off screen, and fully off
   with prefers-reduced-motion (WCAG 2.2.2 pause, stop, hide).
   ═══════════════════════════════════════════════════════════ */
const GridFlow = (() => {
  const L = (km, en) => i18n.L(km, en);
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1200, H = 340, Y = 118;
  const X = [120, 450, 780, 1080];                 /* node centres */
  const C = ['#7C9BFF', '#38BDF8', '#2DD4BF', '#34D399'];   /* plants, transmission, distribution, customers */
  const LOSS = '#F87171', DIRECT = '#A78BFA';
  /* where each loss leaves the line, and where its figure sits */
  const LP = [{ x: 285, bx: 285 }, { x: 560, bx: 590 }, { x: 930, bx: 930 }];
  const BY = 262;

  const ICON = {
    plant: '<path d="M3 21h18"/><path d="M4 21V11l5 3v-3l5 3V6h3v15"/><path d="M14 6V3h3v3"/><path d="M10.5 17h.01M6.5 17h.01"/>',
    tower: '<path d="M12 2 7 22"/><path d="m12 2 5 20"/><path d="M4 7h16"/><path d="M6 11h12"/><path d="M8.6 16h6.8"/><path d="m8.3 11 6.4 5M15.7 11l-6.4 5"/>',
    trafo: '<circle cx="9" cy="12" r="4.5"/><circle cx="15" cy="12" r="4.5"/><path d="M12 2v3.5M12 18.5V22"/>',
    homes: '<path d="M2 21h20"/><path d="M3 21v-8l5-4 5 4v8"/><path d="M13 21V12h8v9"/><path d="M16 15h2M16 18h2"/><path d="M7 21v-4h2v4"/>',
  };

  let _raf = 0, _on = false, _vis = true, _io = null, _svg = null, _parts = [], _leakT = [], _last = 0, _main = null, _len = 0, _branches = [], _pending = null;

  const g = v => v === null || v === undefined ? '—' : UI.gwh(v, 1);
  const tile = (i, key, name, val, sub) => `
    <g transform="translate(${X[i]},${Y})"><g class="gf-node" style="--d:${i * 120}ms">
      <circle class="gf-ring" r="44" style="stroke:${C[i]};--rd:${i * 0.6}s"/>
      <rect x="-38" y="-38" width="76" height="76" rx="20" class="gf-tile" style="stroke:${C[i]}"/>
      <svg x="-17" y="-17" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="${C[i]}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICON[key]}</svg>
      <text y="68" text-anchor="middle" class="gf-name">${UI.esc(name)}</text>
      <text y="96" text-anchor="middle" class="gf-val"><tspan class="num" data-to="${val === null ? '' : val / 1e6}" data-dec="1" data-key="gf${i}">${g(val)}</tspan><tspan class="gf-unit">${val === null ? '' : ' GWh'}</tspan></text>
      ${sub ? `<text y="116" text-anchor="middle" class="gf-sub">${UI.esc(sub)}</text>` : ''}
    </g></g>`;

  function html(b) {
    const v = [b.aTrn, b.B, b.CD + b.E, b.dst.sold];
    const loss = [
      { n: L('Loss ខ្សែបញ្ជូន', 'Transmission line loss'), kwh: b.l1.kwh, pct: b.l1.pct },
      { n: L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'), kwh: b.l2.kwh, pct: b.l2.pct },
      { n: L('Loss ចែកចាយ', 'Distribution loss'), kwh: b.dst.kwh, pct: b.dst.pct },
    ];
    const seg = (a, z, i) => `M${X[a] + 40},${Y} L${X[z] - 40},${Y}`;
    const conductors = [0, 1, 2].map(i => `
      <path d="${seg(i, i + 1)}" class="gf-glow" stroke="url(#gfg${i})"/>
      <path d="${seg(i, i + 1)}" class="gf-wire" stroke="url(#gfg${i})" pathLength="1" style="--d:${400 + i * 150}ms"/>
      <path d="${seg(i, i + 1)}" class="gf-chev" stroke="${C[i + 1]}"/>`).join('');
    const branches = LP.map((p, i) => {
      const pend = loss[i].kwh === null;
      const d = `M${p.x},${Y} C${p.x},${Y + 60} ${p.bx},${BY - 70} ${p.bx},${BY - 22}`;
      return `<path id="gfb${i}" d="${d}" class="gf-leak${pend ? ' pend' : ''}" pathLength="1" style="--d:${700 + i * 150}ms"/>
        <g class="gf-badge${pend ? ' pend' : ''}" id="gfbadge${i}" style="--d:${900 + i * 150}ms" transform="translate(${p.bx},${BY})" tabindex="0" role="img"
          aria-label="${UI.esc(loss[i].n)}: ${pend ? L('រង់ចាំ Billing', 'waiting for billing') : UI.num(loss[i].pct, 2) + '% · ' + g(loss[i].kwh) + ' GWh'}">
          <rect x="-112" y="-20" width="224" height="64" rx="14"/>
          <text y="2" text-anchor="middle" class="gf-bn">${UI.esc(loss[i].n)}</text>
          <text y="28" text-anchor="middle" class="gf-bv">${pend ? L('រង់ចាំ Billing', 'Waiting for billing') : `${UI.num(loss[i].pct, 2)}% · ${g(loss[i].kwh)} GWh`}</text>
        </g>`;
    }).join('');
    const grads = [0, 1, 2].map(i => `<linearGradient id="gfg${i}" gradientUnits="userSpaceOnUse" x1="${X[i] + 40}" y1="0" x2="${X[i + 1] - 40}" y2="0"><stop offset="0" stop-color="${C[i]}"/><stop offset="1" stop-color="${C[i + 1]}"/></linearGradient>`).join('');
    const dArc = `M${X[0]},${Y - 44} C${X[0] + 60},${Y - 112} ${X[2] - 60},${Y - 112} ${X[2]},${Y - 44}`;
    const motionOn = on();
    return `<div class="gf-card mb-md">
      <div class="gf-head">
        <div><div class="gf-title">${UI.icon('zap', { cls: 'ic-inline' })} ${L('លំហូរថាមពល', 'Energy flow')}</div>
          <div class="gf-subt">${L('ពីរោងចក្រដល់អតិថិជន · ចំណុចក្រហម = Loss', 'From plants to customers · red = loss')} · ${UI.monthLabel(b.month)}</div></div>
        <div class="gf-legend">
          ${[[C[0], L('ផលិតកម្ម', 'Generation')], [C[1], L('បញ្ជូន', 'Transmission')], [C[2], L('ចែកចាយ', 'Distribution')], [C[3], L('អតិថិជន', 'Customers')], [LOSS, 'Loss'], [DIRECT, L('ផ្គត់ផ្គង់ផ្ទាល់', 'Direct supply')]]
            .map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}
          <button class="gf-pause" id="db-motion" aria-pressed="${motionOn}" title="${L('បិទ/បើកចលនា', 'Pause or play the animation')}">${motionOn ? PAUSE : PLAY}<span>${motionOn ? L('បិទចលនា', 'Pause') : L('បើកចលនា', 'Play')}</span></button>
        </div>
      </div>
      <div class="gf-stage"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('លំហូរថាមពលពីរោងចក្រដល់អតិថិជន និង Loss', 'Energy flow from plants to customers, and loss')}">
        <defs>${grads}
          <filter id="gfblur" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
          <radialGradient id="gfdot"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        </defs>
        <path d="${dArc}" class="gf-direct"/>
        <text x="${(X[0] + X[2]) / 2}" y="${Y - 104}" text-anchor="middle" class="gf-direct-t">${L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'Direct supply 22/35 kV')} · ${g(b.direct)} GWh</text>
        <path id="gfmain" d="M${X[0]},${Y} L${X[3]},${Y}" fill="none" stroke="none"/>
        ${conductors}${branches}
        <g id="gfparts"></g><g id="gfsparks"></g>
        ${tile(0, 'plant', L('រោងចក្រ', 'Plants'), v[0])}
        ${tile(1, 'tower', L('អនុស្ថានីយ៍ (GS)', 'Substations (GS)'), v[1])}
        ${tile(2, 'trafo', L('ចែកចាយ', 'Distribution'), v[2])}
        ${tile(3, 'homes', L('អតិថិជន', 'Customers'), v[3], v[3] === null ? L('រង់ចាំ Billing', 'Waiting for billing') : '')}
      </svg></div>
    </div>`;
  }
  const PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>';

  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = () => Storage.get('motion') !== 'off' && !reduced();
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

  /* stage colour of a particle by where it is on the line */
  const colAt = x => x < X[1] ? C[0] : x < X[2] ? C[1] : x < X[3] ? C[2] : C[3];

  function start($root) {
    stop();
    _svg = $root.querySelector('.gf-stage svg'); if (!_svg) return;
    const btn = $root.querySelector('#db-motion');
    if (btn) btn.onclick = () => {
      Storage.set('motion', on() ? 'off' : 'on');
      const o = on(); document.documentElement.dataset.motion = o ? 'on' : 'off';
      btn.setAttribute('aria-pressed', o); btn.innerHTML = (o ? PAUSE : PLAY) + `<span>${o ? L('បិទចលនា', 'Pause') : L('បើកចលនា', 'Play')}</span>`;
      o ? run() : halt();
    };
    _main = _svg.querySelector('#gfmain'); _len = _main.getTotalLength();
    _branches = [0, 1, 2].map(i => { const p = _svg.querySelector('#gfb' + i); return { p, len: p.getTotalLength(), pend: p.classList.contains('pend'), badge: _svg.querySelector('#gfbadge' + i) }; });
    /* particles: evenly spaced along the line */
    const G = _svg.querySelector('#gfparts'), N = 30;
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;   /* same pattern on every visit */
    _parts = Array.from({ length: N }, (_, i) => {
      const n = el('g', { class: 'gf-p' });
      n.appendChild(el('ellipse', { rx: 16, ry: 5, fill: 'url(#gfdot)', opacity: '.30' }));
      const core = el('ellipse', { rx: 6 + rnd() * 4, ry: 1.8, class: 'gf-core' });
      n.appendChild(core); n.appendChild(el('circle', { cx: 4, r: 1.6, fill: '#fff' }));
      G.appendChild(n);
      return { n, core, d: (i + rnd() * 0.8) * (_len / N) };
    });
    _leakT = [1.8, 3.1, 4.4];
    _io = new IntersectionObserver(es => { _vis = es[0].isIntersecting; _vis && on() ? run() : halt(); }, { threshold: 0.05 });
    _io.observe(_svg);
    document.addEventListener('visibilitychange', onVis);
    place();
    if (on()) setTimeout(() => { if (_svg) run(); }, 1500);   /* after the entrance */
  }
  const onVis = () => (document.hidden || !on() ? halt() : run());
  function place() { _parts.forEach(p => { const pt = _main.getPointAtLength(p.d % _len); p.n.setAttribute('transform', `translate(${pt.x},${pt.y})`); p.core.setAttribute('fill', colAt(pt.x)); }); }
  function run() { if (_on || !_svg || !_vis || document.hidden || !on()) return; _on = true; _last = performance.now(); _raf = requestAnimationFrame(tick); }
  function halt() { _on = false; cancelAnimationFrame(_raf); }
  function stop() {
    halt(); if (_io) _io.disconnect(); _io = null;
    document.removeEventListener('visibilitychange', onVis);
    _svg = null; _parts = []; _branches = [];
  }
  const SPEED = 120;   /* viewBox units per second: about 3 s from node to node */
  function tick(now) {
    if (!_on || !_svg || !_svg.isConnected) { _on = false; return; }
    const dt = Math.min(0.05, (now - _last) / 1000); _last = now;
    _parts.forEach(p => {
      p.d = (p.d + SPEED * dt) % _len;
      const pt = _main.getPointAtLength(p.d);
      p.n.setAttribute('transform', `translate(${pt.x},${pt.y})`);
      p.core.setAttribute('fill', colAt(pt.x));
    });
    /* a red particle falls out at each measured loss point, one after another */
    _leakT = _leakT.map((t, i) => {
      t -= dt;
      if (t <= 0) { if (!_branches[i].pend) leak(i); return 4.2; }
      return t;
    });
    _raf = requestAnimationFrame(tick);
  }
  function leak(i) {
    const br = _branches[i]; if (!br || !_svg) return;
    const G = _svg.querySelector('#gfparts');
    const n = el('g', { class: 'gf-p leak' });
    n.appendChild(el('circle', { r: 8, fill: LOSS, opacity: '.25' }));
    n.appendChild(el('circle', { r: 3, fill: LOSS }));
    G.appendChild(n);
    const t0 = performance.now(), dur = 1000;
    const step = now => {
      if (!_svg) { n.remove(); return; }
      const k = Math.min(1, (now - t0) / dur), e = k * k;   /* falls: ease-in */
      const pt = br.p.getPointAtLength(e * br.len);
      n.setAttribute('transform', `translate(${pt.x},${pt.y})`);
      if (k < 1) requestAnimationFrame(step); else { n.remove(); spark(pt.x, pt.y); flash(br.badge); }
    };
    requestAnimationFrame(step);
  }
  function spark(x, y) {
    const S = _svg && _svg.querySelector('#gfsparks'); if (!S) return;
    [0, 1, 2, 3].forEach(k => {
      const a = (-90 + (k - 1.5) * 38) * Math.PI / 180;
      const c = el('circle', { cx: x, cy: y, r: 2, fill: LOSS, class: 'gf-spark' });
      c.style.setProperty('--tx', (Math.cos(a) * 12).toFixed(1) + 'px'); c.style.setProperty('--ty', (Math.sin(a) * 12).toFixed(1) + 'px');
      S.appendChild(c); setTimeout(() => c.remove(), 520);
    });
  }
  function flash(badge) { if (!badge) return; badge.classList.remove('hit'); void badge.getBBox(); badge.classList.add('hit'); }

  return { html, start, stop };
})();
