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
  /* one meter form with Generation: the same brands, detail fields (A, V, class, year), serial and decimal rules (GenMeter) */
  const BRANDS = GenMeter.BRANDS;
  const EXTRA = GenMeter.EXTRA;
  const SERIAL_LETTERS = GenMeter.SERIAL_LETTERS, MAX_DEC = GenMeter.MAX_DEC;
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
    else { const o = bySerial(s); if (o && o.id !== id) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីរួចហើយ', 'This serial is already in the list'));
      /* one meter list shared with the Generation Dept: a new serial may not already be there (pick it from the free meters instead) */
      else if (inGen(s) && !(id && find(id)?.serial === s)) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីនាឡិកាស្ទង់រួមរួចហើយ៖ ជ្រើសវាពីនាឡិកាស្ទង់ទំនេរ', 'This serial is already in the shared meter list: pick it from the free meters')); }
    if (!BRANDS.includes(x.brand)) e.push(L('ត្រូវជ្រើសម៉ាក', 'Choose the brand'));
    if (!TYPES.includes(x.type)) e.push(L('ត្រូវជ្រើសប្រភេទឧបករណ៍', 'Choose the device type'));
    const n = String(x.mult ?? '').replace(/,/g, '').trim();
    if (!n || isNaN(+n) || +n <= 0) e.push(L('មេគុណត្រូវជាលេខធំជាង 0', 'Multiplier must be a number above 0'));
    const d = parseInt(x.digits, 10), f = parseInt(x.dec, 10);
    if (!(d >= 4 && d <= 10) || String(d) !== String(x.digits).trim()) e.push(L('ខ្ទង់អំណានពី 4 ដល់ 10', 'Reading digits from 4 to 10'));
    if (!(f >= 0 && f <= MAX_DEC) || String(f) !== String(x.dec).trim()) e.push(L('ខ្ទង់ទសភាគពី 0 ដល់ ' + MAX_DEC, 'Decimals from 0 to ' + MAX_DEC));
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
    if (!save(list().concat(m))) return { errors: [L('រក្សាទុកនាឡិកាស្ទង់មិនបាន', 'Could not save meter')] };
    DataService.logAudit(L('បង្កើតនាឡិកាស្ទង់បញ្ជូន', 'Create transmission meter'), m.serial, m.brand + ' · ' + m.type);
    return { errors: [], id: m.id };
  }
  /* shared meter list: Generation meters not mapped to any plant and not in the Transmission list yet = free for a feeder */
  const pool = () => typeof GenMeter === 'undefined' ? [] : GenMeter.list().filter(m => m.serial && !m.plantId && !bySerial(m.serial));
  function adopt(src) {
    if (!src || !src.serial) return null;
    const had = bySerial(src.serial); if (had) return had.id;
    const m = Object.assign({ id: 'TM' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), siteId: '', bayId: '', role: '', data: 'manual' },
      { serial: src.serial, src: src.src || 'ELMS', brand: src.brand, model: src.model || '', type: src.type, mult: src.mult || 1, digits: src.digits, dec: src.dec,
        regs: (src.regs || []).slice(), regNotes: Object.assign({}, src.regNotes || {}), seal: src.seal || '' });
    EXTRA.forEach(f => { m[f.k] = src[f.k] || ''; });
    if (!save(list().concat(m))) return null;
    DataService.logAudit(L('យកនាឡិកាស្ទង់ពីបញ្ជីរួម', 'Take a meter from the shared list'), m.serial, L('ពីនាយកដ្ឋានផលិតកម្ម', 'from Generation'));
    return m.id;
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
    if (m.bayId) return [L('លុបមិនបាន៖ នាឡិកាស្ទង់នេះភ្ជាប់នឹងទ្វារចរន្ត។ ដកចេញពីទ្វារចរន្តសិន។', 'Cannot delete: this meter is mapped to a feeder. Remove it from the feeder first.')];
    save(list().filter(x => x.id !== id));
    DataService.logAudit(L('លុបនាឡិកាស្ទង់បញ្ជូន', 'Delete transmission meter'), m.serial, m.brand);
    return [];
  }
  /* rows: [{ meterId, role, data }] for one bay: one Main, at most one Backup */
  function validStart(meter, value) {
    const [whole, fraction = ''] = String(value).split('.');
    return /^\d+(\.\d*)?$/.test(String(value)) && whole.length <= meter.digits && fraction.length <= meter.dec;
  }
  function checkMap(rows) {
    const e = [], used = rows.filter(r => r.meterId);
    if (rows.some(r => !r.meterId)) e.push(L('ជួរនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
    if (rows.some(r => !ROLES.includes(r.role))) e.push(L('ជួរនីមួយៗត្រូវជ្រើស Main ឬ Backup', 'Each row needs Main or Backup'));
    if (rows.some(r => r.data !== 'manual')) e.push(L('ទិន្នន័យបញ្ជូនបញ្ចូលដោយដៃប៉ុណ្ណោះ', 'Transmission data is entered by hand only'));
    for (const row of used) {
      if (!row.regs) continue;
      const m = find(row.meterId);
      if (!m) continue;
      e.push(...GenMeter.dataCheck({ ...m, data: row.data, regs: row.regs, codes: m.regs }, m.serial + ' · '));
      for (const c of m.regs) {
        if (!validStart(m, row.regs[c]?.first)) e.push(m.serial + ' · ' + c + ' · ' +
          L('សូមពិនិត្យខ្ទង់អំណាន និងទសភាគ', 'Check the reading digits and decimal places'));
      }
    }
    const mains = used.filter(r => r.role === 'Main').length;
    if (used.length && mains !== 1) e.push(L('ទ្វារចរន្តមួយត្រូវមាន Main មួយ', 'A feeder needs exactly one Main'));
    if (used.filter(r => r.role === 'Backup').length > 1) e.push(L('ទ្វារចរន្តមួយមាន Backup យ៉ាងច្រើនមួយ', 'A feeder has at most one Backup'));
    const ids = used.map(r => r.meterId);
    if (new Set(ids).size !== ids.length) e.push(L('នាឡិកាស្ទង់មួយមិនអាចភ្ជាប់ពីរដង', 'A meter cannot be mapped twice'));
    return e;
  }
  function assign(bayId, rows, expectedSite, initial) {
    const b = TrnSite.bay(bayId);
    if (!b?.siteId || (expectedSite !== undefined && b.siteId !== expectedSite))
      return { errors: [L('សូមភ្ជាប់ទីតាំង ហើយបើកទ្វារចរន្តម្ដងទៀត', 'Link the site and reopen the feeder')] };
    const all = list();
    const mapped = all.filter(m => m.bayId === bayId);
    if (initial && (initial.length !== mapped.length || mapped.some(m =>
      !initial.some(old => old.id === m.id && old.role === m.role && old.data === m.data))))
      return { errors: [L('ការភ្ជាប់នាឡិកាបានផ្លាស់ប្ដូរ។ សូមបើកទ្វារចរន្តម្ដងទៀត។', 'Meter assignments changed. Reopen the feeder.')] };
    const errors = checkMap(rows);
    if (rows.some(r => !all.some(m => m.id === r.meterId && (!m.bayId || m.bayId === bayId))))
      errors.push(L('នាឡិកាស្ទង់មួយមិនមាន ឬបានភ្ជាប់ទៅទ្វារចរន្តផ្សេង', 'A meter is missing or already mapped to another feeder'));
    if (errors.length) return { errors };
    const lab = ms => ms.map(m => {
      const readings = Object.entries(m.regStart || {}).map(([code, v]) => code + ' ' + v.install + ' ' + v.first);
      return [m.serial + ' ' + m.role, m.data, ...readings].join(' · ');
    }).sort().join(', ');
    const before = lab(mapped);
    all.forEach(m => {
      if (m.bayId !== bayId) return;
      if (!rows.some(r => r.meterId === m.id)) delete m.regStart;
      m.bayId = ''; m.siteId = ''; m.role = '';
    });
    rows.forEach(r => {
      const m = all.find(x => x.id === r.meterId);
      m.bayId = bayId; m.siteId = b.siteId; m.role = r.role; m.data = r.data; m.manualEntry = true;
      if (r.regs) m.regStart = Object.fromEntries(m.regs.map(c => [c, {
        install: r.regs[c].install, first: Number(r.regs[c].first)
      }]));
    });
    if (!save(all)) return { errors: [L('រក្សាទុកការភ្ជាប់នាឡិកាស្ទង់មិនបាន', 'Could not save meter assignments')] };
    const after = lab(all.filter(m => m.bayId === bayId));
    if (before !== after) DataService.logAudit(L('ភ្ជាប់នាឡិកាស្ទង់ទៅទ្វារចរន្ត', 'Map meters to feeder'), (TrnSite.site(b.siteId) || {}).code + ' · ' + b.bay, (before || '—') + ' → ' + (after || '—'), 'trn');
    return { errors: [] };
  }
  const readingKey = (meterId, reg) => 'trn|m|' + meterId + '|' + reg;
  function manualMeters(end) {
    const sites = new Map(TrnSite.sites().filter(s => !s.cod || s.cod <= end).map(s => [s.id, s]));
    const bays = new Map(TrnSite.bays().filter(b => sites.has(b.siteId) && b.kind !== 'spare' &&
      (!b.energized || b.energized <= end)).map(b => [b.id, b]));
    const meters = list().filter(m => bays.get(m.bayId)?.siteId === m.siteId && bays.has(m.bayId));
    const main = new Set(meters.filter(m => m.role === 'Main').map(m => m.bayId));
    /* every Main meter mapped to a live feeder (document or site form); readings start empty, nothing is generated */
    return meters.filter(m => m.data === 'manual' && m.role === 'Main' && main.has(m.bayId)).map(meter => {
      const bay = bays.get(meter.bayId);
      return { meter, bay, site: sites.get(bay.siteId) };
    });
  }
  /* a feeder can be linked to a site (or detached) after its meters were mapped: follow the bay's site */
  function resite(bayId, siteId) {
    const all = list(); let n = 0;
    all.forEach(m => { if (m.bayId === bayId && (m.siteId || '') !== (siteId || '')) { m.siteId = siteId || ''; n++; } });
    if (n) save(all);
    return n;
  }
  const label = m => m ? [m.serial, m.brand, m.role].filter(Boolean).join(' · ') : '—';
  return { TYPES, BRANDS, EXTRA, ROLES, SERIAL_LETTERS, MAX_DEC, list, find, bySerial, byBay, bySite, inGen, pool, adopt, rollover, check, add, edit, remove, validStart, checkMap, assign, resite, readingKey, manualMeters, label };
})();
