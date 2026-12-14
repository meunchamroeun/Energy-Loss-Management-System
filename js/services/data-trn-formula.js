'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnFormula — loss formulas of the Transmission Department, set up like
   the Generation formulas (System Configuration › Formulas): a list of
   formulas, each with versions and start dates, and the GS that use it.
   The Transmission Dept asked to edit the network formulas when the network
   changes (mobile TR, T-connection, a line moved to a new GS) — minutes 18-11-2026.
   A formula = terms read at the bays of a GS: name, sign (+ / −), bay type
   (the bay types of the master data), optional bay name, register, and
   whether the term is in the base (the divisor of the %).
     Loss (kWh) = Σ ± terms        Loss % = Loss ÷ Σ base terms × 100
   From «Concept of Energy Loss Calculation-V4»: line, busbar, transformer and
   MV loss (busbar and transformer are the two parts of the HV level). A default formula of a level is used by every GS that has no other
   formula of that level; a GS can be given another formula (for example a mobile GS).
   No approval step: a version takes effect on its start date; every change is logged.
   Prototype: kept in this browser (localStorage).
   ═══════════════════════════════════════════════════════════ */
const TrnFormula = (() => {
  const L = (km, en) => i18n.L(km, en);
  const KEY = 'trnfx_lib', USE = 'trnfx_use';
  const TODAY = () => new Date().toISOString().slice(0, 10);
  /* the levels with formulas read at the bays (total and 22 kV import are sums of these, see TrnConf) */
  const LEVELS = [
    { id: 'line', km: 'Line Loss 230 & 115 kV',              en: 'Line loss 230 & 115 kV' },
    { id: 'busbar', km: 'HV Loss · Bus Bar',                 en: 'HV loss · busbar' },
    { id: 'tr',     km: 'HV Loss · ត្រង់ស្វូ',               en: 'HV loss · transformer' },
    { id: 'mv',   km: 'MV Loss ដល់ Outgoing 22 kV',          en: 'MV loss up to outgoing 22 kV' },
  ];
  /* the rule of every Transmission loss sheet: Loss = Σ energy in − Σ energy out, Loss % = Loss ÷ Σ energy in
     («a,TR.230,115 & 22 kV»: 3 = 1 − 2, 4 = 3 ÷ 1; line: (Sending − Receiving) ÷ Sending; MV: (Incoming + Import 22 kV − Outgoing − Aux) ÷ (Incoming + Import 22 kV)).
     So the “+” terms are the energy in and also the divisor. Each level reads only its own bay types.
     Reverse power flow (minutes 18-11-2026): solar on 22 kV pushes energy back up through the transformer into the
     115/230 kV network; it counts as supply. So a bay may also be read on the other side with its other register
     (rin / rout): e.g. the Incoming Export 2.8.0 is energy in of the transformer. */
  const RULES = {
    line:   { in: ['line_out', 'import'], out: ['line_in'], rin: [], rout: [], km: 'Loss = ថាមពលផ្ញើ − ថាមពលទទួល · % = Loss ÷ ថាមពលផ្ញើ', en: 'Loss = sent − received · % = loss ÷ sent', doc: '2. Report Line Loss 2026' },
    busbar: { in: ['line_in', 'import', 'solar', 'bess'], out: ['line_out', 'tr', 'customer', 'bess'], rin: ['tr'], rout: [], km: 'Loss = ΣImport − ΣExport ក្នុង Bus Bar · % = Loss ÷ ΣImport', en: 'Loss = Σimport − Σexport of the busbar · % = loss ÷ Σimport', doc: 'Concept of Energy Loss Calculation-V4' },
    tr:     { in: ['tr'], out: ['incoming'], rin: ['incoming'], rout: ['tr'], km: 'Loss = Import (ខាង HV) − Export (Incoming) · % = Loss ÷ Import', en: 'Loss = import (HV side) − export (incoming) · % = loss ÷ import', doc: 'a,TR.230,115 & 22 kV 2026' },
    mv:     { in: ['incoming', 'solar', 'bess'], out: ['feeder', 'aux', 'customer'], rin: [], rout: ['incoming'], km: 'Loss = Incoming + Import 22 kV − Outgoing − Aux · % = Loss ÷ (Incoming + Import 22 kV)', en: 'Loss = incoming + 22 kV import − outgoing − aux · % = loss ÷ (incoming + 22 kV import)', doc: 'Concept of Energy Loss Calculation-V4' },
  };
  /* loss is in kWh: only the kWh codes of the reading-code list (1.8.0 Import, 2.8.0 Export, and any kWh code added later) */
  const REGS = () => typeof GenConf !== 'undefined' ? GenConf.regs().filter(r => r.unit === 'kWh').map(r => r.code) : ['1.8.0', '2.8.0'];
  const pointsFor = (level, sign) => { const r = RULES[level]; return r ? (sign === '-' ? r.out.concat(r.rout) : r.in.concat(r.rin)) : []; };
  /* a term read on the reverse side of its bay (reverse power flow) */
  const isRev = (level, y) => { const r = RULES[level]; return !!r && (y.sign === '-' ? !r.out.includes(y.point) && r.rout.includes(y.point) : !r.in.includes(y.point) && r.rin.includes(y.point)); };
  const levelName = id => { const l = LEVELS.find(x => x.id === id); return l ? L(l.km, l.en) : (id || '—'); };
  const POINTS = () => (typeof TrnSite !== 'undefined' ? TrnSite.KINDS : []);
  const pointLabel = (id, bay) => { const k = POINTS().find(p => p.id === id); return (k ? L(k.km, k.en) : (id || '—')) + (bay ? ' · ' + bay : ''); };
  const t = (name, sign, point, reg, base) => ({ name, sign, point, bay: '', reg, base: !!base });
  const SEED = [
    { id: 'FT-01', name: 'Line Loss · (Sending − Receiving) ÷ Sending', level: 'line', def: true, versions: [
      { from: '2025-04-01', ref: 'Concept of Energy Loss Calculation-V4', reason: L('តាមឯកសារ', 'From the document'),
        terms: [t('Sending', '+', 'line_out', '2.8.0', true), t('Receiving', '-', 'line_in', '1.8.0')] }] },
    { id: 'FT-02', name: 'Bus Bar · (ΣImport − ΣExport) ÷ ΣImport', level: 'busbar', def: true, versions: [
      { from: '2025-04-01', ref: 'Concept of Energy Loss Calculation-V4', reason: L('តាមឯកសារ', 'From the document'),
        terms: [t('Line in', '+', 'line_in', '1.8.0', true), t('Solar in', '+', 'solar', '1.8.0', true), t('TR reverse', '+', 'tr', '1.8.0', true), t('Line out', '-', 'line_out', '2.8.0'), t('TR HV', '-', 'tr', '2.8.0')] }] },
    { id: 'FT-03', name: 'Transformer · (TR HV − Incoming) ÷ TR HV', level: 'tr', def: true, versions: [
      { from: '2025-04-01', ref: 'Concept of Energy Loss Calculation-V4', reason: L('តាមឯកសារ', 'From the document'),
        terms: [t('TR HV', '+', 'tr', '2.8.0', true), t('Incoming reverse', '+', 'incoming', '2.8.0', true), t('Incoming', '-', 'incoming', '1.8.0'), t('TR HV reverse', '-', 'tr', '1.8.0')] }] },
    { id: 'FT-04', name: 'MV · (Incoming + Import 22 kV − Outgoing − Aux) ÷ (Incoming + Import 22 kV)', level: 'mv', def: true, versions: [
      { from: '2025-04-01', ref: 'Concept of Energy Loss Calculation-V4', reason: L('តាមឯកសារ', 'From the document'),
        terms: [t('Incoming', '+', 'incoming', '1.8.0', true), t('Import 22 kV', '+', 'solar', '1.8.0', true), t('Outgoing', '-', 'feeder', '2.8.0'), t('Aux', '-', 'aux', '2.8.0'), t('Incoming reverse', '-', 'incoming', '2.8.0')] }] },
  ];

  function lib() {
    let v = Storage.get(KEY);
    if (!v) {
      v = SEED.map(f => Object.assign({}, f, { versions: f.versions.map((x, i) => Object.assign({ id: f.id + '-v' + (i + 1), by: 'Transmission Dept', at: x.from + ' 08:00' }, x)) }));
      Storage.set(KEY, v);
    }
    /* libraries saved before reverse power flow: the untouched first version of a default formula takes the new terms */
    if (!Storage.get('trnfx_rev_20261213')) {
      SEED.forEach(sd => { const f = v.find(x => x.id === sd.id), v1 = f && f.versions.find(x => x.id === sd.id + '-v1');
        if (v1 && v1.by === 'Transmission Dept') v1.terms = sd.versions[0].terms.map(y => Object.assign({}, y)); });
      Storage.set(KEY, v); Storage.set('trnfx_rev_20261213', 1);
    }
    return v;
  }
  const saveLib = v => Storage.set(KEY, v);
  const uses = () => Storage.get(USE) || {};          /* { siteId: { level: fxId } } */
  const saveUse = u => Storage.set(USE, u);

  const get = fxId => lib().find(f => f.id === fxId) || null;
  const fxVersions = fxId => { const f = get(fxId); return f ? f.versions.slice().sort((a, b) => a.from.localeCompare(b.from)).map((x, i) => Object.assign({}, x, { ver: 'v' + (i + 1), fx: fxId })) : []; };
  const fxCurrent = (fxId, d) => { d = d || TODAY(); const vs = fxVersions(fxId).filter(x => x.from <= d); return vs[vs.length - 1] || null; };
  const state = v => { const c = fxCurrent(v.fx); return v.from > TODAY() ? 'future' : c && c.id === v.id ? 'current' : 'old'; };
  const gsList = () => typeof TrnSite !== 'undefined' ? TrnSite.sites().filter(s => ['gs', 'gs_cust', 'mobile'].includes(s.type)) : [];
  /* the formula of a level at a GS: its own choice, else the default of that level */
  const defOf = level => lib().find(f => f.level === level && f.def) || null;
  const useOf = (siteId, level) => ((uses()[siteId] || {})[level]) || (defOf(level) || {}).id || '';
  const own = fxId => Object.keys(uses()).filter(sid => Object.values(uses()[sid]).includes(fxId));
  const usedBy = fxId => { const f = get(fxId); if (!f) return [];
    return f.def ? gsList().filter(s => !(uses()[s.id] || {})[f.level]).map(s => s.id) : own(fxId); };

  const expr = terms => terms.map((x, i) => (i === 0 ? (x.sign === '-' ? '− ' : '') : (x.sign === '-' ? ' − ' : ' + ')) + (x.name || '?')).join('');
  const baseExpr = terms => { const b = terms.filter(x => x.sign !== '-'); return b.length > 1 ? '(' + expr(b.map(x => Object.assign({}, x, { sign: '+' }))) + ')' : b.length ? b[0].name : '?'; };
  const full = terms => '(' + expr(terms) + ') ÷ ' + baseExpr(terms);
  const who = () => (AuthService.getUser() || {}).name || '—';
  const stamp = () => new Date().toISOString().replace('T', ' ').slice(0, 16);

  function checkTerms(T, level) {
    const e = [];
    if (T.length < 2) e.push(L('ត្រូវមានធាតុយ៉ាងតិចពីរ', 'At least two terms are needed'));
    if (T.length && !T.some(y => y.sign !== '-')) e.push(L('ត្រូវមានធាតុ «+» (ថាមពលចូល) យ៉ាងតិចមួយ', 'At least one “+” term (energy in) is needed'));
    if (T.length && !T.some(y => y.sign === '-')) e.push(L('ត្រូវមានធាតុ «−» (ថាមពលចេញ) យ៉ាងតិចមួយ', 'At least one “−” term (energy out) is needed'));
    T.forEach((y, i) => {
      const n = '#' + (i + 1);
      if (!String(y.name || '').trim()) e.push(L('ធាតុ ' + n + '៖ ត្រូវមានឈ្មោះ', 'Term ' + n + ': a name is needed'));
      if (!y.point) e.push(L('ធាតុ ' + n + '៖ ត្រូវជ្រើសប្រភេទទ្វារចរន្ត', 'Term ' + n + ': choose the bay type'));
      else if (RULES[level] && !pointsFor(level, y.sign).includes(y.point)) e.push(L('ធាតុ ' + n + '៖ ' + pointLabel(y.point) + ' មិនមែនជា' + (y.sign === '-' ? 'ថាមពលចេញ' : 'ថាមពលចូល') + 'នៃ ' + levelName(level) + ' តាមរូបមន្តនាយកដ្ឋានបញ្ជូនទេ',
        'Term ' + n + ': ' + pointLabel(y.point) + ' is not energy ' + (y.sign === '-' ? 'out' : 'in') + ' of ' + levelName(level) + ' in the Transmission formulas'));
      if (!y.reg) e.push(L('ធាតុ ' + n + '៖ ត្រូវជ្រើស Register', 'Term ' + n + ': choose a register'));
      else if (!REGS().includes(y.reg)) e.push(L('ធាតុ ' + n + '៖ Loss គិតជា kWh ត្រូវប្រើលេខកូដ kWh', 'Term ' + n + ': loss is in kWh, use a kWh code'));
    });
    if (RULES[level] && T.some(y => y.sign !== '-' && y.point) && !T.some(y => y.sign !== '-' && y.point && !isRev(level, y)))
      e.push(L('ថាមពលចូលត្រូវមានធាតុលំហូរធម្មតាយ៉ាងតិចមួយ មិនមែនតែលំហូរត្រឡប់ទេ', 'Energy in needs at least one normal-flow term, not only reverse flow'));
    T.forEach((y, i) => {
      if (!y.point || !isRev(level, y)) return;
      const fwd = T.find(z => z !== y && z.point === y.point && String(z.bay || '').trim() === String(y.bay || '').trim() && !isRev(level, z));
      if (!fwd) e.push(L('ធាតុ #' + (i + 1) + '៖ លំហូរត្រឡប់នៃ ' + pointLabel(y.point) + ' ត្រូវមានធាតុលំហូរធម្មតានៃទ្វារចរន្តដដែល', 'Term #' + (i + 1) + ': the reverse flow of ' + pointLabel(y.point) + ' needs the normal-flow term of the same bay'));
      else if (fwd.reg && y.reg && fwd.reg === y.reg) e.push(L('ធាតុ #' + (i + 1) + '៖ លំហូរត្រឡប់ត្រូវប្រើ Register ផ្ទុយពីលំហូរធម្មតា', 'Term #' + (i + 1) + ': the reverse flow uses the other register than the normal flow'));
    });
    const names = T.map(y => String(y.name || '').trim()).filter(Boolean);
    if (new Set(names).size !== names.length) e.push(L('ឈ្មោះធាតុមិនអាចស្ទួន', 'Term names must be unique'));
    const ch = T.filter(y => y.point && y.reg).map(y => y.point + '|' + String(y.bay || '').trim() + '|' + y.reg);
    if (new Set(ch).size !== ch.length) e.push(L('ទ្វារចរន្ត និង Register ដូចគ្នាប្រើពីរដង', 'The same bay and register is used twice'));
    return e;
  }
  function checkVersion(fxId, x, vid) {
    const e = [], level = fxId ? (get(fxId) || {}).level : x.level;
    const vs = fxVersions(fxId).filter(v => v.id !== vid);
    if (!x.from || !/^\d{4}-\d{2}-\d{2}$/.test(x.from)) e.push(L('ត្រូវបញ្ចូលថ្ងៃចូលជាធរមាន', 'Start date is required'));
    else if (vs.some(v => v.from === x.from)) e.push(L('មានកំណែមួយទៀតចាប់ផ្តើមថ្ងៃដដែលរួចហើយ', 'Another version already starts on that date'));
    if (!String(x.ref || '').trim()) e.push(L('ត្រូវបញ្ចូលឯកសារយោង', 'Reference is required'));
    if (!String(x.reason || '').trim()) e.push(L('ត្រូវបញ្ចូលមូលហេតុ', 'Reason is required'));
    return e.concat(checkTerms(x.terms || [], level));
  }
  const cleanTerms = T => T.map(y => ({ name: String(y.name).trim(), sign: y.sign === '-' ? '-' : '+', point: y.point, bay: String(y.bay || '').trim(), reg: y.reg, base: y.sign !== '-' }));
  const cleanVer = x => ({ from: x.from, ref: String(x.ref).trim(), reason: String(x.reason).trim(), terms: cleanTerms(x.terms) });

  function addFormula(x) {
    const e = [];
    const name = String(x.name || '').trim();
    if (!name) e.push(L('ត្រូវបញ្ចូលឈ្មោះរូបមន្ត', 'Formula name is required'));
    else if (lib().some(f => f.name.toLowerCase() === name.toLowerCase())) e.push(L('ឈ្មោះរូបមន្តនេះមានរួចហើយ', 'This formula name already exists'));
    if (!LEVELS.some(l => l.id === x.level)) e.push(L('ត្រូវជ្រើសកម្រិត', 'Choose the level'));
    const e2 = e.concat(checkVersion(null, x, null)); if (e2.length) return { errors: e2 };
    const v = lib(), n = v.reduce((m, f) => Math.max(m, +String(f.id).replace(/\D/g, '') || 0), 0) + 1;
    const id = 'FT-' + String(n).padStart(2, '0');
    v.push({ id, name, level: x.level, def: false, versions: [Object.assign({ id: id + '-v1', by: who(), at: stamp() }, cleanVer(x))] });
    saveLib(v);
    DataService.logAudit(L('បង្កើតរូបមន្ត', 'New formula'), name, levelName(x.level) + ' · ' + full(x.terms) + ' · ' + L('ចាប់ពី', 'from') + ' ' + x.from, 'trn');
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
    DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), f.name, full(x.terms) + ' · ' + L('ចាប់ពី', 'from') + ' ' + x.from + ' · ' + x.reason, 'trn');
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
    DataService.logAudit(L('កែប្រែកំណែរូបមន្ត', 'Formula version changed'), f.name + ' ' + old.ver, full(old.terms) + ' → ' + full(x.terms), 'trn');
    return [];
  }
  function rename(fxId, name) {
    name = String(name || '').trim();
    if (!name) return [L('ត្រូវបញ្ចូលឈ្មោះរូបមន្ត', 'Formula name is required')];
    if (lib().some(f => f.id !== fxId && f.name.toLowerCase() === name.toLowerCase())) return [L('ឈ្មោះរូបមន្តនេះមានរួចហើយ', 'This formula name already exists')];
    const v = lib(), f = v.find(y => y.id === fxId), old = f.name; if (old === name) return [];
    f.name = name; saveLib(v);
    DataService.logAudit(L('កែប្រែឈ្មោះរូបមន្ត', 'Formula renamed'), old, old + ' → ' + name, 'trn');
    return [];
  }
  /* give a GS this formula for its level (in place of the default), or take it back to the default */
  function setUse(siteId, fxId, on) {
    const f = get(fxId), s = gsList().find(x => x.id === siteId);
    if (!f || !s) return [L('រកមិនឃើញ', 'Not found')];
    if (f.def) return [L('រូបមន្តលំនាំដើមប្រើដោយគ្រប់ GS ដែលមិនមានរូបមន្តផ្សេង', 'The default formula is used by every GS without another formula')];
    const u = uses(), cur = u[siteId] || {}, old = cur[f.level] || '';
    if (on) cur[f.level] = fxId; else if (old === fxId) delete cur[f.level]; else return [];
    u[siteId] = cur; if (!Object.keys(cur).length) delete u[siteId];
    saveUse(u);
    DataService.logAudit(L('ជ្រើសរូបមន្ត GS', 'GS formula chosen'), s.code + ' · ' + levelName(f.level),
      on ? ((get(old) || defOf(f.level) || {}).name || '—') + ' → ' + f.name : f.name + ' → ' + ((defOf(f.level) || {}).name || '—'), 'trn');
    return [];
  }
  return { LEVELS, RULES, REGS, pointsFor, isRev, levelName, POINTS, pointLabel, TODAY, lib, get, fxVersions, fxCurrent, state, usedBy, useOf, defOf, gsList,
    expr, baseExpr, full, addFormula, addVersion, editVersion, rename, setUse, checkTerms };
})();
