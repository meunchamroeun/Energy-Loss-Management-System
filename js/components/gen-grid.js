'use strict';
/* ═══════════════════════════════════════════════════════════
   GenGrid — the Generation Department's part of the national grid,
   drawn like the Transmission Department's single line diagram
   (Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន/ប្លង់បណ្តាញជាតិ(GS).pdf):
   each plant or import point → its line → the substation (GS) busbar
   → the national grid. Only the generation side: no transmission
   lines between substations, no distribution.
   Energy on each line is the plant's net dispatch for the month
   (GenReport). Animated flow, zoom (wheel, buttons), pan (drag),
   click a line, plant or busbar for details.
   Connection points: «sld» = read from the SLD; «approx» = placed by
   area for the prototype, to confirm with the Transmission Department.
   ═══════════════════════════════════════════════════════════ */
const GenGrid = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KV = { 230: '#2563EB', 115: '#DC2626', 22: '#16A34A' };   /* SLD legend colours */
  const TYPE = {
    Hydro:   { c: '#0EA5E9', km: 'វារីអគ្គិសនី', en: 'Hydro' },
    Coal:    { c: '#64748B', km: 'ធ្យូងថ្ម', en: 'Coal' },
    Fuel:    { c: '#F97316', km: 'ប្រេង', en: 'Fuel' },
    Solar:   { c: '#EAB308', km: 'ពន្លឺព្រះអាទិត្យ', en: 'Solar' },
    Biomass: { c: '#22C55E', km: 'ជីវម៉ាស', en: 'Biomass' },
    Import:  { c: '#A855F7', km: 'នាំចូល', en: 'Import' },
    BESS:    { c: '#14B8A6', km: 'ថ្មស្តុក BESS', en: 'BESS' },
  };
  /* p(label, plant ids in GenReport, type, kV, MW, units, line spec, source) */
  const p = (name, ids, type, kv, mw, units = '', line = null, src = 'approx') => ({ name, ids, type, kv, mw, units, line, src });
  const REGIONS = [
    { id: 'pp', km: 'ភ្នំពេញ និងកណ្តាល', en: 'Phnom Penh and Kandal', st: [
      { gs: 'GS1', name: 'GS1', kv: 115, plants: [p('C5 (MIT)', ['P03'], 'Fuel', 22, 10, '2x5MW', null, 'sld'), p('C6 (WAR)', ['P04'], 'Fuel', 22, 18, '3x6MW', null, 'sld')] },
      { gs: 'GS2', name: 'GS2', kv: 115, plants: [p('C2 (GMT)', ['P01'], 'Fuel', 22, 35, '7x5MW', null, 'sld')] },
      { gs: 'GS3', name: 'GS3 (GIS)', kv: 115, plants: [p('C3 (GM, CAT)', ['P02'], 'Fuel', 22, 0, '', null, 'sld')] },
      { gs: 'GS5', name: 'GS5', kv: 115, plants: [p('KEP', ['P34'], 'Fuel', 115, 45, '6x7.5MW', null, 'sld'), p('CEP', ['P35'], 'Fuel', 115, 45, '6x6.7MW', null, 'sld')] },
      { gs: 'GS47', name: 'LVA', kv: 115, plants: [p('C7 (WAR)', ['P05'], 'Fuel', 115, 75.6, '4x18.9MW', null, 'sld'), p('C7 (MAN)', ['P06'], 'Fuel', 115, 56.7, '3x18.9MW', null, 'sld')] },
      { gs: 'GS79', name: 'KDS', kv: 115, plants: [p('EDC-Sungrow BESS', ['P68'], 'BESS', 115, 100, '100MW/200MWh')] },
    ] },
    { id: 'sw', km: 'និរតី · កំពត កោះកុង ព្រះសីហនុ កំពង់ស្ពឺ', en: 'South-west · Kampot, Koh Kong, Sihanoukville, Kampong Speu', st: [
      { gs: 'GS23', name: 'STH', kv: 230, plants: [p('HSPGC #1', ['P30'], 'Coal', 230, 350, '1x350MW', null, 'sld'), p('HSPGC #2', ['P31'], 'Coal', 230, 350, '1x350MW', null, 'sld'), p('Sihanoukville SEZ', ['P32'], 'Coal', 22, 0)] },
      { gs: 'GS84', name: 'VBH', kv: 230, plants: [p('CIIDG-270MW', ['P28'], 'Coal', 230, 270, '2x135MW'), p('CIIDG-135MW', ['P29'], 'Coal', 230, 135, '1x135MW'), p('CEL', ['P26'], 'Coal', 230, 100, '2x50MW'), p('CEL II', ['P27'], 'Coal', 230, 135, '1x135MW')] },
      { gs: 'GS20', name: 'KPT', kv: 230, plants: [p('Kamchay (KCH)', ['P16'], 'Hydro', 230, 194.1, '3x60 + 1x4 + 10.1MW', null, 'sld')] },
      { gs: 'GS52', name: 'KKP', kv: 230, plants: [p('Stung Meteuk', ['P21'], 'Hydro', 230, 110, '2x26.5 + 2x28.5MW', null, 'sld'), p('ATAY', ['P17'], 'Hydro', 230, 240), p('KYSR', ['P41'], 'Biomass', 22, 0)] },
      { gs: 'GS25', name: 'TTY', kv: 230, plants: [p('TATAY', ['P19'], 'Hydro', 230, 246, '3x82MW', null, 'sld'), p('LSRC', ['P18'], 'Hydro', 230, 338, '2x103 + 2x66MW', null, 'sld')] },
      { gs: 'GS82', name: 'AUR', kv: 230, plants: [p('Upper Tatay', ['P22'], 'Hydro', 230, 150, '2x75MW', null, 'sld')] },
      { gs: 'GS13', name: 'KSP', kv: 115, plants: [p('KIRI. I', ['P14'], 'Hydro', 115, 12), p('KIRI. III', ['P15'], 'Hydro', 115, 18), p('KPSP', ['P23'], 'Hydro', 22, 0), p('SNTR (KPS-60MW)', ['P44'], 'Solar', 115, 60), p('SNTR (KPS-20MW)', ['P45'], 'Solar', 115, 20), p('PP Sugar', ['P39'], 'Biomass', 22, 0)] },
    ] },
    { id: 'nw', km: 'ពាយ័ព្យ · បាត់ដំបង ពោធិ៍សាត់ កំពង់ឆ្នាំង', en: 'North-west · Battambang, Pursat, Kampong Chhnang', st: [
      { gs: 'GS14', name: 'BMC', kv: 115, plants: [p('Thailand (ARA)', [], 'Import', 115, 0, '', null, 'sld')] },
      { gs: 'GS76', name: 'TPS', kv: 230, plants: [p('ODMPI (Han Seng)', ['P33'], 'Coal', 230, 265, '', { cond: 'ACSR 2x630 sq.mm 33.9km (GS31–GS94) + ACSR 1x630 sq.mm 100.29km (GS94–GS76)', km: 134.65, rating: '883 MW/Line' }, 'sld')] },
      { gs: 'GS15', name: 'BTB-CPG', kv: 115, plants: [p('Risen (BTB-60MW)', ['P53'], 'Solar', 115, 60), p('Enegreen (BTB-100MW)', ['P61'], 'Solar', 115, 100, '100 + 27MW'), p('Ray Power (BTC-30MW)', ['P52'], 'Solar', 115, 30), p('IED-Invest', ['P40'], 'Biomass', 22, 0.5, '', null, 'sld')] },
      { gs: 'GS49', name: 'SAS', kv: 115, plants: [p('SNTB (PST-150MW)', ['P56'], 'Solar', 115, 150, '', null, 'sld'), p('SNTS (PST-60MW)', ['P48'], 'Solar', 115, 60, '', null, 'sld'), p('SNTI (PST-30MW)', ['P47'], 'Solar', 115, 30, '', null, 'sld')] },
      { gs: 'GS21', name: 'PST', kv: 115, plants: [p('SNTZ (PST-10MW)', ['P59'], 'Solar', 115, 10), p('Minebea (PST-20MW)', ['P62'], 'Solar', 115, 20), p('Minebea (PST-30MW)', ['P63'], 'Solar', 115, 30)] },
      { gs: 'GS83', name: 'CHT', kv: 230, plants: [p('Schneitec Jupiter (PST-350MW)', ['P64'], 'Solar', 230, 350, '', null, 'sld')] },
      { gs: 'GS73', name: 'KRK', kv: 115, plants: [p('SNTO (KCN-100MW)', ['P49'], 'Solar', 115, 100, '', null, 'sld'), p('SNTO (KCN-50MW)', ['P50'], 'Solar', 115, 50, '', null, 'sld'), p('SNTS (KCN-60MW)', ['P46'], 'Solar', 115, 60), p('Schneitec BESS', ['P65'], 'BESS', 115, 0)] },
      { gs: 'GS68', name: 'TPH', kv: 230, plants: [p('Bayan Energy (KCN-300MW)', ['P58'], 'Solar', 230, 300, '', null, 'sld'), p('SNTD (KCN-60MW)', ['P51'], 'Solar', 115, 60, '+ ESS', null, 'sld'), p('Dynamic Fusion (KCN-30MW)', ['P57'], 'Solar', 115, 30, '+ ESS', null, 'sld'), p('Prime Road (KCN-60MW)', ['P55'], 'Solar', 115, 60, '', null, 'sld'), p('Schneitec BESS', ['P66'], 'BESS', 115, 0)] },
    ] },
    { id: 'ne', km: 'ឦសាន · ស្ទឹងត្រែង ព្រះវិហារ រតនគិរី · ឡាវ', en: 'North-east · Stung Treng, Preah Vihear, Ratanakiri · Laos', st: [
      { gs: 'GS37', name: 'STR', kv: 230, plants: [p('LSS2 (Lower Sesan 2)', ['P20'], 'Hydro', 230, 400, '8x50MW', { cond: '[HLSS2] ACSR 2x400 sq.mm', km: 25.088, rating: '688 MW/Line' }, 'sld'),
        p('Laos (Don Sahong)', ['P11'], 'Import', 230, 325, '5x65MW · DSPC', null, 'sld'), p('Laos (Atapeu 1)', ['P12'], 'Import', 230, 0), p('Nam Phak Hybrid', ['P13'], 'Import', 230, 168, '2x80 + 1x8MW · NPPC', null, 'sld')] },
      { gs: 'GS36', name: 'PVH', kv: 115, plants: [p('Laos (Preah Vihear)', ['P09'], 'Import', 115, 0, 'BH', null, 'sld'), p('Laos (22kV)', ['P10'], 'Import', 22, 0)] },
      { gs: 'GS44', name: 'RTK', kv: 115, plants: [p('SEK SORK', ['P24'], 'Hydro', 22, 13.1, '2x6.3 + 1x0.5MW')] },
      { gs: 'GS63', name: 'STG', kv: 115, plants: [p('GTS', ['P36'], 'Fuel', 22, 5, '', null, 'sld')] },
    ] },
    { id: 'se', km: 'អាគ្នេយ៍ · ស្វាយរៀង តាកែវ · វៀតណាម', en: 'South-east · Svay Rieng, Takeo · Vietnam', st: [
      { gs: 'CHD', name: 'CHD', kv: 230, plants: [p('Vietnam (230kV)', ['P07'], 'Import', 230, 0, '', null, 'sld'), p('Vietnam (22/35kV)', ['P08'], 'Import', 22, 0)] },
      { gs: 'GS66', name: 'BVT', kv: 115, plants: [p('Prime Solar (Tai Seng) 5MW', ['P43'], 'Solar', 22, 5, '', null, 'sld'), p('Schneitec Fundamental', ['P42'], 'Solar', 115, 20, '', null, 'sld'), p('GSV (Bavet-20MW)', ['P54'], 'Solar', 115, 20, '', null, 'sld')] },
      { gs: 'GS39', name: 'SVA', kv: 115, plants: [p('Schneitec Vibrant (SVR-60MW)', ['P60'], 'Solar', 115, 60, '+ BESS 12MWh')] },
      { gs: 'GS18', name: 'TKO', kv: 115, plants: [p('EDC-CHMC BESS', ['P69'], 'BESS', 115, 0)] },
    ] },
  ];

  /* ── layout ── */
  const ROW_H = 330, X0 = 70, GAP = 46, PW = 104, MAXW = 1480;   /* a region wider than MAXW continues on a new row */
  function layout(m) {
    const rows = [];
    let y = 20, width = 0;
    REGIONS.forEach(r => {
      /* split the region's substations into rows of at most MAXW */
      const lines = [[]];
      let w = X0 + 40;
      r.st.forEach(s => {
        const bw = Math.max(150, s.plants.length * PW);
        if (lines[lines.length - 1].length && w + bw > MAXW) { lines.push([]); w = X0 + 40; }
        lines[lines.length - 1].push(s); w += bw + GAP;
      });
      lines.forEach((part, li) => {
      let x = X0 + 40;
      const st = part.map(s => {
        const n = s.plants.length, bw = Math.max(150, n * PW);
        const plants = s.plants.map((pl, i) => {
          const mwh = pl.ids.reduce((a, id) => { const row = GenReport.find(id); const v = row ? GenReport.value(row, m) : null; return v === null || v === undefined ? a : (a || 0) + v; }, null);
          return Object.assign({}, pl, { x: x + (bw - n * PW) / 2 + PW / 2 + i * PW, mwh: mwh === null ? null : mwh / 1e3 });
        });
        const box = { s, x, bw, cx: x + bw / 2, plants, mwh: plants.reduce((a, q) => a + Math.max(0, q.mwh || 0), 0) };
        x += bw + GAP;
        return box;
      });
      width = Math.max(width, x);
      rows.push({ r, cont: li > 0, y, trunk: y + 52, bus: y + 140, plant: y + 238, end: x - GAP + 10, st });
      y += ROW_H;
      });
    });
    return { rows, W: width + 30, H: y };
  }

  /* ── drawing ── */
  const esc = s => UI.esc(String(s));
  const fmt = v => v === null ? '—' : UI.num(v, v >= 100 ? 0 : 1);
  function breaker(x, y, kv) { return `<rect class="gg-cb" x="${x - 5}" y="${y - 5}" width="10" height="10" style="stroke:${KV[kv]}"/>`; }
  function symbol(pl, y) {
    const c = TYPE[pl.type].c;
    if (pl.type === 'Import') return `<path class="gg-sym" d="M${pl.x - 17} ${y - 14} L${pl.x + 17} ${y - 14} L${pl.x} ${y + 16} Z" style="fill:${c}22;stroke:${c}"/><text class="gg-sym-t" x="${pl.x}" y="${y - 1}" style="fill:${c}">IN</text>`;
    if (pl.type === 'BESS') return `<rect class="gg-sym" x="${pl.x - 16}" y="${y - 11}" width="32" height="22" rx="3" style="fill:${c}22;stroke:${c}"/><rect x="${pl.x + 16}" y="${y - 4}" width="3" height="8" style="fill:${c}"/><path d="M${pl.x - 9} ${y} h18 M${pl.x - 4} ${y - 5} v10" style="stroke:${c}" class="gg-bess"/>`;
    if (pl.type === 'Solar') return `<circle class="gg-sym" cx="${pl.x}" cy="${y}" r="17" style="fill:${c}22;stroke:${c}"/><g style="stroke:${c}" class="gg-sun"><circle cx="${pl.x}" cy="${y}" r="5" fill="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<line x1="${(pl.x + Math.cos(r) * 8).toFixed(1)}" y1="${(y + Math.sin(r) * 8).toFixed(1)}" x2="${(pl.x + Math.cos(r) * 11).toFixed(1)}" y2="${(y + Math.sin(r) * 11).toFixed(1)}"/>`; }).join('')}</g>`;
    return `<circle class="gg-sym" cx="${pl.x}" cy="${y}" r="17" style="fill:${c}22;stroke:${c}"/><path class="gg-tilde" d="M${pl.x - 9} ${y} q4.5 -8 9 0 t9 0" style="stroke:${c}"/>`;
  }
  function svg(m) {
    const { rows, W, H } = layout(m);
    const all = rows.flatMap(r => r.st.flatMap(b => b.plants));
    const max = Math.max(1, ...all.map(q => q.mwh || 0));
    const width = v => (v ? 1.6 + 3.4 * Math.sqrt(v / max) : 1.4);
    const dur = v => (2.6 - 1.8 * Math.sqrt(v / max)).toFixed(2) + 's';
    const flow = (d, v, kv, extra = '') => v > 0 ? `<path class="gg-flow" d="${d}" style="stroke-width:${Math.max(1.6, width(v) - .4)};animation-duration:${dur(v)}" ${extra}/>` : '';
    let out = '';
    /* national grid: left vertical trunk joining the rows */
    const top = rows[0].trunk, bottom = rows[rows.length - 1].trunk;
    out += `<g class="gg-national"><line x1="${X0}" y1="${top}" x2="${X0}" y2="${bottom}" class="gg-trunk-v"/>
      <text class="gg-nat-label" transform="translate(${X0 - 22} ${(top + bottom) / 2}) rotate(-90)">${esc(L('បណ្តាញបញ្ជូនជាតិ', 'National grid'))}</text></g>`;
    rows.forEach(row => {
      const rowMwh = row.st.reduce((a, b) => a + b.mwh, 0);
      out += `<g class="gg-row" data-region="${row.r.id}">
        <rect class="gg-band" x="${X0 + 14}" y="${row.y}" width="${W - X0 - 24}" height="${ROW_H - 22}" rx="14"/>
        <text class="gg-region" x="${X0 + 34}" y="${row.y + 26}">${esc(L(row.r.km, row.r.en))}${row.cont ? esc(L(' (ត)', ' (cont.)')) : ''}</text>
        <text class="gg-region-v" x="${W - 30}" y="${row.y + 26}" text-anchor="end">${fmt(rowMwh)} MWh</text>
        <line class="gg-trunk" x1="${X0}" y1="${row.trunk}" x2="${row.end}" y2="${row.trunk}"/>
        ${flow(`M${row.end} ${row.trunk} L${X0} ${row.trunk}`, rowMwh, 230, 'data-trunk="1"')}`;
      row.st.forEach(b => {
        const kv = b.s.kv;
        const riser = `M${b.cx} ${row.bus} L${b.cx} ${row.trunk}`;
        out += `<g class="gg-st" data-gs="${esc(b.s.gs)}">
          <path class="gg-riser" d="${riser}" style="stroke:${KV[kv]}"/>${flow(riser, b.mwh, kv)}
          ${breaker(b.cx, (row.bus + row.trunk) / 2, kv)}
          <circle class="gg-tr" cx="${b.cx}" cy="${row.trunk + 22}" r="7" style="stroke:${KV[kv]}"/><circle class="gg-tr" cx="${b.cx}" cy="${row.trunk + 31}" r="7" style="stroke:${KV[kv]}"/>
          <g class="gg-bus-hit" data-gg-gs="${esc(b.s.gs)}" tabindex="0" role="button" aria-label="${esc(b.s.name)}">
            <rect class="gg-bus" x="${b.x}" y="${row.bus - 3.5}" width="${b.bw}" height="7" rx="2" style="fill:${KV[kv]}"/>
            <rect class="gg-hit" x="${b.x}" y="${row.bus - 30}" width="${b.bw}" height="36"/>
            <text class="gg-gs" x="${b.x + 2}" y="${row.bus - 12}">${esc(b.s.name)}<tspan class="gg-gs-code" dx="6">${esc(b.s.gs !== b.s.name ? b.s.gs : '')}</tspan><tspan class="gg-gs-kv" dx="6">${kv} kV</tspan></text>
          </g>`;
        b.plants.forEach((pl, i) => {
          const d = `M${pl.x} ${row.plant - 18} L${pl.x} ${row.bus}`;
          const off = pl.mwh === null || pl.mwh <= 0;
          out += `<g class="gg-plant${off ? ' off' : ''}" data-gg-plant="${esc(b.s.gs)}|${i}" data-type="${pl.type}" tabindex="0" role="button" aria-label="${esc(pl.name)}">
            <path class="gg-line" d="${d}" style="stroke:${KV[pl.kv]};stroke-width:${width(pl.mwh || 0)}"/>${off ? '' : flow(d, pl.mwh, pl.kv)}
            <rect class="gg-hit" x="${pl.x - PW / 2 + 4}" y="${row.bus + 6}" width="${PW - 8}" height="${row.plant - row.bus + 66}"/>
            ${breaker(pl.x, (row.plant - 18 + row.bus) / 2, pl.kv)}
            ${symbol(pl, row.plant)}
            <text class="gg-name" x="${pl.x}" y="${row.plant + 34}">${esc(pl.name.length > 18 ? pl.name.slice(0, 17) + '…' : pl.name)}</text>
            <text class="gg-mw" x="${pl.x}" y="${row.plant + 48}">${pl.mw ? UI.num(pl.mw, pl.mw % 1 ? 1 : 0) + ' MW' : TYPE[pl.type].en}</text>
            <text class="gg-val" x="${pl.x}" y="${row.plant + 63}">${off ? (pl.mwh === null ? L('គ្មានទិន្នន័យ', 'No data') : '0 MWh') : fmt(pl.mwh) + ' MWh'}</text>
          </g>`;
        });
        out += '</g>';
      });
      out += '</g>';
    });
    return { html: `<svg class="gg-svg" width="100%" height="100%"><g class="gg-view">${out}</g></svg>`, W, H, rows };
  }

  /* ── card ── */
  function html(m) {
    const types = Object.keys(TYPE);
    return `<div class="card gg-card mb-md db-reveal">
      <div class="card-header"><div><div class="card-title">${UI.icon('zap')} ${L('លំហូរថាមពល · រោងចក្រ → អនុស្ថានីយ៍', 'Energy flow · plants → substations')}</div>
        <div class="card-subtitle">${L('នាយកដ្ឋានផលិតកម្ម · ថាមពលបញ្ចេញ', 'Generation Department · net dispatch')} ${UI.monthLabel(m)}</div></div>
        <div class="gg-tools">
          <button type="button" class="gg-btn" data-gg-zoom="in" title="${L('ពង្រីក', 'Zoom in')}">+</button>
          <button type="button" class="gg-btn" data-gg-zoom="out" title="${L('បង្រួម', 'Zoom out')}">−</button>
          <button type="button" class="gg-btn gg-btn-w" data-gg-zoom="fit" title="${L('មើលទាំងមូល', 'Fit')}">${L('ទាំងមូល', 'Fit')}</button>
          <button type="button" class="gg-btn gg-btn-w" data-gg-full title="${L('ពេញអេក្រង់', 'Full screen')}">⤢</button>
        </div></div>
      <div class="gg-bar">
        <div class="gg-chips">${types.map(k => `<button type="button" class="gg-chip on" data-gg-type="${k}"><i style="background:${TYPE[k].c}"></i>${L(TYPE[k].km, TYPE[k].en)}</button>`).join('')}</div>
        <div class="gg-legend">${Object.entries(KV).map(([k, c]) => `<span><i style="background:${c}"></i>${k} kV</span>`).join('')}<span><i class="gg-lg-flow"></i>${L('លំហូរ (ក្រាស់ = ថាមពលច្រើន)', 'Flow (thicker = more energy)')}</span></div>
      </div>
      <div class="gg-stage" id="gg-stage">${svg(m).html}<div class="gg-tip" hidden></div>
        <div class="gg-hint">${L('រំកិលកង់កណ្តុរ ដើម្បីពង្រីក/បង្រួម · អូសដើម្បីផ្លាស់ទី · ចុចលើខ្សែ ឬរោងចក្រ ដើម្បីមើលលម្អិត', 'Scroll to zoom · drag to move · click a line or plant for details')}</div></div>
      <div class="gg-note">${L('ទីតាំងភ្ជាប់ដែលមានសញ្ញា «ប៉ាន់ស្មាន» ត្រូវបញ្ជាក់ជាមួយនាយកដ្ឋានបញ្ជូន។', 'Connection points marked «approximate» are to be confirmed with the Transmission Department.')}</div>
    </div>`;
  }

  /* ── behaviour: zoom, pan, filter, tooltip, details ── */
  let _cleanup = null;
  function start($root, m) {
    stop();
    const stage = $root.querySelector('#gg-stage');
    if (!stage) return;
    const svgEl = stage.querySelector('svg'), view = svgEl.querySelector('.gg-view'), tip = stage.querySelector('.gg-tip');
    const { W, H, rows } = svg(m);
    let s = 1, tx = 0, ty = 0;
    const apply = () => view.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`);
    const fit = () => { const r = stage.getBoundingClientRect(); s = Math.min(r.width / W, r.height / H) * 0.98; tx = (r.width - W * s) / 2; ty = (r.height - H * s) / 2; apply(); };
    const zoomAt = (k, cx, cy) => { const ns = Math.max(0.25, Math.min(4, s * k)); tx = cx - (cx - tx) * ns / s; ty = cy - (cy - ty) * ns / s; s = ns; apply(); };
    /* open fitted to the width, from the top: readable at once; «ទាំងមូល» shows everything */
    const fitWidth = () => { const r = stage.getBoundingClientRect(); s = Math.min(1.1, r.width / W * 0.92); tx = (r.width - W * s) / 2; ty = 14; apply(); };
    fitWidth();
    const onWheel = e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); };
    stage.addEventListener('wheel', onWheel, { passive: false });
    let drag = null, moved = false;
    stage.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, tx, ty }; moved = false; });
    const onMove = e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true; stage.classList.add('dragging'); tx = drag.tx + dx; ty = drag.ty + dy; apply();
    };
    const onUp = () => { drag = null; stage.classList.remove('dragging'); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    stage.addEventListener('dblclick', e => { const r = stage.getBoundingClientRect(); zoomAt(1.6, e.clientX - r.left, e.clientY - r.top); });
    $root.querySelectorAll('[data-gg-zoom]').forEach(b => b.addEventListener('click', () => {
      const r = stage.getBoundingClientRect();
      if (b.dataset.ggZoom === 'fit') fit(); else zoomAt(b.dataset.ggZoom === 'in' ? 1.3 : 1 / 1.3, r.width / 2, r.height / 2);
    }));
    const card = stage.closest('.gg-card');
    $root.querySelector('[data-gg-full]')?.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen(); else card.requestFullscreen?.();
    });
    const onFs = () => setTimeout(fit, 60);
    document.addEventListener('fullscreenchange', onFs);
    const onResize = () => fitWidth();
    window.addEventListener('resize', onResize);

    /* type chips: dim the others */
    const off = new Set();
    $root.querySelectorAll('[data-gg-type]').forEach(c => c.addEventListener('click', () => {
      const k = c.dataset.ggType;
      off.has(k) ? off.delete(k) : off.add(k);
      c.classList.toggle('on', !off.has(k));
      svgEl.querySelectorAll('.gg-plant').forEach(g => g.classList.toggle('dim', off.has(g.dataset.type)));
    }));

    const find = key => { const [gs, i] = key.split('|'); for (const r of rows) for (const b of r.st) if (b.s.gs === gs) return { b, pl: b.plants[+i] }; return {}; };
    /* tooltip */
    svgEl.addEventListener('pointermove', e => {
      if (drag && moved) { tip.hidden = true; return; }
      const g = e.target.closest('[data-gg-plant], [data-gg-gs]');
      if (!g) { tip.hidden = true; return; }
      let t;
      if (g.dataset.ggPlant) { const { b, pl } = find(g.dataset.ggPlant); t = `<b>${esc(pl.name)}</b> → ${esc(b.s.name)} · ${pl.kv} kV<br>${pl.mwh === null ? L('គ្មានទិន្នន័យ', 'No data') : fmt(pl.mwh) + ' MWh'}`; }
      else { const b = rows.flatMap(r => r.st).find(x => x.s.gs === g.dataset.ggGs); t = `<b>${esc(b.s.name)}</b> · ${b.s.kv} kV<br>${b.plants.length} ${L('ខ្សែចូល', 'lines in')} · ${fmt(b.mwh)} MWh`; }
      const r = stage.getBoundingClientRect();
      tip.innerHTML = t; tip.hidden = false;
      tip.style.left = Math.min(r.width - 240, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
    });
    svgEl.addEventListener('pointerleave', () => { tip.hidden = true; });
    /* click: details */
    const open = g => {
      svgEl.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
      g.classList.add('sel');
      if (g.dataset.ggPlant) { const { b, pl } = find(g.dataset.ggPlant); plantDetail(b, pl, m); }
      else stationDetail(rows.flatMap(r => r.st).find(x => x.s.gs === g.dataset.ggGs), m);
    };
    svgEl.addEventListener('click', e => { if (moved) return; const g = e.target.closest('[data-gg-plant], [data-gg-gs]'); if (g) open(g); });
    svgEl.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest('[data-gg-plant], [data-gg-gs]'); if (g) { e.preventDefault(); open(g); } });

    _cleanup = () => {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize); document.removeEventListener('fullscreenchange', onFs);
    };
  }
  function stop() { if (_cleanup) { _cleanup(); _cleanup = null; } }

  /* ── details ── */
  const srcBadge = pl => pl.src === 'sld' ? `<span class="badge badge-success">${L('ពីប្លង់ SLD', 'From the SLD')}</span>` : `<span class="badge badge-warning">${L('ប៉ាន់ស្មាន', 'Approximate')}</span>`;
  function plantDetail(b, pl, m) {
    const rowsR = pl.ids.map(id => GenReport.find(id)).filter(Boolean);
    const months = DataService.yearMonths(m).filter(x => x <= m);
    const ytd = rowsR.reduce((a, r) => a + months.reduce((k, x) => k + (GenReport.value(r, x) || 0), 0), 0) / 1e3;
    const plan = m.slice(0, 4) === '2026' ? rowsR.reduce((a, r) => a + (+r.plan || 0), 0) / 1e3 : 0;
    const hours = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate() * 24;
    const cf = pl.mw && pl.mwh > 0 ? pl.mwh / (pl.mw * hours) * 100 : null;
    const meters = rowsR.flatMap(r => GenMeter.byPlant ? GenMeter.byPlant(r.id) : []);
    const mt = meters.length ? L(meters.length + ' គ្រឿង · Main ' + meters.filter(x => x.role === 'Main').length + ' · Backup ' + meters.filter(x => x.role === 'Backup').length,
      meters.length + ' meters · Main ' + meters.filter(x => x.role === 'Main').length + ' · Backup ' + meters.filter(x => x.role === 'Backup').length) : L('មិនទាន់ភ្ជាប់នាឡិកាស្ទង់ក្នុង ELMS', 'No meter mapped in ELMS yet');
    const meterTable = meters.length ? `<table class="data-table"><thead><tr><th>${L('ខ្សែ', 'Line')}</th><th>${L('តួនាទី', 'Role')}</th><th>${L('លេខសេរី', 'Serial')}</th><th>${L('ម៉ាក · ម៉ូដែល', 'Brand · model')}</th></tr></thead><tbody>${
      meters.map(x => `<tr><td>${esc(x.line || '—')}</td><td>${esc(x.role || '—')}</td><td class="num">${esc(x.serial)}</td><td>${esc([x.brand, x.model].filter(Boolean).join(' · '))}</td></tr>`).join('')}</tbody></table>` : '';
    /* energy-out formula of the plant (System Configuration › Formulas), e.g. LS.II from the Minutes of Meeting EDC–HPLSS2 */
    const fx = typeof GenFormula !== 'undefined' ? rowsR.map(r => GenFormula.current(r.id)).find(Boolean) : null;
    const line = pl.line;
    UI.detailModal({
      id: esc(pl.name) + ' → ' + esc(b.s.name),
      badge: `<span class="badge" style="background:${TYPE[pl.type].c}22;color:${TYPE[pl.type].c}">${esc(L(TYPE[pl.type].km, TYPE[pl.type].en))}</span> ${srcBadge(pl)}`,
      sub: esc(`${b.s.name}${b.s.gs !== b.s.name ? ' (' + b.s.gs + ')' : ''} · ${pl.kv} kV · ${UI.monthLabel(m)}`),
      kpis: [
        { label: L('ថាមពលបញ្ចេញខែនេះ', 'Dispatch this month'), value: pl.mwh === null ? L('គ្មានទិន្នន័យ', 'No data') : fmt(pl.mwh) + ' MWh' },
        { label: L('សរុបពីដើមឆ្នាំ', 'Year to date'), value: fmt(ytd) + ' MWh' },
        { label: L('ធៀបផែនការឆ្នាំ', 'Of the annual plan'), value: plan ? UI.num(ytd / plan * 100, 1) + '%' : '—' },
        { label: L('កត្តាសមត្ថភាព', 'Capacity factor'), value: cf === null ? '—' : UI.num(cf, 1) + '%' },
      ],
      fields: [
        [L('ភ្ជាប់ទៅអនុស្ថានីយ៍', 'Connected to'), `${b.s.name}${b.s.gs !== b.s.name ? ' · ' + b.s.gs : ''}`],
        [L('តង់ស្យុងខ្សែ', 'Line voltage'), pl.kv + ' kV'],
        [L('ខ្សែចម្លង', 'Conductor'), line ? line.cond : L('មិនទាន់មានក្នុង ELMS', 'Not in ELMS yet')],
        [L('ប្រវែងខ្សែ', 'Line length'), line && line.km ? UI.num(line.km, 2) + ' km' : '—'],
        [L('សមត្ថភាពខ្សែ', 'Line rating'), line ? line.rating : '—'],
        [L('ទំហំរោងចក្រ', 'Plant size'), pl.mw ? UI.num(pl.mw, pl.mw % 1 ? 1 : 0) + ' MW' + (pl.units ? ' · ' + pl.units : '') : (pl.units || '—')],
        [L('នាឡិកាស្ទង់ (Main / Backup)', 'Meters (Main / Backup)'), mt],
        ...(fx ? [[L('រូបមន្តថាមពលចេញ', 'Energy-out formula'), esc(L('ថាមពលចេញ', 'Energy out') + ' = ' + GenFormula.expr(fx.terms)) + (fx.ref && fx.ref !== '—' ? ' · ' + esc(fx.ref) : '')]] : []),
      ],
      sections: meterTable ? [{ title: L('នាឡិកាស្ទង់តាមឯកសារនាយកដ្ឋានផលិតកម្ម', 'Meters from the Generation Department document'), html: meterTable }] : [],
    });
  }
  function stationDetail(b, m) {
    const rowsH = b.plants.map(pl => `<tr><td>${esc(pl.name)}</td><td>${pl.kv} kV</td><td class="ta-r num">${pl.mw ? UI.num(pl.mw, pl.mw % 1 ? 1 : 0) : '—'}</td><td class="ta-r num">${pl.mwh === null ? '—' : fmt(pl.mwh)}</td></tr>`).join('');
    UI.detailModal({
      id: esc(b.s.name) + (b.s.gs !== b.s.name ? ' · ' + esc(b.s.gs) : ''),
      sub: esc(`${b.s.kv} kV · ${UI.monthLabel(m)}`),
      kpis: [
        { label: L('ថាមពលចូលពីរោងចក្រ', 'Energy in from plants'), value: fmt(b.mwh) + ' MWh' },
        { label: L('ខ្សែចូល', 'Lines in'), value: String(b.plants.length) },
        { label: L('ទំហំសរុប', 'Total size'), value: UI.num(b.plants.reduce((a, q) => a + (q.mw || 0), 0), 1) + ' MW' },
      ],
      sections: [{ title: L('ខ្សែពីរោងចក្រ', 'Lines from plants'), html: `<table class="data-table"><thead><tr><th>${L('រោងចក្រ', 'Plant')}</th><th>kV</th><th class="ta-r">MW</th><th class="ta-r">MWh</th></tr></thead><tbody>${rowsH}</tbody></table>` }],
    });
  }

  return { html, start, stop, REGIONS, TYPE };
})();
