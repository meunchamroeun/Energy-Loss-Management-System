'use strict';
/* ═══════════════════════════════════════════════════════════
   GenFormula — energy-out formula of each plant (Generation Department).
   Study: each plant has its own formula for energy out
   (Export − Import − Auxiliary − Wheeling); a formula is kept per plant with
   the date it starts (versions); every change is logged; energy can be negative.
   Real example from the Generation Department documents: Minutes of Meeting
   EDC – HPLSS2 (Lower Sesan 2, "LS.II" in the monthly report), 13 Oct 2021:
     E = A⁺ + B⁺ + C⁺ − A⁻ − B⁻ − C⁻, applicable from the September 2021 invoice;
   the earlier method agreed on 21 Jul 2020 did not include C⁻ (import from GS-Ratanakiri).
   ELMS has no approval step: a version takes effect on its start date.
   Prototype: kept in this browser (localStorage).
   ═══════════════════════════════════════════════════════════ */
const GenFormula = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = 'genfx_list';
  const TODAY = () => new Date().toISOString().slice(0, 10);
  const REGS = [
    { id: '2.8.0', km: 'Export (2.8.0)', en: 'Export (2.8.0)' },
    { id: '1.8.0', km: 'Import (1.8.0)', en: 'Import (1.8.0)' },
    { id: '3.8.0', km: 'Import varh (3.8.0)', en: 'Import varh (3.8.0)' },
    { id: '4.8.0', km: 'Export varh (4.8.0)', en: 'Export varh (4.8.0)' },
  ];
  const t = (name, sign, meter, reg, note) => ({ name, sign, meter, reg, note: note || '' });
  const SEED = [
    { pid: 'P20', from: '2020-07-21', ref: 'MoM EDC–HPLSS2 21-07-2020', reason: 'Method agreed with HPLSS2', by: 'Generation Dept',
      terms: [t('A⁺', '+', 'IP GS-Stung Treng', '2.8.0', 'Export HPLSS2 → GS-Stung Treng'), t('B⁺', '+', 'IP HPLSS2 · Line 35 kV', '2.8.0', 'Export by line 35 kV'),
        t('C⁺', '+', 'IP HPLSS2 · GS-Ratanakiri', '2.8.0', 'Export HPLSS2 → GS-Ratanakiri'), t('A⁻', '-', 'IP GS-Stung Treng', '1.8.0', 'Import GS-Stung Treng → HPLSS2'),
        t('B⁻', '-', 'IP HPLSS2 · Line 35 kV', '1.8.0', 'Import by line 35 kV')] },
    { pid: 'P20', from: '2021-09-01', ref: 'MoM EDC–HPLSS2 13-10-2021', reason: 'Add import from GS-Ratanakiri (C⁻), from the September 2021 invoice', by: 'Generation Dept',
      terms: [t('A⁺', '+', 'IP GS-Stung Treng', '2.8.0', 'Export HPLSS2 → GS-Stung Treng'), t('B⁺', '+', 'IP HPLSS2 · Line 35 kV', '2.8.0', 'Export by line 35 kV'),
        t('C⁺', '+', 'IP HPLSS2 · GS-Ratanakiri', '2.8.0', 'Export HPLSS2 → GS-Ratanakiri'), t('A⁻', '-', 'IP GS-Stung Treng', '1.8.0', 'Import GS-Stung Treng → HPLSS2'),
        t('B⁻', '-', 'IP HPLSS2 · Line 35 kV', '1.8.0', 'Import by line 35 kV'), t('C⁻', '-', 'IP HPLSS2 · GS-Ratanakiri', '1.8.0', 'Import GS-Ratanakiri → HPLSS2')] },
    { pid: 'P18', from: '2015-01-15', ref: 'PPA', reason: 'Sample', by: 'Generation Dept', sample: true,
      terms: [t('Export', '+', 'LSCR-M1', '2.8.0'), t('Import', '-', 'LSCR-M1', '1.8.0'), t('Auxiliary', '-', 'LSCR-AUX', '1.8.0')] },
    { pid: 'P27', from: '2016-07-01', ref: 'PPA', reason: 'Sample', by: 'Generation Dept', sample: true,
      terms: [t('Export', '+', 'CEL2-M1', '2.8.0'), t('Import', '-', 'CEL2-M1', '1.8.0'), t('Auxiliary', '-', 'CEL2-AUX', '1.8.0')] },
    { pid: 'P43', from: '2026-06-15', ref: 'PPA', reason: 'Sample', by: 'Generation Dept', sample: true,
      terms: [t('Export', '+', 'TSG-M1', '2.8.0'), t('Import', '-', 'TSG-M1', '1.8.0')] },
  ];
  function all() {
    let v = Storage.get(KEY);
    if (!v) { v = SEED.map((s, i) => Object.assign({ id: 'F' + (i + 1), at: s.from + ' 08:00' }, s)); Storage.set(KEY, v); }
    return v;
  }
  const save = v => Storage.set(KEY, v);
  const versions = pid => all().filter(f => f.pid === pid).sort((a, b) => a.from.localeCompare(b.from)).map((f, i) => Object.assign({}, f, { ver: 'v' + (i + 1) }));
  /* version in force on a date (default: today) */
  const current = (pid, d) => { d = d || TODAY(); const vs = versions(pid).filter(f => f.from <= d); return vs[vs.length - 1] || null; };
  function state(f) {
    const c = current(f.pid);
    return f.from > TODAY() ? 'future' : c && c.id === f.id ? 'current' : 'old';
  }
  const find = id => { const f = all().find(x => x.id === id); return f ? versions(f.pid).find(x => x.id === id) : null; };
  const expr = terms => terms.map((x, i) => (i === 0 ? (x.sign === '-' ? '− ' : '') : (x.sign === '-' ? ' − ' : ' + ')) + (x.name || '?')).join('');
  const calc = (terms, vals) => terms.reduce((s, x, i) => s + (x.sign === '-' ? -1 : 1) * (+vals[i] || 0), 0);

  function check(pid, x, id) {
    const e = [];
    const vs = versions(pid).filter(f => f.id !== id);
    if (!x.from || !/^\d{4}-\d{2}-\d{2}$/.test(x.from)) e.push(L('ត្រូវបញ្ចូលថ្ងៃចូលជាធរមាន', 'Start date is required'));
    else {
      if (vs.some(f => f.from === x.from)) e.push(L('មានកំណែមួយទៀតចាប់ផ្តើមថ្ងៃដដែលរួចហើយ', 'Another version already starts on that date'));
      const c = current(pid);
      if (!id && c && x.from <= c.from) e.push(L('ថ្ងៃចូលជាធរមានត្រូវក្រោយកំណែបច្ចុប្បន្ន (' + c.from + ')', 'The start date must be after the current version (' + c.from + ')'));
      if (id && x.from <= TODAY()) e.push(L('កែបានតែកំណែដែលមិនទាន់ចូលជាធរមាន៖ ថ្ងៃត្រូវក្រោយថ្ងៃនេះ', 'Only a version not yet in force can be edited: the date must be after today'));
    }
    if (!String(x.ref || '').trim()) e.push(L('ត្រូវបញ្ចូលឯកសារយោង (កិច្ចសន្យា ឬកំណត់ហេតុអង្គប្រជុំ)', 'Reference is required (agreement or minutes of meeting)'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'Reason is required'));
    const T = x.terms || [];
    if (!T.length) e.push(L('ត្រូវមានធាតុយ៉ាងតិចមួយ', 'At least one term is needed'));
    if (T.length && !T.some(y => y.sign === '+')) e.push(L('ត្រូវមានធាតុ «+» យ៉ាងតិចមួយ (ថាមពលចេញ)', 'At least one “+” term is needed (energy out)'));
    T.forEach((y, i) => {
      const n = '#' + (i + 1);
      if (!String(y.name || '').trim()) e.push(L('ធាតុ ' + n + '៖ ត្រូវមានឈ្មោះ', 'Term ' + n + ': a name is needed'));
      if (!String(y.meter || '').trim()) e.push(L('ធាតុ ' + n + '៖ ត្រូវមាននាឡិកាស្ទង់ (ប្រភពទិន្នន័យ)', 'Term ' + n + ': a meter (data source) is needed'));
      if (!GenConf.reg(y.reg)) e.push(L('ធាតុ ' + n + '៖ ត្រូវជ្រើស Register', 'Term ' + n + ': choose a register'));
    });
    const sig = terms => terms.map(y => y.sign + String(y.name || '').trim() + '@' + String(y.meter || '').trim() + '|' + y.reg).join(';');
    const prevV = vs.filter(f => !x.from || f.from < x.from).pop();
    if (T.length && prevV && sig(prevV.terms) === sig(T)) e.push(L('ធាតុដូចកំណែមុន (' + prevV.from + ') ទាំងស្រុង៖ កែធាតុយ៉ាងតិចមួយ', 'The terms are the same as the previous version (' + prevV.from + '): change at least one term'));
    const names = T.map(y => String(y.name || '').trim()).filter(Boolean);
    if (new Set(names).size !== names.length) e.push(L('ឈ្មោះធាតុមិនអាចស្ទួន', 'Term names must be unique'));
    const ch = T.map(y => String(y.meter || '').trim() + '|' + y.reg);
    if (new Set(ch).size !== ch.length) e.push(L('នាឡិកាស្ទង់ និង Register ដូចគ្នាប្រើពីរដង', 'The same meter and register is used twice'));
    return e;
  }
  const clean = x => ({ from: x.from, ref: String(x.ref).trim(), reason: String(x.reason).trim(),
    terms: x.terms.map(y => ({ name: String(y.name).trim(), sign: y.sign === '-' ? '-' : '+', meter: String(y.meter).trim(), reg: y.reg, note: String(y.note || '').trim() })) });
  const who = () => (AuthService.getUser() || {}).name || '—';
  const stamp = () => new Date().toISOString().replace('T', ' ').slice(0, 16);
  const pname = pid => { const p = GenReport.find(pid); return p ? p.name : pid; };
  function add(pid, x) {
    const e = check(pid, x, null); if (e.length) return e;
    const f = Object.assign({ id: 'F' + Date.now().toString(36), pid, by: who(), at: stamp() }, clean(x));
    save(all().concat(f));
    DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), pname(pid), L('ថាមពលចេញ', 'Energy out') + ' = ' + expr(f.terms) + ' · ' + L('ចាប់ពី', 'from') + ' ' + f.from + ' · ' + f.ref + ' · ' + f.reason, 'gen');
    return [];
  }
  function edit(id, x) {
    const old = find(id); if (!old) return [L('រកមិនឃើញ', 'Not found')];
    if (state(old) !== 'future') return [L('កំណែដែលចូលជាធរមានរួច មិនអាចកែបាន៖ បង្កើតកំណែថ្មី', 'A version already in force cannot be edited: create a new version')];
    const e = check(old.pid, x, id); if (e.length) return e;
    const v = all(), i = v.findIndex(f => f.id === id);
    v[i] = Object.assign({}, v[i], clean(x), { by: who(), at: stamp() });
    save(v);
    DataService.logAudit(L('កែកំណែរូបមន្ត', 'Edit formula version'), pname(old.pid) + ' ' + old.ver, L('ថាមពលចេញ', 'Energy out') + ' = ' + expr(old.terms) + ' (' + old.from + ') → ' + expr(v[i].terms) + ' (' + v[i].from + ') · ' + v[i].reason, 'gen');
    return [];
  }
  function remove(id, reason) {
    const old = find(id); if (!old) return [L('រកមិនឃើញ', 'Not found')];
    if (state(old) !== 'future') return [L('កំណែដែលចូលជាធរមានរួច មិនអាចលុបបាន', 'A version already in force cannot be deleted')];
    save(all().filter(f => f.id !== id));
    DataService.logAudit(L('លុបកំណែរូបមន្ត', 'Delete formula version'), pname(old.pid) + ' ' + old.ver, L('ថាមពលចេញ', 'Energy out') + ' = ' + expr(old.terms) + ' (' + old.from + ') · ' + reason, 'gen');
    return [];
  }
  /* what changed against the version before it */
  function diff(pid, id) {
    const vs = versions(pid), i = vs.findIndex(f => f.id === id);
    if (i <= 0) return null;
    const k = y => y.sign + y.name + '@' + y.meter + '|' + y.reg, a = vs[i - 1].terms.map(k), b = vs[i].terms.map(k);
    return { add: vs[i].terms.filter(y => !a.includes(k(y))), del: vs[i - 1].terms.filter(y => !b.includes(k(y))) };
  }
  return { diff, REGS, versions, current, state, find, expr, calc, check, add, edit, remove, TODAY };
})();
