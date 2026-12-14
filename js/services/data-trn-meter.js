'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnMeter — meters of the Transmission Department.
   Same meter module as the Generation Department (GenMeter): the same create form
   (serial, brand, model, device type, multiplier, reading digits, decimals, registers, note)
   and the same checks. What differs: a meter is mapped to a bay (ទ្វារចរន្ត) of a site
   (GS / Solar / BESS) as Main or Backup, not to a plant. CT and VT are kept on the bay,
   so they stay when a meter is changed. Extra fields from the document: rated current,
   voltage, accuracy class and year made.
   First load: the meters of the 25 % of the document in TrnDoc.
   ═══════════════════════════════════════════════════════════ */
const TrnMeter = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = 'trnmeter_list', FLAG = 'trnmeter_doc_20261213';
  const TYPES = GenMeter.TYPES;
  const BRANDS = ['Landis+Gyr', 'EDMI', 'DTS', 'MicroStar', 'ProMeter100', 'Mitsubishi', 'CEWE', 'Other'];
  /* fields of «All Meter Detail 2026» that the Generation documents do not have */
  const EXTRA = [
    { k: 'cur',  km: 'កម្លាំងចរន្ត (A)',  en: 'Rated current (A)', ph: '3x1(2)A' },
    { k: 'volt', km: 'តង់ស្យុង (V)',      en: 'Voltage (V)',       ph: '3x58-100/245-415' },
    { k: 'cls',  km: 'កម្រិតលម្អៀង',      en: 'Accuracy class',    ph: '0.2s' },
    { k: 'year', km: 'ឆ្នាំផលិត',          en: 'Year made',         ph: '2024' },
  ];
  const ROLES = ['Main', 'Backup'];
  const brandOf = b => { const s = String(b || ''); return BRANDS.find(x => x.toLowerCase() === s.toLowerCase()) || (/landis/i.test(s) ? 'Landis+Gyr' : /edmi/i.test(s) ? 'EDMI' : 'Other'); };

  function docMeters() {
    const seen = new Set();
    return TrnSite.seed().meters.map((m, i) => {
      const serial = String(m.serial || '').trim(), dup = serial && seen.has(serial); seen.add(serial);
      const brand = brandOf(m.brand);
      return { id: 'TM' + String(i + 1).padStart(4, '0'), src: 'ELMS', doc: true, serial, brand, model: brand === 'Other' ? m.brand : '', type: 'SmartMeter',
        mult: +m.mult || 1, digits: 8, dec: 2, regs: ['1.8.0', '2.8.0', '3.8.0', '4.8.0'], regNotes: {}, seal: '',
        cur: m.cur || '', volt: m.volt || '', cls: m.cls || '', year: m.year ? String(m.year).slice(0, 10) : '',
        siteId: m.siteId, bayId: m.bayId, role: m.role, data: 'manual',
        note: !serial ? L('គ្មានលេខសេរីក្នុងឯកសារ', 'No serial in the document') : !m.role ? L('ឯកសារមិនបញ្ជាក់ Main/Backup', 'The document does not say Main or Backup') : dup ? L('លេខសេរីដូចជួរមុនក្នុងឯកសារ', 'Same serial as an earlier row in the document') : '' };
    });
  }
  function list() {
    if (!Storage.get(FLAG)) {
      const doc = docMeters();
      if (!doc.length) return Storage.get(KEY) || [];
      const own = (Storage.get(KEY) || []).filter(m => !/^TM\d+$/.test(m.id));
      if (!Storage.set(KEY, doc.concat(own))) return own;
      Storage.set(FLAG, 1);
    }
    return Storage.get(KEY) || [];
  }
  const save = v => Storage.set(KEY, v);
  const find = id => list().find(m => m.id === id) || null;
  const bySerial = s => list().find(m => m.serial === String(s).trim()) || null;
  const byBay = bid => list().filter(m => m.bayId === bid);
  const bySite = sid => list().filter(m => m.siteId === sid);
  const inGen = s => typeof GenMeter !== 'undefined' && !!GenMeter.bySerial(s);
  const rollover = GenMeter.rollover;

  /* the same checks as a Generation meter; the serial must be new in the Transmission list */
  function check(x, id) {
    const e = [], s = String(x.serial || '').trim();
    if (!s) e.push(L('ត្រូវបញ្ចូលលេខសេរី', 'Serial number is required'));
    else if (!/^[0-9A-Z]{4,20}$/i.test(s)) e.push(L('លេខសេរីជាលេខ ឬអក្សរឡាតាំង 4–20 ខ្ទង់', 'The serial is 4–20 digits or Latin letters'));
    else { const o = bySerial(s); if (o && o.id !== id) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីរួចហើយ', 'This serial is already in the list')); }
    if (!BRANDS.includes(x.brand)) e.push(L('ត្រូវជ្រើសម៉ាក', 'Choose the brand'));
    if (!TYPES.includes(x.type)) e.push(L('ត្រូវជ្រើសប្រភេទឧបករណ៍', 'Choose the device type'));
    const n = String(x.mult ?? '').replace(/,/g, '').trim();
    if (!n || isNaN(+n) || +n <= 0) e.push(L('មេគុណត្រូវជាលេខធំជាង 0', 'Multiplier must be a number above 0'));
    const d = parseInt(x.digits, 10), f = parseInt(x.dec, 10);
    if (!(d >= 4 && d <= 10) || String(d) !== String(x.digits).trim()) e.push(L('ខ្ទង់អំណានពី 4 ដល់ 10', 'Reading digits from 4 to 10'));
    if (!(f >= 0 && f <= 3) || String(f) !== String(x.dec).trim()) e.push(L('ខ្ទង់ទសភាគពី 0 ដល់ 3', 'Decimals from 0 to 3'));
    if (!x.regs || !x.regs.length) e.push(L('ត្រូវមាន Register យ៉ាងតិចមួយ', 'At least one register is needed'));
    else {
      if (x.regs.some(c => !c || !GenConf.reg(c))) e.push(L('ជួរ Register នីមួយៗត្រូវជ្រើសលេខកូដ', 'Each register row needs a code'));
      const ok = x.regs.filter(Boolean);
      if (new Set(ok).size !== ok.length) e.push(L('Register មួយមិនអាចមានពីរដង', 'A register cannot be listed twice'));
    }
    if (x.year && !(/^\d{4}$/.test(String(x.year).trim()) && +x.year >= 1950 && +x.year <= new Date().getFullYear())) e.push(L('ឆ្នាំផលិតជាលេខ 4 ខ្ទង់ មិនលើសឆ្នាំនេះ', 'Year made: 4 digits, not after this year'));
    return e;
  }
  function clean(x) {
    const o = { serial: String(x.serial).trim(), src: 'ELMS', brand: x.brand, model: String(x.model || '').trim(), type: x.type,
      mult: +String(x.mult).replace(/,/g, ''), digits: parseInt(x.digits, 10), dec: parseInt(x.dec, 10),
      regs: x.regs.slice(), regNotes: Object.assign({}, x.regNotes || {}), seal: String(x.seal || '').trim() };
    EXTRA.forEach(f => { o[f.k] = String(x[f.k] || '').trim(); });
    return o;
  }
  function add(x) {
    const e = check(x, null); if (e.length) return { errors: e };
    const m = Object.assign({ id: 'TM' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), siteId: '', bayId: '', role: '', data: 'manual' }, clean(x));
    save(list().concat(m));
    DataService.logAudit(L('បង្កើតនាឡិកាស្ទង់បញ្ជូន', 'Create transmission meter'), m.serial, m.brand + ' · ' + m.type);
    return { errors: [], id: m.id };
  }
  function edit(id, x) {
    const e = check(x, id); if (e.length) return { errors: e };
    const all = list(), i = all.findIndex(m => m.id === id), old = all[i];
    all[i] = Object.assign({}, old, clean(x));
    save(all);
    const ch = ['serial', 'brand', 'type', 'mult', 'digits', 'dec', 'cur', 'volt', 'cls', 'year'].filter(k => String(old[k] ?? '') !== String(all[i][k] ?? '')).map(k => k + ': ' + (old[k] || '—') + ' → ' + (all[i][k] || '—'));
    DataService.logAudit(L('កែប្រែនាឡិកាស្ទង់បញ្ជូន', 'Edit transmission meter'), old.serial, ch.join(' · ') || '—');
    return { errors: [], id };
  }
  function remove(id) {
    const m = find(id);
    if (!m) return [L('រកមិនឃើញនាឡិកាស្ទង់', 'Meter not found')];
    if (m.bayId) return [L('លុបមិនបាន៖ នាឡិកាស្ទង់នេះភ្ជាប់នឹងទ្វារចរន្ត។ ដកចេញពីទ្វារចរន្តសិន។', 'Cannot delete: this meter is mapped to a bay. Remove it from the bay first.')];
    save(list().filter(x => x.id !== id));
    DataService.logAudit(L('លុបនាឡិកាស្ទង់បញ្ជូន', 'Delete transmission meter'), m.serial, m.brand);
    return [];
  }
  /* rows: [{ meterId, role, data }] for one bay: one Main, at most one Backup */
  function checkMap(rows) {
    const e = [], used = rows.filter(r => r.meterId);
    if (rows.some(r => !r.meterId)) e.push(L('ជួរនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
    if (rows.some(r => !ROLES.includes(r.role))) e.push(L('ជួរនីមួយៗត្រូវជ្រើស Main ឬ Backup', 'Each row needs Main or Backup'));
    if (rows.some(r => !['HES', 'manual'].includes(r.data))) e.push(L('ជួរនីមួយៗត្រូវជ្រើសវិធីទទួលទិន្នន័យ', 'Each row needs how data comes in'));
    if (used.some(r => (find(r.meterId) || {}).type === 'Mechanical' && r.data === 'HES')) e.push(L('នាឡិកាស្ទង់មេកានិចមិនភ្ជាប់ HES ទេ', 'A mechanical meter has no HES'));
    const mains = used.filter(r => r.role === 'Main').length;
    if (used.length && mains !== 1) e.push(L('ទ្វារចរន្តមួយត្រូវមាន Main មួយ', 'A bay needs exactly one Main'));
    if (used.filter(r => r.role === 'Backup').length > 1) e.push(L('ទ្វារចរន្តមួយមាន Backup យ៉ាងច្រើនមួយ', 'A bay has at most one Backup'));
    const ids = used.map(r => r.meterId);
    if (new Set(ids).size !== ids.length) e.push(L('នាឡិកាស្ទង់មួយមិនអាចភ្ជាប់ពីរដង', 'A meter cannot be mapped twice'));
    return e;
  }
  function assign(bayId, rows) {
    const b = TrnSite.bay(bayId); if (!b) return;
    const all = list(), lab = ms => ms.map(m => m.serial + ' ' + m.role).sort().join(', ');
    const before = lab(all.filter(m => m.bayId === bayId));
    all.forEach(m => { if (m.bayId === bayId) { m.bayId = ''; m.siteId = ''; m.role = ''; } });
    rows.forEach(r => { const m = all.find(x => x.id === r.meterId); if (m) { m.bayId = bayId; m.siteId = b.siteId; m.role = r.role; m.data = r.data; } });
    save(all);
    const after = lab(all.filter(m => m.bayId === bayId));
    if (before !== after) DataService.logAudit(L('ភ្ជាប់នាឡិកាស្ទង់ទៅទ្វារចរន្ត', 'Map meters to bay'), (TrnSite.site(b.siteId) || {}).code + ' · ' + b.bay, (before || '—') + ' → ' + (after || '—'));
  }
  const label = m => m ? [m.serial, m.brand, m.role].filter(Boolean).join(' · ') : '—';
  return { TYPES, BRANDS, EXTRA, ROLES, list, find, bySerial, byBay, bySite, inGen, rollover, check, add, edit, remove, checkMap, assign, label };
})();
