'use strict';
/* ═══════════════════════════════════════════════════════════
   DstMaster — master data and records of the Distribution Business Dept
   (meeting 19-11-2026, LBP 09-2026, P548 / K022, letter 1442 KPC).
   unit     electricity unit: Phnom Penh, province or branch
   feeder   22/35 kV feeder of a GS (energy E from Transmission)
   pair     feeder pair with its cabins in line order and the first Open point
   xfer     load transfer (switching) between two feeders, by date and time
   cabin    cabin / transformer (customers are counted from Billing, not entered)
   meter    EDC CHECK meter of a cabin: the same meter fields and checks as
            Generation and Transmission, plus how data comes in and the battery
   plan     yearly plan by unit: sales kWh, loss %, budget of energy dispatched
   insp     site inspection of a high-loss cabin (TL / NTL), by the province
   First load: the units, the 8 pilot feeders, 4 pairs and 193 cabin rows of DstData,
   the 2026 loss plan of Setup › Plans, and the Kampong Cham inspection list (study).
   ═══════════════════════════════════════════════════════════ */
const DstMaster = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = k => 'dstm_' + k, FLAG = 'dstm_seed_20261214', FLAG_1442 = 'dstm_insp_1442_v2', FLAG_DP = 'dstm_dp_20261218';
  const KINDS = ['unit', 'feeder', 'pair', 'xfer', 'cabin', 'meter', 'plan', 'insp'];
  const S = s => String(s === undefined || s === null ? '' : s).trim();
  const isNum = v => S(v) !== '' && !isNaN(+S(v).replace(/,/g, ''));
  const num = v => isNum(v) ? +S(v).replace(/,/g, '') : null;
  const today = () => new Date().toISOString().slice(0, 10);
  /* GS code as on the national SLD: GS01 → GS1 */
  const gsNo = v => { const m = /^GS\s*0*(\d+)/i.exec(S(v)); return m ? +m[1] : null; };
  const normGs = v => gsNo(v) === null ? S(v) : 'GS' + gsNo(v);
  function gsList() {
    const D = typeof TrnGridDoc !== 'undefined' ? TrnGridDoc.NODES.filter(n => !n[5]).map(n => [n[0], n[2]]) : [];
    return D.sort((a, b) => gsNo(a[0]) - gsNo(b[0]));
  }
  /* feeder bays (ទ្វារចរន្ត) of the GS in Transmission master data */
  function baysOfGs(gs) {
    if (typeof TrnSite === 'undefined') return [];
    const site = TrnSite.sites().find(x => gsNo(x.code) !== null && gsNo(x.code) === gsNo(gs));
    return site ? TrnSite.bays().filter(b => b.siteId === site.id && b.kind === 'feeder') : [];
  }

  /* ── choices ── */
  const UNIT_TYPES = [['pp', 'ភ្នំពេញ', 'Phnom Penh'], ['province', 'ខេត្ត', 'Province'], ['branch', 'សាខា', 'Branch']];
  const STATUS = [['active', 'ដំណើរការ', 'In service'], ['retired', 'ឈប់ប្រើ', 'Retired']];
  const CAB_STATUS = [['active', 'ដំណើរការ', 'In service'], ['empty', 'ទទេ មិនទាន់ប្រើ', 'Empty, not used yet'], ['retired', 'ឈប់ប្រើ', 'Retired']];
  const CAB_TYPES = [['mv', 'អតិថិជន MV', 'MV customer'], ['lv', 'អតិថិជន LV', 'LV customer'], ['cust_tr', 'ត្រង់ស្វូអតិថិជន', 'Customer transformer'], ['public', 'ត្រង់ស្វូសាធារណៈ', 'Public transformer']];
  const OWNERS = [['EDC', 'EDC', 'EDC'], ['customer', 'អតិថិជន', 'Customer']];
  const KV = ['22', '35'];
  const COMM = [['4g', 'Modem 4G', '4G modem'], ['gateway', 'Gateway', 'Gateway'], ['manual', 'ដោយដៃ', 'By hand']];
  const READ_AT = [['00:00', '00:00 ចុងខែ', '00:00 month end'], ['manual', 'ពេលស្រង់ដោយដៃ', 'When read by hand']];
  const BATTERY = [['ok', 'ល្អ', 'Good'], ['low', 'ថ្មខ្សោយ', 'Low'], ['replaced', 'បានប្តូរ', 'Replaced']];
  const BRANDS = ['EDMI', 'Landis+Gyr', 'AVS TECH', 'Other'];
  const TYPES = ['SmartMeter', 'IoT', 'Gateway', 'Mechanical'];
  /* inspection: cause → TL (technical), NTL (non-technical) or other */
  const CAUSES = [
    ['t_load', 'TL', 'លើសបន្ទុក ឬបន្ទុកមិនស្មើ', 'Overload or unbalanced load'],
    ['t_tr', 'TL', 'ត្រង់ស្វូ (No Load Loss ទំហំធំពេក)', 'Transformer (no-load loss, oversized)'],
    ['t_feeder', 'TL', 'កាត់ ឬផ្ទេរ Feeder', 'Feeder cut or transfer'],
    ['n_theft', 'NTL', 'លួចភ្លើង', 'Theft'],
    ['n_meter', 'NTL', 'កុងទ័រខូច ឬដើរយឺត', 'Meter faulty or slow'],
    ['n_billing', 'NTL', 'Billing មិនទាន់កាត់បន្ទុក ឬប្តូរអតិថិជន', 'Billing not updated for a load or customer change'],
    ['o_nohes', 'other', 'នាឡិកាស្ទង់មិនភ្ជាប់ HES (MultiDrive)', 'Meter not on HES (MultiDrive)'],
    ['o_plant', 'other', 'មានរោងចក្រ ឬ Solar លើកាប៊ីន', 'Plant or solar on the cabin'],
    ['o_other', 'other', 'ផ្សេងៗ', 'Other'],
  ];
  const INSP_STATUS = [['open', 'មិនទាន់ពិនិត្យ', 'Not inspected yet'], ['doing', 'កំពុងពិនិត្យ', 'Being inspected'], ['done', 'ពិនិត្យរួច', 'Inspected'], ['closed', 'បិទ', 'Closed']];
  const lab = (list, v) => { const x = list.find(o => o[0] === v); return x ? L(x[1], x[2]) : (v || '—'); };
  const cause = v => CAUSES.find(c => c[0] === v) || null;

  /* ── first load ── */
  function seed() {
    const units = SetupData.units().map((u, i) => ({ id: 'U' + u.ab, code: u.ab, km: u.km, en: u.en, type: i ? 'province' : 'pp', parent: '', status: 'active', note: '' }));
    /* Feeders and cabins from DCC's plan «ប្លង់បណ្តាញជាតិ(DP).pdf» (18-11-2026, Phnom Penh unit incl. Kandal):
       the feeder labels next to each GS with their rating, and the post / cabin codes with the GS area and the make
       written beside them; plus the cabins of letter 1442 (Kampong Cham) and of the Bill vs EDC Check comparison.
       Feeder pairs are not in the documents (the minutes ask for them from GIS): the list starts empty. */
    const G = typeof DstGridDoc !== 'undefined' ? DstGridDoc : { gs: [], fd: [], cab: [] };
    const gsName = g => g >= 0 && G.gs[g] ? G.gs[g][0] : '';
    const DP = L('ប្លង់ DP 18-11-2026', 'DP plan 18-11-2026'), DPD = '2026-11-18';
    const feeders = [], seenF = new Set();
    G.fd.forEach(([f, a, g]) => { const gs = gsName(g); if (!gs) return; const code = gs + '‑' + f; if (seenF.has(code)) return; seenF.add(code);
      feeders.push({ id: 'DF-' + gs + '-' + f, code, gs: normGs(gs), bay: '', kv: '22', unit: 'PP', status: 'active', since: DPD, note: (a ? L('ចរន្ត ', 'Rating ') + a + ' · ' : '') + DP }); });
    const make = {};
    (typeof DstDpText !== 'undefined' ? DstDpText.items : []).forEach(x => { if (x[1] === 'cab' && x[6] && !make[x[0]]) make[x[0]] = x[6]; });
    const cabins = [], seenC = new Set();
    const addCab = (code, unit, note, since) => { if (!code || seenC.has(code)) return; seenC.add(code);
      cabins.push({ id: 'DC-' + code, code, name: '', unit, feeder: '', type: '', owner: '', kva: '', kv: '22', ct: '', noload: '', gps: '', status: 'active', since, note }); };
    DstData.LETTER_1442.forEach(k => k.cabin.split(' ').forEach(c => addCab(c, 'KC', L('លិខិត ១៤៤២', 'Letter 1442'), '2026-08-01')));
    Object.keys(DstData.CABIN_HIST || {}).forEach(c => addCab(c, 'PP', L('Bill ធៀប EDC Check', 'Bill vs EDC Check'), '2024-01-01'));
    G.cab.forEach(([code, , , g]) => addCab(code, 'PP', [gsName(g), make[code], DP].filter(Boolean).join(' · '), DPD));
    const pairs = [];
    const P = SetupData.plans();
    const plans = [{ id: 'PL2026EDC', year: '2026', unit: 'EDC', sales: '', pct: P.edc, budget: '', note: 'LBP 09-2026' }]
      .concat(P.provinces.map(x => ({ id: 'PL2026' + x.ab, year: '2026', unit: x.ab, sales: '', pct: x.plan, budget: '', note: 'LBP 09-2026' })));
    /* letter 1442 (KPC): the 14 Kampong Cham cabins of August 2026, as in the letter (DstData.LETTER_1442) */
    const GRP = { r_up_meter: 'o_other', r_up: 'o_other', r_overload: 't_load', r_plant: 'o_plant', r_abnormal: 'o_other', r_reactive: 'o_other', r_use: 'o_other' };
    const insp = DstData.LETTER_1442.map(k => ({ id: 'L1442-' + k.no, unit: 'KC', month: '2026-08', cabin: k.cabin, cust: '',
      pct: k.pct === null ? '' : String(k.pct), kwh: k.kwh === null ? (k.use ? String(k.use) : '') : String(k.kwh),
      cause: GRP[k.grp] || 'o_other', detail: i18n.t(k.grp) + (k.use ? ' · ' + L('ខែសីហា ប្រើ ', 'used in August ') + k.use + ' kWh (' + k.note + ')' : ''), result: '', by: '', date: '', status: 'open',
      other: k.other === 'mdrive' ? i18n.t('o_mdrive') : '', src: L('លិខិត ១៤៤២', 'Letter 1442') }));
    return { unit: units, feeder: feeders, pair: pairs, xfer: [], cabin: cabins, meter: [], plan: plans, insp };
  }
  function list(kind) {
    if (!Storage.get(FLAG)) {
      const s = seed();
      KINDS.forEach(k => { const own = (Storage.get(KEY(k)) || []); Storage.set(KEY(k), s[k].concat(own.filter(o => !s[k].some(x => x.id === o.id)))); });
      Storage.set(FLAG, 1);
    }
    /* letter 1442 corrected (14 rows as in the letter): replace the old seeded rows I1…I9 nobody has worked on */
    if (!Storage.get(FLAG_1442)) {
      const worked = x => x.result || x.by || x.date || x.status !== 'open';
      const own = (Storage.get(KEY('insp')) || []).filter(x => !/^(I\d+|L1442-\d+)$/.test(x.id) || worked(x));
      Storage.set(KEY('insp'), seed().insp.filter(s0 => !own.some(o => o.id === s0.id)).concat(own));
      Storage.set(FLAG_1442, 1);
    }
    /* feeders and cabins from the DP plan replace the pilot sample rows (F1…, C…, the pilot pairs); rows people made stay */
    if (!Storage.get(FLAG_DP)) {
      const s0 = seed(), pilot = { feeder: /^F\d+$/, cabin: /^C\d+$/ };
      const pilotPairs = new Set((DstData.PAIRS || []).map(p => p.id));
      ['feeder', 'cabin', 'pair'].forEach(k => {
        const own = (Storage.get(KEY(k)) || []).filter(o => !(k === 'pair' ? pilotPairs.has(o.id) : pilot[k].test(o.id)) && !/^D[FC]-/.test(o.id));
        Storage.set(KEY(k), s0[k].filter(x => !own.some(o => o.code === x.code)).concat(own));
      });
      Storage.set(FLAG_DP, 1);
    }
    return Storage.get(KEY(kind)) || [];
  }
  /* the 2026 loss % is the one of Setup › Plans (one value for both pages) */
  const PLAN_YEAR = '2026';
  function livePct(p) {
    if (p.year !== PLAN_YEAR || typeof SetupData === 'undefined') return p.pct;
    const P = SetupData.plans();
    const v = p.unit === 'EDC' ? P.edc : (P.provinces.find(x => x.ab === p.unit) || {}).plan;
    return v === undefined || v === null ? p.pct : v;
  }
  const plans = () => list('plan').map(p => Object.assign({}, p, { pct: livePct(p) }));
  const find = (kind, id) => list(kind).find(x => x.id === id) || null;
  const byCode = (kind, code) => list(kind).find(x => S(x.code).toLowerCase() === S(code).toLowerCase()) || null;
  const unitName = code => code === 'EDC' ? L('សរុប EDC', 'EDC total') : (u => u ? L(u.km, u.en) : code)(byCode('unit', code));

  /* ── who may change what ── */
  const role = () => (Access.role() || {}).role;
  function canEdit() { return Access.isAdmin() || role() === 'role_dst'; }
  /* inspections: the Distribution Dept and the Loss Management Office (letter 1442 asks it to inspect) everywhere,
     a province only for its own unit */
  function canInspect(unit) {
    if (canEdit() || role() === 'role_loss') return true;
    const p = Access.province();
    return role() === 'role_prov' && !!p && (!unit || p === String(unit).toLowerCase());
  }

  /* ── checks: every message at once; nothing is filled in for the user ── */
  const req = (e, v, km, en) => { if (!S(v)) e.push(L(km + ' ត្រូវបំពេញ', en + ' is required')); };
  const uniq = (e, kind, code, id, km, en) => { const o = byCode(kind, code); if (S(code) && o && o.id !== id) e.push(L(km + ' នេះមានរួចហើយ', 'This ' + en + ' already exists')); };
  const date = (e, v, km, en) => { if (S(v) && !/^\d{4}-\d{2}-\d{2}$/.test(S(v))) e.push(L(km + ' មិនត្រឹមត្រូវ', en + ' is not a valid date')); };
  const pos = (e, v, km, en, zero) => { if (S(v) && (!isNum(v) || num(v) < 0 || (!zero && num(v) === 0))) e.push(L(km + ' ត្រូវជាលេខ' + (zero ? ' មិនអវិជ្ជមាន' : ' ធំជាង 0'), en + ' must be a number' + (zero ? ', not negative' : ' above 0'))); };
  const inList = (e, v, list, km, en) => { if (S(v) && !list.some(o => (Array.isArray(o) ? o[0] : o) === S(v))) e.push(L('ត្រូវជ្រើស ' + km, 'Choose the ' + en)); };

  const CHECK = {
    unit(x, id) {
      const e = [];
      req(e, x.code, 'លេខកូដ', 'Code'); req(e, x.km, 'ឈ្មោះ (ខ្មែរ)', 'Name (Khmer)'); req(e, x.type, 'ប្រភេទ', 'Type'); req(e, x.status, 'ស្ថានភាព', 'Status');
      if (S(x.code) && !/^[A-Z0-9-]{2,10}$/i.test(S(x.code))) e.push(L('លេខកូដជាអក្សរឡាតាំង ឬលេខ 2–10 ខ្ទង់', 'The code is 2–10 Latin letters or digits'));
      uniq(e, 'unit', x.code, id, 'លេខកូដអង្គភាព', 'unit code');
      inList(e, x.type, UNIT_TYPES, 'ប្រភេទ', 'type');
      if (x.type === 'branch') { req(e, x.parent, 'អង្គភាពមេ', 'Parent unit'); if (S(x.parent) && (!byCode('unit', x.parent) || byCode('unit', x.parent).type === 'branch')) e.push(L('អង្គភាពមេត្រូវជាភ្នំពេញ ឬខេត្ត', 'The parent must be Phnom Penh or a province')); }
      return e;
    },
    feeder(x, id) {
      const e = [];
      req(e, x.code, 'លេខកូដ Feeder', 'Feeder code'); req(e, x.gs, 'GS', 'GS'); req(e, x.kv, 'តង់ស្យុង', 'Voltage'); req(e, x.unit, 'អង្គភាព', 'Unit'); req(e, x.status, 'ស្ថានភាព', 'Status'); req(e, x.since, 'ថ្ងៃចាប់ពី', 'Since');
      uniq(e, 'feeder', x.code, id, 'លេខកូដ Feeder', 'feeder code');
      if (S(x.gs) && !gsList().some(g => g[0] === S(x.gs))) e.push(L('GS មិនមានក្នុងប្លង់បណ្តាញជាតិ', 'The GS is not on the national SLD'));
      if (S(x.bay) && !baysOfGs(x.gs).some(b => b.id === S(x.bay))) e.push(L('ទ្វារចរន្តមិនមែនជា Feeder របស់ GS នេះ', 'The bay is not a feeder bay of this GS'));
      if (S(x.code) && S(x.gs) && (!/^GS\s*\d+\s*[‑-]\s*F\w+$/i.test(S(x.code)) || gsNo(x.code) !== gsNo(x.gs))) e.push(L('លេខកូដ Feeder ត្រូវចាប់ផ្តើមដោយ GS (ឧ. GS01-F40)', 'The feeder code starts with its GS (e.g. GS01-F40)'));
      inList(e, x.kv, KV, 'តង់ស្យុង', 'voltage'); date(e, x.since, 'ថ្ងៃចាប់ពី', 'Since');
      if (S(x.unit) && !byCode('unit', x.unit)) e.push(L('អង្គភាពមិនមានក្នុងបញ្ជី', 'The unit is not in the list'));
      return e;
    },
    pair(x, id) {
      const e = [];
      req(e, x.code, 'លេខកូដគូ', 'Pair code'); req(e, x.a, 'Feeder A', 'Feeder A'); req(e, x.b, 'Feeder B', 'Feeder B'); req(e, x.order, 'លំដាប់កាប៊ីន', 'Cabin order'); req(e, x.op, 'Open point ដំបូង', 'First open point'); req(e, x.since, 'ថ្ងៃចាប់ពី', 'Since');
      uniq(e, 'pair', x.code, id, 'លេខកូដគូ', 'pair code');
      if (S(x.a) && S(x.a) === S(x.b)) e.push(L('Feeder A និង B ត្រូវខុសគ្នា', 'Feeder A and B must differ'));
      const busy = list('pair').find(p => p.id !== id && [p.a, p.b].some(f => f === S(x.a) || f === S(x.b)));
      if (busy) e.push(L('Feeder មួយនៅក្នុងគូ ' + busy.code + ' រួចហើយ', 'A feeder is already in pair ' + busy.code));
      const cs = orderOf(x.order), missing = cs.filter(c => !byCode('cabin', c)), dup = cs.filter((c, i) => cs.indexOf(c) !== i);
      if (missing.length) e.push(L('កាប៊ីនមិនមានក្នុងបញ្ជី៖ ', 'Cabins not in the list: ') + missing.slice(0, 6).join(', ') + (missing.length > 6 ? ' …' : ''));
      if (dup.length) e.push(L('កាប៊ីនស្ទួនក្នុងលំដាប់៖ ', 'Cabins listed twice: ') + [...new Set(dup)].join(', '));
      if (S(x.op) && (!/^\d+$/.test(S(x.op)) || +x.op < 1 || +x.op >= cs.length)) e.push(L('Open point ជាលេខកាប៊ីនពី 1 ដល់ ' + Math.max(1, cs.length - 1), 'The open point is a cabin number from 1 to ' + Math.max(1, cs.length - 1)));
      date(e, x.since, 'ថ្ងៃចាប់ពី', 'Since');
      return e;
    },
    xfer(x) {
      const e = [];
      req(e, x.date, 'ថ្ងៃ', 'Date'); req(e, x.time, 'ម៉ោង', 'Time'); req(e, x.from, 'Feeder ពី', 'From feeder'); req(e, x.to, 'Feeder ទៅ', 'To feeder'); req(e, x.cabins, 'កាប៊ីនដែលផ្ទេរ', 'Cabins moved'); req(e, x.reason, 'មូលហេតុ', 'Reason');
      if (S(x.from) && S(x.from) === S(x.to)) e.push(L('Feeder ពី និង ទៅ ត្រូវខុសគ្នា', 'From and to feeders must differ'));
      date(e, x.date, 'ថ្ងៃ', 'Date'); date(e, x.until, 'ដល់ថ្ងៃ', 'Until');
      if (S(x.time) && !/^([01]\d|2[0-3]):[0-5]\d$/.test(S(x.time))) e.push(L('ម៉ោងជា HH:MM', 'Time is HH:MM'));
      if (S(x.until) && S(x.date) && S(x.until) < S(x.date)) e.push(L('«ដល់ថ្ងៃ» ត្រូវនៅក្រោយថ្ងៃផ្ទេរ', '“Until” must be after the transfer date'));
      if (S(x.date) > today()) e.push(L('ថ្ងៃផ្ទេរមិនអាចនៅថ្ងៃអនាគត', 'The transfer date cannot be in the future'));
      const miss = orderOf(x.cabins).filter(c => !byCode('cabin', c));
      if (miss.length) e.push(L('កាប៊ីនមិនមានក្នុងបញ្ជី៖ ', 'Cabins not in the list: ') + miss.slice(0, 6).join(', '));
      return e;
    },
    cabin(x, id) {
      const e = [];
      req(e, x.code, 'លេខកូដកាប៊ីន', 'Cabin code'); req(e, x.unit, 'អង្គភាព', 'Unit'); req(e, x.feeder, 'Feeder', 'Feeder'); req(e, x.type, 'ប្រភេទ', 'Type'); req(e, x.owner, 'ម្ចាស់', 'Owner');
      req(e, x.kva, 'kVA', 'kVA'); req(e, x.kv, 'តង់ស្យុង', 'Voltage'); req(e, x.status, 'ស្ថានភាព', 'Status'); req(e, x.since, 'ថ្ងៃភ្ជាប់', 'Connected on');
      uniq(e, 'cabin', x.code, id, 'លេខកូដកាប៊ីន', 'cabin code');
      inList(e, x.type, CAB_TYPES, 'ប្រភេទ', 'type'); inList(e, x.owner, OWNERS, 'ម្ចាស់', 'owner'); inList(e, x.status, CAB_STATUS, 'ស្ថានភាព', 'status'); inList(e, x.kv, KV, 'តង់ស្យុង', 'voltage');
      pos(e, x.kva, 'kVA', 'kVA'); pos(e, x.noload, 'No Load Loss', 'No-load loss', true); date(e, x.since, 'ថ្ងៃភ្ជាប់', 'Connected on');
      if (S(x.feeder) && !byCode('feeder', x.feeder)) e.push(L('Feeder មិនមានក្នុងបញ្ជី', 'The feeder is not in the list'));
      if (S(x.gps) && !/^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(S(x.gps))) e.push(L('GPS ជា «រយៈទទឹង, រយៈបណ្តោយ» ឧ. 11.5564, 104.9282', 'GPS is “latitude, longitude”, e.g. 11.5564, 104.9282'));
      return e;
    },
    meter(x, id) {
      const e = [];
      const s = S(x.serial);
      if (!s) e.push(L('ត្រូវបញ្ចូលលេខសេរី', 'Serial number is required'));
      else if (!/^[0-9A-Z]{4,20}$/i.test(s)) e.push(L('លេខសេរីជាលេខ ឬអក្សរឡាតាំង 4–20 ខ្ទង់', 'The serial is 4–20 digits or Latin letters'));
      else {
        const o = list('meter').find(m => m.serial === s);
        if (o && o.id !== id) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីរួចហើយ', 'This serial is already in the list'));
        else if ((typeof GenMeter !== 'undefined' && GenMeter.bySerial(s)) || (typeof TrnMeter !== 'undefined' && TrnMeter.bySerial(s))) e.push(L('លេខសេរីនេះជានាឡិកាស្ទង់ផលិតកម្ម ឬបញ្ជូន', 'This serial is a Generation or Transmission meter'));
      }
      if (!BRANDS.includes(x.brand)) e.push(L('ត្រូវជ្រើសម៉ាក', 'Choose the brand'));
      if (!TYPES.includes(x.type)) e.push(L('ត្រូវជ្រើសប្រភេទឧបករណ៍', 'Choose the device type'));
      if (!isNum(x.mult) || num(x.mult) <= 0) e.push(L('មេគុណត្រូវជាលេខធំជាង 0', 'Multiplier must be a number above 0'));
      const d = parseInt(x.digits, 10), f = parseInt(x.dec, 10);
      if (!(d >= 4 && d <= 10) || String(d) !== S(x.digits)) e.push(L('ខ្ទង់អំណានពី 4 ដល់ 10', 'Reading digits from 4 to 10'));
      if (!(f >= 0 && f <= 3) || String(f) !== S(x.dec)) e.push(L('ខ្ទង់ទសភាគពី 0 ដល់ 3', 'Decimals from 0 to 3'));
      const regs = (x.regs || []).filter(Boolean);
      if (!regs.length) e.push(L('ត្រូវមាន Register យ៉ាងតិចមួយ', 'At least one register is needed'));
      else if (regs.some(c => !GenConf.reg(c))) e.push(L('Register មិនមានក្នុងលេខកូដស្រង់អំណាន', 'A register is not in the reading codes'));
      req(e, x.cabin, 'កាប៊ីន', 'Cabin'); req(e, x.comm, 'វិធីទទួលទិន្នន័យ', 'How data comes in'); req(e, x.readAt, 'ម៉ោងស្រង់', 'Reading time');
      if (S(x.cabin) && !byCode('cabin', x.cabin)) e.push(L('កាប៊ីនមិនមានក្នុងបញ្ជី', 'The cabin is not in the list'));
      else if (S(x.cabin)) { const o = list('meter').find(m => m.id !== id && m.cabin === S(x.cabin)); if (o) e.push(L('កាប៊ីននេះមាន EDC CHECK រួចហើយ (' + o.serial + ')', 'This cabin already has an EDC CHECK (' + o.serial + ')')); }
      inList(e, x.comm, COMM, 'វិធីទទួលទិន្នន័យ', 'data link'); inList(e, x.readAt, READ_AT, 'ម៉ោងស្រង់', 'reading time');
      if (x.type === 'Mechanical' && x.comm !== 'manual') e.push(L('នាឡិកាស្ទង់មេកានិចត្រូវស្រង់ដោយដៃ', 'A mechanical meter is read by hand'));
      if (x.comm === 'manual' && x.readAt === '00:00') e.push(L('ស្រង់ដោយដៃ មិនអាចកំណត់ម៉ោង 00:00 ស្វ័យប្រវត្តិ', 'A meter read by hand cannot be read automatically at 00:00'));
      inList(e, x.battery, BATTERY, 'ស្ថានភាពថ្ម', 'battery state'); date(e, x.batDate, 'ថ្ងៃប្តូរថ្ម', 'Battery changed on');
      if (x.battery === 'replaced' && !S(x.batDate)) e.push(L('បានប្តូរថ្ម៖ ត្រូវបញ្ចូលថ្ងៃប្តូរថ្ម', 'Battery replaced: enter the date'));
      if (S(x.batDate) > today()) e.push(L('ថ្ងៃប្តូរថ្មមិនអាចនៅថ្ងៃអនាគត', 'The battery date cannot be in the future'));
      return e;
    },
    plan(x, id) {
      const e = [];
      req(e, x.year, 'ឆ្នាំ', 'Year'); req(e, x.unit, 'អង្គភាព', 'Unit'); req(e, x.sales, 'ថាមពលលក់', 'Energy sold'); req(e, x.pct, 'Loss %', 'Loss %');
      if (S(x.year) && !/^20\d{2}$/.test(S(x.year))) e.push(L('ឆ្នាំជាលេខ 4 ខ្ទង់', 'The year has 4 digits'));
      if (S(x.unit) && x.unit !== 'EDC' && !byCode('unit', x.unit)) e.push(L('អង្គភាពមិនមានក្នុងបញ្ជី', 'The unit is not in the list'));
      const o = list('plan').find(p => p.id !== id && p.year === S(x.year) && p.unit === S(x.unit));
      if (o) e.push(L('ផែនការឆ្នាំនេះសម្រាប់អង្គភាពនេះមានរួចហើយ៖ កែប្រែជួរនោះ', 'This unit already has a plan for this year: edit that row'));
      pos(e, x.sales, 'ថាមពលលក់', 'Energy sold'); pos(e, x.budget, 'Budget ថាមពលចែកចាយ', 'Dispatch budget');
      if (S(x.pct) && (!isNum(x.pct) || num(x.pct) < 0 || num(x.pct) >= 100)) e.push(L('Loss % ពី 0 ដល់តិចជាង 100', 'Loss % from 0 to below 100'));
      if (num(x.sales) && num(x.budget) && num(x.budget) < num(x.sales)) e.push(L('Budget ថាមពលចែកចាយ មិនអាចតិចជាងថាមពលលក់', 'The dispatch budget cannot be below the energy sold'));
      return e;
    },
    insp(x) {
      const e = [];
      req(e, x.unit, 'អង្គភាព', 'Unit'); req(e, x.month, 'ខែ', 'Month'); req(e, x.cabin, 'កាប៊ីន', 'Cabin'); req(e, x.cause, 'មូលហេតុ', 'Cause'); req(e, x.status, 'ស្ថានភាព', 'Status');
      if (S(x.unit) && !byCode('unit', x.unit)) e.push(L('អង្គភាពមិនមានក្នុងបញ្ជី', 'The unit is not in the list'));
      if (S(x.unit) && !canInspect(x.unit)) e.push(L('អ្នកអាចបញ្ចូលការពិនិត្យតែអង្គភាពរបស់ខ្លួន', 'You can only enter inspections for your own unit'));
      if (S(x.month) && !/^\d{4}-\d{2}$/.test(S(x.month))) e.push(L('ខែមិនត្រឹមត្រូវ', 'The month is not valid'));
      inList(e, x.cause, CAUSES, 'មូលហេតុ', 'cause'); inList(e, x.status, INSP_STATUS, 'ស្ថានភាព', 'status');
      if (x.cause === 'o_other' && !S(x.detail)) e.push(L('មូលហេតុ «ផ្សេងៗ»៖ ត្រូវសរសេរពិពណ៌នា', 'Cause “Other”: describe it'));
      if (S(x.pct) && !isNum(x.pct)) e.push(L('Loss % ត្រូវជាលេខ', 'Loss % must be a number'));
      if (S(x.kwh) && !isNum(x.kwh)) e.push(L('Loss kWh ត្រូវជាលេខ', 'Loss kWh must be a number'));
      pos(e, x.cust, 'ចំនួនអតិថិជន', 'Customers', true);
      date(e, x.date, 'ថ្ងៃពិនិត្យ', 'Inspected on');
      if (['done', 'closed'].includes(x.status)) { req(e, x.result, 'លទ្ធផល', 'Result'); req(e, x.by, 'អ្នកពិនិត្យ', 'Inspector'); req(e, x.date, 'ថ្ងៃពិនិត្យ', 'Inspected on'); }
      if (S(x.date) && S(x.month) && S(x.date).slice(0, 7) < S(x.month)) e.push(L('ថ្ងៃពិនិត្យមិនអាចមុនខែរបស់ Loss', 'The inspection cannot be before the loss month'));
      if (S(x.date) > today()) e.push(L('ថ្ងៃពិនិត្យមិនអាចនៅថ្ងៃអនាគត', 'The inspection date cannot be in the future'));
      return e;
    },
  };
  function orderOf(t) { return S(t).split(/[,\n;]+/).map(S).filter(Boolean); }

  const NAME = { unit: ['អង្គភាពអគ្គិសនី', 'Electricity unit'], feeder: ['Feeder', 'Feeder'], pair: ['គូ Feeder', 'Feeder pair'], xfer: ['ផ្ទេរបន្ទុក', 'Load transfer'], cabin: ['កាប៊ីន', 'Cabin'], meter: ['នាឡិកាស្ទង់ EDC CHECK', 'EDC CHECK meter'], plan: ['ផែនការប្រចាំឆ្នាំ', 'Yearly plan'], insp: ['ការចុះពិនិត្យ', 'Inspection'] };
  const tag = (kind, x) => kind === 'xfer' ? x.date + ' ' + x.time + ' · ' + x.from + ' → ' + x.to : kind === 'meter' ? x.serial : kind === 'plan' ? x.year + ' · ' + x.unit : kind === 'insp' ? x.unit + ' · ' + x.month + ' · ' + x.cabin : x.code;
  function clean(kind, x) {
    const o = {};
    Object.keys(x).forEach(k => { o[k] = Array.isArray(x[k]) ? x[k].slice() : S(x[k]); });
    if (kind === 'feeder' || kind === 'pair' || kind === 'xfer') ['code', 'a', 'b', 'from', 'to'].forEach(k => { if (o[k]) o[k] = o[k].replace(/-/g, '‑'); });
    if (kind === 'unit') o.code = o.code.toUpperCase();
    if (kind === 'pair' || kind === 'xfer') o[kind === 'pair' ? 'order' : 'cabins'] = orderOf(o[kind === 'pair' ? 'order' : 'cabins']).join(', ');
    return o;
  }
  /* save: one create or edit; the audit log gets what changed (department dst) */
  function save(kind, x, id) {
    const c = clean(kind, x);
    const e = CHECK[kind](c, id);
    if (e.length) return { errors: e };
    if (kind === 'plan' && id && !S(x.reason)) return { errors: [L('មូលហេតុនៃការកែប្រែ ត្រូវបំពេញ', 'The reason for the change is required')] };
    if (kind === 'plan' && c.year === PLAN_YEAR && (c.unit === 'EDC' || SetupData.plans().provinces.some(p => p.ab === c.unit))) {
      const cur = livePct(Object.assign({}, c, { pct: null }));
      if (cur === null || +cur !== +c.pct) { const u = Access.me() || {}; SetupData.setPlan('dst', c.unit, +c.pct, today(), S(x.reason) || L('បង្កើតផែនការ', 'Plan created'), u.name || ''); }
    }
    delete c.reason;
    const all = list(kind);
    if (id) {
      const i = all.findIndex(o => o.id === id); if (i < 0) return { errors: [L('រកមិនឃើញ', 'Not found')] };
      const old = all[i]; all[i] = Object.assign({}, old, c);
      const ch = Object.keys(c).filter(k => S(old[k]) !== S(c[k]) && !Array.isArray(c[k])).map(k => k + ': ' + (S(old[k]) || '—') + ' → ' + (S(c[k]) || '—'));
      Storage.set(KEY(kind), all);
      DataService.logAudit(L('កែប្រែ', 'Edit') + ' ' + L(...NAME[kind]), tag(kind, all[i]), ch.join(' · ') || '—', 'dst');
      return { errors: [], id };
    }
    const o = Object.assign({ id: kind[0].toUpperCase() + Date.now().toString(36) + Math.floor(Math.random() * 1e3) }, c);
    Storage.set(KEY(kind), all.concat(o));
    DataService.logAudit(L('បង្កើត', 'Create') + ' ' + L(...NAME[kind]), tag(kind, o), kind === 'xfer' ? o.reason : '', 'dst');
    return { errors: [], id: o.id };
  }
  /* what still uses a record (a used record is not deleted) */
  function usedBy(kind, x) {
    const u = [];
    if (kind === 'unit') {
      if (list('feeder').some(f => f.unit === x.code)) u.push('Feeder');
      if (list('cabin').some(c => c.unit === x.code)) u.push(L('កាប៊ីន', 'cabins'));
      if (list('unit').some(o => o.parent === x.code)) u.push(L('សាខា', 'branches'));
      if (list('plan').some(p => p.unit === x.code)) u.push(L('ផែនការ', 'plans'));
      if (list('insp').some(p => p.unit === x.code)) u.push(L('ការចុះពិនិត្យ', 'inspections'));
    }
    if (kind === 'feeder') {
      if (list('pair').some(p => p.a === x.code || p.b === x.code)) u.push(L('គូ Feeder', 'feeder pairs'));
      if (list('cabin').some(c => c.feeder === x.code)) u.push(L('កាប៊ីន', 'cabins'));
      if (list('xfer').some(t => t.from === x.code || t.to === x.code)) u.push(L('ផ្ទេរបន្ទុក', 'load transfers'));
    }
    if (kind === 'cabin') {
      if (list('meter').some(m => m.cabin === x.code)) u.push('EDC CHECK');
      if (list('pair').some(p => orderOf(p.order).includes(x.code))) u.push(L('លំដាប់គូ Feeder', 'pair order'));
    }
    return u;
  }
  function remove(kind, id) {
    const x = find(kind, id); if (!x) return [L('រកមិនឃើញ', 'Not found')];
    const u = usedBy(kind, x);
    if (u.length) return [L('លុបមិនបាន៖ កំពុងប្រើក្នុង ', 'Cannot delete: used by ') + u.join(', ')];
    Storage.set(KEY(kind), list(kind).filter(o => o.id !== id));
    DataService.logAudit(L('លុប', 'Delete') + ' ' + L(...NAME[kind]), tag(kind, x), '', 'dst');
    return [];
  }

  return { KINDS, NAME, UNIT_TYPES, STATUS, CAB_STATUS, CAB_TYPES, OWNERS, KV, COMM, READ_AT, BATTERY, BRANDS, TYPES, CAUSES, INSP_STATUS,
    lab, cause, plans, PLAN_YEAR, gsNo, normGs, gsList, baysOfGs, list, find, byCode, unitName, canEdit, canInspect, check: (k, x, id) => CHECK[k](clean(k, x), id), save, remove, usedBy, orderOf };
})();
