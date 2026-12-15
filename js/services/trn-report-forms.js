'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnForms — the Transmission Department's own report forms, laid out
   like the print documents in Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន
   (ELMSS › 2. Calculation › II. For Print), in the same layout model as GenForms:
   · Monthly loss report, one tab per printed part:
       I.   Energy sent by supply source (Import)
       II.  Energy by GS: HV lines 115/230 kV · Incoming 22 kV · Outgoing 22 kV
       III. Loss on each transmission line 115/230 kV
       IV.  Busbar and transformer loss in each GS
       V.   Monthly loss of the national transmission system
   · GS meters: summary by site and brand, and meter details by site
     (the columns of «All GS METER»)
   The screen, PDF, Excel and CSV come from GenForms (html, workbook, csvFile, pdf).
   The forms are Khmer, as the paper forms are. Figures follow the departmental workbooks.
   ═══════════════════════════════════════════════════════════ */
const TrnForms = (() => {
  const KM_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const kh = s => UI.khDigits(s);
  const monthName = m => KM_MONTHS[+m.slice(5, 7) - 1];
  const norm = v => (typeof SearchKit !== 'undefined' ? SearchKit.norm(v) : String(v || '').toLowerCase().trim());
  const hit = (q, ...texts) => !q || texts.some(t => norm(t).includes(norm(q)));
  const C = (v, o = {}) => Object.assign({ v }, o);
  const H = (v, o = {}) => Object.assign({ v, h: true, b: true, al: 'c' }, o);
  const N = (v, fmt = 'int', o = {}) => Object.assign({ v, fmt, al: 'r' }, o);
  /* the print documents mark a loss above 1 % in yellow */
  /* yellow cells: loss above the limit of Setup › Alert thresholds (line / transformer), 1 % by default as in the documents */
  const limit = key => { const t = typeof SetupData !== 'undefined' && SetupData.thresholds().find(x => x.key === key); return t && Number.isFinite(+t.pct) ? +t.pct / 100 : 0.01; };
  const ratio = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && b ? a / b : null);
  const add = list => list.some(Number.isFinite) ? list.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0) : null;

  /* sites, bays and meters read once per render: TrnSite / TrnMeter parse the stored list on every call,
     and a sheet asks for the meters of each of ~800 bays. The index is dropped after the current task,
     so an edit is seen at the next render. */
  let IX = null;
  function ix() {
    if (IX) return IX;
    const meters = new Map(), bays = new Map(), bySite = new Map();
    const push = (map, k, v) => { if (!map.has(k)) map.set(k, []); map.get(k).push(v); };
    TrnMeter.list().forEach(x => { push(meters, x.bayId, x); push(bySite, x.siteId, x); });
    TrnSite.bays().forEach(b => push(bays, b.siteId, b));
    IX = { sites: TrnSite.sites(), meters: id => meters.get(id) || [], bays: id => bays.get(id) || [], siteMeters: id => bySite.get(id) || [] };
    setTimeout(() => { IX = null; });
    return IX;
  }

  const ORG = ['អគ្គិសនីកម្ពុជា', 'នាយកដ្ឋានបញ្ជូនអគ្គិសនី'];
  function signoff(m) {
    const [y, mo] = m.split('-').map(Number);
    const next = mo === 12 ? [y + 1, 1] : [y, mo + 1];
    const lunar = 'ថ្ងៃ............ ខែ............ ឆ្នាំ............ ព.ស. ............';
    const place = `រាជធានីភ្នំពេញ, ថ្ងៃទី........ ខែ${KM_MONTHS[next[1] - 1]} ឆ្នាំ${kh(next[0])}`;
    return { left: ['បានឃើញ', lunar, place, 'នាយកដ្ឋានបញ្ជូនអគ្គិសនី'], right: ['', lunar, place, 'ការិយាល័យពាណិជ្ជកម្មថាមពល'] };
  }
  /* the period of the filter bar: one month, or January to the month (YTD) */
  const period = m => (UI.isYtd()
    ? 'ពីខែមករា ដល់ខែ' + monthName(m) + ' ឆ្នាំ' + kh(m.slice(0, 4))
    : 'ខែ' + monthName(m) + ' ឆ្នាំ' + kh(m.slice(0, 4)));

  /* months of the year up to m that hold Transmission data */
  const D = TrnReportData;
  const idx = x => +x.slice(5)-1;
  /* BLANK: draw a report part as an empty form (a period without data): every month reads as having none */
  let BLANK = false;
  const archive = x => (BLANK ? undefined : D.years[x.slice(0,4)]?.[idx(x)]);
  const hasData = x => !!archive(x);
  const detail = x => x.startsWith('2026-') && hasData(x);
  function balance(x) {
    const [aTrn,sold,loss] = archive(x);
    const hv = detail(x) ? D.hvTotal[idx(x)] : null;
    return {aTrn,trn:{kwh:loss},l1:{kwh:hv==null?null:aTrn-hv},l2:{kwh:hv==null?null:hv-sold}};
  }
  const yearCols = m => DataService.yearMonths(m).map(x => (x <= m && hasData(x) ? x : null));
  const monthHead = (first, m, unit = 'kWh') => [
    [...first, ...KM_MONTHS.map(x => H(x)), H('សរុប')],
    [...first.map(() => null).filter(Boolean), ...KM_MONTHS.map(() => H(unit, { b: false, small: true })), H(unit, { b: false, small: true })],
  ];
  const yearCells = (cols, valueOf, fmt = 'int') => {
    const vals = cols.map(x => (x ? valueOf(x) : null));
    return [...vals.map((v, i) => (cols[i] ? N(v, fmt) : C(''))), N(add(vals), fmt, { b: true })];
  };

  const SRC_PARTS = [
    { key: 'src_import', label: 'Import Power' },
    { key: 'src_hydro', label: 'Hydro Power', types: ['Hydro'] },
    { key: 'src_coal', label: 'Coal Thermal Energy', types: ['Coal'] },
    { key: 'src_fuel', label: 'Diesel Energy', types: ['Fuel'] },
    { key: 'src_other', label: 'Biomass', types: ['Biomass'] },
    { key: 'src_solar', label: 'Solar Energy', types: ['Solar'] },
    { key: 'src_bess', label: 'BESS', types: ['BESS'] },
  ];
  const groupKwh = (x,key) => add(D.sources.filter(r=>SRC_PARTS[r[0]].key===key).map(r=>r[idx(x)+2]));
  function sourceSpec(f={}) {
    return SRC_PARTS.flatMap((part,i)=>D.sources.filter(r=>r[0]===i && hit(f.q,r[1],part.label))
      .map(r=>({part,name:r[1],val:x=>r[idx(x)+2]})));
  }
  function sources(m, f = {}) {
    const y = m.slice(0, 4), cols = yearCols(m);
    const head = monthHead([H('ល.រ', { rs: 2 }), H('ប្រភពអគ្គិសនី', { cs: 2, rs: 2 })], m);
    const body = [];
    const totals = cols.map(() => 0);
    const spec = sourceSpec(f);
    spec.forEach((r, n) => {
      const first = n === 0 || spec[n - 1].part !== r.part, size = spec.filter(z => z.part === r.part).length;
      cols.forEach((x, i) => { const v = x ? r.val(x) : null; if (r.part.key !== "src_bess" && Number.isFinite(v)) totals[i] += v; });
      body.push([C(n + 1, { al: 'c' }), ...(first ? [C(r.part.label, { rs: size, al: 'c', vert: size > 2 })] : []), C(r.name), ...yearCells(cols, r.val)]);
    });
    if (body.length) body.push({ total: true, cells: [C('សរុប (មិនរាប់ BESS)', { cs: 3, al: 'c', b: true }), ...yearCells(cols, x => totals[cols.indexOf(x)], 'dec2')] });
    return { key: 'src', sheet: 'Sources', tab: '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: false,
      title: `បរិមាណថាមពលបញ្ជូនសរុបតាមប្រភពផ្គត់ផ្គង់ ឆ្នាំ${kh(y)}`,
      note: 'BESS មិនរាប់ក្នុងសរុប (I.Import Energy)។ *ថាមពលប្រភពនាំចូលពីក្រៅស្រុក និងថាមពលផលិតក្នុងស្រុក គិតតាម Billing (First day of month, Time: 00:00)',
      cols: [4, 6, 20, ...KM_MONTHS.map(() => 11), 13], blocks: [{ head, body }], sign: signoff(m) };
  }

  /* ═══ II. Energy by GS: HV 115/230 kV, Incoming 22 kV, Outgoing 22 kV ═══ */
  // October's transformer table identifies the stations in the three annual GS sheets.
  const station = i => D.tr[9][i]?.[0].replace(/ /g, '') || '';
  const auxId = r => 'GS' + r[0];
  const excluded = new Set([15,23,24,54]); // Total Auxilary excludes Q, Y, Z and BD.
  const matches = (f, id, name) => (!f.gs || f.gs === id) && hit(f.q, id, name);
  function annualBlock(k, caption, m, f) {
    const cols = yearCols(m), aux = k === 'aux';
    const list = D[k].map((r,i) => {
      const id = aux ? auxId(r) : k === 'imp' ? '' : station(i);
      const name = aux ? D.hv.find((_,j)=>station(j)===id)?.[0] || r[1] : r[0], skip = (aux && excluded.has(i)) || (k === 'imp' && i === 0);
      return {id,name,skip,val:x => r[idx(x)+(aux ? 2 : 1)]};
    }).filter(r => matches(f,r.id,r.name));
    const head = monthHead([H('GS',{rs:2}),H('បរិយាយ',{rs:2})],m);
    const body = list.map(r => [C(r.id), C(r.name+(r.skip?' *':'')), ...yearCells(cols,r.val,aux?'dec2':'int')]);
    if (body.length) body.push({total:true,cells:[C('សរុប',{cs:2}),...yearCells(cols,x => f.q || f.gs
      ? add(list.filter(r=>!r.skip).map(r=>r.val(x))) : D[k+'Total'][idx(x)],aux?'dec2':'int')]});
    return {caption,head,body};
  }
  function form(key,sheet,title,cols,blocks,m,note='') {
    return {key,sheet,title,cols,blocks,note,landscape:true,org:true,orgLines:ORG,motto:true,unit:'Unit : kWh',sign:signoff(m)};
  }
  const annualWidths = [10,26,...KM_MONTHS.map(()=>13),16];
  function byGs(m,f={}) {
    return form('gs','By GS','ថាមពលតាមអនុស្ថានីយ ឆ្នាំ'+kh(m.slice(0,4)),annualWidths,
      [['hv','HV 115/230 kV'],['inc','Incoming 22 kV'],['imp','Import Loss 22 kV · * មិនរាប់ក្នុងសរុប តាម SUM(5:16)'],['out','Outgoing 22 kV + Aux']]
        .map(([key,title])=>annualBlock(key,title,m,f)),m);
  }
  function auxiliary(m,f={}) {
    const cols = yearCols(m);
    const diffs = D.aux.flatMap(r=>{
      const id=auxId(r);
      if (!matches(f,id,r[1])) return [];
      const delta=x=>{
        const gs=(TrnReadingTotals[id]?.[idx(x)]||[]).filter(row=>Number.isFinite(row[3]));
        const total=r[idx(x)+2];
        return gs.length===1 && Number.isFinite(total) ? total-gs[0][3] : null;
      };
      if (!cols.some(x=>x && Math.abs(delta(x))>=0.01)) return [];
      return [[C(id),C('Δ Aux (kWh)'),...yearCells(cols,delta,'dec2')]];
    });
    const blocks=[annualBlock('aux','Auxiliary usage',m,f)];
    if (diffs.length) blocks.push({caption:'ផ្ទៀងផ្ទាត់ · Total Auxilary − Aux ក្នុងសន្លឹក GS · ក្រឡាទទេគ្មានគូប្រៀបធៀប',
      head:monthHead([H('GS',{rs:2}),H('គម្លាត',{rs:2})],m),body:diffs});
    return form('aux','Auxiliary','ការប្រើប្រាស់ផ្ទាល់តាម GS ឆ្នាំ'+kh(m.slice(0,4)),annualWidths,
      blocks,m,'* មិនរាប់ក្នុងសរុប តាមរូបមន្ត Total Auxilary (B:P, R:X, AA:BC, BE:CG)។');
  }
  function concept(m) {
    const rows = [
      ['Meter','(Current − Previous) × Multiplier','Main · 1.8.0 / 2.8.0 · kWh'],
      ['Line','Sending end − Receiving end','Loss % = Loss ÷ Sending end × 100'],
      ['HV Bus Bar','Σ Input − Σ Output','រាប់លំហូរត្រឡប់តាមទិសថាមពល'],
      ['Transformer','TR HV net − Incoming 22 kV net','គិតលំហូរទាំងពីរទិស'],
      ['MV 22 kV','Incoming net + Import 22 kV − Outgoing − Aux','ដកការប្រើប្រាស់ផ្ទាល់ម្តង'],
      ['Border','(Sending − Receiving) × Z','Z = LZ to border ÷ total LZ ឬសមាមាត្រប្រវែង'],
      ['System','A − E = (A − B) + (B − C) + (C − E)','A = Supply, B = HV, C = Incoming, E = Outgoing + Aux'],
      ['Import Loss 22 kV','Included in C − E','មិនបូក Import Loss ម្តងទៀតក្នុងសរុប'],
      ['Annual %','Σ Loss ÷ Σ Supply × 100','ប្រើតែខែដែលមានទិន្នន័យ']
    ];
    return form('concept','Calculation','គោលការណ៍គណនា Loss',[22,49,55],
      [{caption:'Concept of Energy Loss Calculation · V4 · March 2025',head:[[H('កម្រិត'),H('រូបមន្ត'),H('សម្គាល់')]],body:rows.map(row=>row.map(v=>C(v)))}],m);
  }
  function aggregate(rows,n) {
    const map = new Map();
    for (const row of rows) {
      const key = JSON.stringify(row.slice(0,n));
      if (!map.has(key)) map.set(key,row.slice());
      else {
        const a = map.get(key);
        for (let i=n;i<a.length;i++) a[i] = [a[i],row[i]].every(Number.isFinite) ? a[i]+row[i] : null;
      }
    }
    return [...map.values()];
  }
  function lineRows(m) {
    const ms = periodMonths(m);
    const rows = ms.flatMap(x=>D.lines[idx(x)]);
    return (ms.length>1 ? aggregate(rows,3) : rows).map(([name,id,kv,send,recv,loss])=>({name,id,kv,send,recv,loss}));
  }
  function lines(m, f = {}) {
    const list = lineRows(m).filter(s=>(!f.voltage || +f.voltage===s.kv) && hit(f.q,s.name,s.id,s.kv+' kV'));
    const head = [
      [H('ល.រ', { rs: 4 }), H('ENERGY LOSS ON TRANSMISSION LINE 230, 115kV', { cs: 7 })],
      [H('ខ្សែបញ្ជូន\nTransmission Line', { rs: 3 }), H('លេខទ្វារចរន្ត\nCB Number', { rs: 3 }), H('កម្រិតតង់ស្យុង\nVoltage', { rs: 3 }),
        H('ថាមពលផ្ញើ\nSending-End (kWh)', { rs: 2 }), H('ថាមពលទទួល\nReceived-End (kWh)', { rs: 2 }), H('Tie-Line Loss', { cs: 2 })],
      [H('Energy Loss (kWh)'), H('Loss in %')],
      [H('1', { b: false, small: true }), H('2', { b: false, small: true }), H('3=1-2', { b: false, small: true }), H('4=3/1', { b: false, small: true })],
    ];
    const body = [];
    const row = (s, i) => [C(i + 1, { al: 'c' }), C(s.name), C(s.id, { al: 'c' }), C(s.kv + ' kV', { al: 'c' }),
      N(s.send), N(s.recv), N(s.loss), N(ratio(s.loss, s.send), 'pct', { hl: ratio(s.loss, s.send) > limit('trn_line') })];
    const subtotal = (label, rows) => {
      const ok = rows.filter(s => Number.isFinite(s.loss));
      const send = add(ok.map(s => s.send)), loss = add(ok.map(s => s.loss));
      return { total: true, cells: [C(label, { cs: 4, al: 'c', b: true }), N(send, 'int', { b: true }), N(add(ok.map(s => s.recv)), 'int', { b: true }), N(loss, 'dec2', { b: true }), N(ratio(loss, send), 'pct', { b: true })] };
    };
    let i = 0;
    [230, 115].forEach(kv => {
      const rows = list.filter(s => s.kv === kv);
      if (!rows.length) return;
      rows.forEach(s => body.push(row(s, i++)));
      body.push(subtotal('សរុប ' + kv + ' kV', rows));
    });
    if (list.length) body.push(subtotal('សរុបរួម', list));
    /* no reading for the period: the table is still shown, one blank line per voltage */
    if (!lineRows(m).length) [230, 115].forEach(kv => { if (!f.voltage || +f.voltage === kv) body.push([C('', { al: 'c' }), C('—'), C('', { al: 'c' }), C(kv + ' kV', { al: 'c' }), N(null), N(null), N(null), N(null, 'pct')]); });
    const recon = list.length && !f.q && !f.voltage ? sumOver(periodMonths(m),x=>lossParts(x).l1) : null;
    const gap = recon == null ? '' : 'L1 (A − B) = '+f0(recon)+' kWh · ខុសពីផលបូកតាមខ្សែ '+f0(recon-add(list.map(r=>r.loss)))+' kWh។';
    const missing = list.filter(s => !Number.isFinite(s.recv)).map(s => s.id);
    return { key: 'lines', sheet: 'Line loss', tab: '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: false,
      title: `ថាមពលបាត់បង់លើខ្សែបញ្ជូន ១១៥ និង ២៣០ គីឡូវ៉ុល តាមចន្លោះខ្សែបញ្ជូន ${period(m)}`,
      note: missing.length ? 'ខ្សែ ' + missing.join(', ') + ' គ្មានអំណានGS ទទួល · Loss មិនគណនា ហើយមិនរាប់ក្នុងសរុប' : gap,
      cols: [5, 30, 10, 10, 16, 16, 15, 10], blocks: [{ head, body }], sign: signoff(m) };
  }

  /* ═══ IV. Busbar and transformer loss in each GS (the period of the filter bar) ═══ */
  function gsLoss(m,f={}) {
    const ms = periodMonths(m);
    const tr = aggregate(ms.flatMap(x=>D.tr[idx(x)]),2).filter(([id,name])=>matches(f,id.replace(/ /g,''),name));
    /* no data in the period: the stations of the October table, with blank cells */
    const none = !ms.length;
    const body = none
      ? D.tr[9].filter(([id,name])=>matches(f,id.replace(/ /g,''),name)).map(([id,name])=>[C(id),C(name),N(null),N(null),N(null,'int',{cs:2}),N(null,'pct')])
      : tr.map(([id,name,a,b,l])=>[C(id),C(name),N(a),N(b),N(l,'int',{cs:2}),N(ratio(l,a),'pct',{hl:ratio(l,a)>limit('trn_tr')})]);
    const hv = ms.flatMap(x=>Object.entries(TrnReadingTotals).flatMap(([id,months])=>{
      const name=D.hv.find((_,i)=>station(i)===id)?.[0];
      if (!matches(f,id,name)) return [];
      return (months[idx(x)]||[]).filter(([title])=>/bus *bar.*(115|230)/i.test(title))
        .map(([title,a,b,,loss])=>[id,x,title,a,b,loss]);
    }));
    hv.sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}) || a[1].localeCompare(b[1]));
    const aux = D.aux.filter((r,i)=>!excluded.has(i));
    const mv = D.inc.slice(0,92).flatMap((row,i)=>{
      const id = station(i);
      if (!matches(f,id,row[0])) return [];
      const r = aux.find(v=>auxId(v)===id);
      const sums = ms.map(x=>[row[idx(x)+1],D.out[i][idx(x)+1],r?.[idx(x)+2]]);
      const sum = j => sums.every(s=>Number.isFinite(s[j])) ? add(sums.map(s=>s[j])) : null;
      const a=sum(0),b=sum(1),c=sum(2);
      if (none) return [[C(id),C(row[0]),N(null),N(null),N(null,'dec2'),N(null,'dec2'),N(null,'pct')]];
      if (![a,b,c].some(Number.isFinite)) return [];
      const l=[a,b,c].every(Number.isFinite) ? a-b-c : null;
      return [[C(id),C(row[0]),N(a),N(b),N(c,'dec2'),N(l,'dec2'),N(ratio(l,a),'pct')]];
    });
    return form('gsloss','Busbar and TR','ត្រង់ស្វូ និង Bus Bar HV / 22 kV · '+period(m),[10,22,17,17,15,15,12],[
      ...(hv.length || none ? [{caption:'Bus Bar HV · សន្លឹក GS ដែលមានតុល្យភាព',head:[[H('GS'),H('ខែ'),H('Bus Bar'),H('ចូល'),H('ចេញ'),H('Loss'),H('%')]],
        body:none ? [[C(''),C(''),C(''),N(null),N(null),N(null),N(null,'pct')]] : hv.map(([id,x,title,a,b,l])=>[C(id),C(x),C(title),N(a),N(b),N(l),N(ratio(l,a),'pct')])}] : []),
      {caption:'Transformer',head:[[H('GS'),H('ឈ្មោះ'),H('TR HV'),H('Incoming'),H('Loss',{cs:2}),H('%')]],body},
      {caption:'22 kV · Incoming − Outgoing − Aux (Total Auxilary)',head:[[H('GS'),H('ឈ្មោះ'),H('Incoming'),H('Outgoing'),H('Aux'),H('Δ kWh'),H('%')]],body:mv}
    ],m,'Δ ជាផលដកតាមតារាង GS។ គ្មានការបន្ថែម Import តាម GS ដោយឡែក។ បើខ្វះ Aux ក្នុងតារាងសរុប នោះ Δ នៅទទេ។');
  }

  /* ═══ V. Monthly loss of the national transmission system, this year and last year ═══ */
  /* ═══ Charts of the print documents (6, 8, 9, 10) ═══
     chart(): months on the x axis, drawn to the sheet's column widths so each month stands over its column in the
     table below. Series: { type: 'bar', stack?, label, color, vals[12] } (same stack id = stacked, else side by side)
     and { type: 'line', label, color, vals[12] } for a percentage on the right axis (the left axis when there are no bars).
     o: { unit ('kWh'), div (divide bar values, 1e6 for GWh), labels (values written in the bars) } */
  const f0 = v => Math.round(v).toLocaleString('en-US'), fp = v => (v * 100).toFixed(2) + '%';
  const svgText = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  function chart(widths, title, series, o = {}) {
    const U = 10, W = widths.reduce((a, b) => a + b, 0) * U, Hh = o.height || 430;
    const x0 = (widths[0] + widths[1]) * U, band = widths[2] * U, top = 66, bottom = Hh - 34, ph = bottom - top, x1 = x0 + 12 * band;
    const div = o.div || 1, fv = v => (div === 1 ? f0(v) : (v / div).toLocaleString('en-US', { maximumFractionDigits: 1 }));
    const nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= v); };
    const bars = series.filter(s => s.type === 'bar'), lines = series.filter(s => s.type === 'line');
    const stacks = [...new Set(bars.map((s, i) => s.stack || 'b' + i))];
    const sumAt = (st, i) => bars.filter((s, k) => (s.stack || 'b' + k) === st).reduce((t, s) => t + (Number.isFinite(s.vals[i]) ? s.vals[i] : 0), 0);
    const kmax = Math.max(1, ...stacks.flatMap(st => KM_MONTHS.map((_, i) => sumAt(st, i))));
    const kstep = nice(kmax / 5), ktop = kstep * Math.ceil(kmax / kstep);
    const pv = lines.flatMap(s => s.vals.filter(Number.isFinite));
    const pstep = pv.length && Math.max(...pv) - Math.min(...pv) > 0.02 ? 0.01 : 0.005;
    const plo = pv.length ? Math.max(0, Math.floor(Math.min(...pv) / pstep) * pstep - pstep) : 0;
    const phi = pv.length ? Math.ceil(Math.max(...pv) / pstep) * pstep + pstep : 0.05;
    const yk = v => bottom - v / ktop * ph, yp = v => bottom - (v - plo) / (phi - plo) * ph;
    const pctLeft = !bars.length;
    const out = [`<svg viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${svgText(title)}">`,
      `<text x="${W / 2}" y="30" text-anchor="middle" font-size="26" font-weight="700" fill="#111">${svgText(title)}</text>`];
    if (bars.length) {
      for (let v = 0; v <= ktop + 1e-6; v += kstep) out.push(`<line x1="${x0}" x2="${x1}" y1="${yk(v)}" y2="${yk(v)}" stroke="#d9d9d9"/>`, `<text x="${x0 - 8}" y="${yk(v) + 5}" text-anchor="end" font-size="15" fill="#333">${fv(v)}</text>`);
      out.push(`<text x="${x0 - 8}" y="${top - 14}" text-anchor="end" font-size="15" font-weight="700" fill="#111">${o.unit || 'kWh'}</text>`);
    }
    if (lines.length) for (let v = plo; v <= phi + 1e-9; v += pstep) {
      if (pctLeft) out.push(`<line x1="${x0}" x2="${x1}" y1="${yp(v)}" y2="${yp(v)}" stroke="#d9d9d9"/>`);
      out.push(`<text x="${pctLeft ? x0 - 8 : x1 + 8}" y="${yp(v) + 5}" text-anchor="${pctLeft ? 'end' : 'start'}" font-size="15" fill="#333">${fp(v)}</text>`);
    }
    for (let i = 0; i <= 12; i++) out.push(`<line x1="${x0 + i * band}" x2="${x0 + i * band}" y1="${top}" y2="${bottom}" stroke="#e5e5e5"/>`);
    out.push(`<rect x="${x0}" y="${top}" width="${12 * band}" height="${ph}" fill="none" stroke="#111"/>`);
    const bw = band * Math.min(0.46, 0.78 / Math.max(1, stacks.length));
    KM_MONTHS.forEach((_, i) => {
      stacks.forEach((st, k) => {
        const x = x0 + i * band + band / 2 - bw * stacks.length / 2 + k * bw;
        let base = 0;
        bars.forEach((s, j) => {
          if ((s.stack || 'b' + j) !== st || !Number.isFinite(s.vals[i]) || s.vals[i] <= 0) return;
          const y = yk(base + s.vals[i]), h = yk(base) - y;
          out.push(`<rect x="${x}" y="${y}" width="${bw}" height="${h}" fill="${s.color}"/>`);
          if (o.labels !== false && !s.stack && h > 120) out.push(`<text transform="translate(${x + bw / 2 + 5} ${yk(base) - 10}) rotate(-90)" font-size="14" fill="#fff">${fv(s.vals[i])}</text>`);
          base += s.vals[i];
        });
      });
    });
    lines.forEach(s => {
      const pts = s.vals.map((v, i) => (Number.isFinite(v) ? [x0 + i * band + band / 2, yp(v)] : null));
      const seg = pts.filter(Boolean).map(([x, y]) => `${x},${y}`).join(' ');
      if (seg) out.push(`<polyline points="${seg}" fill="none" stroke="${s.color}" stroke-width="2.5"${s.solid ? '' : ' stroke-dasharray="4 5"'}/>`);
      pts.forEach(p => { if (p) out.push(`<path d="M${p[0]},${p[1] - 10} L${p[0] + 9},${p[1] + 7} L${p[0] - 9},${p[1] + 7} Z" fill="#fff" stroke="${s.color}" stroke-width="2.5"/>`); });
      if (o.pctLabels !== false) pts.forEach((p, i) => { if (p) out.push(`<text x="${p[0]}" y="${p[1] - 18}" text-anchor="middle" font-size="16" font-weight="700" fill="${s.color}">${fp(s.vals[i])}</text>`); });
    });
    KM_MONTHS.forEach((mn, i) => out.push(`<text x="${x0 + i * band + band / 2}" y="${bottom + 24}" text-anchor="middle" font-size="15" fill="#333">${mn}</text>`));
    /* legend: one line under the title */
    let lx = x0;
    series.forEach(s => {
      out.push(s.type === 'bar' ? `<rect x="${lx}" y="${top - 26}" width="22" height="12" fill="${s.color}"/>`
        : `<line x1="${lx}" x2="${lx + 22}" y1="${top - 20}" y2="${top - 20}" stroke="${s.color}" stroke-width="2.5"${s.solid ? '' : ' stroke-dasharray="4 4"'}/>`,
        `<text x="${lx + 28}" y="${top - 15}" font-size="14" fill="#111">${svgText(s.label)}</text>`);
      lx += 44 + String(s.label).length * 8.5;
    });
    out.push('</svg>');
    return out.join('');
  }
  /* pie of shares (document 6, «Energy Transmitted by Source») */
  function pie(widths, title, items) {
    const U = 10, W = widths.reduce((a, b) => a + b, 0) * U, Hh = 400, cx = W * 0.42, cy = 220, r = 150;
    const total = items.reduce((t, x) => t + (x.v > 0 ? x.v : 0), 0) || 1;
    const out = [`<svg viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${svgText(title)}">`,
      `<text x="${W / 2}" y="30" text-anchor="middle" font-size="26" font-weight="700" fill="#111">${svgText(title)}</text>`];
    let a0 = -Math.PI / 2;
    items.filter(x => x.v > 0).forEach(x => {
      const a1 = a0 + x.v / total * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const [sx, sy] = p(a0), [ex, ey] = p(a1), mid = (a0 + a1) / 2;
      out.push(x.v / total > 0.9999 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${x.color}"/>`
        : `<path d="M${cx},${cy} L${sx},${sy} A${r},${r} 0 ${big} 1 ${ex},${ey} Z" fill="${x.color}" stroke="#fff" stroke-width="2"/>`);
      if (x.v / total > 0.012) out.push(`<text x="${cx + (r + 34) * Math.cos(mid)}" y="${cy + (r + 34) * Math.sin(mid) + 5}" text-anchor="middle" font-size="15" fill="#111">${fp(x.v / total)}</text>`);
      a0 = a1;
    });
    items.forEach((x, i) => out.push(`<rect x="${W * 0.72}" y="${100 + i * 34}" width="20" height="14" fill="${x.color}"/>`, `<text x="${W * 0.72 + 30}" y="${113 + i * 34}" font-size="16" fill="#111">${svgText(x.label)}</text>`));
    out.push('</svg>');
    return out.join('');
  }
  /* the source groups of document 6 and their colours */
  const GROUP_CHART = [
    { key: 'src_import', label: 'Import', color: '#4472c4' }, { key: 'src_hydro', label: 'Hydro', color: '#c0504d' },
    { key: 'src_coal', label: 'Coal', color: '#9bbb59' }, { key: 'src_fuel', label: 'Diesel', color: '#8064a2' },
    { key: 'src_other', label: 'Biomass', color: '#a5a5a5' }, { key: 'src_solar', label: 'Solar', color: '#f79646' },
    { key: 'src_bess', label: 'BESS', color: '#4bacc6' },
  ];
  function monthly(m) {
    const y = m.slice(0, 4), cols = yearCols(m);
    const prevY = String(+y - 1), prev = DataService.yearMonths(prevY + '-12').map(x => (hasData(x) ? x : null));
    const head = monthHead([H('បរិយាយ', { cs: 2, rs: 2 })], m);
    head[1][KM_MONTHS.length] = H('kWh / %', { b: false, small: true });
    const b = x => balance(x);
    const line = (label, c, fn, fmt = 'dec2', o = {}) => [C(label, { cs: 2, ...o }), ...yearCells(c, fn, fmt).map((cell, i) => (fmt === 'pct' && i === 12 ? cell : cell))];
    const pctRow = (label, c) => {
      const send = add(c.map(x => (x ? b(x).aTrn : null))), loss = add(c.map(x => (x ? b(x).trn.kwh : null)));
      return [C(label, { cs: 2, b: true }), ...c.map(x => (x ? N(b(x).trn.kwh / b(x).aTrn, 'pct', { b: true }) : C(''))), N(ratio(loss, send), 'pct', { b: true })];
    };
    const body = [
      line('ថាមពលបញ្ជូនសរុប (A)', cols, x => b(x).aTrn),
      line('ថាមពលបាត់បង់លើខ្សែបញ្ជូន (L1)', cols, x => b(x).l1.kwh),
      line('ថាមពលបាត់បង់ក្នុងអនុស្ថានីយ (L2)', cols, x => b(x).l2.kwh),
      { total: true, cells: line('ថាមពលបាត់បង់សរុប (L1 + L2)', cols, x => b(x).trn.kwh, 'dec2', { b: true }) },
      pctRow('ភាគរយបាត់បង់ ឆ្នាំ' + kh(y), cols),
    ];
    const widths = [16, 22, ...KM_MONTHS.map(() => 12), 14];
    const lossOf = x => (x ? b(x).trn.kwh : null), pctOf = x => (x ? b(x).trn.kwh / b(x).aTrn : null);
    const chart1 = chart(widths, `ក្រាហ្វិកបង្ហាញទិន្នន័យថាមពលបាត់បង់ និងភាគរយបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ សម្រាប់ឆ្នាំ${kh(y)}`, [
      { type: 'bar', label: 'ថាមពលបាត់បង់ (kWh)', color: '#0070c0', vals: cols.map(lossOf) },
      { type: 'line', label: 'ភាគរយបាត់បង់ (%)', color: '#ff0000', vals: cols.map(pctOf) },
    ]);
    const blocks = [{ chart: chart1, head, body }];
    /* page 2 of the document: this year against last year, when last year has data */
    if (prev.some(Boolean)) {
      const chart2 = chart(widths, `ក្រាហ្វិកបង្ហាញទិន្នន័យថាមពលនាំចូល ថាមពលបាត់បង់ និងភាគរយបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ សម្រាប់ឆ្នាំ${kh(prevY)} និង ${kh(y)}`, [
        { type: 'bar', label: 'Total Import ' + y, color: '#ff0000', vals: cols.map(x => (x ? b(x).aTrn : null)) },
        { type: 'bar', label: 'Total Import ' + prevY, color: '#5b9bd5', vals: prev.map(x => (x ? b(x).aTrn : null)) },
        { type: 'line', label: 'Loss % ' + y, color: '#ff0000', vals: cols.map(pctOf) },
        { type: 'line', label: 'Loss % ' + prevY, color: '#5b9bd5', vals: prev.map(pctOf) },
      ]);
      blocks.push({ chart: chart2, head, body: [
        line('Total Import ' + y, cols, x => b(x).aTrn), line('Total Import ' + prevY, prev, x => b(x).aTrn),
        pctRow('Loss % ' + y, cols), pctRow('Loss % ' + prevY, prev)] });
    }
    return { key: 'monthly', sheet: 'Monthly summary', tab: '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: true,
      title: `ទិន្នន័យថាមពលបាត់បង់ និងភាគរយបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ ឆ្នាំ${kh(y)}`,
      cols: widths, blocks, sign: signoff(m) };
  }

  function lossParts(x) {
    if (!detail(x)) return {A:null,l1:null,tr:null,mv:null,imp22:null,total:null};
    const i=idx(x), [A,sold,total]=archive(x), hv=D.hvTotal[i], inc=D.incTotal[i], imp22=D.impTotal[i];
    return {A,l1:A-hv,tr:hv-inc,mv:inc-sold-imp22,imp22,total};
  }
  const periodMonths = m => (UI.isYtd() ? yearCols(m).filter(Boolean) : [m]).filter(detail);
  const sumOver = (ms, fn) => add(ms.map(fn));

  /* ═══ Cover letter note: high-loss routes by Zone, as in «10. Cover Power Loss for Oct - NEW.doc».
     Each route: the lines that feed it (send) and the lines along it (loss), named as in «Report Line Loss».
     For October 2026 these lists give the document's figures for Sesan, Stung Hav and Upper Tatay, the loss of the
     GS7 route and the source of the HSPG and O'Som routes; the other lists follow the route names, as the
     document does not name its lines. ═══ */
  const ZONES = [
    ['Zone1 (ឡាវ និង សេសានក្រោម ២)', [
      ['ស្ទឹងត្រែង - ក្រចេះ - ត្បូងឃ្មុំ - កំពង់ចាម - កំពង់ធំ - GS6', ['GS Banhat(Laos) To GS STR(GS37)'],
        ['GS Banhat(Laos) To GS STR(GS37)', 'GS STR(GS37) To GS KTE(GS34)', 'GS KTE(GS34) To GS TKM(GS48)', 'GS TKM(GS48) To GS KCM(GS24)',
          'GS KCM(GS24) To GS KTH(GS40)@230', 'GS KCM(GS24) To GS SKN(GS71)', 'GS SKN(GS71) To GS6']],
      ['សេសានក្រោម ២ - ភ្នំព្រិច - ត្បូងឃ្មុំ', ['SESAN II To GS RTK(GS44), GS PNP(GS77) T-CON'],
        ['SESAN II To GS RTK(GS44), GS PNP(GS77) T-CON', 'GS PNP(GS77) To GS TKM(GS48)', 'GS PNP(GS77) To GS UBE(GS69)']],
      ['GS7 - ត្បូងឃ្មុំ - ស្វាយអន្ទរ - កំពង់សឹង្ហ - ស្វាយរៀង - ច្រកម្ទេស - បាវិត', ['GS7 To GS KSG(GS32)& GS SRT(GS60) T-Con', 'GS SVA(GS39) To GS KSG(GS32)'],
        ['GS7 To GS KSG(GS32)& GS SRT(GS60) T-Con', 'GS SVA(GS39) To GS KSG(GS32)', 'GS KSG(GS32) To GS CMT(GS33)', 'GS KSG(GS32) To GS SVR(GS80)',
          'GS SVR(GS80) To GS CMT(GS33)', 'GS CMT(GS33) To GS BVT(GS66)']],
    ]],
    ['Zone4 (CEL, CIIDG, KAMCHAY និង EVN)', [
      ['ស្ទឹងហាវ - កំពត - ឈូក - តាកែវ - GS4', ['Coal 700MW To GS STH(GS23)', 'CEL To GS STH(GS23)', 'CEL II To GS STH(GS23)', 'CIIDG To GS STH(GS23)'],
        ['Coal 700MW To GS STH(GS23)', 'CEL To GS STH(GS23)', 'CEL II To GS STH(GS23)', 'CIIDG To GS STH(GS23)', 'GS STH(GS23) To Coal 700MW',
          'GS STH(GS23) To GS KPT(GS20)', 'GS KPT(GS20) To GS CHK(GS26)', 'GS CHK(GS26) To GS TKO(GS18)', 'GS KPT(GS20) To GS TKO(GS18)',
          'Chau Doc(Vietnam) To GS TKO(GS18)', 'GS TKO(GS18) To GS4']],
      ['HSPG - ចំការហ្លួង - GS12 - GS4', ['Coal 700MW To GS CKL(GS43)', 'Chau Doc(Vietnam) To GS TKO(GS18)'],
        ['Coal 700MW To GS CKL(GS43)', 'GS CKL(GS43) To GS12', 'GS12 To GS4']],
      ['UPPER TATAY - ឱរ៉ាល់ - GS12', ['UPPER TATAY To GS12', 'UPPER TATAY To GS AUR(GS82)'],
        ['UPPER TATAY To GS12', 'UPPER TATAY To GS AUR(GS82)', 'GS AUR(GS82) To GS12', 'GS82 AUR To GS74 CONCH KT']],
    ]],
    ['Zone3 (LSRC, ATAY, SOLAR, EGAT)', [
      ['អូរសោម - ពោធិ៍សាត់ - បន្ទាយមានជ័យ - ឧត្តរមានជ័យ - បាត់ដំបង - សៀមរាប', ['RUSSEY CHHRUM To GS OSM(GS22)', 'ATAY PLANT TO GS OSM(GS22)', 'GS OSM(GS22) To GS PST(GS21)', 'GS ALR(GS54)To GS BTB(GS15),GS RTM(T-Con)'],
        ['RUSSEY CHHRUM To GS OSM(GS22)', 'ATAY PLANT TO GS OSM(GS22)', 'GS OSM(GS22) To GS PST(GS21)', 'GS ALR(GS54)To GS BTB(GS15),GS RTM(T-Con)',
          'GS PST(GS21) To GS BTB-CPG(GS15)', 'GS BTB-CPG(GS15) To GS SR2(GS31)', 'GS BMC To GS BTB-CPTL & GS BTB-CPG(T-Con)',
          'GS BMC To GS ODM & GS SR1(T-Con)', 'GS CHK(GS26) TO GS BTM(GS29)', 'GS SR2(GS31) To GS SR1(GS30)']],
    ]],
  ];
  const lineKey = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  /* a name matches the lines whose name starts with it (the documents rename lines through the year,
     e.g. «GS TKO(GS18) To GS4» became «GS TKO(GS18) To GS4, GS SRY(GS85)»); «@230» also asks for the voltage */
  function zoneNotes(m) {
    const rows = lineRows(m).map(r => Object.assign({ k: lineKey(r.name) }, r));
    const pick = n => { const [name, kv] = n.split('@'), k = lineKey(name); return rows.filter(r => r.k.startsWith(k) && (!kv || r.kv === +kv)); };
    const sum = (names, f) => add([...new Set(names.flatMap(pick))].map(r => r[f]));
    const out = [];
    ZONES.forEach(([zone, routes]) => {
      out.push(zone + '៖');
      routes.forEach(([name, src, along]) => {
        const send = sum(src, 'send'), loss = sum(along, 'loss'), pct = ratio(loss, send);
        out.push(`   - ${name}៖ ប្រភពបញ្ជូនប្រមាណ ${send == null ? '..............' : f0(send)} kWh ថាមពលបាត់បង់សរុប ${loss == null ? '..............' : f0(loss)} kWh ស្មើនឹង ${pct == null ? '......' : fp(pct)}`);
      });
    });
    return out;
  }

  /* ═══ Cover letter (document «1 cover»): to the EDC Director General, with the month's energy and loss ═══ */
  function cover(m) {
    const ms = periodMonths(m);
    const spec = sourceSpec().filter(r=>r.part.key!=='src_bess');
    const srcBody = spec.map((r, i) => [C(kh(i + 1) + '.', { al: 'c' }), C(r.name, { cs: 2 }), N(sumOver(ms, r.val), 'int', { cs: 2 })]);
    const sent = sumOver(ms, x => balance(x).aTrn);
    const lp = k => sumOver(ms, x => lossParts(x)[k]);
    const total = lp('total');
    const lossRow = (no, label, v) => [C(no, { al: 'c' }), C(label), N(ratio(v, sent), 'pct'), N(v, 'int', { cs: 2 })];
    const lossBody = [
      lossRow('-', 'ខ្សែបញ្ជូនចន្លោះ GS មួយទៅ GS មួយទៀត (Line Loss)', lp('l1')),
      lossRow('-', 'ពីត្រង់ស្វូតង់ស្យុងខ្ពស់ ដល់ទូទ្វារចរន្ត Incoming (TR Loss)', lp('tr')),
      lossRow('-', 'ពីទូ Incoming ដល់ទ្វារចរន្តចេញ ២២ គីឡូវ៉ុល (22kV Loss)', lp('mv')),
      lossRow('-', 'ពីទ្វារចរន្តចេញ ២២ គីឡូវ៉ុល ទៅប្រភពផលិត (22kV Import)', lp('imp22')),
      { total: true, cells: [C('', {}), C('ពីប្រភពផលិត មកដល់ទ្វារចរន្តចេញ ២២ គីឡូវ៉ុល (Total Loss)', { b: true }), N(ratio(total, sent), 'pct', { b: true }), N(total, 'int', { cs: 2, b: true })] },
    ];
    const zoneText = zoneNotes(m);
    const [y, mo] = m.split('-').map(Number), next = mo === 12 ? [y + 1, 1] : [y, mo + 1];
    const lunar = 'ថ្ងៃ............ ខែ............ ឆ្នាំ............ ព.ស. ............';
    const place = `រាជធានីភ្នំពេញ, ថ្ងៃទី........ ខែ${KM_MONTHS[next[1] - 1]} ឆ្នាំ${kh(next[0])}`;
    const th = (...v) => [v.map(([t, o]) => H(t, o || {}))];
    return { key: 'cover', sheet: 'Cover', tab: '', unit: '', org: true, orgLines: ORG, motto: true, landscape: false, title: '',
      cols: [7, 44, 16, 18, 13], blocks: [
        { text: ['លេខៈ .........................', 'សូមគោរពជូន',
          'ឯកឧត្តម ប្រតិភូរាជរដ្ឋាភិបាលកម្ពុជា ទទួលបន្ទុកជាអគ្គនាយកអគ្គិសនីកម្ពុជា',
          'តាមរយៈ៖ លោកអគ្គនាយករង ផែនការ និងបច្ចេកទេស',
          `កម្មវត្ថុ៖ របាយការណ៍ស្តីពីបរិមាណថាមពលបញ្ជូន និងថាមពលបាត់បង់សរុបក្នុងប្រព័ន្ធបញ្ជូនជាតិ ប្រចាំ${period(m)}។`], head: [], body: [] },
        { caption: `បរិមាណថាមពលអគ្គិសនីបញ្ជូនតាមប្រភព = ${f0(sent)} kWh`, head: th(['ល.រ'], ['ប្រភព', { cs: 2 }], ['ថាមពល (kWh)', { cs: 2 }]), body: srcBody },
        { caption: 'បរិមាណថាមពល និងភាគរយបាត់បង់សរុបលើប្រព័ន្ធបញ្ជូនជាតិ', head: th([''], ['បរិយាយ'], ['ភាគរយ (%)'], ['ថាមពល (kWh)', { cs: 2 }]), body: lossBody },
        { text: ['*Note: Total Loss ≈ Line Loss + TR Loss + 22kV Loss + Loss 22kV Import'], head: [], body: [] },
        { text: ['- លំអិតបរិមាណថាមពល និងភាគរយបាត់បង់លើខ្សែបញ្ជូន ១១៥-២៣០គីឡូវ៉ុល តាមចន្លោះខ្សែបញ្ជូនពីអនុស្ថានីយអគ្គិសនីមួយ ទៅអនុស្ថានីយអគ្គិសនីមួយទៀត',
          '- ក្រាហ្វិចបង្ហាញពី បរិមាណថាមពលអគ្គិសនីបញ្ជូនសរុប បរិមាណថាមពលអគ្គិសនីបញ្ជូនតាមប្រភព និង ភាគរយកំហាតបង់ថាមពលប្រចាំខែ'], head: [], body: [] },
        { caption: 'ចំណុចកត់សម្គាល់ ខ្សែបញ្ជូនដែលបាត់បង់ខ្ពស់តាម Zone នីមួយៗ៖', text: zoneText, head: [], body: [] },
        { text: ['អាស្រ័យហេតុដូចបានជម្រាបជូនខាងលើ សូម ឯកឧត្តម ប្រតិភូរាជរដ្ឋាភិបាលកម្ពុជា មេត្តាជ្រាបជារបាយការណ៍ ដោយក្តីអនុគ្រោះ។',
          'សូម ឯកឧត្តម ប្រតិភូរាជរដ្ឋាភិបាលកម្ពុជា មេត្តាទទួលនូវការគោរពដ៏ខ្ពង់ខ្ពស់អំពីខ្ញុំបាទ។'], head: [], body: [] },
      ], sign: { left: ['', '', '', ''], right: [lunar, place, '', 'នាយកនាយកដ្ឋានបញ្ជូនអគ្គិសនី'] } };
  }

  /* ═══ 6. Energy transmitted by month and source, share by source, and system loss (charts) ═══ */
  function graph(m) {
    const y = m.slice(0, 4), cols = yearCols(m);
    const widths = [16, 22, ...KM_MONTHS.map(() => 12), 14];
    const gv = (g,x) => groupKwh(x,g.key);
    const supplyGroups = GROUP_CHART.filter(g=>g.key!=='src_bess');
    const chart1 = chart(widths, 'Monthly Total Energy Transmitted', supplyGroups.map(g => ({ type: 'bar', stack: 's', label: g.label, color: g.color, vals: cols.map(x => (x ? gv(g, x) : null)) })), { unit: 'GWh', div: 1e6 });
    const head = monthHead([H('បរិយាយ', { cs: 2, rs: 2 })], m);
    const body1 = GROUP_CHART.map(g => [C(g.label, { cs: 2 }), ...yearCells(cols, x => gv(g, x))]);
    body1.push({ total: true, cells: [C('សរុប (មិនរាប់ BESS)', { cs: 2, b: true }), ...yearCells(cols, x => balance(x).aTrn)] });
    const ytd = supplyGroups.map(g => ({ label: g.label, color: g.color, v: add(cols.map(x => (x ? gv(g, x) : null))) || 0 }));
    const chart2 = pie(widths, 'Energy Transmitted by Source', ytd);
    const lp = cols.map(x => (x ? lossParts(x) : null));
    const comp = [['Line Loss (A − B)', 'l1', '#4472c4'], ['22kV Import Loss', 'imp22', '#ff0000'], ['Transformer Loss', 'tr', '#8064a2'], ['22kV excl. import', 'mv', '#9bbb59']];
    const chart3 = chart(widths, 'System Loss', [
      ...comp.map(([label, k, color]) => ({ type: 'bar', stack: 's', label, color, vals: lp.map(p => (p ? p[k] : null)) })),
      { type: 'line', label: 'Total Loss', color: '#111', solid: true, vals: lp.map(p => (p ? p.total / p.A : null)) },
    ], { unit: 'GWh', div: 1e6 });
    const body3 = comp.map(([label, k]) => [C(label, { cs: 2 }), ...yearCells(cols, x => lp[cols.indexOf(x)][k])]);
    body3.push({ total: true, cells: [C('Total Loss', { cs: 2, b: true }), ...yearCells(cols, x => lp[cols.indexOf(x)].total)] });
    const tl = add(lp.map(p => (p ? p.total : null))), ta = add(lp.map(p => (p ? p.A : null)));
    body3.push([C('Total Loss %', { cs: 2, b: true }), ...lp.map(p => (p ? N(p.total / p.A, 'pct') : C(''))), N(ratio(tl, ta), 'pct', { b: true })]);
    return { key: 'graph', sheet: 'Energy transmitted', tab: '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: true,
      title: `ក្រាហ្វិចបង្ហាញបរិមាណថាមពលបញ្ជូនអគ្គិសនីប្រចាំខែ បរិមាណថាមពលអគ្គិសនីបញ្ជូនតាមប្រភព និងភាគរយកំហាតបង់ថាមពល ឆ្នាំ${kh(y)}`,
      cols: widths, blocks: [{ chart: chart1, head, body: body1 }, { chart: chart2, head: [], body: [] }, { chart: chart3, head, body: body3 }], sign: signoff(m) };
  }

  /* ═══ 9 and 10. Loss and energy sold, compared by year (documents «System Loss 23-24-25», «System Sale», VI, VI.1) ═══
     Energy sold in the transmission system = energy sent − loss. Years without data in ELMS are left out. */
  function compare(m) {
    const y = +m.slice(0, 4);
    const years = [y - 2, y - 1, y].map(Y => ({ Y, cols: Y === y ? yearCols(m) : yearCols(Y + '-12') })).filter(o => o.cols.some(Boolean) || o.Y === y); // the report's own year stays, blank when it has no data
    const widths = [16, 22, ...KM_MONTHS.map(() => 12), 14];
    const COL = ['#0070c0', '#ff0000', '#ffc000'].slice(-years.length);
    const b = x => balance(x);
    const loss = x => b(x).trn.kwh, pct = x => b(x).trn.kwh / b(x).aTrn, sale = x => b(x).aTrn - b(x).trn.kwh;
    const head = (last, unit) => { const h = monthHead([H('ឆ្នាំ', { cs: 2, rs: 2 })], m, unit); h[0][h[0].length - 1] = H(last); return h; };
    const yl = Y => 'ឆ្នាំ' + kh(Y);
    const c1 = chart(widths, `ក្រាហ្វិកបង្ហាញទិន្នន័យប្រៀបធៀបថាមពលបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ សម្រាប់${years.map(o => yl(o.Y)).join(' ')}`,
      years.map((o, i) => ({ type: 'bar', label: String(o.Y), color: COL[i], vals: o.cols.map(x => (x ? loss(x) : null)) })));
    const body1 = years.map(o => [C(String(o.Y), { cs: 2, al: 'c' }), ...yearCells(o.cols, loss)]);
    const c2 = chart(widths, `ក្រាហ្វិកបង្ហាញទិន្នន័យប្រៀបធៀបភាគរយថាមពលបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ សម្រាប់${years.map(o => yl(o.Y)).join(' ')}`,
      years.map((o, i) => ({ type: 'line', label: String(o.Y), color: COL[i], vals: o.cols.map(x => (x ? pct(x) : null)) })), { height: 380 });
    const body2 = years.map(o => [C(String(o.Y), { cs: 2, al: 'c' }), ...o.cols.map(x => (x ? N(pct(x), 'pct') : C(''))),
      N(ratio(add(o.cols.map(x => (x ? loss(x) : null))), add(o.cols.map(x => (x ? b(x).aTrn : null)))), 'pct', { b: true })]);
    const cur = years[years.length - 1], prev = years.length > 1 && years[years.length - 2].Y === y - 1 ? years[years.length - 2] : null;
    const salesSeries = [{ type: 'bar', label: String(y), color: '#ff0000', vals: cur.cols.map(x => (x ? sale(x) : null)) }];
    if (prev) salesSeries.push({ type: 'bar', label: String(y - 1), color: '#0070c0', vals: prev.cols.map(x => (x ? sale(x) : null)) });
    const c3 = chart(widths, `ក្រាហ្វិកបង្ហាញ ទិន្នន័យប្រៀបធៀបថាមពលលក់ ក្នុងប្រព័ន្ធបញ្ជូនជាតិ សម្រាប់${prev ? yl(y - 1) + ' និង' : ''}${yl(y)}`, salesSeries);
    const body3 = [[C(String(y), { cs: 2, al: 'c' }), ...yearCells(cur.cols, sale)]];
    let note = '';
    if (prev) {
      body3.push([C(String(y - 1), { cs: 2, al: 'c' }), ...yearCells(prev.cols, sale)]);
      const inc = i => { const a = cur.cols[i], p = prev.cols[i]; return a && p ? sale(a) - sale(p) : null; };
      body3.push([C('% Incremental', { cs: 2 }), ...KM_MONTHS.map((_, i) => { const p = prev.cols[i]; return Number.isFinite(inc(i)) ? N(inc(i) / sale(p), 'pct') : C(''); }), C('')]);
      body3.push([C('Incremental', { cs: 2 }), ...KM_MONTHS.map((_, i) => N(inc(i))), N(add(KM_MONTHS.map((_, i) => inc(i))), 'int', { b: true })]);
      const n = cur.cols.filter((x, i) => x && prev.cols[i]).length, sc = add(cur.cols.map((x, i) => (x && prev.cols[i] ? sale(x) : null))), sp = add(prev.cols.map((x, i) => (x && cur.cols[i] ? sale(x) : null)));
      if (n) note = `សម្គាល់៖ កំណើនថាមពលលក់សរុប រយៈពេល${kh(n)}ខែ ក្នុងឆ្នាំ${kh(y)}នេះ ធៀបនឹងឆ្នាំ${kh(y - 1)} មានការ${sc >= sp ? 'កើនឡើង' : 'ថយចុះ'} ${(Math.abs(sc / sp - 1) * 100).toFixed(2)}%`;
    }
    return { key: 'compare', sheet: 'Compare years', tab: '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: true,
      title: `ទិន្នន័យប្រៀបធៀបថាមពលលក់ និងថាមពលបាត់បង់ក្នុងប្រព័ន្ធបញ្ជូនជាតិ សម្រាប់${years.map(o => yl(o.Y)).join(' ')}`, note,
      cols: widths, blocks: [{ chart: c1, head: head('សរុប'), body: body1 }, { chart: c2, head: head('មធ្យម', '%'), body: body2 }, { chart: c3, head: head('សរុប'), body: body3 }], sign: signoff(m) };
  }

  /* ═══ X. Loss on the border import lines, shared at the interconnection point by line impedance ═══
     E = C × Z(source → border) ÷ Z(source → GS), from document X. The 230 kV Ban Hat line uses the share of its 2026 figures.
     Sample: A = the country's import into that line; loss rate near the document's. */
  const BORDER = [
    { key: 'bh115', title: 'ថាមពលបាត់បង់លើខ្សែបញ្ជូនពី GS Ban Hat មក GS ព្រះវិហារ', line: 'Laos Transmission Line 115kV (Line Impedance)', from: 'Ban Hat', to: 'PVH', kv: '115kV',
      country: 'EDL', share: 0.12, rate: 0.014, z: 3.24 / 18.57, zNote: 'LZ(Ω)-Bh = 3.24 Ohm (Ban Hat → Interconnection Point) · LZ(Ω)-Total = 18.57 Ohm (Ban Hat → Preah Vihear)' },
    { key: 'bh115ll', title: 'ថាមពលបាត់បង់លើខ្សែបញ្ជូនពី GS Ban Hat មក GS ព្រះវិហារ', line: 'Laos Transmission Line 115kV (Line Length)', from: 'Ban Hat', to: 'PVH', kv: '115kV',
      country: 'EDL', share: 0.12, rate: 0.014, z: 0.177, same: 'bh115', zNote: 'តាមប្រវែងខ្សែ៖ ចំណែក Ban Hat → Border = 0.177 នៃ Loss សរុប (តាមតួលេខឆ្នាំ២០២៦ ក្នុងឯកសារ)' },
    { key: 'bh230', title: 'ថាមពលបាត់បង់លើខ្សែបញ្ជូនពី GS Ban Hat មក GS ស្ទឹងត្រែង', line: 'Laos Transmission Line 230kV', from: 'Ban Hat', to: 'STR', kv: '230kV',
      country: 'EDL', share: 0.88, rate: 0.0045, z: 0.3708, zNote: 'ចំណែក Ban Hat → Border = 0.371 នៃ Loss សរុប (តាមតួលេខឆ្នាំ២០២៦ ក្នុងឯកសារ)' },
    { key: 'evn', title: 'ថាមពលបាត់បង់លើខ្សែបញ្ជូនពី GS Chau Doc មក GS តាកែវ', line: 'Chau Doc Transmission Line 220kV (Line 274, 275)', from: 'Chau Doc', to: 'TKO', kv: '220kV',
      country: 'EVN', share: 1, rate: 0.012, z: 1.89623 / 5.809015, zNote: 'Z(Ω) Line 274-CHD = 1.89623 Ohm · LZ(Ω) Line 274 Total = 5.809015 Ohm (Chau Doc → Takeo)' },
  ];
  /* Z of each border block comes from System Configuration (TrnConf), valid at the end of the month */
  const CONF_KEY = { bh115: 'bh115', bh115ll: 'bh115ll', bh230: 'bh230', evn: 'evn274' };
  function borderZ(L0, m) {
    const k = CONF_KEY[L0.key], v = typeof TrnConf !== 'undefined' && k ? TrnConf.borderAt(k, m) : null;
    if (!v) return { z: L0.z, note: L0.zNote };
    const u = v.method === 'len' ? 'km' : 'Ohm', lbl = v.method === 'len' ? 'LL' : 'LZ(Ω)';
    return { z: v.a / v.b, note: `${lbl} ${L0.from} → Border = ${v.a} ${u} · ${lbl} Total = ${v.b} ${u} (${v.lines}) · ចាប់ពី ${v.since}` };
  }
  function border(m) {
    const y = m.slice(0, 4), cols = yearCols(m);
    const sm = { b: false, small: true };
    const blocks = BORDER.map((B0,j) => {
      const L0 = Object.assign({}, B0, (({ z, note }) => ({ z, zNote: note }))(borderZ(B0, m)));
      const row = x => {
        const [a,b,stored] = D.border[j][idx(x)];
        if (![a,b,stored].every(Number.isFinite)) return null;
        const c = a-b, version = TrnConf.borderAt(CONF_KEY[B0.key],x);
        const e = version && version.by !== '—' ? c*version.a/version.b : stored;
        return {a,b,c,e,g:c-e};
      };
      const head = [
        [H('ខែ\nMonthly', { rs: 3 }), H(`${L0.from} to ${L0.to} Line ${L0.kv}`, { cs: 4 }), H(`${L0.from} to Border`, { cs: 2 }), H(`${L0.to} To Border`, { cs: 2 })],
        [H(`${L0.from} Sending-End (kWh)`), H(`${L0.to} Receiving-End (kWh)`), H('Energy Loss (kWh)'), H('Energy Loss (%)'), H('Total Energy Loss (kWh)'), H('Energy Loss (%)'), H('Energy Loss (kWh)'), H('Energy Loss (%)')],
        ['A', 'B', 'C=A-B', 'D=C/A', 'E=C×Z', 'F=E/A', 'G=C-E', 'H=G/A'].map(v => H(v, sm)),
      ];
      let available = false;
      const tot = { a: 0, b: 0, c: 0, e: 0, g: 0 };
      const body = KM_MONTHS.map((mn, i) => {
        const x = cols[i], r = x ? row(x) : null;
        if (r) available = true;
        if (r) Object.keys(tot).forEach(k => { tot[k] += r[k]; });
        return r ? [C(mn), N(r.a), N(r.b), N(r.c), N(ratio(r.c,r.a), 'pct'), N(r.e), N(ratio(r.e,r.a), 'pct'), N(r.g), N(ratio(r.g,r.a), 'pct')] : [C(mn), ...Array(8).fill(0).map(() => C(''))];
      });
      if (available) body.push({ total: true, cells: [C('Total', { b: true }), N(tot.a, 'int', { b: true }), N(tot.b, 'int', { b: true }), N(tot.c, 'int', { b: true }), N(ratio(tot.c, tot.a), 'pct', { b: true }),
        N(tot.e, 'int', { b: true }), N(ratio(tot.e, tot.a), 'pct', { b: true }), N(tot.g, 'int', { b: true }), N(ratio(tot.g, tot.a), 'pct', { b: true })] });
      return { caption: `${L0.title} ក្នុងឆ្នាំ${kh(y)} · ${L0.line}`, head, body, text: undefined, zNote: L0.zNote };
    });
    const notes = 'E តាមតម្លៃឯកសារដើម ឬតាម Z ដែលបានកែសម្រាប់ខែនីមួយៗ។ ' + BORDER.map(L0 => `${L0.from} → ${L0.to} ${L0.kv}: ${borderZ(L0, m).note}`).join(' · ');
    return { key: 'border', sheet: 'Border lines', tab: '', unit: 'Unit : kWh', org: true, orgLines: ORG, motto: true, landscape: true,
      title: `ថាមពលបាត់បង់លើខ្សែបញ្ជូនព្រំដែន (Line Loss To Border Import) ឆ្នាំ${kh(y)}`,
      note: 'Energy Line Loss to Border = [(ER sending − ER receiving) × Z(Ω) to the interconnection point] ÷ Z(Ω) total · ' + notes,
      cols: [12, 16, 16, 14, 10, 14, 10, 14, 10], blocks: blocks.map(({ zNote, text, ...bk }) => bk), sign: signoff(m) };
  }

  /* ═══ GS meters ═══ */
  const periodLabel = m => i18n.L('គិតត្រឹមខែ ' + UI.monthLabel(m), 'As of ' + UI.monthLabel(m));
  const typeName = id => { const t = TrnSite.TYPES.find(x => x.id === id); return t ? i18n.L(t.km, t.en) : id || '—'; };
  /* sites in service at the month end, with the meters of their bays energized by then */
  function meterGroups(m, f, details = false) {
    const end = SetupData.monthEnd(m);
    const out = [];
    ix().sites.forEach(site => {
      if (site.cod && site.cod > end) return;
      if (f.stype && site.type !== f.stype) return;
      const siteHit = hit(f.q, site.code, site.name, site.short);
      const bays = ix().bays(site.id).filter(b => !b.energized || b.energized <= end).map(bay => {
        let meters = ix().meters(bay.id).filter(x => !f.tbrand || x.brand === f.tbrand);
        if (!siteHit) meters = details ? meters.filter(x => hit(f.q, x.serial, x.brand, x.model, bay.bay, bay.to)) : [];
        return { bay, meters };
      }).filter(x => x.meters.length);
      if (bays.length) out.push({ site, bays, meters: bays.flatMap(x => x.meters) });
    });
    return out;
  }
  function meterSummary(m, f = {}) {
    const list = meterGroups(m, f).sort((a, b) => typeName(a.site.type).localeCompare(typeName(b.site.type)) || String(a.site.code).localeCompare(String(b.site.code), undefined, { numeric: true }));
    const used = TrnMeter.BRANDS.filter(br => list.some(x => x.meters.some(mt => mt.brand === br)));
    const brands = used.length ? used : ['Landis+Gyr'];
    const head = [[H('ល.រ', { rs: 2 }), H('ទីតាំង', { cs: 2, rs: 2 }), H('ម៉ាកនាឡិកាស្ទង់', { cs: brands.length }), H('Main', { rs: 2 }), H('Backup', { rs: 2 }), H('ចំនួនសរុប', { rs: 2 })],
      brands.map(br => H(br, { b: false }))];
    const body = [], tot = { br: brands.map(() => 0), main: 0, back: 0, all: 0 };
    let no = 0, i = 0;
    while (i < list.length) {
      const type = list[i].site.type, group = list.filter(x => x.site.type === type);
      group.forEach(({ site, meters }, k) => {
        const counts = brands.map(br => meters.filter(x => x.brand === br).length);
        const main = meters.filter(x => x.role === 'Main').length, back = meters.filter(x => x.role === 'Backup').length;
        counts.forEach((n, j) => { tot.br[j] += n; }); tot.main += main; tot.back += back; tot.all += meters.length;
        body.push([C(++no, { al: 'c' }), ...(k === 0 ? [C(typeName(type), { rs: group.length, al: 'c' })] : []), C(site.code + ' · ' + site.name),
          ...counts.map(n => C(n || '', { al: 'c' })), C(main || '', { al: 'c' }), C(back || '', { al: 'c' }), C(meters.length, { al: 'c', b: true })]);
      });
      i += group.length;
    }
    if (body.length) body.push({ total: true, cells: [C('សរុប', { cs: 3, al: 'c', b: true }), ...tot.br.map(n => C(n, { al: 'c', b: true })), C(tot.main, { al: 'c', b: true }), C(tot.back, { al: 'c', b: true }), C(tot.all, { al: 'c', b: true })] });
    return { key: 'meters', sheet: 'GS meter summary',
      title: i18n.L('ចំនួននាឡិកាស្ទង់តាមអនុស្ថានីយ និងម៉ាក', 'GS meters by site and brand') + ' · ' + periodLabel(m),
      org: false, landscape: false, cols: [6, 14, 30, ...brands.map(() => 12), 10, 10, 12], blocks: [{ head, body }] };
  }
  function meterRegister(m, f = {}) {
    const head = [[H('ល.រ', { rs: 2 }), H('ទ្វារចរន្ត', { rs: 2 }), H('ទីតាំងប្រើប្រាស់ចរន្ត', { rs: 2 }), H('CT', { rs: 2 }), H('VT', { rs: 2 }), H('នាឡិកាស្ទង់', { cs: 8 })],
      [H('Main / Backup', { b: false }), H('អត្តលេខ', { b: false }), H('ម៉ាក', { b: false }), H('កម្លាំងចរន្ត (A)', { b: false }), H('តង់ស្យុង (V)', { b: false }),
        H('កម្រិតលម្អៀង', { b: false }), H('ឆ្នាំផលិត', { b: false }), H('មេគុណ', { b: false })]];
    const blocks = meterGroups(m, f, true).map(({ site, bays }, index) => ({
      caption: (index + 1) + '. ' + site.code + ' · ' + site.name + ' (' + typeName(site.type) + ')',
      head,
      body: bays.flatMap(({ bay, meters }, i) => meters.map((x, k) => [
        ...(k === 0 ? [C(i + 1, { rs: meters.length, al: 'c' }), C(bay.bay, { rs: meters.length, al: 'c' }), C(bay.to || '', { rs: meters.length }),
          C(bay.ct || '', { rs: meters.length, al: 'c' }), C(bay.vt || '', { rs: meters.length, al: 'c' })] : []),
        C(x.role || '—', { al: 'c' }), C(x.serial || '—', { al: 'c' }), C(x.brand === 'Other' ? x.model || 'Other' : x.brand, { al: 'c' }),
        C(x.cur || '', { al: 'c' }), C(x.volt || '', { al: 'c' }), C(x.cls || '', { al: 'c' }), C(x.year || '', { al: 'c' }), C(x.mult || '', { al: 'c' }),
      ])),
    }));
    return { key: 'register', sheet: 'GS meter details',
      title: i18n.L('ព័ត៌មានលម្អិតនាឡិកាស្ទង់តាមអនុស្ថានីយ', 'GS meter details') + ' · ' + periodLabel(m),
      org: false, landscape: true, cols: [5, 10, 22, 10, 10, 10, 13, 12, 10, 17, 10, 9, 8], blocks };
  }

  const REGS = [['1.8.0', 'P kWh'], ['2.8.0', 'P kWh'], ['3.8.0', 'Q kVarh'], ['4.8.0', 'Q kVarh']];
  const prevMonth = m => { const [y, mo] = m.split('-').map(Number); return mo === 1 ? (y - 1) + '-12' : y + '-' + String(mo - 1).padStart(2, '0'); };
  function measured(site, mt, reg, m, period) {
    const readingKey = TrnMeter.readingKey(mt.id, reg);
    const start = mt.regStart?.[reg];
    const current = period?.current[readingKey];
    const previous = start?.install?.slice(0, 7) === m ? { value: start.first } : period?.previous[readingKey];
    if (current || previous) {
      const energy = SetupData.recordedMeterEnergy(period, readingKey, mt, reg, mt.mult);
      return { od: previous?.value, nw: current?.value, mult: current?.mult ?? mt.mult, e: energy?.energy };
    }
    if (!detail(m)) return {};
    const key=site.code+'|'+String(mt.serial).replace(/\s/g,'').replace(/^0+/,'');
    const r=TrnReadingData[key]?.[idx(m)]?.[REGS.findIndex(pair=>pair[0]===reg)];
    if (!r) return {};
    const [od,nw,mult]=r;
    return {od,nw,mult,e:Math.round((nw-od)*mult*1e6)/1e6};
  }
  // Use the station's own cell references. The same OBIS code can have opposite
  // directions on different bays. Only label a result as recomputed when every
  // reference resolves and the result reconciles with the original balance.
  function formulaRows(site,bays,m) {
    const meters = new Map();
    for (const b of bays) for (const mt of ix().meters(b.id)) {
      const id = String(mt.serial).replace(/\s/g,'').replace(/^0+/,'');
      meters.set(id,meters.has(id) ? null : mt);
    }
    const resolve = terms => {
      if (!terms) return null;
      let sum = 0;
      for (const [id,reg,sign] of terms) {
        const mt = meters.get(id);
        if (!mt) return null;
        const {e} = measured(site,mt,REGS[reg][0],m);
        if (!Number.isFinite(e)) return null;
        sum += sign * e;
      }
      return sum;
    };
    return (TrnReadingTotals[site.code]?.[idx(m)] || []).map(([label,a,b,aux,loss,ra,rb,rc])=>{
      const x=resolve(ra), y=resolve(rb), z=aux===null ? 0 : resolve(rc);
      const ok=[x,y,z].every(Number.isFinite) && Math.abs(x-a)<0.01 && Math.abs(y-b)<0.01
        && Math.abs(z-(aux??0))<0.01 && Math.abs(x-y-z-loss)<0.01;
      const l=ok ? x-y-z : loss;
      return [C(label,{cs:3}),C(ok?'អំណាន':'Excel GS',{cs:2}),N(ok?x:a,'dec2',{cs:2}),N(ok?y:b,'dec2',{cs:2}),
        N(aux,'dec2',{cs:2}),N(l,'dec2',{cs:2}),N(ratio(l,a),'pct',{cs:2})];
    });
  }
  const groupName = g => ({ line230: 'TRANSMISSION LINE 230KV', line115: 'TRANSMISSION LINE 115KV', tr: 'TRANSFORMER', mv: 'FEEDER 22KV', aux: 'AUXILIARY' })[g] || String(g || '').toUpperCase();
  const dmy = d => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
  /* sites that have meters, for the site picker; the document's own GS (GS4) first */
  function readingSites() {
    const list = ix().sites.filter(x => ix().siteMeters(x.id).length);
    return list.sort((a, b) => (b.code === 'GS4') - (a.code === 'GS4') || String(a.code).localeCompare(String(b.code), undefined, { numeric: true }));
  }
  function readings(m, f = {}) {
    const sites = readingSites();
    const site = sites.find(x => x.id === f.site) || sites[0];
    const blank = { key: 'readings', sheet: 'Readings', org: true, orgLines: ORG, motto: true, landscape: false, title: 'តារាងសំរង់ថាមពលអគ្គិសនី', cols: [5], blocks: [{ head: [], body: [] }] };
    if (!site) return blank;
    const recorded = SetupData.recordedReadingPeriod(m);
    const end = SetupData.monthEnd(m), prevEnd = SetupData.monthEnd(prevMonth(m));
    const archived = detail(m);
    const all = ix().bays(site.id).filter(b => (!b.energized || b.energized <= end) && (!site.cod || site.cod <= end) &&
      ((archived && b.doc) || (b.kind !== 'spare' && ix().meters(b.id).some(mt => mt.role === 'Main' && mt.siteId === site.id))));
    const order = ['line230', 'line115', 'tr', 'mv', 'aux'];
    const bays = all.filter(b => hit(f.q, b.bay, b.to, ...ix().meters(b.id).map(x => x.serial)))
      .sort((a, b) => (order.indexOf(a.group) + 1 || 9) - (order.indexOf(b.group) + 1 || 9));
    const sm = { b: false, small: true };
    const head = [
      [H('បរិយាយ', { cs: 2, rs: 2 }), H('ទ្វារចរន្ត', { rs: 2 }), H('លេខនាឡិកាស្ទង់', { cs: 2, rs: 2 }), H('CT (A)', { rs: 2 }), H('VT (kV)', { rs: 2 }),
        H('ថាមពល', { cs: 3, rs: 2 }), H('មុខគុណ', { rs: 2 }), H('លេខអំណានថ្មី'), H('លេខអំណានចាស់'), H('ថាមពលសរុប', { cs: 2 })],
      [H(dmy(end), sm), H(dmy(prevEnd), sm), H('P (kWh)', sm), H('Q (kVarh)', sm)],
    ];
    const body = [];
    let no = 0;
    const groups = [...new Set(bays.map(b => b.group))];
    groups.forEach(g => {
      const gb = bays.filter(b => b.group === g).map(b => ({ b, meters: ix().meters(b.id).slice().sort((x, y) => (x.role === 'Backup') - (y.role === 'Backup')) })).filter(x => x.meters.length);
      const gRows = gb.reduce((n, x) => n + x.meters.length * 4, 0);
      gb.forEach(({ b, meters }, bi) => {
        const bRows = meters.length * 4;
        meters.forEach((mt, mi) => REGS.forEach(([reg, unit], ri) => {
          const row = [];
          if (bi === 0 && mi === 0 && ri === 0) row.push(C(groupName(g), { rs: gRows, al: 'c', vert: true, b: true }));
          if (mi === 0 && ri === 0) row.push(C(b.to || '', { rs: bRows, al: 'c' }), C(b.bay, { rs: bRows, al: 'c' }));
          if (ri === 0) row.push(C(mt.role === 'Backup' ? 'B' : 'M', { rs: 4, al: 'c' }), C(mt.serial || '—', { rs: 4, al: 'c' }), C(b.ct || '', { rs: 4, al: 'c' }), C(b.vt || '', { rs: 4, al: 'c' }));
          const {od=null,nw=null,mult=null,e=null}=measured(site,mt,reg,m,recorded);
          row.push(C(++no, { al: 'c', small: true }), C(reg, { al: 'c' }), C(unit, { al: 'c', small: true }), C(mult, { al: 'c' }),
            N(nw, 'dec2'), N(od, 'dec2'), N(unit.startsWith('P') ? e : null), N(unit.startsWith('Q') ? e : null));
          body.push(row);
        }));
      });
    });
    const sum = [[H('កម្រិត',{cs:3}),H('ប្រភព',{cs:2}),H('ចូល',{cs:2}),H('ចេញ',{cs:2}),H('Aux',{cs:2}),H('Loss (kWh)',{cs:2}),H('%',{cs:2})]];
    const sumBody = f.q || !archived ? [] : formulaRows(site,all,m);
    const lastDay = kh(end.slice(8, 10));
    return { key: 'readings', sheet: 'Readings ' + site.code, tab: `ថ្ងៃទី${lastDay} ម៉ោង ២៤:០០`, unit: '', org: true, orgLines: ORG, motto: true, landscape: false,
      title: `តារាងសំរង់ថាមពលអគ្គិសនីនៅ${['gs', 'gs_cust', 'mobile'].includes(site.type) ? 'អនុស្ថានីយអគ្គិសនី ' : ' '}${site.name || site.code}\nប្រចាំខែ${monthName(m)} ឆ្នាំ${kh(m.slice(0, 4))}`,
      cols: [5, 20, 8, 4, 11, 9, 8, 4, 6, 7, 6, 14, 14, 13, 13],
      blocks: [{ head, body }, ...(sumBody.length && !f.q ? [{ caption: 'តុល្យភាពតាមសន្លឹក GS · អំណាន = គណនាឡើងវិញ · Excel GS = តម្លៃពីឯកសារ', head: sum, body: sumBody }] : [])], sign: signoff(m) };
  }

  const MONTHLY = ['cover', 'src', 'gs', 'lines', 'gsloss', 'graph', 'monthly', 'compare', 'border', 'aux', 'concept'];
  const TAB_LABELS = {
    cover:   ['លិខិតជូន', 'Cover letter'],
    graph:   ['ក្រាបថាមពលបញ្ជូន', 'Energy transmitted'],
    compare: ['ប្រៀបធៀបឆ្នាំ', 'Year comparison'],
    aux: ['ការប្រើប្រាស់ផ្ទាល់','Auxiliary'],
    concept: ['គោលការណ៍គណនា','Calculation'],
    border:  ['ខ្សែព្រំដែន', 'Border lines'],
    src:     ['ប្រភព', 'Sources'],
    gs:      ['តាម GS', 'By GS'],
    lines:   ['ខ្សែបញ្ជូន', 'Lines'],
    gsloss:  ['Bus Bar និងត្រង់ស្វូ', 'Busbar and TR'],
    monthly: ['សរុបប្រចាំខែ', 'Monthly summary'],
  };
  /* every part, in the order of the printed set «System Loss Calculation DATA»: the PDF and Excel of any part export them all */
  function monthlySheets(m,f={},part) {
    const builders = {cover,src:sources,gs:byGs,lines,gsloss:gsLoss,graph,monthly,compare,border,aux:auxiliary,concept};
    const latest=yearCols(m).filter(Boolean).at(-1);
    return MONTHLY.map(key=>{
      const active=['cover','lines','gsloss'].includes(key);
      /* every part is drawn even for a period without data: the form with blank cells */
      const none = key!=='concept' && (!latest || (key!=='compare' && !detail(latest)) || (active && !periodMonths(m).length));
      const at = active && UI.isYtd() && latest ? latest : m;
      if (!none) return builders[key](at, !part || part===key ? f : {});
      BLANK = true;
      try { return builders[key](at, !part || part===key ? f : {}); } finally { BLANK = false; }
    });
  }
  return { MONTHLY, TAB_LABELS, monthlySheets, auxiliary, concept, detail, lossParts, BORDER, readings, readingSites, cover, sources, byGs, lines, gsLoss, graph, monthly, compare, border, meterSummary, meterRegister, typeName };
})();
