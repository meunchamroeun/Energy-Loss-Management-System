'use strict';
/* ═══════════════════════════════════════════════════════════
   DstTransformer — Distribution Transformer (ត្រង់ស្វូ) Registry
   Network flow:
     អនុស្ថានីយ៍ (GS) → Feeder 22 kV → ត្រង់ស្វូ (Transformer) → កាប៊ីន (Cabin) → អតិថិជន (Customer)
   ───────────────────────────────────────────────────────────
   Zero Fake Data Policy:
     Starts empty ([], 0 records) when Storage has no saved transformers.
     Never auto-seeds fabricated transformers and never mutates
     DstMaster or DstBilling / oone-billing.json.
   ═══════════════════════════════════════════════════════════ */
const DstTransformer = (() => {
  const KEY = 'dst_transformers_v1';

  const INSTALL_TYPES = [
    ['pole', 'លើបង្គោល', 'Pole-mounted'],
    ['pad', 'លើដី (Pad-mounted)', 'Pad-mounted'],
    ['switch_room', 'ក្នុងបន្ទប់ភ្លើង', 'Switch room'],
  ];
  const OP_STATUSES = [
    ['active', 'កំពុងប្រើ', 'Active'],
    ['standby', 'បម្រុង', 'Standby'],
    ['retired', 'ឈប់ប្រើ', 'Retired'],
  ];
  const KVA_PRESETS = [50, 100, 160, 250, 400, 500, 630, 800, 1000, 1250, 1600, 2000];
  const VOLTAGE_RATIOS = ['22 / 0.4 kV', '22 / 0.23 kV', '35 / 0.4 kV', '22 / 6.6 kV'];

  /* ── Lazy service accessors (safe in browser & isolated tests) ── */
  const _storage = () => (typeof Storage !== 'undefined' && Storage ? Storage : null);
  const _master = () => (typeof DstMaster !== 'undefined' && DstMaster ? DstMaster : null);
  const _billing = () => (typeof DstBilling !== 'undefined' && DstBilling ? DstBilling : null);
  const _loss = () => (typeof DstLoss !== 'undefined' && DstLoss ? DstLoss : null);
  const _access = () => (typeof Access !== 'undefined' && Access ? Access : null);
  const _dataSvc = () => (typeof DataService !== 'undefined' && DataService ? DataService : null);
  const L = (km, en) => (typeof i18n !== 'undefined' && i18n && typeof i18n.L === 'function')
    ? i18n.L(km, en)
    : (en || km || '');

  const S = v => String(v === undefined || v === null ? '' : v).trim();
  const clone = v => {
    if (v === null || v === undefined) return v;
    if (typeof structuredClone === 'function') return structuredClone(v);
    return JSON.parse(JSON.stringify(v));
  };
  const labelOf = (choices, key) => {
    const found = choices.find(c => c[0] === key);
    return found ? L(found[1], found[2]) : (key || '—');
  };

  function parseOptionalNum(val) {
    if (val === undefined || val === null) return { empty: true, value: null, valid: true };
    if (typeof val === 'number') {
      return Number.isFinite(val)
        ? { empty: false, value: val, valid: true }
        : { empty: false, value: null, valid: false };
    }
    const str = String(val).trim();
    if (!str) return { empty: true, value: null, valid: true };
    const normalized = str.replace(/,/g, '');
    const n = Number(normalized);
    return Number.isFinite(n)
      ? { empty: false, value: n, valid: true }
      : { empty: false, value: null, valid: false };
  }

  function normalizeLinkedCabins(val) {
    const arr = Array.isArray(val)
      ? val
      : (typeof val === 'string' && val.trim() ? val.split(/[\n,]+/) : []);
    const out = [];
    const seen = new Set();
    for (const item of arr) {
      const s = S(item);
      if (!s) continue;
      const k = s.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(s);
    }
    return out;
  }

  function inferInstallType(placeKm) {
    const s = String(placeKm || '');
    if (s.includes('បង្គោល')) return 'pole';
    if (s.includes('បន្ទប់ភ្លើង')) return 'switch_room';
    return 'pole';
  }

  function _logAudit(what, target, detail) {
    const ds = _dataSvc();
    if (ds && typeof ds.logAudit === 'function') {
      ds.logAudit(what, target, detail || '', 'dst');
    }
  }

  function canEdit() {
    const acc = _access();
    if (!acc) return true;
    if (typeof acc.isAdmin === 'function' && acc.isAdmin()) return true;
    const r = typeof acc.role === 'function' ? acc.role() : null;
    return !!(r && r.role === 'role_dst');
  }

  /* ── Storage reads/writes ── */
  function list() {
    const st = _storage();
    if (!st || typeof st.get !== 'function') return [];
    const raw = st.get(KEY, []);
    return Array.isArray(raw) ? raw.map(clone) : [];
  }

  function get(id) {
    const target = S(id);
    if (!target) return null;
    const found = list().find(r => r && r.id === target);
    return found ? clone(found) : null;
  }

  function findByCode(code) {
    const c = S(code).toLowerCase();
    if (!c) return null;
    const found = list().find(r => r && S(r.code).toLowerCase() === c);
    return found ? clone(found) : null;
  }

  function _persist(next) {
    const st = _storage();
    if (!st || typeof st.set !== 'function') return false;
    return st.set(KEY, next) !== false;
  }

  /* ── Validation ── */
  function validate(payload, existingId = null) {
    const src = payload && typeof payload === 'object' ? payload : {};
    const errors = [];

    const code = S(src.code);
    const name = S(src.name);
    const unit = S(src.unit);
    const feeder = S(src.feeder);
    const linkedCabins = normalizeLinkedCabins(src.linkedCabins);
    const installType = S(src.installType) || 'pole';
    const voltageRatio = S(src.voltageRatio);
    const brand = S(src.brand);
    const serial = S(src.serial);
    const mvMeterId = S(src.mvMeterId);
    const lvMeterId = S(src.lvMeterId);
    const status = S(src.status) || 'active';
    const remarks = S(src.remarks);

    const kvaParsed = parseOptionalNum(src.ratedKva);
    const noLoadParsed = parseOptionalNum(src.noLoadW);
    const ratedLoadParsed = parseOptionalNum(src.ratedLoadW);

    if (!code) errors.push(L('លេខកូដត្រង់ស្វូ ត្រូវបំពេញ', 'Transformer code is required'));
    if (!name) errors.push(L('ឈ្មោះ / ទីតាំង ត្រូវបំពេញ', 'Name / location is required'));
    if (!unit) errors.push(L('អង្គភាព / សាខា ត្រូវបំពេញ', 'Unit / branch is required'));
    if (!voltageRatio) errors.push(L('កម្រិតតង់ស្យុង ត្រូវបំពេញ', 'Voltage ratio is required'));

    if (kvaParsed.empty || !kvaParsed.valid || kvaParsed.value <= 0 || kvaParsed.value > 50000) {
      errors.push(L('កម្លាំង kVA ត្រូវជាលេខធំជាង 0 និងមិនលើស 50,000', 'Rated capacity (kVA) must be a finite number > 0 and <= 50,000'));
    }

    if (!noLoadParsed.empty && (!noLoadParsed.valid || noLoadParsed.value < 0 || noLoadParsed.value > 100000)) {
      errors.push(L('ការបាត់បង់គ្មានបន្ទុក P0 (W) ត្រូវជាលេខពី 0 ដល់ 100,000', 'No-load loss P0 (W) must be a finite number between 0 and 100,000'));
    }

    if (!ratedLoadParsed.empty && (!ratedLoadParsed.valid || ratedLoadParsed.value < 0 || ratedLoadParsed.value > 500000)) {
      errors.push(L('ការបាត់បង់មានបន្ទុក Pk (W) ត្រូវជាលេខពី 0 ដល់ 500,000', 'Full-load loss Pk (W) must be a finite number between 0 and 500,000'));
    }

    if (!INSTALL_TYPES.some(x => x[0] === installType)) {
      errors.push(L('ប្រភេទដំឡើងមិនត្រឹមត្រូវ', 'Invalid installation type'));
    }
    if (!OP_STATUSES.some(x => x[0] === status)) {
      errors.push(L('ស្ថានភាពប្រតិបត្តិការមិនត្រឹមត្រូវ', 'Invalid operational status'));
    }

    if (code) {
      const dup = list().find(r => r && r.id !== existingId && S(r.code).toLowerCase() === code.toLowerCase());
      if (dup) {
        errors.push(L('លេខកូដត្រង់ស្វូនេះមានរួចហើយ', 'This transformer code already exists'));
      }
    }

    const data = {
      code,
      name,
      unit,
      feeder,
      linkedCabins,
      installType,
      ratedKva: kvaParsed.valid && !kvaParsed.empty ? kvaParsed.value : null,
      voltageRatio,
      brand,
      serial,
      noLoadW: noLoadParsed.empty ? null : (noLoadParsed.valid ? noLoadParsed.value : null),
      ratedLoadW: ratedLoadParsed.empty ? null : (ratedLoadParsed.valid ? ratedLoadParsed.value : null),
      mvMeterId,
      lvMeterId,
      status,
      remarks,
    };

    return { ok: errors.length === 0, errors, data };
  }

  /* ── CRUD ── */
  function create(payload) {
    if (!canEdit()) {
      return { ok: false, errors: [L('គ្មានសិទ្ធិបង្កើតត្រង់ស្វូ', 'Permission denied: cannot create transformers')], record: null };
    }
    const v = validate(payload, null);
    if (!v.ok) return { ok: false, errors: v.errors, record: null };

    const now = new Date().toISOString();
    const record = Object.assign({
      id: 'TR-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    }, v.data, {
      createdAt: now,
      updatedAt: now,
    });

    const next = list().concat(record);
    if (!_persist(next)) {
      return { ok: false, errors: [L('រក្សាទុកមិនបាន', 'Storage write failed')], record: null };
    }

    _logAudit(L('បង្កើត ត្រង់ស្វូ', 'Create Transformer'), record.code, `${record.unit} · ${record.ratedKva} kVA`);
    return { ok: true, errors: [], record: clone(record) };
  }

  function update(id, patch) {
    if (!canEdit()) {
      return { ok: false, errors: [L('គ្មានសិទ្ធិកែប្រែត្រង់ស្វូ', 'Permission denied: cannot update transformers')], record: null };
    }
    const targetId = S(id);
    const all = list();
    const idx = all.findIndex(r => r && r.id === targetId);
    if (idx < 0) {
      return { ok: false, errors: [L('រកមិនឃើញត្រង់ស្វូ', 'Transformer not found')], record: null };
    }

    const existing = all[idx];
    const cleanPatch = patch && typeof patch === 'object' ? clone(patch) : {};
    delete cleanPatch.id;
    delete cleanPatch.createdAt;

    const merged = Object.assign({}, existing, cleanPatch, { id: existing.id, createdAt: existing.createdAt });
    const v = validate(merged, existing.id);
    if (!v.ok) return { ok: false, errors: v.errors, record: null };

    const now = new Date().toISOString();
    const updated = Object.assign({}, existing, v.data, {
      id: existing.id,
      createdAt: existing.createdAt || now,
      updatedAt: now,
    });

    const next = all.slice();
    next[idx] = updated;
    if (!_persist(next)) {
      return { ok: false, errors: [L('រក្សាទុកមិនបាន', 'Storage write failed')], record: null };
    }

    _logAudit(L('កែប្រែ ត្រង់ស្វូ', 'Update Transformer'), updated.code, `${updated.unit} · ${updated.ratedKva} kVA`);
    return { ok: true, errors: [], record: clone(updated) };
  }

  function remove(id) {
    if (!canEdit()) {
      return { ok: false, errors: [L('គ្មានសិទ្ធិលុបត្រង់ស្វូ', 'Permission denied: cannot delete transformers')] };
    }
    const targetId = S(id);
    const all = list();
    const existing = all.find(r => r && r.id === targetId);
    if (!existing) {
      return { ok: false, errors: [L('រកមិនឃើញត្រង់ស្វូ', 'Transformer not found')] };
    }

    const next = all.filter(r => r && r.id !== targetId);
    if (!_persist(next)) {
      return { ok: false, errors: [L('រក្សាទុកមិនបាន', 'Storage write failed')] };
    }

    _logAudit(L('លុប ត្រង់ស្វូ', 'Delete Transformer'), existing.code, existing.unit || '');
    return { ok: true, errors: [] };
  }

  function reset() {
    if (!canEdit()) {
      return { ok: false, errors: [L('គ្មានសិទ្ធិកំណត់ត្រង់ស្វូឡើងវិញ', 'Permission denied: cannot reset transformers')] };
    }
    if (!_persist([])) {
      return { ok: false, errors: [L('រក្សាទុកមិនបាន', 'Storage write failed')] };
    }
    _logAudit(L('សម្អាតបញ្ជីត្រង់ស្វូ', 'Reset Transformers'), 'dst_transformers_v1', '');
    return { ok: true, errors: [] };
  }

  /* ── Read-only cross-references (DstMaster & DstBilling) ── */
  function getUnits() {
    const out = [];
    const seen = new Set();
    const addUnit = u => {
      const code = S(u && u.code);
      if (!code) return;
      const key = code.toUpperCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push({
        code,
        km: S(u.km) || code,
        en: S(u.en) || S(u.km) || code,
        type: S(u.type) || 'province',
        source: S(u.source) || 'master',
      });
    };

    const m = _master();
    if (m && typeof m.list === 'function') {
      (m.list('unit') || []).forEach(u => addUnit({
        code: u.code,
        km: u.km,
        en: u.en,
        type: u.type,
        source: 'dst_master',
      }));
    }

    const b = _billing();
    if (b && typeof b.hasData === 'function' && b.hasData() && typeof b.getSnapshot === 'function') {
      const snapData = (b.getSnapshot() || {}).data || {};
      (snapData.branches || []).forEach(br => addUnit({
        code: br.code || br.id,
        km: br.nameKm || br.code || br.id,
        en: br.nameEn || br.nameKm || br.code || br.id,
        type: 'branch',
        source: 'oone_billing',
      }));
    }

    return out;
  }

  function getFeeders(unit) {
    const m = _master();
    if (!m || typeof m.list !== 'function') return [];
    const rows = (m.list('feeder') || []).map(clone);
    const u = S(unit).toUpperCase();
    if (!u) return rows;
    const direct = rows.filter(f => S(f.unit).toUpperCase() === u);
    if (direct.length || !u.startsWith('PP-')) return direct;
    return rows.filter(f => S(f.unit).toUpperCase() === 'PP');
  }

  function getMasterCabins(unit) {
    const m = _master();
    if (!m || typeof m.list !== 'function') return [];
    const rows = (m.list('cabin') || []).map(clone);
    const u = S(unit).toUpperCase();
    if (!u) return rows;
    const direct = rows.filter(c => S(c.unit).toUpperCase() === u);
    if (direct.length || !u.startsWith('PP-')) return direct;
    return rows.filter(c => S(c.unit).toUpperCase() === 'PP');
  }

  function _cabinMatchesTransformer(ooneCabin, transformer) {
    if (!ooneCabin || !transformer) return false;
    const linked = Array.isArray(transformer.linkedCabins)
      ? transformer.linkedCabins.map(x => S(x).toLowerCase()).filter(Boolean)
      : [];
    if (!linked.length) return false;

    const cid = S(ooneCabin.id).toLowerCase();
    const demo = S(ooneCabin.demoCode).toLowerCase();
    const code = S(ooneCabin.code).toLowerCase();
    const branch = S(ooneCabin.branchId).toLowerCase();
    const tUnit = S(transformer.unit).toLowerCase();

    if (cid && linked.includes(cid)) return true;
    if (demo && linked.includes(demo)) return true;

    if (code) {
      if (branch && (
        linked.includes(`${branch}:${code}`) ||
        linked.includes(`${branch}/${code}`) ||
        linked.includes(`${branch} / ${code}`) ||
        linked.includes(`${branch}-${code}`)
      )) {
        return true;
      }
      const unitMatchesBranch = Boolean(tUnit && branch && (
        tUnit === branch || (branch.startsWith('pp-') && tUnit === 'pp')
      ));
      if (unitMatchesBranch && linked.includes(code)) return true;
    }

    return false;
  }

  function getBillingCabins(opts = {}) {
    const b = _billing();
    const reqMonth = S(opts.month);
    if (!b || typeof b.hasData !== 'function' || !b.hasData()) {
      return { hasData: false, month: reqMonth, cabins: [], awaitingCount: 0, totalCabins: 0 };
    }

    const m = reqMonth ||
      (typeof b.lossMonth === 'function' ? b.lossMonth() : '') ||
      (typeof b.latestMonth === 'function' ? b.latestMonth() : '');
    const snap = typeof b.getSnapshot === 'function' ? b.getSnapshot() : null;
    const snapData = (snap && snap.data) || {};

    const rawCabins = Array.isArray(snapData.cabins) ? snapData.cabins : [];
    const branches = Array.isArray(snapData.branches) ? snapData.branches : [];
    const installations = Array.isArray(snapData.installations) ? snapData.installations : [];
    const networkMappings = Array.isArray(snapData.networkMappings) ? snapData.networkMappings : [];
    const checkReadings = Array.isArray(snapData.demoCheckReadings) ? snapData.demoCheckReadings : [];

    const branchById = new Map(branches.map(br => [br.id, br]));
    const compRows = typeof b.compareLoss === 'function' ? b.compareLoss({ month: m }) : [];
    const compByCabin = new Map(compRows.map(r => [r && r.cabin && r.cabin.id, r]));

    const custIdsByCabin = new Map();
    for (const inst of installations) {
      if (!inst || !inst.cabinId || !inst.customerId) continue;
      if (!custIdsByCabin.has(inst.cabinId)) custIdsByCabin.set(inst.cabinId, new Set());
      custIdsByCabin.get(inst.cabinId).add(inst.customerId);
    }

    const mappingByCabin = new Map();
    for (const mp of networkMappings) {
      if (mp && mp.cabinId && !mappingByCabin.has(mp.cabinId)) mappingByCabin.set(mp.cabinId, mp);
    }

    const checksByCabin = new Map();
    for (const chk of checkReadings) {
      if (!chk || !chk.cabinId || chk.month !== m) continue;
      if (!checksByCabin.has(chk.cabinId)) checksByCabin.set(chk.cabinId, []);
      checksByCabin.get(chk.cabinId).push(chk);
    }

    const transformers = list();
    const validInvFn = typeof b.validInv === 'function' ? b.validInv : () => true;
    const getInvFn = typeof b.getInvoices === 'function' ? b.getInvoices : () => [];

    const allRows = rawCabins.map(c => {
      const br = branchById.get(c.branchId) || null;
      const compRow = compByCabin.get(c.id) || null;
      const mp = (compRow && compRow.mapping) || mappingByCabin.get(c.id) || null;
      const cabChecks = checksByCabin.get(c.id) || [];
      const chk = cabChecks.length === 1 ? cabChecks[0] : null;

      const cabInvoices = getInvFn({ month: m, cabin: c.id }).filter(inv => validInvFn(inv));
      const kwhInvoices = cabInvoices.filter(inv => Number.isFinite(inv.kwh));
      const kvarInvoices = cabInvoices.filter(inv => Number.isFinite(inv.kvar));
      const billedKwh = kwhInvoices.length ? kwhInvoices.reduce((s, inv) => s + inv.kwh, 0) : null;
      const billedKvar = kvarInvoices.length ? kvarInvoices.reduce((s, inv) => s + inv.kvar, 0) : null;

      const edcCheckKwh = compRow && Number.isFinite(compRow.check)
        ? compRow.check
        : (chk && Number.isFinite(chk.kwh) ? chk.kwh : null);
      const edcCheckKvar = chk && Number.isFinite(chk.kvar) ? chk.kvar : null;

      const ooneMapping = mp
        ? {
            elmsFeeder: mp.elmsFeeder || null,
            elmsTransformerCode: mp.elmsTransformerCode || null,
            elmsCabinCode: mp.elmsCabinCode || null,
            side: mp.side || 'unknown',
            status: mp.status || 'needs_review',
            candidate: mp.candidate || null,
          }
        : null;

      const hasOoneTransformer = Boolean(ooneMapping && ooneMapping.elmsTransformerCode);
      const linkedTransformers = transformers
        .filter(t => _cabinMatchesTransformer(c, t))
        .map(clone);
      const awaitingMapping = !hasOoneTransformer && linkedTransformers.length === 0;

      const flags = Array.isArray(compRow && compRow.flags) ? compRow.flags.slice() : [];
      if (!hasOoneTransformer && !flags.includes('no_transformer')) flags.push('no_transformer');

      const custSet = custIdsByCabin.get(c.id);
      const customers = custSet ? custSet.size : (compRow && Number.isFinite(compRow.customers) ? compRow.customers : 0);

      return {
        id: c.id,
        code: c.code || '',
        demoCode: c.demoCode || ((c.branchId && c.code) ? `${c.branchId} / ${c.code}` : (c.code || c.id)),
        branchId: c.branchId || '',
        branchNameKm: (br && br.nameKm) || c.branchId || '',
        branchNameEn: (br && (br.nameEn || br.nameKm)) || c.branchId || '',
        placeKm: c.placeKm || null,
        placeEn: c.placeEn || null,
        readDay: c.readDay !== undefined ? c.readDay : null,
        inferredInstallType: inferInstallType(c.placeKm),
        customers,
        billedKwh,
        billedKvar,
        edcCheckKwh,
        edcCheckKvar,
        ooneMapping,
        hasOoneTransformer,
        linkedTransformers,
        awaitingMapping,
        flags,
      };
    });

    const awaitingCount = allRows.filter(r => r.awaitingMapping).length;
    const cabins = opts.awaitingOnly === true ? allRows.filter(r => r.awaitingMapping) : allRows;

    return {
      hasData: true,
      month: m,
      cabins,
      awaitingCount,
      totalCabins: allRows.length,
    };
  }

  function getTransformerBillingStats(transformer, month) {
    const empty = {
      matchedCabins: [],
      customerCount: 0,
      billedKwh: null,
      billedKvar: null,
      edcCheckKwh: null,
    };
    if (!transformer) return empty;
    const bc = getBillingCabins({ month });
    if (!bc.hasData) return empty;

    const matchedCabins = bc.cabins.filter(c => _cabinMatchesTransformer(c, transformer));
    if (!matchedCabins.length) return empty;

    const b = _billing();
    const snapData = (b && typeof b.getSnapshot === 'function' && (b.getSnapshot() || {}).data) || {};
    const installations = Array.isArray(snapData.installations) ? snapData.installations : [];
    const matchedIds = new Set(matchedCabins.map(c => c.id));
    const distinctCustomers = new Set();
    for (const inst of installations) {
      if (inst && matchedIds.has(inst.cabinId) && inst.customerId) {
        distinctCustomers.add(inst.customerId);
      }
    }
    const customerCount = distinctCustomers.size || matchedCabins.reduce((s, c) => s + (c.customers || 0), 0);

    const kwhRows = matchedCabins.filter(c => Number.isFinite(c.billedKwh));
    const kvarRows = matchedCabins.filter(c => Number.isFinite(c.billedKvar));
    const checkRows = matchedCabins.filter(c => Number.isFinite(c.edcCheckKwh));

    return {
      matchedCabins,
      customerCount,
      billedKwh: kwhRows.length ? kwhRows.reduce((s, c) => s + c.billedKwh, 0) : null,
      billedKvar: kvarRows.length ? kvarRows.reduce((s, c) => s + c.billedKvar, 0) : null,
      edcCheckKwh: checkRows.length ? checkRows.reduce((s, c) => s + c.edcCheckKwh, 0) : null,
    };
  }

  /* ── IEC Transformer Loss Estimation (delegates to DstLoss.estimateTransformerLoss) ── */
  function estimateLoss(opts = {}) {
    const p = opts && typeof opts === 'object' ? opts : {};
    const nW = parseOptionalNum(p.noLoadW);
    const rW = parseOptionalNum(p.ratedLoadW);
    const rKva = parseOptionalNum(p.ratedKva);
    const lKva = parseOptionalNum(p.loadKva);
    const lf = parseOptionalNum(p.loadFactor);
    const lfPct = parseOptionalNum(p.loadFactorPct);
    const h = p.hours === undefined
      ? { empty: false, value: 720, valid: true }
      : parseOptionalNum(p.hours);

    const noLoadW = nW.valid && !nW.empty ? nW.value : null;
    const ratedLoadW = rW.valid && !rW.empty ? rW.value : null;
    const ratedKva = rKva.valid && !rKva.empty ? rKva.value : null;
    const hours = h.valid && !h.empty ? h.value : null;

    let resolvedFactor = null;
    if (lf.valid && !lf.empty && lf.value >= 0) {
      resolvedFactor = lf.value;
    } else if (lfPct.valid && !lfPct.empty && lfPct.value >= 0) {
      resolvedFactor = lfPct.value / 100;
    }

    const effectiveLoadKva = (lKva.valid && !lKva.empty && lKva.value >= 0)
      ? lKva.value
      : (resolvedFactor !== null && ratedKva !== null && ratedKva > 0 ? ratedKva * resolvedFactor : null);

    const outLoadFactorPct = (effectiveLoadKva !== null && ratedKva !== null && ratedKva > 0)
      ? (effectiveLoadKva / ratedKva) * 100
      : null;

    if (
      noLoadW === null || ratedLoadW === null || ratedKva === null || hours === null ||
      noLoadW < 0 || ratedLoadW < 0 || ratedKva <= 0 || hours <= 0
    ) {
      return {
        noLoad: null,
        load: null,
        total: null,
        hours,
        ratedKva,
        effectiveLoadKva,
        loadFactorPct: null,
        lossPct: null,
      };
    }

    const effectiveIntervals = (Array.isArray(p.intervals) && p.intervals.length)
      ? p.intervals
      : (effectiveLoadKva !== null ? [{ kva: effectiveLoadKva, hours }] : []);

    const lossSvc = _loss();
    const est = lossSvc && typeof lossSvc.estimateTransformerLoss === 'function'
      ? lossSvc.estimateTransformerLoss({
          noLoadW,
          ratedLoadW,
          ratedKva,
          hours,
          intervals: effectiveIntervals,
        })
      : { noLoad: null, load: null, total: null };

    const lossPct = (effectiveLoadKva !== null && effectiveLoadKva > 0 && hours > 0 && est.total !== null && Number.isFinite(est.total))
      ? (est.total / (effectiveLoadKva * hours)) * 100
      : null;

    return {
      noLoad: est.noLoad,
      load: est.load,
      total: est.total,
      hours,
      ratedKva,
      effectiveLoadKva,
      loadFactorPct: outLoadFactorPct,
      lossPct,
    };
  }

  /* ── Summary KPIs ── */
  function summary(month) {
    const all = list();
    const activeCount = all.filter(r => r.status === 'active').length;
    const standbyCount = all.filter(r => r.status === 'standby').length;
    const retiredCount = all.filter(r => r.status === 'retired').length;

    const bc = getBillingCabins({ month });
    const mappedCabins = bc.cabins.filter(c => !c.awaitingMapping);
    const mappedIds = new Set(mappedCabins.map(c => c.id));

    let linkedCustomers = 0;
    if (bc.hasData && mappedIds.size) {
      const b = _billing();
      const snapData = (b && typeof b.getSnapshot === 'function' && (b.getSnapshot() || {}).data) || {};
      const installations = Array.isArray(snapData.installations) ? snapData.installations : [];
      const distinct = new Set();
      for (const inst of installations) {
        if (inst && mappedIds.has(inst.cabinId) && inst.customerId) {
          distinct.add(inst.customerId);
        }
      }
      linkedCustomers = distinct.size || mappedCabins.reduce((s, c) => s + (c.customers || 0), 0);
    }

    const billedCabins = mappedCabins.filter(c => Number.isFinite(c.billedKwh));
    const linkedBilledKwh = billedCabins.length
      ? billedCabins.reduce((s, c) => s + c.billedKwh, 0)
      : null;

    return {
      totalTransformers: all.length,
      activeCount,
      standbyCount,
      retiredCount,
      ooneHasData: bc.hasData,
      ooneMonth: bc.month,
      ooneTotalCabins: bc.totalCabins,
      cabinsAwaitingMapping: bc.awaitingCount,
      mappedOoneCabins: mappedCabins.length,
      linkedCustomers,
      linkedBilledKwh,
    };
  }

  return {
    KEY,
    INSTALL_TYPES,
    OP_STATUSES,
    KVA_PRESETS,
    VOLTAGE_RATIOS,
    labelOf,
    inferInstallType,
    canEdit,
    list,
    get,
    findByCode,
    validate,
    create,
    update,
    remove,
    reset,
    getUnits,
    getFeeders,
    getMasterCabins,
    getBillingCabins,
    getTransformerBillingStats,
    estimateLoss,
    summary,
  };
})();

if (typeof window !== 'undefined') window.DstTransformer = DstTransformer;
