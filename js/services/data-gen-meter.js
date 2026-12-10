'use strict';
/* ═══════════════════════════════════════════════════════════
   GenMeter — plant meters of the Generation Department.
   Every meter is created and kept in ELMS: the serial number, brand,
   model and device type are typed here and do not depend on OMMD. ELMS adds what the Generation
   Department needs: plant, metering point, Main/Backup,
   reading digits/decimals (rollover), registers.
   Field names follow OMMD staging (device, channel) and Oone
   (meter: reading digits / decimals, sealed by). CT, VT and multiplier are not in the
   Generation Department documents, so they are not asked here.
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
    { id: 'wheeling', km: 'Wheeling', en: 'Wheeling' },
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
  /* more sample pairs (Main + Backup at the line out) for the plants in Main vs Backup */
  const MB_PLANTS = [['P20', 'Landis+Gyr', 'E650'], ['P18', 'EDMI', 'Mk10E'], ['P19', 'EDMI', 'Mk10E'], ['P17', 'Landis+Gyr', 'E650'], ['P26', 'CEWE', 'Prometer 100'],
    ['P27', 'CEWE', 'Prometer 100'], ['P28', 'Landis+Gyr', 'E650'], ['P30', 'EDMI', 'Mk10E'], ['P34', 'Landis+Gyr', 'E650']];
  const MB_SEED = MB_PLANTS.flatMap(([pid, brand, model], i) => ['Main', 'Backup'].map((role, j) => ({ id: 'MB' + (i * 2 + j + 1), serial: String(33010101 + i * 10 + j), plantId: pid, point: 'line_out', line: pid === 'P20' ? 'IP GS-Stung Treng' : '', role, brand, model })));
  MB_SEED.forEach(x => OMMD.push({ serial: x.serial, brand: x.brand, model: x.model, type: 'SmartMeter', company: 'EDC' }));

  /* sample meters mapped to two plants, so Main/Backup and the swap can be shown (OMMD sample serials) */
  const SEED = [
    { id: 'MS1', serial: '46100231', plantId: 'P16', point: 'line_out', role: 'Main' },
    { id: 'MS2', serial: '46100232', plantId: 'P16', point: 'line_out', role: 'Backup' },
    { id: 'MS3', serial: '218840015', plantId: 'P14', point: 'line_out', role: 'Main' },
    { id: 'MS4', serial: '218840016', plantId: 'P14', point: 'line_out', role: 'Backup' },
  ].map(x => { const d = OMMD.find(o => o.serial === x.serial);
    return Object.assign({ src: 'OMMD', brand: d.brand, model: d.model, type: d.type, digits: 8, dec: 2, regs: ['2.8.0', '1.8.0'], data: 'manual', install: '2024-01-15', first: 0, seal: '' }, x); });
  const SW_KEY = 'genmeter_swaps';
  /* five meters created in ELMS (not in OMMD), not yet mapped to a plant */
  const SEED_ELMS = [
    { id: 'ME1', serial: '25120101', brand: 'EDMI', model: 'Mk10E', type: 'SmartMeter', digits: 8, dec: 2, regs: ['2.8.0', '1.8.0', '4.8.0'], data: 'manual', install: '2026-12-01', first: 0, seal: 'ផលិតកម្ម' },
    { id: 'ME2', serial: '25120102', brand: 'EDMI', model: 'Mk10E', type: 'SmartMeter', digits: 8, dec: 2, regs: ['2.8.0', '1.8.0', '4.8.0'], data: 'manual', install: '2026-12-01', first: 0, seal: 'ផលិតកម្ម' },
    { id: 'ME3', serial: '25120103', brand: 'Landis+Gyr', model: 'E650', type: 'SmartMeter', digits: 7, dec: 2, regs: ['2.8.0', '1.8.0'], data: 'manual', install: '2026-12-02', first: 1250.5, seal: 'ផលិតកម្ម' },
    { id: 'ME4', serial: '25120104', brand: 'CEWE', model: 'Prometer 100', type: 'SmartMeter', digits: 8, dec: 3, regs: ['2.8.0', '1.8.0', '3.8.0', '4.8.0'], data: 'manual', install: '2026-12-03', first: 0, seal: 'ផលិតកម្ម' },
    { id: 'ME5', serial: '25120105', brand: 'Mitsubishi', model: 'MF-33', type: 'Mechanical', digits: 6, dec: 1, regs: ['2.8.0'], data: 'manual', install: '2026-12-03', first: 48210.4, seal: 'ផលិតកម្ម' },
  ].map(x => Object.assign({ src: 'ELMS', plantId: '', point: '', role: '', regNotes: {} }, x));
  const raw = () => {
    let v = Storage.get(KEY);
    if (!v) { v = SEED.map(x => Object.assign({}, x)); Storage.set(KEY, v); }
    /* add the five ELMS sample meters once, also for a browser that already has saved meters */
    if (!Storage.get('genmeter_seed_elms5')) {
      const add = SEED_ELMS.filter(x => !v.some(m => m.serial === x.serial)).map(x => Object.assign({}, x));
      if (add.length) { v = v.concat(add); Storage.set(KEY, v); }
      Storage.set('genmeter_seed_elms5', 1);
    }
    /* meters in OMMD come from OMMD (device list): they are listed for mapping, never created in ELMS */
    if (!Storage.get('genmeter_seed_ommd')) {
      const add = OMMD.filter(d => !v.some(m => m.serial === d.serial)).map(d => ({ id: 'MO' + d.serial, src: 'OMMD', serial: d.serial, brand: d.brand, model: d.model, type: d.type,
        digits: 8, dec: 2, regs: ['2.8.0', '1.8.0'], regNotes: {}, data: 'manual', install: '2024-01-15', first: 0, seal: '', plantId: '', point: '', role: '' }));
      if (add.length) { v = v.concat(add); Storage.set(KEY, v); }
      Storage.set('genmeter_seed_ommd', 1);
    }
    /* the Main vs Backup sample pairs, once, also for a browser that already has saved meters */
    if (!Storage.get('genmeter_seed_mb')) {
      MB_SEED.forEach(x => {
        if (v.some(m => m.plantId === x.plantId && ptKey(m) === ptKey(x) && m.role === x.role)) return;   /* the plant already has its own */
        const had = v.find(m => m.serial === x.serial);
        if (had) { if (!had.plantId) Object.assign(had, { plantId: x.plantId, point: x.point, line: x.line || '', role: x.role }); return; }
        v.push(Object.assign({ src: 'OMMD', type: 'SmartMeter', digits: 8, dec: 2, mult: 1, regs: ['2.8.0', '1.8.0'], regNotes: {}, data: 'manual', install: '2024-01-15', first: 0, seal: '' }, x));
      });
      Storage.set(KEY, v);
      Storage.set('genmeter_seed_mb', 1);
    }
    /* how data comes in: entered by hand for every meter by default (once, also for a browser with saved meters) */
    if (!Storage.get('genmeter_data_manual')) { v.forEach(m => { m.data = 'manual'; }); Storage.set(KEY, v); Storage.set('genmeter_data_manual', 1); }
    return v;
  };
  const save = v => Storage.set(KEY, v);
  const swaps = () => Storage.get(SW_KEY) || [];
  /* a swap takes effect on its date: apply the ones that are due, once */
  function applyDue() {
    const sw = swaps(), t = new Date().toISOString().slice(0, 10);
    const due = sw.filter(x => !x.applied && x.from <= t).sort((a, b) => a.from.localeCompare(b.from));
    if (!due.length) return;
    const all = raw();
    due.forEach(x => {
      all.forEach(m => { if (m.plantId === x.pid && ptKey(m) === x.point) { if (m.id === x.newMainId) m.role = 'Main'; else if (m.role === 'Main') m.role = 'Backup'; } });
      x.applied = true;
    });
    save(all); Storage.set(SW_KEY, sw);
  }
  const list = () => { applyDue(); return raw(); };
  const find = id => list().find(m => m.id === id) || null;
  const bySerial = s => list().find(m => m.serial === String(s).trim()) || null;
  const byPlant = pid => list().filter(m => m.plantId === pid);
  const ommdFree = keep => OMMD.filter(d => d.serial === keep || !bySerial(d.serial));
  /* a meter with a kVar reading code also needs a kVar start reading */
  const hasKvar = m => (m.regs || []).some(c => { const r = typeof GenConf !== 'undefined' && GenConf.reg(c); return r ? r.unit === 'kVar' : /^[34]\./.test(c); });
  const point = id => POINTS.find(p => p.id === String(id || '').split('|')[0]);
  /* a metering point of a plant = its type + the line name typed in the plant form (for example “Line A”); the key pairs Main with Backup */
  const ptKey = m => (m.point || '') + (m.line ? '|' + String(m.line).trim() : '');
  const pointName = (id, line) => { const [t, ln] = String(id || '').split('|'); const p = point(t), nm = line !== undefined ? line : ln; const tl = p ? L(p.km, p.en) : '—'; return nm ? nm + ' · ' + tl : tl; };
  const num = v => +String(v === undefined || v === null ? '' : v).replace(/,/g, '').trim();
  const isNum = v => String(v === undefined || v === null ? '' : v).replace(/,/g, '').trim() !== '' && !isNaN(num(v));
  function rollover(digits, dec) {
    const d = parseInt(digits, 10), f = parseInt(dec, 10) || 0;
    if (!(d > 0)) return null;
    return +('9'.repeat(d) + (f ? '.' + '9'.repeat(f) : ''));
  }
  const today = () => new Date().toISOString().slice(0, 10);

  /* x: meter fields; id: when editing. Plant mapping is checked by checkMap. */
  /* how data comes in, install date and first reading: set when the meter is mapped in the plant form */
  function dataCheck(x, pre) {
    const e = [];
    if (!['HES', 'manual'].includes(x.data)) e.push(pre + L('ត្រូវជ្រើសវិធីទទួលទិន្នន័យ', 'Choose how data comes in'));
    if (x.type === 'Mechanical' && x.data === 'HES') e.push(pre + L('នាឡិកាស្ទង់មេកានិចមិនភ្ជាប់ HES ទេ', 'A mechanical meter has no HES'));
    /* install date and start reading for each reading code */
    const r = rollover(x.digits, x.dec);
    (x.codes || []).forEach(c => {
      const v = (x.regs || {})[c] || {}, p = pre + c + ' · ';
      if (!v.install) e.push(p + L('ត្រូវបញ្ចូលថ្ងៃដំឡើង', 'Install date is required'));
      else if (v.install > today()) e.push(p + L('ថ្ងៃដំឡើងមិនអាចលើសថ្ងៃនេះ', 'Install date cannot be after today'));
      if (!isNum(v.first) || num(v.first) < 0) e.push(p + L('អំណានចាប់ផ្តើមត្រូវជាលេខមិនអវិជ្ជមាន', 'Start reading must be a number, not negative'));
      else if (r !== null && num(v.first) > r) e.push(p + L('អំណានចាប់ផ្តើមលើសអំណានខ្ពស់បំផុត ' + r + ' តាមខ្ទង់អំណាន', 'Start reading is above the highest reading ' + r + ' for the reading digits'));
    });
    return e;
  }
  /* install date and start reading per reading code; meters saved before this keep their one date and reading for every code */
  function regStart(m) {
    const o = {}, rs = m.regStart || {};
    (m.regs || []).forEach(c => { o[c] = rs[c] ? Object.assign({}, rs[c]) : { install: m.install || '', first: m.first === undefined || m.first === null ? '' : m.first }; });
    return o;
  }
  function check(x, id) {
    const e = [];
    const s = String(x.serial || '').trim();
    if (!s) e.push(L('ត្រូវបញ្ចូលលេខសេរី', 'Serial number is required'));
    else if (!/^[0-9]{4,20}$/.test(s)) e.push(L('លេខសេរីជាលេខ 4–20 ខ្ទង់', 'The serial is a number of 4–20 digits'));
    else {
      const other = bySerial(s);
      if (other && other.id !== id) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីរួចហើយ', 'This serial is already in the list'));
    }
    if (!BRANDS.includes(x.brand)) e.push(L('ត្រូវជ្រើសម៉ាក', 'Choose the brand'));
    if (!TYPES.includes(x.type)) e.push(L('ត្រូវជ្រើសប្រភេទឧបករណ៍', 'Choose the device type'));
    if (x.type === 'Mechanical' && x.data === 'HES') e.push(L('នាឡិកាស្ទង់មេកានិចមិនភ្ជាប់ HES ទេ៖ ត្រូវបញ្ចូលដោយដៃ', 'A mechanical meter is not on HES: it is entered by hand'));
    if (x.mult !== undefined && (!isNum(x.mult) || num(x.mult) <= 0)) e.push(L('មេគុណត្រូវជាលេខធំជាង 0', 'Multiplier must be a number above 0'));
    const d = parseInt(x.digits, 10), f = parseInt(x.dec, 10);
    if (!(d >= 4 && d <= 10) || String(d) !== String(x.digits).trim()) e.push(L('ខ្ទង់អំណានពី 4 ដល់ 10', 'Reading digits from 4 to 10'));
    if (!(f >= 0 && f <= 3) || String(f) !== String(x.dec).trim()) e.push(L('ខ្ទង់ទសភាគពី 0 ដល់ 3', 'Decimals from 0 to 3'));
    if (!x.regs || !x.regs.length) e.push(L('ត្រូវមាន Register យ៉ាងតិចមួយ', 'At least one register is needed'));
    else {
      if (x.regs.some(c => !c || !GenConf.reg(c))) e.push(L('ជួរ Register នីមួយៗត្រូវជ្រើសលេខកូដ', 'Each register row needs a code'));
      const ok = x.regs.filter(Boolean);
      if (new Set(ok).size !== ok.length) e.push(L('Register មួយមិនអាចមានពីរដង', 'A register cannot be listed twice'));
    }
    if (x.data !== undefined) e.push(...dataCheck(x, ''));
    return e;
  }
  function clean(x) {
    return { serial: String(x.serial).trim(), src: 'ELMS', brand: x.brand, model: String(x.model || '').trim(), type: x.type,
      mult: x.mult === undefined ? 1 : num(x.mult), digits: parseInt(x.digits, 10), dec: parseInt(x.dec, 10),
      regs: x.regs.slice(), regNotes: Object.assign({}, x.regNotes || {}), seal: String(x.seal || '').trim() };
  }
  function add(x) {
    const e = check(x, null); if (e.length) return { errors: e };
    const m = Object.assign({ id: 'M' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), plantId: '', point: '', role: '', data: 'manual', install: '', first: '' }, clean(x));
    save(list().concat(m));
    DataService.logAudit(L('បង្កើតនាឡិកាស្ទង់', 'Create meter'), m.serial, (m.src === 'OMMD' ? L('ពី OMMD', 'from OMMD') : L('បង្កើតក្នុង ELMS', 'created in ELMS')) + ' · ' + m.brand + ' · ' + m.type);
    return { errors: [], id: m.id };
  }
  function edit(id, x) {
    const e = check(x, id); if (e.length) return { errors: e };
    const all = list(), i = all.findIndex(m => m.id === id), old = all[i];
    all[i] = Object.assign({}, old, clean(x));
    save(all);
    const ch = ['serial', 'brand', 'type', 'mult', 'digits', 'dec', 'data', 'install', 'first'].filter(k => String(old[k]) !== String(all[i][k])).map(k => k + ': ' + old[k] + ' → ' + all[i][k]);
    DataService.logAudit(L('កែប្រែនាឡិកាស្ទង់', 'Edit meter'), old.serial, ch.join(' · ') || '—');
    return { errors: [], id };
  }
  function remove(id) {
    const m = find(id);
    if (!m) return [L('រកមិនឃើញនាឡិកាស្ទង់', 'Meter not found')];
    if (m.plantId) return [L('លុបមិនបាន៖ នាឡិកាស្ទង់នេះភ្ជាប់នឹងរោងចក្រ។ ដកចេញពីរោងចក្រសិន (កែប្រែរោងចក្រ)។', 'Cannot delete: this meter is mapped to a plant. Remove it from the plant first (edit the plant).')];
    save(list().filter(x => x.id !== id));
    DataService.logAudit(L('លុបនាឡិកាស្ទង់', 'Delete meter'), m.serial, m.src);
    return [];
  }

  /* rows: [{ meterId, point, role }] for one plant; isNew: plant being created */
  function checkMap(rows, isNew) {
    const e = [];
    const used = rows.filter(r => r.meterId);
    if (rows.some(r => !r.meterId)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើសនាឡិកាស្ទង់', 'Each row needs a meter'));
    rows.forEach(r => { const m = find(r.meterId); if (m) e.push(...dataCheck({ data: r.data, regs: r.regs, codes: m.regs || [], digits: m.digits, dec: m.dec, type: m.type }, m.serial + '៖ ')); });
    if (rows.some(r => !r.role)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើសតួនាទី (Main ឬ Backup)', 'Each row needs a role (Main or Backup)'));
    if (rows.some(r => !r.point)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើសប្រភេទខ្សែបណ្តាញ', 'Each row needs a metering point type'));
    if (rows.some(r => String(r.line || '').length > 40)) e.push(L('ឈ្មោះខ្សែបណ្តាញយ៉ាងច្រើន 40 តួ', 'Metering point name: at most 40 characters'));
    /* each next reading code has its own line, type and role; Main/Backup is checked for each reading code */
    const per = [];
    used.forEach(r => { const m = find(r.meterId); if (!m) return; (m.regs || []).forEach((c, j) => { const v = (r.regs || {})[c] || {};
      const o = j ? { point: v.point === undefined ? r.point : v.point, line: v.line === undefined ? r.line : v.line, role: v.role === undefined ? r.role : v.role } : { point: r.point, line: r.line, role: r.role };
      if (j && (!o.point || !o.role)) e.push(L(m.serial + ' · ' + c + '៖ ត្រូវជ្រើសប្រភេទ និងតួនាទី', m.serial + ' · ' + c + ': choose the type and the role'));
      if (o.point) per.push(Object.assign(o, { c })); }); });
    [...new Set(per.map(o => ptKey(o) + '#' + o.c))].forEach(k => {
      const at = per.filter(o => ptKey(o) + '#' + o.c === k), nm = pointName(ptKey(at[0])) + ' · ' + at[0].c, mains = at.filter(o => o.role === 'Main').length;
      if (mains > 1) e.push(L('ខ្សែបណ្តាញ «' + nm + '» មាន Main ច្រើនជាងមួយ', 'Line “' + nm + '” has more than one Main'));
      if (at.length && !mains) e.push(L('ខ្សែបណ្តាញ «' + nm + '» ត្រូវមាន Main មួយ', 'Line “' + nm + '” needs one Main'));
    });
    const ids = used.map(r => r.meterId);
    if (new Set(ids).size !== ids.length) e.push(L('នាឡិកាស្ទង់មួយមិនអាចភ្ជាប់ពីរដង', 'A meter cannot be mapped twice'));
    if (isNew && !used.some(r => r.role === 'Main' && point(r.point) && point(r.point).out))
      e.push(L('រោងចក្រថ្មីត្រូវភ្ជាប់នាឡិកាស្ទង់ Main យ៉ាងតិចមួយ នៅចំណុចថាមពលចេញ (ខ្សែបណ្តាញចេញ ផ្គត់ផ្គង់ផ្ទាល់ ឬនាំចូលព្រំដែន)', 'A new plant needs at least one Main meter at an energy-out point (line out, direct supply or border import)'));
    return e;
  }
  function assign(pid, plantName, rows) {
    const all = list();
    const before = all.filter(m => m.plantId === pid).map(m => m.serial + ' ' + m.role).sort().join(', ');
    all.forEach(m => { if (m.plantId === pid) { m.plantId = ''; m.point = ''; m.line = ''; m.role = ''; } });
    rows.forEach(r => { const m = all.find(x => x.id === r.meterId); if (m) { m.plantId = pid; m.point = r.point; m.line = String(r.line || '').trim(); m.role = r.role; if (r.data !== undefined) { m.data = r.data; m.regStart = {}; (m.regs || []).forEach((c, j) => { const v = (r.regs || {})[c] || {}; m.regStart[c] = { install: v.install || '', first: num(v.first), line: j ? String(v.line === undefined ? r.line || '' : v.line).trim() : String(r.line || '').trim(), point: j ? (v.point === undefined ? r.point : v.point) || '' : r.point, role: j ? (v.role === undefined ? r.role : v.role) || '' : r.role }; }); const f0 = m.regStart[(m.regs || [])[0]] || {}; m.install = f0.install || ''; m.first = f0.first === undefined ? '' : f0.first; ['installKvar', 'firstKvar', 'lineKvar', 'pointKvar', 'roleKvar'].forEach(k => delete m[k]); } } });
    save(all);
    const after = all.filter(m => m.plantId === pid).map(m => m.serial + ' ' + m.role).sort().join(', ');
    if (before !== after) DataService.logAudit(L('ភ្ជាប់នាឡិកាស្ទង់ទៅរោងចក្រ', 'Map meters to plant'), plantName, (before || '—') + ' → ' + (after || '—'));
  }

  /* Main ↔ Backup at one metering point of a plant, from a date (no approval; written to the audit log) */
  function swapCheck(x) {
    const e = [];
    const at = byPlant(x.pid).filter(m => ptKey(m) === x.point);
    const main = at.find(m => m.role === 'Main'), nm = at.find(m => m.id === x.newMainId);
    if (!x.pid) e.push(L('ត្រូវជ្រើសរោងចក្រ', 'Choose the plant'));
    if (!x.point) e.push(L('ត្រូវជ្រើសខ្សែបណ្តាញ', 'Choose the metering point'));
    else if (!main || !at.some(m => m.role === 'Backup')) e.push(L('ខ្សែបណ្តាញនេះត្រូវមានទាំង Main និង Backup', 'This point needs both a Main and a Backup'));
    if (!nm || nm.role !== 'Backup') e.push(L('ត្រូវជ្រើសនាឡិកាស្ទង់ Backup ដែលនឹងក្លាយជា Main', 'Choose the Backup meter that becomes Main'));
    if (!x.from) e.push(L('ត្រូវបញ្ចូលថ្ងៃចាប់ផ្តើម', 'Start date is required'));
    else {
      const mo = x.from.slice(0, 7);
      if (DataService.MONTHS.includes(mo) && DataService.confirmation(mo).gen.state === 'confirmed') e.push(L('ថ្ងៃនេះស្ថិតក្នុងខែដែលថាមពលចេញបានផ្ទៀងផ្ទាត់រួច៖ ចុច «កែប្រែក្រោយផ្ទៀងផ្ទាត់» សិន ឬជ្រើសថ្ងៃក្រោយ', 'This date is in a month whose energy out is confirmed: use “Change after confirming” first or pick a later date'));
      if (swaps().some(w => w.pid === x.pid && w.point === x.point && !w.applied)) e.push(L('ខ្សែបណ្តាញនេះមានការប្តូរដែលនឹងអនុវត្តរួចហើយ៖ លុបវាសិន', 'This point already has a swap waiting: cancel it first'));
    }
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'Reason is required'));
    return e;
  }
  function swap(x, plantName) {
    const e = swapCheck(x); if (e.length) return e;
    const at = byPlant(x.pid).filter(m => ptKey(m) === x.point);
    const oldMain = at.find(m => m.role === 'Main'), nm = at.find(m => m.id === x.newMainId);
    const me = typeof AuthService !== 'undefined' ? AuthService.getUser() : null;
    const rec = { id: 'SW' + Date.now().toString(36), pid: x.pid, plant: plantName, point: x.point, from: x.from, oldMain: oldMain.serial, newMain: nm.serial, newMainId: nm.id,
      reason: String(x.reason).trim(), by: me ? me.name : '', at: new Date().toISOString().slice(0, 10), applied: false };
    Storage.set(SW_KEY, swaps().concat(rec));
    applyDue();
    DataService.logAudit(L('ប្តូរ Main ↔ Backup', 'Swap Main ↔ Backup'), plantName + ' · ' + pointName(x.point), L('ពី ', 'from ') + x.from + ' · Main ' + oldMain.serial + ' → ' + nm.serial + ' · ' + rec.reason);
    return [];
  }
  function cancelSwap(id) {
    const sw = swaps(), r = sw.find(x => x.id === id);
    if (!r || r.applied) return [L('បានអនុវត្តរួច មិនអាចលុបបានទេ', 'Already in effect: it cannot be cancelled')];
    Storage.set(SW_KEY, sw.filter(x => x.id !== id));
    DataService.logAudit(L('លុបការប្តូរ Main ↔ Backup', 'Cancel Main ↔ Backup swap'), r.plant + ' · ' + pointName(r.point), r.from + ' · ' + r.newMain);
    return [];
  }

  /* dropdown text for a meter: serial · brand · role · line, e.g. 01010101 · EDMI · Main · L126 */
  const label = m => m ? [m.serial, m.brand, m.role, m.line].filter(Boolean).join(' · ') : '—';
  return { label, POINTS, TYPES, BRANDS, REGS, OMMD, swaps, swapCheck, swap, cancelSwap, list, find, bySerial, byPlant, ommdFree, pointName, point, ptKey, hasKvar, regStart, rollover, check, add, edit, remove, checkMap, assign };
})();
