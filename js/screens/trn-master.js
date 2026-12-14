'use strict';
/* ═══════════════════════════════════════════════════════════
   TrnMaster — master data pages of the Transmission Department
   /trn/sites   sites (GS, customer GS, mobile GS, Solar, BESS)
   /trn/bays    bays across Transmission sites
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
  const meterFilters = { 'tmf-q': '', 'tmf-site': '', 'tmf-role': '', 'tmf-brand': '', 'tmf-data': '' };

  /* ── small form helpers (same look as the Generation forms) ── */
  const opt = (list, v, blank = true) => (blank ? '<option value="">—</option>' : '') + list.map(o => { const [val, lab] = Array.isArray(o) ? o : typeof o === 'object' ? [o.id, L(o.km, o.en)] : [o, o]; return `<option value="${esc(val)}"${String(val) === String(v ?? '') ? ' selected' : ''}>${esc(lab)}</option>`; }).join('');
  const sel = (id, list, v, blank) => `<select class="form-input" id="${id}">${opt(list, v, blank)}</select>`;
  /* plants of the Generation register (a Solar, BESS or import bay carries the plant whose energy it measures) */
  const plantOpts = () => typeof GenReport === 'undefined' ? [] : [...new Set(GenReport.rows().filter(p => !p.meterOnly).map(p => p.name))].map(n => [n, n]);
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
  const fail = (bd, e) => { bd.querySelector('[data-err]').innerHTML = msg(e); markReq(bd); };
  const confirmDel = (title, message, run) => Modal.confirm({ title, message, confirmText: L('លុប', 'Delete'), confirmClass: 'btn-danger',
    onConfirm: () => { const e = run(); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success', e.length ? 5000 : undefined); if (!e.length) Router.reload(); } });
  const btns = (k, id) => `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-${k}-edit="${id}" data-need="enter:trn">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-${k}-del="${id}" data-need="enter:trn">${L('លុប', 'Delete')}</button></span>`;
  const docNote = () => { const D = typeof TrnDoc !== 'undefined' ? TrnDoc.DOC : null; return D ? L(`ទិន្នន័យដំបូង៖ 25% នៃឯកសារ «All GS METER» (${TrnDoc.SITES.length}/${D.sites} ទីតាំង · ${TrnDoc.ROWS.length}/${UI.num(D.meters)} នាឡិកាស្ទង់ · ត្រឹម 19/11/2026)`,
    `First data: 25% of the «All GS METER» document (${TrnDoc.SITES.length}/${D.sites} sites · ${TrnDoc.ROWS.length}/${UI.num(D.meters)} meters · as of 19/11/2026)`) : ''; };
  function indexBayMeters() {
    const byBay = new Map();
    for (const meter of TrnMeter.list()) {
      if (!meter.bayId) continue;
      if (!byBay.has(meter.bayId)) byBay.set(meter.bayId, []);
      byBay.get(meter.bayId).push(meter);
    }
    return byBay;
  }
  const meterCell = (meters, role) => meters.filter(m => m.role === role).map(m => `<code>${esc(m.serial)}</code>`).join(' ') || '<span class="muted-sm">—</span>';

  /* ═══ /trn/sites ═══════════════════════════════════════ */
  function sites() {
    const all = pSites(), bays = pBays(), ms = pMeters();
    if (!_site || !all.some(x => x.id === _site)) _site = (all[0] || {}).id || '';
    const cnt = t => all.filter(s => s.type === t).length;
    const mapped = ms.filter(m => m.bayId).length;
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">
      ${kpi({ icon: 'map', label: L('ទីតាំង', 'Sites'), value: all.length, sub: `GS ${cnt('gs') + cnt('gs_cust') + cnt('mobile')} · Solar ${cnt('solar')} · BESS ${cnt('bess')}` })}
      ${kpi({ icon: 'network', label: L('ទ្វារចរន្ត', 'Bays'), value: bays.length, go: '/trn/bays', sub: L('ខ្សែ ', 'lines ') + bays.filter(b => /^line/.test(b.group)).length + ' · ' + L('ត្រង់ស្វូ ', 'transformers ') + bays.filter(b => b.group === 'tr').length + ' · Feeder ' + bays.filter(b => b.group === 'mv').length })}
      ${kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់ភ្ជាប់ទ្វារចរន្ត', 'Meters on a bay'), value: mapped + ' / ' + ms.length, go: '/trn/meters', ring: ms.length ? mapped / ms.length * 100 : 0, sub: 'Main ' + ms.filter(m => m.bayId && m.role === 'Main').length + ' · Backup ' + ms.filter(m => m.bayId && m.role === 'Backup').length })}
      ${kpi({ icon: 'substation', label: L('ខ្សែបញ្ជូន', 'Lines'), value: pLines().length, go: '/trn/lines', sub: L('ចុងផ្ញើ → ចុងទទួល', 'sending → receiving end') })}
    </div>`;
    const filters = pageSearch('tsf-q', L('ស្វែងរកកូដ ឈ្មោះ ខេត្ត…', 'Search code, name, province…'), _sq) +
      `<select class="filter-select" id="tsf-type" aria-label="${L('ប្រភេទទីតាំង', 'Site type')}">${opt([['', L('ប្រភេទទាំងអស់', 'All types')], ...TrnSite.TYPES], _st, false)}</select>`;
    return {
      toolbar: filters,
      html: kpis +
        UI.card({ title: L('បញ្ជីទីតាំង', 'Site list') + ` <span class="badge badge-neutral" id="ts-count">${all.length}</span>`, sub: docNote() + hiddenNote(TrnSite.sites().length - all.length, 'ទីតាំង', 'sites'),
          body: '<div id="ts-table"></div>', cls: 'pin-list mb-md' }),
      actions: `<button class="btn btn-primary btn-sm" id="ts-add" data-need="enter:trn">${UI.icon('plus')} ${L('បង្កើតទីតាំង', 'Create site')}</button>`,
      bind($c) { UI.pinList($c);
        const $t = $c.querySelector('#ts-table');
        const draw = () => {
          _sq = $c.querySelector('#tsf-q').value.trim(); _st = $c.querySelector('#tsf-type').value;
          const q = _sq.toLowerCase();
          const list = pSites().filter(x => (!q || [x.code, x.name, x.short, x.province, x.owner].join(' ').toLowerCase().includes(q)) && (!_st || x.type === _st));
          $t.innerHTML = _siteTable(list);
          $c.querySelector('#ts-count').textContent = list.length === all.length ? all.length : list.length + ' / ' + all.length;
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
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
            Router.go('/trn/bays');
          }
          if (ed) _siteModal(ed.dataset.tsEdit);
          if (del) { const x = TrnSite.site(del.dataset.tsDel); confirmDel(L('លុបទីតាំង', 'Delete site') + ' · ' + esc(x.code), L('លុបទីតាំងនេះ?', 'Delete this site?'), () => TrnSite.removeSite(x.id)); }
        });
      },
    };
  }
  function _siteTable(list) {
    if (!list.length) return `<div class="muted-sm" style="padding:12px 0">${L('គ្មានទីតាំងត្រូវនឹងការច្រោះ', 'No site matches the filter')}</div>`;
    const bays = pBays(), ms = pMeters();
    return UI.table([
      { label: L('កូដ', 'Code') }, { label: L('ឈ្មោះ', 'Name') }, { label: L('ប្រភេទ', 'Type') }, { label: 'kV' }, { label: L('ខេត្ត', 'Province') },
      { label: L('ទ្វារចរន្ត', 'Bays'), align: 'r' }, { label: 'Main / Backup', align: 'r' }, { label: L('ស្ថានភាព', 'Status') }, { label: '' },
    ], list.map(s => { const m = ms.filter(x => x.siteId === s.id && x.bayId);
      return { cls: s.id === _site ? 'row-sel' : '', cells: [
        `<button type="button" class="record-title-link" data-site="${esc(s.id)}" aria-haspopup="dialog">${esc(s.code)}</button>${s.short ? ` <span class="muted-sm">${esc(s.short)}</span>` : ''}`,
        esc(s.name) + (s.mw ? ` <span class="muted-sm">${esc(s.mw)} MW${s.mwh ? ' / ' + esc(s.mwh) + ' MWh' : ''}</span>` : ''),
        TrnSite.name(TrnSite.TYPES, s.type), esc(s.kv || '—'), esc((s.location && s.location.province && s.location.province.khmer) || s.province || '—'),
        `<button type="button" class="record-title-link" data-site-bays="${esc(s.id)}" aria-label="${esc(L('មើលទ្វារចរន្ត', 'View bays') + ' · ' + s.code)}">${UI.num(bays.filter(b => b.siteId === s.id).length)}</button>`,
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
        [L('តំបន់ (Zone)', 'Zone'), site.zone ? TrnSite.name(TrnSite.ZONES(), site.zone) : '—'],
        [L('Bus Bar', 'Busbars'), site.buses || '—'],
        [L('ការតភ្ជាប់ទំនាក់ទំនង', 'Communication'), site.comm || '—'],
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
      { label: L('ទ្វារចរន្ត', 'Bay') }, { label: L('ក្រុម', 'Group') }, { label: L('ប្រភេទ', 'Type') }, { label: L('ភ្ជាប់ទៅ', 'Connected to') }, { label: 'kV', align: 'r' },
      { label: 'CT' }, { label: 'VT' }, { label: 'Main' }, { label: 'Backup' }, { label: '' },
    ], list.slice().sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)).map(b => {
      const meters = metersByBay.get(b.id) || [];
      return [
        esc(siteLabels.get(b.siteId) || '—'),
        `<button type="button" class="record-title-link" data-tb-detail="${esc(b.id)}" aria-haspopup="dialog">${esc(b.bay)}</button>${b.tcon ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}`,
        TrnSite.name(TrnSite.GROUPS, b.group), TrnSite.name(TrnSite.KINDS, b.kind),
        `<span class="muted-sm">${esc(b.to || '—')}</span>`, esc(b.kv),
        esc(b.ct || '—') + (b.ctCls ? ` <span class="muted-sm">${esc(b.ctCls)}</span>` : ''), esc(b.vt || '—'),
        meterCell(meters, 'Main'), meterCell(meters, 'Backup'), btns('tb', b.id),
      ];
    }), { empty: L('គ្មានទ្វារចរន្តត្រូវនឹងតម្រង', 'No bays match the filters') });
  }

  function _bindBayTable(container) {
    container.addEventListener('click', event => {
      const detail = event.target.closest('[data-tb-detail]');
      const edit = event.target.closest('[data-tb-edit]');
      const remove = event.target.closest('[data-tb-del]');
      if (detail) {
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
            [L('ភ្ជាប់ទៅ', 'Connected to'), bay.to || '—'],
            ['kV', bay.kv], ['CT', bay.ct || '—'], ['VT', bay.vt || '—'],
            ...['Main', 'Backup'].map(role => [role, meters.filter(meter => meter.role === role).map(meter => meter.serial).join(', ') || '—']),
            ['Bus Bar', bay.bus || '—'],
            ...(['tr', 'incoming'].includes(bay.kind) ? [
              [L('ត្រង់ស្វូ', 'Transformer'), [bay.trNo, bay.kvHv && bay.kvLv ? bay.kvHv + '/' + bay.kvLv + ' kV' : '', bay.mva ? bay.mva + ' MVA' : ''].filter(Boolean).join(' · ') || '—'],
              [L('ខាង', 'Side'), bay.side ? TrnSite.name(TrnSite.SIDES, bay.side) : '—'],
              [L('ទ្វារចរន្តគូ', 'Paired bay'), bay.pairBayId ? TrnSite.bayLabel(bay.pairBayId) : '—']] : []),
            ...(bay.plant ? [[L('រោងចក្រ', 'Plant'), bay.plant]] : []),
            [L('ថ្ងៃភ្ជាប់ចរន្ត', 'Energized on'), bay.energized || '—'],
          ],
        });
      } else if (edit) {
        _bayModal(edit.dataset.tbEdit);
      } else if (remove) {
        const bay = TrnSite.bay(remove.dataset.tbDel);
        if (bay) confirmDel(L('លុបទ្វារចរន្ត', 'Delete bay') + ' · ' + esc(bay.bay), L('លុបទ្វារចរន្តនេះ?', 'Delete this bay?'), () => TrnSite.removeBay(bay.id));
      }
    });
  }

  function bays() {
    const all = pBays();
    const siteOptions = TrnSite.sites().map(site => [site.id, site.name && site.name !== site.code ? site.code + ' · ' + site.name : site.code]);
    const siteLabels = new Map(siteOptions);
    const metersByBay = indexBayMeters();
    const searchLabel = L('ស្វែងរកទីតាំង លេខទ្វារចរន្ត ឬលេខនាឡិកាស្ទង់', 'Search site, bay number, or meter serial');
    const indexed = all.map(bay => ({
      bay,
      text: SearchKit.norm([siteLabels.get(bay.siteId), bay.bay, bay.to, ...(metersByBay.get(bay.id) || []).map(meter => meter.serial)].join(' ')),
    }));
    return {
      toolbar: pageSearch('tbf-q', searchLabel, bayFilters.query) +
        `<select class="filter-select" id="tbf-site" aria-label="${L('ទីតាំង', 'Site')}">${opt([['', L('ទីតាំងទាំងអស់', 'All sites')], ...siteOptions], bayFilters.site, false)}</select>
         <select class="filter-select" id="tbf-group" aria-label="${L('ក្រុម', 'Group')}">${opt([['', L('ក្រុមទាំងអស់', 'All groups')], ...TrnSite.GROUPS], bayFilters.group, false)}</select>`,
      actions: `<button type="button" class="btn btn-primary btn-sm" id="tb-directory-add" data-need="enter:trn">${UI.icon('plus')} ${L('បន្ថែមទ្វារចរន្ត', 'Add bay')}</button>`,
      html: UI.card({
        title: L('បញ្ជីទ្វារចរន្ត', 'Bay list') + ' <span class="badge badge-neutral" id="tb-count"></span>',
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
            text.includes(query) && (!site.value || bay.siteId === site.value) && (!group.value || bay.group === group.value)).map(item => item.bay);
          root.querySelector('#tb-count').textContent = matches.length === all.length ? UI.num(all.length) : UI.num(matches.length) + ' / ' + UI.num(all.length);
          table.innerHTML = _bayTable(matches, siteLabels, metersByBay);
          Access.apply(table);
        };
        bindPageSearch(root, 'tbf-q', draw);
        site.addEventListener('change', draw);
        group.addEventListener('change', draw);
        root.querySelector('#tb-directory-add').onclick = () => _bayModal(null, { siteId: site.value });
        _bindBayTable(table);
        draw();
      },
    };
  }

  /* site form */
  function _siteModal(id) {
    const s = id ? TrnSite.site(id) : { code: '', no: '', name: '', short: '', type: '', kv: '', province: '', owner: '', mw: '', mwh: '', gsLink: '', cod: '', status: '', data: '', zone: '', buses: '', comm: '', note: '' };
    const kvs = String(s.kv || '').split('/').filter(Boolean);
    const others = TrnSite.sites().filter(x => x.id !== id && ['gs', 'gs_cust', 'mobile'].includes(x.type)).map(x => [x.id, x.code + ' · ' + x.name]);
    const bd = modal(id ? L('កែប្រែទីតាំង', 'Edit site') + ' · ' + esc(s.code) : L('បង្កើតទីតាំង', 'Create site'),
      step(L('ទីតាំង', 'Site')) +
      row(3, fg(L('ប្រភេទទីតាំង', 'Site type'), sel('sm-type', TrnSite.TYPES, s.type), true), fg(L('កូដ (GS_Code)', 'Code (GS_Code)'), inp('sm-code', s.code, ' maxlength="24" placeholder="GS37"'), true),
        fg(L('លេខ GS', 'GS number'), inp('sm-no', s.no, ' inputmode="numeric" placeholder="37"'), false, 'sm-gs')) +
      row(2, fg(L('ឈ្មោះ', 'Name'), inp('sm-name', s.name, ' placeholder="GS Stung Treng"'), true), fg(L('កូដខ្លី', 'Short code'), inp('sm-short', s.short, ' maxlength="10" placeholder="STR"'))) +
      `<fieldset class="form-group trn-voltage">
        <legend class="form-label">${L('កម្រិតតង់ស្យុង (kV)', 'Voltage levels (kV)')} <span class="req">*</span></legend>
        <input type="hidden" id="sm-kv" value="${esc(s.kv)}">
        <div id="sm-kvs" class="trn-voltage-options">
          ${TrnSite.KV.map(v => `<label><input type="checkbox" value="${v}"${kvs.includes(String(v)) ? ' checked' : ''}> ${v} kV</label>`).join('')}
        </div>
        <div class="trn-voltage-error" role="alert"></div>
      </fieldset>` +
      /* address: the same field as the plant form (province › district › commune › village, from the location picker) */
      row(2, GenerationScreen.addressField(!id), fg(L('វិធីប្រមូលទិន្នន័យ', 'How data comes in'), sel('sm-data', TrnSite.DATA, s.data), true)) +
      `<div id="sm-ops">` + step(L('ប្រតិបត្តិការ', 'Operation')) +
      row(2, fg(L('តំបន់ (Zone)', 'Zone'), sel('sm-zone', TrnSite.ZONES(), s.zone)), fg(L('Bus Bar ក្នុងទីតាំង', 'Busbars at the site'), inp('sm-buses', s.buses, ' placeholder="230 kV Bus A, 230 kV Bus B, 22 kV Bus 1"'))) +
      fg(L('ការតភ្ជាប់ទំនាក់ទំនង (Modem / IP / Port)', 'Communication (modem / IP / port)'), inp('sm-comm', s.comm, ' placeholder="GPRS modem · 10.20.5.37 · port 4059"')) + `</div>` +
      `<div id="sm-ext">` + step(L('Solar / BESS ក្រៅ GS', 'Solar / BESS outside a GS')) +
      row(2, fg(L('ក្រុមហ៊ុនម្ចាស់', 'Owner company'), inp('sm-owner', s.owner, ' placeholder="SchneiTec …"'), true), fg(L('ភ្ជាប់ទៅ GS', 'Connected to GS'), sel('sm-link', others, s.gsLink))) +
      row(2, fg(L('កម្លាំង MW', 'Capacity MW'), inp('sm-mw', s.mw, ' inputmode="decimal"'), true), fg(L('ថាមពលផ្ទុក MWh (BESS)', 'Storage MWh (BESS)'), inp('sm-mwh', s.mwh, ' inputmode="decimal"'))) + `</div>` +
      step(L('ស្ថានភាព', 'Status')) +
      row(2, fg(L('ស្ថានភាព', 'Status'), sel('sm-status', TrnSite.STATUS, s.status), true), fg(L('ថ្ងៃដាក់ឱ្យដំណើរការទីតាំង', 'Site in-service date'), inp('sm-cod', s.cod, ' type="date"'))) +
      fg(L('ចំណាំ', 'Note'), inp('sm-note', s.note)));
    const $ = q => bd.querySelector(q);
    const sync = () => { const t = $('#sm-type').value; $('#sm-ext').style.display = ['solar', 'bess'].includes(t) ? '' : 'none'; bd.querySelector('.sm-gs').style.display = ['solar', 'bess'].includes(t) ? 'none' : ''; };
    $('#sm-type').addEventListener('change', sync); sync();
    const getLoc = GenerationScreen.bindAddress(bd, { prov: s.province, location: s.location }, !id);
    const voltage = $('#sm-kvs');
    const voltageError = L('ត្រូវជ្រើសកម្រិតតង់ស្យុង', 'Choose the voltage levels');
    const showVoltageError = invalid => {
      voltage.classList.toggle('is-invalid', invalid);
      $('.trn-voltage-error').textContent = invalid ? voltageError : '';
    };
    voltage.addEventListener('change', () => {
      $('#sm-kv').value = [...voltage.querySelectorAll('input:checked')].map(c => c.value).join('/');
      if ($('#sm-kv').value) showVoltageError(false);
    });
    $('[data-ok]').onclick = () => {
      const t = $('#sm-type').value, ext = ['solar', 'bess'].includes(t);
      const x = { type: t, code: $('#sm-code').value, no: ext ? '' : $('#sm-no').value.trim(), name: $('#sm-name').value, short: $('#sm-short').value, kv: $('#sm-kv').value,
        province: getLoc().prov, location: getLoc().location, data: $('#sm-data').value, owner: ext ? $('#sm-owner').value : '', gsLink: ext ? $('#sm-link').value : '', mw: ext ? $('#sm-mw').value.trim() : '', mwh: ext ? $('#sm-mwh').value.trim() : '',
        status: $('#sm-status').value, cod: $('#sm-cod').value, zone: $('#sm-zone').value, buses: TrnSite.list($('#sm-buses').value).join(', '), comm: $('#sm-comm').value, note: $('#sm-note').value };
      const r = !id && !x.province ? { errors: [L('សូមជ្រើសអាសយដ្ឋាន (រាជធានី / ខេត្ត)', 'Select the address (capital / province)')].concat(TrnSite.checkSite(x, id)) } : TrnSite.saveSite(id, x);
      if (r.errors.length) {
        const errors = r.errors.filter(e => e !== voltageError);
        fail(bd, errors);
        showVoltageError(!x.kv);
        if (!x.kv && !bd.querySelector('input.is-invalid:focus, select.is-invalid:focus')) voltage.querySelector('input').focus();
        if (!x.province) $('#pm-address').classList.add('is-invalid');
        return;
      }
      _site = r.id; bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* bay form: the bay, its CT and VT, then its Main and Backup meter (the same meter form as Generation for a new meter) */
  function _bayModal(id, pre = {}) {
    const b = id ? TrnSite.bay(id) : { siteId: '', bay: '', group: '', kind: '', to: '', kv: '', tcon: false, ct: '', ctType: '', ctCls: '', ctYear: '', vt: '', vtType: '', vtCls: '', vtYear: '', relay: '', mm2: '', locNo: '', energized: '', corrected: '', bus: '', trNo: '', kvHv: '', kvLv: '', side: '', pairBayId: '', plant: '', note: '' };
    let rows = id ? TrnMeter.byBay(id).map(m => ({ meterId: m.id, role: m.role, data: m.data || 'manual' })) : [];
    if (pre.meterId && !rows.some(r => r.meterId === pre.meterId)) rows.push({ meterId: pre.meterId, role: '', data: '' });
    const bd = modal(id ? L('កែប្រែទ្វារចរន្ត', 'Edit bay') + ' · ' + esc(b.bay) : L('បន្ថែមទ្វារចរន្ត', 'Add bay'),
      step(L('ទ្វារចរន្ត', 'Bay')) +
      row(3, fg(L('ទីតាំង', 'Site'), sel('bm-site', TrnSite.sites().map(s => [s.id, s.code + ' · ' + s.name]), b.siteId), true), fg(L('លេខទ្វារចរន្ត', 'Bay number'), inp('bm-bay', b.bay, ' maxlength="20" placeholder="171 · TR.231 · F25"'), true),
        fg('kV', sel('bm-kv', TrnSite.KV.map(v => [v, v + ' kV']), b.kv), true)) +
      row(3, fg(L('ក្រុម (បរិយាយ)', 'Group'), sel('bm-group', TrnSite.GROUPS, b.group), true), fg(L('ប្រភេទចំណុច', 'Point type'), sel('bm-kind', TrnSite.KINDS, b.kind), true),
        fg(L('លេខទីតាំងប្រើប្រាស់ចរន្ត', 'Supply location no.'), inp('bm-locno', b.locNo))) +
      row(1, fg(L('ភ្ជាប់ទៅ (ទីតាំងប្រើប្រាស់ចរន្ត)', 'Connected to (where the energy goes)'), inp('bm-to', b.to, ' placeholder="To GS57 · From GS Takeo · TR 115/22kV · EDL Laos · អតិថិជនធំ …"'), true, 'bm-to-g')) +
      row(2, fg('Bus Bar', `<select class="form-input" id="bm-bus"></select>`, false, 'bm-bus-g'),
        fg(L('រោងចក្រ (ប្រភពចូលតាមទ្វារនេះ)', 'Plant (source entering through this bay)'), sel('bm-plant', plantOpts(), b.plant), false, 'bm-plant-g')) +
      `<div class="bm-tr-g">` + step(L('ត្រង់ស្វូ', 'Transformer') + ` <span class="muted-sm">${L('TR Loss = ខាង HV − Incoming ខាង LV', 'TR loss = HV side − LV Incoming')}</span>`) +
      row(4, fg(L('លេខត្រង់ស្វូ', 'Transformer no.'), inp('bm-trno', b.trNo, ' maxlength="12" placeholder="TR1"')),
        fg(L('ទំហំ (MVA)', 'Size (MVA)'), inp('bm-mva', b.mva || (['tr', 'incoming'].includes(b.kind) && (/(\d+(?:\.\d+)?)\s*MVA/i.exec(b.to || '') || [])[1]) || '', ' inputmode="decimal" placeholder="200"')),
        fg('HV kV', sel('bm-kvhv', TrnSite.KV.filter(v => v >= 22).map(v => [v, v + ' kV']), b.kvHv)), fg('LV kV', sel('bm-kvlv', TrnSite.KV.map(v => [v, v + ' kV']), b.kvLv))) +
      row(2, fg(L('ខាង', 'Side'), sel('bm-side', TrnSite.SIDES, b.side)), fg(L('ទ្វារចរន្តគូ (ខាងម្ខាងទៀត)', 'Paired bay (other side)'), `<select class="form-input" id="bm-pair"></select>`)) + `</div>` +
      `<label style="display:flex;gap:6px;align-items:center;margin:2px 0 8px"><input type="checkbox" id="bm-tcon"${b.tcon ? ' checked' : ''}> T‑Connection</label>` +
      step('CT / VT') +
      row(4, fg(L('CT កម្លាំង', 'CT ratio'), inp('bm-ct', b.ct, ' placeholder="1200/1"'), true), fg(L('CT ប្រភេទ', 'CT type'), inp('bm-cttype', b.ctType)), fg(L('CT កម្រិតលម្អៀង', 'CT class'), inp('bm-ctcls', b.ctCls, ' placeholder="0.2s"')), fg(L('CT ឆ្នាំផលិត', 'CT year'), inp('bm-ctyear', b.ctYear, ' inputmode="numeric" maxlength="4"'))) +
      row(4, fg(L('VT កម្លាំង', 'VT ratio'), inp('bm-vt', b.vt, ' placeholder="115/0.11"'), true, 'bm-vt-g'), fg(L('VT ប្រភេទ', 'VT type'), inp('bm-vttype', b.vtType)), fg(L('VT កម្រិតលម្អៀង', 'VT class'), inp('bm-vtcls', b.vtCls, ' placeholder="0.2"')), fg(L('VT ឆ្នាំផលិត', 'VT year'), inp('bm-vtyear', b.vtYear, ' inputmode="numeric" maxlength="4"'))) +
      row(4, fg('Relay Setting', inp('bm-relay', b.relay)), fg(L('មុខកាត់ខ្សែ (mm²)', 'Cross-section (mm²)'), inp('bm-mm2', b.mm2, ' inputmode="decimal"')), fg(L('ថ្ងៃភ្ជាប់ចរន្ត', 'Energized'), inp('bm-en', b.energized, ' type="date"')), fg(L('ថ្ងៃកែតម្រូវ', 'Corrected'), inp('bm-cor', b.corrected, ' type="date"'))) +
      step(L('នាឡិកាស្ទង់', 'Meters')) + `<div id="bm-meters"></div>` +
      fg(L('ចំណាំ', 'Note'), inp('bm-note', b.note)));
    const $ = q => bd.querySelector(q);
    const free = () => TrnMeter.list().filter(m => !m.bayId || m.bayId === id || rows.some(r => r.meterId === m.id));
    const drawM = () => {
      const ms = free();
      $('#bm-meters').innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>${L('នាឡិកាស្ទង់', 'Meter')} *</th><th>Main / Backup *</th><th>${L('ទិន្នន័យ', 'Data')} *</th><th>${L('មេគុណ', 'Multiplier')}</th><th></th></tr></thead><tbody>` +
        (rows.length ? rows.map((r, i) => { const m = TrnMeter.find(r.meterId);
          return `<tr><td><select class="form-input" data-r="${i}" data-f="meterId">${opt(ms.filter(x => x.id === r.meterId || !rows.some(y => y.meterId === x.id)).map(x => [x.id, TrnMeter.label(Object.assign({}, x, { role: '' })) + (x.model ? ' · ' + x.model : '')]), r.meterId)}</select></td>
            <td><select class="form-input" data-r="${i}" data-f="role">${opt(TrnMeter.ROLES, r.role)}</select></td>
            <td><select class="form-input" data-r="${i}" data-f="data">${opt([['HES', 'HES'], ['manual', L('ដោយដៃ', 'Manual')]], r.data)}</select></td>
            <td class="num">${m ? esc(m.mult) : ''}</td><td><a class="link" data-rm="${i}">${UI.icon('x', { cls: 'ic-inline' })}</a></td></tr>`; }).join('')
          : `<tr><td colspan="5" class="empty-cell">${L('មិនទាន់ភ្ជាប់នាឡិកាស្ទង់ (ទ្វារចរន្ត Spare អាចទុកទទេ)', 'No meter yet (a spare bay can stay empty)')}</td></tr>`) +
        `</tbody></table></div><div style="display:flex;gap:14px;margin:6px 0 10px"><a class="link" data-add>${UI.icon('plus', { cls: 'ic-inline' })} ${L('ភ្ជាប់នាឡិកាស្ទង់', 'Map a meter')}</a><a class="link" data-new>${UI.icon('plus', { cls: 'ic-inline' })} ${L('បង្កើតនាឡិកាស្ទង់ថ្មី', 'Create a new meter')}</a></div>`;
      bd.querySelectorAll('#bm-meters [data-f]').forEach(el => el.onchange = () => { const r = rows[+el.dataset.r]; r[el.dataset.f] = el.value; if (el.dataset.f === 'meterId') { drawM(); } });
      bd.querySelectorAll('#bm-meters [data-rm]').forEach(el => el.onclick = () => { rows.splice(+el.dataset.rm, 1); drawM(); });
      $('[data-add]').onclick = () => { if (rows.length >= 2) { Toast.show(L('ទ្វារចរន្តមួយមាន Main មួយ និង Backup មួយ', 'A bay has one Main and one Backup'), 'info'); return; } rows.push({ meterId: '', role: '', data: '' }); drawM(); };
      $('[data-new]').onclick = () => GenerationScreen.meterModal(null, { store: TrnMeter, onDone: mid => { if (rows.length < 2) rows.push({ meterId: mid, role: '', data: '' }); drawM(); } });
    };
    drawM();
    const sync = () => { const k = $('#bm-kind').value, kv = +$('#bm-kv').value;
      $('.bm-to-g .req').style.display = k === 'spare' ? 'none' : ''; $('.bm-vt-g .req').style.display = kv && kv < 22 ? 'none' : '';
      $('.bm-tr-g').style.display = ['tr', 'incoming'].includes(k) ? '' : 'none';
      $('.bm-plant-g').style.display = ['solar', 'bess', 'import', 'customer'].includes(k) ? '' : 'none'; };
    /* busbars and transformer partners come from the chosen site */
    const fillSite = () => { const sid = $('#bm-site').value, st = TrnSite.site(sid) || {}, bus = $('#bm-bus').value || b.bus, pair = $('#bm-pair').value || b.pairBayId;
      $('#bm-bus').innerHTML = opt(TrnSite.list(st.buses).concat(b.bus && !TrnSite.list(st.buses).includes(b.bus) && sid === b.siteId ? [b.bus] : []), bus);
      $('#bm-pair').innerHTML = opt(TrnSite.baysOf(sid).filter(o => o.id !== id && ['tr', 'incoming'].includes(o.kind)).map(o => [o.id, o.bay + (o.trNo ? ' · ' + o.trNo : '') + (o.to ? ' · ' + o.to : '')]), pair); };
    $('#bm-site').addEventListener('change', fillSite); fillSite();
    ['#bm-kind', '#bm-kv'].forEach(q => $(q).addEventListener('change', sync));
    sync();
    $('[data-ok]').onclick = () => {
      const v = q => $(q).value;
      const x = { siteId: v('#bm-site'), bay: v('#bm-bay'), kv: v('#bm-kv'), group: v('#bm-group'), kind: v('#bm-kind'), locNo: v('#bm-locno'), to: v('#bm-to'), tcon: $('#bm-tcon').checked,
        ct: v('#bm-ct'), ctType: v('#bm-cttype'), ctCls: v('#bm-ctcls'), ctYear: v('#bm-ctyear').trim(), vt: v('#bm-vt'), vtType: v('#bm-vttype'), vtCls: v('#bm-vtcls'), vtYear: v('#bm-vtyear').trim(),
        relay: v('#bm-relay'), mm2: v('#bm-mm2').trim(), mva: v('#bm-mva').trim(), energized: v('#bm-en'), corrected: v('#bm-cor'),
        bus: v('#bm-bus'), trNo: v('#bm-trno'), kvHv: v('#bm-kvhv'), kvLv: v('#bm-kvlv'), side: v('#bm-side'), pairBayId: v('#bm-pair'),
        plant: ['solar', 'bess', 'import', 'customer'].includes(v('#bm-kind')) ? v('#bm-plant') : '', note: v('#bm-note') };
      const e = TrnSite.checkBay(x, id).concat(TrnMeter.checkMap(rows));
      if (x.kind === 'spare' && rows.length === 0) { /* a spare bay may have no meter */ }
      else if (!rows.length) e.push(L('ទ្វារចរន្តដែលប្រើត្រូវមាននាឡិកាស្ទង់ Main មួយ', 'A bay in use needs one Main meter'));
      if (e.length) { fail(bd, e); return; }
      const r = TrnSite.saveBay(id, x);
      if (r.errors.length) { fail(bd, r.errors); return; }
      TrnMeter.assign(r.id, rows);
      _site = x.siteId; bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ /trn/lines ═══════════════════════════════════════ */
  function lines() {
    const all = pLines(), today = _per().end;
    const live = all.filter(l => !l.until || l.until >= today);
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      ${kpi({ icon: 'substation', label: L('ខ្សែបញ្ជូន', 'Lines'), value: all.length, sub: L('កំពុងប្រើ ', 'in use ') + live.length })}
      ${kpi({ icon: 'network', label: '230 kV / 115 kV', value: all.filter(l => l.kv === 230).length + ' / ' + all.filter(l => l.kv === 115).length, sub: L('តាមកម្រិតតង់ស្យុង', 'by voltage') })}
      ${kpi({ icon: 'split', label: 'T‑Connection', value: all.filter(l => l.to.length > 1).length, sub: L('ចុងទទួលច្រើនជាងមួយ', 'more than one receiving end') })}
    </div>`;
    const end = t => `${esc((TrnSite.site(t.siteId) || {}).code || '—')} <span class="muted-sm">${esc((TrnSite.bay(t.bayId) || {}).bay || '')}</span>`;
    return {
      toolbar: pageSearch('tl-q', L('ស្វែងរកលេខខ្សែ ឬ GS…', 'Search line number or GS…'), _lq),
      html: kpis + UI.card({ title: L('បញ្ជីខ្សែបញ្ជូន', 'Line list') + ` <span class="badge badge-neutral">${all.length}</span>`,
        sub: hiddenNote(TrnSite.lines().length - all.length, 'ខ្សែ', 'lines').replace(/^ · /, '') + (TrnSite.lines().length - all.length ? ' · ' : '') + L('Line Loss = (ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ · ខ្សែដំបូងរកឃើញពីទ្វារចរន្ត «To/From GS» ដែលមានលេខដូចគ្នានៅចុងទាំងពីរ', 'Line loss = (sending − receiving) ÷ sending · the first lines were found from «To/From GS» bays with the same number at both ends'),
        body: '<div id="tl-table"></div>', cls: 'pin-list' }),
      actions: `<button class="btn btn-primary btn-sm" id="tl-add" data-need="enter:trn">${UI.icon('plus')} ${L('បង្កើតខ្សែបញ្ជូន', 'Create line')}</button>`,
      bind($c) { UI.pinList($c);
        const $t = $c.querySelector('#tl-table');
        const draw = () => {
          _lq = $c.querySelector('#tl-q').value.trim(); const q = _lq.toLowerCase();
          const list = pLines().filter(l => !q || [l.no, (TrnSite.site(l.from.siteId) || {}).code].concat(l.to.map(t => (TrnSite.site(t.siteId) || {}).code)).join(' ').toLowerCase().includes(q));
          $t.innerHTML = UI.table([{ label: L('ខ្សែ', 'Line') }, { label: 'kV', align: 'r' }, { label: L('ចុងផ្ញើ', 'Sending end') }, { label: L('ចុងទទួល', 'Receiving end') }, { label: 'km', align: 'r' },
            { label: L('ចាប់ពី', 'From') }, { label: L('ដល់', 'Until') }, { label: '' }],
            list.map(l => [`<strong>Line ${esc(l.no)}</strong>${l.to.length > 1 ? ' <span class="ch-chip ch-ch_tcon">T‑Con</span>' : ''}${l.border ? ` <span class="badge badge-neutral">${esc(l.partner)}</span>` : ''}`, l.kv, end(l.from), l.to.map(end).join('<br>'), l.km === '' ? '—' : esc(l.km),
              esc(l.since || '—'), esc(l.until || '—'), btns('tl', l.id)]), { empty: L('មិនទាន់មានខ្សែ។ ចុច «បង្កើតខ្សែបញ្ជូន»។', 'No line yet. Click “Create line”.') });
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
        };
        bindPageSearch($c, 'tl-q', draw); draw();
        $c.querySelector('#tl-add').onclick = () => _lineModal(null);
        $t.addEventListener('click', e => {
          const ed = e.target.closest('[data-tl-edit]'), del = e.target.closest('[data-tl-del]');
          if (ed) _lineModal(ed.dataset.tlEdit);
          if (del) { const l = TrnSite.line(del.dataset.tlDel); confirmDel(L('លុបខ្សែបញ្ជូន', 'Delete line') + ' · ' + esc(l.no), L('លុបខ្សែនេះ?', 'Delete this line?'), () => TrnSite.removeLine(l.id)); }
        });
      },
    };
  }
  function _lineModal(id) {
    const l = id ? JSON.parse(JSON.stringify(TrnSite.line(id))) : { no: '', kv: '', from: { siteId: '', bayId: '' }, to: [{ siteId: '', bayId: '' }], km: '', conductor: '', since: '', until: '', border: false, partner: '', zBorder: '', zTotal: '', note: '' };
    const siteOpts = TrnSite.sites().map(s => [s.id, s.code + ' · ' + s.name]);
    const bayOpts = sid => TrnSite.baysOf(sid).filter(b => /^line/.test(b.group) || ['line_in', 'line_out'].includes(b.kind)).map(b => [b.id, b.bay + (b.to ? ' · ' + b.to : '')]);
    const bd = modal(id ? L('កែប្រែខ្សែបញ្ជូន', 'Edit line') + ' · ' + esc(l.no) : L('បង្កើតខ្សែបញ្ជូន', 'Create line'),
      row(3, fg(L('លេខខ្សែ', 'Line number'), inp('lm-no', l.no, ' placeholder="272"'), true), fg('kV', sel('lm-kv', [[230, '230 kV'], [115, '115 kV']], l.kv), true), fg(L('ប្រវែង km', 'Length km'), inp('lm-km', l.km, ' inputmode="decimal" placeholder="23.92"'))) +
      row(3, fg(L('សមត្ថភាពខ្សែ (MW/ខ្សែ)', 'Line rating (MW/line)'), inp('lm-rating', l.rating ?? '', ' inputmode="decimal" placeholder="442"')), '', '') +
      step(L('ចុងផ្ញើ', 'Sending end')) + `<div id="lm-from"></div>` +
      step(L('ចុងទទួល', 'Receiving end') + ` <span class="muted-sm">${L('(T‑Connection៖ បន្ថែមចុងទទួលទីពីរ)', '(T‑Connection: add a second receiving end)')}</span>`) + `<div id="lm-to"></div>` +
      row(3, fg(L('ប្រភេទខ្សែ', 'Conductor'), inp('lm-cond', l.conductor, ' placeholder="ACSR 400"')), fg(L('ចាប់ពីថ្ងៃ', 'From date'), inp('lm-since', l.since, ' type="date"'), true), fg(L('ដល់ថ្ងៃ', 'Until'), inp('lm-until', l.until, ' type="date"'))) +
      `<label style="display:flex;gap:6px;align-items:center;margin:2px 0 8px"><input type="checkbox" id="lm-border"${l.border ? ' checked' : ''}> ${L('ខ្សែព្រំដែន (នាំចូលពីប្រទេសជិតខាង)', 'Border line (import from a neighbour)')}</label>` +
      `<div id="lm-border-g">` + row(3, fg(L('ប្រទេសដៃគូ', 'Partner'), sel('lm-partner', TrnSite.PARTNERS, l.partner), true),
        fg(L('Z ពីចុងផ្ញើដល់ព្រំដែន (Ω)', 'Z sending end → border (Ω)'), inp('lm-zb', l.zBorder, ' inputmode="decimal" placeholder="1.89623"'), true),
        fg(L('Z សរុបខ្សែ (Ω)', 'Total line Z (Ω)'), inp('lm-zt', l.zTotal, ' inputmode="decimal" placeholder="5.809015"'), true)) +
      `<div class="muted-sm" style="margin:-4px 0 8px">${L('Loss ដល់ព្រំដែន = Loss ខ្សែ × Z ដល់ព្រំដែន ÷ Z សរុប', 'Loss to the border = line loss × Z to the border ÷ total Z')}</div></div>` +
      fg(L('ចំណាំ', 'Note'), inp('lm-note', l.note)));
    const $ = q => bd.querySelector(q);
    const syncB = () => { $('#lm-border-g').style.display = $('#lm-border').checked ? '' : 'none'; };
    $('#lm-border').addEventListener('change', syncB); syncB();
    const endRow = (k, i, t, rm) => `<div class="form-row" style="grid-template-columns:1fr 1fr auto;align-items:end">
      ${fg(L('ទីតាំង', 'Site'), `<select class="form-input" data-end="${k}" data-i="${i}" data-f="siteId">${opt(siteOpts, t.siteId)}</select>`, true)}
      ${fg(L('ទ្វារចរន្ត', 'Bay'), `<select class="form-input" data-end="${k}" data-i="${i}" data-f="bayId">${opt(bayOpts(t.siteId), t.bayId)}</select>`, true)}
      <div class="form-group">${rm ? `<a class="link" data-rm="${i}">${UI.icon('x', { cls: 'ic-inline' })} ${L('ដក', 'Remove')}</a>` : ''}</div></div>`;
    const draw = () => {
      $('#lm-from').innerHTML = endRow('from', 0, l.from, false);
      $('#lm-to').innerHTML = l.to.map((t, i) => endRow('to', i, t, i > 0)).join('') + `<a class="link" data-add-end>${UI.icon('plus', { cls: 'ic-inline' })} ${L('បន្ថែមចុងទទួល (T‑Con)', 'Add a receiving end (T‑Con)')}</a>`;
      bd.querySelectorAll('[data-end]').forEach(el => el.onchange = () => { const t = el.dataset.end === 'from' ? l.from : l.to[+el.dataset.i]; t[el.dataset.f] = el.value; if (el.dataset.f === 'siteId') { t.bayId = ''; draw(); } });
      bd.querySelectorAll('[data-rm]').forEach(el => el.onclick = () => { l.to.splice(+el.dataset.rm, 1); draw(); });
      $('[data-add-end]').onclick = () => { l.to.push({ siteId: '', bayId: '' }); draw(); };
    };
    draw();
    $('[data-ok]').onclick = () => {
      const x = Object.assign({}, l, { no: $('#lm-no').value, kv: $('#lm-kv').value, km: $('#lm-km').value.trim(), rating: $('#lm-rating').value.trim(), conductor: $('#lm-cond').value, since: $('#lm-since').value, until: $('#lm-until').value,
        border: $('#lm-border').checked, partner: $('#lm-partner').value, zBorder: $('#lm-zb').value.trim(), zTotal: $('#lm-zt').value.trim(), note: $('#lm-note').value });
      const r = TrnSite.saveLine(id, x);
      if (r.errors.length) { fail(bd, r.errors); return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ /trn/meters — same list and form as /gen/meters ═══ */
  function meters() {
    const all = pMeters();
    const mapped = all.filter(m => m.bayId).length, manual = all.filter(m => m.data === 'manual').length;
    const kpis = `<div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      ${kpi({ icon: 'gauge', label: L('នាឡិកាស្ទង់បញ្ជូនក្នុង ELMS', 'Transmission meters in ELMS'), value: all.length, sub: L('ចុចដើម្បីមើលទាំងអស់', 'click to see all'), filter: '' })}
      ${kpi({ icon: 'network', label: L('ភ្ជាប់នឹងទ្វារចរន្ត', 'Mapped to a bay'), value: mapped + ' / ' + all.length, filter: 'unmapped', sub: all.length - mapped ? L('មិនទាន់ភ្ជាប់ ', 'not mapped ') + (all.length - mapped) : L('ភ្ជាប់ទាំងអស់', 'all mapped'), tone: all.length - mapped ? 'warn' : 'ok', ring: all.length ? mapped / all.length * 100 : 0 })}
      ${kpi({ icon: 'wrench', label: L('ភ្ជាប់ HES', 'On HES'), value: (all.length - manual) + ' / ' + all.length, sub: L('បញ្ចូលដោយដៃ ', 'read by hand ') + manual + ' · ' + L('ចុចដើម្បីមើល', 'click to see'), ringColor: '#10B981', filter: 'manual' })}
    </div>`;
    const s = (id, list) => `<select class="filter-select tm-f" id="${id}" aria-label="${esc(list[0][1])}">${opt(list, meterFilters[id], false)}</select>`;
    const filters = pageSearch('tmf-q', L('ស្វែងរកលេខសេរី ម៉ាក ទ្វារចរន្ត…', 'Search serial, brand, bay…'), meterFilters['tmf-q']) + `
      ${s('tmf-site', [['', L('ទីតាំងទាំងអស់', 'All sites')], ['-', L('មិនទាន់ភ្ជាប់', 'Not mapped')]].concat(TrnSite.sites().map(x => [x.id, x.code])))}
      ${s('tmf-role', [['', L('Main / Backup ទាំងអស់', 'All Main / Backup')], ['Main', 'Main'], ['Backup', 'Backup']])}
      ${s('tmf-brand', [['', L('ម៉ាកទាំងអស់', 'All brands')]].concat(TrnMeter.BRANDS.map(b => [b, b])))}
      ${s('tmf-data', [['', L('ទិន្នន័យទាំងអស់', 'All data')], ['HES', 'HES'], ['manual', L('ដោយដៃ', 'Manual')]])}`;
    return {
      toolbar: filters,
      html: kpis + UI.card({ title: L('បញ្ជីនាឡិកាស្ទង់បញ្ជូន', 'Transmission meter list') + ` <span class="badge badge-neutral" id="tm-count">${all.length}</span>`,
        sub: docNote() + hiddenNote(TrnMeter.list().length - all.length, 'នាឡិកាស្ទង់', 'meters') + ' · ' + L('ទម្រង់បង្កើតដូចនាឡិកាស្ទង់រោងចក្រ · ភ្ជាប់នៅទ្វារចរន្ត', 'same create form as plant meters · mapped at a bay'), body: '<div id="tm-table"></div>', cls: 'pin-list' }),
      actions: `<button class="btn btn-primary btn-sm" id="tm-add" data-need="enter:trn">${UI.icon('plus')} ${L('បង្កើតនាឡិកាស្ទង់', 'Create meter')}</button>`,
      bind($c) { UI.pinList($c);
        const $t = $c.querySelector('#tm-table'), v = id => $c.querySelector('#' + id).value;
        const sites = Object.fromEntries(TrnSite.sites().map(x => [x.id, x])), bays = Object.fromEntries(TrnSite.bays().map(x => [x.id, x]));
        const draw = () => {
          for (const id of Object.keys(meterFilters)) meterFilters[id] = v(id);
          const q = v('tmf-q').trim().toLowerCase(), si = v('tmf-site');
          const list = pMeters().filter(m => (!q || [m.serial, m.brand, m.model, (bays[m.bayId] || {}).bay, (bays[m.bayId] || {}).to].join(' ').toLowerCase().includes(q)) &&
            (!si || (si === '-' ? !m.bayId : m.siteId === si)) && (!v('tmf-role') || m.role === v('tmf-role')) && (!v('tmf-brand') || m.brand === v('tmf-brand')) && (!v('tmf-data') || m.data === v('tmf-data')));
          const shown = list.slice(0, MAX_ROWS);
          $t.innerHTML = UI.table([{ label: L('លេខសេរី', 'Serial') }, { label: L('ម៉ាក', 'Brand') }, { label: L('ទីតាំង', 'Site') }, { label: L('ទ្វារចរន្ត', 'Bay') }, { label: 'Main / Backup' },
            { label: 'CT / VT' }, { label: L('មេគុណ', 'Multiplier'), align: 'r' }, { label: L('ទិន្នន័យ', 'Data') }, { label: '' }],
            shown.map(m => { const b = bays[m.bayId], st = sites[m.siteId];
              return [`<strong>${esc(m.serial || '—')}</strong>${TrnMeter.inGen(m.serial) ? ` <span class="badge badge-neutral" title="${L('លេខសេរីនេះក៏មាននៅនាឡិកាស្ទង់រោងចក្រ', 'This serial is also a plant meter')}">${L('រោងចក្រ', 'Plant')}</span>` : ''}${m.note ? ` <span class="warn-txt" title="${esc(m.note)}">${UI.icon('alert-triangle', { cls: 'ic-inline' })}</span>` : ''}`,
                esc(m.brand) + (m.model ? ' <span class="muted-sm">' + esc(m.model) + '</span>' : ''),
                st ? `<a class="link" data-tm-site="${st.id}">${esc(st.code)}</a>` : `<span class="warn-txt">${L('មិនទាន់ភ្ជាប់', 'Not mapped')}</span> <a class="link" data-tm-map="${m.id}" data-need="enter:trn">${L('ភ្ជាប់', 'Map')}</a>`,
                b ? esc(b.bay) + (b.to ? ` <span class="muted-sm">${esc(b.to)}</span>` : '') : '—', m.role || '—', b ? `<span class="muted-sm">${esc(b.ct || '—')} · ${esc(b.vt || '—')}</span>` : '—', esc(m.mult),
                m.data === 'HES' ? 'HES' : L('ដោយដៃ', 'Manual'),
                `<span style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-tm-edit="${m.id}" data-need="enter:trn">${L('កែប្រែ', 'Edit')}</button> <button class="btn btn-ghost btn-sm" data-tm-del="${m.id}" data-need="enter:trn">${L('លុប', 'Delete')}</button></span>`]; }),
            { empty: L('គ្មាននាឡិកាស្ទង់ត្រូវនឹងការច្រោះ', 'No meter matches the filter') }) +
            (list.length > MAX_ROWS ? `<div class="muted-sm" style="padding:8px 0">${L(`បង្ហាញ ${MAX_ROWS} ក្នុងចំណោម ${list.length} · ប្រើការស្វែងរក ឬការច្រោះ`, `Showing ${MAX_ROWS} of ${list.length} · use search or the filters`)}</div>` : '');
          $c.querySelector('#tm-count').textContent = list.length === all.length ? all.length : list.length + ' / ' + all.length;
          if (typeof Access !== 'undefined' && Access.apply) Access.apply($t);
        };
        const setSel = (id, val) => { const el = $c.querySelector('#' + id); el.value = val; if (el._ssSync) el._ssSync(); };
        const cards = UI.bindKpiFilters($c, '', key => {
          if (key === '') { setSel('tmf-q', ''); setSel('tmf-role', ''); setSel('tmf-brand', ''); }
          setSel('tmf-site', key === 'unmapped' ? '-' : ''); setSel('tmf-data', key === 'manual' ? 'manual' : ''); draw();
        }, $t.closest('.card'));
        const cardKey = () => v('tmf-site') === '-' && !v('tmf-data') ? 'unmapped' : v('tmf-data') === 'manual' && !v('tmf-site') ? 'manual' : '';
        const update = () => { draw(); cards.set(cardKey()); };
        bindPageSearch($c, 'tmf-q', update);
        $c.querySelectorAll('.tm-f').forEach(el => el.addEventListener('change', update));
        draw();
        cards.set(cardKey());
        $c.querySelector('#tm-add').onclick = () => GenerationScreen.meterModal(null, { store: TrnMeter, onDone: () => Router.reload() });
        $t.addEventListener('click', e => {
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
      row(2, fg(L('ទីតាំង', 'Site'), sel('pb-site', TrnSite.sites().map(s => [s.id, s.code + ' · ' + s.name]), _site), true), fg(L('ទ្វារចរន្ត', 'Bay'), '<select class="form-input" id="pb-bay"></select>', true)) +
      `<div class="muted-sm">${L('បន្ទាប់មក ទម្រង់ទ្វារចរន្តបើក ដើម្បីកំណត់ Main/Backup។', 'The bay form then opens to set Main/Backup.')}</div>`, false);
    const $ = q => bd.querySelector(q);
    const fill = () => { $('#pb-bay').innerHTML = opt(TrnSite.baysOf($('#pb-site').value).map(b => [b.id, b.bay + (b.to ? ' · ' + b.to : '') + ' (' + TrnMeter.byBay(b.id).length + ')'])); };
    $('#pb-site').onchange = fill; fill();
    $('[data-ok]').textContent = L('បន្ទាប់', 'Next');
    $('[data-ok]').onclick = () => { const b = $('#pb-bay').value; if (!b) { markReq(bd); return; } bd.remove(); _bayModal(b, { meterId: mid }); };
  }

  const SUB = {
    '/trn/sites': ['ទិន្នន័យមេនៃអនុស្ថានីយ GS, Solar និង BESS ក្រៅ GS។', 'Master data for GS substations, Solar and BESS outside a GS.'],
    '/trn/bays': ['ទ្វារចរន្តតាមទីតាំង និងនាឡិកាស្ទង់ Main / Backup ដែលបានភ្ជាប់។', 'Bays by site and their assigned Main / Backup meters.'],
    '/trn/lines': ['ទិន្នន័យមេ៖ ខ្សែបញ្ជូន 115/230 kV ពីចុងផ្ញើ ទៅចុងទទួល សម្រាប់គណនា Line Loss។', 'Master data: 115/230 kV lines from the sending end to the receiving end, for line loss.'],
    '/trn/meters': ['ទិន្នន័យមេ៖ នាឡិកាស្ទង់នាយកដ្ឋានបញ្ជូន · ទម្រង់ដូចនាឡិកាស្ទង់រោងចក្រ · ភ្ជាប់នៅទ្វារចរន្ត។', 'Master data: Transmission Department meters · same form as plant meters · mapped at a bay.'],
  };
  const sub = p => L(...SUB[p]);
  const select = id => { _site = id; };
  return { sites, bays, lines, meters, sub, select, isMaster: p => Object.hasOwn(SUB, p) };
})();
