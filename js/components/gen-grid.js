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

  /* ── model: the national grid of the Transmission map (TrnGridDoc), with each plant under its GS ── */
  const S = 1.6;   /* «ប្លង់បណ្តាញជាតិ(GS).pdf» is A3 in points: drawn 1.6 times larger, as on the Transmission map */
  const IMP = '#A855F7';
  /* the report month shown: the chosen month, or the last month of the monthly report before it (Sep 2026) */
  const docMonth = m => { const ms = (typeof GenReport !== 'undefined' && GenReport.MONTHS) || []; return ms.includes(m) ? m : ms.filter(x => x <= m).pop() || m; };
  function model(m) {
    const dm = docMonth(m);
    const D = typeof TrnGridDoc !== 'undefined' ? TrnGridDoc : { NODES: [], EDGES: [], W: 1190, H: 842 };
    const nodes = D.NODES.map(([code, ab, name, x, y, imp]) => ({ code, ab, name, x: x * S, y: y * S, imp: !!imp, kv: 0, deg: 0 }));
    const by = Object.fromEntries(nodes.map(n => [n.code, n]));
    const nodeOf = gs => by[gs] || nodes.find(n => n.ab === gs);
    const edges = D.EDGES.filter(([a, c]) => by[a] && by[c]).map(([a, c, kv]) => { by[a].deg++; by[c].deg++; by[a].kv = Math.max(by[a].kv, kv); by[c].kv = Math.max(by[c].kv, kv); return { a, c, kv }; });
    const val = id => { const row = GenReport.find(id); const v = row ? GenReport.value(row, dm) : null; return v === null || v === undefined ? null : v; };
    const boxes = [], offMap = [];
    REGIONS.forEach(r => r.st.forEach(s => {
      const n = nodeOf(s.gs);
      const plants = s.plants.map(pl => { const v = pl.ids.reduce((a, id) => { const x = val(id); return x === null ? a : (a || 0) + x; }, null); return Object.assign({}, pl, { mwh: v === null ? null : v / 1e3 }); });
      const box = { s, n, plants, mwh: plants.reduce((a, q) => a + Math.max(0, q.mwh || 0), 0) };
      (n ? boxes : offMap).push(box);
      if (n) { n.kv = n.kv || s.kv; n.box = box; }
    }));
    nodes.forEach(n => { if (n.imp) n.kv = n.kv || 115; });
    return { dm, nodes, edges, by, boxes, offMap, W: D.W * S, H: D.H * S };
  }

  /* ── the generation process, figures of the monthly report only ── */
  function process(m) {
    const dm = docMonth(m);
    const ge = DataService.genEnergy(dm).filter(r => !r.agg);
    const isImp = r => r.type === 't_import';
    const sum = list => list.reduce((a, r) => a + (r.phys || 0), 0) / 1e3;
    const edc = GenReport.rows().filter(r => r.src === 'EDC');
    const F = edc.map(p => { try { return GenForms.figures(p, dm); } catch (e) { return null; } }).filter(Boolean);
    const grossYtd = F.some(f => f.grossYtd != null) ? F.reduce((a, f) => a + (+f.grossYtd || 0), 0) / 1e3 : null;
    const ran = F.filter(f => +f.hours > 0).length;
    const meters = typeof GenMeter !== 'undefined' ? GenMeter.list() : [];
    const withVal = ge.filter(r => r.phys != null).length;
    return { dm, steps: [
      { k: 'src', t: L('ប្រភព', 'Sources'), v: String(ge.length), u: L('ប្រភព', 'sources'),
        sub: `EDC ${ge.filter(r => r.owner === 'EDC').length} · IPPs ${ge.filter(r => r.owner !== 'EDC' && !isImp(r)).length} · ${L('នាំចូល', 'Imports')} ${ge.filter(isImp).length}` },
      { k: 'gross', t: L('ផលិតសរុប (EDC)', 'Gross generation (EDC)'), v: grossYtd === null ? '-' : fmt(grossYtd), u: grossYtd === null ? '' : 'MWh',
        sub: L(`ពីដើមឆ្នាំ · Tab 1 · ដំណើរការខែនេះ ${ran} រោងចក្រ`, `year to date · Tab 1 · ${ran} plants ran this month`) },
      { k: 'meter', t: L('នាឡិកាស្ទង់ Main / Backup', 'Meters Main / Backup'), v: UI.num(meters.length), u: L('គ្រឿង', 'meters'),
        sub: `Main ${meters.filter(x => x.role === 'Main').length} · Backup ${meters.filter(x => x.role === 'Backup').length}${(n => n ? ' · ' + L('មិនទាន់កំណត់ ', 'not set ') + n : '')(meters.filter(x => x.role !== 'Main' && x.role !== 'Backup').length)} · ${L('បញ្ចូលដោយដៃ', 'read by hand')}` },
      { k: 'net', t: L('ថាមពលបញ្ចេញសុទ្ធ', 'Net dispatch'), v: fmt(sum(ge)), u: 'MWh', sub: L(`Tab 2 · មានតួលេខ ${withVal} / ${ge.length}`, `Tab 2 · ${withVal} / ${ge.length} with a figure`), main: true },
      { k: 'grid', t: L('ប្រគល់នៅ GS', 'Delivered at the GS'), v: fmt(sum(ge.filter(r => !isImp(r)))), u: 'MWh',
        sub: L(`រោងចក្រក្នុងស្រុក · នាំចូល ${fmt(sum(ge.filter(isImp)))} MWh`, `domestic plants · imports ${fmt(sum(ge.filter(isImp)))} MWh`) },
    ] };
  }
  function processHtml(m) {
    const P = process(m);
    return `<div class="gp-strip" role="list">${P.steps.map((x, i) => `${i ? `<span class="gp-arrow" aria-hidden="true">→</span>` : ''}<div class="gp-step${x.main ? ' main' : ''}${x.none ? ' none' : ''}" role="listitem">
      <div class="gp-t"><span class="gp-n">${i + 1}</span>${x.t}</div><div class="gp-v">${x.v}${x.u ? ` <small>${x.u}</small>` : ''}</div><div class="gp-s">${x.sub}</div></div>`).join('')}</div>`;
  }

  /* ── drawing ── */
  const esc = s => UI.esc(String(s ?? ''));
  const fmt = v => v == null ? '—' : UI.num(v, v >= 100 ? 0 : 1);
  const STATUS = { has: '#10B981', none: '#94A3B8' };
  function svg(m, mode) {
    const g = model(m);
    const all = g.boxes.flatMap(b => b.plants);
    const max = Math.max(1, ...all.map(q => q.mwh || 0));
    const rad = v => 5 + 9 * Math.sqrt(Math.max(0, v || 0) / max);
    const wid = v => 1 + 3.2 * Math.sqrt(Math.max(0, v || 0) / max);
    const dur = v => (2.8 - 1.8 * Math.sqrt(Math.min(1, (v || 0) / max))).toFixed(2) + 's';
    /* the national grid as a quiet grey background, so the delivery GS read as one network:
       no kV colours, no figures, not clickable; the GS without a plant are small grey points */
    let out = '<g class="gp-grid" aria-hidden="true">';
    g.edges.forEach(e => { const a = g.by[e.a], c = g.by[e.c]; out += `<path class="gp-edge" d="M${a.x} ${a.y} L${c.x} ${a.y} L${c.x} ${c.y}"/>`; });
    g.nodes.filter(n => !n.box).forEach(n => { out += `<circle class="gp-node" cx="${n.x}" cy="${n.y}" r="2.6"/><text class="gp-node-lab" x="${n.x}" y="${n.y - 6}">${esc(n.imp ? n.name.split(' (')[0] : (n.ab || n.code))}</text>`; });
    out += '</g>';
    /* plants: a fan under their GS, each with its own line and flow up into the busbar */
    g.boxes.forEach(b => {
      const n = b.n, k = b.plants.length, step = 30, y0 = n.y + 44;
      b.plants.forEach((pl, i) => {
        const px = n.x + (i - (k - 1) / 2) * step, py = y0 + (k > 4 && i % 2 ? 26 : 0);
        pl.px = px; pl.py = py;
        const has = pl.mwh !== null, c = mode === 'data' ? (has ? STATUS.has : STATUS.none) : TYPE[pl.type].c, r = rad(pl.mwh);
        const d = `M${px} ${py - r} L${px} ${n.y + 18} L${n.x} ${n.y + 18} L${n.x} ${n.y + 3}`;
        out += `<g class="gg-plant${has && pl.mwh > 0 ? '' : ' off'}" data-gg-plant="${esc(b.s.gs)}|${i}" data-type="${pl.type}" data-srch-item="${esc(pl.name + ' ' + b.s.name + ' ' + b.s.gs)}" tabindex="0" role="button" aria-label="${esc(pl.name)}">
          <path class="gg-line" d="${d}" style="stroke:${c};stroke-width:${wid(pl.mwh).toFixed(2)}"/>
          ${pl.mwh > 0 ? `<path class="gg-flow" d="${d}" style="stroke-width:${Math.max(1.2, wid(pl.mwh) - .4).toFixed(2)};animation-duration:${dur(pl.mwh)}"/>` : ''}
          ${pl.type === 'Import' ? `<path class="gg-sym" d="M${px - r - 3} ${py - r} L${px + r + 3} ${py - r} L${px} ${py + r + 2} Z" style="fill:${c}22;stroke:${c}"/>`
            : pl.type === 'BESS' ? `<rect class="gg-sym" x="${px - r - 2}" y="${py - r + 2}" width="${2 * r + 4}" height="${2 * r - 4}" rx="2" style="fill:${c}22;stroke:${c}"/>`
            : `<circle class="gg-sym" cx="${px}" cy="${py}" r="${r.toFixed(1)}" style="fill:${c}22;stroke:${c}"/><path class="gg-tilde" d="M${px - r * .55} ${py} q${r * .27} ${-r * .5} ${r * .55} 0 t${r * .55} 0" style="stroke:${c}"/>`}
          <text class="gp-name" x="${px}" y="${py + r + 10}">${esc(pl.name.length > 14 ? pl.name.slice(0, 13) + '…' : pl.name)}</text>
          <text class="gp-val" x="${px}" y="${py + r + 20}">${has ? fmt(pl.mwh) + ' MWh' : '-'}</text>
          <rect class="gg-hit" x="${px - 14}" y="${py - 16}" width="28" height="32"/></g>`;
      });
    });
    /* GS busbars and border points, as on the Transmission map */
    g.nodes.filter(n => n.box).forEach(n => {
      const gen = !!n.box, c = n.imp ? IMP : KV[n.kv] || '#94A3B8', w = 26 + Math.min(26, n.deg * 3.5);
      const lab = n.imp ? n.name.split(' (')[0] : (n.ab || n.code);
      out += `<g class="${gen ? 'gg-bus-hit' : 'gp-gs-ctx'}"${gen ? ` data-gg-gs="${esc(n.box.s.gs)}" data-srch-item="${esc(n.code + ' ' + n.name + ' ' + (n.ab || ''))}" tabindex="0" role="button" aria-label="${esc(n.name)}"` : ''}>` +
        (n.imp ? `<path class="gg-sym" d="M${n.x - 13} ${n.y - 10} L${n.x + 13} ${n.y - 10} L${n.x} ${n.y + 13} Z" style="fill:${IMP}22;stroke:${IMP}"/>`
          : `<rect class="gg-bus" x="${n.x - w / 2}" y="${n.y - 3}" width="${w}" height="6" rx="2" style="fill:${c}"/>`) +
        (gen ? `<rect class="gg-hit" x="${n.x - 30}" y="${n.y - 24}" width="60" height="32"/>` : '') +
        `<text class="gg-gs${gen ? '' : ' gp-ctx'}" x="${n.x}" y="${n.y - (n.imp ? 14 : 9)}" text-anchor="middle">${esc(lab)}</text></g>`;
    });
    return { html: `<svg class="gg-svg" width="100%" height="100%"><g class="gg-view">${out}</g></svg>`, g, W: g.W, H: g.H };
  }

  /* ── card: the interface of the Transmission map ── */
  let _mode = 'type';
  function legend(mode) {
    return mode === 'data'
      ? `<span><i style="background:${STATUS.has}"></i>${L('មានតួលេខក្នុងរបាយការណ៍', 'Figure in the report')}</span><span><i style="background:${STATUS.none}"></i>${L('«-» ក្នុងរបាយការណ៍', '«-» in the report')}</span><span><i class="gg-lg-flow"></i>${L('លំហូរ (ក្រាស់ = ថាមពលច្រើន)', 'Flow (thicker = more energy)')}</span>`
      : `<span><i class="gg-lg-flow"></i>${L('លំហូរ (ក្រាស់ = ថាមពលច្រើន)', 'Flow (thicker = more energy)')}</span>`;
  }
  function html(m) {
    const types = Object.keys(TYPE), g = model(m), dm = g.dm;
    const nPl = g.boxes.reduce((a, b) => a + b.plants.length, 0);
    return `<div class="card gg-card mb-md db-reveal">
      <div class="card-header"><div><div class="card-title">${UI.icon('zap')} ${L('ដំណើរការផលិតថាមពល · រោងចក្រ → ចំណុចប្រគល់ GS', 'Generation process · plants → GS delivery points')}</div>
        <div class="card-subtitle">${L(`${nPl} រោងចក្រ និងប្រភពនាំចូល · ${g.boxes.length} GS ទទួល`, `${nPl} plants and import points · ${g.boxes.length} receiving GS`)} · ${UI.monthLabel(dm)}${dm !== m ? ` <span class="badge badge-neutral">${L('ខែចុងក្រោយក្នុងរបាយការណ៍', 'last month in the report')}</span>` : ''}</div></div>
        <div class="gg-tools">
          <input class="form-input gg-q" id="gg-q" type="search" placeholder="${L('រករោងចក្រ ឬ GS…', 'Find a plant or GS…')}" aria-label="${L('រករោងចក្រ ឬ GS', 'Find a plant or GS')}">
          <button type="button" class="gg-btn" data-gg-zoom="in" title="${L('ពង្រីក', 'Zoom in')}">+</button>
          <button type="button" class="gg-btn" data-gg-zoom="out" title="${L('បង្រួម', 'Zoom out')}">−</button>
          <button type="button" class="gg-btn gg-btn-w" data-gg-zoom="fit" title="${L('មើលទាំងមូល', 'Fit')}">${L('ទាំងមូល', 'Fit')}</button>
          <button type="button" class="gg-btn gg-btn-w" data-gg-full title="${L('ពេញអេក្រង់', 'Full screen')}">⤢</button>
        </div></div>
      ${processHtml(m)}
      <div class="gg-bar">
        <div class="gg-chips">${types.map(k => `<button type="button" class="gg-chip on" data-gg-type="${k}"><i style="background:${TYPE[k].c}"></i>${L(TYPE[k].km, TYPE[k].en)}</button>`).join('')}
          <span class="gg-sep"></span>
          <button type="button" class="gg-chip${_mode === 'type' ? ' on' : ''}" data-gg-mode="type">${L('ពណ៌តាមប្រភេទ', 'Colour by type')}</button>
          <button type="button" class="gg-chip${_mode === 'data' ? ' on' : ''}" data-gg-mode="data">${L('ពណ៌តាមទិន្នន័យ', 'Colour by data')}</button></div>
        <div class="gg-legend" id="gg-legend">${legend(_mode)}</div>
      </div>
      <div class="gg-stage" id="gg-stage">${svg(m, _mode).html}<div class="gg-tip" hidden></div>
        <div class="gg-hint">${L('រំកិលកង់កណ្តុរ ដើម្បីពង្រីក/បង្រួម · អូសដើម្បីផ្លាស់ទី · ចុចលើរោងចក្រ ឬ GS ដើម្បីមើលលម្អិត', 'Scroll to zoom · drag to move · click a plant or GS for details')}</div></div>
      <div class="gg-note">${L('ថាមពលតាមរបាយការណ៍ផលិតកម្មប្រចាំខែ (Tab 1, Tab 2) · នាឡិកាស្ទង់តាមបញ្ជីនាឡិកាស្ទង់ផលិតកម្ម · ខ្សែពណ៌ប្រផេះ = បណ្តាញជាតិ (ផ្ទៃខាងក្រោយ មិនមែនទិន្នន័យផលិតកម្ម)', 'Energy from the monthly generation report (Tab 1, Tab 2) · meters from the generation meter list · grey lines = the national grid (background, not generation data)')}${g.offMap.length ? ' · ' + L('មិនមានលើប្លង់៖ ', 'not on the plan: ') + esc(g.offMap.map(b => b.s.name).join(', ')) : ''}</div>
    </div>`;
  }

  /* ── behaviour: zoom, pan, filter, colour mode, search, tooltip, details ── */
  let _cleanup = null;
  function start($root, m) {
    stop();
    const stage = $root.querySelector('#gg-stage');
    if (!stage) return;
    let svgEl = stage.querySelector('svg'), view = svgEl.querySelector('.gg-view');
    const tip = stage.querySelector('.gg-tip');
    let cur = svg(m, _mode), g = cur.g;
    let s = 1, tx = 0, ty = 0;
    const apply = () => { view.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})`); svgEl.classList.toggle('gp-zoomed', s >= 1.3); };
    /* full width, from the top, as the Transmission map */
    const fit = () => {
      const r = stage.getBoundingClientRect();
      let bb = { x: 0, y: 0, width: cur.W, height: cur.H };
      try { const b = view.getBBox(); if (b.width) bb = b; } catch (e) { /* not rendered yet */ }
      s = Math.min(r.width / bb.width, r.height / bb.height) || 1; tx = (r.width - bb.width * s) / 2 - bb.x * s; ty = (r.height - bb.height * s) / 2 - bb.y * s; apply();
    };
    const zoomAt = (k, cx, cy) => { const ns = Math.max(0.3, Math.min(6, s * k)); tx = cx - (cx - tx) * ns / s; ty = cy - (cy - ty) * ns / s; s = ns; apply(); };
    fit();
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
    $root.querySelector('[data-gg-full]')?.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else card.requestFullscreen?.(); });
    const onFs = () => setTimeout(fit, 60);
    document.addEventListener('fullscreenchange', onFs);
    const onResize = () => fit();
    window.addEventListener('resize', onResize);

    /* type chips dim the other types; colour mode redraws */
    const off = new Set();
    const dimAll = () => svgEl.querySelectorAll('.gg-plant').forEach(x => x.classList.toggle('dim', off.has(x.dataset.type)));
    $root.querySelectorAll('[data-gg-type]').forEach(c => c.addEventListener('click', () => {
      const k = c.dataset.ggType; off.has(k) ? off.delete(k) : off.add(k); c.classList.toggle('on', !off.has(k)); dimAll();
    }));
    $root.querySelectorAll('[data-gg-mode]').forEach(c => c.addEventListener('click', () => {
      _mode = c.dataset.ggMode;
      $root.querySelectorAll('[data-gg-mode]').forEach(x => x.classList.toggle('on', x === c));
      const lg = $root.querySelector('#gg-legend'); if (lg) lg.innerHTML = legend(_mode);
      cur = svg(m, _mode); g = cur.g;
      const keep = view.getAttribute('transform');
      svgEl.outerHTML = cur.html; svgEl = stage.querySelector('svg'); view = svgEl.querySelector('.gg-view'); view.setAttribute('transform', keep || '');
      apply(); dimAll(); bindSvg();
    }));
    /* search: highlight the plant or GS and bring it to the centre */
    const q = $root.querySelector('#gg-q');
    if (q) q.addEventListener('input', () => {
      const t = q.value.trim().toLowerCase();
      svgEl.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
      if (!t) return;
      const hit = [...svgEl.querySelectorAll('[data-srch-item]')].find(x => x.dataset.srchItem.toLowerCase().includes(t));
      if (!hit) return;
      hit.classList.add('sel');
      const bb = hit.getBBox(), r = stage.getBoundingClientRect();
      s = Math.max(s, 2.2); tx = r.width / 2 - (bb.x + bb.width / 2) * s; ty = r.height / 2 - (bb.y + bb.height / 2) * s; apply();
    });

    const find = key => { const [gs, i] = key.split('|'); const b = g.boxes.find(x => x.s.gs === gs); return b ? { b, pl: b.plants[+i] } : {}; };
    const station = gs => { const b = g.boxes.find(x => x.s.gs === gs); return b ? Object.assign({}, b, { s: b.s }) : null; };
    function bindSvg() {
      svgEl.addEventListener('pointermove', e => {
        if (drag && moved) { tip.hidden = true; return; }
        const el = e.target.closest('[data-gg-plant], [data-gg-gs]');
        if (!el) { tip.hidden = true; return; }
        let t;
        if (el.dataset.ggPlant) { const { b, pl } = find(el.dataset.ggPlant); t = `<b>${esc(pl.name)}</b> → ${esc(b.s.name)} · ${pl.kv} kV<br>${esc(L(TYPE[pl.type].km, TYPE[pl.type].en))}${pl.mw ? ' · ' + UI.num(pl.mw, pl.mw % 1 ? 1 : 0) + ' MW' : ''}<br>${pl.mwh === null ? L('«-» ក្នុងរបាយការណ៍', '«-» in the report') : fmt(pl.mwh) + ' MWh'}`; }
        else { const b = station(el.dataset.ggGs); t = `<b>${esc(b.s.name)}</b>${b.s.gs !== b.s.name ? ' · ' + esc(b.s.gs) : ''} · ${b.s.kv} kV<br>${b.plants.length} ${L('រោងចក្រ', 'plants')} · ${fmt(b.mwh)} MWh`; }
        const r = stage.getBoundingClientRect();
        tip.innerHTML = t; tip.hidden = false;
        tip.style.left = Math.min(r.width - 240, e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top + 14) + 'px';
      });
      svgEl.addEventListener('pointerleave', () => { tip.hidden = true; });
      const open = el => {
        svgEl.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
        el.classList.add('sel');
        if (el.dataset.ggPlant) { const { b, pl } = find(el.dataset.ggPlant); plantDetail(b, pl, g.dm); }
        else stationDetail(station(el.dataset.ggGs), g.dm);
      };
      svgEl.addEventListener('click', e => { if (moved) return; const el = e.target.closest('[data-gg-plant], [data-gg-gs]'); if (el) open(el); });
      svgEl.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const el = e.target.closest('[data-gg-plant], [data-gg-gs]'); if (el) { e.preventDefault(); open(el); } });
    }
    bindSvg();

    _cleanup = () => {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize); document.removeEventListener('fullscreenchange', onFs);
    };
  }
  function stop() { if (_cleanup) { _cleanup(); _cleanup = null; } }

  /* ── details ── */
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
    const meterTable = meters.length ? `<table class="data-table"><thead><tr><th>${L('ខ្សែ', 'Line')}</th><th>Main / Backup</th><th>${L('លេខសេរី', 'Serial')}</th><th>${L('ម៉ាក · ម៉ូដែល', 'Brand · model')}</th></tr></thead><tbody>${
      meters.map(x => `<tr><td>${esc(x.line || '—')}</td><td>${esc(x.role || '—')}</td><td class="num">${esc(x.serial)}</td><td>${esc([x.brand, x.model].filter(Boolean).join(' · '))}</td></tr>`).join('')}</tbody></table>` : '';
    /* energy-out formula of the plant (System Configuration › Formulas), e.g. LS.II from the Minutes of Meeting EDC–HPLSS2 */
    const fx = typeof GenFormula !== 'undefined' ? rowsR.map(r => GenFormula.current(r.id)).find(Boolean) : null;
    UI.detailModal({
      id: esc(pl.name) + ' → ' + esc(b.s.name),
      badge: `<span class="badge" style="background:${TYPE[pl.type].c}22;color:${TYPE[pl.type].c}">${esc(L(TYPE[pl.type].km, TYPE[pl.type].en))}</span>`,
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
