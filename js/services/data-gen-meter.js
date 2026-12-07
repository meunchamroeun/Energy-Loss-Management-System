'use strict';
/* ═══════════════════════════════════════════════════════════
   GenMeter — plant meters of the Generation Department.
   A meter is either picked from OMMD (serial, brand, model, type are
   read from OMMD) or created in ELMS when OMMD does not have it
   (for example a mechanical meter). ELMS adds what the Generation
   Department needs: plant, metering point, Main/Backup, CT/VT,
   multiplier, reading digits/decimals (rollover), registers.
   Field names follow OMMD staging (device, channel) and Oone
   (meter: multiplier / reading digits / decimals, sealed by).
   Prototype: kept in this browser (localStorage), every change logged.
   ═══════════════════════════════════════════════════════════ */
const GenMeter = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = 'genmeter_list';
  const POINTS = [
    { id: 'line_out', km: 'ខ្សែបណ្តាញចេញទៅអនុស្ថានីយ៍', en: 'Line out to the substation', out: true },
    { id: 'direct',   km: 'ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', en: 'Direct supply 22/35 kV', out: true },
    { id: 'border',   km: 'ចំណុចនាំចូលព្រំដែន', en: 'Border import point', out: true },
    { id: 'aux',      km: 'ថាមពលប្រើក្នុងរោងចក្រ', en: 'Auxiliary' },
    { id: 'bess_c',   km: 'BESS សាក', en: 'BESS charge' },
    { id: 'bess_d',   km: 'BESS បញ្ចេញ', en: 'BESS discharge' },
  ];
  const TYPES = ['SmartMeter', 'IoT', 'Gateway', 'Mechanical'];
  const BRANDS = ['Landis+Gyr', 'EDMI', 'Mitsubishi', 'CEWE', 'Other'];
  const REGS = [
    { id: '2.8.0', km: 'Export Wh (2.8.0 [-A])', en: 'Export Wh (2.8.0 [-A])' },
    { id: '1.8.0', km: 'Import Wh (1.8.0 [+A])', en: 'Import Wh (1.8.0 [+A])' },
    { id: '3.8.0', km: 'Import varh (3.8.0)', en: 'Import varh (3.8.0)' },
    { id: '4.8.0', km: 'Export varh (4.8.0)', en: 'Export varh (4.8.0)' },
  ];
  /* sample of the OMMD device list (prototype; the real list comes from OMMD core/v1/Device) */
  const OMMD = [
    { serial: '46100231', brand: 'Landis+Gyr', model: 'E650', type: 'SmartMeter', company: 'EDC' },
    { serial: '46100232', brand: 'Landis+Gyr', model: 'E650', type: 'SmartMeter', company: 'EDC' },
    { serial: '46100457', brand: 'Landis+Gyr', model: 'E650', type: 'SmartMeter', company: 'EDC' },
    { serial: '46100458', brand: 'Landis+Gyr', model: 'E650', type: 'SmartMeter', company: 'EDC' },
    { serial: '218840015', brand: 'EDMI', model: 'Mk10E', type: 'SmartMeter', company: 'EDC' },
    { serial: '218840016', brand: 'EDMI', model: 'Mk10E', type: 'SmartMeter', company: 'EDC' },
    { serial: '218840102', brand: 'EDMI', model: 'Mk10E', type: 'SmartMeter', company: 'EDC' },
    { serial: '218840103', brand: 'EDMI', model: 'Mk10E', type: 'SmartMeter', company: 'EDC' },
    { serial: '7710044', brand: 'Mitsubishi', model: 'ME-96', type: 'IoT', company: 'EDC' },
    { serial: '7710045', brand: 'Mitsubishi', model: 'ME-96', type: 'IoT', company: 'EDC' },
  ];

  const list = () => Storage.get(KEY) || [];
  const save = v => Storage.set(KEY, v);
  const find = id => list().find(m => m.id === id) || null;
  const bySerial = s => list().find(m => m.serial === String(s).trim()) || null;
  const byPlant = pid => list().filter(m => m.plantId === pid);
  const ommdFree = keep => OMMD.filter(d => d.serial === keep || !bySerial(d.serial));
  const point = id => POINTS.find(p => p.id === id);
  const pointName = id => { const p = point(id); return p ? L(p.km, p.en) : '—'; };
  const num = v => +String(v === undefined || v === null ? '' : v).replace(/,/g, '').trim();
  const isNum = v => String(v === undefined || v === null ? '' : v).replace(/,/g, '').trim() !== '' && !isNaN(num(v));
  function multiplier(x) {
    if (![x.ctP, x.ctS, x.vtP, x.vtS].every(v => isNum(v) && num(v) > 0)) return null;
    return Math.round(num(x.ctP) / num(x.ctS) * num(x.vtP) / num(x.vtS) * 1000) / 1000;
  }
  function rollover(digits, dec) {
    const d = parseInt(digits, 10), f = parseInt(dec, 10) || 0;
    if (!(d > 0)) return null;
    return +('9'.repeat(d) + (f ? '.' + '9'.repeat(f) : ''));
  }
  const today = () => new Date().toISOString().slice(0, 10);

  /* x: meter fields; id: when editing. Plant mapping is checked by checkMap. */
  function check(x, id) {
    const e = [];
    const s = String(x.serial || '').trim();
    if (!s) e.push(L('ត្រូវបញ្ចូលលេខសេរី', 'Serial number is required'));
    else if (!/^[A-Za-z0-9\-]{4,20}$/.test(s)) e.push(L('លេខសេរីមាន 4–20 តួ (អក្សរ លេខ ឬ -)', 'The serial has 4–20 characters (letters, digits or -)'));
    else {
      const other = bySerial(s);
      if (other && other.id !== id) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីរួចហើយ', 'This serial is already in the list'));
      if (x.src === 'ELMS' && OMMD.some(d => d.serial === s)) e.push(L('លេខសេរីនេះមានក្នុង OMMD រួចហើយ៖ សូមជ្រើស «ពី OMMD»', 'This serial is already in OMMD: choose “From OMMD”'));
    }
    if (!BRANDS.includes(x.brand)) e.push(L('ត្រូវជ្រើសម៉ាក', 'Choose the brand'));
    if (!TYPES.includes(x.type)) e.push(L('ត្រូវជ្រើសប្រភេទឧបករណ៍', 'Choose the device type'));
    if (x.type === 'Mechanical' && x.data === 'HES') e.push(L('នាឡិកាស្ទង់មេកានិចមិនភ្ជាប់ HES ទេ៖ ត្រូវបញ្ចូលដោយដៃ', 'A mechanical meter is not on HES: it is entered by hand'));
    if (![x.ctP, x.ctS].every(v => isNum(v) && num(v) > 0)) e.push(L('ផលធៀប CT ត្រូវជាលេខធំជាង 0 (ឧ. 600/5)', 'CT ratio must be numbers above 0 (e.g. 600/5)'));
    if (![x.vtP, x.vtS].every(v => isNum(v) && num(v) > 0)) e.push(L('ផលធៀប VT ត្រូវជាលេខធំជាង 0 (ឧ. 22000/110)', 'VT ratio must be numbers above 0 (e.g. 22000/110)'));
    if (!(isNum(x.mult) && num(x.mult) > 0)) e.push(L('មេគុណត្រូវជាលេខធំជាង 0', 'Multiplier must be a number above 0'));
    const d = parseInt(x.digits, 10), f = parseInt(x.dec, 10);
    if (!(d >= 4 && d <= 10) || String(d) !== String(x.digits).trim()) e.push(L('ខ្ទង់អំណានពី 4 ដល់ 10', 'Reading digits from 4 to 10'));
    if (!(f >= 0 && f <= 3) || String(f) !== String(x.dec).trim()) e.push(L('ខ្ទង់ទសភាគពី 0 ដល់ 3', 'Decimals from 0 to 3'));
    if (!x.regs || !x.regs.length) e.push(L('ត្រូវជ្រើស Register យ៉ាងតិចមួយ', 'Choose at least one register'));
    if (!['HES', 'manual'].includes(x.data)) e.push(L('ត្រូវជ្រើសវិធីទទួលទិន្នន័យ', 'Choose how data comes in'));
    if (!x.install) e.push(L('ត្រូវបញ្ចូលថ្ងៃដំឡើង', 'Install date is required'));
    else if (x.install > today()) e.push(L('ថ្ងៃដំឡើងមិនអាចលើសថ្ងៃនេះ', 'Install date cannot be after today'));
    if (!isNum(x.first) || num(x.first) < 0) e.push(L('អំណានដំបូងត្រូវជាលេខមិនអវិជ្ជមាន', 'First reading must be a number, not negative'));
    else { const r = rollover(x.digits, x.dec); if (r !== null && num(x.first) > r) e.push(L('អំណានដំបូងលើសតម្លៃវិលខួប ' + r, 'First reading is above the rollover value ' + r)); }
    return e;
  }
  function clean(x) {
    return { serial: String(x.serial).trim(), src: x.src === 'OMMD' ? 'OMMD' : 'ELMS', brand: x.brand, model: String(x.model || '').trim(), type: x.type,
      ctP: num(x.ctP), ctS: num(x.ctS), vtP: num(x.vtP), vtS: num(x.vtS), mult: num(x.mult), digits: parseInt(x.digits, 10), dec: parseInt(x.dec, 10),
      regs: x.regs.slice(), data: x.data, install: x.install, first: num(x.first), seal: String(x.seal || '').trim() };
  }
  function add(x) {
    const e = check(x, null); if (e.length) return { errors: e };
    const m = Object.assign({ id: 'M' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), plantId: '', point: '', role: '' }, clean(x));
    save(list().concat(m));
    DataService.logAudit(L('បង្កើតនាឡិកាស្ទង់', 'Create meter'), m.serial, (m.src === 'OMMD' ? L('ពី OMMD', 'from OMMD') : L('បង្កើតក្នុង ELMS', 'created in ELMS')) + ' · ' + m.brand + ' · CT ' + m.ctP + '/' + m.ctS + ' · VT ' + m.vtP + '/' + m.vtS + ' · ×' + m.mult);
    return { errors: [], id: m.id };
  }
  function edit(id, x) {
    const e = check(x, id); if (e.length) return { errors: e };
    const all = list(), i = all.findIndex(m => m.id === id), old = all[i];
    all[i] = Object.assign({}, old, clean(x));
    save(all);
    const ch = ['serial', 'brand', 'type', 'ctP', 'ctS', 'vtP', 'vtS', 'mult', 'digits', 'dec', 'data', 'install', 'first'].filter(k => String(old[k]) !== String(all[i][k])).map(k => k + ': ' + old[k] + ' → ' + all[i][k]);
    DataService.logAudit(L('កែនាឡិកាស្ទង់', 'Edit meter'), old.serial, ch.join(' · ') || '—');
    return { errors: [], id };
  }
  function remove(id) {
    const m = find(id);
    if (!m) return [L('រកមិនឃើញនាឡិកាស្ទង់', 'Meter not found')];
    if (m.plantId) return [L('លុបមិនបាន៖ នាឡិកាស្ទង់នេះភ្ជាប់នឹងរោងចក្រ។ ដកចេញពីរោងចក្រសិន (កែរោងចក្រ)។', 'Cannot delete: this meter is mapped to a plant. Remove it from the plant first (edit the plant).')];
    save(list().filter(x => x.id !== id));
    DataService.logAudit(L('លុបនាឡិកាស្ទង់', 'Delete meter'), m.serial, m.src);
    return [];
  }

  /* rows: [{ meterId, point, role }] for one plant; isNew: plant being created */
  function checkMap(rows, isNew) {
    const e = [];
    const used = rows.filter(r => r.meterId);
    if (rows.some(r => !r.meterId)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
    if (rows.some(r => !r.point)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើសចំណុចវាស់', 'Each row needs a metering point'));
    const ids = used.map(r => r.meterId);
    if (new Set(ids).size !== ids.length) e.push(L('នាឡិកាស្ទង់មួយមិនអាចភ្ជាប់ពីរដង', 'A meter cannot be mapped twice'));
    POINTS.forEach(p => {
      const at = used.filter(r => r.point === p.id);
      const mains = at.filter(r => r.role === 'Main').length;
      if (mains > 1) e.push(L('ចំណុចវាស់ «' + p.km + '» មាន Main ច្រើនជាងមួយ', 'Point “' + p.en + '” has more than one Main'));
      if (at.length && !mains) e.push(L('ចំណុចវាស់ «' + p.km + '» ត្រូវមាន Main មួយ', 'Point “' + p.en + '” needs one Main'));
    });
    if (isNew && !used.some(r => r.role === 'Main' && point(r.point) && point(r.point).out))
      e.push(L('រោងចក្រថ្មីត្រូវភ្ជាប់នាឡិកាស្ទង់ Main យ៉ាងតិចមួយ នៅចំណុចថាមពលចេញ (ខ្សែបណ្តាញចេញ ផ្គត់ផ្គង់ផ្ទាល់ ឬនាំចូលព្រំដែន)', 'A new plant needs at least one Main meter at an energy-out point (line out, direct supply or border import)'));
    return e;
  }
  function assign(pid, plantName, rows) {
    const all = list();
    const before = all.filter(m => m.plantId === pid).map(m => m.serial + ' ' + m.role).sort().join(', ');
    all.forEach(m => { if (m.plantId === pid) { m.plantId = ''; m.point = ''; m.role = ''; } });
    rows.forEach(r => { const m = all.find(x => x.id === r.meterId); if (m) { m.plantId = pid; m.point = r.point; m.role = r.role; } });
    save(all);
    const after = all.filter(m => m.plantId === pid).map(m => m.serial + ' ' + m.role).sort().join(', ');
    if (before !== after) DataService.logAudit(L('ភ្ជាប់នាឡិកាស្ទង់ទៅរោងចក្រ', 'Map meters to plant'), plantName, (before || '—') + ' → ' + (after || '—'));
  }

  return { POINTS, TYPES, BRANDS, REGS, OMMD, list, find, bySerial, byPlant, ommdFree, pointName, point, multiplier, rollover, check, add, edit, remove, checkMap, assign };
})();
