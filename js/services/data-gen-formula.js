'use strict';
/* ═══════════════════════════════════════════════════════════
   GenFormula — energy-out formulas of the Generation Department.
   Formulas are set up once in System Configuration › Formulas (a list of
   formulas, each with versions and start dates). A plant chooses the formula
   it uses in the plant form; one formula can be used by many plants.
   Terms: name, sign (+ / −), metering point and register (e.g. 2.8.0).
   Real example from the Generation Department documents: Minutes of Meeting
   EDC – HPLSS2 (Lower Sesan 2, "LS.II"), 13 Oct 2021:
     Energy out = A⁺ + B⁺ + C⁺ − A⁻ − B⁻ − C⁻, from the September 2021 invoice;
   the method agreed on 21 Jul 2020 did not include C⁻ (import from GS-Ratanakiri).
   No approval step: a version takes effect on its start date; every change is logged.
   Prototype: kept in this browser (localStorage).
   ═══════════════════════════════════════════════════════════ */
const GenFormula = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = 'genfx_lib', USE = 'genfx_use';
  const TODAY = () => new Date().toISOString().slice(0, 10);
  const REGS = [
    { id: '2.8.0', km: 'Export (2.8.0)', en: 'Export (2.8.0)' },
    { id: '1.8.0', km: 'Import (1.8.0)', en: 'Import (1.8.0)' },
    { id: '3.8.0', km: 'Import varh (3.8.0)', en: 'Import varh (3.8.0)' },
    { id: '4.8.0', km: 'Export varh (4.8.0)', en: 'Export varh (4.8.0)' },
  ];
  /* a term reads a metering point of the plant: its type (the same list as the plant form) and, when the plant has
     several lines of that type, the line name typed in the plant form (for example “IP GS-Stung Treng”) */
  const POINTS = GenMeter.POINTS;
  const OLD = { Main: ['line_out', ''], Auxiliary: ['aux', ''], Wheeling: ['wheeling', ''], 'IP GS-Stung Treng': ['line_out', 'IP GS-Stung Treng'], 'IP Line 35 kV': ['line_out', 'IP Line 35 kV'], 'IP GS-Ratanakiri': ['line_out', 'IP GS-Ratanakiri'] };
  const pointLabel = (id, line) => GenMeter.pointName(id, line || '');
  const t = (name, sign, meter, reg) => { const o = OLD[meter] || [meter, '']; return { name, sign, meter: o[0], line: o[1], reg }; };
  const SEED = [
    { id: 'FX-01', name: 'Export − Import − Auxiliary', versions: [
      { from: '2015-01-01', ref: '—', reason: 'Sample', terms: [t('Export', '+', 'Main', '2.8.0'), t('Import', '-', 'Main', '1.8.0'), t('Auxiliary', '-', 'Auxiliary', '1.8.0')] }], sample: true },
    { id: 'FX-02', name: 'Export − Import', versions: [
      { from: '2015-01-01', ref: '—', reason: 'Sample', terms: [t('Export', '+', 'Main', '2.8.0'), t('Import', '-', 'Main', '1.8.0')] }], sample: true },
    { id: 'FX-03', name: 'Export − Import − Auxiliary − Wheeling', versions: [
      { from: '2018-12-20', ref: '—', reason: 'Sample', terms: [t('Export', '+', 'Main', '2.8.0'), t('Import', '-', 'Main', '1.8.0'), t('Auxiliary', '-', 'Auxiliary', '1.8.0')] },
      { from: '2021-10-13', ref: 'Minutes 13 Oct 2021', reason: 'Sample · wheeling added', terms: [t('Export', '+', 'Main', '2.8.0'), t('Import', '-', 'Main', '1.8.0'), t('Auxiliary', '-', 'Auxiliary', '1.8.0'), t('Wheeling', '-', 'Wheeling', '2.8.0')] }], sample: true },
    { id: 'FX-04', name: 'LS.II · A⁺ + B⁺ + C⁺ − A⁻ − B⁻ − C⁻', versions: [
      { from: '2020-07-21', ref: 'MoM EDC–HPLSS2 21-07-2020', reason: 'Method agreed with HPLSS2',
        terms: [t('A⁺', '+', 'IP GS-Stung Treng', '2.8.0'), t('B⁺', '+', 'IP Line 35 kV', '2.8.0'), t('C⁺', '+', 'IP GS-Ratanakiri', '2.8.0'), t('A⁻', '-', 'IP GS-Stung Treng', '1.8.0'), t('B⁻', '-', 'IP Line 35 kV', '1.8.0')] },
      { from: '2021-09-01', ref: 'MoM EDC–HPLSS2 13-10-2021', reason: 'Add import from GS-Ratanakiri (C⁻), from the September 2021 invoice',
        terms: [t('A⁺', '+', 'IP GS-Stung Treng', '2.8.0'), t('B⁺', '+', 'IP Line 35 kV', '2.8.0'), t('C⁺', '+', 'IP GS-Ratanakiri', '2.8.0'), t('A⁻', '-', 'IP GS-Stung Treng', '1.8.0'), t('B⁻', '-', 'IP Line 35 kV', '1.8.0'), t('C⁻', '-', 'IP GS-Ratanakiri', '1.8.0')] }] },
  ];
  const SEED_USE = { P20: 'FX-04' };
  // Retire only exact default examples. Keep any edited versions and custom assignments.
  const isExample = f => {
    const seed = SEED.find(x => x.sample && x.id === f.id);
    return seed && f.sample && f.name === seed.name && f.versions.length === seed.versions.length &&
      seed.versions.every((v, i) => Object.keys(v).every(k => JSON.stringify(v[k]) === JSON.stringify(f.versions[i][k])));
  };
  function archiveExamples() {
    const saved = Storage.get(KEY), links = Storage.get(USE);
    if (Storage.get('genfx_aligned_20261213')) return;
    const examples = (saved || SEED).filter(isExample);
    const demo = { P18: 'FX-01', P27: 'FX-01', P43: 'FX-02' };
    const retire = examples.filter(f => !Object.entries(links || {}).some(([id, fx]) => fx === f.id && demo[id] !== fx));
    if ((saved || links) && retire.length) {
      const key = 'genfx_backup_20261213';
      if (!Storage.get(key) && !Storage.set(key, { saved, links })) return;
      if (links && !Storage.set(USE, Object.fromEntries(Object.entries(links).filter(([, fx]) => !retire.some(f => f.id === fx))))) return;
      if (saved && !Storage.set(KEY, saved.filter(f => !retire.includes(f)))) return;
    }
    Storage.set('genfx_aligned_20261213', 1);
  }

  function lib() {
    archiveExamples();
    let v = Storage.get(KEY);
    if (!v) {
      v = SEED.filter(f => !f.sample).map(f => Object.assign({}, f, { versions: f.versions.map((x, i) => Object.assign({ id: f.id + '-v' + (i + 1), by: 'Generation Dept', at: x.from + ' 08:00' }, x)) }));
      Storage.set(KEY, v);
    }
    let ch = false;   /* libraries saved before the line name: map the old point names */
    v.forEach(f => f.versions.forEach(x => (x.terms || []).forEach(y => { if (OLD[y.meter]) { const o = OLD[y.meter]; y.meter = o[0]; y.line = o[1]; ch = true; } })));
    if (ch) Storage.set(KEY, v);
    return v;
  }
  const saveLib = v => Storage.set(KEY, v);
  const uses = () => { archiveExamples(); return Storage.get(USE) || Object.assign({}, SEED_USE); };
  const saveUse = u => Storage.set(USE, u);

  const get = fxId => lib().find(f => f.id === fxId) || null;
  const fxVersions = fxId => { const f = get(fxId); return f ? f.versions.slice().sort((a, b) => a.from.localeCompare(b.from)).map((x, i) => Object.assign({}, x, { ver: 'v' + (i + 1), fx: fxId })) : []; };
  const fxCurrent = (fxId, d) => { d = d || TODAY(); const vs = fxVersions(fxId).filter(x => x.from <= d); return vs[vs.length - 1] || null; };
  const state = v => { const c = fxCurrent(v.fx); return v.from > TODAY() ? 'future' : c && c.id === v.id ? 'current' : 'old'; };
  const usedBy = fxId => Object.keys(uses()).filter(pid => uses()[pid] === fxId);
  const useOf = pid => uses()[pid] || '';

  /* per plant (for the pages that ask about a plant) */
  const versions = pid => useOf(pid) ? fxVersions(useOf(pid)) : [];
  const current = (pid, d) => useOf(pid) ? fxCurrent(useOf(pid), d) : null;

  const expr = terms => terms.map((x, i) => (i === 0 ? (x.sign === '-' ? '− ' : '') : (x.sign === '-' ? ' − ' : ' + ')) + (x.name || '?')).join('');
  const calc = (terms, vals) => terms.reduce((s, x, i) => s + (x.sign === '-' ? -1 : 1) * (+vals[i] || 0), 0);
  const who = () => (AuthService.getUser() || {}).name || '—';
  const stamp = () => new Date().toISOString().replace('T', ' ').slice(0, 16);
  const EQ = () => L('ថាមពលចេញ', 'Energy out') + ' = ';

  function checkTerms(T) {
    const e = [];
    if (!T.length) e.push(L('ត្រូវមានធាតុយ៉ាងតិចមួយ', 'At least one term is needed'));
    if (T.length && !T.some(y => y.sign === '+')) e.push(L('ត្រូវមានធាតុ «+» យ៉ាងតិចមួយ', 'At least one “+” term is needed'));
    T.forEach((y, i) => {
      const n = '#' + (i + 1);
      if (!String(y.name || '').trim()) e.push(L('ធាតុ ' + n + '៖ ត្រូវមានឈ្មោះ', 'Term ' + n + ': a name is needed'));
      if (!String(y.meter || '').trim()) e.push(L('ធាតុ ' + n + '៖ ត្រូវជ្រើសខ្សែបណ្តាញ', 'Term ' + n + ': choose the metering point type'));
      if (!y.reg) e.push(L('ធាតុ ' + n + '៖ ត្រូវជ្រើស Register', 'Term ' + n + ': choose a register'));
    });
    const names = T.map(y => String(y.name || '').trim()).filter(Boolean);
    if (new Set(names).size !== names.length) e.push(L('ឈ្មោះធាតុមិនអាចស្ទួន', 'Term names must be unique'));
    const ch = T.map(y => y.meter + '|' + String(y.line || '').trim() + '|' + y.reg);
    if (new Set(ch).size !== ch.length) e.push(L('ខ្សែបណ្តាញ និង Register ដូចគ្នាប្រើពីរដង', 'The same metering point and register is used twice'));
    return e;
  }
  function checkVersion(fxId, x, vid) {
    const e = [];
    const vs = fxVersions(fxId).filter(v => v.id !== vid);
    if (!x.from || !/^\d{4}-\d{2}-\d{2}$/.test(x.from)) e.push(L('ត្រូវបញ្ចូលថ្ងៃចូលជាធរមាន', 'Start date is required'));
    else if (vs.some(v => v.from === x.from)) e.push(L('មានកំណែមួយទៀតចាប់ផ្តើមថ្ងៃដដែលរួចហើយ', 'Another version already starts on that date'));
    if (!String(x.ref || '').trim()) e.push(L('ត្រូវបញ្ចូលឯកសារយោង', 'Reference is required'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'Reason is required'));
    return e.concat(checkTerms(x.terms || []));
  }
  const cleanTerms = T => T.map(y => ({ name: String(y.name).trim(), sign: y.sign === '-' ? '-' : '+', meter: y.meter, line: String(y.line || '').trim(), reg: y.reg }));
  const cleanVer = x => ({ from: x.from, ref: String(x.ref).trim(), reason: String(x.reason).trim(), terms: cleanTerms(x.terms) });

  /* new formula with its first version */
  function addFormula(x) {
    const e = [];
    const name = String(x.name || '').trim();
    if (!name) e.push(L('ត្រូវបញ្ចូលឈ្មោះរូបមន្ត', 'Formula name is required'));
    else if (lib().some(f => f.name.toLowerCase() === name.toLowerCase())) e.push(L('ឈ្មោះរូបមន្តនេះមានរួចហើយ', 'This formula name already exists'));
    const e2 = e.concat(checkVersion(null, x, null)); if (e2.length) return { errors: e2 };
    const v = lib(), n = v.reduce((m, f) => Math.max(m, +String(f.id).replace(/\D/g, '') || 0), 0) + 1;
    const id = 'FX-' + String(n).padStart(2, '0');
    v.push({ id, name, versions: [Object.assign({ id: id + '-v1', by: who(), at: stamp() }, cleanVer(x))] });
    saveLib(v);
    DataService.logAudit(L('បង្កើតរូបមន្ត', 'New formula'), name, EQ() + expr(x.terms) + ' · ' + L('ចាប់ពី', 'from') + ' ' + x.from, 'gen');
    return { errors: [], id };
  }
  function addVersion(fxId, x) {
    const e = checkVersion(fxId, x, null);
    const c = fxCurrent(fxId);
    if (!e.length && c && x.from <= c.from) e.push(L('ថ្ងៃចូលជាធរមានត្រូវក្រោយកំណែបច្ចុប្បន្ន (' + c.from + ')', 'The start date must be after the version in force (' + c.from + ')'));
    if (e.length) return e;
    const v = lib(), f = v.find(y => y.id === fxId);
    f.versions.push(Object.assign({ id: fxId + '-v' + Date.now().toString(36), by: who(), at: stamp() }, cleanVer(x)));
    saveLib(v);
    DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), f.name, EQ() + expr(x.terms) + ' · ' + L('ចាប់ពី', 'from') + ' ' + x.from + ' · ' + x.reason, 'gen');
    return [];
  }
  /* change a version that has not started yet (a version in force is changed by adding a new version) */
  function editVersion(fxId, vid, x) {
    const old = fxVersions(fxId).find(v => v.id === vid); if (!old) return [L('រកមិនឃើញ', 'Not found')];
    if (state(old) !== 'future') return [L('កំណែនេះចូលជាធរមានរួចហើយ៖ ការកែប្រែត្រូវរក្សាទុកជាកំណែថ្មី', 'This version is already in force: save the change as a new version')];
    const e = checkVersion(fxId, x, vid);
    if (!e.length && x.from <= TODAY()) e.push(L('ថ្ងៃចូលជាធរមានត្រូវក្រោយថ្ងៃនេះ', 'The start date must be after today'));
    if (e.length) return e;
    const v = lib(), f = v.find(y => y.id === fxId), i = f.versions.findIndex(y => y.id === vid);
    f.versions[i] = Object.assign({}, f.versions[i], cleanVer(x), { by: who(), at: stamp() });
    saveLib(v);
    DataService.logAudit(L('កែប្រែកំណែរូបមន្ត', 'Formula version changed'), f.name + ' ' + old.ver, EQ() + expr(old.terms) + ' → ' + expr(x.terms), 'gen');
    return [];
  }
  function rename(fxId, name) {
    name = String(name || '').trim();
    if (!name) return [L('ត្រូវបញ្ចូលឈ្មោះរូបមន្ត', 'Formula name is required')];
    if (lib().some(f => f.id !== fxId && f.name.toLowerCase() === name.toLowerCase())) return [L('ឈ្មោះរូបមន្តនេះមានរួចហើយ', 'This formula name already exists')];
    const v = lib(), f = v.find(y => y.id === fxId), old = f.name; if (old === name) return [];
    f.name = name; saveLib(v);
    DataService.logAudit(L('កែប្រែឈ្មោះរូបមន្ត', 'Formula renamed'), old, old + ' → ' + name, 'gen');
    return [];
  }
  /* plant form: the formula a plant uses */
  function setUse(pid, fxId, pname) {
    const u = uses(), old = u[pid] || '';
    if (old === (fxId || '')) return;
    if (fxId) u[pid] = fxId; else delete u[pid];
    saveUse(u);
    DataService.logAudit(L('ជ្រើសរូបមន្តរោងចក្រ', 'Plant formula chosen'), pname || pid, (old ? (get(old) || {}).name + ' → ' : '') + ((get(fxId) || {}).name || '—'), 'gen');
  }
  function diff(fxId, vid) {
    const vs = fxVersions(fxId), i = vs.findIndex(v => v.id === vid);
    if (i <= 0) return null;
    const k = y => y.sign + y.name + '@' + y.meter + '|' + (y.line || '') + '|' + y.reg, a = vs[i - 1].terms.map(k), b = vs[i].terms.map(k);
    return { add: vs[i].terms.filter(y => !a.includes(k(y))), del: vs[i - 1].terms.filter(y => !b.includes(k(y))) };
  }
  return { REGS, POINTS, pointLabel, TODAY, lib, get, fxVersions, fxCurrent, state, usedBy, useOf, versions, current, expr, calc,
    addFormula, addVersion, editVersion, rename, setUse, diff, checkTerms };
})();
