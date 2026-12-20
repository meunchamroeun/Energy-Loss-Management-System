'use strict';
/* ═══════════════════════════════════════════════════════════
   DstMaster — master data and records of the Distribution Business Dept.
   Sources (Doc/Study Requirements/នាយកដ្ឋានអាជីវកម្មចែកចាយ/): LBP 09-2026.pdf, DP/ប្លង់បណ្តាញជាតិ(DP).pdf,
   P548.pdf, k022.pdf and letter 1442 (KPC). Only document-backed master data is kept here.
   unit     electricity unit: code, name, type, parent (Phnom Penh, 15 provinces and 12 branches of LBP 09-2026)
   feeder   feeder code, its GS and rating as labelled on the DP plan (18-11-2026, Phnom Penh & Kandal)
   cabin    cabin code, unit and source: DP plan, letter 1442 (Kampong Cham), P548 / K022 (Bill vs EDC Check)
   plan     yearly plan by unit: Budget dispatch (bd), Budget sales (bs) and loss % of LBP 09-2026
   insp     site inspection of a high-loss cabin (TL / NTL): letter 1442 rows, then entered by the units
   ═══════════════════════════════════════════════════════════ */
const DstMaster = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = k => 'dstm_' + k, FLAG = 'dstm_doc_20261217';
  const KINDS = ['unit', 'feeder', 'cabin', 'plan', 'insp'];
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

  /* ── choices ── */
  const UNIT_TYPES = [['pp', 'ភ្នំពេញ', 'Phnom Penh'], ['province', 'ខេត្ត', 'Province'], ['branch', 'សាខា', 'Branch']];
  /* inspection: cause → TL (technical), NTL (non-technical) or other */
  const CAUSES = [
    ['t_load', 'TL', 'លើសបន្ទុក ឬបន្ទុកមិនស្មើ', 'Overload or unbalanced load'],
    ['t_tr', 'TL', 'ត្រង់ស្វូ (No Load Loss ទំហំធំពេក)', 'Transformer (no-load loss, oversized)'],
    ['t_feeder', 'TL', 'កាត់ ឬផ្ទេរ ទ្វារចរន្ត', 'Feeder cut or transfer'],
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
    const units = typeof DstLbp !== 'undefined' && Array.isArray(DstLbp.UNITS)
      ? DstLbp.UNITS.filter(u => u.id !== 'edc' && u.id !== 'p15').map(u => {
          const code = u.ab || u.id.toUpperCase().replace(/_/g, '-');
          return { id: 'U' + code, code, km: u.km, en: u.en, type: u.id === 'pp' ? 'pp' : u.parent ? 'branch' : 'province', parent: u.parent ? u.parent.toUpperCase() : '' };
        })
      : (typeof SetupData !== 'undefined' ? SetupData.units().map((u, i) => ({ id: 'U' + u.ab, code: u.ab, km: u.km, en: u.en, type: i ? 'province' : 'pp', parent: '' })) : []);
    /* Feeders and cabins from DCC's plan «ប្លង់បណ្តាញជាតិ(DP).pdf» (18-11-2026, Phnom Penh & Kandal):
       the feeder labels next to each GS with their rating, and the post / cabin codes with the GS area and the make
       written beside them; plus the cabins of letter 1442 (Kampong Cham) and of P548 / K022 (Bill vs EDC Check). */
    const G = typeof DstGridDoc !== 'undefined' ? DstGridDoc : { gs: [], fd: [], cab: [] };
    const gsName = g => g >= 0 && G.gs[g] ? G.gs[g][0] : '';
    const DP = L('ប្លង់ DP 18-11-2026', 'DP plan 18-11-2026');
    const feeders = [], seenF = new Set();
    G.fd.forEach(([f, a, g]) => {
      const gs = gsName(g); if (!gs) return;
      const code = gs + '‑' + f; if (seenF.has(code)) return; seenF.add(code);
      feeders.push({ id: 'DF-' + gs + '-' + f, code, gs: normGs(gs), unit: 'PP', note: (a && !/^0+A$/.test(a) ? L('ចរន្ត ', 'Rating ') + a + ' · ' : '') + DP });
    });
    const make = {};
    (typeof DstDpText !== 'undefined' ? DstDpText.items : []).forEach(x => { if (x[1] === 'cab' && x[6] && !make[x[0]]) make[x[0]] = x[6]; });
    const cabins = [], seenC = new Map();
    const addCab = (code, unit, note) => {
      if (!code) return null;
      const key = (unit || '') + '|' + code.toUpperCase();
      if (seenC.has(key)) return seenC.get(key);
      const rec = { id: 'DC-' + (unit ? unit + '-' : '') + code, code, unit: unit || '', note: note || '' };
      seenC.set(key, rec);
      cabins.push(rec);
      return rec;
    };
    const l1442 = typeof DstData !== 'undefined' && Array.isArray(DstData.LETTER_1442) ? DstData.LETTER_1442 : [];
    l1442.forEach(k => addCab(k.cabin, 'KC', L('លិខិត ១៤៤២', 'Letter 1442')));
    G.cab.forEach(([code, , , g]) => addCab(code, 'PP', [gsName(g), make[code], DP].filter(Boolean).join(' · ')));
    const histLabel = L('Bill ធៀប EDC Check', 'Bill vs EDC Check');
    Object.keys((typeof DstData !== 'undefined' && DstData.CABIN_HIST) || {}).forEach(code => {
      const existingDp = seenC.get('PP|' + code.toUpperCase());
      if (existingDp) existingDp.note = [existingDp.note, histLabel].filter(Boolean).join(' · ');
      else addCab(code, '', histLabel);
    });
    const P = typeof SetupData !== 'undefined' ? SetupData.plans() : { edc: '', pp: '', provinces: [] };
    const plans = [
      { id: 'PL2026EDC', year: '2026', unit: 'EDC', sales: '', pct: P.edc, budget: '', note: 'LBP 09-2026' },
      { id: 'PL2026PP', year: '2026', unit: 'PP', sales: '', pct: P.pp, budget: '', note: 'LBP 09-2026' },
    ].concat((P.provinces || []).map(x => ({ id: 'PL2026' + x.ab, year: '2026', unit: x.ab, sales: '', pct: x.plan, budget: '', note: 'LBP 09-2026' })));
    /* letter 1442 (KPC): the 14 Kampong Cham cabins of August 2026, as in the letter (DstData.LETTER_1442) */
    const GRP = { r_up_meter: 'o_other', r_up: 'o_other', r_overload: 't_load', r_plant: 'o_plant', r_abnormal: 'o_other', r_reactive: 'o_other', r_use: 'o_other' };
    const insp = l1442.map(k => {
      const why = k.pct === null
        ? (typeof DstData !== 'undefined' && typeof DstData.cabinWhy === 'function'
            ? DstData.cabinWhy(k)
            : (k.use ? L('ប្រើ ', 'Used ') + Math.round(k.use).toLocaleString('en-US') + ' kWh' : ''))
        : '';
      return {
        id: 'L1442-' + k.no, unit: 'KC', month: '2026-08', cabin: k.cabin, cust: '',
        pct: k.pct === null ? '' : String(k.pct),
        kwh: k.kwh === null ? '' : String(k.kwh),
        cause: GRP[k.grp] || 'o_other',
        detail: (typeof i18n.t === 'function' ? i18n.t(k.grp) : k.grp) + (why ? ' · ' + why : ''),
        result: '', by: '', date: '', status: 'open',
        other: k.other === 'mdrive' && typeof i18n.t === 'function' ? i18n.t('o_mdrive') : '',
        src: L('លិខិត ១៤៤២', 'Letter 1442'),
      };
    });
    return { unit: units, feeder: feeders, cabin: cabins, plan: plans, insp };
  }

  /* ── units come from Oone Billing (read-only) ──
     The electricity units are the branches that Oone Billing provides; they are not
     created by hand. When billing has been synced, the unit list is exactly those
     branches; before any sync it falls back to the LBP document so the page is not empty. */
  function billingUnits() {
    if (typeof DstBilling === 'undefined' || typeof DstBilling.hasData !== 'function' || !DstBilling.hasData()) return [];
    const d = (typeof DstBilling.getSnapshot === 'function' ? (DstBilling.getSnapshot() || {}).data : null) || {};
    return (d.branches || []).map(b => ({ id: 'U' + b.code, code: b.code, km: b.nameKm || b.code, en: b.nameEn || b.code, type: 'branch', parent: '', area: b.area || '', src: 'Oone Billing' }));
  }
  const unitFromBilling = () => billingUnits().length > 0;

  function list(kind) {
    if (!Storage.get(FLAG)) {
      const s = seed();
      const isSeededId = (k, id) => {
        if (k === 'unit') return /^U[A-Z0-9-]+$/.test(id);
        if (k === 'feeder') return /^(DF-|F\d+$)/.test(id);
        if (k === 'cabin') return /^(DC-|C\d+$)/.test(id);
        if (k === 'plan') return /^PL2026/.test(id);
        if (k === 'insp') return /^(I\d+|L1442-\d+)$/.test(id);
        return false;
      };
      const worked = x => x.result || x.by || x.date || x.status !== 'open';
      const sync = () => {
        KINDS.forEach(k => {
          const cur = Storage.get(KEY(k)) || [];
          const own = cur.filter(x => !isSeededId(k, x.id) || (k === 'insp' && worked(x)));
          const ids = new Set(own.map(o => o.id));
          Storage.set(KEY(k), s[k].filter(x => !ids.has(x.id)).concat(own));
        });
        ['pair', 'xfer', 'transformer', 'meter'].forEach(k => { if (Storage.remove) Storage.remove(KEY(k)); });
        Storage.set(FLAG, 1);
        return { errors: [] };
      };
      if (typeof Storage.batch === 'function') Storage.batch(sync);
      else sync();
    }
    if (kind === 'unit') { const bu = billingUnits(); if (bu.length) return bu; }
    return Storage.get(KEY(kind)) || [];
  }

  /* the 2026 loss % is the one of Setup › Plans (one value for both pages) */
  const PLAN_YEAR = '2026';
  function livePct(p) {
    if (p.year !== PLAN_YEAR || typeof SetupData === 'undefined') return p.pct;
    const P = SetupData.plans();
    const v = p.unit === 'EDC' ? P.edc : p.unit === 'PP' ? P.pp : (P.provinces.find(x => x.ab === p.unit) || {}).plan;
    return v === undefined || v === null ? p.pct : v;
  }
  /* Budget dispatch (bd) and Budget sales (bs) of LBP 09-2026 for the unit and year; '' when the document has none */
  function lbpBudget(p) {
    if (typeof DstLbp === 'undefined') return { budget: '', sales: '' };
    const u = DstLbp.UNITS.find(x => !x.parent && x.ab === p.unit), e = u ? DstLbp.year(u.id, p.year) : null;
    return { budget: e && Number.isFinite(e.bd) ? String(e.bd) : '', sales: e && Number.isFinite(e.bs) ? String(e.bs) : '' };
  }
  const plans = () => list('plan').map(p => {
    const b = lbpBudget(p);
    return Object.assign({}, p, { pct: livePct(p), sales: S(p.sales) !== '' ? p.sales : b.sales, budget: S(p.budget) !== '' ? p.budget : b.budget });
  });
  const find = (kind, id) => list(kind).find(x => x.id === id) || null;
  const byCode = (kind, code) => list(kind).find(x => S(x.code).toLowerCase() === S(code).toLowerCase()) || null;
  const unitName = code => {
    if (code === 'EDC') return L('សរុប EDC', 'EDC total');
    const u = byCode('unit', code);
    if (u) return L(u.km, u.en || u.km);
    /* legacy codes (Phnom Penh, provinces) are no longer units once billing drives the list:
       resolve their names from the source documents so plans and feeders still read correctly */
    if (typeof DstLbp !== 'undefined' && Array.isArray(DstLbp.UNITS)) { const x = DstLbp.UNITS.find(z => (z.ab || String(z.id).toUpperCase().replace(/_/g, '-')) === code); if (x) return L(x.km, x.en || x.km); }
    if (typeof SetupData !== 'undefined' && typeof SetupData.units === 'function') { const x = SetupData.units().find(z => z.ab === code); if (x) return L(x.km, x.en || x.km); }
    return code;
  };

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
      req(e, x.code, 'លេខកូដ', 'Code'); req(e, x.km, 'ឈ្មោះ (ខ្មែរ)', 'Name (Khmer)'); req(e, x.type, 'ប្រភេទ', 'Type');
      if (S(x.code) && !/^[A-Z0-9-]{2,10}$/i.test(S(x.code))) e.push(L('លេខកូដជាអក្សរឡាតាំង ឬលេខ 2–10 ខ្ទង់', 'The code is 2–10 Latin letters or digits'));
      uniq(e, 'unit', x.code, id, 'លេខកូដអង្គភាព', 'unit code');
      inList(e, x.type, UNIT_TYPES, 'ប្រភេទ', 'type');
      if (x.type === 'branch') {
        req(e, x.parent, 'អង្គភាពមេ', 'Parent unit');
        if (S(x.parent) && (!byCode('unit', x.parent) || byCode('unit', x.parent).type === 'branch')) e.push(L('អង្គភាពមេត្រូវជាភ្នំពេញ ឬខេត្ត', 'The parent must be Phnom Penh or a province'));
      }
      return e;
    },
    feeder(x, id) {
      const e = [];
      req(e, x.code, 'លេខកូដទ្វារចរន្ត', 'Feeder code'); req(e, x.gs, 'GS', 'GS'); req(e, x.unit, 'អង្គភាព', 'Unit');
      uniq(e, 'feeder', x.code, id, 'លេខកូដទ្វារចរន្ត', 'feeder code');
      if (S(x.gs) && gsList().length && !gsList().some(g => g[0] === S(x.gs))) e.push(L('GS មិនមានក្នុងប្លង់បណ្តាញជាតិ', 'The GS is not on the national SLD'));
      if (S(x.code) && S(x.gs) && (!/^GS\s*\d+\s*[‑-]\s*F\w+$/i.test(S(x.code)) || gsNo(x.code) !== gsNo(x.gs))) e.push(L('លេខកូដទ្វារចរន្ត ត្រូវចាប់ផ្តើមដោយ GS (ឧ. GS01-F40)', 'The feeder code starts with its GS (e.g. GS01-F40)'));
      if (S(x.unit) && !byCode('unit', x.unit)) e.push(L('អង្គភាពមិនមានក្នុងបញ្ជី', 'The unit is not in the list'));
      return e;
    },
    cabin(x, id) {
      const e = [];
      req(e, x.code, 'លេខកូដកាប៊ីន', 'Cabin code');
      if (S(x.unit) && !byCode('unit', x.unit)) e.push(L('អង្គភាពមិនមានក្នុងបញ្ជី', 'The unit is not in the list'));
      const dup = S(x.code) && list('cabin').find(o => o.id !== id && S(o.unit).toLowerCase() === S(x.unit).toLowerCase() && S(o.code).toLowerCase() === S(x.code).toLowerCase());
      if (dup) e.push(L('លេខកូដកាប៊ីននេះមានរួចហើយក្នុងអង្គភាពនេះ', 'This cabin code already exists in this unit'));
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

  const NAME = { unit: ['អង្គភាពអគ្គិសនី', 'Electricity unit'], feeder: ['ទ្វារចរន្ត', 'Feeder'], cabin: ['កាប៊ីន', 'Cabin'], plan: ['ផែនការប្រចាំឆ្នាំ', 'Yearly plan'], insp: ['ការចុះពិនិត្យ', 'Inspection'] };
  const tag = (kind, x) => kind === 'plan' ? x.year + ' · ' + x.unit : kind === 'insp' ? x.unit + ' · ' + x.month + ' · ' + x.cabin : x.code;
  function clean(kind, x) {
    const o = {};
    Object.keys(x).forEach(k => { o[k] = Array.isArray(x[k]) ? x[k].slice() : S(x[k]); });
    if (kind === 'feeder' && o.code) o.code = o.code.replace(/-/g, '‑');
    if (kind === 'unit') { o.code = o.code.toUpperCase(); if (o.type !== 'branch') o.parent = ''; }
    return o;
  }

  /* save: one create or edit; the audit log gets what changed (department dst) */
  const storageFailure = () => L('រក្សាទុកមិនបាន', 'Storage write failed');
  function save(kind, x, id) {
    if (!CHECK[kind]) return { errors: [L('ប្រភេទទិន្នន័យមិនត្រឹមត្រូវ', 'Unknown record type')] };
    const c = clean(kind, x);
    const e = CHECK[kind](c, id);
    if (e.length) return { errors: e };
    if (kind === 'plan' && id && !S(x.reason)) return { errors: [L('មូលហេតុនៃការកែប្រែ ត្រូវបំពេញ', 'The reason for the change is required')] };
    if (kind === 'plan' && c.year === PLAN_YEAR && typeof SetupData !== 'undefined' && (c.unit === 'EDC' || c.unit === 'PP' || SetupData.plans().provinces.some(p => p.ab === c.unit))) {
      const cur = livePct(Object.assign({}, c, { pct: null }));
      if (cur === null || +cur !== +c.pct) { const u = Access.me() || {}; SetupData.setPlan('dst', c.unit, +c.pct, today(), S(x.reason) || L('បង្កើតផែនការ', 'Plan created'), u.name || ''); }
    }
    if (kind === 'plan') delete c.reason;
    const all = list(kind);
    if (id) {
      const i = all.findIndex(o => o.id === id); if (i < 0) return { errors: [L('រកមិនឃើញ', 'Not found')] };
      const old = all[i]; all[i] = Object.assign({}, old, c);
      const ch = Object.keys(c).filter(k => S(old[k]) !== S(c[k]) && !Array.isArray(c[k])).map(k => k + ': ' + (S(old[k]) || '—') + ' → ' + (S(c[k]) || '—'));
      if (!Storage.set(KEY(kind), all)) return { errors: [storageFailure()] };
      DataService.logAudit(L('កែប្រែ', 'Edit') + ' ' + L(...NAME[kind]), tag(kind, all[i]), ch.join(' · ') || '—', 'dst');
      return { errors: [], id };
    }
    const o = Object.assign({ id: kind[0].toUpperCase() + Date.now().toString(36) + Math.floor(Math.random() * 1e3) }, c);
    if (!Storage.set(KEY(kind), all.concat(o))) return { errors: [storageFailure()] };
    DataService.logAudit(L('បង្កើត', 'Create') + ' ' + L(...NAME[kind]), tag(kind, o), '', 'dst');
    return { errors: [], id: o.id };
  }

  /* what still uses a record (a used record is not deleted) */
  function usedBy(kind, x) {
    const u = [];
    if (kind === 'unit') {
      if (list('feeder').some(f => f.unit === x.code)) u.push(i18n.L('ទ្វារចរន្ត', 'Feeder'));
      if (list('cabin').some(c => c.unit === x.code)) u.push(L('កាប៊ីន', 'cabins'));
      if (list('unit').some(o => o.parent === x.code)) u.push(L('សាខា', 'branches'));
      if (list('plan').some(p => p.unit === x.code)) u.push(L('ផែនការ', 'plans'));
      if (list('insp').some(p => p.unit === x.code)) u.push(L('ការចុះពិនិត្យ', 'inspections'));
    }
    return u;
  }
  function remove(kind, id) {
    const x = find(kind, id); if (!x) return [L('រកមិនឃើញ', 'Not found')];
    const u = usedBy(kind, x);
    if (u.length) return [L('លុបមិនបាន៖ កំពុងប្រើក្នុង ', 'Cannot delete: used by ') + u.join(', ')];
    if (!Storage.set(KEY(kind), list(kind).filter(o => o.id !== id))) return [storageFailure()];
    DataService.logAudit(L('លុប', 'Delete') + ' ' + L(...NAME[kind]), tag(kind, x), '', 'dst');
    return [];
  }

  /* ── Read-only Oone Billing overview (never writes Storage, never mutates DstMaster.list) ── */
  function billingOverview(month) {
    if (typeof DstBilling === 'undefined' || typeof DstBilling.hasData !== 'function' || !DstBilling.hasData()) {
      return {
        hasData: false, month: month || null, requestedMonth: month || null, fallback: false,
        branches: 0, cabins: 0, gates: 0, customers: 0, checkCabins: 0, verifiedMappings: 0,
        totalCheck: null, matchedBilled: null, totalBilled: null, preliminaryDiff: null, preliminaryPct: null,
        preliminary: true, labelKm: 'គម្លាតបឋម', rows: [],
      };
    }
    const lossM = typeof DstBilling.lossMonth === 'function' ? DstBilling.lossMonth() : null;
    const reqMonth = month || lossM || (typeof DstBilling.latestMonth === 'function' ? DstBilling.latestMonth() : null);
    let targetMonth = reqMonth;
    let comp = DstBilling.compareLoss({ month: targetMonth });
    if (lossM && targetMonth && targetMonth > lossM && !comp.some(r => Number.isFinite(r.check))) {
      targetMonth = lossM;
      comp = DstBilling.compareLoss({ month: targetMonth });
    }
    const officialCabins = typeof Storage !== 'undefined' && Storage.get(FLAG)
      ? list('cabin')
      : ((typeof Storage !== 'undefined' && Storage.get(KEY('cabin'))) || seed().cabin);
    const snapData = (typeof DstBilling.getSnapshot === 'function' && DstBilling.getSnapshot()?.data) || {};
    const cnt = typeof DstBilling.counts === 'function' ? DstBilling.counts() : {};
    const branchMap = new Map((snapData.branches || []).map(b => [b.id, b]));
    const matched = comp.filter(r => Number.isFinite(r.check) && r.check > 0 && Number.isFinite(r.billed));
    const billedRows = comp.filter(r => Number.isFinite(r.billed));
    const totalCheck = matched.length ? matched.reduce((s, r) => s + r.check, 0) : null;
    const matchedBilled = matched.length ? matched.reduce((s, r) => s + r.billed, 0) : null;
    const totalBilled = billedRows.length ? billedRows.reduce((s, r) => s + r.billed, 0) : null;
    const preliminaryDiff = totalCheck !== null && matchedBilled !== null ? totalCheck - matchedBilled : null;
    const preliminaryPct = preliminaryDiff !== null && totalCheck > 0 ? (preliminaryDiff / totalCheck) * 100 : null;
    const rows = comp.map(r => {
      const cab = r.cabin || {};
      const mp = r.mapping || null;
      const br = branchMap.get(cab.branchId) || null;
      const branchCode = br ? br.code : (cab.branchId || '');
      const branchName = br ? L(br.nameKm, br.nameEn || br.nameKm) : branchCode;
      const candidate = mp && mp.candidate ? mp.candidate : null;
      const elmsCabinCode = mp && mp.elmsCabinCode ? mp.elmsCabinCode : null;
      const tokens = elmsCabinCode
        ? [S(elmsCabinCode)]
        : (candidate ? String(candidate).split(/[/,]+/).map(t => S(t)).filter(Boolean) : []);
      const matchedDp = tokens.length
        ? officialCabins.filter(oc => tokens.some(tk => S(oc.code).toUpperCase() === tk.toUpperCase()))
        : [];
      const dpMatch = {
        found: matchedDp.length > 0,
        codes: [...new Set(matchedDp.map(oc => oc.code))],
        units: [...new Set(matchedDp.map(oc => oc.unit).filter(Boolean))],
        verified: false,
        preliminary: true,
      };
      return {
        id: cab.id || '',
        code: cab.code || '',
        demoCode: cab.demoCode || (branchCode && cab.code ? branchCode + ' / ' + cab.code : cab.code || ''),
        branchCode,
        branchName,
        candidate,
        elmsCabinCode,
        dpMatch,
        side: r.side || 'unknown',
        status: mp ? mp.status : 'needs_review',
        check: r.check,
        billed: r.billed,
        difference: r.difference,
        differencePct: r.differencePct,
        comparable: !!r.comparable,
        loss: r.loss,
        pct: r.pct,
        preliminary: !r.comparable,
        flags: Array.isArray(r.flags) ? r.flags.slice() : [],
      };
    });
    return {
      hasData: true,
      month: targetMonth,
      requestedMonth: reqMonth,
      fallback: targetMonth !== reqMonth,
      branches: Array.isArray(snapData.branches) ? snapData.branches.length : new Set(comp.map(r => r.cabin && r.cabin.branchId).filter(Boolean)).size,
      cabins: cnt.cabins != null ? cnt.cabins : comp.length,
      gates: cnt.gates != null ? cnt.gates : (Array.isArray(snapData.gates) ? snapData.gates.length : 0),
      customers: cnt.customers != null ? cnt.customers : (Array.isArray(snapData.customers) ? snapData.customers.length : 0),
      checkCabins: comp.filter(r => Number.isFinite(r.check)).length,
      verifiedMappings: comp.filter(r => r.mapping && r.mapping.status === 'verified' && r.mapping.elmsCabinCode).length,
      totalCheck,
      matchedBilled,
      totalBilled,
      preliminaryDiff,
      preliminaryPct,
      preliminary: true,
      labelKm: 'គម្លាតបឋម',
      rows,
    };
  }

  return { KINDS, NAME, UNIT_TYPES, CAUSES, INSP_STATUS,
    lab, cause, plans, PLAN_YEAR, gsNo, normGs, gsList, list, find, byCode, unitName, unitFromBilling, canEdit, canInspect, check: (k, x, id) => CHECK[k](clean(k, x), id), save, remove, usedBy, billingOverview };
})();
