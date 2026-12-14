'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnConf — settings of the Transmission Department (System Configuration)
   From the files in «2 . Calculation»:
   · Border line parameters  «X. Line Loss To Border Import-2026.xlsx»
       Loss to Border = [(ER sending − ER receiving) × LZ(Ω) to the interconnection point] ÷ LZ(Ω) total
       (Ban Hat 115 kV also by line length: LL to the border ÷ LL total)
   · Loss formulas by level  «Concept of Energy Loss Calculation-V4.docx»
       Line Loss (230 & 115 kV) · HV loss up to TR · MV loss up to outgoing 22 kV · loss to 22 kV generation import
   · Loss history            «VI. MD Loss -24-25-26 - Update.xlsx» (yearly % of the national transmission system)
   Every change has a date and a reason, and goes to the audit log.
   Prototype: kept in this browser (localStorage).
   ═══════════════════════════════════════════════════════════ */
const TrnConf = (() => {
  const L = (km, en) => i18n.L(km, en);
  const K = { border: 'trnconf_border', plan: 'trnconf_plan', log: 'trnconf_log' };
  const today = () => new Date().toISOString().slice(0, 10);

  /* ── border lines: a = to the interconnection point, b = whole line (Ω, or km for the length method) ── */
  const BORDER_BASE = [
    { key: 'bh115',   name: 'Ban Hat → Preah Vihear 115 kV', lines: 'Line 173 / 174', partner: 'EDL', method: 'z',   a: 3.24,    b: 18.57,    since: '2026-01-01' },
    { key: 'bh115ll', name: 'Ban Hat → Preah Vihear 115 kV', lines: 'Line 173 / 174', partner: 'EDL', method: 'len', a: 11.72,   b: 66.2,     since: '2026-01-01' },
    { key: 'bh230',   name: 'Ban Hat → Stung Treng 230 kV',  lines: 'Line 276 / 277', partner: 'EDL', method: 'z',   a: 7.496,   b: 20.214,   since: '2026-01-01' },
    { key: 'evn274',  name: 'Chau Doc → Takeo 220 kV',       lines: 'Line 274',       partner: 'EVN', method: 'z',   a: 1.89623, b: 5.809015, since: '2026-01-01' },
    { key: 'evn275',  name: 'Chau Doc → Takeo 220 kV',       lines: 'Line 275',       partner: 'EVN', method: 'z',   a: 1.87304, b: 5.80234,  since: '2026-01-01' },
  ];
  const METHODS = [
    { id: 'z',   km: 'Impedance LZ (Ω)', en: 'Impedance LZ (Ω)', unit: 'Ω' },
    { id: 'len', km: 'ប្រវែងខ្សែ (km)',   en: 'Line length (km)', unit: 'km' },
  ];
  /* versions of each border line: the base, then the changes made here */
  function borderVersions(key) {
    const base = BORDER_BASE.find(b => b.key === key); if (!base) return [];
    const ed = (Storage.get(K.border) || {})[key] || [];
    return [Object.assign({ reason: L('តាមឯកសារ «X. Line Loss To Border Import-2026»', 'From «X. Line Loss To Border Import-2026»'), by: '—' }, base)]
      .concat(ed.map(v => Object.assign({}, base, v))).sort((x, y) => x.since.localeCompare(y.since));
  }
  /* the version valid on a day (yyyy-mm-dd) or at the end of a month (yyyy-mm) */
  function borderAt(key, d) {
    const day = !d ? today() : d.length === 7 ? d + '-31' : d;
    const vs = borderVersions(key).filter(v => v.since <= day);
    return vs.length ? vs[vs.length - 1] : borderVersions(key)[0] || null;
  }
  const borders = d => BORDER_BASE.map(b => borderAt(b.key, d));
  /* share of the line loss on the partner's side of the border */
  const ratio = (key, d) => { const v = borderAt(key, d); return v && v.b > 0 ? v.a / v.b : null; };
  function checkBorder(key, x) {
    const e = [], a = +x.a, b = +x.b;
    if (!BORDER_BASE.some(o => o.key === key)) e.push(L('រកមិនឃើញខ្សែព្រំដែន', 'Border line not found'));
    if (!(a > 0)) e.push(L('តម្លៃដល់ចំណុចព្រំដែនត្រូវធំជាង 0', 'The value to the border point must be above 0'));
    if (!(b > 0)) e.push(L('តម្លៃសរុបខ្សែត្រូវធំជាង 0', 'The whole-line value must be above 0'));
    else if (a > b) e.push(L('តម្លៃដល់ព្រំដែន មិនអាចលើសតម្លៃសរុបខ្សែ', 'The value to the border cannot exceed the whole line'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.since || '')) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ពី', 'The start date is required'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'The reason is required'));
    return e;
  }
  function saveBorder(key, x, by) {
    const e = checkBorder(key, x); if (e.length) return e;
    const all = Storage.get(K.border) || {}, old = borderAt(key, x.since), v = { a: +x.a, b: +x.b, since: x.since, reason: String(x.reason).trim(), by: by || '—' };
    all[key] = (all[key] || []).filter(o => o.since !== v.since).concat(v);
    Storage.set(K.border, all);
    const base = BORDER_BASE.find(b => b.key === key), u = (METHODS.find(m => m.id === base.method) || {}).unit;
    log('border', base.name + ' · ' + base.lines, `${old.a}/${old.b} ${u}`, `${v.a}/${v.b} ${u}`, v.since, v.reason, v.by);
    DataService.logAudit(L('កែប្រែប៉ារ៉ាម៉ែត្រខ្សែព្រំដែន', 'Edit border line parameter'), base.name + ' · ' + base.lines, `${old.a}/${old.b} → ${v.a}/${v.b} ${u} · ${v.since}`, 'trn');
    return [];
  }

  /* ── plants that feed in at 22 kV inside a GS («III.22kV.-.import loss» of «2026_HV Loss(out Going).xlsx»):
        their loss is the «Loss នាំចូល 22 kV» level; % = Σ loss ÷ A (energy into the transmission system) ── */
  const NOT_ADDED = 'មិនបូកទេ · យកនៅក្នុង GS TPH ដូចគ្នា (ឯកសារ)';
  const IMP22_BASE = [
    { key: 'kcn60',  doc: 'Sustainable KCN 60MW+27MW', plant: 'SNTS (KCN-60MW)',             include: true },
    { key: 'pst60',  doc: 'Sustainable PST 60MW',      plant: 'SNTS (PST-60MW)',             include: true },
    { key: 'pst30',  doc: 'Infinitive PST 30MW',       plant: 'SNTI (PST-30MW)',             include: true },
    { key: 'kcn100', doc: 'Optimizer 100MW+23MW',      plant: 'SNTO (KCN-100MW)',            include: true },
    { key: 'dyn60',  doc: 'Dynamic 60MW',              plant: 'SNTD (KCN-60MW)',             include: false, note: NOT_ADDED },
    { key: 'dmf30',  doc: 'DMF 30MW',                  plant: 'Dynamic Fusion (KCN-30MW)',   include: false, note: NOT_ADDED },
    { key: 'bye300', doc: 'BYE 300MW',                 plant: 'Bayan Energy (KCN-300MW)',    include: true },
    { key: 'sntz10', doc: 'SNTZ 10MW',                 plant: '',                            include: true },
    { key: 'msgp20', doc: 'MSGP 20MW',                 plant: 'Minebea (MSGP, PST-20MW)',    include: true },
    { key: 'sntv60', doc: 'SNTV 60MW',                 plant: '',                            include: true },
    { key: 'c3',     doc: 'C3',                        plant: 'C3 (GM, CAT)',                include: true },
    { key: 'c5',     doc: 'C5',                        plant: 'C5 (MIT)',                    include: true },
    { key: 'c6',     doc: 'C6',                        plant: 'C6 (WAR)',                    include: true },
  ];
  function imp22() {
    const ed = Storage.get('trnconf_imp22') || {};
    return IMP22_BASE.map(b => Object.assign({}, b, ed[b.key] || {}));
  }
  /* names of the plants counted, for the reports */
  const imp22Plants = () => imp22().filter(r => r.include && r.plant).map(r => r.plant);
  function setImp22(key, x, by) {
    const e = [], base = IMP22_BASE.find(b => b.key === key);
    if (!base) e.push(L('រកមិនឃើញជួរ', 'Row not found'));
    if (x.plant && typeof GenReport !== 'undefined' && !GenReport.rows().some(p => p.name === x.plant)) e.push(L('រោងចក្រនេះមិនមានក្នុងបញ្ជីរោងចក្រ', 'This plant is not in the plant register'));
    if (x.include && !x.plant) e.push(L('ត្រូវជ្រើសរោងចក្រ មុននឹងបូកបញ្ចូល', 'Choose the plant before counting it'));
    if (!x.date) e.push(L('ត្រូវបញ្ចូលកាលបរិច្ឆេទ', 'The date is required'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'The reason is required'));
    if (e.length) return e;
    const old = imp22().find(r => r.key === key), ed = Storage.get('trnconf_imp22') || {};
    ed[key] = { plant: x.plant || '', include: !!x.include, note: String(x.reason).trim() };
    Storage.set('trnconf_imp22', ed);
    const f = r => (r.include ? L('បូក', 'counted') : L('មិនបូក', 'not counted')) + ' · ' + (r.plant || '—');
    log('imp22', base.doc, f(old), f(ed[key]), x.date, String(x.reason).trim(), by);
    DataService.logAudit(L('កែប្រែរោងចក្រនាំចូល 22 kV', 'Edit 22 kV import plant'), base.doc, f(old) + ' → ' + f(ed[key]), 'trn');
    return [];
  }

  /* ── loss plan of the national transmission system: % by level, by year ── */
  const LEVELS = [
    { id: 'total', km: 'Loss សរុបប្រព័ន្ធបញ្ជូន',          en: 'Total transmission system loss' },
    { id: 'line',  km: 'Line Loss 230 & 115 kV',             en: 'Line loss 230 & 115 kV' },
    { id: 'hv',    km: 'HV Loss ដល់ត្រង់ស្វូ (Bus Bar + TR)', en: 'HV loss up to TR (busbar + TR)' },
    { id: 'mv',    km: 'MV Loss ដល់ Outgoing 22 kV',         en: 'MV loss up to outgoing 22 kV' },
    { id: 'imp22', km: 'Loss នាំចូល 22 kV',                  en: 'Loss of 22 kV import' },
  ];
  /* actual yearly loss % of the national transmission system, from «VI. MD Loss -24-25-26 - Update.xlsx» */
  const HISTORY = [
    { year: 2021, pct: 2.65 }, { year: 2022, pct: 2.69 }, { year: 2023, pct: 2.43 }, { year: 2024, pct: 2.98 }, { year: 2025, pct: 3.06 },
  ];
  /* ── reading days (minutes 18-11-2026: readings twice a month) ──
     Loss: day 1 00:00 to the last day 24:00 (fixed by the loss sheets).
     Billing of large customers bought straight from a GS: (day+1) of the month before 00:00 to «day» 24:00, day 27 in the documents.
     The reading window after month end is the «Missing reading» days of the thresholds (trn_miss). */
  const KR = 'trnconf_read';
  const BILL_BASE = { day: 27, since: '2025-01-01', reason: L('តាមឯកសារ (ថ្ងៃទី ២៧ សម្រាប់ Billing)', 'From the documents (day 27 for billing)'), by: '—' };
  const billVersions = () => [BILL_BASE].concat(Storage.get(KR) || []).sort((a, b) => a.since.localeCompare(b.since));
  function billDay(d) { const day = !d ? today() : d.length === 7 ? d + '-31' : d; const vs = billVersions().filter(v => v.since <= day); return (vs[vs.length - 1] || BILL_BASE).day; }
  function checkBill(x) {
    const e = [], n = +x.day;
    if (!Number.isInteger(n) || n < 1 || n > 28) e.push(L('ថ្ងៃស្រង់ត្រូវនៅចន្លោះ ១ ដល់ ២៨', 'The reading day must be from 1 to 28'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.since || '')) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ពី', 'The start date is required'));
    else if (billVersions().some(v => v.since === x.since)) e.push(L('មានការកំណត់ចាប់ផ្តើមថ្ងៃនេះរួចហើយ', 'A setting already starts on this date'));
    if (Number.isInteger(n) && x.since && n === billDay(x.since)) e.push(L('ថ្ងៃស្រង់ដូចតម្លៃដែលកំពុងប្រើ', 'Same day as the one in use'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'The reason is required'));
    return e;
  }
  function setBill(x, by) {
    const e = checkBill(x); if (e.length) return e;
    const old = billDay(x.since), v = { day: +x.day, since: x.since, reason: String(x.reason).trim(), by: by || '—' };
    Storage.set(KR, (Storage.get(KR) || []).concat(v));
    log('read', L('ថ្ងៃស្រង់ Billing អតិថិជនធំ', 'Large-customer billing day'), String(old), String(v.day), v.since, v.reason, v.by);
    DataService.logAudit(L('កែប្រែថ្ងៃស្រង់អំណាន', 'Edit reading day'), L('Billing អតិថិជនធំ', 'Large-customer billing'), `${old} → ${v.day} · ${v.since}`, 'trn');
    return [];
  }

  const PLAN_YEARS = [2026, 2027];
  const plan = year => ((Storage.get(K.plan) || {})[year]) || {};
  function setPlan(year, level, value, date, reason, by) {
    const e = [];
    if (!PLAN_YEARS.includes(+year)) e.push(L('ឆ្នាំមិនត្រឹមត្រូវ', 'Unknown year'));
    if (!LEVELS.some(l => l.id === level)) e.push(L('កម្រិតមិនត្រឹមត្រូវ', 'Unknown level'));
    if (value !== null && !(value >= 0 && value < 100)) e.push(L('ផែនការ % ត្រូវនៅចន្លោះ 0 និង 100', 'The plan % must be between 0 and 100'));
    if (!date) e.push(L('ត្រូវបញ្ចូលកាលបរិច្ឆេទ', 'The date is required'));
    if (!String(reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'The reason is required'));
    if (e.length) return e;
    const all = Storage.get(K.plan) || {}, p = all[year] = all[year] || {}, old = p[level] ?? null;
    if (value === null) delete p[level]; else p[level] = value;
    Storage.set(K.plan, all);
    const lv = LEVELS.find(l => l.id === level), f = v => v === null || v === undefined ? '—' : (+v).toFixed(2) + '%';
    log('plan', year + ' · ' + L(lv.km, lv.en), f(old), f(value), date, String(reason).trim(), by);
    DataService.logAudit(L('កែប្រែផែនការ Loss បញ្ជូន', 'Edit transmission loss plan'), year + ' · ' + L(lv.km, lv.en), f(old) + ' → ' + f(value), 'trn');
    return [];
  }

  /* ── change history of these settings ── */
  function log(kind, item, from, to, date, reason, by) {
    const l = Storage.get(K.log) || [];
    l.push({ kind, item, from, to, date, reason, by: by || '—', at: new Date().toISOString().replace('T', ' ').slice(0, 16) });
    Storage.set(K.log, l);
  }
  const changes = kind => (Storage.get(K.log) || []).filter(x => !kind || x.kind === kind).slice().reverse();

  /* ── loss formulas by level (the concept document); versions as in TrnData.FORMULAS ── */
  const FORMULAS = [
    { key: 'f_line',   level: 'line',  expr: '(Sending − Receiving) / Sending' },
    { key: 'f_busbar', level: 'hv',    expr: '(ΣImport − ΣExport) / ΣImport' },
    { key: 'f_tr',     level: 'hv',    expr: '(TR Import − TR Incoming) / TR Import' },
    { key: 'f_mv',     level: 'mv',    expr: '(Incoming + Import 22 kV − Outgoing − Aux) / (Incoming + Import 22 kV)' },
    { key: 'f_imp22',  level: 'imp22', expr: 'Σ Loss នាំចូល 22 kV តាមរោងចក្រ ÷ A' },
    { key: 'f_gs',     level: 'total', expr: '(Busbar + TR + MV) / ΣBusbar Import' },
    { key: 'f_system', level: 'total', expr: 'Line + TR + 22 kV + Import 22 kV  ÷  A (ថាមពលបញ្ជូនសរុប)' },
    { key: 'f_border', level: 'line',  expr: '(ER sending − ER receiving) × LZ(Ω) to border ÷ LZ(Ω) total' },
  ];

  /* ── editable formulas (the Transmission Dept asked to edit the network formulas, minutes 18-11-2026) ──
     Each change is a new version with a start date and a reason; earlier days keep the old version,
     so a month split by a network change uses the version valid on each day.
     A new formula (for example for a mobile TR or a T-connection) is added with its level and start date. */
  const KF = 'trnconf_fx';
  const fxStore = () => Object.assign({ ver: {}, add: [] }, Storage.get(KF) || {});
  const seedOf = key => { const v = typeof TrnData !== 'undefined' && (TrnData.FORMULAS || []).find(f => f.key === key); return v ? { ver: v.ver, since: v.from + '-01' } : { ver: 'v1', since: '2026-01-01' }; };
  function fxList() {
    const st = fxStore();
    return FORMULAS.map(f => Object.assign({ custom: false }, f)).concat(st.add.map(f => Object.assign({ custom: true }, f)));
  }
  const fxName = f => f.custom ? L(f.km, f.en || f.km) : i18n.t(f.key);
  function fxVersions(key) {
    const f = fxList().find(x => x.key === key); if (!f) return [];
    const st = fxStore(), first = f.custom ? { ver: 'v1', since: f.since, expr: f.expr, reason: f.reason, by: f.by }
      : Object.assign({ expr: f.expr, reason: L('តាមឯកសារ «Concept of Energy Loss Calculation-V4»', 'From «Concept of Energy Loss Calculation-V4»'), by: '—' }, seedOf(key));
    return [first].concat(st.ver[key] || []).sort((x, y) => x.since.localeCompare(y.since));
  }
  /* the version valid on a day (yyyy-mm-dd, default today) */
  function fxAt(key, d) {
    const day = d || today(), vs = fxVersions(key), ok = vs.filter(v => v.since <= day);
    return ok.length ? ok[ok.length - 1] : null;
  }
  function fxState(key, v) { const cur = fxAt(key); return v.since > today() ? 'future' : cur && cur.since === v.since ? 'current' : 'old'; }
  function checkFx(key, x) {
    const e = [], vs = fxVersions(key);
    if (!vs.length) e.push(L('រកមិនឃើញរូបមន្ត', 'Formula not found'));
    if (!String(x.expr || '').trim()) e.push(L('ត្រូវបញ្ចូលរូបមន្ត', 'The formula is required'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.since || '')) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ពី', 'The start date is required'));
    else if (vs.some(v => v.since === x.since)) e.push(L('មានកំណែដែលចាប់ផ្តើមថ្ងៃនេះរួចហើយ', 'A version already starts on this date'));
    else if (vs.length && x.since < vs[0].since) e.push(L('ថ្ងៃចាប់ពី មិនអាចមុនកំណែដំបូង', 'The start date cannot be before the first version'));
    if (vs.length && x.since && String(x.expr || '').trim() === (fxAt(key, x.since) || {}).expr) e.push(L('រូបមន្តដូចកំណែដែលកំពុងប្រើនៅថ្ងៃនោះ', 'Same formula as the version in use on that date'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'The reason is required'));
    return e;
  }
  function saveFx(key, x, by) {
    const e = checkFx(key, x); if (e.length) return e;
    const st = fxStore(), vs = fxVersions(key), f = fxList().find(o => o.key === key), old = fxAt(key, x.since) || vs[0];
    const v = { ver: 'v' + (Math.max(...vs.map(o => parseInt(String(o.ver).replace(/\D/g, ''), 10) || 0)) + 1), since: x.since, expr: String(x.expr).trim(), reason: String(x.reason).trim(), ref: String(x.ref || '').trim(), by: by || '—' };
    st.ver[key] = (st.ver[key] || []).concat(v);
    Storage.set(KF, st);
    log('formula', fxName(f) + ' · ' + v.ver, old.expr, v.expr, v.since, v.reason, v.by);
    DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), fxName(f), `${old.ver} → ${v.ver} · ${v.expr} · ${v.since}`, 'trn');
    return [];
  }
  function checkAdd(x) {
    const e = [], name = String(x.km || '').trim();
    if (!LEVELS.some(l => l.id === x.level)) e.push(L('ត្រូវជ្រើសកម្រិត', 'Choose the level'));
    if (!name) e.push(L('ត្រូវបញ្ចូលឈ្មោះរូបមន្ត', 'The formula name is required'));
    else if (fxList().some(f => fxName(f).toLowerCase() === name.toLowerCase() || (f.custom && f.km.toLowerCase() === name.toLowerCase()))) e.push(L('ឈ្មោះរូបមន្តនេះមានរួចហើយ', 'This formula name already exists'));
    if (!String(x.expr || '').trim()) e.push(L('ត្រូវបញ្ចូលរូបមន្ត', 'The formula is required'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.since || '')) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ពី', 'The start date is required'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'The reason is required'));
    return e;
  }
  function addFx(x, by) {
    const e = checkAdd(x); if (e.length) return e;
    const st = fxStore(), f = { key: 'fx_' + Date.now().toString(36), level: x.level, km: String(x.km).trim(), en: String(x.en || '').trim(), expr: String(x.expr).trim(),
      scope: String(x.scope || '').trim(), since: x.since, reason: String(x.reason).trim(), by: by || '—' };
    st.add.push(f); Storage.set(KF, st);
    log('formula', f.km + ' · v1', '—', f.expr, f.since, f.reason, f.by);
    DataService.logAudit(L('បន្ថែមរូបមន្ត', 'Add formula'), f.km, `${f.expr} · ${f.since}`, 'trn');
    return [];
  }

  return { BORDER_BASE, METHODS, borderVersions, borderAt, borders, ratio, checkBorder, saveBorder,
    IMP22_BASE, imp22, imp22Plants, setImp22, LEVELS, HISTORY, PLAN_YEARS, plan, setPlan, changes, FORMULAS,
    fxList, fxName, fxVersions, fxAt, fxState, checkFx, saveFx, checkAdd, addFx, billVersions, billDay, checkBill, setBill };
})();
