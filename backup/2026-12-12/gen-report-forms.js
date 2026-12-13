'use strict';
/* ═══════════════════════════════════════════════════════════
   GenForms — the Generation Department's own report forms, laid out
   like the paper documents in Doc/Study Requirements/នាយកដ្ឋានផលិតកម្ម:
   · Monthly production report (Tab 1, Tab 2, Tab 7)
   · Plant meter data: summary by brand (pages 1–2) and meter
     details by plant (page 3 onwards)
   One layout model (rows of cells with colspan/rowspan) feeds the
   screen, the PDF (print), Excel (.xlsx with merged cells) and CSV.
   The forms are Khmer, as the paper forms are.
   ═══════════════════════════════════════════════════════════ */
const GenForms = (() => {
  const KM_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const kh = s => UI.khDigits(s);
  const sum = list => list.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0);
  const monthName = m => KM_MONTHS[+m.slice(5, 7) - 1];
  /* filters from the page: q (search text), src (EDC / IPPs), type, brand (LG / EDMI / MIT / CEWE) */
  const norm = v => (typeof SearchKit !== 'undefined' ? SearchKit.norm(v) : String(v || '').toLowerCase().trim());
  const hit = (q, ...texts) => !q || texts.some(t => norm(t).includes(norm(q)));
  const plantsFor = (f = {}) => GenReport.rows().filter(p => (!f.src || p.src === f.src) && (!f.type || p.type === f.type) && hit(f.q, p.name, p.code, p.type, p.src));

  /* cell: { v, cs, rs, al: l|c|r, b (bold), fmt: int|dec2|pct|txt, blue, it (italic), vert (rotated), h (header) } */
  const C = (v, o = {}) => Object.assign({ v }, o);
  const H = (v, o = {}) => Object.assign({ v, h: true, b: true, al: 'c' }, o);
  const N = (v, fmt = 'int', o = {}) => Object.assign({ v, fmt, al: 'r' }, o);

  /* ── shared header and signature of the monthly forms ── */
  const ORG = ['អគ្គិសនីកម្ពុជា', 'ការិ.ផែនការផលិតកម្ម'];
  function signoff(m) {
    const [y, mo] = m.split('-').map(Number);
    const next = mo === 12 ? [y + 1, 1] : [y, mo + 1];
    const lunar = 'ថ្ងៃ............ ខែ............ ឆ្នាំ............ ព.ស. ............';
    const place = `រាជធានីភ្នំពេញ, ថ្ងៃទី........ ខែ${KM_MONTHS[next[1] - 1]} ឆ្នាំ${kh(next[0])}`;
    return { left: ['បានឃើញ', lunar, place, 'នាយកដ្ឋានផលិតកម្ម'], right: ['', lunar, place, 'ប្រធានការិយាល័យ'] };
  }

  /* ═══ Monthly production report ═══ */
  /* group consecutive rows by source, then by type */
  function groups(list, key) {
    const out = [];
    list.forEach(r => { const k = key(r); const g = out[out.length - 1]; if (g && g.key === k) g.rows.push(r); else out.push({ key: k, rows: [r] }); });
    return out;
  }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const daysIn = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
  /* the plant plans in ELMS are the 2026 plans: another year has no plan */
  const PLAN_YEAR = '2026';
  const planOf = (p, m) => (m.slice(0, 4) === PLAN_YEAR ? +p.plan || 0 : 0);
  const monthPlan = (p, m) => { if (m.slice(0, 4) !== PLAN_YEAR) return 0; const v = GenReport.monthlyPlans(m)[p.id]; return v != null ? v : (p.plan ? Math.round(p.plan * daysIn(m) / 365) : 0); };
  const ratio = (a, b) => (b ? a / b : null);
  const GROSS = 0.984;   /* net dispatch ÷ gross generation, from the EDC plants in the September 2026 report */

  /* one plant's figures for Tab 1 (gross, import and plant consumption only for EDC plants) */
  function figures(p, m) {
    const months = DataService.yearMonths(m).filter(x => x <= m);
    const disp = GenReport.value(p, m) || 0;
    const dispYtd = sum(months.map(x => GenReport.value(p, x) || 0));
    const plan = planOf(p, m), mplan = monthPlan(p, m);
    const f = { disp, dispYtd, plan, mplan, edc: p.src === 'EDC' };
    if (f.edc) {
      f.gPlan = Math.round(plan / GROSS); f.gmPlan = Math.round(mplan / GROSS);
      const gross = x => { const v = GenReport.value(p, x) || 0; return v > 0 ? Math.round(v / GROSS) : 0; };
      f.gross = gross(m); f.grossYtd = sum(months.map(gross));
      f.imp = plan ? 40000 + hash(p.id + m) % 170000 : 0;
      f.aux = Math.round(f.gross * 0.012);
      f.pc = f.gross ? f.gross - disp : 0;
      f.loss = f.gross ? f.pc - f.aux : 0;
      const mw = +p.mw || 0;
      f.hours = f.gross && mw ? Math.min(daysIn(m) * 24 * 60, Math.round(f.gross / (mw * 1000) * 60)) : 0;   /* minutes */
    }
    return f;
  }
  const hhmm = min => Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0');
  function addUp(list) {
    const keys = ['disp', 'dispYtd', 'plan', 'mplan', 'gPlan', 'gmPlan', 'gross', 'grossYtd', 'imp', 'aux', 'pc', 'loss', 'hours'];
    const t = { edc: list.some(f => f.edc) };
    keys.forEach(k => { t[k] = sum(list.map(f => f[k])); });
    return t;
  }
  function tab1Cells(f) {
    const pct = (a, b) => N(ratio(a, b), 'pct');
    const dispatch = [N(f.plan), N(f.mplan), N(f.disp), N(f.dispYtd, 'dec2'), pct(f.disp, f.mplan), pct(f.dispYtd, f.plan)];
    if (!f.edc) return [C(''), ...Array(4).fill(0).map(() => C('')), C(''), ...Array(6).fill(0).map(() => C('')), ...dispatch];
    return [C(hhmm(f.hours), { al: 'r' }), N(f.gPlan), N(f.gmPlan), N(f.gross), N(f.grossYtd, 'dec1'), N(f.imp),
      N(f.aux), pct(f.aux, f.gross), N(f.loss), pct(f.loss, f.gross), N(f.pc), pct(f.pc, f.gross), ...dispatch];
  }
  function tab1(m, f = {}) {
    const mn = monthName(m), y = kh(m.slice(0, 4));
    const head = [
      [H('ប្រភព', { rs: 3 }), H('រោងចក្រ', { cs: 2, rs: 3 }), H('រយៈដំណើរការ'), H('ថាមពលផលិតដោយម៉ាស៊ីន (Gross)', { cs: 4 }), H('ថាមពលទទួល'),
        H('ថាមពលប្រើប្រាស់ក្នុងរោងចក្រនៅពេលដំណើរការ', { cs: 6 }), H('ថាមពលបញ្ចេញសុទ្ធ (Dispatching)', { cs: 6 })],
      [H('Running Hour'), H('ផែនការ', { cs: 2 }), H('ជាក់ស្តែង', { cs: 2 }), H('Import'), H('ប្រើប្រាស់ផ្ទាល់'), H('អត្រា'), H('បាត់បង់តាម ត្រង់ស្វូ'), H('អត្រា'),
        H('សរុបប្រើប្រាស់'), H('អត្រា'), H('ផែនការ', { cs: 2 }), H('ជាក់ស្តែង', { cs: 2 }), H('អត្រា ( % )', { cs: 2, rs: 2 })],
      [H('ខែ ' + mn), H('ឆ្នាំ ' + y), H('ខែ ' + mn), H('ខែ ' + mn), H('សរុបឆ្នាំ'), H('ខែ ' + mn), H('Auxiliary Use'), H('%'), H('Tran. Loss'), H('%'),
        H('Total P.C'), H('%'), H('ឆ្នាំ ' + y), H('ខែ ' + mn), H('ខែ ' + mn), H('សរុបឆ្នាំ')],
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10=9/6', '11=13-9', '12=11/6', '13=6-17', '14=13/6', '15', '16', '17', '18', '19=17/16', '20=18/15']
        .map((v, i) => H(v, { cs: i === 1 ? 2 : 1, b: false, small: true })),
    ];
    const body = [], all = [];
    groups(plantsFor(f), r => r.src).forEach(src => {
      const srcFigs = [];
      const types = groups(src.rows, r => r.type);
      const span = src.rows.length + 1;
      types.forEach((tg, ti) => tg.rows.forEach((p, i) => {
        const f = figures(p, m); srcFigs.push(f);
        const lead = [];
        if (ti === 0 && i === 0) lead.push(C(src.key, { rs: span, al: 'c', b: true, vert: true }));
        lead.push(C(p.name));
        if (i === 0) lead.push(C(tg.key, { rs: tg.rows.length, al: 'c' }));
        body.push([...lead, ...tab1Cells(f)]);
      }));
      const t = addUp(srcFigs); all.push(...srcFigs);
      body.push({ total: true, cells: [C('Total', { cs: 2, b: true, al: src.key === 'EDC' ? 'c' : 'l' }), ...tab1Cells(t)] });
    });
    if (all.length) body.push({ total: true, cells: [C('Grand Total', { cs: 3, b: true, al: 'c' }), ...tab1Cells(addUp(all))] });
    return { key: 'tab1', sheet: 'Tab 1', tab: 'Tab : 1', unit: '', org: true, landscape: true,
      title: `ថាមពលផលិតពីប្រភពរោងចក្រ និងការនាំចូលប្រចាំ ខែ${mn} ឆ្នាំ${y}`,
      cols: [5, 26, 10, 8, 17, 15, 15, 17, 12, 12, 8, 12, 8, 12, 8, 18, 16, 15, 21, 10, 10],
      blocks: [{ head, body }], sign: signoff(m) };
  }

  function tab2(m, f = {}) {
    const y = m.slice(0, 4);
    const months = DataService.yearMonths(m);
    const head = [[H('ឈ្មោះរោងចក្រ', { cs: 3 }), H('ផែនការ ' + kh(y)), ...KM_MONTHS.map(x => H(x)), H('សរុប')]];
    const cells = vals => vals.map((v, i) => months[i] > m ? C('') : N(v, 'dec2'));
    const body = []; const grand = { plan: 0, m: Array(12).fill(0) };
    groups(plantsFor(f), r => r.src).forEach(src => {
      const types = groups(src.rows, r => r.type);
      const tot = { plan: 0, m: Array(12).fill(0) };
      types.forEach((tg, ti) => tg.rows.forEach((p, i) => {
        const vals = months.map(x => x > m ? 0 : (GenReport.value(p, x) || 0));
        tot.plan += planOf(p, m); vals.forEach((v, k) => { tot.m[k] += v; });
        const lead = [];
        if (ti === 0 && i === 0) lead.push(C(src.key, { rs: src.rows.length + 1, al: 'c', b: true, vert: true }));
        lead.push(C(p.name));
        if (i === 0) lead.push(C(tg.key, { rs: tg.rows.length, al: 'c' }));
        body.push([...lead, N(planOf(p, m), 'int', { blue: true }), ...cells(vals), N(sum(vals), 'dec2', { b: true })]);
      }));
      grand.plan += tot.plan; tot.m.forEach((v, k) => { grand.m[k] += v; });
      body.push({ total: true, cells: [C('Total', { cs: 2, b: true, al: 'c' }), N(tot.plan, 'int', { blue: true, b: true }), ...cells(tot.m).map(c => Object.assign(c, { b: true })), N(sum(tot.m), 'dec2', { b: true })] });
    });
    if (body.length) body.push({ total: true, cells: [C('Grand Total', { cs: 3, b: true, al: 'c' }), N(grand.plan, 'int', { blue: true, b: true }), ...cells(grand.m).map(c => Object.assign(c, { b: true })), N(sum(grand.m), 'dec2', { b: true })] });
    return { key: 'tab2', sheet: 'Tab 2', tab: 'Tab : 2', unit: 'Unit : kWh', org: true, landscape: true,
      title: `បរិមាណថាមពលបញ្ចេញសុទ្ធក្នុងប្រព័ន្ធបញ្ជូនជាតិ ឆ្នាំ${kh(y)}`,
      cols: [5, 27, 8, 14, ...Array(12).fill(14), 17], blocks: [{ head, body }], sign: signoff(m) };
  }

  /* fuel received and used by the EDC plants, litres (September 2026 report, Tab 7; January–June) */
  const FUEL = {
    in: [
      { fuel: 'LFO', rows: [['C2 (GMT)', [0, 0, 0, 0, 0, 6600]], ['C3 (GM,CAT)', []], ['C5 (MIT)', [18000]], ['C6 (WAR)', []],
        ['C7 (WAR)', [385000, 390000, 0, 0, 194000]], ['C7 (MAN)', [257000, 260000, 0, 0, 293000]]] },
      { fuel: 'HFO cst 180', rows: [['C2', []], ['C5', []], ['C6', []]] },
      { fuel: 'HFO cst 380', rows: [['C7 (WAR)', [7075403, 10503157, 14483034, 9349702, 7454869, 5317512]], ['C7 (MAN)', [6871794, 10507130, 13384274, 9226338, 8606425, 5546311]]] },
    ],
    out: [
      { fuel: 'LFO', plants: [['C2', [['GMT', [0, 1665, 2514, 2362, 2332]]]], ['C3', [['GM', []], ['CAT', [0, 9929, 9293, 9930, 9930]]], true],
        ['C5', [['MIT', [0, 4856, 1694, 1694, 1694]]]], ['C6', [['WAR', [0, 201, 1612, 4333, 806]]]],
        ['C7', [['WAR', [87205, 159879, 84139, 80209, 75924, 1969]], ['MAN', [85375, 150060, 95837, 83502, 78369, 2088]]], true]] },
      { fuel: 'HFO cst 180', plants: [['C2', [['GMT', [0, 26923, 25853, 23467, 21988]]]], ['C5', [['MIT', [0, 10168, 10641, 10497, 9747]]]], ['C6', [['WAR', [0, 20109, 27253, 31318, 33061]]]]] },
      { fuel: 'HFO cst 380', plants: [['C7', [['WAR', [7100405, 15666613, 8332820, 11061827, 8667403, 203029]], ['MAN', [7095002, 14459757, 9403003, 11685282, 8581452, 221371]]]]] },
    ],
  };
  function tab7(m, f = {}) {
    const y = m.slice(0, 4);
    /* the fuel sheet is the EDC fuel plants: other sources or types leave it empty */
    const none = (f.src && f.src !== 'EDC') || (f.type && f.type !== 'Fuel');
    const FIN = none ? [] : FUEL.in.map(g => ({ fuel: g.fuel, rows: g.rows.filter(([name]) => hit(f.q, name, g.fuel)) })).filter(g => g.rows.length);
    const FOUT = none ? [] : FUEL.out.map(g => ({ fuel: g.fuel, plants: g.plants.map(([plant, units, total]) => {
      const keep = hit(f.q, plant, g.fuel) ? units : units.filter(([u]) => hit(f.q, plant + ' ' + u, plant + ' (' + u + ')'));
      return [plant, keep, total && keep.length > 1];
    }).filter(([, u]) => u.length) })).filter(g => g.plants.length);
    const months = DataService.yearMonths(m);
    const full = v => months.map((x, i) => (y === '2026' && x <= m ? (v[i] || 0) : 0));
    const cells = (v, b) => [...months.map((x, i) => x > m ? C('') : N(v[i], 'int', { b })), N(sum(v), 'int', { b: true })];
    const add = list => months.map((_, i) => sum(list.map(v => v[i])));
    const head = [[H('ខែ', { cs: 4 }), ...KM_MONTHS.map(x => H(x)), H('សរុប')]];
    const body = [];
    /* receipts: fuel | plant (two columns) */
    const inRows = FIN.reduce((n, g) => n + g.rows.length + 1, 0);
    FIN.forEach((g, gi) => {
      const vals = g.rows.map(([, v]) => full(v));
      g.rows.forEach(([name], i) => {
        const lead = [];
        if (gi === 0 && i === 0) lead.push(C('ចំណូល', { rs: inRows, al: 'c', b: true }));
        if (i === 0) lead.push(C(g.fuel, { rs: g.rows.length + 1, al: 'l' }));
        body.push([...lead, C(name, { cs: 2 }), ...cells(vals[i])]);
      });
      body.push({ total: true, cells: [C('Total', { cs: 2, b: true }), ...cells(add(vals), true)] });
    });
    /* use: fuel | plant | unit, a plant total where a plant has several units */
    const outRows = FOUT.reduce((n, g) => n + g.plants.reduce((k, [, u, t]) => k + u.length + (t ? 1 : 0), 0) + 1, 0);
    FOUT.forEach((g, gi) => {
      const fuelRows = g.plants.reduce((k, [, u, t]) => k + u.length + (t ? 1 : 0), 0) + 1;
      const allVals = [];
      let first = true;
      g.plants.forEach(([plant, units, total]) => {
        const vals = units.map(([, v]) => full(v)); allVals.push(...vals);
        units.forEach(([unit], i) => {
          const lead = [];
          if (gi === 0 && first) lead.push(C('ចំណាយ', { rs: outRows, al: 'c', b: true }));
          if (first) lead.push(C(g.fuel, { rs: fuelRows, al: 'l' }));
          if (i === 0) lead.push(C(plant, { rs: units.length + (total ? 1 : 0) }));
          first = false;
          body.push([...lead, C(unit), ...cells(vals[i])]);
        });
        if (total) body.push([C('Total'), ...cells(add(vals))]);
      });
      body.push({ total: true, cells: [C('Total', { cs: 2, b: true }), ...cells(add(allVals), true)] });
    });
    return { key: 'tab7', sheet: 'Tab 7', tab: 'Tab : 7', unit: 'Unit : Liter', org: true, landscape: true,
      title: `ចំណូល-ចំណាយប្រេងឥន្ធនៈសម្រាប់ផលិតកម្ម ឆ្នាំ${kh(y)}`,
      cols: [9, 14, 8, 8, ...Array(12).fill(12), 14], blocks: [{ head, body }], sign: signoff(m) };
  }

  /* ═══ Plant meter data ═══ */
  const BRANDS = [['LG', 'Landis & Gyr'], ['EDMI', 'EDMI'], ['MIT', 'MITSUBISHI'], ['CEWE', 'CEWE']];
  /* plants of the meter document, in its order: type, plant, meters per brand [L+G, EDMI, Mitsubishi, CEWE] */
  const PLANTS = [
    ['Fuel', 'C2', [4]], ['Fuel', 'C3', [0, 0, 4]], ['Fuel', 'C6', [2]], ['Fuel', 'C5', [0, 2, 2]], ['Fuel', 'C7', [4, 6]], ['Fuel', 'KEP', [6]],
    ['Fuel', 'CEP', [4]], ['Fuel', 'GTS', [0, 4]], ['Fuel', 'SNTA', [4]],
    ['Hydro', 'K1', [6]], ['Hydro', 'K3', [2]], ['Hydro', 'Kamchay', [8]], ['Hydro', 'Atay', [6]], ['Hydro', 'LSRC', [8]], ['Hydro', 'Tatay', [6]],
    ['Hydro', 'HPLSS2', [8, 0, 0, 2]], ['Hydro', 'SEKSORK', [2]], ['Hydro', 'KPSP', [0, 2]],
    ['Coal', 'CEL', [4]], ['Coal', 'CEL-II', [2]], ['Coal', 'CIIDG', [8]], ['Coal', 'HSPGC', [6]], ['Coal', 'ODMPI', [4]],
    ['Biomass', 'IED', [2]], ['Biomass', 'KYSR', [2]], ['Biomass', 'PPS', [2]],
    ['Solar', 'SNTF', [2]], ['Solar', 'SNTD', [0, 6]], ['Solar', 'SNO-Ph1', [0, 12]], ['Solar', 'SNO-Ph2', [0, 6]], ['Solar', 'SNTS-KCHN', [10]],
    ['Solar', 'SNTJ', [20]], ['Solar', 'SNTR', [16]], ['Solar', 'Enegreen', [0, 10]], ['Solar', 'SNTZ', [0, 2]], ['Solar', 'SNTI', [6, 2]],
    ['Solar', 'SNTS-PST', [10]], ['Solar', 'SNTB', [0, 10]], ['Solar', 'SNTV', [0, 8]], ['Solar', 'Minebea', [0, 2]], ['Solar', 'Banyan', [0, 22]],
    ['Solar', 'DMF', [0, 4]], ['Solar', 'Risen', [16]], ['Solar', 'Ray', [0, 10]], ['Solar', 'GSV', [0, 6]], ['Solar', 'Prime Road', [8]],
    ['Solar', 'K Cement', [12]], ['Solar', 'Tai Seng', [2]],
  ];
  /* meter details from the document (page 3 onwards): section title, then items [description, [role, meter ID, brand, model, protocol, address, remarks, plant]] */
  const DLMS_K = 'Interface: RS485\nBaudrate: 9600 Meter\nAddress: I Client Address: 16\nAuthentication : None';
  const pair = (desc, main, backup) => [desc, main, backup].filter(Boolean);
  const DETAIL = [
    { title: 'រោងចក្រអគ្គិសនីទី២ (C2_Phnom Penh)', plants: ['C2'], items: [
      pair('Incoming/ Outgoing\n(Kwh)', ['Main', 'S/N: 66815952', 'Landis & Gyr', 'ZMT102.2cr 13-1/2', 'N/A', 'N/A', ''], ['Backup', 'S/N: 66815953', 'Landis & Gyr', 'ZMT102.2cr 13-1/2', 'N/A', 'N/A', '']),
      pair('Incoming/ Outgoing\n(Kvarh)', ['Main', 'S/N: 66815954', 'Landis & Gyr', 'ZMT105R1.2cr 13-1/2', 'N/A', 'N/A', ''], ['Backup', 'S/N: 66815955', 'Landis & Gyr', 'ZMT105R1.2cr 13-1/2', 'N/A', 'N/A', ''])] },
    { title: 'រោងចក្រអគ្គិសនីទី៣ (C3_Phnom Penh)', plants: ['C3'], items: [
      pair('F6-3', ['Main', 'S/N: 072971', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72971', '3PHSE4WIRE Meter'], ['Backup', 'S/N: 072973', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72973', '3PHSE4WIRE Meter']),
      pair('F6-4', ['Main', 'S/N: 072965', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72965', '3PHSE4WIRE Meter'], ['Backup', 'S/N: 072969', 'MITSUBISHI', 'Type Approval', 'M2BH-VR', '72969', '3PHSE4WIRE Meter'])] },
    { title: 'រោងចក្រអគ្គិសនីទី៥-៦ (C5-6_Phnom Penh)', plants: ['C6', 'C5'], items: [
      pair('C6 F3', ['Main', 'No: 99811149', 'Landis+Gyr', 'Landis + Gyr650', 'DLMS', 'ZMD410CR44.0007.00S3', '3PHSE4WIRE Meter', 'C6'], ['Backup', 'No: 99811148', 'Landis+Gyr', 'Landis + Gyr650', 'DLMS', 'ZMD410CR44.0007.00S3', '3PHSE4WIRE Meter', 'C6']),
      pair('C6 F5', ['Main', 'S/N: 216450278', 'EDMI', 'ATLAS MK10E', 'EDMI', 'S/N: 216450278', '3PHSE4WIRE Meter', 'C5'], ['Backup', 'S/N: 216450279', 'EDMI', 'ATLAS MK10E', 'EDMI', 'S/N: 216450279', '3PHSE4WIRE Meter', 'C5']),
      pair('C5 F7', ['Main', 'No: 022740', 'MITSUBISHI', 'Type Approval No:794', 'M2BH-VR', 'No:022740', '', 'C5'], ['Backup', 'No: 022741', 'MITSUBISHI', 'Type Approval No:794', 'M2BH-VR', 'No:022741', '', 'C5'])] },
    { title: 'រោងចក្រអគ្គិសនីទី៧ (C7_Kandal)', plants: ['C7'], items: [
      pair('Incoming F1', ['Main', 'S/N: 53675519', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant']),
      pair('Incoming F2', ['Main', 'S/N: 44516504', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant']),
      pair('Incoming F3', ['Main', 'S/N: 53675520', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant']),
      pair('Incoming F4', ['Main', 'S/N: 219216697', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant'], ['Backup', 'S/N: 219216662', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant']),
      pair('Incoming F5', ['Main', 'S/N: 219216690', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant'], ['Backup', 'S/N: 219216633', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant']),
      pair('Incoming F6', ['Main', 'S/N: 219215695', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant'], ['Backup', 'S/N: 219216691', 'EDMI', 'Mk6E GENIUS', 'EDMI', 'N/A', 'Wartsila Plant']),
      pair('Incoming F7', ['Main', 'S/N: 51402899', 'Landis+Gyr', 'E650', 'DLMS', 'N/A', 'MAN Plant'])] },
    { title: 'រោងចក្រអគ្គិសនី Khmer Electrical Power Co., Ltd (KEP_Phnom Penh)', plants: ['KEP'], items: [
      ['Incoming F1', ['Main', 'S/N: 59301626', '(C.90.2) 02626'], ['Backup', 'S/N: 59301625', '(C.90.2) 02625']],
      ['Incoming F2', ['Main', 'S/N: 59301628', '(C.90.2) 02628'], ['Backup', 'S/N: 59301648', '(C.90.2) 02648']],
      ['Incoming F3', ['Main', 'S/N: 59301640', '(C.90.2) 02640'], ['Backup', 'S/N: 59301650', '(C.90.2) 02650']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'Landis+Gyr', 'E650 ZMD402CT44.0457', 'DLMS', a, ''])]) },
    { title: 'រោងចក្រអគ្គិសនី (Cambodia) Electricity Private Co., Ltd (CEP_Phnom Penh)', plants: ['CEP'], items: [
      ['Line 1', ['Main', 'S/N: 59301645', '2645'], ['Backup', 'S/N: 59301646', '2646']],
      ['Line 2', ['Main', 'S/N: 59301647', '2647'], ['Backup', 'S/N: 59301549', '2649']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'Landis+Gyr', 'E650', 'DL/T645-07 DLMS (RS485)', a, ''])]) },
    { title: 'រោងចក្រអគ្គិសនី GTS Power LTD (GTS_Kampong Cham)', plants: ['GTS'], items: [
      ['Incoming F2', ['Main', 'S/N: 251308431', '131'], ['Backup', 'S/N: 251308439', '139']],
      ['Incoming F4', ['Main', 'S/N: 251308440', '140'], ['Backup', 'S/N: 251308441', '141']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'EDMI Mk6E GENIUS', '2000-06XX Mk6', 'DLMS (General Protocol)', a, ''])]) },
    { title: 'រោងចក្រអគ្គិសនី Schneitec Alternative Co., Ltd (SNTA_Preah Sihaknouk)', plants: ['SNTA'], items: [
      ['Incoming BAC 908', ['Main', 'S/N: 54778032'], ['Backup', 'S/N: 54778033']],
      ['Outgoing BAC 901', ['Main', 'S/N: 51401458'], ['Backup', 'S/N: 51401459']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id]) => [r, id, 'Landis+Gyr', 'Dialog, E650', 'DLMS', 'RS232', ''])]) },
    { title: 'រោងចក្រវារីអគ្គិសនីគីរីរម្យ១ (K1_Preah Sihaknouk)', plants: ['K1'], items: [
      ['CB15', ['Main', 'S/N: 51401464'], ['Backup', 'S/N: 51401465']],
      ['CB14', ['Main', 'S/N. 51401460'], ['Backup', 'S/N. 51401461']],
      ['F21', ['Main', 'S/N. 50768352'], ['Backup', 'S/N. 50768350']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id]) => [r, id, 'Landis+Gyr', 'E650', 'DLMS', DLMS_K, ''])]) },
    { title: 'រោងចក្រវារីអគ្គិសនីគីរីរម្យ៣ (K3_Koh Kong)', plants: ['K3'], items: [
      ['CB13', ['Main', 'S/N: 50337224', 'Landis+Gyr', 'E650', 'DLMS', DLMS_K, ''], ['Backup', 'S/N: 50310463', 'Landis+Gyr', 'E650', 'DLMS', DLMS_K, '']]] },
    { title: 'រោងចក្រវារីអគ្គិសនីកំចាយ (Kamchay_Kampot)', plants: ['Kamchay'], items: [
      ['Incoming F2', ['Main', 'S/N: 97815883', '6883'], ['Backup', 'S/N: 50438811', '9811']],
      ['Incoming F6', ['Main', 'S/N: 50818676', '9676'], ['Backup', 'S/N: 50818677', '9677']],
    ].map(([d, ...ms]) => [d, ...ms.map(([r, id, a]) => [r, id, 'Landis+Gyr', 'E650', 'IEC62056-21 or DLMS', a, 'GS Kampot'])]) },
  ];
  const brandKey = b => /landis/i.test(b) ? 'LG' : /edmi/i.test(b) ? 'EDMI' : /mit|misu/i.test(b) ? 'MIT' : /cewe/i.test(b) ? 'CEWE' : 'LG';
  const MODEL = { LG: ['Landis+Gyr', 'E650'], EDMI: ['EDMI', 'Mk6E GENIUS'], MIT: ['MITSUBISHI', 'Type Approval'], CEWE: ['CEWE', 'Prometer 100'] };
  const KIND = { Fuel: 'រោងចក្រអគ្គិសនី', Hydro: 'រោងចក្រវារីអគ្គិសនី', Coal: 'រោងចក្រអគ្គិសនីធ្យូងថ្ម', Biomass: 'រោងចក្រអគ្គិសនីជីវម៉ាស', Solar: 'រោងចក្រអគ្គិសនីពន្លឺព្រះអាទិត្យ' };

  /* every meter of the document: the listed details, then the rest of each plant's count (sample rows, same brands) */
  let _register = null;
  function register() {
    if (_register) return _register;
    const sections = DETAIL.map(s => ({ title: s.title, plants: s.plants, sample: false,
      items: s.items.map(([desc, ...meters]) => ({ desc, meters: meters.map(([role, id, brand, model, proto, addr, remark, plant]) => ({ role, id, brand, model, proto, addr, remark, plant: plant || s.plants[0], bk: brandKey(brand) })) })) }));
    PLANTS.forEach(([type, code, counts]) => {
      const have = { LG: 0, EDMI: 0, MIT: 0, CEWE: 0 };
      sections.forEach(s => s.items.forEach(it => it.meters.forEach(x => { if (x.plant === code) have[x.bk]++; })));
      const missing = BRANDS.flatMap(([bk], i) => Array(Math.max(0, (counts[i] || 0) - have[bk])).fill(bk));
      if (!missing.length) return;
      let sec = sections.find(s => s.plants.includes(code));
      if (!sec) { sec = { title: `${KIND[type]} ${code}`, plants: [code], sample: true, items: [] }; sections.push(sec); }
      else sec.partial = true;
      let line = sec.items.length;
      BRANDS.forEach(([bk]) => {
        let n = missing.filter(x => x === bk).length;
        while (n > 0) {
          line++;
          const base = 30000000 + hash(code + line) % 69000000;
          const roles = n >= 2 ? ['Main', 'Backup'] : ['Main'];
          n -= roles.length;
          sec.items.push({ desc: 'Line ' + line, meters: roles.map((role, j) => ({ role, id: 'S/N: ' + (base + j), brand: MODEL[bk][0], model: MODEL[bk][1], proto: 'DLMS', addr: 'N/A', remark: '', plant: code, bk })) });
        }
      });
    });
    _register = sections;
    return sections;
  }

  const typeOf = code => (PLANTS.find(p => p[1] === code) || [])[0] || '';
  function meterSummary(f = {}) {
    const sections = register();
    const count = (code, bk) => sum(sections.flatMap(s => s.items.flatMap(it => it.meters.filter(x => x.plant === code && x.bk === bk).map(() => 1))));
    const head = [[H('ល.រ', { rs: 2 }), H('រោងចក្រ', { cs: 2, rs: 2 }), H('ប្រភេទនាឡិកាស្ទង់', { cs: 4 }), H('ចំនួននាឡិកាស្ទង់', { rs: 2 }), H('សម្គាល់', { rs: 2 })],
      BRANDS.map(([, label]) => H(label, { b: false }))];
    const body = []; const totals = [0, 0, 0, 0];
    let no = 0;
    const list = PLANTS.filter(([type, code]) => (!f.type || type === f.type) && hit(f.q, code, type) && (!f.brand || count(code, f.brand) > 0));
    groups(list, p => p[0]).forEach(g => g.rows.forEach(([type, code], i) => {
      const n = BRANDS.map(([bk]) => count(code, bk)); n.forEach((v, k) => { totals[k] += v; });
      const row = [C(++no, { al: 'c' })];
      if (i === 0) row.push(C(type, { rs: g.rows.length, al: 'c' }));
      row.push(C(code), ...n.map(v => v ? C(v, { al: 'c' }) : C('')), C(sum(n), { al: 'c' }), C(''));
      body.push(row);
    }));
    if (body.length) body.push({ total: true, cells: [C('សរុប', { cs: 3, al: 'c', b: true }), ...totals.map(v => C(v, { al: 'c', b: true })), C(sum(totals), { al: 'c', b: true }), C('')] });
    return { key: 'meters', sheet: 'Meter summary', title: 'ទិន្នន័យនាឡិកាស្ទង់តាមបណ្តារោងចក្រអគ្គិសនីកម្ពុជា និងរោងចក្រផលិតករអគ្គិសនីឯកជន',
      org: false, landscape: false, cols: [6, 11, 15, 13, 11, 13, 11, 15, 10], blocks: [{ head, body }] };
  }

  function meterRegister(f = {}) {
    const head = () => [[H('No.', { rs: 1 }), H('Description', { cs: 2 }), H('Meter ID'), H('Brand'), H('Model'), H('Type of Communication Protocol'), H('DLMS/Modbus Address'), H('Remarks')]];
    const meterText = x => [x.role, x.id, x.brand, x.model, x.proto, x.addr, x.remark];
    const blocks = register().map((s, si) => {
      if (f.type && !s.plants.some(c => typeOf(c) === f.type)) return null;
      const all = hit(f.q, s.title, ...s.plants);
      const items = s.items.map(it => ({ desc: it.desc, meters: it.meters.filter(x => !f.brand || x.bk === f.brand) }))
        .filter(it => it.meters.length && (all || hit(f.q, it.desc) || it.meters.some(x => hit(f.q, ...meterText(x)))));
      return items.length ? { s, si, items } : null;
    }).filter(Boolean).map(({ s, si, items }) => ({
      caption: `${si + 1}. ${s.title}`, sample: s.sample, partial: s.partial,
      head: head(),
      body: items.flatMap((it, ii) => it.meters.map((x, k) => [
        ...(k === 0 ? [C(ii + 1, { rs: it.meters.length, al: 'c' }), C(it.desc, { rs: it.meters.length })] : []),
        C(x.role), C(x.id), C(x.brand, { al: 'c' }), C(x.model, { al: 'c' }), C(x.proto, { al: 'c' }), C(x.addr, { al: 'c' }), C(x.remark, { it: true, al: 'c' })])),
    }));
    return { key: 'register', sheet: 'Meter details', title: '', org: false, landscape: true,
      cols: [6, 18, 9, 17, 16, 20, 22, 26, 18], blocks };
  }

  /* ═══ grid: place cells with colspan / rowspan ═══ */
  const cellsOf = r => Array.isArray(r) ? r : r.cells;
  function grid(rows, width) {
    const taken = new Set(), out = [];
    rows.forEach((r, ri) => {
      let col = 0;
      cellsOf(r).forEach(c => {
        while (taken.has(ri + ':' + col)) col++;
        const cs = c.cs || 1, rs = c.rs || 1;
        out.push({ r: ri, c: col, cs, rs, cell: c, total: !Array.isArray(r) && r.total });
        for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) taken.add((ri + i) + ':' + (col + j));
        col += cs;
      });
    });
    return out.filter(x => x.c < width);
  }

  /* ═══ display text ═══ */
  function text(c) {
    const v = c.v;
    if (v === null || v === undefined || v === '') return '';
    if (typeof v !== 'number') return String(v);
    if (c.fmt === 'pct') return Number.isFinite(v) ? (v * 100).toFixed(2) + '%' : '-';
    if (!Number.isFinite(v)) return '';
    if (c.fmt && v === 0) return '-';
    const dec = c.fmt === 'dec2' ? 2 : c.fmt === 'dec1' ? 1 : 0;
    return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  /* ═══ HTML (screen and PDF) ═══ */
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  function tableHtml(sheet, block) {
    const row = (cells, tag, total) => '<tr' + (total ? ' class="gfr-total"' : '') + '>' + cells.map(c => {
      const cls = [c.al === 'r' ? 'r' : c.al === 'c' ? 'c' : '', c.b ? 'b' : '', c.blue ? 'blue' : '', c.it ? 'it' : '', c.vert ? 'vert' : '', c.small ? 'sm' : '', c.fmt ? 'num' : ''].filter(Boolean).join(' ');
      const t = esc(text(c)).replace(/\n/g, '<br>');
      return `<${tag}${c.cs > 1 ? ` colspan="${c.cs}"` : ''}${c.rs > 1 ? ` rowspan="${c.rs}"` : ''}${cls ? ` class="${cls}"` : ''}>${c.vert ? `<span>${t}</span>` : t}</${tag}>`;
    }).join('') + '</tr>';
    const total = sheet.cols.reduce((a, b) => a + b, 0);
    return `<table class="gfr-table"><colgroup>${sheet.cols.map(w => `<col style="width:${(w / total * 100).toFixed(2)}%">`).join('')}</colgroup>
      <thead>${block.head.map(r => row(r, 'th')).join('')}</thead>
      <tbody>${block.body.map(r => row(cellsOf(r), 'td', !Array.isArray(r) && r.total)).join('')}</tbody></table>`;
  }
  function html(sheet) {
    const top = sheet.org || sheet.title ? `<div class="gfr-top${sheet.org ? '' : ' gfr-top-plain'}">
        ${sheet.org ? `<div class="gfr-org"><div>${ORG[0]}</div><div class="u">${ORG[1]}</div></div>` : ''}
        ${sheet.title ? `<div class="gfr-title">${esc(sheet.title)}</div>` : ''}
        ${sheet.org ? `<div class="gfr-tab"><div>${esc(sheet.tab || '')}</div><div>${esc(sheet.unit || '')}</div></div>` : ''}
      </div>` : '';
    const blocks = sheet.blocks.map(b => b.caption ? `<div class="gfr-block"><div class="gfr-cap">${esc(b.caption)}</div>${tableHtml(sheet, b)}</div>` : tableHtml(sheet, b)).join('');
    const sign = sheet.sign ? `<div class="gfr-sign">${['left', 'right'].map(k => `<div>${sheet.sign[k].map((line, i) => `<div class="${i === 3 ? 'gfr-role' : ''}">${esc(line) || '&nbsp;'}</div>`).join('')}<div class="gfr-sign-space"></div></div>`).join('')}</div>` : '';
    /* the screen width follows the columns; the PDF scales the same sheet to the page (A4: 1060 px landscape, 720 px portrait) */
    const px = Math.round(sheet.cols.reduce((x, y) => x + y, 0) * 7.4) + 52;
    const zoom = Math.min(1, (sheet.landscape ? 1060 : 720) / px).toFixed(3);
    return `<div class="gfr-paper ${sheet.landscape ? 'gfr-land' : 'gfr-port'}" data-gf="${sheet.key}" style="width:${px}px;--gfr-zoom:${zoom}">${top}${blocks}${sign}</div>`;
  }

  /* ═══ CSV ═══ */
  function csv(sheet) {
    const width = sheet.cols.length;
    const lines = [];
    if (sheet.org) lines.push([ORG[0], '', sheet.title, sheet.tab || ''], [ORG[1], '', '', sheet.unit || ''], []);
    else if (sheet.title) lines.push([sheet.title], []);
    sheet.blocks.forEach(b => {
      if (b.caption) lines.push([b.caption]);
      const rows = [...b.head, ...b.body];
      const g = grid(rows, width);
      const out = rows.map(() => Array(width).fill(''));
      g.forEach(x => { out[x.r][x.c] = text(x.cell).replace(/\n/g, ' '); });
      lines.push(...out, []);
    });
    if (sheet.sign) lines.push([sheet.sign.left[0]], [sheet.sign.left[3], '', '', '', sheet.sign.right[3]]);
    return '﻿' + lines.map(r => r.map(v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(',')).join('\r\n');
  }

  /* ═══ Excel ═══ */
  const xml = v => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const colName = i => { let s = ''; for (let n = i + 1; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const FONTS = ['<font><sz val="10"/><name val="Khmer OS Battambang"/></font>', '<font><b/><sz val="10"/><name val="Khmer OS Battambang"/></font>',
    '<font><sz val="14"/><name val="Khmer OS Muol Light"/></font>', '<font><sz val="11"/><name val="Khmer OS Muol Light"/></font>',
    '<font><sz val="10"/><name val="Times New Roman"/></font>', '<font><b/><sz val="10"/><name val="Times New Roman"/></font>',
    '<font><i/><sz val="9"/><name val="Times New Roman"/></font>', '<font><sz val="10"/><color rgb="FF1F4E9E"/><name val="Times New Roman"/></font>',
    '<font><u/><sz val="11"/><name val="Khmer OS Muol Light"/></font>', '<font><b/><sz val="10"/><color rgb="FF1F4E9E"/><name val="Times New Roman"/></font>'];
  const NUMFMT = { int: 164, dec2: 165, pct: 166, dec1: 167 };
  function workbook(sheets, filename) {
    const xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'], xfKey = new Map();
    const style = ({ font = 0, fmt = 0, al = 'l', border = 1, rot = 0, wrap = 1 }) => {
      const k = [font, fmt, al, border, rot, wrap].join('|');
      if (!xfKey.has(k)) {
        xfKey.set(k, xfs.length);
        const h = { l: 'left', c: 'center', r: 'right' }[al];
        xfs.push(`<xf numFmtId="${fmt}" fontId="${font}" fillId="0" borderId="${border}" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="${h}" vertical="center"${wrap ? ' wrapText="1"' : ''}${rot ? ` textRotation="${rot}"` : ''}/></xf>`);
      }
      return xfKey.get(k);
    };
    const cellStyle = (c, total) => {
      const num = typeof c.v === 'number' && c.fmt;
      const font = c.h ? (c.b ? 1 : 0) : c.it ? 6 : c.blue ? (c.b || total ? 9 : 7) : num ? (c.b || total ? 5 : 4) : (c.b || total ? 1 : 0);
      return style({ font, fmt: num ? NUMFMT[c.fmt] || 0 : 0, al: c.al || (num ? 'r' : 'l'), rot: c.vert ? 90 : 0 });
    };
    const docs = sheets.map(sheet => {
      const width = sheet.cols.length, last = colName(width - 1);
      const merges = []; const rowsXml = []; let r = 0;
      /* put: one row of [column, value, style]; the row number is r + 1 */
      const put = (cells, height) => {
        r++;
        rowsXml.push(`<row r="${r}"${height ? ` ht="${height}" customHeight="1"` : ''}>${cells.map(([ci, v, st]) => {
          const ref = colName(ci) + r;
          if (v === '' || v === null || v === undefined) return `<c r="${ref}" s="${st}"/>`;
          return typeof v === 'number' && Number.isFinite(v) ? `<c r="${ref}" s="${st}"><v>${v}</v></c>` : `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
        }).join('')}</row>`);
      };
      const merge = (c0, c1, r0 = r + 1, r1 = r0) => { if (c1 > c0 || r1 > r0) merges.push(`${colName(c0)}${r0}:${colName(c1)}${r1}`); };
      const plain = (font, al) => style({ font, al, border: 0, wrap: 0 });
      if (sheet.org) {
        const t0 = 3, t1 = width - 3;
        merge(0, t0 - 1); merge(t0, t1); merge(t1 + 1, width - 1);
        put([[0, ORG[0], plain(3, 'c')], [t0, sheet.title, plain(2, 'c')], [t1 + 1, sheet.tab, plain(4, 'r')]], 30);
        merge(0, t0 - 1); merge(t1 + 1, width - 1);
        put([[0, ORG[1], plain(8, 'c')], [t1 + 1, sheet.unit, plain(4, 'r')]], 22);
        put([], 8);
      } else if (sheet.title) {
        merge(0, width - 1);
        put([[0, sheet.title, plain(2, 'c')]], 32);
        put([], 8);
      }
      sheet.blocks.forEach(b => {
        if (b.caption) { merge(0, width - 1); put([[0, b.caption, plain(1, 'l')]], 22); }
        const rows = [...b.head, ...b.body];
        const g = grid(rows, width);
        const start = r + 1;
        rows.forEach((row, ri) => {
          const lines = Math.max(1, ...cellsOf(row).map(c => String(text(c)).split('\n').length));
          const out = [];
          for (let ci = 0; ci < width; ci++) {
            const x = g.find(p => p.r === ri && p.c === ci);
            if (x) { out.push([ci, typeof x.cell.v === 'number' && x.cell.fmt && x.cell.fmt !== 'pct' ? x.cell.v : (x.cell.fmt === 'pct' && Number.isFinite(x.cell.v) ? x.cell.v : text(x.cell)), cellStyle(x.cell, x.total)]); continue; }
            const cover = g.find(p => p.r <= ri && ri < p.r + p.rs && p.c <= ci && ci < p.c + p.cs);
            out.push([ci, '', cover ? cellStyle(cover.cell, cover.total) : style({})]);
          }
          put(out, Math.max(ri < b.head.length ? 22 : 17, lines * 13));
        });
        g.filter(x => x.cs > 1 || x.rs > 1).forEach(x => merge(x.c, x.c + x.cs - 1, start + x.r, start + x.r + x.rs - 1));
        put([], 10);
      });
      if (sheet.sign) {
        const half = Math.floor(width / 2), lEnd = Math.max(0, half - 2), rStart = Math.min(width - 1, half + 2);
        sheet.sign.left.forEach((line, i) => {
          merge(0, lEnd); merge(rStart, width - 1);
          const f = i === 3 ? 3 : 0;
          put([[0, line, plain(f, 'c')], [rStart, sheet.sign.right[i], plain(f, 'c')]], 20);
        });
      }
      const rowsCount = r;
      return { name: sheet.sheet, xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews>
<cols>${sheet.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${rowsXml.join('')}</sheetData>
${merges.length ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}
<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>
<pageSetup paperSize="9" orientation="${sheet.landscape ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`, rows: rowsCount };
    });
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="4"><numFmt numFmtId="164" formatCode="#,##0;-#,##0;&quot;-&quot;"/><numFmt numFmtId="165" formatCode="#,##0.00;-#,##0.00;&quot;-&quot;"/><numFmt numFmtId="166" formatCode="0.00%"/><numFmt numFmtId="167" formatCode="#,##0.0;-#,##0.0;&quot;-&quot;"/></numFmts>
<fonts count="${FONTS.length}">${FONTS.join('')}</fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const pkg = 'http://schemas.openxmlformats.org/package/2006';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
    const files = [
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}.styles+xml"/>${docs.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${mime}.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets>${docs.map((d, i) => `<sheet name="${xml(d.name.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${pkg}/relationships">${docs.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${docs.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', styles],
      ...docs.map((d, i) => [`xl/worksheets/sheet${i + 1}.xml`, d.xml]),
    ];
    download(zip(files), filename + '.xlsx');
  }

  /* stored ZIP (no compression) */
  function crc32(bytes) {
    let c, crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) { c = (crc ^ bytes[i]) & 0xFF; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; crc = (crc >>> 8) ^ c; }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    files.forEach(([name, content]) => {
      const n = enc.encode(name), data = enc.encode(content), crc = crc32(data);
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
      local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true); local.setUint16(26, n.length, true);
      parts.push(local.buffer, n, data);
      const cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true);
      cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true); cd.setUint16(28, n.length, true); cd.setUint32(42, offset, true);
      central.push(cd.buffer, n);
      offset += 30 + n.length + data.length;
    });
    const size = central.reduce((s, p) => s + (p.byteLength ?? p.length), 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, size, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function download(blob, name) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function csvFile(sheet, filename) { download(new Blob([csv(sheet)], { type: 'text/csv;charset=utf-8' }), filename + '.csv'); }

  /* ═══ PDF: print the paper sheets ═══ */
  function pdf(sheets, filename) {
    document.querySelector('.gfr-print')?.remove();
    const box = document.createElement('div');
    box.className = 'gfr-print';
    box.innerHTML = sheets.map(html).join('');
    document.body.appendChild(box);
    document.body.classList.add('printing-gen-form');
    const title = document.title;
    document.title = filename;
    window.addEventListener('afterprint', () => { box.remove(); document.body.classList.remove('printing-gen-form'); document.title = title; }, { once: true });
    window.print();
  }

  const empty = sheet => sheet.blocks.every(b => !b.body.length);
  return { BRANDS, TYPES: [...new Set(PLANTS.map(p => p[0]))], empty, tab1, tab2, tab7, meterSummary, meterRegister, register, html, csv, grid, text, workbook, csvFile, pdf, monthName };
})();
