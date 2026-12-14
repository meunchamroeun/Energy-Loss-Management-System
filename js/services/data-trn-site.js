'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnSite — master data of the Transmission Department:
   sites (GS, customer GS, mobile GS, Solar and BESS outside a GS),
   bays (ទ្វារចរន្ត) with their CT and VT, and transmission lines (both ends of a line).
   Fields follow «All GS METER-2026-10-01.xlsx» (sheet All Meter Detail 2026) and the
   monthly reading sheets of each GS. First load: 25 % of the document (TrnDoc).
   Meters are in TrnMeter, built like the Generation meter module.
   Prototype: kept in this browser (localStorage), every change logged.
   ═══════════════════════════════════════════════════════════ */
const TrnSite = (() => {
  const L = (km, en) => i18n.L(km, en);
  const K = { site: 'trnsite_sites', bay: 'trnsite_bays', line: 'trnsite_lines' };
  const FLAG = 'trnsite_doc_20261213';

  const TYPES = [
    { id: 'gs',      km: 'អនុស្ថានីយ GS',      en: 'Substation (GS)' },
    { id: 'gs_cust', km: 'GS អតិថិជន',          en: 'Customer GS' },
    { id: 'mobile',  km: 'GS Mobile',           en: 'Mobile GS' },
    { id: 'solar',   km: 'Solar ក្រៅ GS',       en: 'Solar outside a GS' },
    { id: 'bess',    km: 'BESS ក្រៅ GS',        en: 'BESS outside a GS' },
  ];
  const STATUS = [
    { id: 'active',  km: 'ដំណើរការ',  en: 'In service' },
    { id: 'standby', km: 'Standby',   en: 'Standby' },
    { id: 'retired', km: 'ឈប់ប្រើ',   en: 'Retired' },
  ];
  const DATA = [
    { id: 'HES',    km: 'HES',            en: 'HES' },
    { id: 'manual', km: 'បញ្ចូលដោយដៃ',    en: 'Entered by hand' },
    { id: 'mixed',  km: 'HES និងដោយដៃ',  en: 'HES and by hand' },
  ];
  const KV = [230, 115, 35, 22, 0.4];
  /* zone of a GS (the zone table of the monthly cover letter) — same list as TrnData.ZONES */
  const ZONES = () => typeof TrnData !== 'undefined' && TrnData.ZONES ? Object.entries(TrnData.ZONES).map(([id, z]) => ({ id, km: z.km, en: z.en })) : [];
  /* transformer side: the HV bay and the LV Incoming bay of one transformer are a pair (TR loss = HV − Incoming) */
  const SIDES = [
    { id: 'hv', km: 'ខាង HV (ចូលត្រង់ស្វូ)',  en: 'HV side (into the transformer)' },
    { id: 'lv', km: 'ខាង LV (Incoming)',        en: 'LV side (Incoming)' },
  ];
  /* partner utility of a border line (BORDER blocks of the monthly report) */
  const PARTNERS = [
    { id: 'EVN',  km: 'វៀតណាម (EVN)',  en: 'Vietnam (EVN)' },
    { id: 'EGAT', km: 'ថៃ (EGAT)',      en: 'Thailand (EGAT)' },
    { id: 'EDL',  km: 'ឡាវ (EDL)',      en: 'Laos (EDL)' },
  ];
  const list = v => String(v || '').split(/[,;\n]/).map(t => t.trim()).filter(Boolean);
  /* bay group = the «បរិយាយ» block of the monthly reading sheet */
  const GROUPS = [
    { id: 'line230', km: 'ខ្សែបញ្ជូន 230 kV',  en: 'Transmission line 230 kV' },
    { id: 'line115', km: 'ខ្សែបញ្ជូន 115 kV',  en: 'Transmission line 115 kV' },
    { id: 'tr',      km: 'ត្រង់ស្វូ',           en: 'Transformer' },
    { id: 'mv',      km: 'Feeder 22/35 kV',     en: 'Feeder 22/35 kV' },
    { id: 'aux',     km: 'Auxiliary',           en: 'Auxiliary' },
  ];
  const KINDS = [
    { id: 'line_in',  km: 'ខ្សែចូល (From)',         en: 'Line in (from)' },
    { id: 'line_out', km: 'ខ្សែចេញ (To)',           en: 'Line out (to)' },
    { id: 'tr',       km: 'ត្រង់ស្វូ',              en: 'Transformer' },
    { id: 'incoming', km: 'Incoming',               en: 'Incoming' },
    { id: 'feeder',   km: 'Feeder ចេញ',             en: 'Outgoing feeder' },
    { id: 'customer', km: 'អតិថិជនធំ',              en: 'Large customer' },
    { id: 'import',   km: 'នាំចូលព្រំដែន',          en: 'Border import' },
    { id: 'solar',    km: 'Solar ចូល',              en: 'Solar in' },
    { id: 'bess',     km: 'BESS (សាក/បញ្ចេញ)',      en: 'BESS (charge/discharge)' },
    { id: 'aux',      km: 'Auxiliary',              en: 'Auxiliary' },
    { id: 'cap',      km: 'Capacitor / Reactor',    en: 'Capacitor / reactor' },
    { id: 'spare',    km: 'Spare (ទំនេរ)',          en: 'Spare' },
  ];
  const name = (list, id) => { const x = list.find(o => o.id === id); return x ? L(x.km, x.en) : (id || '—'); };

  /* ── first load from the document (25 %) ───────────────── */
  const CUST_GS = ['GS28', 'GS35', 'GS74', 'GS92'];   /* GS of a customer (K-Cement, Chip Mong, Conch-KT, KP Cement) */
  /* kV from the VT primary, snapped to a level (the document has «155/0.11» for 115 and «1» for a low-voltage meter) */
  const kvOf = (vt, bay) => {
    const v = parseFloat(String(vt || '').replace(',', '.'));
    if (v >= 10) return [230, 115, 35, 22].reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
    return /^F/i.test(bay) ? 22 : 0.4;
  };
  function kindOf(bay, loc, kv) {
    const t = bay + ' ' + loc;
    if (/spare/i.test(loc)) return 'spare';
    if (/aux/i.test(loc)) return 'aux';
    if (/capacit|reactor|^CAP\b/i.test(t)) return 'cap';
    if (/bess/i.test(loc)) return 'bess';
    if (/solar/i.test(loc)) return 'solar';
    if (/^TR|transformer|ត្រង់ស្វូ/i.test(t)) return 'tr';
    if (/អតិថិជនធំ/.test(loc)) return 'customer';
    if (/incoming/i.test(loc)) return 'incoming';
    if (/^\s*from\b/i.test(loc)) return 'line_in';
    if (kv >= 115) return 'line_out';
    return 'feeder';
  }
  const groupOf = (kind, kv) => kind === 'tr' ? 'tr' : kind === 'aux' ? 'aux' : kv >= 230 ? 'line230' : kv >= 115 ? 'line115' : 'mv';
  const kvText = list => [...new Set(list.filter(v => v !== '' && v !== undefined))].sort((a, b) => b - a).map(String).join('/');

  const zoneOf = code => { const g = typeof TrnData !== 'undefined' && (TrnData.GS || []).find(x => x.code === code); return (g && g.zone) || ''; };
  let _seed = null;
  function seed() {
    if (_seed) return _seed;
    const D = typeof TrnDoc !== 'undefined' ? TrnDoc : { SITES: [], ROWS: [] };
    const sites = D.SITES.map(([code, no, nm, short, type, mw, mwh], i) => ({ id: 'TS' + String(i + 1).padStart(3, '0'), code, no: no || '', name: nm, short,
      type: type === 'gs' && CUST_GS.includes(code) ? 'gs_cust' : type, kv: '', province: '', owner: '', mw: mw || '', mwh: mwh || '', gsLink: '',
      cod: '', status: 'active', data: 'manual', zone: zoneOf(code), buses: '', comm: '', note: '', doc: true }));
    const sid = Object.fromEntries(sites.map(s => [s.code, s.id]));
    const bays = [], meters = [], byKey = {};
    D.ROWS.forEach(([code, bay, loc, ct, ctCls, vt, role, serial, brand, cur, volt, cls, year, mult]) => {
      const key = code + '|' + bay;
      let b = byKey[key];
      if (!b) {
        const kv = kvOf(vt, bay), kind = kindOf(bay, loc, kv);
        b = byKey[key] = { id: 'TB' + String(bays.length + 1).padStart(4, '0'), siteId: sid[code], bay, group: groupOf(kind, kv), kind, to: loc, kv,
          tcon: /t-?con/i.test(loc), ct, ctType: '', ctCls, ctYear: '', vt, vtType: '', vtCls: '', vtYear: '', relay: '', mm2: '', mva: mvaOf(kind, loc), locNo: '', energized: '', corrected: '', bus: '', trNo: '', kvHv: '', kvLv: '', side: '', pairBayId: '', plant: '', note: '', doc: true };
        bays.push(b);
      } else if (!b.to && loc) b.to = loc;
      meters.push({ serial, brand, role, mult, cur, volt, cls, year, siteId: sid[code], bayId: b.id });
    });
    sites.forEach(s => { s.kv = kvText(bays.filter(b => b.siteId === s.id).map(b => b.kv).filter(v => v >= 1)); });
    /* lines: a 115/230 kV bay «To GS12» or «From GS12» and a bay of the same number in GS12 = the two ends of one line */
    const lines = [], seen = new Set();
    bays.filter(b => ['line_in', 'line_out'].includes(b.kind) && /^\d+$/.test(b.bay)).forEach(b => {
      const m = String(b.to).match(/GS\s*-?\s*(\d+)/i); if (!m) return;
      const other = sites.find(s => s.code === 'GS' + m[1]); if (!other || other.id === b.siteId) return;
      const ob = bays.find(x => x.siteId === other.id && x.bay === b.bay); if (!ob) return;
      const k = b.bay + '|' + [b.siteId, other.id].sort().join('|'); if (seen.has(k)) return; seen.add(k);
      const [from, to] = b.kind === 'line_in' ? [ob, b] : [b, ob];
      lines.push({ id: 'TL' + String(lines.length + 1).padStart(3, '0'), no: b.bay, kv: b.kv, from: { siteId: from.siteId, bayId: from.id }, to: [{ siteId: to.siteId, bayId: to.id }],
        km: '', conductor: '', since: '', until: '', border: false, partner: '', zBorder: '', zTotal: '', note: '', doc: true });
    });
    return (_seed = { sites, bays, lines, meters });
  }
  function load(k, part) {
    if (!Storage.get(FLAG)) {
      const s = seed();
      if (!s.sites.length) return [];
      Storage.set(K.site, s.sites); Storage.set(K.bay, s.bays); Storage.set(K.line, s.lines); Storage.set(FLAG, 1);
    }
    const out = Storage.get(K[k]) || [];
    /* sites stored before the zone field: take the zone from the GS register once */
    if (k === 'site' && out.some(x => x.zone === undefined)) { out.forEach(x => { if (x.zone === undefined) Object.assign(x, { zone: zoneOf(x.code), buses: '', comm: '' }); }); Storage.set(K.site, out); }
    return out;
  }
  const sites = () => load('site');
  const bays = () => load('bay');
  const lines = () => load('line');
  const site = id => sites().find(s => s.id === id) || null;
  const bay = id => bays().find(b => b.id === id) || null;
  const line = id => lines().find(l => l.id === id) || null;
  const baysOf = sid => bays().filter(b => b.siteId === sid);
  const siteLabel = id => { const s = site(id); return s ? s.code + (s.name && s.name !== s.code ? ' · ' + s.name : '') : '—'; };
  const bayLabel = id => { const b = bay(id); return b ? b.bay + (b.to ? ' · ' + b.to : '') : '—'; };
  const today = () => new Date().toISOString().slice(0, 10);
  /* transformer size from the location text of the document, e.g. «Transformer #1 (230/115kV) 200MVA» */
  const mvaOf = (kind, loc) => { const m = ['tr', 'incoming'].includes(kind) && /(\d+(?:\.\d+)?)\s*MVA/i.exec(loc || ''); return m ? +m[1] : ''; };
  const pos = v => v !== '' && v !== undefined && v !== null && !isNaN(+v) && +v > 0;
  const RATIO = /^\s*[\d.]+(\s*-\s*[\d.]+)?\s*\/\s*[\d.]+\s*A?\s*$/i;
  const VT_RATIO = /^\s*[\d.]+\s*(\/\s*√3)?\s*\/\s*[\d.]+\s*(\/\s*√3)?\s*$/;

  /* ── sites ── */
  function checkSite(x, id) {
    const e = [], code = String(x.code || '').trim();
    if (!code) e.push(L('ត្រូវបញ្ចូលកូដទីតាំង', 'Site code is required'));
    else if (!/^[A-Za-z0-9 ()\-_.]{2,24}$/.test(code)) e.push(L('កូដទីតាំង 2–24 តួ (អក្សរឡាតាំង លេខ)', 'Site code: 2–24 Latin letters or digits'));
    else if (sites().some(s => s.id !== id && s.code.toLowerCase() === code.toLowerCase())) e.push(L('កូដទីតាំងនេះមានរួចហើយ', 'This site code is already used'));
    if (!String(x.name || '').trim()) e.push(L('ត្រូវបញ្ចូលឈ្មោះទីតាំង', 'Site name is required'));
    if (!TYPES.some(t => t.id === x.type)) e.push(L('ត្រូវជ្រើសប្រភេទទីតាំង', 'Choose the site type'));
    if (['gs', 'gs_cust', 'mobile'].includes(x.type) && x.no !== '' && !(Number.isInteger(+x.no) && +x.no > 0)) e.push(L('លេខ GS ត្រូវជាលេខគត់', 'GS number must be a whole number'));
    if (!String(x.kv || '').trim()) e.push(L('ត្រូវជ្រើសកម្រិតតង់ស្យុង', 'Choose the voltage levels'));
    if (['solar', 'bess'].includes(x.type)) {
      if (!pos(x.mw)) e.push(L('កម្លាំង MW ត្រូវជាលេខធំជាង 0', 'MW must be a number above 0'));
      if (!String(x.owner || '').trim()) e.push(L('ត្រូវបញ្ចូលក្រុមហ៊ុនម្ចាស់', 'The owner company is required'));
    }
    if (x.mwh !== '' && x.mwh !== undefined && !pos(x.mwh)) e.push(L('MWh ត្រូវជាលេខធំជាង 0', 'MWh must be a number above 0'));
    if (!STATUS.some(t => t.id === x.status)) e.push(L('ត្រូវជ្រើសស្ថានភាព', 'Choose the status'));
    if (!DATA.some(t => t.id === x.data)) e.push(L('ត្រូវជ្រើសវិធីប្រមូលទិន្នន័យ', 'Choose how data comes in'));
    if (x.cod && x.cod > today() && x.status === 'active') e.push(L('ទីតាំងដំណើរការ មិនអាចមានថ្ងៃដាក់ដំណើរការលើសថ្ងៃនេះ', 'A site in service cannot have a start date after today'));
    if (x.zone && !ZONES().some(z => z.id === x.zone)) e.push(L('តំបន់មិនត្រឹមត្រូវ', 'Unknown zone'));
    if (list(x.buses).some(b => b.length > 30)) e.push(L('ឈ្មោះ Bus Bar យ៉ាងច្រើន 30 តួ', 'Busbar name: at most 30 characters'));
    if (x.gsLink && x.gsLink === id) e.push(L('ទីតាំងមិនអាចភ្ជាប់ទៅខ្លួនឯង', 'A site cannot connect to itself'));
    return e;
  }
  const SITE_F = ['code', 'no', 'name', 'short', 'type', 'kv', 'province', 'owner', 'mw', 'mwh', 'gsLink', 'cod', 'status', 'data', 'zone', 'buses', 'comm', 'note', 'location'];
  const pick = (x, f) => Object.fromEntries(f.map(k => [k, typeof x[k] === 'string' ? x[k].trim() : (x[k] === undefined ? '' : x[k])]));
  function saveSite(id, x) {
    const e = checkSite(x, id); if (e.length) return { errors: e };
    const all = sites(), v = pick(x, SITE_F);
    if (id) {
      const i = all.findIndex(s => s.id === id), old = all[i];
      all[i] = Object.assign({}, old, v);
      const ch = SITE_F.filter(k => k !== 'location' && String(old[k] ?? '') !== String(v[k] ?? '')).map(k => k + ': ' + (old[k] || '—') + ' → ' + (v[k] || '—'));
      Storage.set(K.site, all);
      DataService.logAudit(L('កែប្រែទីតាំង', 'Edit site'), v.code, ch.join(' · ') || '—');
      return { errors: [], id };
    }
    const s = Object.assign({ id: 'TS' + Date.now().toString(36) }, v);
    Storage.set(K.site, all.concat(s));
    DataService.logAudit(L('បង្កើតទីតាំង', 'Create site'), s.code, name(TYPES, s.type) + ' · ' + s.kv + ' kV');
    return { errors: [], id: s.id };
  }
  function removeSite(id) {
    const s = site(id); if (!s) return [L('រកមិនឃើញទីតាំង', 'Site not found')];
    if (baysOf(id).length) return [L('លុបមិនបាន៖ ទីតាំងនេះមានទ្វារចរន្ត។ លុបទ្វារចរន្តសិន។', 'Cannot delete: this site has bays. Delete its bays first.')];
    if (lines().some(l => l.from.siteId === id || l.to.some(t => t.siteId === id))) return [L('លុបមិនបាន៖ ទីតាំងនេះជាចុងខ្សែបញ្ជូន', 'Cannot delete: this site is the end of a line')];
    Storage.set(K.site, sites().filter(x => x.id !== id));
    DataService.logAudit(L('លុបទីតាំង', 'Delete site'), s.code, name(TYPES, s.type));
    return [];
  }

  /* ── bays ── */
  function checkBay(x, id) {
    const e = [], nm = String(x.bay || '').trim();
    if (!site(x.siteId)) e.push(L('ត្រូវជ្រើសទីតាំង', 'Choose the site'));
    if (!nm) e.push(L('ត្រូវបញ្ចូលលេខទ្វារចរន្ត', 'Bay number is required'));
    else if (nm.length > 20) e.push(L('លេខទ្វារចរន្តយ៉ាងច្រើន 20 តួ', 'Bay number: at most 20 characters'));
    else if (bays().some(b => b.id !== id && b.siteId === x.siteId && b.bay.toLowerCase() === nm.toLowerCase())) e.push(L('លេខទ្វារចរន្តនេះមានរួចហើយក្នុងទីតាំងនេះ', 'This bay number is already used at this site'));
    if (!GROUPS.some(g => g.id === x.group)) e.push(L('ត្រូវជ្រើសក្រុម (បរិយាយ)', 'Choose the group'));
    if (!KINDS.some(k => k.id === x.kind)) e.push(L('ត្រូវជ្រើសប្រភេទចំណុច', 'Choose the point type'));
    if (!pos(x.kv)) e.push(L('ត្រូវជ្រើសតង់ស្យុង kV', 'Choose the voltage'));
    if (x.kind !== 'spare' && !String(x.to || '').trim()) e.push(L('ត្រូវបញ្ចូល «ភ្ជាប់ទៅ»', '“Connected to” is required'));
    if (!String(x.ct || '').trim()) e.push(L('ត្រូវបញ្ចូលកម្លាំង CT', 'CT ratio is required'));
    else if (!RATIO.test(x.ct)) e.push(L('កម្លាំង CT ដូចជា 1200/1 ឬ 600-1200/1', 'CT ratio like 1200/1 or 600-1200/1'));
    if (+x.kv >= 22 && !String(x.vt || '').trim()) e.push(L('ត្រូវបញ្ចូលកម្លាំង VT', 'VT ratio is required'));
    else if (String(x.vt || '').trim() && !VT_RATIO.test(x.vt)) e.push(L('កម្លាំង VT ដូចជា 115/0.11 ឬ 22/√3/0.11/√3', 'VT ratio like 115/0.11 or 22/√3/0.11/√3'));
    ['ctYear', 'vtYear'].forEach(k => { if (x[k] && !(/^\d{4}$/.test(x[k]) && +x[k] >= 1950 && +x[k] <= new Date().getFullYear())) e.push(L('ឆ្នាំផលិតជាលេខ 4 ខ្ទង់ មិនលើសឆ្នាំនេះ', 'Year made: 4 digits, not after this year')); });
    if (x.mva && !pos(x.mva)) e.push(L('ទំហំត្រង់ស្វូ MVA ត្រូវជាលេខ', 'Transformer MVA must be a number'));
    if (x.mm2 && !pos(x.mm2)) e.push(L('មុខកាត់ mm² ត្រូវជាលេខ', 'Cross-section mm² must be a number'));
    if (x.energized && x.energized > today()) e.push(L('ថ្ងៃភ្ជាប់ចរន្តមិនអាចលើសថ្ងៃនេះ', 'Energized date cannot be after today'));
    const s = site(x.siteId);
    if (x.bus && s && list(s.buses).length && !list(s.buses).includes(String(x.bus).trim())) e.push(L('Bus Bar នេះមិនមានក្នុងទីតាំង', 'This busbar is not listed at the site'));
    if (['tr', 'incoming'].includes(x.kind)) {
      if (x.side && !SIDES.some(o => o.id === x.side)) e.push(L('ត្រូវជ្រើសខាងត្រង់ស្វូ', 'Choose the transformer side'));
      if (pos(x.kvHv) && pos(x.kvLv) && +x.kvHv <= +x.kvLv) e.push(L('តង់ស្យុង HV ត្រូវធំជាង LV', 'HV voltage must be above LV'));
      if (x.pairBayId) {
        const p = bay(x.pairBayId);
        if (!p || p.siteId !== x.siteId) e.push(L('ទ្វារចរន្តគូត្រូវនៅទីតាំងដូចគ្នា', 'The paired bay must be at the same site'));
        else if (p.id === id) e.push(L('ទ្វារចរន្តមិនអាចជាគូខ្លួនឯង', 'A bay cannot pair with itself'));
        else if (x.side && p.side && p.side === x.side) e.push(L('គូត្រង់ស្វូត្រូវមួយខាង HV មួយខាង LV', 'A transformer pair needs one HV and one LV bay'));
      }
    }
    return e;
  }
  const BAY_F = ['siteId', 'bay', 'group', 'kind', 'to', 'kv', 'tcon', 'ct', 'ctType', 'ctCls', 'ctYear', 'vt', 'vtType', 'vtCls', 'vtYear', 'relay', 'mm2', 'mva', 'locNo', 'energized', 'corrected', 'bus', 'trNo', 'kvHv', 'kvLv', 'side', 'pairBayId', 'plant', 'note'];
  function saveBay(id, x) {
    const e = checkBay(x, id); if (e.length) return { errors: e };
    const all = bays(), v = pick(x, BAY_F); v.kv = +v.kv; v.tcon = !!x.tcon;
    if (!['tr', 'incoming'].includes(v.kind)) Object.assign(v, { trNo: '', kvHv: '', kvLv: '', side: '', pairBayId: '' });
    /* a transformer pair points both ways: the old partner lets go, the new partner points back */
    const link = bid => { all.forEach(o => { if (o.id !== bid && o.pairBayId === bid && o.id !== v.pairBayId) o.pairBayId = ''; });
      const p = all.find(o => o.id === v.pairBayId); if (p) { if (p.pairBayId && p.pairBayId !== bid) { const q = all.find(o => o.id === p.pairBayId); if (q) q.pairBayId = ''; } p.pairBayId = bid; } };
    const s = site(v.siteId);
    if (id) {
      const i = all.findIndex(b => b.id === id), old = all[i];
      all[i] = Object.assign({}, old, v); link(id);
      const ch = BAY_F.filter(k => String(old[k] ?? '') !== String(v[k] ?? '')).map(k => k + ': ' + (old[k] || '—') + ' → ' + (v[k] || '—'));
      Storage.set(K.bay, all);
      DataService.logAudit(L('កែប្រែទ្វារចរន្ត', 'Edit bay'), s.code + ' · ' + v.bay, ch.join(' · ') || '—');
      return { errors: [], id };
    }
    const b = Object.assign({ id: 'TB' + Date.now().toString(36) }, v);
    all.push(b); link(b.id);
    Storage.set(K.bay, all);
    DataService.logAudit(L('បង្កើតទ្វារចរន្ត', 'Create bay'), s.code + ' · ' + b.bay, name(KINDS, b.kind) + ' · ' + b.kv + ' kV · CT ' + b.ct + ' · VT ' + (b.vt || '—'));
    return { errors: [], id: b.id };
  }
  function removeBay(id) {
    const b = bay(id); if (!b) return [L('រកមិនឃើញទ្វារចរន្ត', 'Bay not found')];
    if (lines().some(l => l.from.bayId === id || l.to.some(t => t.bayId === id))) return [L('លុបមិនបាន៖ ទ្វារចរន្តនេះជាចុងខ្សែបញ្ជូន', 'Cannot delete: this bay is the end of a line')];
    if (typeof TrnMeter !== 'undefined' && TrnMeter.byBay(id).length) return [L('លុបមិនបាន៖ ទ្វារចរន្តនេះមាននាឡិកាស្ទង់។ ដកនាឡិកាស្ទង់ចេញសិន។', 'Cannot delete: this bay has meters. Remove its meters first.')];
    Storage.set(K.bay, bays().filter(x => x.id !== id).map(x => x.pairBayId === id ? Object.assign({}, x, { pairBayId: '' }) : x));
    DataService.logAudit(L('លុបទ្វារចរន្ត', 'Delete bay'), (site(b.siteId) || {}).code + ' · ' + b.bay, name(KINDS, b.kind));
    return [];
  }

  /* ── transmission lines (sending end → receiving end; a T-Connection has more than one receiving end) ── */
  function checkLine(x, id) {
    const e = [], no = String(x.no || '').trim();
    if (!no) e.push(L('ត្រូវបញ្ចូលលេខខ្សែ', 'Line number is required'));
    if (![115, 230].includes(+x.kv)) e.push(L('ត្រូវជ្រើស 115 ឬ 230 kV', 'Choose 115 or 230 kV'));
    const ends = [x.from].concat(x.to || []);
    if (!x.from || !site(x.from.siteId) || !bay(x.from.bayId)) e.push(L('ត្រូវជ្រើសចុងផ្ញើ (ទីតាំង និងទ្វារចរន្ត)', 'Choose the sending end (site and bay)'));
    if (!(x.to || []).length || (x.to || []).some(t => !site(t.siteId) || !bay(t.bayId))) e.push(L('ត្រូវជ្រើសចុងទទួល (ទីតាំង និងទ្វារចរន្ត)', 'Choose the receiving end (site and bay)'));
    const sids = ends.filter(Boolean).map(t => t.siteId).filter(Boolean);
    if (new Set(sids).size !== sids.length) e.push(L('ចុងនីមួយៗត្រូវនៅទីតាំងផ្សេងគ្នា', 'Each end must be at a different site'));
    const bids = ends.filter(Boolean).map(t => t.bayId).filter(Boolean);
    if (bids.some(b => lines().some(l => l.id !== id && (!l.until || l.until >= today()) && [l.from.bayId].concat(l.to.map(t => t.bayId)).includes(b)))) e.push(L('ទ្វារចរន្តមួយកំពុងប្រើក្នុងខ្សែផ្សេងរួចហើយ', 'A bay is already used by another line'));
    if (x.km !== '' && x.km !== undefined && !pos(x.km)) e.push(L('ប្រវែង km ត្រូវជាលេខ', 'Length km must be a number'));
    if (x.rating !== '' && x.rating !== undefined && !pos(x.rating)) e.push(L('សមត្ថភាពខ្សែ MW ត្រូវជាលេខ', 'Line rating MW must be a number'));
    if (x.border) {
      if (!PARTNERS.some(p => p.id === x.partner)) e.push(L('ត្រូវជ្រើសប្រទេសដៃគូ', 'Choose the partner country'));
      if (!pos(x.zBorder)) e.push(L('Z ដល់ចំណុចព្រំដែន (Ω) ត្រូវជាលេខធំជាង 0', 'Z to the border point (Ω) must be above 0'));
      if (!pos(x.zTotal)) e.push(L('Z សរុបខ្សែ (Ω) ត្រូវជាលេខធំជាង 0', 'Total line Z (Ω) must be above 0'));
      else if (pos(x.zBorder) && +x.zBorder > +x.zTotal) e.push(L('Z ដល់ព្រំដែន មិនអាចលើស Z សរុប', 'Z to the border cannot exceed the total Z'));
    }
    if (!x.since) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ពី', 'Start date is required'));
    if (x.until && x.since && x.until < x.since) e.push(L('ថ្ងៃដល់ មិនអាចមុនថ្ងៃចាប់ពី', 'End date cannot be before the start date'));
    return e;
  }
  function saveLine(id, x) {
    const e = checkLine(x, id); if (e.length) return { errors: e };
    const all = lines(), v = { no: String(x.no).trim(), kv: +x.kv, from: { siteId: x.from.siteId, bayId: x.from.bayId }, to: x.to.map(t => ({ siteId: t.siteId, bayId: t.bayId })),
      km: x.km === '' ? '' : +x.km, rating: x.rating === '' || x.rating == null ? '' : +x.rating, conductor: String(x.conductor || '').trim(), since: x.since || '', until: x.until || '',
      border: !!x.border, partner: x.border ? x.partner : '', zBorder: x.border ? +x.zBorder : '', zTotal: x.border ? +x.zTotal : '', note: String(x.note || '').trim() };
    const ends = (site(v.from.siteId) || {}).code + ' → ' + v.to.map(t => (site(t.siteId) || {}).code).join(' + ');
    if (id) {
      const i = all.findIndex(l => l.id === id);
      all[i] = Object.assign({}, all[i], v);
      Storage.set(K.line, all);
      DataService.logAudit(L('កែប្រែខ្សែបញ្ជូន', 'Edit line'), 'Line ' + v.no, ends + ' · ' + v.kv + ' kV');
      return { errors: [], id };
    }
    const l = Object.assign({ id: 'TL' + Date.now().toString(36) }, v);
    Storage.set(K.line, all.concat(l));
    DataService.logAudit(L('បង្កើតខ្សែបញ្ជូន', 'Create line'), 'Line ' + l.no, ends + ' · ' + l.kv + ' kV');
    return { errors: [], id: l.id };
  }
  function removeLine(id) {
    const l = line(id); if (!l) return [L('រកមិនឃើញខ្សែ', 'Line not found')];
    Storage.set(K.line, lines().filter(x => x.id !== id));
    DataService.logAudit(L('លុបខ្សែបញ្ជូន', 'Delete line'), 'Line ' + l.no, (site(l.from.siteId) || {}).code || '—');
    return [];
  }

  return { TYPES, STATUS, DATA, KV, ZONES, SIDES, PARTNERS, list, GROUPS, KINDS, name, seed, sites, bays, lines, site, bay, line, baysOf, siteLabel, bayLabel,
    checkSite, saveSite, removeSite, checkBay, saveBay, removeBay, checkLine, saveLine, removeLine };
})();
