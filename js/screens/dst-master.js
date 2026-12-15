'use strict';
/* ═══════════════════════════════════════════════════════════
   DstMasterScreen — Distribution Business Dept
   /dst/master   master data: units, feeders, feeder pairs, load transfers,
                 cabins, EDC CHECK meters, yearly plans (DstMaster)
   /dst/inspect  site inspections of high-loss cabins (TL / NTL): the Distribution
                 Dept everywhere, a province for its own unit only
   Create forms start empty; every missing or wrong field is listed at once.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  pg_dst_master:  { en: 'Distribution master data', km: 'ទិន្នន័យមេចែកចាយ' },
  pg_dst_inspect: { en: 'Site inspections',         km: 'ការចុះពិនិត្យកាប៊ីន' },
  nv_dstm:        { en: 'Distribution master data', km: 'ទិន្នន័យមេចែកចាយ' },
  nv_inspect:     { en: 'Site inspections',         km: 'ការចុះពិនិត្យ' },
});

const DstMasterScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  const M = () => DstMaster;
  const esc = v => UI.esc(v === undefined || v === null ? '' : String(v));
  const dash = v => v === undefined || v === null || String(v) === '' ? '<span class="muted-sm">—</span>' : esc(v);
  const n0 = v => v === undefined || v === null || String(v) === '' ? '<span class="muted-sm">—</span>' : UI.num(+v, 0);
  let _tab = 'unit', _q = '', _unit = '', _st = '';

  const TABS = [
    ['unit', 'អង្គភាព', 'Units'], ['feeder', 'Feeder', 'Feeders'], ['pair', 'គូ Feeder', 'Feeder pairs'], ['xfer', 'ផ្ទេរបន្ទុក', 'Load transfers'],
    ['cabin', 'កាប៊ីន', 'Cabins'], ['meter', 'EDC CHECK', 'EDC CHECK'], ['plan', 'ផែនការឆ្នាំ', 'Yearly plans'],
  ];
  const opts = list => list.map(o => [o[0], L(o[1], o[2])]);
  const unitOpts = (filter) => M().list('unit').filter(filter || (() => true)).map(u => [u.code, u.code + ' · ' + L(u.km, u.en || u.km)]);
  const codes = kind => M().list(kind).map(x => x.code);

  /* ── form fields of each record (nothing is filled in on create) ── */
  const FIELDS = {
    unit: () => [
      { id: 'code', km: 'លេខកូដ', en: 'Code', req: 1, half: 1, ph: 'KC' },
      { id: 'type', km: 'ប្រភេទ', en: 'Type', req: 1, half: 1, type: 'select', opts: opts(M().UNIT_TYPES) },
      { id: 'km', km: 'ឈ្មោះ (ខ្មែរ)', en: 'Name (Khmer)', req: 1, half: 1 },
      { id: 'en', km: 'ឈ្មោះ (អង់គ្លេស)', en: 'Name (English)', half: 1 },
      { id: 'parent', km: 'អង្គភាពមេ', en: 'Parent unit', half: 1, type: 'select', opts: unitOpts(u => u.type !== 'branch'), hint: L('ត្រូវបំពេញសម្រាប់សាខា', 'Required for a branch') },
      { id: 'status', km: 'ស្ថានភាព', en: 'Status', req: 1, half: 1, type: 'select', opts: opts(M().STATUS) },
      { id: 'note', km: 'ចំណាំ', en: 'Note', type: 'textarea' },
    ],
    feeder: x => [
      { id: 'code', km: 'លេខកូដ Feeder', en: 'Feeder code', req: 1, half: 1, ph: 'GS01-F40' },
      { id: 'gs', km: 'GS', en: 'GS', req: 1, half: 1, type: 'select', opts: M().gsList().map(g => [g[0], g[0] + ' · ' + g[1]]), hint: L('តាមប្លង់បណ្តាញជាតិ', 'From the national SLD') },
      { id: 'bay', km: 'ទ្វារចរន្ត Feeder (ទិន្នន័យមេបញ្ជូន)', en: 'Feeder bay (Transmission master data)', half: 1, type: 'select', opts: M().baysOfGs(x && x.gs).map(b => [b.id, b.bay]), hint: L('មានតែ GS ដែលមានក្នុងទិន្នន័យមេបញ្ជូន', 'Only for GS in Transmission master data') },
      { id: 'kv', km: 'តង់ស្យុង (kV)', en: 'Voltage (kV)', req: 1, half: 1, type: 'select', opts: M().KV.map(v => [v, v + ' kV']) },
      { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: unitOpts() },
      { id: 'status', km: 'ស្ថានភាព', en: 'Status', req: 1, half: 1, type: 'select', opts: opts(M().STATUS) },
      { id: 'since', km: 'ថ្ងៃចាប់ពី', en: 'Since', req: 1, half: 1, type: 'date' },
      { id: 'note', km: 'ចំណាំ', en: 'Note', type: 'textarea' },
    ],
    pair: () => [
      { id: 'code', km: 'លេខកូដគូ', en: 'Pair code', req: 1, half: 1, ph: 'P5' },
      { id: 'since', km: 'ថ្ងៃចាប់ពី', en: 'Since', req: 1, half: 1, type: 'date' },
      { id: 'a', km: 'Feeder A', en: 'Feeder A', req: 1, half: 1, type: 'select', opts: codes('feeder').map(c => [c, c]) },
      { id: 'b', km: 'Feeder B', en: 'Feeder B', req: 1, half: 1, type: 'select', opts: codes('feeder').map(c => [c, c]) },
      { id: 'order', km: 'លំដាប់កាប៊ីនតាមខ្សែ (ពី Feeder A ទៅ B)', en: 'Cabins in line order (from feeder A to B)', req: 1, type: 'textarea', ph: 'P101, P138, P175', hint: L('លេខកូដកាប៊ីន បំបែកដោយក្បៀស', 'Cabin codes separated by commas'), dl: 'cabin' },
      { id: 'op', km: 'Open point ដំបូង (បន្ទាប់ពីកាប៊ីនទី)', en: 'First open point (after cabin #)', req: 1, half: 1, type: 'number' },
      { id: 'note', km: 'ចំណាំ', en: 'Note', half: 1 },
    ],
    xfer: () => [
      { id: 'date', km: 'ថ្ងៃ', en: 'Date', req: 1, half: 1, type: 'date' },
      { id: 'time', km: 'ម៉ោង', en: 'Time', req: 1, half: 1, type: 'time' },
      { id: 'from', km: 'Feeder ពី', en: 'From feeder', req: 1, half: 1, type: 'select', opts: codes('feeder').map(c => [c, c]) },
      { id: 'to', km: 'Feeder ទៅ', en: 'To feeder', req: 1, half: 1, type: 'select', opts: codes('feeder').map(c => [c, c]) },
      { id: 'cabins', km: 'កាប៊ីនដែលផ្ទេរ', en: 'Cabins moved', req: 1, type: 'textarea', ph: 'P101, P138', hint: L('លេខកូដកាប៊ីន បំបែកដោយក្បៀស', 'Cabin codes separated by commas') },
      { id: 'until', km: 'បណ្តោះអាសន្នដល់ថ្ងៃ', en: 'Temporary until', half: 1, type: 'date', hint: L('ទុកទទេ ប្រសិនបើផ្ទេរជាអចិន្ត្រៃយ៍', 'Leave empty for a permanent transfer') },
      { id: 'reason', km: 'មូលហេតុ', en: 'Reason', req: 1, half: 1 },
    ],
    cabin: () => [
      { id: 'code', km: 'លេខកូដកាប៊ីន', en: 'Cabin code', req: 1, half: 1, ph: 'P548' },
      { id: 'name', km: 'ឈ្មោះ ឬទីតាំង', en: 'Name or place', half: 1 },
      { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: unitOpts() },
      { id: 'feeder', km: 'Feeder', en: 'Feeder', req: 1, half: 1, type: 'select', opts: codes('feeder').map(c => [c, c]) },
      { id: 'type', km: 'ប្រភេទ', en: 'Type', req: 1, half: 1, type: 'select', opts: opts(M().CAB_TYPES) },
      { id: 'owner', km: 'ម្ចាស់', en: 'Owner', req: 1, half: 1, type: 'select', opts: opts(M().OWNERS) },
      { id: 'kva', km: 'ទំហំ (kVA)', en: 'Size (kVA)', req: 1, half: 1, type: 'number' },
      { id: 'kv', km: 'តង់ស្យុង (kV)', en: 'Voltage (kV)', req: 1, half: 1, type: 'select', opts: M().KV.map(v => [v, v + ' kV']) },
      { id: 'ct', km: 'CT', en: 'CT', half: 1, ph: '1500/5A' },
      { id: 'noload', km: 'No Load Loss (kWh/ខែ)', en: 'No-load loss (kWh/month)', half: 1, type: 'number' },
      { id: 'gps', km: 'GPS (GIS)', en: 'GPS (GIS)', half: 1, ph: '11.5564, 104.9282' },
      { id: 'status', km: 'ស្ថានភាព', en: 'Status', req: 1, half: 1, type: 'select', opts: opts(M().CAB_STATUS) },
      { id: 'since', km: 'ថ្ងៃភ្ជាប់', en: 'Connected on', req: 1, half: 1, type: 'date' },
      { id: 'note', km: 'ចំណាំ', en: 'Note', half: 1 },
    ],
    meter: () => [
      { step: L('១. នាឡិកាស្ទង់ (ដូចទម្រង់ផលិតកម្ម និងបញ្ជូន)', '1. Meter (same form as Generation and Transmission)') },
      { id: 'serial', km: 'លេខសេរី', en: 'Serial number', req: 1, half: 1 },
      { id: 'brand', km: 'ម៉ាក', en: 'Brand', req: 1, half: 1, type: 'select', opts: M().BRANDS.map(b => [b, b]) },
      { id: 'model', km: 'ម៉ូដែល', en: 'Model', half: 1 },
      { id: 'type', km: 'ប្រភេទឧបករណ៍', en: 'Device type', req: 1, half: 1, type: 'select', opts: M().TYPES.map(b => [b, b]) },
      { id: 'mult', km: 'មេគុណ (CT × VT)', en: 'Multiplier (CT × VT)', req: 1, half: 1, type: 'number' },
      { id: 'digits', km: 'ខ្ទង់អំណាន', en: 'Reading digits', req: 1, half: 1, type: 'number' },
      { id: 'dec', km: 'ខ្ទង់ទសភាគ', en: 'Decimals', req: 1, half: 1, type: 'number' },
      { id: 'regs', km: 'Register', en: 'Registers', req: 1, type: 'regs' },
      { step: L('២. កាប៊ីន និងការទទួលទិន្នន័យ', '2. Cabin and data') },
      { id: 'cabin', km: 'កាប៊ីន', en: 'Cabin', req: 1, half: 1, dl: 'cabin', ph: 'P548' },
      { id: 'role', km: 'តួនាទី', en: 'Role', half: 1, type: 'static', value: 'EDC CHECK' },
      { id: 'comm', km: 'វិធីទទួលទិន្នន័យ', en: 'How data comes in', req: 1, half: 1, type: 'select', opts: opts(M().COMM) },
      { id: 'readAt', km: 'ម៉ោងស្រង់', en: 'Reading time', req: 1, half: 1, type: 'select', opts: opts(M().READ_AT) },
      { id: 'battery', km: 'ស្ថានភាពថ្ម', en: 'Battery', half: 1, type: 'select', opts: opts(M().BATTERY), hint: L('កំណត់ហេតុ ១៩-១១-២០២៦៖ ថ្មឆាប់អស់', 'Meeting 19-11-2026: batteries run down fast') },
      { id: 'batDate', km: 'ថ្ងៃប្តូរថ្ម', en: 'Battery changed on', half: 1, type: 'date' },
      { id: 'note', km: 'ចំណាំ', en: 'Note' },
    ],
    plan: x => [
      { id: 'year', km: 'ឆ្នាំ', en: 'Year', req: 1, half: 1, type: 'number', ph: '2027', lock: !!x },
      { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: [['EDC', L('សរុប EDC', 'EDC total')]].concat(unitOpts(u => u.type !== 'branch')), lock: !!x },
      { id: 'sales', km: 'ថាមពលលក់ (kWh)', en: 'Energy sold (kWh)', req: 1, half: 1, type: 'number' },
      { id: 'pct', km: 'Loss % ផែនការ', en: 'Loss % plan', req: 1, half: 1, type: 'number', hint: x && x.year === M().PLAN_YEAR ? L('ដូចគ្នានឹង ការកំណត់ › ផែនការ', 'The same value as Setup › Plans') : '' },
      { id: 'budget', km: 'Budget ថាមពលចែកចាយ (kWh)', en: 'Dispatch budget (kWh)', half: 1, type: 'number' },
      { id: 'note', km: 'ចំណាំ', en: 'Note', half: 1 },
    ].concat(x ? [{ id: 'reason', km: 'មូលហេតុនៃការកែប្រែ', en: 'Reason for the change', req: 1 }] : []),
    insp: () => {
      const own = !M().canEdit() && Access.province();
      return [
        { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: unitOpts(u => !own || u.code.toLowerCase() === own) },
        { id: 'month', km: 'ខែរបស់ Loss', en: 'Loss month', req: 1, half: 1, type: 'month' },
        { id: 'cabin', km: 'កាប៊ីន ឬបន្ទប់ភ្លើង', en: 'Cabin or switch room', req: 1, half: 1, dl: 'cabin' },
        { id: 'cust', km: 'ចំនួនអតិថិជន', en: 'Customers', half: 1, type: 'number', hint: L('ពី Billing', 'From Billing') },
        { id: 'pct', km: 'Loss %', en: 'Loss %', half: 1, type: 'number' },
        { id: 'kwh', km: 'Loss kWh', en: 'Loss kWh', half: 1, type: 'number' },
        { id: 'cause', km: 'មូលហេតុ', en: 'Cause', req: 1, half: 1, type: 'select', opts: M().CAUSES.map(c => [c[0], (c[1] === 'other' ? L('ផ្សេង', 'Other') : c[1]) + ' · ' + L(c[2], c[3])]) },
        { id: 'detail', km: 'ពិពណ៌នាមូលហេតុ', en: 'Cause details', half: 1, hint: L('ត្រូវបំពេញ ពេលជ្រើស «ផ្សេងៗ»', 'Required when “Other” is chosen') },
        { id: 'status', km: 'ស្ថានភាព', en: 'Status', req: 1, half: 1, type: 'select', opts: opts(M().INSP_STATUS) },
        { id: 'date', km: 'ថ្ងៃពិនិត្យ', en: 'Inspected on', half: 1, type: 'date' },
        { id: 'by', km: 'អ្នកពិនិត្យ', en: 'Inspector', half: 1 },
        { id: 'result', km: 'លទ្ធផល', en: 'Result', half: 1, hint: L('ត្រូវបំពេញ ពេលពិនិត្យរួច', 'Required once inspected') },
        { id: 'other', km: 'ផ្សេងៗ', en: 'Other', type: 'textarea', ph: L('ឧ. មិនប្រើ Multidrive', 'e.g. MultiDrive not used') },
      ];
    },
  };

  /* ── the form ── */
  function field(f, v) {
    if (f.step) return `<div class="gm-step">${f.step}</div>`;
    const id = 'dm-' + f.id, val = v === undefined || v === null ? '' : v;
    const dis = f.lock ? ' disabled' : '';
    let input;
    if (f.type === 'select') input = `<select class="form-input" id="${id}"${dis}><option value="">—</option>${f.opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
    else if (f.type === 'textarea') input = `<textarea class="form-input" id="${id}" rows="2" placeholder="${esc(f.ph || '')}"${f.dl ? ` list="dm-dl-${f.dl}"` : ''}>${esc(val)}</textarea>`;
    else if (f.type === 'static') input = `<div class="form-static">${esc(f.value)}</div>`;
    else if (f.type === 'month') input = `<div${val ? '' : ' data-myp-empty'}>${UI.monthYearPicker({ id, value: val || DataService.getMonth() })}</div>`;
    else if (f.type === 'regs') {
      const on = new Set(Array.isArray(val) ? val : []);
      input = `<div id="${id}" style="display:flex;flex-wrap:wrap;gap:6px 14px">${GenConf.regs().map(r => `<label class="muted-sm" style="display:flex;gap:5px;align-items:center"><input type="checkbox" value="${esc(r.code)}"${on.has(r.code) ? ' checked' : ''}> ${esc(r.code)} · ${esc(r.unit)}${r.note ? ' ' + esc(r.note) : ''}</label>`).join('')}</div>`;
    } else input = `<input class="form-input" id="${id}" type="${f.type || 'text'}"${f.type === 'number' ? ' step="any"' : ''} value="${esc(val)}" placeholder="${esc(f.ph || '')}"${f.dl ? ` list="dm-dl-${f.dl}"` : ''}${dis}>`;
    return `<div class="form-group" data-f="${f.id}"><label class="form-label">${L(f.km, f.en)}${f.req ? ' <span class="req">*</span>' : ''}</label>${input}${f.hint ? `<div class="form-hint">${f.hint}</div>` : ''}</div>`;
  }
  function layout(fields, rec) {
    const out = []; let buf = [];
    const flush = () => { if (buf.length) out.push(`<div class="form-row">${buf.join('')}</div>`); buf = []; };
    fields.forEach(f => { const h = field(f, rec ? rec[f.id] : ''); if (f.half && !f.step) { buf.push(h); if (buf.length === 2) flush(); } else { flush(); out.push(h); } });
    flush();
    return out.join('');
  }
  function read(bd, fields) {
    const v = {};
    fields.filter(f => f.id && f.type !== 'static').forEach(f => {
      const el = bd.querySelector('#dm-' + f.id);
      if (f.type === 'regs') v[f.id] = [...el.querySelectorAll('input:checked')].map(c => c.value);
      else v[f.id] = el ? el.value.trim() : '';
    });
    return v;
  }
  function openForm(kind, rec) {
    const fields = FIELDS[kind](rec);
    const name = L(...M().NAME[kind]);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    const dl = `<datalist id="dm-dl-cabin">${M().list('cabin').map(c => `<option value="${esc(c.code)}">`).join('')}</datalist>`;
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${(rec ? L('កែប្រែ', 'Edit') : L('បង្កើត', 'Create')) + ' ' + esc(name)}${rec ? ' · ' + esc(rec.code || rec.serial || rec.cabin || '') : ''}</div></div>
      <div class="modal-body">${dl}<div data-body>${layout(fields, rec)}</div><div data-err></div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ត្រូវបំពេញ', 'are required')}</div></div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    UI.bindMonthYearPicker(bd);
    /* an empty month: the picker shows a prompt, not a month (nothing is filled in) */
    bd.querySelectorAll('[data-myp-empty]').forEach(w => {
      const h = w.querySelector('input[type=hidden]');
      h.value = ''; w.querySelector('.myp-val').textContent = L('ជ្រើសខែ', 'Choose the month');
      /* the picker takes its year from the value when it opens: lend it this month for that moment only */
      w.addEventListener('click', e => {
        if (h.value || !e.target.closest('.myp-btn')) return;
        h.value = DataService.getMonth();
        setTimeout(() => { if (h.value === DataService.getMonth() && w.querySelector('.myp-val').textContent === L('ជ្រើសខែ', 'Choose the month')) { h.value = ''; w.querySelectorAll('.myp-m.active').forEach(x => x.classList.remove('active')); } }, 0);
      }, true);
    });
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    /* a feeder bay belongs to the GS: the list changes with the GS */
    if (kind === 'feeder') bd.querySelector('#dm-gs').onchange = e => {
      const sel = bd.querySelector('#dm-bay'), bays = M().baysOfGs(e.target.value);
      sel.innerHTML = '<option value="">—</option>' + bays.map(b => `<option value="${esc(b.id)}">${esc(b.bay)}</option>`).join('');
      sel.disabled = !bays.length;
    };
    if (kind === 'feeder') bd.querySelector('#dm-bay').disabled = !M().baysOfGs(rec && rec.gs).length;
    bd.querySelector('[data-ok]').onclick = () => {
      const v = read(bd, fields);
      if (rec) fields.filter(f => f.lock).forEach(f => { v[f.id] = rec[f.id]; });
      if (kind === 'meter') v.role = 'EDC CHECK';
      const r = M().save(kind, v, rec && rec.id);
      if (r.errors.length) {
        bd.querySelector('[data-err]').innerHTML = `<div style="color:var(--c-error);font-size:13px;margin:6px 0;line-height:1.6">${r.errors.map(t => UI.icon('alert-triangle', { cls: 'ic-inline' }) + ' ' + esc(t)).join('<br>')}</div>`;
        bd.querySelectorAll('.form-group[data-f]').forEach(g => {
          const f = fields.find(x => x.id === g.dataset.f), el = g.querySelector('input:not([type=checkbox]), select, textarea');
          const empty = f.type === 'regs' ? !v.regs.length : el && !String(el.value).trim();
          g.querySelectorAll('.form-input').forEach(x => x.classList.toggle('is-invalid', !!(f.req && empty)));
        });
        return;
      }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }
  const del = (kind, id) => {
    const x = M().find(kind, id); if (!x) return;
    Modal.confirm({ title: L('លុប', 'Delete') + ' ' + L(...M().NAME[kind]), message: esc(x.code || x.serial || x.cabin || x.date || ''), confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
      onConfirm: () => { const e = M().remove(kind, id); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success', e.length ? 5000 : undefined); if (!e.length) Router.reload(); } });
  };
  const acts = (kind, id, ok) => ok ? `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-dm-edit="${kind}|${id}">${L('កែប្រែ', 'Edit')}</button>${kind === 'plan' ? '' : ` <button class="btn btn-ghost btn-sm" data-dm-del="${kind}|${id}">${L('លុប', 'Delete')}</button>`}</span>` : '';

  /* ── tables ── */
  const chip = (t, tone) => `<span class="badge badge-${tone || 'neutral'}">${esc(t)}</span>`;
  const stChip = s => chip(M().lab(M().CAB_STATUS.concat(M().STATUS), s), s === 'active' ? 'success' : s === 'empty' ? 'warning' : 'neutral');
  function view(kind) {
    const ed = M().canEdit(), q = _q.toLowerCase();
    const hit = (...t) => !q || t.join(' ').toLowerCase().includes(q);
    const un = c => esc(M().unitName(c));
    let cols, rows;
    if (kind === 'unit') {
      const all = M().list('unit').filter(u => hit(u.code, u.km, u.en));
      cols = ['លេខកូដ|Code', 'ឈ្មោះ|Name', 'ប្រភេទ|Type', 'អង្គភាពមេ|Parent', 'Feeder|Feeders', 'កាប៊ីន|Cabins', 'ស្ថានភាព|Status', ''];
      const FD = M().list('feeder'), CB = M().list('cabin');
      rows = all.map(u => [`<strong>${esc(u.code)}</strong>`, esc(L(u.km, u.en || u.km)), M().lab(M().UNIT_TYPES, u.type), u.parent ? un(u.parent) : dash(''),
        FD.filter(f => f.unit === u.code).length || dash(''), CB.filter(c => c.unit === u.code).length || dash(''), stChip(u.status), acts('unit', u.id, ed)]);
    } else if (kind === 'feeder') {
      const all = M().list('feeder').filter(f => hit(f.code, f.gs, f.unit));
      cols = ['លេខកូដ|Code', 'GS|GS', 'ទ្វារចរន្ត|Bay', 'kV|kV', 'អង្គភាព|Unit', 'គូ|Pair', 'កាប៊ីន|Cabins', 'ចំណាំ|Note', 'ចាប់ពី|Since', 'ស្ថានភាព|Status', ''];
      const PR = M().list('pair'), CB = M().list('cabin');
      rows = all.map(f => { const b = f.bay && typeof TrnSite !== 'undefined' ? TrnSite.bay(f.bay) : null, p = PR.find(x => x.a === f.code || x.b === f.code);
        return [`<strong>${esc(f.code)}</strong>`, esc(f.gs), b ? esc(b.bay) : dash(''), esc(f.kv), un(f.unit), p ? esc(p.code) : dash(''), CB.filter(c => c.feeder === f.code).length || dash(''), `<span class="muted-sm">${dash(f.note)}</span>`, esc(f.since), stChip(f.status), acts('feeder', f.id, ed)]; });
    } else if (kind === 'pair') {
      const all = M().list('pair').filter(p => hit(p.code, p.a, p.b));
      cols = ['គូ|Pair', 'Feeder A|Feeder A', 'Feeder B|Feeder B', 'កាប៊ីន|Cabins', 'Open point ដំបូង|First open point', 'ចាប់ពី|Since', 'ចំណាំ|Note', ''];
      rows = all.map(p => { const cs = M().orderOf(p.order);
        return [`<strong>${esc(p.code)}</strong>`, esc(p.a), esc(p.b), cs.length, L(`បន្ទាប់ពីកាប៊ីនទី ${p.op} (${esc(cs[p.op - 1] || '—')})`, `after cabin #${p.op} (${esc(cs[p.op - 1] || '—')})`), esc(p.since), dash(p.note), acts('pair', p.id, ed)]; });
    } else if (kind === 'xfer') {
      const all = M().list('xfer').filter(t => hit(t.from, t.to, t.cabins, t.reason)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
      const now = new Date().toISOString().slice(0, 10);
      cols = ['ថ្ងៃ ម៉ោង|Date, time', 'ពី|From', 'ទៅ|To', 'កាប៊ីន|Cabins', 'រយៈពេល|Duration', 'មូលហេតុ|Reason', ''];
      rows = all.map(t => [`<span class="nw">${esc(t.date)} ${esc(t.time)}</span>`, esc(t.from), esc(t.to), `<span class="muted-sm">${esc(t.cabins)}</span>`,
        t.until ? chip(L('បណ្តោះអាសន្នដល់ ', 'Temporary until ') + t.until, t.until >= now ? 'warning' : 'neutral') : chip(L('អចិន្ត្រៃយ៍', 'Permanent')), esc(t.reason), acts('xfer', t.id, ed)]);
    } else if (kind === 'cabin') {
      const all = M().list('cabin').filter(c => (!_unit || c.unit === _unit) && (!_st || c.status === _st) && hit(c.code, c.name, c.feeder, c.note));
      cols = ['លេខកូដ|Code', 'ឈ្មោះ ឬទីតាំង|Name or place', 'អង្គភាព|Unit', 'Feeder|Feeder', 'ប្រភេទ|Type', 'ម្ចាស់|Owner', 'kVA|kVA', 'CT|CT', 'No Load Loss|No-load loss', 'EDC CHECK|EDC CHECK', 'ស្ថានភាព|Status', ''];
      rows = all.slice(0, 300).map(c => { const m = M().list('meter').find(x => x.cabin === c.code);
        return [`<strong>${esc(c.code)}</strong>`, dash(c.name), esc(c.unit), esc(c.feeder), M().lab(M().CAB_TYPES, c.type), M().lab(M().OWNERS, c.owner), n0(c.kva), dash(c.ct), n0(c.noload), m ? esc(m.serial) : dash(''), stChip(c.status), acts('cabin', c.id, ed)]; });
    } else if (kind === 'meter') {
      const all = M().list('meter').filter(m => hit(m.serial, m.cabin, m.brand));
      cols = ['លេខសេរី|Serial', 'ម៉ាក|Brand', 'ប្រភេទ|Type', 'មេគុណ|Multiplier', 'Register|Registers', 'កាប៊ីន|Cabin', 'ការទទួលទិន្នន័យ|Data', 'ម៉ោងស្រង់|Reading', 'ថ្ម|Battery', ''];
      rows = all.map(m => [`<strong>${esc(m.serial)}</strong>`, esc(m.brand), esc(m.type), '×' + UI.num(+m.mult), esc((m.regs || []).join(', ')), esc(m.cabin), M().lab(M().COMM, m.comm), M().lab(M().READ_AT, m.readAt),
        m.battery ? chip(M().lab(M().BATTERY, m.battery) + (m.batDate ? ' · ' + m.batDate : ''), m.battery === 'low' ? 'warning' : 'neutral') : dash(''), acts('meter', m.id, ed)]);
    } else {
      const all = M().plans().filter(p => hit(p.year, p.unit, M().unitName(p.unit))).sort((a, b) => b.year.localeCompare(a.year) || (a.unit === 'EDC' ? -1 : b.unit === 'EDC' ? 1 : a.unit.localeCompare(b.unit)));
      cols = ['ឆ្នាំ|Year', 'អង្គភាព|Unit', 'ថាមពលលក់ (kWh)|Energy sold (kWh)|r', 'Loss %|Loss %|r', 'ថាមពលចែកចាយត្រូវការ (kWh)|Dispatch needed (kWh)|r', 'Budget ថាមពលចែកចាយ (kWh)|Dispatch budget (kWh)|r', 'ចំណាំ|Note', ''];
      rows = all.map(p => { const need = p.sales !== '' && p.pct !== '' && +p.pct < 100 ? +p.sales / (1 - p.pct / 100) : null;
        return { cls: p.unit === 'EDC' ? 'row-hl' : '', cells: [esc(p.year), p.unit === 'EDC' ? `<strong>${un(p.unit)}</strong>` : un(p.unit), p.sales === '' ? `<span class="muted-sm">${L('មិនទាន់បញ្ចូល', 'Not entered')}</span>` : UI.num(+p.sales, 0),
          p.pct === '' || p.pct === null ? dash('') : (+p.pct).toFixed(2) + '%', need === null ? dash('') : UI.num(need, 0), n0(p.budget), dash(p.note), acts('plan', p.id, Access.canEditPlan('dst'))] }; });
    }
    const head = cols.map(c => { const [km, en, r] = c.split('|'); return { label: c ? L(km, en) : '', align: r ? 'r' : '' }; });
    return { head, rows };
  }

  const NOTE = {
    unit: ['ភ្នំពេញ ១៥ ខេត្ត និងសាខា (LBP 09-2026)', 'Phnom Penh, 15 provinces and branches (LBP 09-2026)'],
    feeder: ['ថាមពល E នៃ Feeder មកពីនាយកដ្ឋានបញ្ជូន · ទ្វារចរន្តភ្ជាប់ទិន្នន័យមេបញ្ជូន', 'Feeder energy E comes from Transmission · the bay links to Transmission master data'],
    pair: ['Loss Feeder គណនាតាមគូ (F1 + F2) ព្រោះ Open point ផ្លាស់ទី', 'Feeder loss is computed by pair (F1 + F2) because the open point moves'],
    xfer: ['កំណត់ហេតុ ១៩-១១-២០២៦៖ ផ្ទេរបន្ទុកពាក់កណ្តាលខែ ត្រូវកត់ថ្ងៃ និងម៉ោង', 'Meeting 19-11-2026: a load transfer in mid-month is recorded with its date and time'],
    cabin: ['P548, K022 · ចំនួនអតិថិជនមកពី Billing មិនបញ្ចូលនៅទីនេះ', 'P548, K022 · customer counts come from Billing, not entered here'],
    meter: ['ការសិក្សា៖ EDC CHECK 42 កាប៊ីន មិនទាន់មានលេខសេរីក្នុងឯកសារ · បញ្ចូលនៅទីនេះ', 'Study: 42 EDC CHECK cabins have no serial in the documents yet · enter them here'],
    plan: ['LBP 09-2026 · Loss % ២០២៦ ដូចគ្នានឹង ការកំណត់ › ផែនការ', 'LBP 09-2026 · the 2026 loss % is the same as Setup › Plans'],
  };

  function master() {
    const ed = M().canEdit(), canAdd = _tab === 'plan' ? Access.canEditPlan('dst') : ed;
    const v = view(_tab), n = k => M().list(k).length;
    const units = M().list('unit');
    const filters = _tab === 'cabin' ? `<select class="filter-select" id="dm-unit"><option value="">${L('អង្គភាពទាំងអស់', 'All units')}</option>${units.map(u => `<option value="${esc(u.code)}"${u.code === _unit ? ' selected' : ''}>${esc(u.code)}</option>`).join('')}</select>
        <select class="filter-select" id="dm-st"><option value="">${L('ស្ថានភាពទាំងអស់', 'All statuses')}</option>${M().CAB_STATUS.map(s => `<option value="${s[0]}"${s[0] === _st ? ' selected' : ''}>${L(s[1], s[2])}</option>`).join('')}</select>` : '';
    return {
      actions: canAdd ? `<button class="btn btn-primary btn-sm" id="dm-add">${UI.icon('plus')} ${L('បង្កើត', 'Create')} ${esc(L(...M().NAME[_tab]))}</button>` : '',
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('អង្គភាព', 'Units'), value: n('unit'), sub: L('ភ្នំពេញ ខេត្ត និងសាខា', 'Phnom Penh, provinces, branches') })}
          ${UI.kpi({ label: 'Feeder', value: n('feeder'), sub: n('pair') + ' ' + L('គូ Feeder', 'feeder pairs') })}
          ${UI.kpi({ label: L('កាប៊ីន', 'Cabins'), value: n('cabin'), sub: M().list('cabin').filter(c => c.status === 'empty').length + ' ' + L('ទទេ មិនទាន់ប្រើ', 'empty, not used yet') })}
          ${UI.kpi({ label: 'EDC CHECK', value: n('meter'), sub: L('ការសិក្សា៖ 42 កាប៊ីន', 'Study: 42 cabins'), tone: n('meter') < 42 ? 'warn' : 'ok' })}
        </div>
        <div style="margin:0 0 var(--space-md);display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <div class="view-switcher">${TABS.map(([k, km, en]) => `<button class="view-btn${_tab === k ? ' active' : ''}" data-dm-tab="${k}">${L(km, en)} <span class="muted-sm">${n(k)}</span></button>`).join('')}</div>
          <input class="form-input" id="dm-q" placeholder="${L('ស្វែងរក…', 'Search…')}" value="${esc(_q)}" style="height:32px;width:180px">${filters}
        </div>` +
        UI.card({ title: esc(L(...M().NAME[_tab])), sub: L(...NOTE[_tab]) + (ed || _tab === 'plan' ? '' : ' · ' + L('មើលប៉ុណ្ណោះ', 'Read only')),
          body: UI.table(v.head, v.rows, { empty: L('មិនទាន់មាន', 'None yet') }) + (_tab === 'cabin' && v.rows.length >= 300 ? `<div class="note-line">${L('បង្ហាញ 300 ជួរដំបូង · ប្រើការស្វែងរក', 'First 300 rows shown · use the search')}</div>` : ''), cls: 'pin-list' }),
      bind($c) { bindCommon($c, _tab); },
    };
  }

  function inspect() {
    const own = !M().canEdit() && Access.province();
    const all = M().list('insp').filter(x => (!own || String(x.unit).toLowerCase() === own) && (!_unit || x.unit === _unit) && (!_st || x.status === _st)
      && (!_q || [x.unit, x.cabin, x.result, x.by, x.detail].join(' ').toLowerCase().includes(_q.toLowerCase()))).sort((a, b) => b.month.localeCompare(a.month));
    const cat = c => (M().cause(c) || [])[1];
    const cnt = (f) => all.filter(f).length;
    const can = M().canInspect(own || '');
    const rows = all.map(x => { const c = M().cause(x.cause), k = c ? c[1] : '';
      return [esc(x.unit), UI.monthLabel(x.month), `<strong>${esc(x.cabin)}</strong>`, n0(x.cust), x.pct === '' || x.pct == null || isNaN(+x.pct) ? dash('') : (+x.pct).toFixed(2) + '%', n0(x.kwh),
        `${k ? chip(k === 'other' ? L('ផ្សេង', 'Other') : k, k === 'NTL' ? 'error' : k === 'TL' ? 'warning' : 'neutral') : ''} ${c ? esc(L(c[2], c[3])) : ''}${x.detail ? `<div class="muted-sm">${esc(x.detail)}</div>` : ''}`,
        dash(x.result), dash(x.by), dash(x.date), chip(M().lab(M().INSP_STATUS, x.status), x.status === 'done' || x.status === 'closed' ? 'success' : x.status === 'doing' ? 'warning' : 'neutral'),
        M().canInspect(x.unit) ? acts('insp', x.id, true) : ''];
    });
    const units = [...new Set(M().list('insp').map(x => x.unit))].filter(u => !own || u.toLowerCase() === own);
    return {
      actions: can ? `<button class="btn btn-primary btn-sm" id="dm-add">${UI.icon('plus')} ${L('កត់ត្រាការចុះពិនិត្យ', 'Record an inspection')}</button>` : '',
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('មិនទាន់ពិនិត្យ', 'Not inspected yet'), value: cnt(x => x.status === 'open'), tone: cnt(x => x.status === 'open') ? 'warn' : 'ok' })}
          ${UI.kpi({ label: L('ពិនិត្យរួច ឬបិទ', 'Inspected or closed'), value: cnt(x => ['done', 'closed'].includes(x.status)) })}
          ${UI.kpi({ label: 'Technical Loss', value: cnt(x => cat(x.cause) === 'TL'), sub: L('បន្ទុក ត្រង់ស្វូ កាត់ Feeder', 'load, transformer, feeder cut') })}
          ${UI.kpi({ label: 'Non-Technical Loss', value: cnt(x => cat(x.cause) === 'NTL'), sub: L('លួច កុងទ័រ Billing', 'theft, meter, billing') })}
        </div>
        <div style="margin:0 0 var(--space-md);display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <input class="form-input" id="dm-q" placeholder="${L('ស្វែងរក…', 'Search…')}" value="${esc(_q)}" style="height:32px;width:180px">
          ${own ? '' : `<select class="filter-select" id="dm-unit"><option value="">${L('អង្គភាពទាំងអស់', 'All units')}</option>${units.map(u => `<option value="${esc(u)}"${u === _unit ? ' selected' : ''}>${esc(M().unitName(u))}</option>`).join('')}</select>`}
          <select class="filter-select" id="dm-st"><option value="">${L('ស្ថានភាពទាំងអស់', 'All statuses')}</option>${M().INSP_STATUS.map(s => `<option value="${s[0]}"${s[0] === _st ? ' selected' : ''}>${L(s[1], s[2])}</option>`).join('')}</select>
        </div>` +
        UI.card({ title: L('ការចុះពិនិត្យកាប៊ីនដែល Loss ខ្ពស់', 'Inspections of high-loss cabins'),
          sub: L('កំណត់ហេតុ ១៩-១១-២០២៦ និងលិខិត ១៤៤២ · សាខាញែក Technical Loss ពី Non-Technical Loss', 'Meeting 19-11-2026 and letter 1442 · the branch separates technical from non-technical loss') + (own ? ' · ' + esc(M().unitName(own.toUpperCase())) : ''),
          body: UI.table(['អង្គភាព|Unit', 'ខែ|Month', 'កាប៊ីន|Cabin', 'អតិថិជន|Customers|r', 'Loss %|Loss %|r', 'Loss kWh|Loss kWh|r', 'មូលហេតុ|Cause', 'លទ្ធផល|Result', 'អ្នកពិនិត្យ|Inspector', 'ថ្ងៃពិនិត្យ|Inspected', 'ស្ថានភាព|Status', '']
            .map(c => { const [km, en, r] = c.split('|'); return { label: c ? L(km, en) : '', align: r ? 'r' : '' }; }), rows, { empty: L('មិនទាន់មានការចុះពិនិត្យ', 'No inspection yet') }), cls: 'pin-list' }),
      bind($c) { bindCommon($c, 'insp'); },
    };
  }

  function bindCommon($c, kind) {
    $c.querySelectorAll('[data-dm-tab]').forEach(b => b.onclick = () => { _tab = b.dataset.dmTab; _q = ''; _unit = ''; _st = ''; Router.reload(); });
    const q = $c.querySelector('#dm-q');
    if (q) { q.onchange = () => { _q = q.value.trim(); Router.reload(); }; q.onkeydown = e => { if (e.key === 'Enter') q.onchange(); }; }
    const u = $c.querySelector('#dm-unit'); if (u) u.onchange = () => { _unit = u.value; Router.reload(); };
    const s = $c.querySelector('#dm-st'); if (s) s.onchange = () => { _st = s.value; Router.reload(); };
    const add = document.getElementById('dm-add'); if (add) add.onclick = () => openForm(kind, null);
    $c.querySelectorAll('[data-dm-edit]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.dmEdit.split('|'); const x = k === 'plan' ? M().plans().find(p => p.id === id) : M().find(k, id); if (x) openForm(k, x); });
    $c.querySelectorAll('[data-dm-del]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.dmDel.split('|'); del(k, id); });
    UI.pinList($c);
  }

  let _path = '';
  function mount(params, path) {
    if (path !== _path) { _q = ''; _unit = ''; _st = ''; _path = path; }
    const $c = document.getElementById('content');
    const body = path === '/dst/inspect' ? inspect() : master();
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: path === '/dst/inspect' ? L('ការចុះពិនិត្យ និងលទ្ធផល TL / NTL', 'Inspections and their TL / NTL result') : L('ទិន្នន័យមេ និងកំណត់ត្រារបស់នាយកដ្ឋានអាជីវកម្មចែកចាយ', 'Master data and records of the Distribution Business Dept'),
      tabs: Sidebar.groupItems('dst'), active: path, month: false, actions: body.actions || '' }) + body.html;
    UI.bindPage($c);
    body.bind($c);
  }
  return { mount, unmount() {} };
})();
