'use strict';
/* ═══════════════════════════════════════════════════════════
   Monthly LBP input — Loss Management Office (Distribution Business Dept)
   The document «LBP 09-2026» stops at September 2026. Each new month the office enters, or imports
   from its Excel sheet saved as CSV, the energy dispatched and sold (kWh) of every unit without branches:
   Phnom Penh, the provinces and the branches. Provinces with branches, «15 provinces» and EDC are
   added up by ELMS, as in the letter. A complete month joins the LBP letter, the history, the
   province page and the dashboard (DstLbp). A closed month can no longer be changed.
   ═══════════════════════════════════════════════════════════ */
const DstLbpEntryScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _m = '';
  let _draft = null;   /* rows being typed: { id: { d, s } } */

  const canEnter = () => Access.isAdmin() || ['role_dst', 'role_loss'].includes((Access.role() || {}).role);
  const nextMonth = m => { const [y, n] = m.split('-').map(Number); return n === 12 ? `${y + 1}-01` : `${y}-${String(n + 1).padStart(2, '0')}`; };
  /* months that can be entered: after the document, up to the month chosen in ELMS (or one after the last entered) */
  function monthList() {
    const E = DstLbp.entries(), app = DataService.getMonth();
    let end = app > DstLbp.DOC_LAST ? app : nextMonth(DstLbp.DOC_LAST);
    Object.keys(E).forEach(m => { if (m >= end) end = m; });
    const out = []; for (let m = nextMonth(DstLbp.DOC_LAST); m <= end; m = nextMonth(m)) out.push(m);
    return out;
  }
  const num = v => (v === '' || v === null || v === undefined ? null : Number(String(v).replace(/[,\s]/g, '')));
  const fmt = v => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '');
  /* the rows of the letter: each province, its branches under it; then 15 provinces and EDC */
  function order() {
    const rows = [];
    DstLbp.UNITS.filter(u => !u.parent && !['edc', 'p15'].includes(u.id)).forEach(u => {
      rows.push({ u, top: true });
      DstLbp.branches(u.id).forEach(b => rows.push({ u: b, branch: true }));
    });
    rows.push({ u: DstLbp.unit('p15'), total: true }, { u: DstLbp.unit('edc'), total: true });
    return rows;
  }
  const leafIds = () => new Set(DstLbp.leaves().map(u => u.id));

  /* ── CSV: template and import (Excel → Save as CSV) ── */
  function template(m) {
    ExportService.csv('ELMS_LBP_' + m, ['id', 'អង្គភាព / Unit', 'ថាមពលចែកចាយ kWh / Dispatch kWh', 'ថាមពលលក់ kWh / Sales kWh'],
      DstLbp.leaves().map(u => [u.id, u.km, '', '']));
  }
  function parseCsv(text) {
    const out = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); out.push(row); }
    return out.map(r => r.map(x => x.replace(/^﻿/, '').trim())).filter(r => r.some(Boolean));
  }
  /* a row matches a unit by its id (first column) or by its Khmer or English name */
  function importRows(text) {
    const leaves = DstLbp.leaves(), rows = {}, unknown = [];
    parseCsv(text).forEach(r => {
      const key = (r[0] || '').toLowerCase(), nm = (r[1] || '').trim();
      const u = leaves.find(x => x.id === key) || leaves.find(x => x.km === nm || x.en.toLowerCase() === nm.toLowerCase() || x.km === r[0] || x.en.toLowerCase() === key);
      const d = num(r[2]), s = num(r[3]);
      if (!u) { if (key !== 'id' && !/unit|អង្គភាព/i.test(r[1] || '') && (Number.isFinite(d) || Number.isFinite(s))) unknown.push(r[0] || r[1]); return; }
      rows[u.id] = { d: Number.isFinite(d) ? d : null, s: Number.isFinite(s) ? s : null };
    });
    return { rows, unknown };
  }

  function page() {
    const months = monthList();
    if (!months.includes(_m)) { const E = DstLbp.entries(); _m = months.find(m => !(E[m] && E[m].closed)) || months[months.length - 1]; _draft = null; }
    const E = DstLbp.entries(), e = E[_m] || null, closed = !!(e && e.closed), ed = canEnter() && !closed;
    if (!_draft) _draft = JSON.parse(JSON.stringify((e && e.rows) || {}));
    const leaves = leafIds(), y = +_m.slice(0, 4);
    const filled = DstLbp.leaves().filter(u => _draft[u.id] && Number.isFinite(_draft[u.id].d) && Number.isFinite(_draft[u.id].s)).length, total = leaves.size;

    const stateOf = m => { const x = E[m]; if (!x) return `<span class="badge badge-neutral">${L('មិនទាន់បញ្ចូល', 'Not entered')}</span>`;
      const full = !!DstLbp.sums(x.rows || {}).edc;
      return x.closed ? `<span class="badge badge-success">${L('បានបិទខែ', 'Closed')}</span>` : full ? `<span class="badge badge-info">${L('គ្រប់ · មិនទាន់បិទ', 'Complete · open')}</span>` : `<span class="badge badge-warning">${L('សេចក្តីព្រាង', 'Draft')}</span>`; };
    const monthCard = UI.card({ title: L('ខែ', 'Months'), sub: L(`ឯកសារ ${DstLbp.SOURCE} មានតួលេខដល់ ${UI.monthLabel(DstLbp.DOC_LAST)} · ខែបន្ទាប់បញ្ចូលនៅទីនេះ`, `${DstLbp.SOURCE} has figures up to ${UI.monthLabel(DstLbp.DOC_LAST)} · later months are entered here`),
      body: UI.table([{ label: i18n.t('month') }, { label: i18n.t('status') }, { label: L('បញ្ចូលដោយ', 'Entered by') }, { label: L('ពេលវេលា', 'Time') }, { label: '' }],
        months.map(m => ({ cls: m === _m ? 'row-hl' : '', cells: [`<strong>${UI.monthLabel(m)}</strong>`, stateOf(m), E[m] ? UI.esc(E[m].by || '—') : '—', E[m] ? E[m].at : '—',
          m === _m ? `<span class="muted-sm">${L('កំពុងបើក', 'Open here')}</span>` : `<button class="btn btn-ghost btn-sm" data-lm="${m}">${L('បើក', 'Open')}</button>`] }))), cls: 'mb-md' });

    const sums = DstLbp.sums(_draft);
    const inp = (id, f) => { const v = _draft[id] && _draft[id][f];
      return ed ? `<input class="form-input li-in" inputmode="numeric" data-id="${id}" data-f="${f}" value="${Number.isFinite(v) ? fmt(v) : ''}" style="width:150px;text-align:right" placeholder="kWh">`
        : `<span>${Number.isFinite(v) ? fmt(v) : '—'}</span>`; };
    const calc = (id, f) => `<span data-calc="${id}|${f}">${sums[id] ? fmt(sums[id][f]) : '—'}</span>`;
    const lossCell = id => `<span data-loss="${id}">${sums[id] ? fmt(sums[id].d - sums[id].s) : '—'}</span>`;
    const pctCell = id => `<span data-pct="${id}">${sums[id] && sums[id].d ? UI.lossPct(+((sums[id].d - sums[id].s) / sums[id].d * 100).toFixed(2)) : '—'}</span>`;
    const planCell = id => { const p = DstLbp.plan(id, y); return p ? p.pct.toFixed(2) + '%' : '—'; };
    const rows = order().map(r => { const id = r.u.id, leaf = leaves.has(id);
      const name = r.branch ? `<span style="padding-left:16px" class="muted-sm">— ${UI.esc(r.u.km)}</span>` : `<strong>${UI.esc(r.u.km)}</strong>`;
      return { cls: r.total ? 'row-hl' : '', cells: [name, leaf ? inp(id, 'd') : calc(id, 'd'), leaf ? inp(id, 's') : calc(id, 's'), lossCell(id), pctCell(id), planCell(id),
        leaf ? '' : `<span class="muted-sm">${L('គណនា', 'Added up')}</span>`] }; });
    const head = [{ label: L('អង្គភាព', 'Unit') }, { label: L('ថាមពលចែកចាយ (kWh)', 'Dispatch (kWh)'), align: 'r' }, { label: L('ថាមពលលក់ (kWh)', 'Sales (kWh)'), align: 'r' },
      { label: L('បាត់បង់ (kWh)', 'Loss (kWh)'), align: 'r' }, { label: L('បាត់បង់ %', 'Loss %'), align: 'r' }, { label: L(`ផែនការ ${y}`, `Plan ${y}`), align: 'r' }, { label: '' }];
    const tools = ed ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
        <button class="btn btn-ghost btn-sm" id="li-tpl">${UI.icon('download')} ${L('គំរូ CSV', 'CSV template')}</button>
        <button class="btn btn-ghost btn-sm" id="li-imp">${UI.icon('upload')} ${L('Import CSV (Excel)', 'Import CSV (Excel)')}</button>
        <input type="file" id="li-file" accept=".csv,.txt" hidden>
        <span class="muted-sm" id="li-count">${L(`បានបញ្ចូល ${filled}/${total} អង្គភាព`, `${filled}/${total} units entered`)}</span>
        <span style="margin-left:auto;display:flex;gap:8px">
          ${e ? `<button class="btn btn-ghost btn-sm" id="li-del">${L('លុបខែនេះ', 'Delete this month')}</button>` : ''}
          <button class="btn btn-ghost btn-sm" id="li-save">${L('រក្សាទុកសេចក្តីព្រាង', 'Save draft')}</button>
          <button class="btn btn-primary btn-sm" id="li-close">${L('រក្សាទុក និងបិទខែ', 'Save and close month')}</button>
        </span></div>`
      : `<div class="note-box mb-md">${closed ? L(`ខែនេះបានបិទដោយ ${UI.esc(e.by || '—')} · ${e.at} · តួលេខមិនអាចកែទៀតទេ`, `This month was closed by ${UI.esc(e.by || '—')} · ${e.at} · the figures can no longer change`) : L('មើលប៉ុណ្ណោះ · ការបញ្ចូលធ្វើដោយនាយកដ្ឋានអាជីវកម្មចែកចាយ (ការិយាល័យបាត់បង់)', 'View only · entered by the Distribution Business Dept (Loss Office)')}</div>`;
    const reopen = closed && Access.isAdmin() ? `<button class="btn btn-ghost btn-sm" id="li-reopen">${L('បើកខែឡើងវិញ', 'Reopen month')}</button>` : '';
    const entry = UI.card({ title: L('តួលេខ LBP', 'LBP figures') + ' · ' + UI.monthLabel(_m), right: reopen,
      sub: L('បញ្ចូលតែអង្គភាពគ្មានសាខា និងសាខា · ខេត្តមានសាខា សរុប ១៥ ខេត្ត និង EDC គណនាដោយប្រព័ន្ធ · ខែចូលរបាយការណ៍ពេលគ្រប់អង្គភាព', 'Enter only units without branches and the branches · provinces with branches, 15 provinces and EDC are added up · a month joins the reports once every unit is in'),
      body: tools + UI.table(head, rows) + `<div class="note-line">${L('% = (ចែកចាយ − លក់) ÷ ចែកចាយ · លក់លើសចែកចាយ (អវិជ្ជមាន) អាចរក្សាទុកបាន ប៉ុន្តែត្រូវពិនិត្យអំណាន និង Billing · ការរក្សាទុក និងការបិទខែ កត់ក្នុង Audit log', '% = (dispatch − sales) ÷ dispatch · sales above dispatch (negative) can be saved but needs a reading and billing check · saving and closing are written to the audit log')}</div>` });
    return { html: monthCard + entry, bind: $c => bind($c, ed) };
  }

  function collect($c) {
    $c.querySelectorAll('.li-in').forEach(i => { const id = i.dataset.id, f = i.dataset.f, v = num(i.value);
      _draft[id] = _draft[id] || { d: null, s: null }; _draft[id][f] = Number.isFinite(v) ? v : null; });
  }
  function refresh($c) {
    const sums = DstLbp.sums(_draft);
    $c.querySelectorAll('[data-calc]').forEach(el => { const [id, f] = el.dataset.calc.split('|'); el.textContent = sums[id] ? fmt(sums[id][f]) : '—'; });
    $c.querySelectorAll('[data-loss]').forEach(el => { const x = sums[el.dataset.loss]; el.textContent = x ? fmt(x.d - x.s) : '—'; });
    $c.querySelectorAll('[data-pct]').forEach(el => { const x = sums[el.dataset.pct]; el.innerHTML = x && x.d ? UI.lossPct(+((x.d - x.s) / x.d * 100).toFixed(2)) : '—'; });
    const n = DstLbp.leaves().filter(u => _draft[u.id] && Number.isFinite(_draft[u.id].d) && Number.isFinite(_draft[u.id].s)).length;
    const c = $c.querySelector('#li-count'); if (c) c.textContent = L(`បានបញ្ចូល ${n}/${DstLbp.leaves().length} អង្គភាព`, `${n}/${DstLbp.leaves().length} units entered`);
  }
  function bad() {
    return DstLbp.leaves().filter(u => { const r = _draft[u.id]; return r && ((r.d !== null && (!Number.isFinite(r.d) || r.d < 0)) || (r.s !== null && (!Number.isFinite(r.s) || r.s < 0))); });
  }
  function save(close) {
    const wrong = bad();
    if (wrong.length) { Toast.show(L('តម្លៃត្រូវជាចំនួនវិជ្ជមាន៖ ', 'Values must be positive numbers: ') + wrong.map(u => u.km).join(', '), 'error'); return; }
    const missing = DstLbp.leaves().filter(u => !(_draft[u.id] && Number.isFinite(_draft[u.id].d) && Number.isFinite(_draft[u.id].s)));
    if (close && missing.length) { Toast.show(L(`មិនទាន់គ្រប់ ${missing.length} អង្គភាព៖ `, `${missing.length} units missing: `) + missing.slice(0, 5).map(u => u.km).join(', ') + (missing.length > 5 ? ' …' : ''), 'error'); return; }
    const by = (AuthService.getUser() || {}).name || '—';
    const doSave = () => {
      DstLbp.saveEntry(_m, _draft, by, close);
      const s = DstLbp.sums(_draft);
      DataService.logAudit(close ? L('បិទខែ LBP', 'LBP month closed') : L('រក្សាទុក LBP', 'LBP saved'), UI.monthLabel(_m),
        s.edc ? `EDC ${fmt(s.edc.d)} / ${fmt(s.edc.s)} kWh · ${((s.edc.d - s.edc.s) / s.edc.d * 100).toFixed(2)}%` : L(`${DstLbp.leaves().length - missing.length}/${DstLbp.leaves().length} អង្គភាព`, `${DstLbp.leaves().length - missing.length}/${DstLbp.leaves().length} units`), 'dst');
      _draft = null; Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
    if (close) Modal.confirm({ title: L('បិទខែ', 'Close the month') + ' · ' + UI.monthLabel(_m), message: L('ក្រោយបិទ តួលេខខែនេះមិនអាចកែបានទៀតទេ ហើយនឹងចូលលិខិត LBP និន្នាការ និង Dashboard។', 'Once closed, the figures of this month can no longer change; they go into the LBP letter, the trend and the dashboard.'), confirmText: L('បិទខែ', 'Close month'), onConfirm: doSave });
    else doSave();
  }

  function bind($c, ed) {
    $c.querySelectorAll('[data-lm]').forEach(b => b.onclick = () => { _m = b.dataset.lm; _draft = null; Router.reload(); });
    const ro = $c.querySelector('#li-reopen');
    if (ro) ro.onclick = () => { const e = DstLbp.entries()[_m]; DstLbp.saveEntry(_m, e.rows, e.by, false); DataService.logAudit(L('បើកខែ LBP ឡើងវិញ', 'LBP month reopened'), UI.monthLabel(_m), '', 'dst'); _draft = null; Router.reload(); };
    if (!ed) return;
    $c.querySelectorAll('.li-in').forEach(i => {
      i.oninput = () => { collect($c); refresh($c); };
      i.onblur = () => { const v = num(i.value); if (Number.isFinite(v)) i.value = fmt(v); };
    });
    $c.querySelector('#li-tpl').onclick = () => template(_m);
    const file = $c.querySelector('#li-file');
    $c.querySelector('#li-imp').onclick = () => file.click();
    file.onchange = () => {
      const f = file.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const { rows, unknown } = importRows(String(rd.result));
        const n = Object.keys(rows).length;
        if (!n) { Toast.show(L('មិនឃើញអង្គភាពក្នុងឯកសារ · សូមប្រើគំរូ CSV', 'No unit found in the file · use the CSV template'), 'error'); file.value = ''; return; }
        Object.assign(_draft, rows);
        Toast.show(L(`បាននាំចូល ${n} អង្គភាព`, `${n} units imported`) + (unknown.length ? L(` · មិនស្គាល់៖ ${unknown.join(', ')}`, ` · not recognised: ${unknown.join(', ')}`) : '') + L(' · សូមពិនិត្យ ហើយរក្សាទុក', ' · check, then save'), unknown.length ? 'warning' : 'success');
        file.value = ''; Router.reload();
      };
      rd.readAsText(f, 'utf-8');
    };
    $c.querySelector('#li-save').onclick = () => { collect($c); save(false); };
    $c.querySelector('#li-close').onclick = () => { collect($c); save(true); };
    const del = $c.querySelector('#li-del');
    if (del) del.onclick = () => { DstLbp.removeEntry(_m); DataService.logAudit(L('លុបខែ LBP', 'LBP month deleted'), UI.monthLabel(_m), '', 'dst'); _draft = null; Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); };
  }

  function mount(params, path) {
    const $c = document.getElementById('content');
    const body = page();
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: L('ការិយាល័យគ្រប់គ្រងការបាត់បង់ · ថាមពលចែកចាយ និងលក់ប្រចាំខែ តាមអង្គភាព និងសាខា', 'Loss Management Office · monthly energy dispatched and sold by unit and branch'), month: false, bar: false }) + body.html;
    UI.bindPage($c);
    body.bind($c);
  }
  return { mount, unmount() {} };
})();
