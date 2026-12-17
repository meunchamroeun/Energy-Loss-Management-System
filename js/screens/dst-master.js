'use strict';
/* ═══════════════════════════════════════════════════════════
   DstMasterScreen — Distribution Business Dept
   /dst/master   master data: units, feeders, cabins, yearly plans (DstMaster) — only
                 document-backed tables and fields (LBP 09-2026, DP plan 18-11-2026,
                 P548, K022, letter 1442 KPC).
   /dst/inspect  site inspections of high-loss cabins (TL / NTL): the Distribution
                 Dept everywhere, a province for its own unit only.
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

  const cabinPageSize = 300;
  let cabinPage = 0;
  const opts = list => list.map(o => [o[0], L(o[1], o[2])]);
  const unitOpts = (filter) => M().list('unit').filter(filter || (() => true)).map(u => [u.code, u.code + ' · ' + L(u.km, u.en || u.km)]);

  /* ── form fields of each record (nothing is filled in on create) ── */
  const FIELDS = {
    unit: () => [
      { id: 'code', km: 'លេខកូដ', en: 'Code', req: 1, half: 1, ph: 'KC' },
      { id: 'type', km: 'ប្រភេទ', en: 'Type', req: 1, half: 1, type: 'select', opts: opts(M().UNIT_TYPES) },
      { id: 'km', km: 'ឈ្មោះ (ខ្មែរ)', en: 'Name (Khmer)', req: 1, half: 1 },
      { id: 'parent', km: 'អង្គភាពមេ (សម្រាប់សាខា)', en: 'Parent unit (for branch)', half: 1, type: 'select', opts: unitOpts(u => u.type !== 'branch') },
    ],
    feeder: () => [
      { id: 'code', km: 'លេខកូដ Feeder', en: 'Feeder code', req: 1, half: 1, ph: 'GS01-F40' },
      { id: 'gs', km: 'GS', en: 'GS', req: 1, half: 1, type: 'select', opts: M().gsList().map(g => [g[0], g[0] + ' · ' + g[1]]), hint: L('តាមប្លង់បណ្តាញជាតិ', 'From the national SLD') },
      { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: unitOpts(u => u.type !== 'branch') },
      { id: 'note', km: 'ចរន្ត និងប្រភព', en: 'Rating and source', half: 1, ph: L('ឧ. ចរន្ត 400A · ប្លង់ DP 18-11-2026', 'e.g. Rating 400A · DP plan 18-11-2026') },
    ],
    cabin: () => [
      { id: 'code', km: 'លេខកូដកាប៊ីន', en: 'Cabin code', req: 1, half: 1, ph: 'P548' },
      { id: 'unit', km: 'អង្គភាព', en: 'Unit', half: 1, type: 'select', opts: unitOpts(u => u.type !== 'branch') },
      { id: 'note', km: 'ប្រភព', en: 'Source', ph: L('ឧ. ប្លង់ DP 18-11-2026', 'e.g. DP plan 18-11-2026') },
    ],
    plan: x => [
      { id: 'year', km: 'ឆ្នាំ', en: 'Year', req: 1, half: 1, type: 'number', ph: '2027', lock: !!x },
      { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: [['EDC', L('សរុប EDC', 'EDC total')]].concat(unitOpts(u => u.type !== 'branch')), lock: !!x },
      { id: 'sales', km: 'Budget ថាមពលលក់ (kWh)', en: 'Sales budget (kWh)', req: 1, half: 1, type: 'number' },
      { id: 'pct', km: 'Loss % ផែនការ', en: 'Loss % plan', req: 1, half: 1, type: 'number', hint: x && x.year === M().PLAN_YEAR ? L('ដូចគ្នានឹង ការកំណត់ › ផែនការ', 'The same value as Setup › Plans') : '' },
      { id: 'budget', km: 'Budget ថាមពលចែកចាយ (kWh)', en: 'Dispatch budget (kWh)', half: 1, type: 'number' },
    ].concat(x ? [{ id: 'reason', km: 'មូលហេតុនៃការកែប្រែ', en: 'Reason for the change', req: 1 }] : []),
    insp: () => {
      const own = !M().canEdit() && Access.province();
      return [
        { id: 'unit', km: 'អង្គភាព', en: 'Unit', req: 1, half: 1, type: 'select', opts: unitOpts(u => u.type !== 'branch' && (!own || u.code.toLowerCase() === own)) },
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
    const id = 'dm-' + f.id, val = v === undefined || v === null ? '' : v;
    const dis = f.lock ? ' disabled' : '';
    let input;
    if (f.type === 'select') input = `<select class="form-input" id="${id}"${dis}><option value="">—</option>${f.opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
    else if (f.type === 'textarea') input = `<textarea class="form-input" id="${id}" rows="2" placeholder="${esc(f.ph || '')}"${f.dl ? ` list="dm-dl-${f.dl}"` : ''}>${esc(val)}</textarea>`;
    else if (f.type === 'month') input = `<div${val ? '' : ' data-myp-empty'}>${UI.monthYearPicker({ id, value: val || DataService.getMonth() })}</div>`;
    else input = `<input class="form-input" id="${id}" type="${f.type || 'text'}"${f.type === 'number' ? ' step="any"' : ''} value="${esc(val)}" placeholder="${esc(f.ph || '')}"${f.dl ? ` list="dm-dl-${f.dl}"` : ''}${dis}>`;
    return `<div class="form-group" data-f="${f.id}"><label class="form-label">${L(f.km, f.en)}${f.req ? ' <span class="req">*</span>' : ''}</label>${input}${f.hint ? `<div class="form-hint">${f.hint}</div>` : ''}</div>`;
  }
  function layout(fields, rec) {
    const out = []; let buf = [];
    const flush = () => { if (buf.length) out.push(`<div class="form-row">${buf.join('')}</div>`); buf = []; };
    fields.forEach(f => { const h = field(f, rec ? rec[f.id] : ''); if (f.half) { buf.push(h); if (buf.length === 2) flush(); } else { flush(); out.push(h); } });
    flush();
    return out.join('');
  }
  function read(bd, fields) {
    const v = {};
    fields.filter(f => f.id).forEach(f => {
      const el = bd.querySelector('#dm-' + f.id);
      v[f.id] = el ? el.value.trim() : '';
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
      <div class="modal-header"><div class="modal-title">${(rec ? L('កែប្រែ', 'Edit') : L('បង្កើត', 'Create')) + ' ' + esc(name)}${rec ? ' · ' + esc(rec.code || rec.cabin || '') : ''}</div></div>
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
    if (kind === 'unit') {
      const typeEl = bd.querySelector('#dm-type'), parentGrp = bd.querySelector('[data-f="parent"]');
      const syncParent = () => { if (parentGrp) parentGrp.hidden = typeEl.value !== 'branch'; };
      typeEl.addEventListener('change', syncParent);
      syncParent();
    }
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      const v = read(bd, fields);
      if (rec) fields.filter(f => f.lock).forEach(f => { v[f.id] = rec[f.id]; });
      const r = M().save(kind, v, rec && rec.id);
      if (r.errors.length) {
        bd.querySelector('[data-err]').innerHTML = `<div style="color:var(--c-error);font-size:13px;margin:6px 0;line-height:1.6">${r.errors.map(t => UI.icon('alert-triangle', { cls: 'ic-inline' }) + ' ' + esc(t)).join('<br>')}</div>`;
        bd.querySelectorAll('.form-group[data-f]').forEach(g => {
          const f = fields.find(x => x.id === g.dataset.f), el = g.querySelector('input, select, textarea');
          const empty = el && !String(el.value).trim();
          g.querySelectorAll('.form-input').forEach(x => x.classList.toggle('is-invalid', !!(!g.hidden && f.req && empty)));
        });
        bd.querySelector('[data-err]').scrollIntoView({ block: 'nearest' });
        return;
      }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }
  const del = (kind, id) => {
    const x = M().find(kind, id); if (!x) return;
    Modal.confirm({ title: L('លុប', 'Delete') + ' ' + L(...M().NAME[kind]), message: esc(x.code || x.cabin || ''), confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
      onConfirm: () => { const e = M().remove(kind, id); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success', e.length ? 5000 : undefined); if (!e.length) Router.reload(); } });
  };
  const acts = (kind, id, ok) => ok ? `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-dm-edit="${kind}|${id}">${L('កែប្រែ', 'Edit')}</button>${kind === 'plan' ? '' : ` <button class="btn btn-ghost btn-sm" data-dm-del="${kind}|${id}">${L('លុប', 'Delete')}</button>`}</span>` : '';

  /* ── tables ── */
  const noDoc = () => `<span class="muted-sm" title="${L('ប្លង់ DP មានតែភ្នំពេញ និងកណ្តាល · អង្គភាពនេះមិនទាន់មានឯកសារ', 'The DP plan covers Phnom Penh & Kandal only · no document for this unit yet')}">${L('មិនទាន់មានឯកសារ', 'No document yet')}</span>`;
  const chip = (t, tone) => `<span class="badge badge-${tone || 'neutral'}">${esc(t)}</span>`;
  function view(kind) {
    const searchable = text => text.toLowerCase().replace(/[‑–]/g, '-');
    const ed = M().canEdit(), q = searchable(_q);
    const hit = (...t) => !q || searchable(t.join(' ')).includes(q);
    const un = c => esc(M().unitName(c));
    let cols, rows, pager = '';
    if (kind === 'unit') {
      const all = M().list('unit').filter(u => hit(u.code, u.km, u.en, u.parent));
      cols = ['លេខកូដ|Code', 'ឈ្មោះ|Name', 'ប្រភេទ|Type', 'អង្គភាពមេ|Parent', 'Feeder|Feeders', 'កាប៊ីន|Cabins', ''];
      const FD = M().list('feeder'), CB = M().list('cabin');
      rows = all.map(u => [`<strong>${esc(u.code)}</strong>`, esc(L(u.km, u.en || u.km)), M().lab(M().UNIT_TYPES, u.type),
        u.parent ? un(u.parent) : dash(''), FD.filter(f => f.unit === u.code).length || noDoc(), CB.filter(c => c.unit === u.code).length || noDoc(), acts('unit', u.id, ed)]);
    } else if (kind === 'feeder') {
      const all = M().list('feeder').filter(f => hit(f.code, f.gs, f.unit, f.note));
      cols = ['លេខកូដ|Code', 'GS|GS', 'អង្គភាព|Unit', 'ចរន្ត និងប្រភព|Rating and source', ''];
      rows = all.map(f => [`<strong>${esc(f.code)}</strong>`, esc(f.gs), un(f.unit), `<span class="muted-sm">${dash(f.note)}</span>`, acts('feeder', f.id, ed)]);
    } else if (kind === 'cabin') {
      const all = M().list('cabin').filter(c => (!_unit || c.unit === _unit) && hit(c.code, c.unit, c.note));
      cols = ['លេខកូដ|Code', 'អង្គភាព|Unit', 'ប្រភព|Source', ''];
      const pages = Math.ceil(all.length / cabinPageSize);
      cabinPage = Math.max(0, Math.min(cabinPage, Math.max(0, pages - 1)));
      if (pages > 1) {
        pager = `<label class="muted-sm">${L('ទំព័រ', 'Page')} <select id="dm-page" class="filter-select">${Array.from({ length: pages }, (_, i) =>
          `<option value="${i}"${i === cabinPage ? ' selected' : ''}>${i + 1} · ${i * cabinPageSize + 1}–${Math.min(all.length, (i + 1) * cabinPageSize)}</option>`).join('')}</select> / ${pages} ${L('ទំព័រ', 'pages')} · ${UI.num(all.length)} ${L('កាប៊ីន', 'cabins')}</label>`;
      }
      rows = all.slice(cabinPage * cabinPageSize, (cabinPage + 1) * cabinPageSize).map(c =>
        [`<strong>${esc(c.code)}</strong>`, c.unit ? esc(c.unit) : dash(''), `<span class="muted-sm">${dash(c.note)}</span>`, acts('cabin', c.id, ed)]);
    } else {
      const all = M().plans().filter(p => hit(p.year, p.unit, M().unitName(p.unit))).sort((a, b) => b.year.localeCompare(a.year) || (a.unit === 'EDC' ? -1 : b.unit === 'EDC' ? 1 : a.unit === 'PP' ? -1 : b.unit === 'PP' ? 1 : a.unit.localeCompare(b.unit)));
      cols = ['ឆ្នាំ|Year', 'អង្គភាព|Unit', 'Budget ថាមពលចែកចាយ (kWh)|Dispatch budget (kWh)|r', 'Budget ថាមពលលក់ (kWh)|Sales budget (kWh)|r', 'Loss %|Loss %|r', ''];
      rows = all.map(p => ({ cls: p.unit === 'EDC' ? 'row-hl' : '', cells: [esc(p.year), p.unit === 'EDC' ? `<strong>${un(p.unit)}</strong>` : un(p.unit), n0(p.budget), n0(p.sales),
          p.pct === '' || p.pct === null ? dash('') : (+p.pct).toFixed(2) + '%', acts('plan', p.id, Access.canEditPlan('dst'))] }));
    }
    const head = cols.map(c => { const [km, en, r] = c.split('|'); return { label: c ? L(km, en) : '', align: r ? 'r' : '' }; });
    return { head, rows, pager };
  }

  const NOTE = {
    unit: ['ភ្នំពេញ ១៥ ខេត្ត និង ១២ សាខា (LBP 09-2026) · ចំនួន Feeder និងកាប៊ីន មានតែភ្នំពេញ តាមប្លង់ DP', 'Phnom Penh, 15 provinces and 12 branches (LBP 09-2026) · feeder and cabin counts exist for Phnom Penh only, from the DP plan'],
    feeder: ['ប្លង់បណ្តាញជាតិ (DP) 18-11-2026 (ភ្នំពេញ និងកណ្តាល) · លេខកូដ GS និងចរន្ត តាមប្លង់ · ខេត្តផ្សេង មិនទាន់មានឯកសារ', 'National network plan (DP) 18-11-2026 (Phnom Penh & Kandal) · code, GS and rating as on the plan'],
    cabin: ['ប្លង់ DP 18-11-2026 (ភ្នំពេញ និងកណ្តាល) · លិខិត ១៤៤២ (កំពង់ចាម ១៤ កាប៊ីន · សីហា ២០២៦) · P548, K022 (Bill ធៀប EDC Check) · ខេត្តផ្សេង មិនទាន់មានឯកសារ', 'DP plan 18-11-2026 (Phnom Penh & Kandal) · letter 1442 (Kampong Cham) · P548, K022'],
    plan: ['LBP 09-2026 · Budget ថាមពលចែកចាយ ថាមពលលក់ និង Loss % (EDC ភ្នំពេញ និង ១៥ ខេត្ត) · Loss % ២០២៦ ដូចគ្នានឹង ការកំណត់ › ផែនការ', 'LBP 09-2026 · dispatch budget, sales budget and loss % (EDC, Phnom Penh & 15 provinces) · the 2026 loss % is the same as Setup › Plans'],
  };

  /* what this tab is for, where each list comes from, how they link, who edits (documents only) */
  function info() {
    const src = [
      ['LBP 09-2026', L('ការិយាល័យបាត់បង់ · 02-11-2026', 'Loss Office · 02-11-2026'), L('អង្គភាព · ផែនការឆ្នាំ', 'Units · yearly plans')],
      [L('ប្លង់បណ្តាញជាតិ (DP)', 'National network plan (DP)'), 'DCC · 18-11-2026', L('Feeder · កាប៊ីន (ភ្នំពេញ និងកណ្តាល)', 'Feeders · cabins (Phnom Penh & Kandal)')],
      [L('លិខិត ១៤៤២', 'Letter 1442'), L('08-09-2026 · កាប៊ីនខែសីហា ២០២៦', '08-09-2026 · cabins of Aug 2026'), L('កាប៊ីន ១៤ (កំពង់ចាម)', '14 cabins (Kampong Cham)')],
      ['P548 · K022', L('ឧទាហរណ៍ Bill ធៀប EDC Check', 'Bill vs EDC Check examples'), L('កាប៊ីន', 'Cabins')],
    ];
    const step = (t, ok, note) => `<span class="dm-step ${ok ? 'ok' : 'todo'}" title="${esc(note)}">${esc(t)}</span>`;
    const arrow = '<span class="dm-arrow">→</span>';
    return UI.card({ title: L('អំពីផ្ទាំងនេះ', 'About this tab'), cls: 'mb-md dm-info',
      sub: L('បញ្ជីយោងដែលទំព័រ Loss ចែកចាយប្រើ · ពីឯកសារផ្លូវការតែប៉ុណ្ណោះ', 'Reference lists used by the Distribution loss pages · from official documents only'),
      body: `<div class="dm-info-grid">
        <div><div class="dm-info-h">${L('ការភ្ជាប់ (កំណត់ហេតុ ១៩-១១-២០២៦)', 'Links (minutes 19-11-2026)')}</div>
          <div class="dm-chain">${[step(L('អនុស្ថានីយ៍ (GS)', 'Substation (GS)'), true, L('ពីទិន្នន័យនាយកដ្ឋានបញ្ជូន', 'From Transmission data')),
            step('Feeder 22 kV', true, L('ប្លង់ DP', 'DP plan')), step(L('កាប៊ីន', 'Cabin'), true, L('ប្លង់ DP · លិខិត ១៤៤២', 'DP plan · letter 1442')),
            step(L('ត្រង់ស្វូ', 'Transformer'), false, L('Mapping ត្រង់ស្វូ មិនទាន់បញ្ជាក់', 'Transformer mapping not confirmed yet')),
            step(L('អតិថិជន', 'Customer'), true, 'Oone Billing')].join(arrow)}</div>
          <div class="muted-sm">${L('ពណ៌ប្រផេះ = មិនទាន់បញ្ជាក់ក្នុងឯកសារ · ការគណនា Loss ចែកចាយ ពីត្រង់ស្វូចុះមក', 'Grey = not confirmed in the documents yet · Distribution loss is counted from the transformer down')}</div></div>
        <div><div class="dm-info-h">${L('ប្រភពទិន្នន័យ', 'Data sources')}</div>
          <table class="dt-kv dm-src"><tbody>${src.map(([d, w, t]) => `<tr><th scope="row">${esc(d)}</th><td>${esc(w)}</td><td>${esc(t)}</td></tr>`).join('')}</tbody></table></div>
        <div><div class="dm-info-h">${L('អ្នកកែប្រែ', 'Who edits')}</div>
          <div class="muted-sm">${L('នាយកដ្ឋានអាជីវកម្មចែកចាយ និងអ្នកគ្រប់គ្រងប្រព័ន្ធ · ខេត្ត/សាខា និងការិយាល័យបាត់បង់ មើលប៉ុណ្ណោះ · មិនអាចលុបកំណត់ត្រាដែលកំពុងប្រើ', 'Distribution Department and admins · provinces/branches and the Loss Office view only · a record in use cannot be deleted')}</div></div>
      </div>` });
  }

  function master() {
    const ed = M().canEdit(), canAdd = _tab === 'plan' ? Access.canEditPlan('dst') : ed;
    const v = view(_tab), n = k => M().list(k).length;
    const units = M().list('unit').filter(u => u.type !== 'branch');
    const filters = _tab === 'cabin' ? `<select class="filter-select" id="dm-unit"><option value="">${L('អង្គភាពទាំងអស់', 'All units')}</option>${units.map(u => `<option value="${esc(u.code)}"${u.code === _unit ? ' selected' : ''}>${esc(u.code)}</option>`).join('')}</select>` : '';
    return {
      actions: canAdd ? `<button class="btn btn-primary btn-sm" id="dm-add">${UI.icon('plus')} ${L('បង្កើត', 'Create')} ${esc(L(...M().NAME[_tab]))}</button>` : '',
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('អង្គភាព', 'Units'), value: n('unit'), sub: L('ភ្នំពេញ ១៥ ខេត្ត និង ១២ សាខា', 'Phnom Penh, 15 provinces & 12 branches'), status: 'LBP 09-2026' })}
          ${UI.kpi({ label: 'Feeder', value: n('feeder'), sub: L('ភ្នំពេញ និងកណ្តាលតែប៉ុណ្ណោះ', 'Phnom Penh & Kandal only'), status: L('ប្លង់ DP · DCC 18-11-2026', 'DP plan · DCC 18-11-2026') })}
          ${UI.kpi({ label: L('កាប៊ីន', 'Cabins'), value: n('cabin'), sub: L('DP · លិខិត ១៤៤២ · P548, K022', 'DP · letter 1442 · P548, K022'), status: L('ប្លង់ DP · DCC 18-11-2026', 'DP plan · DCC 18-11-2026') })}
        </div>
        ${info()}
        <div style="margin:0 0 var(--space-md);display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <span hidden data-srch-server></span>${filters}${v.pager}
        </div>` +
        UI.card({ title: esc(L(...M().NAME[_tab])), sub: L(...NOTE[_tab]) + (ed || _tab === 'plan' ? '' : ' · ' + L('មើលប៉ុណ្ណោះ', 'Read only')),
          body: UI.table(v.head, v.rows, { empty: L('មិនទាន់មាន', 'None yet') }), cls: 'pin-list' }),
      bind($c) { bindCommon($c, _tab); },
    };
  }

  function inspect() {
    const own = !M().canEdit() && Access.province();
    const all = M().list('insp').filter(x => (!own || String(x.unit).toLowerCase() === own) && (!_unit || x.unit === _unit) && (!_st || x.status === _st)
      && (!_q || [x.unit, x.cabin, x.result, x.by, x.detail].join(' ').toLowerCase().includes(_q.toLowerCase()))).sort((a, b) => b.month.localeCompare(a.month));
    const cat = c => (M().cause(c) || [])[1];
    const cnt = (f) => all.filter(f).length;
    /* TL / NTL is decided by the site inspection (minutes 19-11-2026): the cause in the letter alone is not counted */
    const done = x => ['done', 'closed'].includes(x.status);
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
          ${UI.kpi({ label: 'Technical Loss', value: cnt(x => done(x) && cat(x.cause) === 'TL'), sub: L('ក្រោយចុះពិនិត្យ · បន្ទុក ត្រង់ស្វូ កាត់ Feeder', 'after inspection · load, transformer, feeder cut') })}
          ${UI.kpi({ label: 'Non-Technical Loss', value: cnt(x => done(x) && cat(x.cause) === 'NTL'), sub: L('ក្រោយចុះពិនិត្យ · លួច កុងទ័រ Billing', 'after inspection · theft, meter, billing') })}
        </div>
        <div style="margin:0 0 var(--space-md);display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <span hidden data-srch-server></span>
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
    const page = $c.querySelector('#dm-page');
    if (page) page.onchange = () => { cabinPage = +page.value; Router.reload(); };
    const q = $c.querySelector('#dm-q');
    if (q) { q.onchange = () => { cabinPage = 0; _q = q.value.trim(); Router.reload(); }; q.onkeydown = e => { if (e.key === 'Enter') q.onchange(); }; }
    const u = $c.querySelector('#dm-unit'); if (u) u.onchange = () => { cabinPage = 0; _unit = u.value; Router.reload(); };
    const s = $c.querySelector('#dm-st'); if (s) s.onchange = () => { cabinPage = 0; _st = s.value; Router.reload(); };
    const add = document.getElementById('dm-add'); if (add) add.onclick = () => openForm(kind, null);
    $c.querySelectorAll('[data-dm-edit]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.dmEdit.split('|'); const x = k === 'plan' ? M().plans().find(p => p.id === id) : M().find(k, id); if (x) openForm(k, x); });
    $c.querySelectorAll('[data-dm-del]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.dmDel.split('|'); del(k, id); });
    UI.pinList($c);
  }

  let _path = '';
  function mount(params, path) {
    if (path !== _path) { cabinPage = 0; _q = ''; _unit = ''; _st = ''; _path = path; }
    const $c = document.getElementById('content');
    if (path !== '/dst/inspect') {
      const pg = Sidebar.PAGES.find(p => p.route === path);
      _tab = (pg && pg.dstKind) || 'unit';
    }
    if (typeof SearchKit !== 'undefined') { SearchKit.syncKey(path); const sq = SearchKit.query().trim(); if (sq !== _q) { _q = sq; cabinPage = 0; } }
    const body = path === '/dst/inspect' ? inspect() : master();
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: path === '/dst/inspect' ? L('ការចុះពិនិត្យ និងលទ្ធផល TL / NTL · កាប៊ីនពីលិខិត ១៤៤២ (សីហា ២០២៦)', 'Inspections and their TL / NTL result · cabins of letter 1442 (Aug 2026)') : L('បញ្ជីយោងសម្រាប់ទំព័រ Loss៖ អង្គភាព Feeder កាប៊ីន និងផែនការឆ្នាំ · ពីឯកសារផ្លូវការតែប៉ុណ្ណោះ', 'Reference lists for the loss pages: units, feeders, cabins and yearly plans · official documents only'),
      month: false, actions: body.actions || '' }) + body.html;
    UI.bindPage($c);
    body.bind($c);
  }
  return { mount, unmount() {} };
})();
