'use strict';
/* ═══════════════════════════════════════════════════════════
   DstGrid — the Distribution Department's energy flow on its dashboard: the 22 kV network of
   Phnom Penh and Kandal as drawn on «ប្លង់បណ្តាញជាតិ(DP).pdf» (DstGridDoc). Every line of the plan,
   coloured by the GS that feeds it, with current running away from the GS; the load-break switches
   and the post/cabin codes of the plan; the cabin P548 of the Loss Office comparison.
   Zoom, pan, find a GS / cabin / LBS, click a GS for its area. Same look as GenGrid and TrnGrid (gg-*).
   Motion: CSS only, always on; off with prefers-reduced-motion or motion = off.
   ═══════════════════════════════════════════════════════════ */
const DstGrid = (() => {
  const L = (km, en) => i18n.L(km, en);
  const esc = s => UI.esc(String(s ?? ''));
  const D = () => DstGridDoc;
  const PERIOD = 120, STEPS = 8, DUR = 2.4;
  const DETAIL = 1.2;   /* zoom from which the DP plan shows faintly under the ELMS lines */   /* dash period on the plan, phase steps of the data, seconds per period */
  const HUES = [212, 0, 142, 32, 272, 188, 330, 88, 48, 250, 160, 12, 300, 120, 200, 60, 350, 230, 100, 20, 280, 170, 40, 310, 140, 260, 80];
  const color = i => (i < 0 ? '#94A3B8' : `hsl(${HUES[i % HUES.length]} 72% ${i % 2 ? 40 : 46}%)`);
  const CLS = [
    { w: 1.9, km: 'ខ្សែមេ 22 kV', en: '22 kV main line' },
    { w: 1.9, km: 'ខ្សែមេ (បន្ទាត់ដាច់ៗលើប្លង់ · អត្ថន័យត្រូវបញ្ជាក់ជាមួយ DCC)', en: 'Main line (dashed on the plan · meaning to confirm with DCC)', dash: true },
    { w: 1.3, km: 'ខ្សែបំបែក', en: 'Branch line' },
    { w: 0.8, km: 'ខ្សែចូលកាប៊ីន', en: 'Tap to a cabin' },
  ];
  /* the area of a GS: line length (from the h/v/l steps of its runs), cabins, switches and feeder labels */
  let _stats = null;
  function stats() {
    if (_stats) return _stats;
    const d = D(), n = d.gs.length;
    const len = Array(n).fill(0), cab = Array(n).fill(0), lbs = Array(n).fill(0), fd = Array.from({ length: n }, () => new Map());
    const lenOf = s => { let t = 0; s.replace(/([hvl])(-?\d+)(?: (-?\d+))?/g, (_, c, a, b) => { t += c === 'l' ? Math.hypot(+a, +b) : Math.abs(+a); return ''; }); return t; };
    d.paths.forEach(([g, c, , s]) => { if (g >= 0) len[g] += lenOf(s); });
    d.cab.forEach(x => { if (x[3] >= 0) cab[x[3]]++; });
    d.lbs.forEach(x => { if (x[3] >= 0) lbs[x[3]]++; });
    d.fd.forEach(([f, a, g]) => { if (!fd[g].has(f) || (a && !fd[g].get(f))) fd[g].set(f, a); });
    const total = len.reduce((a, b) => a + b, 0) || 1;
    _stats = d.gs.map((x, i) => ({ i, name: x[0], x: x[1], y: x[2], share: len[i] / total * 100, cab: cab[i], lbs: lbs[i],
      fd: [...fd[i]].sort((a, b) => +a[0].slice(1) - +b[0].slice(1)) }));
    return _stats;
  }
  /* the cabin compared by the Loss Office (Bill against EDC Check, P548 / K022): on the plan when its code is */
  const focusCabins = () => Object.keys((typeof DstData !== 'undefined' && DstData.CABIN_HIST) || {})
    .map(code => { const c = D().cab.find(x => x[0] === code); return c ? { code, x: c[1], y: c[2], gs: c[3] } : null; }).filter(Boolean);

  function billingGroups() {
    if (typeof DstBilling === 'undefined' || !DstBilling.hasData()) return { month: '', rows: [] };
    const month = DstBilling.latestMonth();
    const byCabin = new Map();
    DstBilling.getCustomers({ month }).forEach(r => {
      if (!r.cabin || !r.customer) return;
      if (!byCabin.has(r.cabin.id)) byCabin.set(r.cabin.id, new Map());
      const byCustomer = byCabin.get(r.cabin.id);
      const id = String(r.customer.id);
      const old = byCustomer.get(id);
      byCustomer.set(id, {
        id,
        nameKm: r.customer.nameKm,
        nameEn: r.customer.nameEn,
        kwh: (old ? old.kwh : 0) + (Number.isFinite(r.kwh) ? r.kwh : 0),
        hasKwh: !!(old && old.hasKwh) || Number.isFinite(r.kwh),
      });
    });
    const rows = DstBilling.getCabins({ month }).map(r => {
      const customers = [...(byCabin.get(r.cabin.id) || new Map()).values()].sort((a, b) =>
        (b.hasKwh ? b.kwh : -1) - (a.hasKwh ? a.kwh : -1) ||
        String(a.nameKm || a.nameEn || a.id).localeCompare(String(b.nameKm || b.nameEn || b.id)));
      return {
        cabin: r.cabin,
        branch: r.branch,
        billed: r.billed,
        customers,
        preview: customers.slice(0, 2),
        moreCount: Math.max(0, customers.length - 2),
      };
    });
    return { month, rows };
  }

  function billingPanel() {
    const { month, rows } = billingGroups();
    const sync = typeof Access !== 'undefined' && Access.canRoute('/dst/billing/sync')
      ? `<a class="btn btn-ghost btn-sm" href="#/dst/billing/sync">${L('ទៅ Sync Billing', 'Sync Billing')}</a>` : '';
    if (!month) return `<section id="dg-billing-panel" class="dg-billing-panel" hidden>
      <div class="dg-billing-empty"><strong>${L('Billing មិនទាន់ Sync', 'Billing has not been synced')}</strong>
        <span>${L('Sync Billing ដើម្បីបង្ហាញកាប៊ីន និងអតិថិជន', 'Sync Billing to show cabins and customers')}</span>${sync}</div>
      <div class="dg-billing-note">${L('ទិន្នន័យ Billing ជាឯកសារយោងប៉ុណ្ណោះ · មិនភ្ជាប់ទីតាំងលើប្លង់ DP និងមិនប៉ះពាល់លទ្ធផល Loss ផ្លូវការ', 'Read-only Billing reference · not mapped to DP plan locations or included in official Loss totals')}</div>
    </section>`;

    const cabinRows = rows.map(r => {
      const branch = r.branch ? L(r.branch.nameKm, r.branch.nameEn) : r.cabin.branchId;
      const name = c => esc(L(c.nameKm || c.id, c.nameEn || c.id));
      const preview = r.preview.map(c => `<span class="dg-billing-home">${UI.icon('home')}<span>${name(c)}</span></span>`).join('');
      const homes = r.customers.map(c => `<div class="dg-billing-customer">
        <span>${UI.icon('home')}<strong>${name(c)}</strong><small>ID ${esc(c.id)}</small></span>
        <b>${c.hasKwh ? UI.num(c.kwh) + ' kWh' : '—'}</b>
      </div>`).join('');
      const search = [r.cabin.code, r.cabin.demoCode, r.cabin.branchId, branch,
        ...r.customers.flatMap(c => [c.id, c.nameKm, c.nameEn])]
        .filter(Boolean).join(' ').toLowerCase();
      return `<details class="dg-billing-cabin" data-dg-billing-row data-dg-billing-search="${esc(search)}">
        <summary>
          <span class="dg-billing-code"><strong>${esc(r.cabin.code)}</strong><small>${esc(branch || r.cabin.branchId)}</small></span>
          <span class="dg-billing-homes">${preview}${r.moreCount ? `<small>+${UI.num(r.moreCount)}</small>` : ''}</span>
          <span class="dg-billing-total">${UI.num(r.customers.length)} ${L('អតិថិជន', 'customers')}<b>${Number.isFinite(r.billed) ? UI.num(r.billed) + ' kWh' : '—'}</b></span>
        </summary>
        <div class="dg-billing-customer-list">${homes || `<div class="dg-billing-no-customers">${L('គ្មានអតិថិជនភ្ជាប់', 'No linked customers')}</div>`}</div>
      </details>`;
    }).join('');
    return `<section id="dg-billing-panel" class="dg-billing-panel" hidden>
      <div class="dg-billing-panel-head">
        <div><strong>${L('កាប៊ីន → អតិថិជន', 'Cabin → Customers')}</strong>
          <small>${L('ពី Billing', 'From Billing')} · ${UI.monthLabel(month)} · ${UI.num(rows.length)} ${L('កាប៊ីន', 'cabins')} · ${L('បង្ហាញអតិថិជន ២ ដំបូង', 'showing first 2 customers')}</small></div>
        <input type="search" class="form-input dg-billing-search" data-dg-billing-search
          placeholder="${esc(L('ស្វែងរកកាប៊ីន ឬអតិថិជន…', 'Search cabins or customers…'))}" autocomplete="off">
      </div>
      <div class="dg-billing-list">${cabinRows || `<div class="dg-billing-empty">${L('គ្មានកាប៊ីន Billing', 'No Billing cabins')}</div>`}</div>
      <div class="dg-billing-empty dg-billing-no-results" hidden>${L('រកមិនឃើញលទ្ធផល', 'No matching results')}</div>
      <div class="dg-billing-note">${L('ទិន្នន័យ Billing ជាឯកសារយោងប៉ុណ្ណោះ · មិនភ្ជាប់ទីតាំងលើប្លង់ DP និងមិនប៉ះពាល់លទ្ធផល Loss ផ្លូវការ', 'Read-only Billing reference · not mapped to DP plan locations or included in official Loss totals')}</div>
    </section>`;
  }

  function svg() {
    const d = D(), st = stats();
    const base = [], flow = [];
    d.paths.forEach(([g, c, b, s]) => {
      base.push(`<path class="dg-l dg-c${c}" data-g="${g}" style="--c:${color(g)}" d="${s}"/>`);
      if (c < 3) flow.push(`<path class="dg-flow dg-f${c}" data-g="${g}" style="--c:${color(g)};animation-delay:${(-b / STEPS * DUR).toFixed(2)}s" d="${s}"/>`);
    });
    const idle = d.idle.map(([c, s]) => `<path class="dg-l dg-idle dg-c${c}" d="${s}"/>`).join('');
    const dots = (list, cls) => `<path class="${cls}" d="${list.map(x => `M${x[1]} ${x[2]}h0`).join('')}"/>`;
    const nodes = st.map(n => `<g class="dg-node" data-dg-gs="${n.i}" tabindex="0" role="button" aria-label="${esc(n.name)}" transform="translate(${n.x} ${n.y})">
        <g class="dg-n"><circle class="dg-pulse" r="14" style="stroke:${color(n.i)}"/><circle class="dg-dot" r="8" style="fill:${color(n.i)}"/>
        <text class="dg-gs" y="-14" text-anchor="middle">${esc(n.name)}</text></g></g>`).join('');
    const marks = focusCabins().map(c => `<g class="dg-node dg-mark" data-dg-cab="${esc(c.code)}" tabindex="0" role="button" transform="translate(${c.x} ${c.y})">
        <g class="dg-n"><circle class="dg-pulse dg-pulse-r" r="12"/><circle class="dg-dot" r="6" style="fill:#DC2626"/><text class="dg-gs dg-mk" y="-12" text-anchor="middle">${esc(c.code)}</text></g></g>`).join('');
    return `<svg class="gg-svg dg-svg" width="100%" height="100%"><g class="gg-view">
      <g class="dg-tiles"></g>
      <g class="dg-layer" data-layer="line">${idle}${base.join('')}</g>
      <g class="dg-layer" data-layer="flow">${flow.join('')}</g>
      <g class="dg-layer" data-layer="cab">${dots(d.cab, 'dg-cab')}</g>
      <g class="dg-layer" data-layer="lbs">${dots(d.lbs, 'dg-lbs')}</g>
      <g class="dg-find"></g>${nodes}${marks}</g></svg>`;
  }

  function html() {
    const d = D(), DP = DstLbp.DP, pp = DstLbp.upTo('pp', 2026, DstLbp.months(2026)), mc = DstLbp.LAST;
    const chip = (k, c, t, on = true) => `<button type="button" class="gg-chip${on ? ' on' : ''}" data-dg-layer="${k}"><i style="background:${c}"></i>${t}</button>`;
    const plan = typeof DstDpText !== 'undefined';
    /* opens as the live ELMS map; the DP plan shows faintly under it when zoomed in, or in full with «ប្លង់ DP ពិត» */
    return `<div class="card gg-card dg-card mb-md db-reveal">
      <div class="card-header"><div><div class="card-title">${UI.icon('network')} ${L('លំហូរថាមពល · បណ្តាញចែកចាយ 22 kV ភ្នំពេញ និងកណ្តាល', 'Energy flow · 22 kV distribution network, Phnom Penh and Kandal')}</div>
        <div class="card-subtitle">${L(`${d.gs.length} GS លើផែនទី (${DP.gs.length} ក្នុងប្លង់ · ${(DP.src || []).map(g => g.replace('GS ', '')).join(', ')} ជាប្រភពចូលពីក្រៅ)`, `${d.gs.length} GS on the map (${DP.gs.length} on the plan · ${(DP.src || []).map(g => g.replace('GS ', '')).join(', ')} are sources from outside)`)} · ${UI.num(d.lbs.length)} LBS · ${UI.num(d.cab.length)} ${L('កូដប៉ុស្តិ៍/កាប៊ីនលើប្លង់', 'post / cabin codes on the plan')} · ${L('ប្លង់ DP ធ្វើបច្ចុប្បន្នភាព', 'DP plan updated')} ${DP.updated.split('-').reverse().join('/')} · ${esc(DP.by)}
          ${pp ? ` · ${L('អង្គភាពភ្នំពេញ (LBP) មករា–', 'Phnom Penh unit (LBP) Jan–')}${UI.monthLabel(mc, true)}: ${UI.num(pp.d / 1e6, 0)} GWh · Loss ${UI.num(pp.pct, 2)}%` : ''}</div></div>
        <div class="gg-tools">
          <input class="form-input" id="dg-q" placeholder="${L('រក GS កាប៊ីន LBS…', 'Find GS, cabin, LBS…')}" style="height:32px;width:150px">
          <button type="button" class="gg-btn" data-dg-zoom="in" title="${L('ពង្រីក', 'Zoom in')}">+</button>
          <button type="button" class="gg-btn" data-dg-zoom="out" title="${L('បង្រួម', 'Zoom out')}">−</button>
          <button type="button" class="gg-btn gg-btn-w" data-dg-zoom="fit">${L('ទាំងមូល', 'Fit')}</button>
          <button type="button" class="gg-btn gg-btn-w" data-dg-full title="${L('ពេញអេក្រង់', 'Full screen')}">⤢</button>
        </div></div>
      <div class="gg-bar">
        <div class="gg-chips">
          ${plan ? `<button type="button" class="gg-chip" data-dg-plan><i style="background:#4D7C0F"></i>${L('ប្លង់ DP ពិត', 'Real DP plan')}</button>` : ''}
          ${chip('flow', '#CBD5E1', L('ទិសចរន្ត (បង្ហាញ មិនមែនបន្ទុក)', 'Flow direction (illustration, not load)'))}
          ${chip('cab', '#2563EB', L('ប៉ុស្តិ៍ / កាប៊ីន', 'Posts / cabins'), false)}
          ${chip('lbs', '#DC2626', 'LBS')}
          <button type="button" class="gg-chip" data-dg-billing-toggle aria-expanded="false" aria-controls="dg-billing-panel"><i style="background:#0D9488"></i>${L('កាប៊ីន → អតិថិជន', 'Cabin → Customers')}</button>
          <span style="width:10px"></span>
          <button type="button" class="gg-chip on" data-dg-mode="gs"><i style="background:conic-gradient(#2563EB,#DC2626,#16A34A,#F59E0B,#2563EB)"></i>${L('តំបន់ GS (ប៉ាន់ស្មានពីខ្សែ)', 'GS area (estimated from the lines)')}</button>
          <button type="button" class="gg-chip" data-dg-mode="cls"><i style="background:#4D7C0F"></i>${L('ពណ៌តាមប្រភេទខ្សែ', 'Colour by line type')}</button>
        </div>
        <div class="gg-legend">${CLS.map((c, k) => `<span><i class="dg-lg dg-lg${k}"></i>${L(c.km, c.en)}</span>`).join('')}<span><i class="dg-lg-flow"></i>${L('ទិសចរន្តចេញពី GS (មិនមែនបន្ទុកពិត)', 'Direction away from the GS (not the real load)')}</span></div>
      </div>
      ${billingPanel()}
      <div class="gg-stage" id="dg-stage">${svg()}<div class="gg-tip" hidden></div>
        <div class="gg-hint">${L('រំកិលកង់កណ្តុរ ដើម្បីពង្រីក ហើយមើលកូដ ចរន្ត និងម៉ាក · អូសដើម្បីផ្លាស់ទី · ចុចលើ GS ដើម្បីមើលតំបន់របស់វា', 'Scroll to zoom in to the codes, ratings and makes · drag to move · click a GS to see its area')}</div></div>
    </div>`;
  }
  const PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>';

  /* ── zoom, pan, layers, find, tooltip, GS area ── */
  let _cleanup = null;
  function start($root) {
    stop();
    const stage = $root.querySelector('#dg-stage'); if (!stage) return;
    const card = stage.closest('.dg-card'), svgEl = stage.querySelector('svg'), view = svgEl.querySelector('.gg-view'), tip = stage.querySelector('.gg-tip');
    const st = stats(), d = D();
    /* the drawn part of the plan (the sheet has wide margins) */
    const BOX = { x: 1000, y: 200, w: 4700, h: 6450 };
    let s = 0.1, tx = 0, ty = 0, _raf = 0;
    /* the real plan: image tiles of the PDF (tools/gen_dp_tiles.py), only the ones in view, at the sharpness of the zoom;
       a coarse level stays beneath while the sharp one loads */
    const TM = typeof DstDpText !== 'undefined' ? DstDpText.meta : null, tilesG = svgEl.querySelector('.dg-tiles'), shown = new Map();
    const drawTiles = () => {
      if (!TM || !(card.classList.contains('dg-plan') || card.classList.contains('dg-detail'))) { tilesG.innerHTML = ''; shown.clear(); return; }
      const r = stage.getBoundingClientRect(), want = [];
      const z = Math.max(0, Math.min(TM.levels - 1, Math.ceil(Math.log2(s * (window.devicePixelRatio || 1) / 0.125))));
      const add = lv => { const k = 0.125 * 2 ** lv, span = TM.tile / k, n = Math.ceil(TM.size * k / TM.tile), m = TM.tiles[lv];
        const c0 = Math.max(0, Math.floor(-tx / s / span)), c1 = Math.min(n - 1, Math.floor((r.width - tx) / s / span));
        const r0 = Math.max(0, Math.floor(-ty / s / span)), r1 = Math.min(n - 1, Math.floor((r.height - ty) / s / span));
        for (let row = r0; row <= r1; row++) for (let c = c0; c <= c1; c++) if (m[row * n + c] === '1') want.push({ key: `${lv}/${c}_${row}`, x: c * span, y: row * span, w: Math.min(span, TM.size - c * span), h: Math.min(span, TM.size - row * span) }); };
      if (z > 2) add(2); add(z);
      const keys = new Set(want.map(t => t.key));
      shown.forEach((el, key) => { if (!keys.has(key)) { el.remove(); shown.delete(key); } });
      want.forEach(t => { if (shown.has(t.key)) return;
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        el.setAttribute('href', 'assets/dp-tiles/' + t.key + '.webp?v=2');   /* bump when tools/gen_dp_tiles.py rewrites the tiles */ el.setAttribute('preserveAspectRatio', 'none');
        [['x', t.x], ['y', t.y], ['width', t.w + 0.4], ['height', t.h + 0.4]].forEach(([a, v]) => el.setAttribute(a, v));
        if (t.key.startsWith('2/') && z > 2) tilesG.prepend(el); else tilesG.append(el);
        shown.set(t.key, el); });
    };
    const apply = () => {
      view.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(5)})`);
      svgEl.style.setProperty('--z', (1 / s).toFixed(3));
      const k = Math.min(1 / s, 14);
      svgEl.querySelectorAll('.dg-n').forEach(n => n.setAttribute('transform', `scale(${(k / 1.1).toFixed(3)})`));
      card.classList.toggle('dg-near', s > 0.45);
      card.classList.toggle('dg-detail', s >= DETAIL);   /* close enough to read the plan's codes */
      if (!_raf) _raf = requestAnimationFrame(() => { _raf = 0; drawTiles(); });
    };
    /* fill the width, like the Transmission map; a taller plan starts at its top and pans down */
    const fit = () => { const r = stage.getBoundingClientRect(); s = r.width / BOX.w; tx = -BOX.x * s; ty = Math.max(24, (r.height - BOX.h * s) / 2) - BOX.y * s; apply(); };
    const zoomAt = (k, cx, cy) => { const ns = Math.max(0.05, Math.min(12, s * k)); tx = cx - (cx - tx) * ns / s; ty = cy - (cy - ty) * ns / s; s = ns; apply(); };
    const centre = (x, y, z) => { const r = stage.getBoundingClientRect(); s = Math.max(s, z); tx = r.width / 2 - x * s; ty = r.height / 2 - y * s; apply(); };
    stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    let drag = null, moved = false;
    stage.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, tx, ty }; moved = false; });
    const onMove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 4) return; moved = true; stage.classList.add('dragging'); tx = drag.tx + dx; ty = drag.ty + dy; apply(); };
    const onUp = () => { drag = null; stage.classList.remove('dragging'); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    stage.addEventListener('dblclick', e => { const r = stage.getBoundingClientRect(); zoomAt(1.6, e.clientX - r.left, e.clientY - r.top); });
    $root.querySelectorAll('[data-dg-zoom]').forEach(bt => bt.addEventListener('click', () => { const r = stage.getBoundingClientRect(); if (bt.dataset.dgZoom === 'fit') fit(); else zoomAt(bt.dataset.dgZoom === 'in' ? 1.3 : 1 / 1.3, r.width / 2, r.height / 2); }));
    $root.querySelector('[data-dg-full]')?.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else card.requestFullscreen?.(); });
    const onFs = () => setTimeout(fit, 60); document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('resize', fit);
    /* motion: pause / play (kept for the session) */
    /* the flow always moves (no pause button); a pause left from an earlier visit is cleared */
    card.classList.remove('dg-paused'); sessionStorage.removeItem('elms_dg_paused');
    $root.querySelector('[data-dg-plan]')?.addEventListener('click', e => { e.currentTarget.classList.toggle('on'); card.classList.toggle('dg-plan', e.currentTarget.classList.contains('on')); drawTiles(); });
    $root.querySelectorAll('[data-dg-layer]').forEach(c => {
      const sync = () => svgEl.querySelector(`[data-layer="${c.dataset.dgLayer}"]`).style.display = c.classList.contains('on') ? '' : 'none';
      sync(); c.addEventListener('click', () => { c.classList.toggle('on'); sync(); });
    });
    $root.querySelectorAll('[data-dg-mode]').forEach(c => c.addEventListener('click', () => {
      $root.querySelectorAll('[data-dg-mode]').forEach(x => x.classList.toggle('on', x === c)); card.classList.toggle('dg-bycls', c.dataset.dgMode === 'cls');
    }));
    const billingToggle = $root.querySelector('[data-dg-billing-toggle]');
    const billingPanelEl = $root.querySelector('#dg-billing-panel');
    billingToggle?.addEventListener('click', () => {
      const open = billingPanelEl.hidden;
      billingPanelEl.hidden = !open;
      billingToggle.classList.toggle('on', open);
      billingToggle.setAttribute('aria-expanded', String(open));
      if (open) billingPanelEl.querySelector('[data-dg-billing-search]')?.focus();
    });
    const billingSearch = $root.querySelector('[data-dg-billing-search]');
    if (billingSearch) {
      const rows = [...$root.querySelectorAll('[data-dg-billing-row]')];
      const noResults = $root.querySelector('.dg-billing-no-results');
      billingSearch.addEventListener('input', () => {
        const q = billingSearch.value.trim().toLowerCase();
        let visible = 0;
        rows.forEach(row => {
          row.hidden = !!q && !(row.dataset.dgBillingSearch || '').includes(q);
          if (!row.hidden) visible++;
        });
        if (noResults) noResults.hidden = visible > 0;
      });
    }
    /* one GS at a time: the others fade */
    let focus = null;
    const setFocus = i => {
      focus = focus === i ? null : i;
      card.classList.toggle('dg-focus', focus !== null);
      svgEl.querySelectorAll('[data-g]').forEach(p => p.classList.toggle('on', focus !== null && +p.dataset.g === focus));
      svgEl.querySelectorAll('.dg-node[data-dg-gs]').forEach(n => n.classList.toggle('sel', focus !== null && +n.dataset.dgGs === focus));
    };
    /* find: GS name, cabin code or LBS code */
    const find = svgEl.querySelector('.dg-find');
    $root.querySelector('#dg-q').addEventListener('input', e => {
      const q = e.target.value.trim().toUpperCase().replace(/\s+/g, '');
      find.innerHTML = '';
      if (q.length < 2) return;
      const g = st.find(n => n.name === q || n.name === 'GS' + q.replace(/^GS/, '').padStart(2, '0'));
      if (g) { centre(g.x, g.y, 0.35); if (focus !== g.i) setFocus(g.i); return; }
      const TX = typeof DstDpText !== 'undefined' ? DstDpText.items : [], up = t => t.toUpperCase().replace(/\s+/g, '');
      const lab = TX.find(x => up(x[0]) === q) || TX.find(x => up(x[0]).startsWith(q));
      if (lab) {
        find.innerHTML = `<rect class="dg-hitbox" x="${lab[2] - 2}" y="${lab[3] - 2}" width="${lab[4] + 4}" height="${lab[5] + 4}" rx="2"/>`;
        centre(lab[2] + lab[4] / 2, lab[3] + lab[5] / 2, 4); return;
      }
      const hit = d.cab.find(x => x[0] === q) || d.lbs.find(x => x[0] === q) || d.cab.find(x => x[0].startsWith(q)) || d.lbs.find(x => x[0].startsWith(q));
      if (!hit) return;
      find.innerHTML = `<g class="dg-node dg-hitmark" transform="translate(${hit[1]} ${hit[2]})"><g class="dg-n"><circle class="dg-pulse dg-pulse-r" r="12"/><circle class="dg-dot" r="5" style="fill:#F59E0B"/><text class="dg-gs" y="-12" text-anchor="middle">${esc(hit[0])}</text></g></g>`;
      centre(hit[1], hit[2], 0.9);
    });
    /* labels of the plan under the pointer (when zoomed in far enough to read them) */
    const KIND = { cab: ['ប៉ុស្តិ៍ / កាប៊ីន', 'Post / cabin'], lbs: ['LBS', 'LBS'], fd: ['ទ្វារចរន្ត', 'Feeder'], tr: ['ត្រង់ស្វូ', 'Transformer'], cb: ['CB (ឧបករណ៍ផ្តាច់)', 'Circuit breaker'], eq: ['ឧបករណ៍', 'Equipment'], gs: ['GS', 'GS'] };
    const grid = new Map(), CELL = 40;
    (typeof DstDpText !== 'undefined' ? DstDpText.items : []).forEach(x => { const k = Math.floor(x[2] / CELL) + ':' + Math.floor(x[3] / CELL); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(x); });
    const labelAt = (px, py) => {
      if (s < 0.9 || !(card.classList.contains('dg-plan') || card.classList.contains('dg-detail'))) return null;
      const cx = Math.floor(px / CELL), cy = Math.floor(py / CELL), pad = 1;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const x of grid.get((cx + i) + ':' + (cy + j)) || [])
        if (px >= x[2] - pad && px <= x[2] + x[4] + pad && py >= x[3] - pad && py <= x[3] + x[5] + pad) return x;
      return null;
    };
    const labelTip = x => {
      const area = x[1] === 'cab' ? d.cab.find(c => c[0] === x[0]) : x[1] === 'lbs' ? d.lbs.find(c => c[0] === x[0]) : null;
      const gs = area && area[3] >= 0 ? st[area[3]].name : '';
      const extra = x[6] ? (x[1] === 'fd' ? `${L('ចរន្ត', 'Rating')} ${esc(x[6])}` : `${L('ម៉ាក', 'Make')} ${esc(x[6])}`) : '';
      return `<b>${esc(x[0])}</b> · ${L(...KIND[x[1]])}${extra ? '<br>' + extra : ''}${gs ? `<br>${L('តំបន់', 'Area')} ${esc(gs)}` : ''}`;
    };
    /* tooltip and details */
    const tipFor = t => {
      if (t.dataset.dgCab) { const h = DstData.CABIN_HIST[t.dataset.dgCab], ys = Object.keys(h.years).sort(), y = ys.filter(k => h.years[k].check.some(Number.isFinite)).pop();
        const sale = h.years[y].sale, chk = h.years[y].check, i = chk.map((v, k) => Number.isFinite(v) && Number.isFinite(sale[k])).lastIndexOf(true);
        return `<b>${esc(t.dataset.dgCab)}</b> · ${L('ប្រៀបធៀប Bill និង EDC Check', 'Bill vs EDC Check')}<br>${i >= 0 ? `${UI.monthLabel(y + '-' + String(i + 1).padStart(2, '0'))}: ${UI.num((chk[i] - sale[i]) / chk[i] * 100, 2)}% · ${UI.num(chk[i] - sale[i])} kWh` : ''}<br><span style="opacity:.7">${L('ចុចដើម្បីបើកទម្រង់', 'Click to open the form')}</span>`; }
      const n = st[+t.dataset.dgGs];
      return `<b>${esc(n.name)}</b><br>${L('ប្រហែល', '≈')} ${n.fd.length} ${L('ស្លាក ទ្វារចរន្ត', 'feeder labels')} · ${UI.num(n.lbs)} LBS · ${UI.num(n.cab)} ${L('កូដប៉ុស្តិ៍', 'post codes')}<br><span style="opacity:.75">${L('ប្រហែល · រាប់ពីប្លង់', 'approximate · counted on the plan')}</span>`;
    };
    svgEl.addEventListener('pointermove', e => {
      if (drag && moved) { tip.hidden = true; return; }
      const t = e.target.closest('[data-dg-gs], [data-dg-cab]'), r = stage.getBoundingClientRect();
      const lab = t ? null : labelAt((e.clientX - r.left - tx) / s, (e.clientY - r.top - ty) / s);
      if (!t && !lab) { tip.hidden = true; return; }
      tip.innerHTML = t ? tipFor(t) : labelTip(lab); tip.hidden = false;
      tip.style.left = Math.min(r.width - 240, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
    });
    svgEl.addEventListener('pointerleave', () => { tip.hidden = true; });
    const open = t => {
      if (t.dataset.dgCab) { if (Access.canRoute('/report/dst-cabin')) Router.go('/report/dst-cabin'); return; }
      const i = +t.dataset.dgGs; if (focus !== i) setFocus(i); detail(st[i]);
    };
    svgEl.addEventListener('click', e => { if (moved) return; const t = e.target.closest('[data-dg-gs], [data-dg-cab]'); if (t) open(t); else if (focus !== null) setFocus(focus); });
    svgEl.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const t = e.target.closest('[data-dg-gs], [data-dg-cab]'); if (t) { e.preventDefault(); open(t); } });
    fit();
    _cleanup = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('resize', fit); document.removeEventListener('fullscreenchange', onFs); };
  }
  function stop() { if (_cleanup) { _cleanup(); _cleanup = null; } }

  function detail(n) {
    const d = D();
    const fdRows = n.fd.map(([f, a]) => `<tr><td>${esc(f)}</td><td class="ta-r num">${esc(a || '—')}</td></tr>`);
    const lbs = d.lbs.filter(x => x[3] === n.i).map(x => x[0]).sort();
    const cabs = d.cab.filter(x => x[3] === n.i).map(x => x[0]);
    const table = (head, rows) => `<table class="data-table"><thead><tr>${head.map(h => `<th${h[1] ? ' class="ta-r"' : ''}>${h[0]}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}" class="empty-cell">—</td></tr>`}</tbody></table>`;
    const codes = list => `<div class="dsd-gs" style="max-height:180px;overflow:auto">${list.map(c => `<span class="dsd-chip">${esc(c)}</span>`).join('')}</div>`;
    UI.detailModal({
      id: esc(n.name),
      badge: `<span class="badge" style="background:${color(n.i)}22;color:${color(n.i)}">22 kV</span> <span class="badge badge-neutral">${L('ពីប្លង់ DP', 'From the DP plan')}</span>`,
      sub: esc(L('តំបន់ដែល GS នេះផ្គត់ផ្គង់លើប្លង់ (GS ជិតបំផុតតាមខ្សែ)', 'Area this GS feeds on the plan (nearest GS along the lines)')),
      kpis: [
        { label: L('ស្លាក ទ្វារចរន្ត (ប្រហែល)', 'Feeder labels (approx.)'), value: UI.num(n.fd.length) },
        { label: L('LBS (ប្រហែល)', 'LBS (approx.)'), value: UI.num(lbs.length) },
        { label: L('កូដប៉ុស្តិ៍ / កាប៊ីន (ប្រហែល)', 'Post / cabin codes (approx.)'), value: UI.num(cabs.length) },
      ],
      sections: [
        { title: L('ស្លាក ទ្វារចរន្ត ក្បែរ GS លើប្លង់ និងកម្រិតចរន្ត (A) · បញ្ជីមិនពេញលេញ', 'Feeder labels next to the GS on the plan and rating (A) · incomplete list'), html: table([[i18n.L('ទ្វារចរន្ត', 'Feeder')], [L('កម្រិត', 'Rating'), 1]], fdRows) },
        { title: 'LBS', html: codes(lbs) },
        { title: L('កូដប៉ុស្តិ៍ / កាប៊ីន', 'Post / cabin codes'), html: codes(cabs) },
      ],
    });
  }

  return { html, start, stop, stats, billingGroups };
})();
