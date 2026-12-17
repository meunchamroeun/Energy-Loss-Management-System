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
    { id: 'planned', km: 'មិនទាន់ដំណើរការ',     en: 'Not in service yet' },
    { id: 'active',  km: 'កំពុងដំណើរការ',       en: 'In service' },
    { id: 'standby', km: 'ផ្អាកបណ្តោះអាសន្ន',   en: 'Suspended' },
    { id: 'retired', km: 'ឈប់ប្រើប្រាស់',       en: 'Retired' },
  ];
  /* Transmission readings are entered by hand only */
  const DATA = [
    { id: 'manual', km: 'បញ្ចូលដោយដៃ',    en: 'Entered by hand' },
  ];
  const KV = [230, 115, 35, 22, 0.4];
  /* zone of a GS (the zone table of the monthly cover letter) — same list as TrnData.ZONES */
  const ZONES = () => typeof TrnData !== 'undefined' && TrnData.ZONES ? Object.entries(TrnData.ZONES).map(([id, z]) => ({ id, km: z.km, en: z.en })) : [];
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
  /* the group (line, transformer, feeder, auxiliary) follows the feeder type and kV; it is never typed */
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
          tcon: tconOf(loc), ct, ctType: '', ctCls, ctYear: '', vt, vtType: '', vtCls: '', vtYear: '', relay: '', mm2: '', mva: mvaOf(kind, loc), locNo: '', energized: '', corrected: '', bus: '', trNo: '', kvHv: '', kvLv: '', side: '', pairBayId: '', plant: '', note: '', doc: true };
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
  /* the voltage levels of a site are those of its feeders (auxiliary 0.4 kV is not counted): every feeder write refreshes them */
  function saveBays(all) {
    Storage.set(K.bay, all);
    const bySite = {};
    all.forEach(b => { if (b.siteId && +b.kv >= 1) (bySite[b.siteId] = bySite[b.siteId] || []).push(+b.kv); });
    let changed = false;
    const list = sites().map(s => { const kv = kvText(bySite[s.id] || []); if (kv === String(s.kv || '')) return s; changed = true; return Object.assign({}, s, { kv }); });
    if (changed) Storage.set(K.site, list);
  }
  const bay = id => bays().find(b => b.id === id) || null;
  const line = id => lines().find(l => l.id === id) || null;
  const baysOf = sid => bays().filter(b => b.siteId === sid);
  const siteLabel = id => { const s = site(id); return s ? s.code + (s.name && s.name !== s.code ? ' · ' + s.name : '') : '—'; };
  /* audit label of a feeder whose site may still be empty (a feeder is created before it is linked) */
  const siteCode = id => { const s = site(id); return s ? s.code : L('មិនទាន់ភ្ជាប់ទីតាំង', 'Not linked'); };
  /* «connected to»: a line names the site at its far end, a transformer picks its name from a list;
     Auxiliary, Spare, Incoming and Capacitor are written for the user, who may change them (e.g. «Incoming 2») */
  const AUTO_TO = { aux: 'Auxiliary', spare: 'Spare', incoming: 'Incoming', cap: 'Capacitor' };
  const toList = kind => ['line_in', 'line_out', 'tr'].includes(kind) ? 'trn-to-' + kind : '';
  /* transformer names as the documents write them: «Transformer #1 (230/115kV) 200MVA»; the MVA is read from it */
  const TR_TO = ['Transformer #1 (230/115kV) 200MVA', 'Transformer #2 (230/115kV) 200MVA', 'Transformer #1 (230/22kV) 50MVA',
    'Transformer #2 (230/22kV) 50MVA', 'Transformer #1 (115/22kV) 50MVA', 'Transformer #2 (115/22kV) 50MVA', 'Transformer #3 (115/22kV) 50MVA', 'Transformer #4 (115/22kV) 75MVA'];
  function toLists() {
    const opts = list => list.map(([v, lab]) => `<option value="${UI.esc(v)}">${UI.esc(lab || '')}</option>`).join('');
    const put = (kind, html) => {
      let d = document.getElementById(toList(kind));
      if (!d) { d = document.createElement('datalist'); d.id = toList(kind); document.body.appendChild(d); }
      d.innerHTML = html;
    };
    ['line_in', 'line_out'].forEach(kind => put(kind, opts(sites().filter(s => s.status !== 'retired')
      .map(s => [(kind === 'line_in' ? 'From ' : 'To ') + s.code, s.name]))));
    const used = bays().filter(b => b.kind === 'tr' && b.to).map(b => String(b.to).trim());
    put('tr', opts([...new Set([...TR_TO, ...used])].map(v => [v])));
  }
  function toAuto(kind, to) {
    const t = String(to || '').trim(), auto = Object.values(AUTO_TO).some(v => v.toLowerCase() === t.toLowerCase());
    if (AUTO_TO[kind]) return !t || auto ? AUTO_TO[kind] : t;
    if (auto) return '';
    if (kind === 'line_in') return t.replace(/^to\b/i, 'From');
    if (kind === 'line_out') return t.replace(/^from\b/i, 'To');
    return t;
  }
  const bayLabel = id => { const b = bay(id); return b ? b.bay + (b.to ? ' · ' + b.to : '') : '—'; };
  const today = () => new Date().toISOString().slice(0, 10);
  /* transformer size from the location text of the document, e.g. «Transformer #1 (230/115kV) 200MVA» */
  const mvaOf = (kind, loc) => { const m = ['tr', 'incoming'].includes(kind) && /(\d+(?:\.\d+)?)\s*MVA/i.exec(loc || ''); return m ? +m[1] : ''; };
  /* T-Connection is written in the same text, e.g. «To GS 78, GS KPS T-Con» */
  const tconOf = loc => /\bt-?con/i.test(loc || '');
  const pos = v => v !== '' && v !== undefined && v !== null && !isNaN(+v) && +v > 0;
  /* as written in «All GS METER»: 1200/1 · 300-600/1 · 1000-2000-3000/1 · 2x500/1A · 1500/1(2x750/1) */
  const RATIO = /^(\d+\s*x\s*)?[\d.]+(\s*-\s*[\d.]+)*\s*\/\s*[\d.]+\s*A?\s*(\([\dx\s.\/-]+\))?$/i;
  const VT_RATIO = /^[\d.]+\s*(kV|V)?\s*(\/\s*√3)?\s*\/\s*[\d.]+\s*(kV|V)?\s*(\/\s*√3)?$/i;
  /* an Auxiliary or 0.4 kV feeder is metered without a VT: the sheet gives one value (0.4 · 400V · 1) */
  const VT_DIRECT = /^[\d.]+\s*(kV|V)?$/i;
  /* the source sheets carry invisible zero-width characters */
  const plain = v => typeof v === 'string' ? v.replace(/[\u200b-\u200d\ufeff]/g, '').trim() : v;
  const clean = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plain(v)]));

  /* ── sites ── */
  function checkSite(x, id) {
    const e = [], code = String(x.code || '').trim();
    if (!code) e.push(L('ត្រូវបញ្ចូលកូដទីតាំង', 'Site code is required'));
    else if (!/^[A-Za-z0-9 ()\-_.]{2,24}$/.test(code)) e.push(L('កូដទីតាំង 2–24 តួ (អក្សរឡាតាំង លេខ)', 'Site code: 2–24 Latin letters or digits'));
    else if (sites().some(s => s.id !== id && s.code.toLowerCase() === code.toLowerCase())) e.push(L('កូដទីតាំងនេះមានរួចហើយ', 'This site code is already used'));
    if (!String(x.name || '').trim()) e.push(L('ត្រូវបញ្ចូលឈ្មោះទីតាំង', 'Site name is required'));
    if (!TYPES.some(t => t.id === x.type)) e.push(L('ត្រូវជ្រើសប្រភេទទីតាំង', 'Choose the site type'));
    if (['solar', 'bess'].includes(x.type)) {
      if (!pos(x.mw)) e.push(L('កម្លាំង MW ត្រូវជាលេខធំជាង 0', 'MW must be a number above 0'));
      if (!String(x.owner || '').trim()) e.push(L('ត្រូវបញ្ចូលក្រុមហ៊ុនម្ចាស់', 'The owner company is required'));
    }
    if (x.mwh !== '' && x.mwh !== undefined && !pos(x.mwh)) e.push(L('MWh ត្រូវជាលេខធំជាង 0', 'MWh must be a number above 0'));
    if (!STATUS.some(t => t.id === x.status)) e.push(L('ត្រូវជ្រើសស្ថានភាព', 'Choose the status'));
    if (!DATA.some(t => t.id === x.data)) e.push(L('ត្រូវជ្រើសវិធីប្រមូលទិន្នន័យ', 'Choose how data comes in'));
    if (x.cod && x.cod > today() && x.status === 'active') e.push(L('ទីតាំងកំពុងដំណើរការ មិនអាចមានថ្ងៃដាក់ដំណើរការលើសថ្ងៃនេះ', 'A site in service cannot have a start date after today'));
    if (x.gsLink && x.gsLink === id) e.push(L('ទីតាំងមិនអាចភ្ជាប់ទៅខ្លួនឯង', 'A site cannot connect to itself'));
    return e;
  }
  const SITE_F = ['code', 'name', 'short', 'type', 'province', 'owner', 'mw', 'mwh', 'gsLink', 'cod', 'status', 'data', 'note', 'location'];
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
    const s = Object.assign({ id: 'TS' + Date.now().toString(36), kv: '' }, v);
    Storage.set(K.site, all.concat(s));
    DataService.logAudit(L('បង្កើតទីតាំង', 'Create site'), s.code, name(TYPES, s.type));
    return { errors: [], id: s.id };
  }
  function removeSite(id) {
    const s = site(id); if (!s) return [L('រកមិនឃើញទីតាំង', 'Site not found')];
    if (lines().some(l => l.from.siteId === id || l.to.some(t => t.siteId === id))) return [L('លុបមិនបាន៖ ទីតាំងនេះជាចុងខ្សែបញ្ជូន', 'Cannot delete: this site is the end of a line')];
    /* a feeder exists on its own: deleting a site only unlinks its feeders, they stay in the register */
    try {
      return Storage.batch(() => {
        const linked = baysOf(id);
        if (linked.length) {
          saveBays(bays().map(b => b.siteId === id ? Object.assign({}, b, { siteId: '', bus: '' }) : b));
          if (typeof TrnMeter !== 'undefined' && TrnMeter.resite) linked.forEach(b => TrnMeter.resite(b.id, ''));
        }
        Storage.set(K.site, sites().filter(x => x.id !== id));
        DataService.logAudit(L('លុបទីតាំង', 'Delete site'), s.code, name(TYPES, s.type) + (linked.length ? ' · ' + L('ទ្វារចរន្តបានផ្តាច់ ', 'feeders unlinked ') + linked.length : ''));
        return { errors: [] };
      }).errors;
    } catch (err) {
      console.error(err);
      return [L('លុបទីតាំងមិនបាន', 'Could not delete the site')];
    }
  }

  /* ── bays ── */
  const hasBayNumber = (id, siteId, number) => bays().some(b =>
    b.id !== id && b.siteId === siteId && String(b.bay).trim().toLowerCase() === String(number).trim().toLowerCase());
  const isLineEnd = id => lines().some(l => l.from.bayId === id || l.to.some(t => t.bayId === id));
  /* pend: the site of a site workspace (TrnSiteWork); its bays are checked together there, so the
     same-number check against stored bays is left to checkBundle */
  function checkBay(x, id, pend, onError) {
    const invalid = (field, message) => { e.push(message); onError?.(field, message); };
    x = clean(x);
    const e = [], nm = String(x.bay || '').trim();
    /* a feeder exists on its own: the site is optional and can be linked later */
    if (!pend && x.siteId && !site(x.siteId)) invalid('siteId', L('រកមិនឃើញទីតាំង', 'Site not found'));
    if (!nm) invalid('bay', L('ត្រូវបញ្ចូលលេខទ្វារចរន្ត', 'Feeder number is required'));
    else if (nm.length > 20) invalid('bay', L('លេខទ្វារចរន្តយ៉ាងច្រើន 20 តួ', 'Feeder number: at most 20 characters'));
    else if (!pend && x.siteId && hasBayNumber(id, x.siteId, nm))
      invalid('bay', L('លេខទ្វារចរន្តនេះមានរួចហើយក្នុងទីតាំងនេះ', 'This feeder number is already used at this site'));
    if (!KINDS.some(k => k.id === x.kind)) invalid('kind', L('ត្រូវជ្រើសប្រភេទទ្វារចរន្ត', 'Choose the feeder type'));
    if (!pos(x.kv)) invalid('kv', L('ត្រូវជ្រើសតង់ស្យុង kV', 'Choose the voltage'));
    if (!String(x.ct || '').trim()) invalid('ct', L('ត្រូវបញ្ចូលកម្លាំង CT', 'CT ratio is required'));
    else if (!RATIO.test(x.ct)) invalid('ct', L('កម្លាំង CT ដូចជា 1200/1 ឬ 600-1200/1', 'CT ratio like 1200/1 or 600-1200/1'));
    if (+x.kv >= 22 && !String(x.vt || '').trim()) invalid('vt', L('ត្រូវបញ្ចូលកម្លាំង VT', 'VT ratio is required'));
    else if (String(x.vt || '').trim() && !VT_RATIO.test(x.vt) && !((x.kind === 'aux' || +x.kv < 1) && VT_DIRECT.test(x.vt))) invalid('vt', L('កម្លាំង VT ដូចជា 115/0.11 ឬ 22/√3/0.11/√3', 'VT ratio like 115/0.11 or 22/√3/0.11/√3'));
    ['ctYear', 'vtYear'].forEach(k => { if (x[k] && !(/^\d{4}$/.test(x[k]) && +x[k] >= 1950 && +x[k] <= new Date().getFullYear())) invalid(k, L('ឆ្នាំផលិតជាលេខ 4 ខ្ទង់ មិនលើសឆ្នាំនេះ', 'Year made: 4 digits, not after this year')); });
    if (x.corrected && x.corrected > today()) invalid('corrected', L('ថ្ងៃកែតម្រូវមិនអាចលើសថ្ងៃនេះ', 'Corrected date cannot be after today'));
    if (x.energized && x.energized > today()) invalid('energized', L('ថ្ងៃភ្ជាប់ចរន្តមិនអាចលើសថ្ងៃនេះ', 'Energized date cannot be after today'));
    const s = pend || site(x.siteId);
    if (x.bus && s && list(s.buses).length && !list(s.buses).includes(String(x.bus).trim())) invalid('bus', L('Bus Bar នេះមិនមានក្នុងទីតាំង', 'This busbar is not listed at the site'));
    return e;
  }
  const BAY_F = ['siteId', 'bay', 'group', 'kind', 'to', 'kv', 'tcon', 'ct', 'ctType', 'ctCls', 'ctYear', 'vt', 'vtType', 'vtCls', 'vtYear', 'relay', 'mm2', 'mva', 'energized', 'corrected', 'bus', 'note', 'line'];
  function saveBay(id, x, checked) {
    const prior = id ? bay(id) : null;
    if (id && !prior) return { errors: [L('រកមិនឃើញទ្វារចរន្ត', 'Feeder not found')] };
    if (!checked && (x.siteId || '') !== (prior?.siteId || ''))
      return { errors: [L('សូមប្រើប៊ូតុងភ្ជាប់ទីតាំង', 'Use the link site action')] };
    if (!checked) { const e = checkBay(x, id); if (e.length) return { errors: e }; }
    const all = bays(), v = pick(clean(x), BAY_F); v.kv = +v.kv; v.tcon = tconOf(v.to); v.mva = mvaOf(v.kind, v.to); v.group = groupOf(v.kind, v.kv);
    if (id) {
      const i = all.findIndex(b => b.id === id), old = all[i];
      all[i] = Object.assign({}, old, v);
      const ch = BAY_F.filter(k => String(old[k] ?? '') !== String(v[k] ?? '')).map(k => k + ': ' + (old[k] || '—') + ' → ' + (v[k] || '—'));
      saveBays(all);
      DataService.logAudit(L('កែប្រែទ្វារចរន្ត', 'Edit feeder'), siteCode(v.siteId) + ' · ' + v.bay, ch.join(' · ') || '—');
      return { errors: [], id };
    }
    const base = 'TB' + Date.now().toString(36);
    let next = base, seq = 0;
    while (all.some(b => b.id === next)) next = base + '-' + (++seq);
    const b = Object.assign({ id: next }, v);
    all.push(b);
    saveBays(all);
    DataService.logAudit(L('បង្កើតទ្វារចរន្ត', 'Create feeder'), siteCode(v.siteId) + ' · ' + b.bay, name(KINDS, b.kind) + ' · ' + b.kv + ' kV · CT ' + b.ct + ' · VT ' + (b.vt || '—'));
    return { errors: [], id: b.id };
  }
  function removeBay(id) {
    const b = bay(id); if (!b) return [L('រកមិនឃើញទ្វារចរន្ត', 'Feeder not found')];
    if (isLineEnd(id)) return [L('លុបមិនបាន៖ ទ្វារចរន្តនេះជាចុងខ្សែបញ្ជូន', 'Cannot delete: this feeder is the end of a line')];
    if (typeof TrnMeter !== 'undefined' && TrnMeter.byBay(id).length) return [L('លុបមិនបាន៖ ទ្វារចរន្តនេះមាននាឡិកាស្ទង់។ ដកនាឡិកាស្ទង់ចេញសិន។', 'Cannot delete: this feeder has meters. Remove its meters first.')];
    saveBays(bays().filter(x => x.id !== id));
    DataService.logAudit(L('លុបទ្វារចរន្ត', 'Delete feeder'), siteCode(b.siteId) + ' · ' + b.bay, name(KINDS, b.kind));
    return [];
  }
  /* link a feeder to a site, or detach it (siteId ''): a feeder exists on its own and is linked later */
  function setBaySite(id, siteId) {
    const b = bay(id); if (!b) return [L('រកមិនឃើញទ្វារចរន្ត', 'Feeder not found')];
    siteId = siteId || '';
    if (siteId && !site(siteId)) return [L('រកមិនឃើញទីតាំង', 'Site not found')];
    if ((b.siteId || '') === siteId) return [];
    if (isLineEnd(id)) return [L('ទ្វារចរន្តនេះជាចុងខ្សែបញ្ជូន។ សូមកែការភ្ជាប់ខ្សែជាមុន។', 'This feeder is a transmission line endpoint. Update the line connection first.')];
    if (siteId && hasBayNumber(id, siteId, b.bay))
      return [L('លេខទ្វារចរន្តនេះមានរួចហើយក្នុងទីតាំងនេះ', 'This feeder number is already used at this site')];
    try {
      return Storage.batch(() => {
        const all = bays(), i = all.findIndex(o => o.id === id);
        all[i] = Object.assign({}, b, { siteId, bus: '' });
        saveBays(all);
        TrnMeter.resite(id, siteId);
        DataService.logAudit(siteId ? L('ភ្ជាប់ទ្វារចរន្តទៅទីតាំង', 'Link feeder to site') : L('ផ្តាច់ទ្វារចរន្តពីទីតាំង', 'Detach feeder from site'),
          b.bay, siteCode(b.siteId) + ' → ' + siteCode(siteId));
        return { errors: [] };
      }).errors;
    } catch (err) {
      console.error(err);
      return [L('រក្សាទុកការភ្ជាប់ទីតាំងមិនបាន', 'Could not save the site link')];
    }
  }

  /* ── site workspace (TrnSiteWork): every bay of one site with its Main / Backup meters, saved together ──
     pack = { bays: [{ key, id, changed, x: bay fields, rows: [{ meterId, role, data }] }], removed: [bayId] }
     Only new and changed rows are checked and written (rows kept as the document gave them are left alone);
     every check runs first; nothing is written when one fails. */
  const touched = b => !b.id || b.changed;
  const tagOf = (b, i) => L('ទ្វារ ', 'Bay ') + (String(b.x.bay || '').trim() || '#' + (i + 1)) + ' · ';
  /* pend: the site form's values when the site is checked before it is saved (create site) */
  function checkBundle(siteId, pack, pend, onError) {
    const s = pend ? Object.assign({}, site(siteId) || {}, pend, { id: siteId || '__new' }) : site(siteId);
    if (!s) return [L('រកមិនឃើញទីតាំង', 'Site not found')];
    siteId = s.id;
    const e = [], seen = new Set(), M = typeof TrnMeter !== 'undefined' ? TrnMeter : null;
    pack.bays.forEach((b, i) => {
      const tag = tagOf(b, i), x = Object.assign({}, b.x, { siteId });
      const nm = String(b.x.bay || '').trim().toLowerCase();
      const invalid = (field, message) => { e.push(tag + message); onError?.(b.key, field, message); };
      if (nm) { if (seen.has(nm)) invalid('bay', L('លេខទ្វារចរន្តនេះប្រើពីរដងក្នុងទីតាំង', 'This feeder number is used twice at the site')); seen.add(nm); }
      if (!touched(b)) return;
      checkBay(x, b.id, s, invalid);
      if (b.id && !bay(b.id)) invalid('bay', L('រកមិនឃើញទ្វារចរន្ត', 'Feeder no longer exists'));
      const rows = b.rows.filter(r => r.meterId || r.role || r.data);
      if (M) M.checkMap(rows).forEach(t => e.push(tag + t));
      if (b.x.kind !== 'spare' && !rows.some(r => r.meterId && r.role === 'Main')) invalid('m0:mid', L('ទ្វារចរន្តដែលប្រើត្រូវមាននាឡិកាស្ទង់ Main មួយ', 'A feeder in use needs one Main meter'));
    });
    const current = new Map((M ? M.list() : []).map(m => [m.id, m]));
    for (const b of pack.bays) {
      if (!b.id || !b.originalMeters || !touched(b)) continue;
      const now = [...current.values()].filter(m => m.bayId === b.id).map(m => m.id);
      if (now.length !== b.originalMeters.length || now.some(id => !b.originalMeters.includes(id))) {
        e.push(L('ការភ្ជាប់បានផ្លាស់ប្ដូរ។ សូមបើកទីតាំងម្ដងទៀត', 'Meter assignments changed. Reopen the site.'));
      }
    }
    const used = pack.bays.flatMap(b => b.rows.map(r => r.meterId).filter(Boolean));
    used.filter((m, i) => used.indexOf(m) !== i).forEach(mid => e.push(L('នាឡិកាស្ទង់ ', 'Meter ') + ((M && M.find(mid)) || {}).serial + L(' ភ្ជាប់ពីរទ្វារ', ' is mapped to two feeders')));
    const mine = new Set(pack.bays.map(b => b.id).filter(Boolean).concat(pack.removed || []));
    if (M) used.forEach(mid => { const m = current.get(mid); if (!m) e.push(L('រកមិនឃើញនាឡិកាស្ទង់', 'Meter not found'));
      else if (m.bayId && !mine.has(m.bayId)) e.push(L('នាឡិកាស្ទង់ ', 'Meter ') + m.serial + L(' ភ្ជាប់ទ្វារចរន្តនៅទីតាំងផ្សេងរួចហើយ៖ ', ' is already mapped at another site: ') + siteLabel(m.siteId) + ' · ' + bayLabel(m.bayId)); });
    (pack.removed || []).forEach(id => { const b = bay(id);
      if (b && lines().some(l => l.from.bayId === id || l.to.some(t => t.bayId === id))) e.push(L('ទ្វារ ', 'Bay ') + b.bay + ' · ' + L('លុបមិនបាន៖ ជាចុងខ្សែបញ្ជូន', 'cannot be deleted: it is the end of a line')); });
    return [...new Set(e)];
  }
  function saveBundle(siteId, pack) {
    const e = checkBundle(siteId, pack); if (e.length) return { errors: e };
    const M = typeof TrnMeter !== 'undefined' ? TrnMeter : null;
    for (const id of pack.removed || []) {
      if (M) M.assign(id, []);
      const errors = removeBay(id);
      if (errors.length) return { errors };
    }
    const ids = {};
    pack.bays.forEach(b => { if (!touched(b)) { ids[b.key] = b.id; return; } const x = Object.assign({}, b.x, { siteId }); ids[b.key] = saveBay(b.id || null, x, true).id; });
    if (M) for (const b of pack.bays) {
      if (!touched(b) || b.preserveMeters) continue;
      const result = M.assign(ids[b.key], b.rows.filter(r => r.meterId));
      if (result.errors.length) return { errors: result.errors, ids };
    }
    return { errors: [], ids };
  }

  /* ── transmission lines (sending end → receiving end; a T-Connection has more than one receiving end) ── */
  /* a line is created on the Lines page without ends; its ends are mapped in the site form of each GS */
  const mappedLine = x => !!(x.from && (x.from.siteId || x.from.bayId)) || !!(x.to || []).length;
  function checkLine(x, id) {
    const e = [], no = String(x.no || '').trim();
    if (!no) e.push(L('ត្រូវបញ្ចូលលេខខ្សែ', 'Line number is required'));
    if (![115, 230].includes(+x.kv)) e.push(L('ត្រូវជ្រើស 115 ឬ 230 kV', 'Choose 115 or 230 kV'));
    const live = l => !l.until || l.until >= today();
    if (no && lines().some(l => l.id !== id && live(l) && String(l.no).trim().toLowerCase() === no.toLowerCase() && +l.kv === +x.kv))
      e.push(L('លេខខ្សែនេះ (kV ដូចគ្នា) មានរួចហើយ', 'This line number already exists at this kV'));
    if (mappedLine(x)) {
      const ends = [x.from].concat(x.to || []);
      const validEnd = end => end && site(end.siteId) && bay(end.bayId)?.siteId === end.siteId;
      if (!validEnd(x.from)) e.push(L('ត្រូវជ្រើសGS ផ្ញើ (ទីតាំង និងទ្វារចរន្ត)', 'Choose the sending end (site and feeder)'));
      if (!(x.to || []).length || (x.to || []).some(t => !validEnd(t))) e.push(L('ត្រូវជ្រើសGS ទទួល (ទីតាំង និងទ្វារចរន្ត)', 'Choose the receiving end (site and feeder)'));
      const sids = ends.filter(Boolean).map(t => t.siteId).filter(Boolean);
      if (new Set(sids).size !== sids.length) e.push(L('ចុងនីមួយៗត្រូវនៅទីតាំងផ្សេងគ្នា', 'Each end must be at a different site'));
      const bids = ends.filter(Boolean).map(t => t.bayId).filter(Boolean);
      if (bids.some(b => lines().some(l => l.id !== id && live(l) && [l.from.bayId].concat(l.to.map(t => t.bayId)).includes(b)))) e.push(L('ទ្វារចរន្តមួយកំពុងប្រើក្នុងខ្សែផ្សេងរួចហើយ', 'A feeder is already used by another line'));
      if (bids.some(b => bay(b) && +bay(b).kv !== +x.kv)) e.push(L('kV ទ្វារចរន្តចុងខ្សែ មិនដូច kV ខ្សែ', 'A line-end feeder has a different kV from the line'));
    }
    if (x.km !== '' && x.km !== undefined && !pos(x.km)) e.push(L('ប្រវែង km ត្រូវជាលេខ', 'Length km must be a number'));
    if (x.rating !== '' && x.rating !== undefined && !pos(x.rating)) e.push(L('MW/Line ត្រូវជាលេខ', 'MW/Line must be a number'));
    if (x.border) {
      if (!PARTNERS.some(p => p.id === x.partner)) e.push(L('ត្រូវជ្រើសប្រទេសដៃគូ', 'Choose the partner country'));
      if (!pos(x.zBorder)) e.push(L('Z ដល់ចំណុចព្រំដែន (Ω) ត្រូវជាលេខធំជាង 0', 'Z to the border point (Ω) must be above 0'));
      if (!pos(x.zTotal)) e.push(L('Z សរុបខ្សែ (Ω) ត្រូវជាលេខធំជាង 0', 'Total line Z (Ω) must be above 0'));
      else if (pos(x.zBorder) && +x.zBorder > +x.zTotal) e.push(L('Z ដល់ព្រំដែន មិនអាចលើស Z សរុប', 'Z to the border cannot exceed the total Z'));
    }
    if (!id && !x.since) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ពី', 'Start date is required'));
    if (x.until && x.since && x.until < x.since) e.push(L('ថ្ងៃដល់ មិនអាចមុនថ្ងៃចាប់ពី', 'End date cannot be before the start date'));
    return e;
  }
  function saveLine(id, x) {
    const e = checkLine(x, id); if (e.length) return { errors: e };
    const all = lines(), v = { no: String(x.no).trim(), kv: +x.kv, from: { siteId: x.from?.siteId || '', bayId: x.from?.bayId || '' }, to: (x.to || []).map(t => ({ siteId: t.siteId, bayId: t.bayId })),
      km: x.km === '' ? '' : +x.km, rating: x.rating === '' || x.rating == null ? '' : +x.rating, conductor: String(x.conductor || '').trim(), since: x.since || '', until: x.until || '',
      border: !!x.border, partner: x.border ? x.partner : '', zBorder: x.border ? +x.zBorder : '', zTotal: x.border ? +x.zTotal : '', note: String(x.note || '').trim() };
    const ends = mappedLine(v) ? (site(v.from.siteId) || {}).code + ' → ' + v.to.map(t => (site(t.siteId) || {}).code).join(' + ') : L('មិនទាន់ភ្ជាប់ចុងខ្សែ', 'ends not mapped');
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

  return { TYPES, STATUS, DATA, KV, ZONES, PARTNERS, list, GROUPS, KINDS, groupOf, toList, toLists, toAuto, mappedLine, name, seed, sites, bays, lines, site, bay, line, baysOf, siteLabel, bayLabel,
    checkSite, saveSite, removeSite, checkBay, saveBay, removeBay, setBaySite, checkBundle, saveBundle, checkLine, saveLine, removeLine };
})();
