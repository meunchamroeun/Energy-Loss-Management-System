'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnGrid — the Transmission Department's energy flow on its dashboard,
   from «ប្លង់បណ្តាញជាតិ(GS).pdf» (TrnGridDoc): every GS where it is on the
   single line diagram, every 115/230 kV line between two GS with its line
   numbers, the border points (Thailand, Laos, Vietnam) and the plants that
   feed each GS (GenGrid.REGIONS, energy from GenReport). Drawn in the same
   style as GenGrid, with animated flow on every line.
   Click a GS: its lines, plants, and (when in ELMS) bays and Main/Backup meters
   (TrnSite, TrnMeter: 25% of «All GS METER»). Click a line: energy sent,
   received and line loss. Line and GS loss are a sample spread of the month's
   balance (DataService.balance: L1, L2) until readings are in ELMS.
   Styles: the gg-* classes of GenGrid.
   ═══════════════════════════════════════════════════════════ */
const TrnGrid = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KV = { 230: '#2563EB', 115: '#DC2626', 35: '#D97706', 22: '#16A34A' };
  const IMP = '#A855F7';
  const S = 1.6;   /* the SLD is A3 in points (1190 x 842): drawn 1.6 times larger */
  const esc = s => UI.esc(String(s ?? ''));
  const fmt = v => v == null ? '—' : UI.num(v, v >= 100 ? 0 : 1);
  const noise = (seed, spread) => { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return (((h >>> 0) % 10000) / 10000 - 0.5) * 2 * spread; };

  /* bay groups of a GS in ELMS (spare bays are not counted) */
  const GROUP = {
    tr:       { km: 'ត្រង់ស្វូ', en: 'Transformer', c: '#7C3AED', kinds: ['tr', 'incoming'] },
    feeder:   { km: 'Feeder 22 kV', en: '22 kV feeders', c: '#16A34A', kinds: ['feeder'], out: 1 },
    customer: { km: 'អតិថិជនធំ', en: 'Large customers', c: '#0891B2', kinds: ['customer'], out: 1.4 },
    solar:    { km: 'ពន្លឺព្រះអាទិត្យ', en: 'Solar', c: '#EAB308', kinds: ['solar'], src: true },
    bess:     { km: 'ថ្មស្តុក BESS', en: 'BESS', c: '#14B8A6', kinds: ['bess'], src: true },
    aux:      { km: 'ជំនួយ · Capacitor', en: 'Auxiliary · capacitor', c: '#94A3B8', kinds: ['aux', 'cap'] },
  };
  const LINE_KINDS = ['line_in', 'line_out', 'import'];
  const topKv = kv => Math.max(...String(kv || '').split('/').map(Number).filter(Boolean), 22);

  /* the GS in ELMS: bays, meters and the month's sample energy and loss inside the GS */
  function sitesOf(m, b) {
    const docMeters = (typeof TrnDoc !== 'undefined' && TrnDoc.DOC.meters) || 3204;
    const hours = TrnPeriod.months(m).reduce((h, x) => h + new Date(+x.slice(0, 4), +x.slice(5, 7), 0).getDate() * 24, 0);
    const reach = b.aTrn == null ? null : b.aTrn - (b.l1.kwh || 0);
    return TrnSite.sites().filter(s => s.status !== 'retired').map(s => {
      const bays = TrnSite.baysOf(s.id), meters = TrnMeter.bySite(s.id);
      const src = s.type === 'solar' || s.type === 'bess';
      const n = 1 + noise(s.code + m, 0.25);
      const ein = src ? (s.mw ? s.mw * hours * (s.type === 'bess' ? 0.04 : 0.19) * n : null)
        : reach == null ? null : reach / 1e3 * meters.length / docMeters * n;
      const pct = src || b.l2.pct == null ? null : Math.max(0.05, b.l2.pct * (1 + noise('l2' + s.code + m, 0.5)));
      const groups = Object.entries(GROUP).map(([k, G]) => {
        const bs = bays.filter(x => G.kinds.includes(x.kind));
        return bs.length ? { k, G, bays: bs, meters: meters.filter(x => bs.some(y => y.id === x.bayId)) } : null;
      }).filter(Boolean);
      const outW = groups.reduce((a, g) => a + (g.G.out || 0) * g.bays.length, 0);
      const out = ein == null ? null : ein * (1 - (pct || 0) / 100);
      groups.forEach(g => {
        if (g.G.src) g.mwh = src ? ein : (ein == null ? null : ein * 0.02 * g.bays.length);
        else if (g.G.out) g.mwh = out == null || !outW ? null : out * g.G.out * g.bays.length / outW;
        else if (g.k === 'tr') g.mwh = out == null || !outW ? null : groups.filter(x => x.k === 'feeder').reduce((a, x) => a + x.G.out * x.bays.length, 0) / outW * out;
        else g.mwh = null;
      });
      return { s, bays, meters, lines: bays.filter(x => LINE_KINDS.includes(x.kind)), src, kv: topKv(s.kv), ein, pct, loss: ein == null || pct == null ? null : ein * pct / 100, groups };
    });
  }

  /* the plants that feed each GS (Generation's map), with this month's energy */
  function plantsOf(m, by) {
    const out = {};
    if (typeof GenGrid === 'undefined' || !GenGrid.REGIONS) return out;
    const nodeOf = gs => by[gs] || Object.values(by).find(n => n.ab === gs);
    GenGrid.REGIONS.forEach(r => r.st.forEach(st => {
      const n = nodeOf(st.gs); if (!n) return;
      st.plants.forEach(p => {
        /* the plant's energy for the period (the month, or January to the month) */
        const v = p.ids.reduce((a, id) => { const row = typeof GenReport !== 'undefined' ? GenReport.find(id) : null;
          return TrnPeriod.months(m).reduce((t, mm) => { const x = row ? GenReport.value(row, mm) : null; return x == null ? t : (t || 0) + x; }, a); }, null);
        (out[n.code] = out[n.code] || []).push({ name: p.name, type: p.type, kv: p.kv, mw: p.mw, mwh: v == null ? null : v / 1e3 });
      });
    }));
    return out;
  }

  /* the national grid of the SLD with the month's energy */
  function model(m) {
    const D = typeof TrnGridDoc !== 'undefined' ? TrnGridDoc : { NODES: [], EDGES: [], W: 1190, H: 842 };
    const b = TrnPeriod.balance(m);
    const nodes = D.NODES.map(([code, ab, name, x, y, imp]) => ({ code, ab, name, x: x * S, y: y * S, imp: !!imp, kv: 0, deg: 0 }));
    const by = Object.fromEntries(nodes.map(n => [n.code, n]));
    const sites = sitesOf(m, b);
    sites.forEach(x => { if (by[x.s.code]) by[x.s.code].site = x; });
    const plants = plantsOf(m, by);
    nodes.forEach(n => { n.plants = plants[n.code] || []; n.gen = n.plants.reduce((a, p) => a + Math.max(0, p.mwh || 0), 0); });
    const edges = D.EDGES.filter(([a, c]) => by[a] && by[c]).map(([a, c, kv, lines, from], i) => {
      const A = by[a], C = by[c], s = from === c ? C : A, r = s === A ? C : A;
      const len = Math.hypot(A.x - C.x, A.y - C.y) / S;
      A.deg++; C.deg++; A.kv = Math.max(A.kv, kv); C.kv = Math.max(C.kv, kv);
      return { id: 'E' + i, a, c, kv, lines, from: s.code, to: r.code, known: !!from, len, w: len * (kv === 230 ? 2.2 : 1) * (1 + (lines.length > 1 ? .6 : 0)) };
    });
    /* sample: energy on each line follows the energy in (plants at the sending end weigh more), loss % by length and
       voltage, then scaled so that the lines together lose the month's line loss L1 */
    const meanGen = (nodes.reduce((t, n) => t + n.gen, 0) / Math.max(1, nodes.filter(n => n.gen > 0).length)) || 1;
    const ew = e => (e.kv === 230 ? 2.2 : 1) * (1 + (e.lines.length > 1 ? .6 : 0)) * (1 + 2 * by[e.from].gen / meanGen);
    const sw = edges.reduce((t, e) => t + ew(e), 0) || 1;
    edges.forEach(e => {
      if (b.l1.kwh == null || b.aTrn == null) { e.loss = e.pct = e.send = null; return; }
      e.send = b.aTrn / 1e3 * 1.6 * ew(e) / sw * (1 + noise('s' + e.a + e.c + m, 0.15));
      e.pct = Math.max(0.25, (e.kv === 230 ? 1.1 : 1.8) * (1 + noise(e.a + e.c + m, 0.6)) * Math.min(2.2, 0.5 + e.len / 260));
      e.loss = e.send * e.pct / 100;
    });
    const tl = edges.reduce((t, e) => t + (e.loss || 0), 0);
    if (tl) { const k = b.l1.kwh / 1e3 / tl; edges.forEach(e => { if (e.loss != null) { e.loss *= k; e.pct *= k; } }); }
    nodes.forEach(n => { if (n.imp) n.kv = n.kv || 115; if (!n.kv && n.site) n.kv = n.site.kv; });
    return { b, nodes, edges, by, sites, W: D.W * S, H: D.H * S };
  }

  /* SLD-like elbow: along x from the sending end, then along y; parallel lines between the same GS are offset */
  const path = (e, by) => { const s = by[e.from], r = by[e.to], o = e.off || 0; return `M${s.x + o} ${s.y + o} L${r.x + o} ${s.y + o} L${r.x + o} ${r.y + o}`; };
  const lossColor = p => p == null ? '#94A3B8' : p >= 3 ? '#DC2626' : p >= 2 ? '#F97316' : p >= 1 ? '#EAB308' : '#16A34A';
  const typeColor = t => ((typeof GenGrid !== 'undefined' && GenGrid.TYPE && GenGrid.TYPE[t]) || {}).c || '#64748B';

  function svg(m, mode) {
    const g = model(m);
    const seen = {};
    g.edges.forEach(e => { const k = [e.a, e.c].sort().join('|'); e.off = (seen[k] = (seen[k] || 0) + 1) > 1 ? 4 * (seen[k] - 1) : 0; });
    const maxS = Math.max(1, ...g.edges.map(e => e.send || 0));
    const maxG = Math.max(1, ...g.nodes.map(n => n.gen || 0));
    const dur = (v, max) => (2.8 - 1.8 * Math.sqrt(Math.min(1, v / max))).toFixed(2) + 's';
    let out = `<rect x="0" y="0" width="${g.W}" height="${g.H}" rx="14" class="gg-band"/>`;
    /* lines */
    g.edges.forEach(e => {
      const d = path(e, g.by), col = mode === 'loss' ? lossColor(e.pct) : KV[e.kv];
      const wd = 1.6 + 3 * Math.sqrt((e.send || 0) / maxS);
      out += `<g class="gg-plant tg-line" data-tg-line="${e.id}" data-kv="${e.kv}" data-srch-item="${esc([e.a, e.c, g.by[e.a].name, g.by[e.c].name, e.kv + ' kV', e.lines.length ? 'Line ' + e.lines.join(', ') : ''].join(' '))}" tabindex="0" role="button" aria-label="${esc(e.a + ' – ' + e.c)}">
        <path class="gg-line" d="${d}" style="stroke:${col};stroke-width:${wd.toFixed(2)}"/>
        ${e.send && e.known ? `<path class="gg-flow" d="${d}" style="stroke-width:${Math.max(1.4, wd - .6).toFixed(2)};animation-duration:${dur(e.send, maxS)}"/>` : ''}
        <path d="${d}" style="stroke:transparent;stroke-width:12;fill:none;cursor:pointer"/></g>`;
    });
    /* plants feeding a GS: a small source under the busbar, flow up into it */
    g.nodes.filter(n => n.plants.length).forEach(n => {
      const top = n.plants.slice().sort((a, b) => (b.mwh || 0) - (a.mwh || 0))[0], c = typeColor(top.type);
      const y = n.y + 30, d = `M${n.x} ${y - 9} L${n.x} ${n.y + 3}`;
      out += `<g class="gg-plant tg-gen" data-tg-gen="${esc(n.code)}" data-kv="gen" tabindex="0" role="button" aria-label="${esc(n.code)}">
        <path class="gg-line" d="${d}" style="stroke:${c};stroke-width:2"/>
        ${n.gen > 0 ? `<path class="gg-flow" d="${d}" style="stroke-width:1.8;animation-duration:${dur(n.gen, maxG)}"/>` : ''}
        <circle class="gg-sym" cx="${n.x}" cy="${y}" r="9" style="fill:${c}22;stroke:${c}"/>
        <path class="gg-tilde" d="M${n.x - 5} ${y} q2.5 -5 5 0 t5 0" style="stroke:${c}"/>
        ${n.plants.length > 1 ? `<text class="gg-gs-code" x="${n.x + 12}" y="${y + 3}" style="font-size:9px">×${n.plants.length}</text>` : ''}
        <rect class="gg-hit" x="${n.x - 12}" y="${y - 12}" width="24" height="24"/></g>`;
    });
    /* GS busbars and border points */
    g.nodes.forEach(n => {
      const c = n.imp ? IMP : KV[n.kv] || '#64748B', w = 26 + Math.min(26, n.deg * 3.5);
      const lab = n.imp ? n.name.split(' (')[0] : (n.ab || n.code);
      out += `<g class="gg-bus-hit tg-node" data-tg-gs="${esc(n.code)}" data-kv="${n.imp ? 'imp' : n.kv}" tabindex="0" role="button" aria-label="${esc(n.code)}">` +
        (n.imp ? `<path class="gg-sym" d="M${n.x - 15} ${n.y - 11} L${n.x + 15} ${n.y - 11} L${n.x} ${n.y + 15} Z" style="fill:${IMP}22;stroke:${IMP}"/><text class="gg-sym-t" x="${n.x}" y="${n.y + 1}" style="fill:${IMP}">IN</text>`
          : `<rect class="gg-bus" x="${n.x - w / 2}" y="${n.y - 3}" width="${w}" height="6" rx="2" style="fill:${c}"/>`) +
        (n.site ? `<circle cx="${n.x + (n.imp ? 18 : w / 2 + 6)}" cy="${n.y}" r="3.6" fill="#10B981" stroke="#fff" stroke-width="1"/>` : '') +
        `<rect class="gg-hit" x="${n.x - 30}" y="${n.y - 26}" width="60" height="36"/>
        <text class="gg-gs" x="${n.x}" y="${n.y - (n.imp ? 16 : 9)}" text-anchor="middle" style="font-size:11px;paint-order:stroke;stroke:var(--c-surface,#fff);stroke-width:3px;stroke-linejoin:round">${esc(lab)}${!n.imp && n.ab ? `<tspan class="gg-gs-code" dx="4" style="font-size:9px">${esc(n.code)}</tspan>` : ''}</text></g>`;
    });
    return { html: `<svg class="gg-svg" width="100%" height="100%"><g class="gg-view">${out}</g></svg>`, g };
  }

  let _mode = 'kv';
  function html(m) {
    const g = model(m);
    const c230 = g.edges.filter(e => e.kv === 230).length, c115 = g.edges.length - c230;
    const gs = g.nodes.filter(n => !n.imp).length, inE = g.nodes.filter(n => n.site).length;
    return `<div class="card gg-card mb-md db-reveal">
      <div class="card-header"><div><div class="card-title">${UI.icon('network')} ${L('លំហូរថាមពល · បណ្តាញបញ្ជូនជាតិ 115/230 kV', 'Energy flow · national grid 115/230 kV')}</div>
        <div class="card-subtitle">${L('តាមប្លង់បណ្តាញជាតិ (PDF) · ', 'From the national single line diagram (PDF) · ')}${gs} GS · ${g.edges.length} ${L('ខ្សែ', 'lines')} · ${inE} ${L('GS មានទិន្នន័យមេក្នុង ELMS', 'GS with master data in ELMS')} · ${TrnPeriod.label(m)}</div></div>
        <div class="gg-tools">
          <input class="form-input" id="tg-q" placeholder="${L('រក GS…', 'Find GS…')}" style="height:32px;width:130px">
          <button type="button" class="gg-btn" data-gg-zoom="in" title="${L('ពង្រីក', 'Zoom in')}">+</button>
          <button type="button" class="gg-btn" data-gg-zoom="out" title="${L('បង្រួម', 'Zoom out')}">−</button>
          <button type="button" class="gg-btn gg-btn-w" data-gg-zoom="fit" title="${L('មើលទាំងមូល', 'Fit')}">${L('ទាំងមូល', 'Fit')}</button>
          <button type="button" class="gg-btn gg-btn-w" data-gg-full title="${L('ពេញអេក្រង់', 'Full screen')}">⤢</button>
        </div></div>
      <div class="gg-bar">
        <div class="gg-chips">
          <button type="button" class="gg-chip on" data-tg-kv="230"><i style="background:${KV[230]}"></i>230 kV · ${c230}</button>
          <button type="button" class="gg-chip on" data-tg-kv="115"><i style="background:${KV[115]}"></i>115 kV · ${c115}</button>
          <button type="button" class="gg-chip on" data-tg-kv="gen"><i style="background:#0EA5E9"></i>${L('រោងចក្រ', 'Plants')}</button>
          <span style="width:10px"></span>
          <button type="button" class="gg-chip${_mode === 'kv' ? ' on' : ''}" data-tg-mode="kv"><i style="background:${KV[230]}"></i>${L('ពណ៌តាម kV', 'Colour by kV')}</button>
          <button type="button" class="gg-chip${_mode === 'loss' ? ' on' : ''}" data-tg-mode="loss"><i style="background:#F97316"></i>${L('ពណ៌តាម Line Loss', 'Colour by line loss')}</button>
        </div>
        <div class="gg-legend" id="tg-legend"></div>
      </div>
      <div class="gg-stage" id="tg-stage">${svg(m, _mode).html}<div class="gg-tip" hidden></div>
        <div class="gg-hint">${L('រំកិលកង់កណ្តុរ ដើម្បីពង្រីក · អូសដើម្បីផ្លាស់ទី · ចុចលើ GS ខ្សែ ឬរោងចក្រ ដើម្បីមើលទិន្នន័យ', 'Scroll to zoom · drag to move · click a GS, a line or a plant for its data')}</div></div>
      <div class="gg-note">${L('GS ខ្សែ លេខខ្សែ និងចំណុចព្រំដែន តាមប្លង់បណ្តាញជាតិ (PDF) និងទ្វារចរន្ត «To/From» ក្នុងឯកសារនាឡិកាស្ទង់ · ថាមពលរោងចក្រពីទិន្នន័យផលិតកម្ម · ', 'GS, lines, line numbers and border points from the national SLD (PDF) and the «To/From» bays of the meter document · plant energy from Generation data · ')}<span style="color:#10B981">●</span> ${L('មានទ្វារចរន្ត និងនាឡិកាស្ទង់ក្នុង ELMS (25%) · Line Loss និង Loss ក្នុង GS ជាតម្លៃគំរូ រហូតដល់មានអំណាននៅ ELMS', 'bays and meters in ELMS (25%) · line loss and loss inside GS are a sample until readings are in ELMS')}</div>
    </div>`;
  }
  const legend = mode => (mode === 'loss'
    ? [['#16A34A', '< 1%'], ['#EAB308', '1–2%'], ['#F97316', '2–3%'], ['#DC2626', '≥ 3%']].map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')
    : `<span><i style="background:${KV[230]}"></i>230 kV</span><span><i style="background:${KV[115]}"></i>115 kV</span><span><i style="background:${IMP}"></i>${L('ព្រំដែន', 'Border')}</span>`) +
    `<span><i class="gg-lg-flow"></i>${L('លំហូរ (ក្រាស់ = ថាមពលច្រើន)', 'Flow (thicker = more energy)')}</span>`;

  /* ── behaviour: zoom, pan, filter, find, tooltip, details ── */
  let _cleanup = null;
  function start($root, m) {
    stop();
    const stage = $root.querySelector('#tg-stage'); if (!stage) return;
    let svgEl, view, g;
    const tip = stage.querySelector('.gg-tip');
    const off = new Set();
    let s = 1, tx = 0, ty = 0;
    const apply = () => view && view.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`);
    const fit = () => { const r = stage.getBoundingClientRect(); s = Math.min(r.width / g.W, r.height / g.H) * 0.98; tx = (r.width - g.W * s) / 2; ty = (r.height - g.H * s) / 2; apply(); };
    const zoomAt = (k, cx, cy) => { const ns = Math.max(0.3, Math.min(6, s * k)); tx = cx - (cx - tx) * ns / s; ty = cy - (cy - ty) * ns / s; s = ns; apply(); };
    const dimAll = () => svgEl.querySelectorAll('.tg-line, .tg-gen').forEach(x => x.classList.toggle('dim', off.has(x.dataset.kv)));
    const draw = () => {
      const r = svg(m, _mode); g = r.g;
      stage.querySelector('svg').outerHTML = r.html;
      svgEl = stage.querySelector('svg'); view = svgEl.querySelector('.gg-view');
      $root.querySelector('#tg-legend').innerHTML = legend(_mode);
      dimAll(); bindSvg(); apply(); SearchKit.apply($root);
    };
    stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    let drag = null, moved = false;
    stage.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, tx, ty }; moved = false; });
    const onMove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 4) return; moved = true; stage.classList.add('dragging'); tx = drag.tx + dx; ty = drag.ty + dy; apply(); };
    const onUp = () => { drag = null; stage.classList.remove('dragging'); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    stage.addEventListener('dblclick', e => { const r = stage.getBoundingClientRect(); zoomAt(1.6, e.clientX - r.left, e.clientY - r.top); });
    $root.querySelectorAll('[data-gg-zoom]').forEach(bt => bt.addEventListener('click', () => { const r = stage.getBoundingClientRect(); if (bt.dataset.ggZoom === 'fit') fit(); else zoomAt(bt.dataset.ggZoom === 'in' ? 1.3 : 1 / 1.3, r.width / 2, r.height / 2); }));
    const card = stage.closest('.gg-card');
    $root.querySelector('[data-gg-full]')?.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else card.requestFullscreen?.(); });
    const onFs = () => setTimeout(fit, 60); document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('resize', fit);
    $root.querySelectorAll('[data-tg-kv]').forEach(c => c.addEventListener('click', () => {
      const k = c.dataset.tgKv; off.has(k) ? off.delete(k) : off.add(k); c.classList.toggle('on', !off.has(k)); dimAll();
    }));
    $root.querySelectorAll('[data-tg-mode]').forEach(c => c.addEventListener('click', () => {
      _mode = c.dataset.tgMode; $root.querySelectorAll('[data-tg-mode]').forEach(x => x.classList.toggle('on', x.dataset.tgMode === _mode)); draw();
    }));
    /* find a GS: highlight it and centre on it */
    $root.querySelector('#tg-q').addEventListener('input', e => {
      const q = e.target.value.trim().toLowerCase();
      svgEl.querySelectorAll('.tg-node').forEach(x => x.classList.remove('sel'));
      if (!q) return;
      const keys = x => [x.code, x.ab, x.name].map(v => String(v || '').toLowerCase());
      const n = g.nodes.find(x => keys(x).includes(q)) || g.nodes.find(x => keys(x).join(' ').includes(q));
      if (!n) return;
      svgEl.querySelector(`.tg-node[data-tg-gs="${CSS.escape(n.code)}"]`)?.classList.add('sel');
      const r = stage.getBoundingClientRect(); s = Math.max(s, 1.8); tx = r.width / 2 - n.x * s; ty = r.height / 2 - n.y * s; apply();
    });
    function bindSvg() {
      const edge = id => g.edges.find(e => e.id === id);
      svgEl.addEventListener('pointermove', e => {
        if (drag && moved) { tip.hidden = true; return; }
        const t = e.target.closest('[data-tg-line], [data-tg-gs], [data-tg-gen]'); if (!t) { tip.hidden = true; return; }
        let h;
        if (t.dataset.tgLine) { const x = edge(t.dataset.tgLine); h = `<b>${esc(lab(x.from, g))} → ${esc(lab(x.to, g))}</b> · ${x.kv} kV${x.lines.length ? '<br>Line ' + esc(x.lines.join(', ')) : ''}<br>${x.pct == null ? L('គ្មានទិន្នន័យ', 'No data') : UI.num(x.send, 0) + ' MWh · Line Loss ' + UI.num(x.pct, 2) + '% (' + L('គំរូ', 'sample') + ')'}`; }
        else if (t.dataset.tgGen) { const n = g.by[t.dataset.tgGen]; h = `<b>${L('រោងចក្រ → ', 'Plants → ')}${esc(n.ab || n.code)}</b><br>${n.plants.map(p => esc(p.name)).slice(0, 5).join('<br>')}${n.plants.length > 5 ? '<br>…' : ''}<br>${fmt(n.gen)} MWh`; }
        else { const n = g.by[t.dataset.tgGs]; h = `<b>${esc(n.ab || n.code)}</b> ${esc(n.imp ? '' : n.code)}<br>${esc(n.name)}<br>${n.deg} ${L('ខ្សែ', 'lines')}${n.kv ? ' · ' + n.kv + ' kV' : ''}${n.site ? '<br>' + n.site.bays.length + ' ' + L('ទ្វារ', 'bays') + ' · ' + n.site.meters.length + ' ' + L('នាឡិកាស្ទង់', 'meters') : ''}`; }
        const r = stage.getBoundingClientRect(); tip.innerHTML = h; tip.hidden = false;
        tip.style.left = Math.min(r.width - 240, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
      });
      svgEl.addEventListener('pointerleave', () => { tip.hidden = true; });
      const open = t => {
        svgEl.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); t.classList.add('sel');
        if (t.dataset.tgLine) lineDetail(edge(t.dataset.tgLine), g, m); else gsDetail(g.by[t.dataset.tgGs || t.dataset.tgGen], g, m);
      };
      svgEl.addEventListener('click', e => { if (moved) return; const t = e.target.closest('[data-tg-line], [data-tg-gs], [data-tg-gen]'); if (t) open(t); });
      svgEl.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const t = e.target.closest('[data-tg-line], [data-tg-gs], [data-tg-gen]'); if (t) { e.preventDefault(); open(t); } });
    }
    svgEl = stage.querySelector('svg'); view = svgEl.querySelector('.gg-view'); g = svg(m, _mode).g;
    $root.querySelector('#tg-legend').innerHTML = legend(_mode);
    bindSvg(); fit();
    _cleanup = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('resize', fit); document.removeEventListener('fullscreenchange', onFs); };
  }
  function stop() { if (_cleanup) { _cleanup(); _cleanup = null; } }

  /* ── details ── */
  const lab = (code, g) => { const n = g.by[code]; return n ? (n.ab ? n.ab + ' ' : '') + (n.imp ? '' : n.code) : code; };
  const meterCell = (ms, bayId, role) => { const x = ms.find(z => z.bayId === bayId && z.role === role); return x ? esc(x.serial || '—') : '<span class="muted-sm">—</span>'; };
  const table = (head, rows, empty) => `<table class="data-table"><thead><tr>${head.map(h => `<th${h[1] ? ' class="ta-r"' : ''}>${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.join('') : `<tr><td colspan="${head.length}" class="empty-cell">${empty}</td></tr>`}</tbody></table>`;
  const goSite = () => {
    const a = document.querySelector('dialog[open] [data-go-site]');
    if (a) a.onclick = () => { const d = a.closest('dialog'); if (d) { d.close(); d.remove(); } TrnMaster.select(a.dataset.goSite); Router.go('/trn/sites'); };
  };
  function gsDetail(n, g, m) {
    const ls = g.edges.filter(e => e.a === n.code || e.c === n.code), x = n.site;
    const sent = ls.filter(e => e.from === n.code).reduce((a, e) => a + (e.send || 0), 0);
    const recv = ls.filter(e => e.to === n.code).reduce((a, e) => a + (e.send ? e.send - e.loss : 0), 0);
    const lineRows = ls.map(e => { const o = e.a === n.code ? e.c : e.a; return `<tr><td>${esc(lab(o, g))}</td><td>${e.kv} kV</td><td>${esc(e.lines.join(', ') || '—')}</td><td>${e.from === n.code ? L('ចេញ', 'Out') : L('ចូល', 'In')}${e.known ? '' : ' <span class="muted-sm">?</span>'}</td><td class="ta-r num">${e.send == null ? '—' : UI.num(e.send, 0)}</td><td class="ta-r num">${e.pct == null ? '—' : UI.num(e.pct, 2) + '%'}</td></tr>`; });
    const plantRows = n.plants.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.type)}</td><td>${p.kv} kV</td><td class="ta-r num">${p.mw ? UI.num(p.mw, p.mw % 1 ? 1 : 0) : '—'}</td><td class="ta-r num">${p.mwh == null ? '—' : fmt(p.mwh)}</td></tr>`);
    const sections = [{ title: L('ខ្សែ 115/230 kV ភ្ជាប់', 'Connected 115/230 kV lines'), html: table([[L('ទៅ/មកពី', 'To / from')], ['kV'], ['Line'], [L('ទិស', 'Direction')], ['MWh', 1], ['Line Loss', 1]], lineRows, L('គ្មានខ្សែក្នុងឯកសារ', 'No line in the document')) }];
    if (n.plants.length) sections.push({ title: L('រោងចក្រភ្ជាប់ GS នេះ', 'Plants connected to this GS'), html: table([[L('រោងចក្រ', 'Plant')], [L('ប្រភេទ', 'Type')], ['kV'], ['MW', 1], ['MWh', 1]], plantRows, '') });
    if (x) {
      const rowsG = [{ name: L('ខ្សែ 115/230 kV', '115/230 kV lines'), bays: x.lines, mwh: null }].concat(x.groups.map(q => ({ name: L(q.G.km, q.G.en), bays: q.bays, mwh: q.mwh }))).filter(r => r.bays.length);
      sections.push({ title: L('ទ្វារចរន្ត និងនាឡិកាស្ទង់ក្នុង ELMS', 'Bays and meters in ELMS'), html: table([[L('ប្រភេទ', 'Group')], [L('ទ្វារ', 'Bays'), 1], ['Main', 1], ['Backup', 1], ['MWh (' + L('គំរូ', 'sample') + ')', 1]],
        rowsG.map(r => { const ms = x.meters.filter(z => r.bays.some(b => b.id === z.bayId)); return `<tr><td>${esc(r.name)}</td><td class="ta-r num">${r.bays.length}</td><td class="ta-r num">${ms.filter(z => z.role === 'Main').length}</td><td class="ta-r num">${ms.filter(z => z.role === 'Backup').length}</td><td class="ta-r num">${r.mwh == null ? '—' : fmt(r.mwh)}</td></tr>`; }), '') +
        `<div style="margin-top:10px"><a class="link" data-go-site="${esc(x.s.id)}">${L('បើកទីតាំង ទ្វារចរន្ត និងនាឡិកាស្ទង់ →', 'Open site, bays and meters →')}</a></div>` });
    }
    UI.detailModal({
      id: esc((n.ab ? n.ab + ' · ' : '') + (n.imp ? n.name : n.code)),
      badge: (n.kv ? `<span class="badge" style="background:${(KV[n.kv] || IMP)}22;color:${KV[n.kv] || IMP}">${n.imp ? L('ព្រំដែន', 'Border') : (x ? esc(x.s.kv) : n.kv) + ' kV'}</span> ` : '') +
        (x ? `<span class="badge badge-success">${L('មានក្នុង ELMS', 'In ELMS')}</span>` : n.imp ? '' : `<span class="badge badge-neutral">${L('មិនទាន់មានទិន្នន័យមេ', 'No master data yet')}</span>`),
      sub: esc((n.imp ? L('ចំណុចព្រំដែន', 'Border point') : n.name) + ' · ' + TrnPeriod.label(m)),
      kpis: [
        { label: L('ថាមពលចូលតាមខ្សែ', 'Energy in by line'), value: recv ? UI.num(recv, 0) + ' MWh' : '—' },
        { label: L('ថាមពលចេញតាមខ្សែ', 'Energy out by line'), value: sent ? UI.num(sent, 0) + ' MWh' : '—' },
        { label: L('ពីរោងចក្រ', 'From plants'), value: n.plants.length ? fmt(n.gen) + ' MWh' : '—' },
        { label: L('Loss ក្នុង GS (L2)', 'Loss inside GS (L2)'), value: x && x.pct != null ? UI.num(x.pct, 2) + '%' : '—' },
      ],
      sections,
    });
    goSite();
  }
  function lineDetail(e, g, m) {
    UI.detailModal({
      id: esc(lab(e.from, g) + ' → ' + lab(e.to, g)),
      badge: `<span class="badge" style="background:${KV[e.kv]}22;color:${KV[e.kv]}">${e.kv} kV</span> <span class="badge badge-warning">${L('Loss ជាតម្លៃគំរូ', 'Loss is a sample')}</span>`,
      sub: esc((e.lines.length ? 'Line ' + e.lines.join(', ') + ' · ' : '') + TrnPeriod.label(m)),
      kpis: [
        { label: L('ថាមពលផ្ញើ', 'Energy sent'), value: e.send == null ? '—' : UI.num(e.send, 0) + ' MWh' },
        { label: L('ថាមពលទទួល', 'Energy received'), value: e.send == null ? '—' : UI.num(e.send - e.loss, 0) + ' MWh' },
        { label: 'Line Loss', value: e.pct == null ? '—' : UI.num(e.pct, 2) + '%' },
        { label: L('បាត់បង់', 'Lost'), value: e.loss == null ? '—' : UI.num(e.loss, 1) + ' MWh' },
      ],
      fields: [
        [L('ចុងផ្ញើ', 'Sending end'), lab(e.from, g) + ' · ' + g.by[e.from].name],
        [L('ចុងទទួល', 'Receiving end'), lab(e.to, g) + ' · ' + g.by[e.to].name],
        [L('ទិសថាមពល', 'Direction'), e.known ? L('តាមទ្វារចរន្ត «From/To» ក្នុងឯកសារ', 'From the «From/To» bays of the document') : L('មិនទាន់ដឹង (ត្រូវបញ្ជាក់)', 'Not known yet (to confirm)')],
        [L('រូបមន្ត', 'Formula'), L('Line Loss = (ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ', 'Line loss = (sent − received) ÷ sent')],
      ],
    });
  }

  return { html, start, stop, model, GROUP, KV };
})();
