'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnMaster — master data pages of the Transmission Department
   /trn/sites   sites (GS, customer GS, mobile GS, Solar, BESS)
   /trn/feeders    bays across Transmission sites
   /trn/lines   transmission lines: sending end → receiving end(s)
   /trn/meters  transmission meters: the same meter form as the Generation Department
   Mounted by TransmissionScreen. Data: TrnSite, TrnMeter (25 % of the document).
   ═══════════════════════════════════════════════════════════ */
const TrnMaster = (() => {
  const L = (km, en) => i18n.L(km, en);
  const esc = v => UI.esc(v === undefined || v === null ? '' : String(v));
  const MAX_ROWS = 300;
  /* master data in service in the period of the filter bar (the month, or January to the month):
     a site from its in-service date, a bay from the day it was energized, a line between its from / until dates */
  let _pc = {};
  const _per = () => {
    const m = DataService.getMonth(), k = m + '|' + UI.isYtd();
    if (_pc.k !== k) { const ms = TrnPeriod.months(m);
      _pc = { k, start: ms[0] + '-01', end: SetupData.monthEnd(m), label: TrnPeriod.label(m) }; }
    return _pc;
  };
  const inS = x => !x.cod || x.cod <= _per().end;
  const inB = b => { const x = TrnSite.site(b.siteId); return (!b.energized || b.energized <= _per().end) && (!x || inS(x)); };
  const pSites = () => TrnSite.sites().filter(inS);
  const pBays = () => TrnSite.bays().filter(inB);
  const pLines = () => TrnSite.lines().filter(l => (!l.since || l.since <= _per().end) && (!l.until || l.until >= _per().start));
  const pMeters = () => { const ok = new Set(pBays().map(b => b.id)); return TrnMeter.list().filter(m => !m.bayId || ok.has(m.bayId)); };
  /* the card footer says master data and its period */
  const kpi = o => UI.kpi(Object.assign({ status: L('ទិន្នន័យមេ · ', 'Master data · ') + _per().label }, o));
  const hiddenNote = (n, km, en) => n ? ' · ' + L(`${n} ${km}មិនទាន់ដំណើរការក្នុង ${_per().label}`, `${n} ${en} not in service in ${_per().label}`) : '';
  let _site = '', _sq = '', _st = '', _lq = '';
  const bayFilters = { query: '', site: '', group: '' };
  const meterFilters = { 'tmf-q': '', 'tmf-site': '', 'tmf-role': '', 'tmf-brand': '' };

  /* a click on a row opens the record's own details (its blue name), not the generic table popup,
     so every field of the record, its note too, is shown */
  const rowDetails = root => root.querySelectorAll('tbody tr').forEach(tr => {
    const link = tr.querySelector('.record-title-link[aria-haspopup="dialog"]');
    if (!link) return;
    tr.dataset.recordDetails = ''; tr.tabIndex = 0; tr.style.cursor = 'pointer';
    tr.addEventListener('click', e => { if (!e.target.closest('button, a, input, select, textarea, label')) link.click(); });
    tr.addEventListener('keydown', e => { if (e.target === tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); link.click(); } });
  });
  /* ── small form helpers (same look as the Generation forms) ── */
  const opt = (list, v, blank = true) => (blank ? '<option value="">—</option>' : '') + list.map(o => { const [val, lab] = Array.isArray(o) ? o : typeof o === 'object' ? [o.id, L(o.km, o.en)] : [o, o]; return `<option value="${esc(val)}"${String(val) === String(v ?? '') ? ' selected' : ''}>${esc(lab)}</option>`; }).join('');
  const sel = (id, list, v, blank) => `<select class="form-input" id="${id}">${opt(list, v, blank)}</select>`;
  const inp = (id, v, extra = '') => `<input class="form-input" id="${id}" value="${esc(v)}"${extra}>`;
  const pageSearch = (id, placeholder, value) => `<div class="srch-group" data-srch-custom>${SearchKit.searchBox({ id, placeholder, value })}</div>`;
  function bindPageSearch(root, id, draw) {
    const field = root.querySelector('#' + id);
    field.setAttribute('aria-label', field.placeholder);
    const box = field.closest('[data-srch-custom]');
    SearchKit.bindBox(root, box, draw);
  }
  const fg = (label, html, req, cls = '') => `<div class="form-group${cls ? ' ' + cls : ''}"><label class="form-label">${label}${req ? ' <span class="req">*</span>' : ''}</label>${html}</div>`;
  const row = (n, ...cells) => `<div class="form-row" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${cells.join('')}</div>`;
  const step = t => `<div class="gm-step">${t}</div>`;

  const msg = list => `<div style="color:var(--c-error);font-size:13px;margin:6px 0;line-height:1.6">${list.map(t => UI.icon('alert-triangle', { cls: 'ic-inline' }) + ' ' + t).join('<br>')}</div>`;
  function markReq(bd) {
    let first = null;
    bd.querySelectorAll('.form-group').forEach(g => {
      const f = g.querySelector('input:not([type=checkbox]), select');
      if (!g.querySelector('label .req') || !f || g.offsetParent === null || f.disabled) return;
      const bad = !String(f.value).trim();
      f.classList.toggle('is-invalid', bad);
      if (bad) { if (!first) first = f; const clr = () => f.classList.remove('is-invalid'); f.addEventListener('input', clr, { once: true }); f.addEventListener('change', clr, { once: true }); }
    });
    if (first) first.focus();
  }
  function modal(title, body, wide = true) {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal${wide ? ' modal-wide' : ''}">
      <div class="modal-header"><div class="modal-title">${title}</div></div>
      <div class="modal-body">${body}<div data-err></div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div></div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    return bd;
  }
  function saveChanges(write) {
    try { return Storage.batch(write); }
    catch (err) {
      console.error(err);
      return { errors: [L('រក្សាទុកមិនបាន។ សូមពិនិត្យទំហំផ្ទុក ហើយព្យាយាមម្ដងទៀត។', 'Unable to save. Check available storage and retry.')] };
    }
  }
  const fail = (bd, e) => { bd.querySelector('[data-err]').innerHTML = msg(e); markReq(bd); };
  const confirmDel = (title, message, run) => Modal.confirm({ title, message, confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
    onConfirm: () => { const e = run(); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success', e.length ? 5000 : undefined); if (!e.length) Router.reload(); } });
  const btns = (k, id) => `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-${k}-edit="${id}" data-need="enter:trn">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-${k}-del="${id}" data-need="enter:trn">${L('លុប', 'Delete')}</button></span>`;
  function indexBayMeters() {
    const byBay = new Map();
    for (const meter of TrnMeter.list()) {
      if (!meter.bayId) continue;
      if (!byBay.has(meter.bayId)) byBay.set(meter.bayId, []);
      byBay.get(meter.bayId).push(meter);
    }
    return byBay;
  }
  const meterCell = (meters, role) => meters.filter(m => m.role === role).map(m => `<button type="button" class="record-title-link" data-tm-detail="${esc(m.id)}" aria-haspopup="dialog"><code>${esc(m.serial)}</code></button>`).join(' ') || '<span class="muted-sm">—</span>';
  /* meter detail: opened from the meter list and from the meter cells of the site and line lists */
  function _tmDetail(id, dt) {
    const m = TrnMeter.list().find(x => x.id === id), b = m && TrnSite.bay(m.bayId);
            if (m && GenerationScreen.isAdminView()) { GenerationScreen.meterDetail(m, true, dt); return; }
            if (m) UI.detailModal({ id: esc(m.serial || '—'), sub: esc([m.brand, m.model].filter(Boolean).join(' · ')), trigger: dt, fields: [
              [L('ទីតាំង', 'Site'), m.siteId ? TrnSite.siteLabel(m.siteId) : L('មិនទាន់ភ្ជាប់', 'Not mapped')],
              [L('ទ្វារចរន្ត', 'Feeder'), b ? b.bay + (b.to ? ' · ' + b.to : '') : '—'],
              ['Main / Backup', m.role || '—'],
              ['CT / VT', b ? (b.ct || '—') + ' · ' + (b.vt || '—') : '—'],
              [L('មេគុណ', 'Multiplier'), m.mult ?? '—'],
              [L('លេខកូដស្រង់អំណាន', 'Reading codes'), (m.regs || []).join(', ') || '—'],
              [L('ចំណាំ', 'Note'), m.note || '—'],
            ] });
  }
  const bindTmDetail = root => root.addEventListener('click', e => { const dt = e.target.closest('[data-tm-detail]'); if (dt) { e.stopPropagation(); _tmDetail(dt.dataset.tmDetail, dt); } });

  /* ═══ /trn/sites ═══════════════════════════════════════ */
  function sites() {
    const all = pSites(), bays = pBays(), ms = pMeters();
    if (!_site || !all.some(x => x.id === _site)) _site = (all[0] || {}).id || '';
    const cnt = t => all.filter(s => s.type === t).length;
    const mapped = ms.filter(m => m.bayId).length;
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">
      ${kpi({ icon: 'map', label: L('ទីតាំង', 'Sites'), value: all.length, sub: `GS ${cnt('gs') + cnt('gs_cust') + cnt('mobile')} · Solar ${cnt('solar')} · BESS ${cnt('bess')}` })}
      ${kpi({ icon: 'network', label: L('ទ្វារចរន្ត', 'Feeders'), value: bays.length, go: '/trn/feeders', sub: L('ទ្វារចរន្តខ្សែ ', 'line feeders ') + bays.filter(b => /^line/.test(b.group)).length + ' · ' + L('ត្រង់ស្វូ ', 'transformers ') + bays.filter(b => b.group === 'tr').length + ' · Feeder ' + bays.filter(b => b.group === 'mv').length + ' · ' + L('មិនទាន់ភ្ជាប់ ', 'not linked ') + bays.filter(b => !b.siteId).length })}
      ${kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ភ្ជាប់ទ្វារចរន្ត', 'Meters on a feeder'), value: mapped + ' / ' + ms.length, go: '/trn/meters', ring: ms.length ? mapped / ms.length * 100 : 0, sub: 'Main ' + ms.filter(m => m.bayId && m.role === 'Main').length + ' · Backup ' + ms.filter(m => m.bayId && m.role === 'Backup').length })}
      ${kpi({ icon: 'substation', label: L('ខ្សែបញ្ជូន', 'Lines'), value: pLines().length, go: '/trn/lines', sub: L('GS ផ្ញើ → GS ទទួល', 'sending → receiving end') })}
    </div>`;
    const filters = pageSearch('tsf-q', L('ស្វែងរកកូដ ឈ្មោះ អាសយដ្ឋាន…', 'Search code, name, address…'), _sq) +
      `<select class="filter-select" id="tsf-type" aria-label="${L('ប្រភេទទីតាំង', 'Site type')}">${opt([['', L('ប្រភេទទាំងអស់', 'All types')], ...TrnSite.TYPES], _st, false)}</select>`;
    return {
      toolbar: filters,
      html: kpis +
        UI.card({ title: L('បញ្ជីទីតាំង', 'Site list') + ` <span class="badge badge-neutral" id="ts-count">${all.length}</span>`, sub: hiddenNote(TrnSite.sites().length - all.length, 'ទីតាំង', 'sites').replace(/^ · /, ''),
          body: '<div id="ts-table"></div>', cls: 'pin-list mb-md' }),
      actions: `<button class="btn btn-primary btn-sm" id="ts-add" data-need="enter:trn">${UI.icon('plus')} ${L('បង្កើតទីតាំង', 'Create site')}</button>`,
      bind($c) { UI.pinList($c);
        const $t = $c.querySelector('#ts-table');
        bindTmDetail($t);
        const draw = () => {
          _sq = $c.querySelector('#tsf-q').value.trim(); _st = $c.querySelector('#tsf-type').value;
          const q = _sq.toLowerCase();
          const list = pSites().filter(x => (!q || [x.code, x.name, x.short, x.province, CambodiaLocations.format(x.location, ''), x.owner].join(' ').toLowerCase().includes(q)) && (!_st || x.type === _st));
          $t.innerHTML = _siteTable(list);
          $c.querySelector('#ts-count').textContent = list.length === all.length ? all.length : list.length + ' / ' + all.length;
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
          rowDetails($t);
        };
        bindPageSearch($c, 'tsf-q', draw);
        $c.querySelector('#tsf-type').addEventListener('change', draw);
        draw();
        $c.querySelector('#ts-add').onclick = () => _siteModal(null);
        $t.addEventListener('click', e => {
          const pickS = e.target.closest('[data-site]'), ed = e.target.closest('[data-ts-edit]'), del = e.target.closest('[data-ts-del]');
          const siteBays = e.target.closest('[data-site-bays]');
          if (pickS) _siteDetail(pickS);
          if (siteBays) {
            Object.assign(bayFilters, { query: '', group: '', site: siteBays.dataset.siteBays });
            Router.go('/trn/feeders');
          }
          if (ed) _siteModal(ed.dataset.tsEdit);
          if (del) { const x = TrnSite.site(del.dataset.tsDel), n = TrnSite.baysOf(x.id).length;
            confirmDel(L('លុបទីតាំង', 'Delete site') + ' · ' + esc(x.code), n
              ? L('លុបទីតាំងនេះ? ទ្វារចរន្ត ', 'Delete this site? Its ') + n + L(' នឹងនៅដដែល តែមិនទាន់ភ្ជាប់ទីតាំង', ' feeders stay and become unlinked')
              : L('លុបទីតាំងនេះ?', 'Delete this site?'), () => TrnSite.removeSite(x.id)); }
        });
      },
    };
  }
  function _siteTable(list) {
    if (!list.length) return `<div class="muted-sm" style="padding:12px 0">${L('គ្មានទីតាំងត្រូវនឹងការច្រោះ', 'No site matches the filter')}</div>`;
    const bays = pBays(), ms = pMeters();
    return UI.table([
      { label: L('កូដ', 'Code') }, { label: L('ឈ្មោះ', 'Name') }, { label: L('ប្រភេទ', 'Type') }, { label: 'kV' }, { label: L('អាសយដ្ឋាន', 'Address') },
      { label: L('ទ្វារចរន្ត', 'Feeders'), align: 'r' }, { label: 'Main / Backup', align: 'r' }, { label: L('ស្ថានភាព', 'Status') }, { label: '' },
    ], list.map(s => { const m = ms.filter(x => x.siteId === s.id && x.bayId);
      return { cls: s.id === _site ? 'row-sel' : '', cells: [
        `<button type="button" class="record-title-link" data-site="${esc(s.id)}" aria-haspopup="dialog">${esc(s.code)}</button>${s.short ? ` <span class="muted-sm">${esc(s.short)}</span>` : ''}`,
        esc(s.name) + (s.mw ? ` <span class="muted-sm">${esc(s.mw)} MW${s.mwh ? ' / ' + esc(s.mwh) + ' MWh' : ''}</span>` : ''),
        TrnSite.name(TrnSite.TYPES, s.type), esc(s.kv || '—'), esc(CambodiaLocations.format(s.location, s.province) || '—'),
        `<button type="button" class="record-title-link" data-site-bays="${esc(s.id)}" aria-label="${esc(L('មើលទ្វារចរន្ត', 'View feeders') + ' · ' + s.code)}">${UI.num(bays.filter(b => b.siteId === s.id).length)}</button>`,
        m.filter(x => x.role === 'Main').length + ' / ' + m.filter(x => x.role === 'Backup').length,
        `<span class="badge ${s.status === 'active' ? 'badge-success' : s.status === 'standby' ? 'badge-warning' : 'badge-neutral'}">${TrnSite.name(TrnSite.STATUS, s.status)}</span>`,
        btns('ts', s.id)] }; }));
  }
  function _siteDetail(trigger) {
    const site = TrnSite.site(trigger.dataset.site);
    if (!site) return;
    UI.detailModal({
      id: esc(TrnSite.siteLabel(site.id)),
      trigger,
      fields: [
        [L('ប្រភេទទីតាំង', 'Site type'), TrnSite.name(TrnSite.TYPES, site.type)],
        [L('ស្ថានភាព', 'Status'), TrnSite.name(TrnSite.STATUS, site.status)],
        ['kV', site.kv || '—'],
        [L('អាសយដ្ឋាន', 'Address'), CambodiaLocations.format(site.location, site.province) || '—'],
        [L('ថ្ងៃដាក់ឱ្យដំណើរការទីតាំង', 'Site in-service date'), site.cod || '—'],
        [L('ចំណាំ', 'Note'), site.note || '—'],
      ],
    });
  }
  function _bayTable(list, siteLabels, metersByBay) {
    const order = TrnSite.GROUPS.map(g => g.id);
    return UI.table([
      { label: L('ទីតាំង', 'Site') },
      { label: L('ទ្វារចរន្ត', 'Feeder') }, { label: L('ក្រុម', 'Group') }, { label: L('ប្រភេទ', 'Type') }, { label: L('បរិយាយ', 'Description') }, { label: 'kV', align: 'r' },
      { label: 'CT' }, { label: 'VT' }, { label: 'Main' }, { label: 'Backup' }, { label: '' },
    ], list.slice().sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)).map(b => {
      const meters = metersByBay.get(b.id) || [];
      return [
        b.siteId ? esc(siteLabels.get(b.siteId) || '—') : `<span class="badge badge-warning">${L('មិនទាន់ភ្ជាប់', 'Not linked')}</span>`,
        `<button type="button" class="record-title-link" data-tb-detail="${esc(b.id)}" aria-haspopup="dialog">${esc(b.bay)}</button>${b.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`,
        TrnSite.name(TrnSite.GROUPS, b.group), TrnSite.name(TrnSite.KINDS, b.kind),
        `<span class="muted-sm">${esc(b.to || '—')}</span>`, esc(b.kv),
        esc(b.ct || '—') + (b.ctCls ? ` <span class="muted-sm">${esc(b.ctCls)}</span>` : ''), esc(b.vt || '—'),
        b.kind !== 'spare' && !meters.some(m => m.role === 'Main')
          ? `<span class="badge badge-warning">${L('មិនទាន់មាន Main', 'Main missing')}</span>` : meterCell(meters, 'Main'),
        meterCell(meters, 'Backup'),
        btns('tb', b.id) + (b.siteId
          ? ` <button class="btn btn-ghost btn-sm" data-tb-unlink="${esc(b.id)}" data-need="enter:trn">${L('ផ្តាច់', 'Detach')}</button>`
          : ''),
      ];
    }), { empty: L('គ្មានទ្វារចរន្តត្រូវនឹងតម្រង', 'No feeders match the filters') });
  }

  function _bindBayTable(container) {
    container.addEventListener('click', event => {
      const detail = event.target.closest('[data-tb-detail]');
      const edit = event.target.closest('[data-tb-edit]');
      const remove = event.target.closest('[data-tb-del]');
      const unlink = event.target.closest('[data-tb-unlink]');
      if ((unlink || edit || remove) && !Access.can('enter', 'trn')) return;
      if (unlink) {
        const lb = TrnSite.bay(unlink.dataset.tbUnlink);
        if (lb) confirmDel(L('ផ្តាច់ទ្វារចរន្ត', 'Detach feeder') + ' · ' + esc(lb.bay), L('ផ្តាច់ទ្វារចរន្តនេះពីទីតាំង?', 'Detach this feeder from its site?'), () => { const errors = TrnSite.setBaySite(lb.id, ''); if (!errors.length && bayFilters.site === lb.siteId) bayFilters.site = '__none'; return errors; });
      } else if (detail) {
        const bay = TrnSite.bay(detail.dataset.tbDetail);
        if (!bay) return;
        const meters = TrnMeter.byBay(bay.id);
        UI.detailModal({
          id: esc(bay.bay),
          sub: esc(TrnSite.siteLabel(bay.siteId)),
          trigger: detail,
          fields: [
            [L('ក្រុម', 'Group'), TrnSite.name(TrnSite.GROUPS, bay.group)],
            [L('ប្រភេទ', 'Type'), TrnSite.name(TrnSite.KINDS, bay.kind)],
            [L('បរិយាយ', 'Description'), bay.to || '—'],
            ['kV', bay.kv], ['CT', bay.ct || '—'], ['VT', bay.vt || '—'],
            ...['Main', 'Backup'].map(role => [role, meters.filter(meter => meter.role === role).map(meter => meter.serial).join(', ') || '—']),
            ...(bay.mva ? [[L('ទំហំត្រង់ស្វូ', 'Transformer size'), bay.mva + ' MVA']] : []),
            ...[['CT', bay.ctType, bay.ctCls, bay.ctYear], ['VT', bay.vtType, bay.vtCls, bay.vtYear]].filter(r => r.slice(1).some(Boolean))
              .map(([k, ...v]) => [k + ' · ' + L('ប្រភេទ / កម្រិតលម្អៀង / ឆ្នាំ', 'type / class / year'), v.map(t => t || '—').join(' / ')]),
            [L('ថ្ងៃភ្ជាប់ចរន្ត', 'Energized on'), bay.energized || '—'],
            [L('ចំណាំ', 'Note'), bay.note || '—'],
          ],
        });
      } else if (edit) {
        _bayModal(edit.dataset.tbEdit);
      } else if (remove) {
        const bay = TrnSite.bay(remove.dataset.tbDel);
        if (bay) confirmDel(L('លុបទ្វារចរន្ត', 'Delete feeder') + ' · ' + esc(bay.bay), L('លុបទ្វារចរន្តនេះ?', 'Delete this feeder?'), () => TrnSite.removeBay(bay.id));
      }
    });
  }

  function bays() {
    const all = pBays();
    const siteOptions = TrnSite.sites().map(site => [site.id, site.name && site.name !== site.code ? site.code + ' · ' + site.name : site.code]);
    const siteLabels = new Map(siteOptions);
    const metersByBay = indexBayMeters();
    const searchLabel = L('ស្វែងរកទីតាំង លេខទ្វារចរន្ត ឬលេខនាឡិកាស្ទង់', 'Search site, feeder number, or meter serial');
    const indexed = all.map(bay => ({
      bay,
      text: SearchKit.norm([siteLabels.get(bay.siteId), bay.bay, bay.to, ...(metersByBay.get(bay.id) || []).map(meter => meter.serial)].join(' ')),
    }));
    return {
      toolbar: pageSearch('tbf-q', searchLabel, bayFilters.query) +
        `<select class="filter-select" id="tbf-site" aria-label="${L('ទីតាំង', 'Site')}">${opt([['', L('ទីតាំងទាំងអស់', 'All sites')], ['__none', L('មិនទាន់ភ្ជាប់ទីតាំង', 'Not linked to a site')], ...siteOptions], bayFilters.site, false)}</select>
         <select class="filter-select" id="tbf-group" aria-label="${L('ក្រុម', 'Group')}">${opt([['', L('ក្រុមទាំងអស់', 'All groups')], ...TrnSite.GROUPS], bayFilters.group, false)}</select>`,
      actions: `<button type="button" class="btn btn-primary btn-sm" id="tb-directory-add" data-need="enter:trn">${UI.icon('plus')} ${L('បន្ថែមទ្វារចរន្ត', 'Add feeder')}</button>`,
      html: UI.card({
        title: L('បញ្ជីទ្វារចរន្ត', 'Feeder list') + ' <span class="badge badge-neutral" id="tb-count"></span>',
        sub: _per().label,
        cls: 'trn-bay-directory pin-list mb-md',
        body: '<div id="tb-directory-table"></div>',
      }),
      bind(root) { UI.pinList(root);
        const search = root.querySelector('#tbf-q'), site = root.querySelector('#tbf-site'), group = root.querySelector('#tbf-group');
        const table = root.querySelector('#tb-directory-table');
        const draw = () => {
          Object.assign(bayFilters, { query: search.value, site: site.value, group: group.value });
          const query = SearchKit.norm(search.value);
          const matches = indexed.filter(({ bay, text }) =>
            text.includes(query) && (!site.value || (site.value === '__none' ? !bay.siteId : bay.siteId === site.value)) && (!group.value || bay.group === group.value)).map(item => item.bay);
          root.querySelector('#tb-count').textContent = matches.length === all.length ? UI.num(all.length) : UI.num(matches.length) + ' / ' + UI.num(all.length);
          table.innerHTML = _bayTable(matches, siteLabels, metersByBay);
          rowDetails(table);
          Access.apply(table);
        };
        bindPageSearch(root, 'tbf-q', draw);
        site.addEventListener('change', draw);
        group.addEventListener('change', draw);
        root.querySelector('#tb-directory-add').onclick = () => _bayModal(null);
        _bindBayTable(table);
        draw();
      },
    };
  }

  /* site form */
  function _siteModal(id, preset) {
    const s = id ? TrnSite.site(id) : { code: '', name: '', short: '', type: '', kv: '', province: '', owner: '', mw: '', mwh: '', gsLink: '', cod: '', status: '', data: '', note: '' };
    const others = TrnSite.sites().filter(x => x.id !== id && ['gs', 'gs_cust', 'mobile'].includes(x.type)).map(x => [x.id, x.code + ' · ' + x.name]);
    const bd = modal(id ? L('កែប្រែទីតាំង', 'Edit site') + ' · ' + esc(s.code) : L('បង្កើតទីតាំង', 'Create site'),
      step(L('ទីតាំង', 'Site')) +
      row(2, fg(L('ប្រភេទទីតាំង', 'Site type'), sel('sm-type', TrnSite.TYPES, s.type), true), fg(L('កូដ (GS_Code)', 'Code (GS_Code)'), inp('sm-code', s.code, ' maxlength="24" placeholder="GS37"'), true)) +
      row(2, fg(L('ឈ្មោះ', 'Name'), inp('sm-name', s.name, ' placeholder="GS Stung Treng"'), true), fg(L('កូដខ្លី', 'Short code'), inp('sm-short', s.short, ' maxlength="10" placeholder="STR"'))) +
      /* address: the same field as the plant form (province › district › commune › village, from the location picker); required when creating and editing alike */
      row(1, GenerationScreen.addressField(true)) +
      `<div id="sm-ext">` + step(L('Solar / BESS ក្រៅ GS', 'Solar / BESS outside a GS')) +
      row(2, fg(L('ក្រុមហ៊ុនម្ចាស់', 'Owner company'), inp('sm-owner', s.owner, ' placeholder="SchneiTec …"'), true), fg(L('ភ្ជាប់ទៅ GS', 'Connected to GS'), sel('sm-link', others, s.gsLink))) +
      row(2, fg(L('កម្លាំង MW', 'Capacity MW'), inp('sm-mw', s.mw, ' inputmode="decimal"'), true), fg(L('ថាមពលផ្ទុក MWh (BESS)', 'Storage MWh (BESS)'), inp('sm-mwh', s.mwh, ' inputmode="decimal"'))) + `</div>` +
      step(L('ស្ថានភាព', 'Status')) +
      row(2, fg(L('ស្ថានភាព', 'Status'), sel('sm-status', TrnSite.STATUS, s.status), true), fg(L('ថ្ងៃដាក់ឱ្យដំណើរការទីតាំង', 'Site in-service date'), inp('sm-cod', s.cod, ' type="date"'))) +
      fg(L('ចំណាំ', 'Note'), inp('sm-note', s.note)) +
      /* the site is the one place to map: its feeders and their Main / Backup meters (TrnSiteWork) */
      (typeof TrnSiteWork !== 'undefined' ? step(L('ទ្វារចរន្ត និងនាឡិកាស្ទង់', 'Feeders and meters')) + '<div id="sm-work"></div>' : ''));
    const $ = q => bd.querySelector(q);
    if ($('#sm-work')) bd.querySelector('.modal').style.maxWidth = 'min(1320px, 97vw)';
    const work = $('#sm-work') ? TrnSiteWork.editor($('#sm-work'), id || '', { preset, site: () => ({ type: $('#sm-type').value, code: $('#sm-code').value }) }) : null;
    if (work) $('#sm-type').addEventListener('change', () => work.redraw());
    const sync = () => { const t = $('#sm-type').value; $('#sm-ext').style.display = ['solar', 'bess'].includes(t) ? '' : 'none'; };
    $('#sm-type').addEventListener('change', sync); sync();
    const getLoc = GenerationScreen.bindAddress(bd, { prov: s.province, location: s.location }, true);
    $('[data-ok]').onclick = () => {
      const t = $('#sm-type').value, ext = ['solar', 'bess'].includes(t);
      const x = { type: t, code: $('#sm-code').value, name: $('#sm-name').value, short: $('#sm-short').value,
        province: getLoc().prov, location: getLoc().location, data: 'manual', owner: ext ? $('#sm-owner').value : '', gsLink: ext ? $('#sm-link').value : '', mw: ext ? $('#sm-mw').value.trim() : '', mwh: ext ? $('#sm-mwh').value.trim() : '',
        status: $('#sm-status').value, cod: $('#sm-cod').value, note: $('#sm-note').value };
      if (!Access.can('enter', 'trn')) return;
      const pre = !x.province ? [L('សូមជ្រើសអាសយដ្ឋាន (រាជធានី / ខេត្ត)', 'Select the address (capital / province)')] : [];
      /* site and feeders are checked together; nothing is written until both pass */
      const wErr = work ? work.check(x) : [];
      const r = pre.length || wErr.length ? { errors: pre.concat(TrnSite.checkSite(x, id), wErr) } : saveChanges(() => {
        const sr = TrnSite.saveSite(id, x);
        if (sr.errors.length || !work) return sr;
        const wr = work.save(sr.id);
        return wr.errors.length ? { errors: wr.errors } : sr;   /* errors: the batch writes nothing */
      });
      if (r.errors.length) {
        fail(bd, r.errors.map(esc));
        if (!x.province) $('#pm-address').classList.add('is-invalid');
        return;
      }
      _site = r.id; bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  function _bayModal(id) {
    if (!Access.can('enter', 'trn')) return;
    const b = id ? TrnSite.bay(id) : { siteId: '' };
    if (!b) return;
    const site = TrnSite.site(b.siteId);
    const bd = modal(id ? L('កែប្រែទ្វារចរន្ត', 'Edit feeder') + ' · ' + esc(b.bay) : L('បន្ថែមទ្វារចរន្ត', 'Add feeder'),
      (site ? `<p class="muted-sm">${esc(TrnSite.siteLabel(b.siteId))}</p>` : '') +
      step(L('ទ្វារចរន្ត', 'Feeder')) +
      row(3, fg(L('លេខទ្វារចរន្ត', 'Feeder number'), inp('bm-bay', b.bay, ' maxlength="20" placeholder="171 · TR.231 · F25"'), true),
        fg('kV', sel('bm-kv', TrnSite.KV.map(v => [v, v + ' kV']), b.kv), true),
        fg(L('ប្រភេទទ្វារចរន្ត', 'Feeder type'), sel('bm-kind', TrnSite.KINDS, b.kind), true)) +
      row(1, fg(L('បរិយាយ', 'Description'), inp('bm-to', b.to, ' type="text" autocomplete="off" placeholder="To GS10 · សេវាករ LMK · Transformer #1 (230/115kV) 200MVA"'))) +
      step('CT / VT') +
      row(4, fg(L('CT កម្លាំង', 'CT ratio'), inp('bm-ct', b.ct, ' placeholder="1200/1"'), true), fg(L('CT ប្រភេទ', 'CT type'), inp('bm-cttype', b.ctType)), fg(L('CT កម្រិតលម្អៀង', 'CT class'), inp('bm-ctcls', b.ctCls, ' placeholder="0.2s"')), fg(L('CT ឆ្នាំផលិត', 'CT year'), inp('bm-ctyear', b.ctYear, ' inputmode="numeric" maxlength="4"'))) +
      row(4, fg(L('VT កម្លាំង', 'VT ratio'), inp('bm-vt', b.vt, ' placeholder="115/0.11"'), true, 'bm-vt-g'), fg(L('VT ប្រភេទ', 'VT type'), inp('bm-vttype', b.vtType)), fg(L('VT កម្រិតលម្អៀង', 'VT class'), inp('bm-vtcls', b.vtCls, ' placeholder="0.2"')), fg(L('VT ឆ្នាំផលិត', 'VT year'), inp('bm-vtyear', b.vtYear, ' inputmode="numeric" maxlength="4"'))) +
      row(2, fg('Relay Setting', inp('bm-relay', b.relay)), fg(L('មុខកាត់', 'Cross-section'), inp('bm-mm2', b.mm2, ' placeholder="mm²"'))) +
      row(3, fg(L('ថ្ងៃភ្ជាប់ចរន្ត', 'Energized'), inp('bm-en', b.energized, ' type="date"')),
        fg(L('ថ្ងៃកែតម្រូវ', 'Corrected'), inp('bm-cor', b.corrected, ' type="date"')),
        fg(L('ចំណាំ', 'Note'), inp('bm-note', b.note))));
    const $ = q => bd.querySelector(q);
    const sync = () => {
      const kv = +$('#bm-kv').value;
      $('.bm-vt-g .req').style.display = kv && kv < 22 ? 'none' : '';
    };
    $('#bm-kv').addEventListener('change', sync);
    sync();
    $('[data-ok]').onclick = () => {
      const v = q => $(q).value;
      if (!Access.can('enter', 'trn')) return;
      const x = { siteId: b.siteId, bay: v('#bm-bay'), kv: v('#bm-kv'), kind: v('#bm-kind'), to: v('#bm-to'),
        ct: v('#bm-ct'), ctType: v('#bm-cttype'), ctCls: v('#bm-ctcls'), ctYear: v('#bm-ctyear').trim(), vt: v('#bm-vt'), vtType: v('#bm-vttype'), vtCls: v('#bm-vtcls'), vtYear: v('#bm-vtyear').trim(),
        relay: v('#bm-relay'), mm2: v('#bm-mm2'), energized: v('#bm-en'), corrected: v('#bm-cor'), bus: b.bus || '', note: v('#bm-note') };
      const r = saveChanges(() => TrnSite.saveBay(id, x));
      if (r.errors.length) { fail(bd, r.errors); return; }
      if (!id) Object.assign(bayFilters, { query: '', site: '__none', group: '' });
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  function _meterMappingModal(id, meterId) {
    const b = TrnSite.bay(id);
    if (!b?.siteId || !Access.can('enter', 'trn')) return;
    const initial = TrnMeter.byBay(id);
    const rows = initial.map(m => ({ meterId: m.id, role: m.role, data: m.data || 'manual' }));
    if (meterId && !rows.some(r => r.meterId === meterId)) {
      if (rows.length >= 2) {
        Toast.show(L('ទ្វារចរន្តនេះមាននាឡិកាពីររួចហើយ', 'This feeder already has two meters'), 'warning');
        return;
      }
      rows.push({ meterId, role: '', data: 'manual' });
    }
    const bd = modal(L('ភ្ជាប់នាឡិកាស្ទង់', 'Map meters') + ' · ' + esc(b.bay),
      `<p class="muted-sm">${esc(TrnSite.siteLabel(b.siteId))}</p><div id="bm-meters"></div>`);
    const $ = q => bd.querySelector(q);
    const free = () => TrnMeter.list().filter(m => !m.bayId || m.bayId === id);
    /* free meters of the shared list not in the Transmission list yet (Generation meters): taken in when chosen */
    const poolOpts = () => { const p = TrnMeter.pool(); return p.length ? `<optgroup label="${L('នាឡិកាស្ទង់ទំនេរ · បញ្ជីរួម', 'Free meters · shared list')}">${p.map(m => `<option value="x:${esc(m.id)}">${esc(m.serial + ' · ' + m.brand)}</option>`).join('')}</optgroup>` : ''; };
    const drawM = () => {
      const ms = free();
      $('#bm-meters').innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')} *</th><th>Main / Backup *</th><th>${L('ទិន្នន័យ', 'Data')} *</th><th>${L('មេគុណ', 'Multiplier')}</th><th></th></tr></thead><tbody>` +
        (rows.length ? rows.map((r, i) => { const m = TrnMeter.find(r.meterId);
          return `<tr><td><select class="form-input" data-r="${i}" data-f="meterId">${opt(ms.filter(x => x.id === r.meterId || !rows.some(y => y.meterId === x.id)).map(x => [x.id, TrnMeter.label(Object.assign({}, x, { role: '' })) + (x.model ? ' · ' + x.model : '')]), r.meterId)}${poolOpts()}</select></td>
            <td><select class="form-input" data-r="${i}" data-f="role">${opt(TrnMeter.ROLES, r.role)}</select></td>
            <td><select class="form-input" data-r="${i}" data-f="data">${opt([['manual', L('ដោយដៃ', 'Manual')]], r.data)}</select></td>
            <td class="num">${m ? esc(m.mult) : ''}</td><td><button type="button" class="btn btn-ghost btn-sm" data-rm="${i}" aria-label="${L('ដកនាឡិកាចេញ', 'Remove meter')}">${UI.icon('x', { cls: 'ic-inline' })}</button></td></tr>`; }).join('')
          : `<tr><td colspan="5" class="empty-cell">${L('មិនទាន់ភ្ជាប់នាឡិកាស្ទង់', 'No meter assigned yet')}</td></tr>`) +
        `</tbody></table></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px">
          <button type="button" class="btn btn-ghost btn-sm" data-add${rows.length >= 2 ? ' disabled' : ''}>${UI.icon('plus')} ${L('ជ្រើសនាឡិកាស្ទង់', 'Select a meter')}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-new${rows.length >= 2 ? ' disabled' : ''}>${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់ថ្មី', 'Create a new meter')}</button>
        </div>`;
      bd.querySelectorAll('#bm-meters [data-f]').forEach(el => el.onchange = () => { const r = rows[+el.dataset.r]; r[el.dataset.f] = el.value.startsWith('x:') ? (TrnMeter.adopt(GenMeter.find(el.value.slice(2))) || '') : el.value; if (el.dataset.f === 'meterId') { drawM(); } });
      bd.querySelectorAll('#bm-meters [data-rm]').forEach(el => el.onclick = () => { rows.splice(+el.dataset.rm, 1); drawM(); });
      $('[data-add]').onclick = () => { rows.push({ meterId: '', role: '', data: 'manual' }); drawM(); };
      $('[data-new]').onclick = () => GenerationScreen.meterModal(null, { store: TrnMeter, onDone: mid => { if (rows.length < 2) rows.push({ meterId: mid, role: '', data: 'manual' }); drawM(); } });
    };
    drawM();
    $('[data-ok]').onclick = () => {
      if (!Access.can('enter', 'trn')) return;
      const r = saveChanges(() => TrnMeter.assign(id, rows, b.siteId, initial));
      if (r.errors.length) { fail(bd, r.errors); return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ /trn/lines ═══════════════════════════════════════ */
  function lines() {
    const all = pLines(), today = _per().end;
    const live = all.filter(l => !l.until || l.until >= today);
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      ${kpi({ icon: 'substation', label: L('ខ្សែបញ្ជូន', 'Lines'), value: all.length, sub: L('កំពុងប្រើ ', 'in use ') + live.length + (all.some(l => !TrnSite.mappedLine(l)) ? ' · ' + L('មិនទាន់ភ្ជាប់ចុង ', 'ends not mapped ') + all.filter(l => !TrnSite.mappedLine(l)).length : '') })}
      ${kpi({ icon: 'network', label: '230 kV / 115 kV', value: all.filter(l => l.kv === 230).length + ' / ' + all.filter(l => l.kv === 115).length, sub: L('តាមកម្រិតតង់ស្យុង', 'by voltage') })}
      ${kpi({ icon: 'split', label: 'T‑Connection', value: all.filter(l => l.to.length > 1).length, sub: L('GS ទទួលច្រើនជាងមួយ', 'more than one receiving end') })}
    </div>`;
    const end = t => `${esc(TrnSite.site(t.siteId)?.code || '—')} <span class="muted-sm">${TrnSite.bay(t.bayId) ? L('ទ្វារចរន្ត ', 'feeder ') + esc(TrnSite.bay(t.bayId).bay) : ''}</span>`;
    const mains = new Map();
    for (const l of all) {
      if (!TrnSite.mappedLine(l)) continue;
      for (const t of [l.from, ...l.to]) {
        if (!mains.has(t.bayId)) mains.set(t.bayId, TrnMeter.byBay(t.bayId).filter(m => m.role === 'Main' && m.serial));
      }
    }
    const showMeters = [...mains.values()].some(ms => ms.length);
    /* figures of «Report Line Loss 2026» (TrnLinesDoc): matched by sending GS, receiving GS and kV; summed over the chosen period */
    const D = typeof TrnLinesDoc !== 'undefined' ? TrnLinesDoc : null, mo = DataService.getMonth();
    let dms = D ? TrnPeriod.months(mo).filter(x => D.MONTHS.includes(x)) : [];
    if (D && !dms.length) { const prev = D.MONTHS.filter(x => x <= mo); if (prev.length) dms = [prev[prev.length - 1]]; }
    const docLate = dms.length && !TrnPeriod.months(mo).includes(dms[dms.length - 1]);
    const code = id => (TrnSite.site(id) || {}).code || '';
    const docOf = l => { if (!D || !dms.length || !TrnSite.mappedLine(l)) return null;
      const f = code(l.from.siteId), t = code((l.to[0] || {}).siteId);
      let hit = null;
      for (const m of dms) for (const r of D.LINES[m] || []) {
        if (+r[1] !== +l.kv) continue;
        if ((r[4] === f && r[5].includes(t)) || (r[4] === t && r[5].includes(f))) {
          hit = hit || { name: r[0].replace(/\u200b/g, '').trim(), send: 0, recv: 0 }; hit.send += r[2] || 0; hit.recv += r[3] || 0; }
      }
      return hit; };
    const docKey = {}, docFirst = {};
    for (const l of all) { const d = docOf(l); if (d) { docKey[l.id] = d; if (!docFirst[d.name + l.kv]) docFirst[d.name + l.kv] = l; } }
    const docCells = l => { const d = docKey[l.id];
      if (!d) return [`<span class="muted-sm">${TrnSite.mappedLine(l) ? L('គ្មានក្នុងឯកសារ', 'Not in the document') : '—'}</span>`, '', '', ''];
      const first = docFirst[d.name + l.kv];
      if (first.id !== l.id) return [`<span class="muted-sm">${L('រួមជាមួយ', 'With')} Line ${esc(first.no)}</span>`, '', '', ''];
      const loss = d.send - d.recv, pct = d.send ? loss / d.send * 100 : null;
      return [UI.num(d.send), UI.num(d.recv), UI.num(loss), pct === null ? '—' : `<strong>${UI.num(pct, 2)}%</strong>`]; };
    const main = t => meterCell(mains.get(t.bayId) || [], 'Main');
    const columns = [
      { label: L('ខ្សែ', 'Line') }, { label: 'kV', align: 'r' },
      { label: L('ខ្សែចេញពី GS', 'Sending end') },
      ...(showMeters ? [{ label: L('នាឡិកាស្ទង់ Main ខ្សែចេញ', 'Main meter · sending') }] : []),
      { label: L('ខ្សែចូល GS', 'Receiving end') },
      { label: showMeters ? L('នាឡិកាស្ទង់ Main ខ្សែចូល', 'Main meter · receiving') : L('ស្ថានភាព', 'Status') },
      { label: L('ថាមពលផ្ញើ (kWh)', 'Sending (kWh)'), align: 'r' }, { label: L('ថាមពលទទួល (kWh)', 'Receiving (kWh)'), align: 'r' },
      { label: 'Loss (kWh)', align: 'r' }, { label: `<span title="${L('(ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ', '(sending − receiving) ÷ sending')}">Loss %</span>`, align: 'r' }, { label: '', align: 'r' },
    ];
    const lineRow = l => [
      `<button type="button" class="record-title-link" data-tl-detail="${esc(l.id)}" aria-haspopup="dialog">Line ${esc(l.no)}</button>` +
        (l.to.length > 1 ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : '') +
        (l.border ? ` <span class="badge badge-neutral">${esc(l.partner)}</span>` : ''),
      l.kv,
      ...(TrnSite.mappedLine(l) ? [
        end(l.from), ...(showMeters ? [main(l.from)] : []), l.to.map(end).join('<br>'),
        showMeters ? l.to.map(main).join('<br>') : L('បានភ្ជាប់', 'Mapped'),
      ] : [
        ...(showMeters ? [
          `<span class="badge badge-warning">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</span>`, '—',
          `<span class="muted-sm">${L('ភ្ជាប់ក្នុង «បង្កើតទីតាំង»', 'Map in the site form')}</span>`, '—',
        ] : ['—', '—', L('មិនទាន់ភ្ជាប់', 'Not mapped')]),
      ]),
      ...docCells(l),
      btns('tl', l.id),
    ];
    return {
      toolbar: pageSearch('tl-q', L('ស្វែងរកលេខខ្សែ ឬ GS…', 'Search line number or GS…'), _lq),
      html: kpis + UI.card({ title: L('បញ្ជីខ្សែបញ្ជូន', 'Line list') + ` <span class="badge badge-neutral">${all.length}</span>`,
        sub: hiddenNote(TrnSite.lines().length - all.length, 'ខ្សែ', 'lines').replace(/^ · /, '') + (TrnSite.lines().length - all.length ? ' · ' : '') + (dms.length ? (dms.length > 1 ? UI.monthLabel(dms[0]) + ' – ' : '') + UI.monthLabel(dms[dms.length - 1]) : ''),
        body: '<div id="tl-table"></div>', cls: 'pin-list' }),
      actions: `<button class="btn btn-primary btn-sm" id="tl-add" data-need="enter:trn">${UI.icon('plus')} ${L('បង្កើតខ្សែបញ្ជូន', 'Create line')}</button>`,
      bind($c) { UI.pinList($c);
        const $t = $c.querySelector('#tl-table');
        bindTmDetail($t);
        const draw = () => {
          _lq = $c.querySelector('#tl-q').value.trim(); const q = _lq.toLowerCase();
          const list = pLines().filter(l => !q || [l.no, (TrnSite.site(l.from.siteId) || {}).code].concat(l.to.map(t => (TrnSite.site(t.siteId) || {}).code)).join(' ').toLowerCase().includes(q));
          $t.innerHTML = UI.table(columns, list.map(lineRow), { empty: L('មិនទាន់មានខ្សែ។ ចុច «បង្កើតខ្សែបញ្ជូន»។', 'No line yet. Click “Create line”.') });
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
          rowDetails($t);
        };
        bindPageSearch($c, 'tl-q', draw); draw();
        /* a line is created here; its ends are mapped in the site form, inside its line feeder (the site is the one place to map) */
        $c.querySelector('#tl-add').onclick = () => _lineModal(null);
        $t.addEventListener('click', e => {
          const ed = e.target.closest('[data-tl-edit]'), del = e.target.closest('[data-tl-del]'), dt = e.target.closest('[data-tl-detail]');
          if (dt) _lineDetail(dt);
          if (ed) _lineModal(ed.dataset.tlEdit);
          if (del) { const l = TrnSite.line(del.dataset.tlDel); confirmDel(L('លុបខ្សែបញ្ជូន', 'Delete line') + ' · ' + esc(l.no), L('លុបខ្សែនេះ?', 'Delete this line?'), () => TrnSite.removeLine(l.id)); }
        });
      },
    };
  }
  function _lineDetail(trigger) {
    const l = TrnSite.line(trigger.dataset.tlDetail);
    if (!l) return;
    const endTxt = t => ((TrnSite.site(t.siteId) || {}).code || '—') + ' · ' + L('ទ្វារចរន្ត ', 'feeder ') + ((TrnSite.bay(t.bayId) || {}).bay || '—');
    const mapped = TrnSite.mappedLine(l);
    UI.detailModal({
      id: esc('Line ' + l.no),
      sub: esc(l.kv + ' kV'),
      trigger,
      fields: [
        [L('ប្រភេទខ្សែ', 'Conductor'), l.conductor || '—'],
        [L('ប្រវែង (km)', 'Length (km)'), l.km === '' || l.km == null ? '—' : l.km],
        ['MW/Line', l.rating === '' || l.rating == null ? '—' : l.rating],
        [L('ចាប់ពីថ្ងៃ', 'From date'), l.since || '—'],
        [L('ដល់ថ្ងៃ', 'Until'), l.until || '—'],
        [L('ខ្សែចេញពី GS', 'Sending end'), mapped ? endTxt(l.from) : L('មិនទាន់ភ្ជាប់', 'Not mapped')],
        [L('ខ្សែចូល GS', 'Receiving end'), mapped ? l.to.map(endTxt).join(' + ') : L('មិនទាន់ភ្ជាប់', 'Not mapped')],
        ...(l.border ? [[L('ខ្សែព្រំដែន', 'Border line'), (l.partner || '—') + ' · Z ' + (l.zBorder ?? '—') + ' / ' + (l.zTotal ?? '—') + ' Ω']] : []),
        [L('ចំណាំ', 'Note'), l.note || '—'],
      ],
    });
  }
  /* a line is created and described here (number, kV, length, dates, border); its two ends are mapped
     in the site form of each GS, inside the line feeder (the site is the one place to map) */
  function _lineModal(id) {
    const l = id ? JSON.parse(JSON.stringify(TrnSite.line(id))) : { no: '', kv: '', from: { siteId: '', bayId: '' }, to: [], km: '', rating: '', conductor: '', since: '', until: '', border: false, partner: '', zBorder: '', zTotal: '', note: '' };
    const mapped = TrnSite.mappedLine(l);
    const endTxt = t => esc((TrnSite.site(t.siteId) || {}).code || '—') + ' · ' + L('ទ្វារចរន្ត ', 'feeder ') + esc((TrnSite.bay(t.bayId) || {}).bay || '—');
    const bd = modal(id ? L('កែប្រែខ្សែបញ្ជូន', 'Edit line') + ' · ' + esc(l.no) : L('បង្កើតខ្សែបញ្ជូន', 'Create line'),
      step(L('ព័ត៌មានខ្សែ', 'Line')) +
      row(2, fg(L('លេខខ្សែ', 'Line number'), inp('lm-no', l.no, ' placeholder="272"'), true), fg('kV', sel('lm-kv', [[230, '230 kV'], [115, '115 kV']], l.kv), true)) +
      step(L('លក្ខណៈខ្សែ', 'Line data')) +
      row(3, fg(L('ប្រភេទខ្សែ', 'Conductor'), inp('lm-cond', l.conductor, ' placeholder="ACSR 2x630 sq.mm"')),
        fg(L('ប្រវែង (km)', 'Length (km)'), inp('lm-km', l.km, ' inputmode="decimal" placeholder="23.92"')),
        fg('MW/Line', inp('lm-rating', l.rating ?? '', ' inputmode="decimal" placeholder="883"'))) +
      step(L('រយៈពេលប្រើ', 'In service')) +
      row(2, fg(L('ចាប់ពីថ្ងៃ', 'From date'), inp('lm-since', l.since, ' type="date"'), !id), fg(L('ដល់ថ្ងៃ', 'Until'), inp('lm-until', l.until, ' type="date"'))) +
      step(L('ខ្សែព្រំដែន', 'Border line')) +
      `<label style="display:flex;gap:6px;align-items:center;margin:0 0 8px"><input type="checkbox" id="lm-border"${l.border ? ' checked' : ''}> ${L('ខ្សែនេះនាំចូលពីប្រទេសជិតខាង', 'This line imports from a neighbouring country')}</label>` +
      `<div id="lm-border-g">` + row(3, fg(L('ប្រទេសដៃគូ', 'Partner'), sel('lm-partner', TrnSite.PARTNERS, l.partner), true),
        fg(L('Z ដល់ព្រំដែន (Ω)', 'Z to the border (Ω)'), inp('lm-zb', l.zBorder, ' inputmode="decimal" placeholder="1.89623"'), true),
        fg(L('Z សរុបខ្សែ (Ω)', 'Total line Z (Ω)'), inp('lm-zt', l.zTotal, ' inputmode="decimal" placeholder="5.809015"'), true)) +
      `<div class="muted-sm" style="margin:-4px 0 8px">${L('Loss ដល់ព្រំដែន = Loss ខ្សែ × Z ដល់ព្រំដែន ÷ Z សរុប', 'Loss to the border = line loss × Z to the border ÷ total Z')}</div></div>` +
      (id ? step(L('ចុងខ្សែ', 'Line ends')) : '') +
      (!id ? '' : mapped
        ? row(2, fg(L('ខ្សែចេញពី GS', 'Sending end'), `<div class="form-input is-ro">${endTxt(l.from)}</div>`), fg(L('ខ្សែចូល GS', 'Receiving end'), `<div class="form-input is-ro">${l.to.map(endTxt).join(' + ')}</div>`))
        : `<div style="margin-bottom:6px"><span class="badge badge-warning">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</span></div>`) +
      `<div style="margin-top:12px">${row(1, fg(L('ចំណាំ', 'Note'), inp('lm-note', l.note)))}</div>`);
    const $ = q => bd.querySelector(q);
    const syncB = () => { $('#lm-border-g').style.display = $('#lm-border').checked ? '' : 'none'; };
    /* line ends are mapped in the site form only: the link opens it */
    $('#lm-border').addEventListener('change', syncB); syncB();
    $('[data-ok]').onclick = () => {
      const x = Object.assign({}, l, { no: $('#lm-no').value, kv: $('#lm-kv').value, km: $('#lm-km').value.trim(), rating: $('#lm-rating').value.trim(), conductor: $('#lm-cond').value, since: $('#lm-since').value, until: $('#lm-until').value,
        border: $('#lm-border').checked, partner: $('#lm-partner').value, zBorder: $('#lm-zb').value.trim(), zTotal: $('#lm-zt').value.trim(), note: $('#lm-note').value });
      if (mapped && +x.kv !== +l.kv) { fail(bd, [L('ខ្សែនេះភ្ជាប់រួច · ដកការភ្ជាប់ក្នុងទីតាំងសិន មុនប្ដូរ kV', 'This line is mapped · unmap it in the site form before changing kV')]); return; }
      const r = TrnSite.saveLine(id, x);
      if (r.errors.length) { fail(bd, r.errors); return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ /trn/meters — same list and form as /gen/meters ═══ */
  function meters() {
    const all = pMeters();
    const mapped = all.filter(m => m.bayId).length;
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
      ${kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'), value: all.length, sub: L('ចុចដើម្បីមើលទាំងអស់', 'click to see all'), filter: '' })}
      ${kpi({ icon: 'network', label: L('ភ្ជាប់នឹងទ្វារចរន្ត', 'Mapped to a feeder'), value: mapped + ' / ' + all.length, filter: all.length - mapped ? 'unmapped' : '', sub: all.length - mapped ? L('មិនទាន់ភ្ជាប់ ', 'not mapped ') + (all.length - mapped) : L('ភ្ជាប់ទាំងអស់', 'all mapped'), tone: all.length - mapped ? 'warn' : 'ok', ring: all.length ? mapped / all.length * 100 : 0 })}
    </div>`;
    const s = (id, list) => `<select class="filter-select tm-f" id="${id}" aria-label="${esc(list[0][1])}">${opt(list, meterFilters[id], false)}</select>`;
    const filters = pageSearch('tmf-q', L('ស្វែងរកលេខសេរី ម៉ាក ទ្វារចរន្ត…', 'Search serial, brand, feeder…'), meterFilters['tmf-q']) + `
      ${GenerationScreen.isAdminView() ? `<span hidden>${s('tmf-site', [['', '']])}${s('tmf-role', [['', '']])}</span>` : `${s('tmf-site', [['', L('ទីតាំងទាំងអស់', 'All sites')], ['-', L('មិនទាន់ភ្ជាប់', 'Not mapped')]].concat(TrnSite.sites().map(x => [x.id, x.code])))}
      ${s('tmf-role', [['', L('Main / Backup ទាំងអស់', 'All Main / Backup')], ['Main', 'Main'], ['Backup', 'Backup']])}`}
      ${s('tmf-brand', [['', L('ម៉ាកទាំងអស់', 'All brands')]].concat(TrnMeter.BRANDS.map(b => [b, b])))}`;
    return {
      toolbar: filters,
      html: kpis + UI.card({ title: L('បញ្ជីនាឡិកាស្ទង់', 'Meter list') + ` <span class="badge badge-neutral" id="tm-count">${all.length}</span>`,
        sub: L('ទម្រង់នាឡិកាស្ទង់តែមួយ · ភ្ជាប់នៅទ្វារចរន្ត', 'one meter form · mapped at a feeder') + hiddenNote(TrnMeter.list().length - all.length, 'នាឡិកាស្ទង់', 'meters'), body: '<div id="tm-table"></div>', cls: 'pin-list' }),
      actions: `<button class="btn btn-primary btn-sm" id="tm-add" data-need="enter:trn">${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</button>`,
      bind($c) { UI.pinList($c);
        const $t = $c.querySelector('#tm-table'), v = id => $c.querySelector('#' + id).value;
        const sites = Object.fromEntries(TrnSite.sites().map(x => [x.id, x])), bays = Object.fromEntries(TrnSite.bays().map(x => [x.id, x]));
        const draw = () => {
          for (const id of Object.keys(meterFilters)) meterFilters[id] = v(id);
          const q = v('tmf-q').trim().toLowerCase(), si = v('tmf-site');
          const list = pMeters().filter(m => (!q || [m.serial, m.brand, m.model, (bays[m.bayId] || {}).bay, (bays[m.bayId] || {}).to].join(' ').toLowerCase().includes(q)) &&
            (!si || (si === '-' ? !m.bayId : m.siteId === si)) && (!v('tmf-role') || m.role === v('tmf-role')) && (!v('tmf-brand') || m.brand === v('tmf-brand')));
          const shown = list.slice(0, MAX_ROWS);
          if (GenerationScreen.isAdminView()) $t.innerHTML = GenerationScreen.meterAdminTable(shown, 'tm') + (list.length > MAX_ROWS ? `<div class="muted-sm" style="padding:8px 0">${L(`បង្ហាញ ${MAX_ROWS} ក្នុងចំណោម ${list.length} · ប្រើការស្វែងរក ឬការច្រោះ`, `Showing ${MAX_ROWS} of ${list.length} · use search or the filters`)}</div>` : '');
          else $t.innerHTML = UI.table([{ label: L('លេខសេរី', 'Serial') }, { label: L('ម៉ាក', 'Brand') }, { label: L('ទីតាំង', 'Site') }, { label: L('ទ្វារចរន្ត', 'Feeder') }, { label: 'Main / Backup' },
            { label: 'CT / VT' }, { label: L('មេគុណ', 'Multiplier'), align: 'r' }, { label: '' }],
            shown.map(m => { const b = bays[m.bayId], st = sites[m.siteId];
              return [`<button type="button" class="record-title-link" data-tm-detail="${esc(m.id)}" aria-haspopup="dialog">${esc(m.serial || '—')}</button>${TrnMeter.inGen(m.serial) ? ` <span class="badge badge-neutral" title="${L('លេខសេរីនេះក៏មាននៅនាឡិកាស្ទង់រោងចក្រ', 'This serial is also a plant meter')}">${L('រោងចក្រ', 'Plant')}</span>` : ''}${m.note ? ` <span class="warn-txt" title="${esc(m.note)}">${UI.icon('alert-triangle', { cls: 'ic-inline' })}</span>` : ''}`,
                esc(m.brand) + (m.model ? ' <span class="muted-sm">' + esc(m.model) + '</span>' : ''),
                st ? `<a class="link" data-tm-site="${st.id}">${esc(st.code)}</a>` : `<span class="warn-txt">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</span> <a class="link" data-tm-map="${m.id}" data-need="enter:trn">${L('ភ្ជាប់', 'Map')}</a>`,
                b ? esc(b.bay) + (b.to ? ` <span class="muted-sm">${esc(b.to)}</span>` : '') : '—', m.role || '—', b ? `<span class="muted-sm">${esc(b.ct || '—')} · ${esc(b.vt || '—')}</span>` : '—', esc(m.mult),
                `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-tm-edit="${m.id}" data-need="enter:trn">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-tm-del="${m.id}" data-need="enter:trn">${L('លុប', 'Delete')}</button></span>`]; }),
            { empty: L('គ្មាននាឡិកាស្ទង់ត្រូវនឹងការច្រោះ', 'No meter matches the filter') }) +
            (list.length > MAX_ROWS ? `<div class="muted-sm" style="padding:8px 0">${L(`បង្ហាញ ${MAX_ROWS} ក្នុងចំណោម ${list.length} · ប្រើការស្វែងរក ឬការច្រោះ`, `Showing ${MAX_ROWS} of ${list.length} · use search or the filters`)}</div>` : '');
          $c.querySelector('#tm-count').textContent = list.length === all.length ? all.length : list.length + ' / ' + all.length;
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
          rowDetails($t);
        };
        const setSel = (id, val) => { const el = $c.querySelector('#' + id); el.value = val; if (el._ssSync) el._ssSync(); };
        const cards = UI.bindKpiFilters($c, '', key => {
          if (key === '') { setSel('tmf-q', ''); setSel('tmf-role', ''); setSel('tmf-brand', ''); }
          setSel('tmf-site', key === 'unmapped' ? '-' : ''); draw();
        }, $t.closest('.card'));
        const cardKey = () => v('tmf-site') === '-' ? 'unmapped' : '';
        const update = () => { draw(); cards.set(cardKey()); };
        bindPageSearch($c, 'tmf-q', update);
        $c.querySelectorAll('.tm-f').forEach(el => el.addEventListener('change', update));
        draw();
        cards.set(cardKey());
        $c.querySelector('#tm-add').onclick = () => GenerationScreen.meterModal(null, { store: TrnMeter, onDone: () => Router.reload() });
        $t.addEventListener('click', e => {
          const dt = e.target.closest('[data-tm-detail]');
          if (dt) _tmDetail(dt.dataset.tmDetail, dt);
          const ed = e.target.closest('[data-tm-edit]'), del = e.target.closest('[data-tm-del]'), mp = e.target.closest('[data-tm-map]'), si = e.target.closest('[data-tm-site]');
          if (ed) GenerationScreen.meterModal(ed.dataset.tmEdit, { store: TrnMeter, onDone: () => Router.reload() });
          if (si) { _site = si.dataset.tmSite; Router.go('/trn/sites'); }
          if (mp) _pickBay(mp.dataset.tmMap);
          if (del) { const m = TrnMeter.find(del.dataset.tmDel);
            if (m.bayId) { Toast.show(TrnMeter.remove(m.id)[0], 'warning', 5000); return; }
            confirmDel(L('លុបនាឡិកាស្ទង់', 'Delete meter') + ' · ' + esc(m.serial), L('លុបនាឡិកាស្ទង់នេះចេញពីបញ្ជី?', 'Delete this meter from the list?'), () => TrnMeter.remove(m.id)); }
        });
      },
    };
  }
  /* map one meter from the meter list: choose the site and bay, then the bay form opens with the meter added */
  function _pickBay(mid) {
    const m = TrnMeter.find(mid);
    const bd = modal(L('ភ្ជាប់នាឡិកាស្ទង់', 'Map meter') + ' · ' + esc(m.serial),
      row(2, fg(L('ទីតាំង', 'Site'), sel('pb-site', TrnSite.sites().map(s => [s.id, s.code + ' · ' + s.name]), _site), true), fg(L('ទ្វារចរន្ត', 'Feeder'), '<select class="form-input" id="pb-bay"></select>', true)) +
      `<div class="muted-sm">${L('បន្ទាប់មក ទម្រង់ទីតាំងនឹងបើក ដើម្បីភ្ជាប់នាឡិកាស្ទង់នៅទ្វារចរន្តនោះ។', 'The site form then opens to map the meter on that feeder.')}</div>`, false);
    const $ = q => bd.querySelector(q);
    const inSite = typeof TrnSiteWork !== 'undefined';
    const fill = () => { $('#pb-bay').innerHTML = opt(TrnSite.baysOf($('#pb-site').value).map(b => [b.id, b.bay + (b.to ? ' · ' + b.to : '') + ' (' + TrnMeter.byBay(b.id).length + ')'])
      .concat(inSite ? [['__new', L('ទ្វារចរន្តថ្មី', 'New feeder')]] : [])); };
    $('#pb-site').onchange = fill; fill();
    $('[data-ok]').textContent = L('បន្ទាប់', 'Next');
    $('[data-ok]').onclick = () => {
      const b = $('#pb-bay').value, sid = $('#pb-site').value;
      if (!b || (inSite && !sid)) { markReq(bd); return; }
      bd.remove();
      /* the meter is mapped in the site form, on the chosen feeder (or a new one) */
      if (inSite) _siteModal(sid, { meterId: mid, bayId: b === '__new' ? '' : b });
      else _meterMappingModal(b, mid);
    };
  }

  const SUB = {
    '/trn/sites': ['ទិន្នន័យមេនៃអនុស្ថានីយ GS, Solar និង BESS ក្រៅ GS។', 'Master data for GS substations, Solar and BESS outside a GS.'],
    '/trn/feeders': ['ទ្វារចរន្តតាមទីតាំង និងនាឡិកាស្ទង់ Main / Backup ដែលបានភ្ជាប់។', 'Feeders by site and their assigned Main / Backup meters.'],
    '/trn/lines': ['ទិន្នន័យមេ៖ ខ្សែបញ្ជូន 115/230 kV ពីGS ផ្ញើ ទៅ GS ទទួល សម្រាប់គណនា Line Loss។', 'Master data: 115/230 kV lines from the sending end to the receiving end, for line loss.'],
    '/trn/meters': ['ទិន្នន័យមេ៖ នាឡិកាស្ទង់ · ទម្រង់នាឡិកាស្ទង់តែមួយ · ភ្ជាប់នៅទ្វារចរន្ត។', 'Master data: Transmission Department meters · same form as plant meters · mapped at a feeder.'],
  };
  const sub = p => L(...SUB[p]);
  const select = id => { _site = id; };
  return { sites, bays, lines, meters, sub, select, isMaster: p => Object.hasOwn(SUB, p) };
})();
