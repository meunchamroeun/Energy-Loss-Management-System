'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnSiteWork — the «ទ្វារចរន្ត និងនាឡិកាស្ទង់» section of the site form
   (TrnMaster create / edit site): every bay of the GS with its Main / Backup meter
   in one register table, the same layout as «នាឡិកាស្ទង់របស់រោងចក្រ» in the plant form
   (one card per feeder: the Main line sets the feeder, the Backup line follows it;
   ✕, Add Backup, map an existing meter below); then the formula by level. No tabs. The site form saves the site and this section
   together (TrnSite.checkBundle before, TrnSite.saveBundle after the site).
   ═══════════════════════════════════════════════════════════ */
const TrnSiteWork = (() => {
  const L = (km, en) => i18n.L(km, en);
  const esc = v => UI.esc(v === undefined || v === null ? '' : String(v));
  const ROLES = ['Main', 'Backup'];
  const opt = (list, v) => '<option value="">—</option>' + list.map(o => { const [val, lab] = Array.isArray(o) ? [o[0], o[2] ? L(o[1], o[2]) : o[1]] : [o.id, L(o.km, o.en)];
    return `<option value="${esc(val)}"${String(val) === String(v ?? '') ? ' selected' : ''}>${esc(lab)}</option>`; }).join('');
  const isGsType = t => ['gs', 'gs_cust', 'mobile'].includes(t);
  const BLANK = { bay: '', group: '', kind: '', to: '', kv: '', tcon: false, ct: '', ctType: '', ctCls: '', ctYear: '', vt: '', vtType: '', vtCls: '', vtYear: '',
    relay: '', mm2: '', mva: '', energized: '', corrected: '', bus: '', note: '', line: '' };

  /* host: the element in the site form; siteId: '' for a new site; opts.site(): the site form's values now */
  function editor(host, siteId, opts) {
    opts = opts || {};
    const s0 = siteId ? TrnSite.site(siteId) : null;
    const siteNow = () => Object.assign({}, s0 || {}, opts.site ? opts.site() : {});
    let seq = 0, dirty = false;
    const meters = new Map(TrnMeter.list().map(m => [m.id, m]));
    // Keep unsaved readings with the meter across redraws and Main/Backup changes.
    const starts = new Map(), editedStarts = new Set();
    const startOf = m => {
      if (!starts.has(m.id)) {
        const regs = GenMeter.regStart(m);
        for (const v of Object.values(regs)) if (v.first === '') v.first = 0;
        starts.set(m.id, regs);
      }
      return starts.get(m.id);
    };
    const needsStart = (m, r) => m?.regs?.length && (editedStarts.has(m.id) || !r.id || m.bayId !== r.id);
    const original = new Map();
    for (const m of meters.values()) {
      if (!m.bayId) continue;
      if (!original.has(m.bayId)) original.set(m.bayId, []);
      original.get(m.bayId).push(m);
    }
    const slots = bid => ROLES.map(role => {
      const m = (original.get(bid) || []).find(z => z.role === role);
      return { role, mid: m ? m.id : '', data: m ? 'manual' : '' };
    });
    const rows = (siteId ? TrnSite.baysOf(siteId) : []).map(b => ({ key: b.id, id: b.id, x: Object.assign({}, BLANK, b), m: slots(b.id) }));
    // Imported feeders may have multiple meters with the same role.
    // Never silently discard connections that do not fit the two standard slots.
    const extraMeters = r => (original.get(r.id) || []).filter(m =>
      (original.get(r.id) || []).find(o => o.role === m.role)?.id !== m.id || !ROLES.includes(m.role));
    const removed = [];
    /* the line of a line feeder (Line in / Line out): the line is created on the Lines page, and mapped here —
       choose it, then the far end, a line feeder of another GS; a T-Connection has more far ends */
    const isLine = k => ['line_in', 'line_out'].includes(k);
    const today = () => new Date().toISOString().slice(0, 10);
    const farOf = (l, bayId) => [l.from].concat(l.to).filter(t => t.bayId && t.bayId !== bayId).map(t => ({ siteId: t.siteId, bayId: t.bayId }));
    const lineOf = r => {
      if (r.ln) return r.ln;
      const l = r.id && TrnSite.lines().find(o => o.from.bayId === r.id || o.to.some(t => t.bayId === r.id));
      r.ln = l ? { id: l.id, orig: l.id, wasFrom: l.from.bayId === r.id, far: farOf(l, r.id) } : { id: '', orig: '', far: [{ siteId: '', bayId: '' }] };
      if (!r.ln.far.length) r.ln.far.push({ siteId: '', bayId: '' });
      return r.ln;
    };
    /* lines this feeder may take: same kV, still in use, with no ends yet (or the one it already holds) */
    const lineChoices = (r, ln) => TrnSite.lines().filter(l => (l.id === ln.orig || !TrnSite.mappedLine(l)) && (!l.until || l.until >= today()) && (!r.x.kv || +l.kv === +r.x.kv))
      .sort((a, b) => String(a.no).localeCompare(String(b.no), undefined, { numeric: true }))
      .map(l => [l.id, 'Line ' + l.no + ' · ' + l.kv + ' kV' + (l.km !== '' && l.km != null ? ' · ' + l.km + ' km' : '')]);
    const lineUsedElsewhere = (bayId, lineId) => TrnSite.lines().some(l => l.id !== lineId && (!l.until || l.until >= today()) && [l.from.bayId].concat(l.to.map(t => t.bayId)).includes(bayId));
    const fx = {}, fx0 = {};
    if (typeof TrnFormula !== 'undefined') TrnFormula.LEVELS.forEach(lv => { fx[lv.id] = fx0[lv.id] = siteId ? TrnFormula.useOf(siteId, lv.id) : ((TrnFormula.defOf(lv.id) || {}).id || ''); });
    const mineIds = new Set(rows.map(r => r.id));
    /* feeders made on the Feeders page with no site yet: picked here instead of typed again (the same bay, linked on save) */
    const freeBays = () => TrnSite.bays().filter(b => !b.siteId && !rows.some(r => r.id === b.id))
      .sort((a, b) => String(a.bay).localeCompare(String(b.bay), undefined, { numeric: true }));
    host.classList.add('site-editor');
    host.innerHTML = '<div data-tw-body></div>';
    const body = host.querySelector('[data-tw-body]');
    const errors = new Map();
    /* the group of a feeder follows its type and voltage */
    const autoGroup = r => {
      const { kind, kv } = r.x;
      r.x.group = !kind || (!kv && !['tr', 'aux'].includes(kind)) ? '' : TrnSite.groupOf(kind, +kv);
    };
    const newRow = x => ({ key: 'n' + (++seq), id: '', selectBay: !x, x: { ...BLANK, ...x }, m: slots('') });
    const report = (key, field, text) => errors.set(key + '/' + field, text);
    const grid = cells => `<div class="tw-grid">${cells.join('')}</div>`;
    const heading = title => `<h4 class="tw-heading">${title}</h4>`;
    const detail = r => {
      const x = r.x;
      const field = (key, label, input, required = false) => {
        const error = errors.get(r.key + '/' + key);
        const id = 'tw-' + r.key + '-' + key.replace(':', '-');
        const attrs = `id="${id}" data-k="${r.key}" data-f="${key}" class="form-input${error ? ' is-invalid' : ''}" aria-required="${required}" aria-invalid="${!!error}"`;
        return `<div class="tw-field"><label class="form-label" for="${id}">${label}${required ? ' <span class="req">*</span>' : ''}</label>
          ${input.replace('data-control', attrs)}${error ? `<small class="err-txt" role="alert">${esc(error)}</small>` : ''}</div>`;
      };
      const inp = (key, label, placeholder = '', required = false, type = 'text') =>
        field(key, label, `<input data-control type="${type}" value="${esc(x[key])}" placeholder="${esc(placeholder)}">`, required);
      const sel = (key, label, options, required = false, value = x[key]) =>
        field(key, label, `<select data-control>${opt(options, value)}</select>`, required);
      const ratios = ['ct', 'vt'].map(key => {
        const prefix = key.toUpperCase() + ' ';
        return grid([
          inp(key + 'Type', prefix + L('ប្រភេទ', 'type')), inp(key + 'Cls', prefix + L('កម្រិតលម្អៀង', 'class')),
          inp(key + 'Year', prefix + L('ឆ្នាំផលិត', 'year')),
        ]);
      }).join('');
      const lineBlock = isLine(x.kind) ? (() => {
        const ln = lineOf(r);
        const lSel = (key, label, options, value, required = false) => field('ln:' + key, label, `<select data-control>${opt(options, value)}</select>`, required);
        const siteOpts = TrnSite.sites().filter(o => o.id !== siteId).map(o => [o.id, o.code + ' · ' + o.name]);
        /* far-end feeders: line feeders with the same kV as the chosen line (save rejects other kV) */
        const bayOpts = sid => TrnSite.baysOf(sid).filter(b => (/^line/.test(b.group) || isLine(b.kind)) && !lineUsedElsewhere(b.id, ln.id)
            && (!cur || !b.kv || +b.kv === +cur.kv))
          .map(b => [b.id, [b.bay, b.to, b.kv && b.kv + ' kV'].filter(Boolean).join(' · ')]);
        if (!r.more && !r.lineOpen || !ln.id && !r.more) return '';
        const choices = lineChoices(r, ln), cur = ln.id && TrnSite.line(ln.id);
        /* the line itself is chosen in the row («ខ្សែបណ្តាញ»); here only its far end */
        const pick = (!choices.length ? `<small class="muted-sm">${L('មិនមានខ្សែទំនេរ' + (x.kv ? ' ' + x.kv + ' kV' : '') + ' · បង្កើតក្នុងទំព័រ «ខ្សែបញ្ជូន» សិន', 'No free line' + (x.kv ? ' at ' + x.kv + ' kV' : '') + ' · create it on the Lines page first')}</small>` : '');
        const info = cur ? `<div class="muted-sm">${[cur.km !== '' && cur.km != null ? cur.km + ' km' : '', cur.conductor, cur.since ? L('ចាប់ពី ', 'from ') + cur.since : '', cur.border ? L('ខ្សែព្រំដែន ', 'border line ') + (cur.partner || '') : ''].filter(Boolean).map(esc).join(' · ')}</div>` : '';
        const ends = !ln.id ? '' : ln.far.map((t, i) => {
          const bo = t.siteId ? bayOpts(t.siteId) : [];
          return grid([
            lSel('f' + i + ':siteId', (i ? L('ចុងបន្ថែម (T‑Con) · GS', 'Extra end (T‑Con) · GS') : L('ចុងម្ខាងទៀត · GS', 'Far end · GS')), siteOpts, t.siteId, true),
            lSel('f' + i + ':bayId', L('ទ្វារចរន្តនៅ GS នោះ', 'Feeder at that GS'), bo, t.bayId, true) +
              (t.siteId && !bo.length ? `<small class="muted-sm">${L('GS នេះមិនទាន់មានទ្វារខ្សែទំនេរ · បង្កើតក្នុងទីតាំងនោះសិន', 'No free line feeder at this GS · create it in that site first')}</small>` : ''),
            i ? `<div class="tw-actions"><button type="button" class="btn btn-ghost btn-sm" data-ln-rm="${r.key}|${i}">${L('ដកចុងនេះ', 'Remove this end')}</button></div>` : '',
          ]);
        }).join('') + `<div class="tw-actions"><button type="button" class="btn btn-ghost btn-sm" data-ln-add="${r.key}">${UI.icon('plus')} ${L('បន្ថែមចុង (T‑Con)', 'Add an end (T‑Con)')}</button></div>`;
        return heading(L('ខ្សែបញ្ជូន', 'Transmission line') + (cur ? ` <span class="badge badge-success">Line ${esc(cur.no)}</span>` : '')) +
          (pick ? grid([pick]) : '') + info + ends +
          `<div class="muted-sm">${L('ខ្សែបង្កើតក្នុងទំព័រ «ខ្សែបញ្ជូន» ហើយជ្រើសក្នុងប្រអប់ «ខ្សែបញ្ជូន» នៃជួរ · នៅទីនេះជ្រើសទ្វារចរន្តចុងម្ខាងទៀត ដូចលេខ CB ក្នុងតារាង Line Loss', 'Lines are created on the Lines page and chosen in the row\'s «Transmission line» box · here choose the far-end feeder, like the CB numbers in the Line Loss report')}</div>`;
      })() : '';
      const extras = extraMeters(r);
      const legacy = extras.length ? `<div class="tw-legacy">
        <strong>${L('នាឡិកាស្ទង់បន្ថែមក្នុងឯកសារដើម', 'Additional meters from the source file')}</strong>
        <p>${L('ការភ្ជាប់ចាស់នឹងរក្សាដដែល។ ដើម្បីប្ដូរនាឡិកា សូមដកការភ្ជាប់ស្ទួនជាមុន។', 'Existing assignments are preserved. To change meters, first release the duplicate assignments.')}</p>
        ${extras.map(m => `<label class="tw-check"><input type="checkbox" data-release="${m.id}" data-k="${r.key}" ${r.release?.has(m.id) ? 'checked' : ''}>
          ${L('ដកការភ្ជាប់', 'Unlink')} ${esc(m.role)} · ${esc(m.serial)} · ${esc(m.id)}</label>`).join('')}</div>` : '';
      return legacy + lineBlock + (r.more ? heading('CT / VT') + `<div class="tw-ratios">${ratios}</div>` +
        grid([inp('relay', 'Relay Setting'), inp('mm2', L('មុខកាត់', 'Cross-section'), 'mm²')]) +
        grid([inp('energized', L('ថ្ងៃភ្ជាប់ចរន្ត', 'Energized'), '', false, 'date'), inp('corrected', L('ថ្ងៃកែតម្រូវ', 'Corrected'), '', false, 'date'), inp('note', L('ចំណាំ', 'Note'))]) : '');
    };

    let used;
    /* free meters of the shared list made in Generation (no plant, not in the Transmission list yet): taken in when chosen */
    const poolFor = () => (typeof TrnMeter.pool === 'function' ? TrnMeter.pool() : [])
      .map(o => ['x:' + o.id, [o.serial, o.brand].filter(Boolean).join(' · ')]);
    const freeFor = mid => [...meters.values()].filter(o => o.id === mid || (!o.bayId || mineIds.has(o.bayId)) && !used.has(o.id));
    const nameOf = r => [r.x.group ? TrnSite.name(TrnSite.GROUPS, r.x.group) : L('មិនទាន់ជ្រើសប្រភេទ', 'Type not chosen'), String(r.x.bay || '').trim(), String(r.x.to || '').trim()].filter(Boolean).join(' · ');
    const REQ = ' <span class="req">*</span>';
    function drawBays() {
      used = new Set(rows.flatMap(r => r.m.map(z => z.mid)).filter(Boolean));
      rows.forEach(r => extraMeters(r).forEach(m => { if (!r.release?.has(m.id)) used.add(m.id); }));
      const head = [L('នាឡិកាស្ទង់', 'Meter') + REQ, L('ទ្វារចរន្ត', 'Feeder') + REQ, L('ខ្សែបណ្តាញ', 'Line'), L('ប្រភេទ', 'Type') + REQ, L('ខ្សែបញ្ជូន', 'Transmission line'), 'Main / Backup' + REQ, 'kV' + REQ, L('បរិយាយ', 'Description'),
        'CT' + REQ, 'VT' + REQ, L('ថ្ងៃចាប់ផ្តើមប្រើ', 'Start-of-use date'), L('លេខកូដស្រង់អំណាន', 'Reading code'),
        L('លេខអំណានចាប់ផ្តើម', 'Start reading'), L('មេគុណ', 'Multiplier'), ''];
      /* no feeder yet: the table header shows once one is added («ភ្ជាប់នាឡិកាស្ទង់ដែលមាន») */
      if (!rows.length) return `<div class="muted-sm" style="padding:10px;border:1px dashed var(--c-border,#ccc);border-radius:8px">${L('មិនទាន់មានទ្វារចរន្ត និងនាឡិកាស្ទង់', 'No feeder or meter yet')}</div>`;
      const voltage = TrnSite.KV.map(v => [v, v + ' kV']);
      const available = rows.some(r => r.selectBay) ? freeBays() : [];
      const groups = rows.map(r => {
        const x = r.x;
        const attrs = (f, cls, label) => { const er = errors.get(r.key + '/' + f);
          return `data-k="${r.key}" data-f="${f}" aria-label="${esc(label)}" aria-invalid="${!!er}" title="${esc(er || '')}" class="form-input ${cls}${er ? ' is-invalid' : ''}"`; };
        const inp = (f, cls, label, ph = '') => `<td><input ${attrs(f, cls, label)} value="${esc(x[f])}" placeholder="${esc(ph)}"></td>`;
        const sel = (f, cls, label, options, v) => `<td><select ${attrs(f, cls, label)}>${opt(options, v)}</select></td>`;
        const ro = (v, cls) => `<td><div class="form-input is-ro ${cls}" title="${esc(v)}">${esc(v) || '—'}</div></td>`;
        const bayField = () => {
          const label = L('លេខទ្វារចរន្ត', 'Feeder number');
          if (!r.selectBay) return inp('bay', 'tw-c-bay', label, 'F3');
          if (!r.id && !available.length) {
            return `<td><select ${attrs('bay', 'tw-c-bay', label)} disabled><option value="">${L('គ្មានទ្វារចរន្តទំនេរ', 'No free feeders')}</option></select></td>`;
          }
          const choices = available.map(b => [b.id, [b.bay, b.kv && b.kv + ' kV', b.to].filter(Boolean).join(' · ')]);
          if (r.id) choices.unshift([r.id, x.bay]);
          return sel('bay', 'tw-c-bay', label, choices, r.id);
        };
        const description = r.id || r.selectBay
          ? ro(x.to, 'tw-c-to')
          : inp('to', 'tw-c-to', L('បរិយាយ', 'Description'), 'To GS10');
        /* one table line per reading code, as in the plant form: the first line edits the meter and feeder, each next line shows them read-only */
        const startFields = (m, i) => {
          if (!m?.regs?.length) return [`<td colspan="3" class="muted-sm">${m ? '—' : L('ជ្រើសនាឡិកាស្ទង់សិន', 'Choose the meter first')}</td>`];
          const regs = startOf(m), install = regs[m.regs[0]].install;
          const label = [m.serial, ROLES[i]].join(' ');
          const date = attrs('m' + i + ':install', 'fr-date', label + ' ' + L('ថ្ងៃចាប់ផ្តើមប្រើ', 'Start-of-use date'));
          /* per code: [code cell, start reading cell]; the date is on the first line and spans the others */
          return m.regs.map((code, j) => {
            const field = attrs('m' + i + ':first' + j, 'fr-num', label + ' ' + code + ' ' + L('លេខអំណានចាប់ផ្តើម', 'Start reading'));
            const value = GenMeter.padRead(regs[code].first, m.digits, m.dec);
            return (j === 0 ? `<td><input ${date} type="date" max="${today()}" value="${esc(install)}"></td>` : `<td><input class="form-input fr-date" type="date" disabled value="${esc(install)}"></td>`) +
              `<td class="fr-code"><code>${esc(code)}</code></td><td><input ${field} inputmode="decimal" value="${esc(value)}"></td>`;
          });
        };
        const meterRow = (z, i) => {
          const m = meters.get(z.mid);
          /* «ខ្សែបណ្តាញ» as in the plant form: typed on the Main line, the Backup line follows it */
          /* a line feeder picks its transmission line (created on the Lines page) here, in the row: the site form is the one place to map it */
          const lnCur = isLine(x.kind) ? lineOf(r) : null, lnTxt = lnCur && lnCur.id ? 'Line ' + ((TrnSite.line(lnCur.id) || {}).no || '—') : '';
          /* «ខ្សែបណ្តាញ» stays a typed name; «ខ្សែបញ្ជូន» is its own column, a choice for a line feeder (in / out) only */
          const lineCell = i === 0 ? inp('line', 'tw-c-line', L('ខ្សែបណ្តាញ', 'Line'), 'Line 1') : ro(x.line, 'tw-c-line');
          /* «ខ្សែបញ្ជូន» right after the feeder type: it depends on it */
          const tlCell = (i > 0 ? ro(lnTxt, 'tw-c-tl')
              /* not a line feeder (or no type yet): say why there is nothing to choose */
              : !lnCur ? `<td><select class="form-input tw-c-tl" disabled title="${esc(L('ជ្រើសប្រភេទ ខ្សែចូល (From) ឬ ខ្សែចេញ (To) សិន', 'Choose the type Line in (From) or Line out (To) first'))}"><option>${esc(L('ជ្រើសប្រភេទ ខ្សែចូល/ចេញ សិន', 'Type Line in/out first'))}</option></select></td>`
              : (ch => ch.length ? sel('ln:id', 'tw-c-tl', L('ខ្សែបញ្ជូន', 'Transmission line'), ch, lnCur.id)
                : `<td><select class="form-input tw-c-tl" disabled title="${esc(L('គ្មានខ្សែ ' + (x.kv ? x.kv + ' kV ' : '') + 'ដែលមិនទាន់ភ្ជាប់ · បង្កើតក្នុងទំព័រ «ខ្សែបញ្ជូន» សិន', 'No unmapped ' + (x.kv ? x.kv + ' kV ' : '') + 'line · create it on the Lines page first'))}"><option>${esc(L('គ្មានខ្សែទំនេរ', 'No free line'))}</option></select></td>`)(lineChoices(r, lnCur)));
          /* feeder number right after the meter; the type before «ខ្សែបញ្ជូន» */
          const bayCell = i === 0 ? bayField() : ro(x.bay, 'tw-c-bay');
          const kindCell = i === 0 ? sel('kind', 'tw-c-kind', L('ប្រភេទទ្វារចរន្ត', 'Feeder type'), TrnSite.KINDS, x.kind) : ro(x.kind ? TrnSite.name(TrnSite.KINDS, x.kind) : '', 'tw-c-kind');
          const point = i === 0
            ? sel('kv', 'tw-c-kv', 'kV', voltage, x.kv) + description + inp('ct', 'tw-c-ratio', 'CT Ratio', '1200/1') + inp('vt', 'tw-c-ratio', 'VT Ratio', '115/0.11')
            : ro(x.kv && x.kv + ' kV', 'tw-c-kv') + ro(x.to, 'tw-c-to') + ro(x.ct, 'tw-c-ratio') + ro(x.vt, 'tw-c-ratio');
          const rm = i ? L('ដក Backup ចេញ', 'Remove the Backup') : r.m[1].mid || r.showBackup ? L('ដក Main ចេញ · Backup ក្លាយជា Main', 'Remove the Main · the Backup becomes Main') : L('ដកទ្វារចរន្តនេះចេញ', 'Remove this feeder');
          const codes = startFields(m, i);
          const lead = (`${sel('m' + i + ':mid', 'fr-meter', L('នាឡិកាស្ទង់ ', 'Meter ') + z.role, freeFor(z.mid).map(o => [o.id, [o.serial || '—', o.brand].filter(Boolean).join(' · ')]).concat(poolFor()), z.mid)}
            ${bayCell}${lineCell}${kindCell}${tlCell}<td><div class="form-input is-ro tw-c-role">${z.role}</div></td>${point}`);
          const copy = ro(m ? [m.serial || '—', m.brand].filter(Boolean).join(' · ') : '', 'fr-meter') + ro(x.bay, 'tw-c-bay') + ro(x.line, 'tw-c-line') +
            ro(x.kind ? TrnSite.name(TrnSite.KINDS, x.kind) : '', 'tw-c-kind') + ro(lnTxt, 'tw-c-tl') + `<td><div class="form-input is-ro tw-c-role">${z.role}</div></td>` +
            ro(x.kv && x.kv + ' kV', 'tw-c-kv') + ro(x.to, 'tw-c-to') + ro(x.ct, 'tw-c-ratio') + ro(x.vt, 'tw-c-ratio');
          const mult = `<td class="r">${m ? '×' + esc(m.mult) : '—'}</td>`;
          const del = `<td class="fr-del"><button type="button" class="btn btn-ghost btn-sm" data-slot-rm="${r.key}|${i}" title="${rm}" aria-label="${rm}">✕</button></td>`;
          return codes.map((c, j) => `<tr class="${j ? 'fr-next' : 'fr-first'}">${j ? copy : lead}${c}${mult}${j ? '<td></td>' : del}</tr>`).join('');
        };
        const tag = (ok, t) => `<span class="badge ${ok ? 'badge-success' : 'badge-neutral'}">${t}</span>`;
        const showB = r.m[1].mid || r.m[1].data || r.showBackup;
        const link = (attr, text) => ` <a class="link fr-addb" role="button" tabindex="0" ${attr}>${text}</a>`;
        const ln = isLine(x.kind) ? lineOf(r) : null;
        const more = detail(r);
        return `<tbody class="fr-group" data-row="${r.key}"><tr class="fr-ghead"><td colspan="${head.length}"><span class="fr-gname">${esc(nameOf(r))}</span>
            ${tag(!!r.m[0].mid, 'Main ' + (r.m[0].mid ? '✓' : '—'))} ${tag(!!r.m[1].mid, 'Backup ' + (r.m[1].mid ? '✓' : '—'))}${ln ? ' ' + tag(!!ln.id, L('ខ្សែ ', 'Line ') + (ln.id ? esc((TrnSite.line(ln.id) || {}).no || '—') : '—')) : ''}
            ${showB ? '' : link(`data-backup="${r.key}"`, UI.icon('plus', { cls: 'ic-inline' }) + ' ' + L('បន្ថែម Backup', 'Add Backup'))}
            ${ln && ln.id && !r.more ? link(`data-line="${r.key}" aria-expanded="${!!r.lineOpen}"`, r.lineOpen ? L('លាក់ចុងខ្សែម្ខាងទៀត', 'Hide the far end') : L('ចុងខ្សែម្ខាងទៀត', 'Far end')) : ''}</td></tr>
          ${meterRow(r.m[0], 0)}${showB ? meterRow(r.m[1], 1) : ''}
          ${more ? `<tr class="tw-more"><td colspan="${head.length}"><div class="tw-panel">${more}</div></td></tr>` : ''}</tbody>`;
      }).join(`<tbody class="fr-gap"><tr><td colspan="${head.length}"></td></tr></tbody>`);
      return `<div class="table-wrap"><table class="data-table fr-reg"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>${groups}</table></div>`;
    }

    function drawLinks() {
      const st = siteNow();
      /* rows kept as the document gave them: what the checks would say (shown, not blocking) */
      const pend = Object.assign({}, st, { id: siteId || '__new' });
      const issues = rows.filter(r => r.id && !r.changed).flatMap(r => TrnSite.checkBay(Object.assign({}, r.x, { siteId: pend.id }), r.id, pend).map(t => L('ទ្វារ ', 'Bay ') + (r.x.bay || '?') + ' · ' + t))
        .concat(rows.filter(r => r.id && !r.changed && r.x.kind !== 'spare' && !r.m[0].mid).map(r => L('ទ្វារ ', 'Bay ') + (r.x.bay || '?') + ' · ' + L('គ្មាននាឡិកាស្ទង់ Main', 'no Main meter')));
      return (issues.length ? `<details data-issues${issuesOpen ? ' open' : ''}><summary class="muted-sm">${L('ចំណុចត្រូវពិនិត្យក្នុងទិន្នន័យឯកសារ', 'To check in the document data')} (${issues.length}) · ${L('មិនរារាំងការរក្សាទុក', 'does not block saving')}</summary>
          <div class="muted-sm" style="line-height:1.7">${issues.map(t => UI.icon('alert-triangle', { cls: 'ic-inline' }) + ' ' + esc(t)).join('<br>')}</div></details>` : '');
    }
    let issuesOpen = false;
    const draw = () => {
      const wrap = body.querySelector('.table-wrap'), left = wrap ? wrap.scrollLeft : 0;
      /* #pm-map: the register styles of the plant form */
      body.innerHTML = `<div id="pm-map">${drawBays()}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 20px">
          <button type="button" class="btn btn-ghost btn-sm" data-map-add>${UI.icon('plus')} ${L('ភ្ជាប់នាឡិកាស្ទង់ដែលមាន', 'Map an existing meter')}</button>
        </div>` + drawLinks();
      SearchKit.enhanceSelects(body);
      const now = body.querySelector('.table-wrap'); if (now) now.scrollLeft = left;
    };

    const redraw = (focus, anchor) => {
      const scroller = host.closest('.modal-body');
      const top = scroller.scrollTop;
      const y = anchor?.getBoundingClientRect().top;
      draw();
      const el = focus && body.querySelector(focus);
      const target = el?.classList.contains('ss-native') ? el.nextElementSibling : el;
      scroller.scrollTop = top;
      if (target) {
        if (anchor) scroller.scrollTop += target.getBoundingClientRect().top - y;
        target.focus({ preventScroll: true });
        if (!anchor) target.scrollIntoView({ block: 'nearest' });
      }
    };
    const chooseMeter = (r, i, mid) => {
      const slot = r.m[i], meter = meters.get(mid);
      slot.mid = mid;
      slot.data = meter ? 'manual' : '';
      errors.delete(r.key + '/m' + i + ':mid');
      r.mappingChanged = r.changed = dirty = true;
    };
    const onEdit = e => {
      const el = e.target;
      if (el.dataset.fx) { fx[el.dataset.fx] = el.value; dirty = true; return; }
      if (e.type === 'input' && el.tagName === 'SELECT') return;
      const r = rows.find(x => x.key === el.dataset.k), f = el.dataset.f;
      if (r && el.dataset.release && e.type === 'change') {
        if (!r.release) r.release = new Set();
        if (el.checked) r.release.add(el.dataset.release);
        else r.release.delete(el.dataset.release);
        r.changed = dirty = true;
        redraw(`[data-release="${el.dataset.release}"]`, el);
        return;
      }
      if (!r || !f) return;
      if (f === 'bay' && r.selectBay) {
        if (el.value === r.id) return;
        const bay = freeBays().find(b => b.id === el.value);
        const next = slots(el.value);
        // Keep the user's meter choices, leaving each feeder's original meters with it.
        const keep = r.m.filter(z => z.mid && (!r.id || meters.get(z.mid)?.bayId !== r.id));
        const conflict = keep.some(z => next.some(n => n.role === z.role && n.mid)) ||
          (original.get(r.id) || []).some(m => rows.some(o => o !== r && o.m.some(z => z.mid === m.id)));
        if (el.value && !bay) {
          Toast.show(L('ទ្វារចរន្តនេះលែងទំនេរ', 'This feeder is no longer available'), 'info');
        } else if (conflict) {
          Toast.show(L('សូមពិនិត្យការភ្ជាប់នាឡិកាស្ទង់ Main និង Backup ជាមុន', 'Resolve the Main or Backup meter conflict before switching feeders.'), 'info');
        } else {
          if (r.id) mineIds.delete(r.id);
          if (bay) mineIds.add(bay.id);
          r.id = el.value;
          r.picked = !!bay;
          r.x = { ...BLANK, ...bay };
          r.m = next.map(n => keep.find(z => z.role === n.role) || n);
          r.ln = r.release = undefined;
          r.mappingChanged = !!keep.length || r.m.some(z => editedStarts.has(z.mid));
          r.changed = dirty = true;
          errors.forEach((_, k) => { if (k.startsWith(r.key + '/')) errors.delete(k); });
        }
        redraw(`[data-k="${r.key}"][data-f="bay"]`, el.classList.contains('ss-native') ? el.nextElementSibling : el);
        return;
      }
      const lm = /^ln:(?:f(\d+):(siteId|bayId)|(\w+))$/.exec(f);
      if (lm) {
        const ln = lineOf(r);
        ln.changed = dirty = true;
        errors.delete(r.key + '/' + f);
        el.classList.remove('is-invalid');
        if (lm[1] !== undefined) { const end = ln.far[+lm[1]]; end[lm[2]] = el.value; if (lm[2] === 'siteId') end.bayId = ''; }
        else if (lm[3] === 'id') {
          /* back to the line it held: its ends again; another line: a new far end to choose */
          ln.id = el.value;
          r.lineOpen = !!ln.id;
          const held = ln.orig && ln.id === ln.orig && TrnSite.line(ln.orig);
          ln.far = held ? farOf(held, r.id) : [];
          if (!ln.far.length) ln.far.push({ siteId: '', bayId: '' });
        }
        if (e.type === 'change' && (lm[2] === 'siteId' || lm[3] === 'id')) redraw(`[data-k="${r.key}"][data-f="${f}"]`, el.classList.contains('ss-native') ? el.nextElementSibling : el);
        return;
      }
      r.changed = dirty = true;
      errors.delete(r.key + '/' + f);
      el.classList.remove('is-invalid');
      el.setAttribute('aria-invalid', 'false');
      el.closest('.tw-field')?.querySelector('.err-txt')?.remove();
      const mm = /^m(\d):(\w+)$/.exec(f);
      if (mm) {
        if (mm[2] === 'mid') {
          let mid = el.value;
          if (mid.startsWith('x:')) {
            mid = TrnMeter.adopt(GenMeter.find(mid.slice(2))) || '';
            if (!mid) { Toast.show(L('យកនាឡិកាស្ទង់ពីបញ្ជីរួមមិនបាន', 'Could not take the meter from the shared list'), 'error'); el.value = ''; }
            else meters.set(mid, TrnMeter.find(mid));
          }
          chooseMeter(r, +mm[1], mid);
        }
        else {
          const meter = meters.get(r.m[+mm[1]].mid), regs = startOf(meter);
          if (mm[2] === 'install') {
            for (const code of meter.regs) regs[code].install = el.value;
          } else {
            const code = meter.regs[+mm[2].slice(5)];
            const raw = el.value.trim();
            regs[code].first = raw || '0';
            if (e.type === 'change' && TrnMeter.validStart(meter, regs[code].first)) {
              el.value = GenMeter.padRead(regs[code].first, meter.digits, meter.dec);
            }
          }
          editedStarts.add(meter.id);
          r.mappingChanged = true;
        }
      } else {
        r.x[f] = el.type === 'checkbox' ? el.checked : el.value;
        if (f === 'kind' && !r.id && !r.selectBay) r.x.to = TrnSite.toAuto(r.x.kind, r.x.to);
        if (f === 'kind' || f === 'kv') autoGroup(r);
        if (['bay', 'to', 'ct', 'vt', 'line'].includes(f)) {
          const card = el.closest('.fr-group');
          card.querySelector('.fr-gname').textContent = nameOf(r);
          /* the Backup line follows the feeder of the Main line */
          const cls = { bay: '.tw-c-bay', to: '.tw-c-to', line: '.tw-c-line' }[f], follow = cls ? card.querySelector('.is-ro' + cls) : card.querySelectorAll('.is-ro.tw-c-ratio')[f === 'ct' ? 0 : 1];
          if (follow) { follow.textContent = r.x[f] || '—'; follow.title = r.x[f]; }
        }
      }
      if (e.type === 'change' && (mm?.[2] === 'mid' || ['kv','kind'].includes(f))) {
        redraw(`[data-k="${r.key}"][data-f="${f}"]`, el.classList.contains('ss-native') ? el.nextElementSibling : el);
      }
    };
    body.addEventListener('toggle', e => { if (e.target.matches('[data-issues]')) issuesOpen = e.target.open; }, true);
    body.addEventListener('click', e => {
      const t = e.target.closest('[data-ln-add], [data-ln-rm]'); if (!t) return;
      const [key, i] = (t.dataset.lnAdd || t.dataset.lnRm).split('|');
      const r = rows.find(o => o.key === key); if (!r) return;
      const ln = lineOf(r); ln.changed = dirty = true;
      if (t.dataset.lnAdd) ln.far.push({ siteId: '', bayId: '' }); else ln.far.splice(+i, 1);
      redraw();
    });
    body.addEventListener('input', onEdit);
    body.addEventListener('change', onEdit);
    body.addEventListener('click', e => {
      const t = e.target.closest('button, a[role=button]'); if (!t) return;
      const d = t.dataset, find = key => rows.find(o => o.key === key);
      const addRow = (row, focus) => { rows.push(row); dirty = true; redraw(`[data-k="${row.key}"][data-f="${focus}"]`); };
      const noFree = () => { if (freeFor('').length || poolFor().length) return false;
        Toast.show(L('គ្មាននាឡិកាស្ទង់ទំនេរ។ សូមបង្កើតនៅទំព័រ «នាឡិកាស្ទង់»។', 'No meters available. Create one on the Meters page.'), 'info'); return true; };
      if (d.backup) {
        if (noFree()) return;
        rows.forEach(o => { if (!o.m[1].mid) o.showBackup = false; });
        find(d.backup).showBackup = true;
        redraw(`[data-k="${d.backup}"][data-f="m1:mid"]`);
      } else if (d.line) {
        const r = find(d.line); r.lineOpen = !r.lineOpen;
        redraw(`[data-line="${d.line}"]`, t);
      } else if ('mapAdd' in d) {
        if (!noFree()) addRow(newRow(), 'm0:mid');
      } else if (d.slotRm) {
        const [key, i] = d.slotRm.split('|'), r = find(key), [a, b] = r.m;
        errors.forEach((_, k) => { if (k.startsWith(key + '/m')) errors.delete(k); });
        if (+i === 1 || b.mid) {
          if (+i === 0) { a.mid = b.mid; a.data = b.data; }
          if (b.mid || b.data) r.mappingChanged = r.changed = true;
          b.mid = b.data = ''; r.showBackup = false;
        } else {
          if (r.id && TrnSite.lines().some(l => l.from.bayId === r.id || l.to.some(o => o.bayId === r.id))) {
            Toast.show(L('លុបមិនបាន៖ ទ្វារចរន្តនេះជាចុងខ្សែបញ្ជូន', 'Cannot remove a line end'), 'warning'); return;
          }
          rows.splice(rows.indexOf(r), 1);
          if (r.picked) mineIds.delete(r.id);   /* a picked feeder goes back to «not linked», it is not deleted */
          else if (r.id) removed.push(r.id);
        }
        dirty = true;
        redraw();
      }
    });
    body.addEventListener('keydown', e => { if (['Enter', ' '].includes(e.key) && e.target.matches('a[role=button]')) { e.preventDefault(); e.target.click(); } });
    draw();
    /* opened from a meter or a feeder (opts.preset { meterId, bayId }): open that feeder, the meter in its first free slot;
       no feeder chosen: a new feeder row holds the meter, to be filled in here */
    const pre = opts.preset || {};
    if (pre.meterId || pre.bayId) {
      let r = rows.find(o => o.id && o.id === pre.bayId);
      if (!r && pre.meterId) { r = newRow(); rows.push(r); }
      if (r) {
        const m = meters.get(pre.meterId);
        if (m && !m.bayId && !r.m.some(z => z.mid === pre.meterId)) {
          const i = !r.m[0].mid ? 0 : !r.m[1].mid ? 1 : -1;
          if (i >= 0) { chooseMeter(r, i, pre.meterId); if (i === 1) r.showBackup = true; }
        }
        if (isLine(r.x.kind) && !pre.meterId) r.lineOpen = true;
        redraw();
        const bar = body.querySelector(`[data-row="${r.key}"]`);
        if (bar) bar.scrollIntoView({ block: 'center' });
      }
    }

    function pack() {
      return { removed: removed.slice(), bays: rows.map(r => ({ key: r.key, id: r.id, changed: !!r.changed, x: { ...r.x },
        preserveMeters: !!r.id && !r.mappingChanged && !r.release?.size,
        originalMeters: (original.get(r.id) || []).map(m => m.id),
        rows: r.m.filter(z => z.mid || z.data).map(z => {
          const m = meters.get(z.mid);
          const row = { meterId: z.mid, role: z.role, data: z.data };
          if (needsStart(m, r)) {
            row.regs = startOf(m);
          }
          return row;
        }) })) };
    }
    function check(siteX) {
      errors.clear();
      const issues = TrnSite.checkBundle(siteId, pack(), siteX, report);
      /* lines of line feeders changed here (the same rules as TrnSite.checkLine; written after the feeders) */
      rows.filter(r => r.ln && r.ln.changed && isLine(r.x.kind)).forEach(r => {
        const ln = r.ln, tag = L('ទ្វារ ', 'Bay ') + (r.x.bay || '?') + ' · ' + L('ខ្សែ', 'Line') + ' · ';
        const bad = (f, t) => { issues.push(tag + t); report(r.key, 'ln:' + f, t); };
        if (!ln.id) return;   /* no line chosen: the feeder holds none (a line it held loses its ends) */
        const l = TrnSite.line(ln.id);
        if (!l) { bad('id', L('រកមិនឃើញខ្សែ · សូមបើកទីតាំងម្ដងទៀត', 'Line not found · reopen the site')); return; }
        if (+l.kv !== +r.x.kv) bad('id', L('kV ខ្សែមិនដូច kV ទ្វារចរន្ត', 'The line kV differs from the feeder kV'));
        if (ln.id !== ln.orig && TrnSite.mappedLine(l)) bad('id', L('ខ្សែនេះភ្ជាប់នៅទីតាំងផ្សេងរួចហើយ', 'This line is already mapped elsewhere'));
        const seen = new Set([siteId || '__new']);
        ln.far.forEach((t, i) => {
          if (!t.siteId) bad('f' + i + ':siteId', L('ត្រូវជ្រើស GS ចុងម្ខាងទៀត', 'Choose the far-end GS'));
          else if (seen.has(t.siteId)) bad('f' + i + ':siteId', L('ចុងនីមួយៗត្រូវនៅទីតាំងផ្សេងគ្នា', 'Each end must be at a different site'));
          seen.add(t.siteId);
          const b = t.bayId && TrnSite.bay(t.bayId);
          if (!b || b.siteId !== t.siteId) bad('f' + i + ':bayId', L('ត្រូវជ្រើសទ្វារចរន្តនៅ GS នោះ', 'Choose the feeder at that GS'));
          else if (lineUsedElsewhere(b.id, ln.id)) bad('f' + i + ':bayId', L('ទ្វារចរន្តនេះកំពុងប្រើក្នុងខ្សែផ្សេង', 'This feeder is used by another line'));
          else if (+b.kv !== +r.x.kv) bad('f' + i + ':bayId', L('kV ទ្វារចុងម្ខាងទៀតមិនដូចគ្នា', 'The far-end feeder has a different kV'));
        });
      });
      const selected = new Set();
      for (const r of rows) {
        if ((r.mappingChanged || r.release?.size) && extraMeters(r).some(m => !r.release?.has(m.id))) {
          const issue = L('សូមដកការភ្ជាប់ស្ទួនជាមុន', 'Release duplicate assignments first');
          issues.push(r.x.bay + ' · ' + issue);
          report(r.key, 'm0:mid', issue);
        }
      }
      rows.forEach(r => r.m.forEach((z, i) => {
        if (!z.mid && !z.data) return;
        const m = meters.get(z.mid);
        if (!m || selected.has(z.mid)) report(r.key, 'm' + i + ':mid', L('ជ្រើសនាឡិកាដែលទំនេរ', 'Select an available meter'));
        if (needsStart(m, r)) {
          const regs = startOf(m), install = regs[m.regs[0]].install;
          if (!install || install > today()) report(r.key, 'm' + i + ':install', L('សូមពិនិត្យថ្ងៃចាប់ផ្តើមប្រើ', 'Check the start-of-use date'));
          m.regs.forEach((c, j) => {
            if (!TrnMeter.validStart(m, regs[c].first)) report(r.key, 'm' + i + ':first' + j, L('សូមពិនិត្យខ្ទង់អំណាន', 'Check the reading digits'));
          });
        }
        selected.add(z.mid);
      }));
      if (issues.length) {
        /* open the details that hold an error */
        const columns = /^(bay|kind|kv|to|ct|vt|m\d:\w+)$/;
        for (const r of rows) {
          const bad = [...errors.keys()].filter(k => k.startsWith(r.key + '/')).map(k => k.slice(r.key.length + 1));
          if (bad.some(f => f.startsWith('ln:'))) r.lineOpen = true;
          if (bad.some(f => !f.startsWith('ln:') && !columns.test(f))) r.more = true;
        }
        redraw();
        const first = body.querySelector('[aria-invalid="true"]');
        if (first) first.closest('td, .tw-field').scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
      return issues;
    }
    return {
      dirty: () => dirty, redraw, check,
      save(id) {
        const r = TrnSite.saveBundle(id, pack());
        if (!r.errors.length) rows.filter(o => o.ln && o.ln.changed && isLine(o.x.kind)).forEach(o => {
          const ln = o.ln, me = { siteId: id, bayId: r.ids[o.key] }, far = ln.far.map(t => ({ siteId: t.siteId, bayId: t.bayId }));
          const err = t => L('ទ្វារ ', 'Bay ') + o.x.bay + ' · ' + t;
          /* the line it held before loses its ends */
          const old = ln.orig && ln.orig !== ln.id && TrnSite.line(ln.orig);
          if (old) r.errors.push(...TrnSite.saveLine(old.id, Object.assign({}, old, { from: { siteId: '', bayId: '' }, to: [] })).errors.map(err));
          const l = ln.id && TrnSite.line(ln.id);
          if (!l) return;
          const sending = ln.id === ln.orig ? ln.wasFrom : o.x.kind === 'line_out';
          r.errors.push(...TrnSite.saveLine(l.id, Object.assign({}, l, { from: sending ? me : far[0], to: sending ? far : [me].concat(far.slice(1)) })).errors.map(err));
        });
        if (!r.errors.length && isGsType(siteNow().type) && typeof TrnFormula !== 'undefined') {
          for (const lv of Object.keys(fx)) {
            if (fx[lv] === fx0[lv]) continue;
            const f = TrnFormula.get(fx[lv]);
            r.errors.push(...(f?.def ? TrnFormula.setUse(id, fx0[lv], false) : TrnFormula.setUse(id, fx[lv], true)));
          }
        }
        return r;
      },
    };
  }
  return { editor };
})();
