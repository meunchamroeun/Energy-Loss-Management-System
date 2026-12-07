'use strict';
/* ═══════════════════════════════════════════════════════════
   GenConf — Generation settings kept in System Configuration:
   · Registers (meter reading codes): unit kWh or kVarh, OBIS code,
     direction. Used by the meter form, the formulas and the tariffs.
   · Tariff tables: code, name, company, currency, unit, how it is
     calculated, and dated rate rows (from date, from energy, rate),
     modelled on the Oone billing tariff form. A plant links one
     tariff to each register (plant form).
   No approval step: every change is written to the audit log.
   ═══════════════════════════════════════════════════════════ */

const GenConf = (() => {
  const L = (km, en) => i18n.L(km, en);
  const RK = 'genconf_regs', TK = 'genconf_tariffs';
  const UNITS = ['kWh', 'kVarh'];
  const DIRS = [{ id: 'import', km: 'នាំចូល', en: 'Import' }, { id: 'export', km: 'នាំចេញ', en: 'Export' }];
  const CURR = ['USD', 'KHR'];
  const CALC = [{ id: 'flat', km: 'តម្លៃថេរ', en: 'Flat rate' }, { id: 'step', km: 'តាមកម្រិតថាមពល', en: 'By energy step' }];
  const USE = [{ id: 'ipp', km: 'ទិញពី IPP', en: 'Bought from an IPP' }, { id: 'import', km: 'នាំចូល', en: 'Import' }, { id: 'edc', km: 'រោងចក្រ EDC', en: 'EDC plant' }];

  const REG_SEED = [
    { code: '1.8.0', name: 'Import', unit: 'kWh', dir: 'import', obis: '1.8.0 [+A]', note: '' },
    { code: '2.8.0', name: 'Export', unit: 'kWh', dir: 'export', obis: '2.8.0 [-A]', note: '' },
    { code: '3.8.0', name: 'Import', unit: 'kVarh', dir: 'import', obis: '3.8.0 [+R]', note: '' },
    { code: '4.8.0', name: 'Export', unit: 'kVarh', dir: 'export', obis: '4.8.0 [-R]', note: '' },
  ];
  const TAR_SEED = [
    { code: 'IPP-HYD', name: 'IPP វារីអគ្គិសនី', use: 'ipp', company: 'EDC', currency: 'USD', unit: 'kWh', calc: 'flat', rates: [{ from: '2026-01-01', kwh: 0, rate: 0.075 }] },
    { code: 'IPP-SOL', name: 'IPP ពន្លឺព្រះអាទិត្យ', use: 'ipp', company: 'EDC', currency: 'USD', unit: 'kWh', calc: 'flat', rates: [{ from: '2026-01-01', kwh: 0, rate: 0.0388 }] },
    { code: 'IPP-COAL', name: 'IPP ធ្យូងថ្ម', use: 'ipp', company: 'EDC', currency: 'USD', unit: 'kWh', calc: 'flat', rates: [{ from: '2026-01-01', kwh: 0, rate: 0.082 }] },
    { code: 'IMP-VN', name: 'នាំចូល វៀតណាម', use: 'import', company: 'EDC', currency: 'USD', unit: 'kWh', calc: 'flat', rates: [{ from: '2026-01-01', kwh: 0, rate: 0.0795 }] },
    { code: 'KVARH', name: 'ថាមពលប្រតិកម្ម', use: 'ipp', company: 'EDC', currency: 'USD', unit: 'kVarh', calc: 'flat', rates: [{ from: '2026-01-01', kwh: 0, rate: 0.005 }] },
  ];
  const today = () => new Date().toISOString().slice(0, 10);
  const get = (k, seed) => { const v = Storage.get(k); if (v) return v; const s = seed.map(x => JSON.parse(JSON.stringify(x))); Storage.set(k, s); return s; };

  /* ── Registers ── */
  const regs = () => get(RK, REG_SEED);
  const reg = code => regs().find(r => r.code === code) || null;
  const regLabel = code => { const r = reg(code); return r ? `${r.name} ${r.unit} (${r.code})` : code; };
  function regUsed(code) {
    const u = [];
    if (typeof GenMeter !== 'undefined' && GenMeter.list().some(m => (m.regs || []).includes(code))) u.push(L('នាឡិកាស្ទង់', 'meters'));
    if (typeof GenFormula !== 'undefined' && GenReport.rows().some(p => GenFormula.versions(p.id).some(f => f.terms.some(y => y.reg === code)))) u.push(L('រូបមន្ត', 'formulas'));
    if (typeof GenReport !== 'undefined' && GenReport.rows().some(p => (p.tariffs || []).some(t => t.reg === code))) u.push(L('តារាងតម្លៃរោងចក្រ', 'plant tariffs'));
    return u;
  }
  function regCheck(x, old) {
    const e = [], c = String(x.code || '').trim();
    if (!c) e.push(L('ត្រូវបញ្ចូលលេខកូដ Register', 'Register code is required'));
    else if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(c)) e.push(L('លេខកូដ Register ជាទម្រង់ OBIS ឧ. 1.8.0', 'The register code is an OBIS code such as 1.8.0'));
    else if (regs().some(r => r.code === c && r.code !== old)) e.push(L('លេខកូដនេះមានរួចហើយ', 'This code already exists'));
    if (old && c !== old && regUsed(old).length) e.push(L('កែលេខកូដមិនបាន៖ កំពុងប្រើក្នុង ', 'The code cannot change: used in ') + regUsed(old).join(', '));
    if (!String(x.name || '').trim()) e.push(L('ត្រូវបញ្ចូលឈ្មោះ', 'Name is required'));
    if (!UNITS.includes(x.unit)) e.push(L('ត្រូវជ្រើសឯកតា', 'Choose the unit'));
    if (!DIRS.some(d => d.id === x.dir)) e.push(L('ត្រូវជ្រើសទិស', 'Choose the direction'));
    return e;
  }
  function regSave(x, old) {
    const e = regCheck(x, old); if (e.length) return e;
    const all = regs(), rec = { code: String(x.code).trim(), name: String(x.name).trim(), unit: x.unit, dir: x.dir, obis: String(x.obis || '').trim(), note: String(x.note || '').trim() };
    const i = old ? all.findIndex(r => r.code === old) : -1;
    if (i >= 0) all[i] = rec; else all.push(rec);
    Storage.set(RK, all);
    DataService.logAudit(old ? L('កែ Register', 'Edit register') : L('បន្ថែម Register', 'Add register'), rec.code, rec.name + ' · ' + rec.unit);
    return [];
  }
  function regRemove(code) {
    const u = regUsed(code);
    if (u.length) return [L('លុបមិនបាន៖ កំពុងប្រើក្នុង ', 'Cannot delete: used in ') + u.join(', ')];
    Storage.set(RK, regs().filter(r => r.code !== code));
    DataService.logAudit(L('លុប Register', 'Delete register'), code, '');
    return [];
  }

  /* ── Tariffs ── */
  const tariffs = () => get(TK, TAR_SEED);
  const tariff = code => tariffs().find(t => t.code === code) || null;
  const rateNow = (t, d) => { const r = (t.rates || []).filter(x => x.from <= (d || today())).sort((a, b) => b.from.localeCompare(a.from) || b.kwh - a.kwh); return r[0] || null; };
  const tarUsed = code => typeof GenReport === 'undefined' ? [] : GenReport.rows().filter(p => (p.tariffs || []).some(t => t.tariff === code)).map(p => p.name);
  function tarCheck(x, old) {
    const e = [], c = String(x.code || '').trim();
    if (!c) e.push(L('ត្រូវបញ្ចូលលេខកូដតារាងតម្លៃ', 'Tariff code is required'));
    else if (!/^[A-Za-z0-9\-]{2,15}$/.test(c)) e.push(L('លេខកូដមាន 2–15 តួ (អក្សរ លេខ ឬ -)', 'The code has 2–15 characters (letters, digits or -)'));
    else if (tariffs().some(t => t.code.toLowerCase() === c.toLowerCase() && t.code !== old)) e.push(L('លេខកូដនេះមានរួចហើយ', 'This code already exists'));
    if (old && c !== old && tarUsed(old).length) e.push(L('កែលេខកូដមិនបាន៖ រោងចក្រកំពុងប្រើ', 'The code cannot change: plants use it'));
    if (!String(x.name || '').trim()) e.push(L('ត្រូវបញ្ចូលឈ្មោះ', 'Name is required'));
    if (!USE.some(u => u.id === x.use)) e.push(L('ត្រូវជ្រើសប្រើសម្រាប់', 'Choose what it is used for'));
    if (!String(x.company || '').trim()) e.push(L('ត្រូវជ្រើសក្រុមហ៊ុន', 'Choose the company'));
    if (!CURR.includes(x.currency)) e.push(L('ត្រូវជ្រើសរូបិយប័ណ្ណ', 'Choose the currency'));
    if (!UNITS.includes(x.unit)) e.push(L('ត្រូវជ្រើសឯកតា', 'Choose the unit'));
    if (!CALC.some(c2 => c2.id === x.calc)) e.push(L('ត្រូវជ្រើសវិធីគណនា', 'Choose how it is calculated'));
    const rs = x.rates || [];
    if (!rs.length) e.push(L('ត្រូវមានតម្លៃយ៉ាងតិចមួយជួរ', 'At least one rate row is needed'));
    rs.forEach((r, i) => {
      const n = '#' + (i + 1) + ' ';
      if (!r.from) e.push(L('ជួរ ' + n + '៖ ត្រូវបញ្ចូលថ្ងៃចាប់ផ្តើម', 'Row ' + n + ': start date is required'));
      if (String(r.rate).trim() === '' || isNaN(+r.rate) || +r.rate < 0) e.push(L('ជួរ ' + n + '៖ តម្លៃត្រូវជាលេខមិនអវិជ្ជមាន', 'Row ' + n + ': the rate must be a number, not negative'));
      if (isNaN(+r.kwh) || +r.kwh < 0) e.push(L('ជួរ ' + n + '៖ ថាមពលចាប់ពី ត្រូវជាលេខមិនអវិជ្ជមាន', 'Row ' + n + ': “from energy” must be a number, not negative'));
    });
    const keys = rs.map(r => r.from + '|' + (+r.kwh || 0));
    if (new Set(keys).size !== keys.length) e.push(L('ជួរពីរមានថ្ងៃ និងថាមពលចាប់ពីដូចគ្នា', 'Two rows have the same date and “from energy”'));
    if (x.calc === 'flat' && rs.some(r => +r.kwh > 0)) e.push(L('តម្លៃថេរ៖ ថាមពលចាប់ពីត្រូវជា 0', 'Flat rate: “from energy” must be 0'));
    return e;
  }
  function tarSave(x, old) {
    const e = tarCheck(x, old); if (e.length) return e;
    const all = tariffs();
    const rec = { code: String(x.code).trim(), name: String(x.name).trim(), use: x.use, company: String(x.company).trim(), currency: x.currency, unit: x.unit, calc: x.calc,
      rates: x.rates.map(r => ({ from: r.from, kwh: +r.kwh || 0, rate: +r.rate })).sort((a, b) => a.from.localeCompare(b.from) || a.kwh - b.kwh) };
    const i = old ? all.findIndex(t => t.code === old) : -1;
    const before = i >= 0 ? all[i] : null;
    if (i >= 0) all[i] = rec; else all.push(rec);
    Storage.set(TK, all);
    const r = rateNow(rec);
    DataService.logAudit(before ? L('កែតារាងតម្លៃ', 'Edit tariff') : L('បន្ថែមតារាងតម្លៃ', 'Add tariff'), rec.code, rec.name + (r ? ' · ' + r.rate + ' ' + rec.currency + '/' + rec.unit : ''));
    return [];
  }
  function tarRemove(code) {
    const u = tarUsed(code);
    if (u.length) return [L('លុបមិនបាន៖ រោងចក្រកំពុងប្រើ (', 'Cannot delete: used by plants (') + u.slice(0, 3).join(', ') + (u.length > 3 ? '…' : '') + ')'];
    Storage.set(TK, tariffs().filter(t => t.code !== code));
    DataService.logAudit(L('លុបតារាងតម្លៃ', 'Delete tariff'), code, '');
    return [];
  }

  return { UNITS, DIRS, CURR, CALC, USE, regs, reg, regLabel, regUsed, regCheck, regSave, regRemove, tariffs, tariff, rateNow, tarUsed, tarCheck, tarSave, tarRemove };
})();
