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
  /* ONE meter form for Generation and Transmission (TrnMeter uses these same lists and fields) */
  const BRANDS = ['Landis+Gyr', 'EDMI', 'DTS', 'MicroStar', 'ProMeter100', 'Mitsubishi', 'CEWE', 'Other'];
  /* meter details of «All Meter Detail 2026», kept for every meter */
  const EXTRA = [
    { k: 'cur',  km: 'កម្លាំងចរន្ត (A)',  en: 'Rated current (A)', ph: '3x1(2)A' },
    { k: 'volt', km: 'តង់ស្យុង (V)',      en: 'Voltage (V)',       ph: '3x58-100/245-415' },
    { k: 'cls',  km: 'កម្រិតលម្អៀង',      en: 'Accuracy class',    ph: '0.2s' },
    { k: 'year', km: 'ឆ្នាំផលិត',          en: 'Year made',         ph: '2024' },
  ];
  /* serials with Latin letters (WP017832) and readings with up to 4 decimals, as in the GS workbooks */
  const SERIAL_LETTERS = true, MAX_DEC = 4;
  const REGS = [
    { id: '2.8.0', km: 'Export Wh (2.8.0 [-A])', en: 'Export Wh (2.8.0 [-A])' },
    { id: '1.8.0', km: 'Import Wh (1.8.0 [+A])', en: 'Import Wh (1.8.0 [+A])' },
    { id: '3.8.0', km: 'Import varh (3.8.0)', en: 'Import varh (3.8.0)' },
    { id: '4.8.0', km: 'Export varh (4.8.0)', en: 'Export varh (4.8.0)' },
  ];
  /* OMMD device list: comes from OMMD core/v1/Device. The sample devices used before are kept in backup/2026-12-12/. */
  const OMMD = [];

  /* the meters of the Generation Department document (GenMeterDoc, 324 meters): plant code of the document → plant in ELMS */
  const DOC_PLANT = { C2: 'P01', C3: 'P02', C5: 'P03', C6: 'P04', KEP: 'P34', CEP: 'P35', GTS: 'P36', SNTA: 'P37',
    K1: 'P14', K3: 'P15', Kamchay: 'P16', Atay: 'P17', LSRC: 'P18', Tatay: 'P19', HPLSS2: 'P20', SEKSORK: 'P24', KPSP: 'P23',
    CEL: 'P26', 'CEL-II': 'P27', ODMPI: 'P33', IED: 'P40', KYSR: 'P41', PPS: 'P39',
    SNTF: 'P42', SNTD: 'P51', 'SNO-Ph1': 'P49', 'SNO-Ph2': 'P50', 'SNTS-KCHN': 'P46', SNTJ: 'P64', Enegreen: 'P61', SNTZ: 'P59', SNTI: 'P47',
    'SNTS-PST': 'P48', SNTB: 'P56', SNTV: 'P60', Minebea: 'P62', Banyan: 'P58', DMF: 'P57', Risen: 'P53', Ray: 'P52', GSV: 'P54',
    'Prime Road': 'P55', 'Tai Seng': 'P43', 'K Cement': 'K-CEMENT' };   /* K Cement is not a plant of the monthly report */
  /* plants that are two rows in the monthly report: which row a line belongs to (from the line name or remark in the document) */
  const docPlant = (code, desc, remark) => {
    if (code === 'C7') return /MAN/i.test(remark) ? 'P06' : 'P05';                 /* C7 (MAN) / C7 (WAR, Wartsila) */
    if (code === 'CIIDG') return /Unit #3/i.test(desc) ? 'P29' : 'P28';           /* units 1–2 = 270 MW, unit 3 = 135 MW */
    if (code === 'HSPGC') return /#2/.test(desc) ? 'P31' : 'P30';
    if (code === 'SNTR') return /F7|F8/.test(desc) ? 'P45' : 'P44';               /* F7–F8 (another serial batch) = KPS-20MW */
    return DOC_PLANT[code] || '';
  };
  const brandOf = b => /landis/i.test(b) ? 'Landis+Gyr' : /edmi/i.test(b) ? 'EDMI' : /mit|misu/i.test(b) ? 'Mitsubishi' : /cewe/i.test(b) ? 'CEWE' : 'Other';
  const AUX = /aux|start-up|standby|earthing|harmonic/i;
  let _doc = null;
  function docMeters() {
    if (_doc) return _doc;
    const out = [], seen = new Set();
    (typeof GenMeterDoc !== 'undefined' ? GenMeterDoc.DETAIL : []).forEach((s, si) => s.items.forEach(([desc, ...ms]) => ms.forEach(([role, id, brand, model, proto, addr, remark, plant]) => {
      let serial = String(id).replace(/^\s*(S\/N[:.]?|No:?|Bo:?)\s*/i, '').trim();
      const pid = docPlant(plant || s.plants[0], desc, remark);
      let line = String(desc).replace(/\s*\n\s*/g, ' ').trim().slice(0, 36);
      /* the document prints one line name twice (Banyan «Incoming F10»): the second keeps its own line */
      while (seen.has(pid + '|' + line + '|' + role)) line += ' (2)';
      seen.add(pid + '|' + line + '|' + role);
      const dup = seen.has('#' + serial); seen.add('#' + serial);
      out.push({ id: 'GD' + String(out.length + 1).padStart(3, '0'), src: 'ELMS', doc: si + 1, serial, brand: brandOf(brand), model: String(model || '').trim(), type: 'SmartMeter',
        mult: 1, digits: 8, dec: 2, regs: ['2.8.0', '1.8.0'], regNotes: {}, data: 'manual', install: '', first: '', seal: '',
        plantId: pid, point: AUX.test(line) ? 'aux' : 'line_out', line, role,
        proto: proto || '', addr: addr || '', remark: remark || '', note: dup ? L('លេខសេរីដូចជួរមុនក្នុងឯកសារ', 'Same serial as an earlier line in the document') : '' });
    })));
    return (_doc = out);
  }
  /* the sample meters before 2026-12-12 (ids MS…, ME…, MO…, MB…): moved to a backup, the meters of the document take their place.
     Meters a user created in this browser are kept. */
  const SAMPLE_ID = /^(MS|ME|MO|MB)\d+$/;
  const DOC_FLAG = 'genmeter_doc_20261212', BACKUP = 'genmeter_backup_20261212';
  const raw = () => {
    let v = Storage.get(KEY);
    /* 2026-12-13: on the shared store the flag was saved but the 324 meters were not (a request above 64 KB was refused).
       A list with no meter of the document is loaded again; meters a user created are kept, the first backup is kept. */
    if (Storage.get(DOC_FLAG) && v && !v.some(m => /^GD\d+$/.test(m.id)) && !Storage.get('genmeter_doc_redo_20261213')) {
      const doc = docMeters().map(x => Object.assign({}, x));
      if (doc.length) {
        if (!Storage.get(BACKUP)) Storage.set(BACKUP, v);
        const own = v.filter(m => !SAMPLE_ID.test(m.id));
        if (Storage.set(KEY, doc.concat(own))) { v = doc.concat(own); Storage.set('genmeter_doc_redo_20261213', 1); }
      }
    }
    // Upgrade only unchanged document defaults. Preserve manual edits and associations.
    if (Storage.get(DOC_FLAG) && v?.length && !Storage.get('genmeter_aligned_20261213')) {
      const docs = new Map(docMeters().map(d => [d.id, d]));
      if (!docs.size) return v;
      const next = v.map(m => {
        const d = docs.get(m.id);
        if (!d || !m.doc || m.serial !== d.serial || m.regStart) return m;
        const x = { ...m };
        if (m.install === '2024-01-01' && m.first === 0) { x.install = ''; x.first = ''; }
        if (d.plantId === 'K-CEMENT' && !m.plantId && m.line === d.line && m.role === d.role) x.plantId = d.plantId;
        return x;
      });
      const key = 'genmeter_backup_20261213';
      if (JSON.stringify(v) !== JSON.stringify(next)) {
        if (!Storage.get(key) && !Storage.set(key, v)) return v;
        if (!Storage.set(KEY, next)) return v;
        v = next;
      }
      Storage.set('genmeter_aligned_20261213', 1);
    }
    if (!Storage.get(DOC_FLAG)) {
      if (v?.some(m => /^GD\d+$/.test(m.id))) {
        // The list was saved but the migration flag was not.
        Storage.set(DOC_FLAG, 1);
        return v;
      }
      const doc = docMeters().map(x => Object.assign({}, x));
      // A missing script or full browser storage must leave the original list intact.
      if (!doc.length) return v || [];
      if (v && v.length && !Storage.get(BACKUP) && !Storage.set(BACKUP, v)) return v;
      const own = (v || []).filter(m => !SAMPLE_ID.test(m.id) && !/^GD\d+$/.test(m.id));
      v = doc.concat(own);
      if (!Storage.set(KEY, v)) return Storage.get(KEY) || [];
      Storage.set(DOC_FLAG, 1);
      Storage.set('genmeter_aligned_20261213', 1);
    }
    return v || [];
  };
  /* the list kept before the update (empty in a browser that had none) */
  const backup = () => Storage.get(BACKUP) || [];
  const save = v => Storage.set(KEY, v);
  const list = () => raw();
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
  const padRead = (v, dg, dc) => {
    dg = parseInt(dg, 10) || 0; dc = parseInt(dc, 10) || 0;
    const n = v === undefined || v === null || String(v).trim() === '' ? 0 : +String(v).replace(/,/g, '');
    if (isNaN(n)) return String(v);
    const [ip, fp = ''] = n.toFixed(dc).split('.');
    return (dg ? ip.padStart(dg, '0') : ip) + (dc ? '.' + fp : '');
  };
  function dataCheck(x, pre) {
    const e = [];
    if (!['HES', 'manual'].includes(x.data)) e.push(pre + L('ត្រូវជ្រើសវិធីទទួលទិន្នន័យ', 'Choose how data comes in'));
    if (x.type === 'Mechanical' && x.data === 'HES') e.push(pre + L('នាឡិកាស្ទង់មេកានិចមិនភ្ជាប់ HES ទេ', 'A mechanical meter has no HES'));
    /* install date and start reading for each reading code */
    const r = rollover(x.digits, x.dec);
    (x.codes || []).forEach(c => {
      const v = (x.regs || {})[c] || {}, p = pre + c + ' · ';
      if (!v.install) e.push(p + L('ត្រូវបញ្ចូលថ្ងៃចាប់ផ្តើមប្រើ', 'Start-of-use date is required'));
      else if (v.install > today()) e.push(p + L('ថ្ងៃចាប់ផ្តើមប្រើមិនអាចលើសថ្ងៃនេះ', 'Start-of-use date cannot be after today'));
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
    else if (!/^[0-9A-Z]{4,20}$/i.test(s)) e.push(L('លេខសេរីជាលេខ ឬអក្សរឡាតាំង 4–20 ខ្ទង់', 'The serial is 4–20 digits or Latin letters'));
    else {
      const other = bySerial(s);
      if (other && other.id !== id && !(id && find(id)?.serial === s)) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីរួចហើយ', 'This serial is already in the list'));
      /* one meter list shared with the Transmission Dept: a new serial may not already be there (pick it from the free meters instead) */
      else if (typeof TrnMeter !== 'undefined' && TrnMeter.bySerial(s) && !(id && find(id)?.serial === s)) e.push(L('លេខសេរីនេះមានក្នុងបញ្ជីនាឡិកាស្ទង់រួមរួចហើយ៖ ជ្រើសវាពីនាឡិកាស្ទង់ទំនេរ', 'This serial is already in the shared meter list: pick it from the free meters'));
    }
    if (!BRANDS.includes(x.brand)) e.push(L('ត្រូវជ្រើសម៉ាក', 'Choose the brand'));
    if (!TYPES.includes(x.type)) e.push(L('ត្រូវជ្រើសប្រភេទឧបករណ៍', 'Choose the device type'));
    if (x.type === 'Mechanical' && x.data === 'HES') e.push(L('នាឡិកាស្ទង់មេកានិចមិនភ្ជាប់ HES ទេ៖ ត្រូវបញ្ចូលដោយដៃ', 'A mechanical meter is not on HES: it is entered by hand'));
    if (x.mult !== undefined && (!isNum(x.mult) || num(x.mult) <= 0)) e.push(L('មេគុណត្រូវជាលេខធំជាង 0', 'Multiplier must be a number above 0'));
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
    if (x.data !== undefined) e.push(...dataCheck(x, ''));
    return e;
  }
  function clean(x) {
    return { serial: String(x.serial).trim(), src: 'ELMS', brand: x.brand, model: String(x.model || '').trim(), type: x.type,
      mult: x.mult === undefined ? 1 : num(x.mult), digits: parseInt(x.digits, 10), dec: parseInt(x.dec, 10),
      regs: x.regs.slice(), regNotes: Object.assign({}, x.regNotes || {}), seal: String(x.seal || '').trim(),
      ...Object.fromEntries(EXTRA.map(f => [f.k, String(x[f.k] || '').trim()])) };
  }
  function add(x) {
    const e = check(x, null); if (e.length) return { errors: e };
    const m = Object.assign({ id: 'M' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), plantId: '', point: '', role: '', data: 'manual', install: '', first: '' }, clean(x));
    save(list().concat(m));
    DataService.logAudit(L('បង្កើតនាឡិកាស្ទង់', 'Create meter'), m.serial, (m.src === 'OMMD' ? L('ពី OMMD', 'from OMMD') : L('បង្កើតក្នុង ELMS', 'created in ELMS')) + ' · ' + m.brand + ' · ' + m.type);
    return { errors: [], id: m.id };
  }
  /* shared meter list: Transmission meters not mapped to any feeder and not in the Generation list yet = free for a plant */
  const pool = () => typeof TrnMeter === 'undefined' ? [] : TrnMeter.list().filter(m => m.serial && !m.bayId && !bySerial(m.serial));
  /* take a meter of the shared list into the Generation list (same serial = same physical meter, like the 54 boundary meters) */
  function adopt(src) {
    if (!src || !src.serial) return null;
    const had = bySerial(src.serial); if (had) return had.id;
    const m = Object.assign({ id: 'M' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), plantId: '', point: '', role: '', data: 'manual', install: '', first: '' },
      { serial: src.serial, src: src.src || 'ELMS', brand: src.brand, model: src.model || '', type: src.type, mult: src.mult || 1, digits: src.digits, dec: src.dec,
        regs: (src.regs || []).slice(), regNotes: Object.assign({}, src.regNotes || {}), seal: src.seal || '', ...Object.fromEntries(EXTRA.map(f => [f.k, src[f.k] || ''])) });
    save(list().concat(m));
    DataService.logAudit(L('យកនាឡិកាស្ទង់ពីបញ្ជីរួម', 'Take a meter from the shared list'), m.serial, L('ពីនាយកដ្ឋានបញ្ជូន', 'from Transmission'));
    return m.id;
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
    if (rows.some(r => !r.role)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើស Main ឬ Backup', 'Each row needs Main or Backup'));
    if (rows.some(r => !r.point)) e.push(L('ជួរដេកនីមួយៗត្រូវជ្រើសប្រភេទខ្សែបណ្តាញ', 'Each row needs a metering point type'));
    if (rows.some(r => String(r.line || '').length > 40)) e.push(L('ឈ្មោះខ្សែបណ្តាញយ៉ាងច្រើន 40 តួ', 'Metering point name: at most 40 characters'));
    /* each next reading code has its own line, type and role; Main/Backup is checked for each reading code */
    const per = [];
    used.forEach(r => { const m = find(r.meterId); if (!m) return; (m.regs || []).forEach((c, j) => { const v = (r.regs || {})[c] || {};
      const o = j ? { point: v.point === undefined ? r.point : v.point, line: v.line === undefined ? r.line : v.line, role: v.role === undefined ? r.role : v.role } : { point: r.point, line: r.line, role: r.role };
      if (j && (!o.point || !o.role)) e.push(L(m.serial + ' · ' + c + '៖ ត្រូវជ្រើសប្រភេទ និង Main / Backup', m.serial + ' · ' + c + ': choose the type and Main / Backup'));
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

  /* dropdown text for a meter: serial · brand · role · line, e.g. 01010101 · EDMI · Main · L126 */
  const label = m => m ? [m.serial, m.brand, m.role, m.line].filter(Boolean).join(' · ') : '—';
  return { label, POINTS, TYPES, BRANDS, EXTRA, SERIAL_LETTERS, MAX_DEC, REGS, OMMD, docMeters, backup, list, find, bySerial, byPlant, ommdFree, pool, adopt, pointName, point, ptKey, hasKvar, regStart, padRead, dataCheck, rollover, check, add, edit, remove, checkMap, assign };
})();
