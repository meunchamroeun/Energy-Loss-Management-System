'use strict';
/* ═══════════════════════════════════════════════════════════
   Search kit — one search box for every list page (UI.searchBox)
   and a searchable combobox for long dropdowns (UI.searchSelect).

   Matching (both): case and extra spaces ignored; every hyphen form
   (U+2011 non-breaking hyphen in codes such as CEL‑II, GS01‑F28, and
   the other dash forms) is the same as "-"; a Khmer label also matches
   its English label and the other way round.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  sr_of:         { en: '{{n}} of {{m}}',                        km: '{{n}} ក្នុង {{m}}' },
  sr_none:       { en: 'No results for «{{q}}»',                km: 'គ្មានលទ្ធផលសម្រាប់ «{{q}}»' },
  sr_clear:      { en: 'Clear',                                 km: 'សម្អាត' },
  sr_no_match:   { en: 'No match',                              km: 'រកមិនឃើញ' },
  sr_type:       { en: 'Type to filter…',                       km: 'វាយដើម្បីត្រង…' },
  sr_ph_gen:     { en: 'Search plant or meter',                 km: 'ស្វែងរករោងចក្រ ឬនាឡិកាស្ទង់' },
  sr_ph_trn:     { en: 'Search GS, line or meter',              km: 'ស្វែងរក GS ខ្សែ ឬនាឡិកាស្ទង់' },
  sr_ph_feeder:  { en: 'Search GS, feeder or cabin',            km: 'ស្វែងរក GS, ទ្វារចរន្ត ឬកាប៊ីន' },
  sr_ph_cabin:   { en: 'Search cabin or branch',                km: 'ស្វែងរកកាប៊ីន ឬសាខា' },
  sr_ph_levels:  { en: 'Search level, department or GS',        km: 'ស្វែងរកកម្រិត នាយកដ្ឋាន ឬ GS' },
  sr_ph_tlntl:   { en: 'Search level, department or GS',        km: 'ស្វែងរកកម្រិត នាយកដ្ឋាន ឬ GS' },
  sr_ph_confirm: { en: 'Search department or month',            km: 'ស្វែងរកនាយកដ្ឋាន ឬខែ' },
  sr_ph_tree:    { en: 'Search GS, feeder, cabin or customer code', km: 'ស្វែងរក GS, ទ្វារចរន្ត, កាប៊ីន ឬកូដអតិថិជន' },
  sr_ph_stations:{ en: 'Search GS or feeder',                   km: 'ស្វែងរក GS ឬទ្វារចរន្ត' },
  sr_ph_alerts:  { en: 'Search place, type or province',        km: 'ស្វែងរកទីតាំង ប្រភេទ ឬខេត្ត' },
  sr_ph_trend:   { en: 'Search province',                       km: 'ស្វែងរកខេត្ត' },
  sr_ph_meter:   { en: 'Search GS, plant, meter serial or point', km: 'ស្វែងរក GS រោងចក្រ លេខនាឡិកាស្ទង់ ឬចំណុចវាស់' },
  sr_ph_meter_trn:{ en: 'Search GS or meter serial',             km: 'ស្វែងរក GS ឬលេខនាឡិកាស្ទង់' },
  sr_ph_bill:    { en: 'Search unit, cabin or customer code',   km: 'ស្វែងរកអង្គភាព កាប៊ីន ឬកូដអតិថិជន' },
  sr_ph_reports: { en: 'Search plant, GS, province or cabin',   km: 'ស្វែងរករោងចក្រ GS ខេត្ត ឬកាប៊ីន' },
  sr_ph_config:  { en: 'Search name, code or role',             km: 'ស្វែងរកឈ្មោះ កូដ ឬតួនាទី' },
  sr_ph_any:     { en: 'Search',                                km: 'ស្វែងរក' },
});

const SearchKit = (() => {
  /* ── Matching ── */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[‐-―−­﹣－]/g, '-')
      .replace(/[  ​]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  /* Khmer ↔ English labels: every i18n pair, plus provinces and zones */
  let _pairs = null, _pairsLang = null;
  function pairs() {
    const lang = i18n.getLang();
    if (_pairs && _pairsLang === lang && _pairs.n === Object.keys(i18n.all()).length) return _pairs.list;
    const list = [];
    const add = (km, en) => {
      if (!km || !en || km === en) return;
      const cur = norm(lang === 'km' ? km : en), other = norm(lang === 'km' ? en : km);
      if (cur.length >= 2 && !/[{<]/.test(cur)) list.push([cur, other]);
    };
    Object.values(i18n.all()).forEach(v => v && add(v.km, v.en));
    if (typeof DstData !== 'undefined') DstData.PROVINCES.forEach(p => add(p.km, p.en));
    if (typeof TrnData !== 'undefined') Object.values(TrnData.ZONES).forEach(z => add(z.km, z.en));
    _pairs = { list, n: Object.keys(i18n.all()).length }; _pairsLang = lang;
    return list;
  }
  /* searchable text of a label: its own text plus the other language of every label it contains */
  function hay(text) {
    const t = norm(text);
    const extra = [];
    for (const [cur, other] of pairs()) if (t.includes(cur)) extra.push(other);
    return extra.length ? t + ' | ' + extra.join(' | ') : t;
  }
  const _cache = new WeakMap();
  function hayOf(el) {
    let h = _cache.get(el);
    if (h === undefined) {
      const summary = el.closest('details[data-srch-disclosure]')?.querySelector('summary');
      const groupName = summary && el !== summary ? summary.querySelector('.fl-rank-id')?.textContent : '';
      h = hay([el.textContent, groupName, el.getAttribute('data-srch-item')].filter(Boolean).join(' '));
      _cache.set(el, h);
    }
    return h;
  }

  /* ── Page search state: kept while switching the segmented views of one
        sidebar item, cleared when the user leaves it ── */
  let _key = null, _q = '';
  const SKIP = ['/dashboard', '/setup', '/trn/sld', '/login'];
  const CUSTOM = ['/network/hierarchy', '/gen/annual-plan', '/report/gen-monthly', '/report/gen-dispatch', '/report/gen-fuel', '/report/gen-meters', '/report/gen-register', '/report/trn-monthly', '/report/trn-cover', '/report/trn-graph', '/report/trn-compare', '/report/trn-border', '/report/trn-aux', '/report/trn-concept', '/report/trn-src', '/report/trn-gs', '/report/trn-lines', '/report/trn-busbar', '/report/trn-system', '/report/trn-readings', '/report/trn-meters', '/report/trn-register'];   /* these pages filter their own data */
  function navKey(path) {
    const it = typeof Sidebar !== 'undefined' && Sidebar.navItemFor ? Sidebar.navItemFor(path) : null;
    return it ? it.id : path;
  }
  function syncKey(path) {
    const k = navKey(path);
    if (k !== _key) { _key = k; _q = ''; }
    return k;
  }
  function query() { return _q; }
  function setQuery(q) { _q = q || ''; }
  function placeholder(path) {
    /* a Transmission user has no plants in meter data: GS and serial only */
    const own = typeof Access !== 'undefined' && !Access.isAdmin() && Access.role()?.role === 'role_trn';
    const k = navKey(path) === 'meter' && own ? 'meter_trn' : navKey(path);
    return i18n.t('sr_ph_' + k) !== 'sr_ph_' + k ? i18n.t('sr_ph_' + k) : i18n.t('sr_ph_any');
  }

  /* ── UI.searchBox: markup (sample filter-search look, icon, clear button, N of M) ── */
  const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>';
  const XICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  function searchBox({ id = 'page-search', placeholder: ph = i18n.t('sr_ph_any'), value = '' } = {}) {
    return `<div class="srch-wrap" data-srch-wrap>
      <span class="srch-icon">${ICO}</span>
      <input type="text" class="srch-input" id="${id}" placeholder="${UI.esc(ph)}" value="${UI.esc(value)}" autocomplete="off" spellcheck="false">
      <button type="button" class="srch-clear" data-srch-clear title="${UI.esc(i18n.t('sr_clear'))}" ${value ? '' : 'hidden'}>${XICO}</button>
    </div>`;
  }

  /* ── Live filter of every list on the page ── */
  const ITEMS = 'table.data-table tbody tr, .gl-src-card, .fl-rank-row, .fl-crit-item, .alr-card, .feeder-rank-item, .confirm-row, .settings-hub-card, [data-srch-item]';
  const disclosureState = new WeakMap();
  function items(root) { return [...root.querySelectorAll(ITEMS)].filter(el => !el.closest('.ss-pop')); }
  function filterDisclosures(root, q) {
    root.querySelectorAll('details[data-srch-disclosure]').forEach(group => {
      const summary = group.querySelector('summary');
      if (!q) {
        group.classList.remove('srch-hide');
        if (disclosureState.has(group)) {
          group.open = disclosureState.get(group);
          disclosureState.delete(group);
        }
        return;
      }
      if (!disclosureState.has(group)) disclosureState.set(group, group.open);
      const hasMatch = [...group.querySelectorAll(ITEMS)]
        .some(item => item !== summary && !item.classList.contains('srch-hide'));
      group.classList.toggle('srch-hide', !hasMatch && summary.classList.contains('srch-hide'));
      summary.classList.toggle('srch-hide', group.classList.contains('srch-hide'));
      group.open = hasMatch;
    });
  }
  function apply(root) {
    root = root || document.getElementById('content');
    if (!root || !root.querySelector('[data-srch-auto]')) return;
    const q = norm(_q);
    const all = items(root);
    const server = !!root.querySelector('[data-srch-server]');
    let n = 0;
    all.forEach(el => {
      const ok = server || !q || hayOf(el).includes(q);
      if (ok) n++;
      if (el.classList.contains('srch-hide') === ok) el.classList.toggle('srch-hide', !ok);
    });
    filterDisclosures(root, q);
    /* attention cards: the count follows the search (shown / all) */
    root.querySelectorAll('[data-att-n]').forEach(b => { const card = b.closest('.card'), all = +b.dataset.attN;
      const shown = card ? card.querySelectorAll('.fl-crit-item:not(.srch-hide)').length : all;
      const txt = q && shown !== all ? shown + ' / ' + all : String(all); if (b.textContent !== txt) b.textContent = txt; });
    /* alert sections with no card left */
    root.querySelectorAll('.alr-section').forEach(sec => {
      const any = [...sec.querySelectorAll('.alr-card')].some(c => !c.classList.contains('srch-hide') && c.style.display !== 'none');
      sec.classList.toggle('srch-hide', !!q && !any);
    });
    const empty = root.querySelector('[data-srch-empty]');
    if (empty) {
      const show = !!q && n === 0;
      if (show) {
        const t = empty.querySelector('[data-srch-empty-txt]');
        const txt = i18n.t('sr_none', { q: _q });
        if (t.textContent !== txt) t.textContent = txt;
      }
      if (empty.hidden === show) empty.hidden = !show;
    }
  }

  /* Attach the box to a page (first item on the left of the filter bar) */
  function attach(root, path) {
    if (!root || !path) return;
    syncKey(path);
    const transmission = path.startsWith('/trn/') || (path === '/dashboard' && Access.role()?.dept === 'trn');
    if ((!transmission && SKIP.includes(path)) || CUSTOM.includes(path)) return;
    const fc = root.querySelector('.filter-bar .filter-controls');
    if (transmission && fc) fc.closest('.filter-bar').classList.add('trn-toolbar');
    if (!fc || root.querySelector('[data-srch-auto], [data-srch-custom]')) return;
    if (!transmission && !items(root).length && !root.querySelector('table.data-table')) return;
    fc.insertAdjacentHTML('afterbegin', `<div class="srch-group" data-srch-auto>${searchBox({ placeholder: path === '/dashboard' && transmission ? i18n.t('sr_ph_trn') : placeholder(path), value: _q })}</div>`);
    const bar = root.querySelector('.filter-bar');
    bar.insertAdjacentHTML('afterend', `<div class="srch-empty card" data-srch-empty hidden>
        <div class="srch-empty-ico">${ICO}</div><div data-srch-empty-txt></div>
        <button type="button" class="btn btn-ghost btn-sm" data-srch-clear>${i18n.t('sr_clear')}</button></div>`);
    bindBox(root, root.querySelector('[data-srch-auto]'), q => {
      const pageWasCut = !!root.querySelector('[data-showall]');
      setQuery(q);
      if (root.querySelector('[data-srch-server]')) { reloadKeepFocus(); return; }
      if (q && pageWasCut) { reloadKeepFocus(); return; }   /* show every row of a paged list */
      apply(root);
    });
    apply(root);
  }
  /* wire an input + clear buttons; onChange(q) runs live */
  function bindBox(root, wrap, onChange) {
    const inp = wrap.querySelector('.srch-input');
    const clr = wrap.querySelector('.srch-clear');
    let t = null;
    const fire = () => {
      if (!wrap.isConnected) return;
      clr.hidden = !inp.value;
      onChange(inp.value);
    };
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(fire, 80); });
    inp.addEventListener('keydown', e => { if (e.key === 'Escape' && inp.value) { inp.value = ''; fire(); } });
    root.querySelectorAll('[data-srch-clear]').forEach(b => b.addEventListener('click', () => { inp.value = ''; fire(); inp.focus(); }));
  }
  function reloadKeepFocus() {
    Router.reload();
    const inp = document.querySelector('#content [data-srch-auto] .srch-input');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }

  /* Rows to export: visible ones only */
  function visible(el) { return !el.classList.contains('srch-hide') && el.style.display !== 'none'; }

  /* ═══ UI.searchSelect — every select is a combobox with a search box (data-ss-off to opt out) ═══ */
  let _open = null;
  function searchSelect(sel) {
    if (!sel || sel.dataset.ss || sel.multiple || sel.hasAttribute('data-ss-off')) return;
    sel.dataset.ss = '1';
    const box = document.createElement('div');
    /* keep only the look of the select (form-input, filter-select, …), not its script hooks */
    box.className = 'ss-box ' + [...sel.classList].filter(c => /input|select|-sm$|^w-/.test(c) && c !== 'is-invalid').join(' ');
    if (sel.style.width) box.style.width = sel.style.width;
    if (sel.style.minWidth) box.style.minWidth = sel.style.minWidth;
    box.setAttribute('tabindex', '0');
    box.setAttribute('role', 'combobox');
    box.setAttribute('aria-expanded', 'false');
    if (sel.id) box.id = sel.id + '-ss';
    const label = () => { const o = sel.options[sel.selectedIndex]; return o ? o.textContent : ''; };
    box.innerHTML = `<span class="ss-label"></span>`;
    box.querySelector('.ss-label').textContent = label();
    sel.classList.add('ss-native');
    sel.after(box);
    const sync = () => { box.querySelector('.ss-label').textContent = label(); box.classList.toggle('is-invalid', sel.classList.contains('is-invalid')); box.classList.toggle('ss-disabled', sel.disabled); };
    sel._ssSync = sync;
    sync();
    sel.addEventListener('change', sync);
    new MutationObserver(sync).observe(sel, { attributes: true, attributeFilter: ['class', 'disabled'], childList: true, subtree: true });
    box.addEventListener('click', e => { e.stopPropagation(); e.preventDefault();   /* inside a <label>: stop it re-clicking the hidden select, which would close the list */
      if (sel.disabled) return; _open && _open.box === box ? close() : open(sel, box); });
    box.addEventListener('keydown', e => {
      if (['ArrowDown', 'Enter', ' '].includes(e.key) && !(_open && _open.box === box)) { e.preventDefault(); open(sel, box); }
    });
  }
  function hl(text, q) {
    const esc = UI.esc;
    // Splitting Khmer labels into inline elements breaks shaping across subscript consonants and vowels.
    if (!q || /[\u1780-\u17ff]/u.test(text)) return esc(text);
    const n = norm(text);
    /* map positions: norm keeps length except for collapsed spaces, so match on a hyphen-folded copy */
    const fold = String(text).toLowerCase().replace(/[‐-―−­﹣－]/g, '-');
    const i = fold.indexOf(q);
    if (i < 0 || !n) return esc(text);
    return esc(text.slice(0, i)) + '<mark class="ss-hl">' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function open(sel, box) {
    close();
    const pop = document.createElement('div');
    pop.className = 'ss-pop';
    pop.innerHTML = `<div class="ss-search">${ICO}<input type="text" class="ss-input" placeholder="${UI.esc(i18n.t('sr_type'))}" autocomplete="off" spellcheck="false"></div><div class="ss-list" role="listbox"></div>`;
    const dialog = box.closest('dialog[open]');
    if (dialog && typeof pop.showPopover === 'function') pop.setAttribute('popover', 'manual');
    (dialog || document.body).appendChild(pop);
    if (pop.hasAttribute('popover')) pop.showPopover();
    place(pop, box);
    const inp = pop.querySelector('.ss-input'), list = pop.querySelector('.ss-list');
    const opts = [...sel.options].map((o, i) => ({ i, v: o.value, t: o.textContent, all: o.value === 'all' || o.value === '' || i === 0 && /^(all|គ្រប់)/i.test(norm(o.textContent)), h: hay(o.textContent) }));
    let act = 0, shown = [];
    const render = () => {
      const q = norm(inp.value);
      shown = opts.filter(o => o.all || !q || o.h.includes(q));
      if (q && !shown.some(o => !o.all)) {
        list.innerHTML = shown.map(o => row(o, '')).join('') + `<div class="ss-none">${i18n.t('sr_no_match')}</div>`;
      } else list.innerHTML = shown.map(o => row(o, q)).join('');
      if (act >= shown.length) act = shown.length - 1;
      if (act < 0) act = 0;
      mark();
    };
    const row = (o, q) => `<div class="ss-opt${o.i === sel.selectedIndex ? ' sel' : ''}${o.all ? ' all' : ''}" role="option" data-i="${o.i}">${hl(o.t, q)}</div>`;
    const mark = () => {
      list.querySelectorAll('.ss-opt').forEach((el, k) => el.classList.toggle('act', k === act));
      const a = list.querySelectorAll('.ss-opt')[act];
      /* keep the active option in view without scrolling the page */
      if (a) { if (a.offsetTop < list.scrollTop) list.scrollTop = a.offsetTop; else if (a.offsetTop + a.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = a.offsetTop + a.offsetHeight - list.clientHeight; }
    };
    const pick = i => {
      close(); box.focus({ preventScroll: true });
      if (sel.selectedIndex === i) return;
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    };
    inp.addEventListener('input', () => { act = shown.length && norm(inp.value) ? shown.findIndex(o => !o.all) : 0; render(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); act = Math.min(act + 1, shown.length - 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(act - 1, 0); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (shown[act]) pick(shown[act].i); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); box.focus({ preventScroll: true }); }
      else if (e.key === 'Tab') close();
    });
    list.addEventListener('mousedown', e => e.preventDefault());
    list.addEventListener('click', e => { const o = e.target.closest('.ss-opt'); if (o) pick(+o.dataset.i); });
    pop.addEventListener('click', e => e.stopPropagation());
    act = Math.max(0, opts.findIndex(o => o.i === sel.selectedIndex));
    render();
    box.classList.add('open'); box.setAttribute('aria-expanded', 'true');
    _open = { pop, box, dialog };
    dialog?.addEventListener('close', close);
    inp.focus({ preventScroll: true });
  }
  /* Position the list outside scrolling containers, including inside native dialogs. */
  function place(pop, box) {
    const r = box.getBoundingClientRect();
    const w = Math.min(Math.max(r.width, 220), window.innerWidth - 16);
    pop.style.minWidth = w + 'px';
    const below = window.innerHeight - r.bottom;
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
    pop.style.top = pop.style.bottom = '';
    if (below < 280 && r.top > below) { pop.style.bottom = (window.innerHeight - r.top + 4) + 'px'; pop.classList.add('up'); }
    else { pop.style.top = (r.bottom + 4) + 'px'; pop.classList.remove('up'); }
    return r.bottom > 0 && r.top < window.innerHeight;
  }
  function close() {
    if (!_open) return;
    _open.dialog?.removeEventListener('close', close);
    _open.pop.remove(); _open.box.classList.remove('open'); _open.box.setAttribute('aria-expanded', 'false');
    _open = null;
  }
  document.addEventListener('click', close);
  window.addEventListener('resize', close);
  /* follow the box when the page scrolls; close when it leaves the screen */
  document.addEventListener('scroll', e => { if (_open && !_open.pop.contains(e.target) && !place(_open.pop, _open.box)) close(); }, true);

  function enhanceSelects(root) {
    (root || document).querySelectorAll('select:not([data-ss])').forEach(searchSelect);
    /* values set by script (sel.value = …) fire no change event: refresh the labels */
    (root || document).querySelectorAll('select[data-ss]').forEach(s => s._ssSync && s._ssSync());
  }

  /* Re-apply after any re-render inside the page (live views, modals) */
  let _t = null;
  function observe() {
    const c = document.getElementById('content');
    if (!c || c.dataset.srchObs) return;
    c.dataset.srchObs = '1';
    new MutationObserver(() => {
      clearTimeout(_t);
      _t = setTimeout(() => { enhanceSelects(c); if (_q) apply(c); }, 30);
    }).observe(c, { childList: true, subtree: true });
    /* modals and anything else added outside the page body */
    let _t2 = null;
    new MutationObserver(() => { clearTimeout(_t2); _t2 = setTimeout(() => document.querySelectorAll('select:not([data-ss])').forEach(searchSelect), 20); })
      .observe(document.body, { childList: true, subtree: true });
  }
  document.addEventListener('lms:routechange', e => { close(); observe(); const c = document.getElementById('content'); if (c) enhanceSelects(c); syncKey(e.detail.path); });

  return { norm, hay, searchBox, searchSelect, attach, apply, bindBox, query, setQuery, syncKey, visible, enhanceSelects, placeholder };
})();

/* public API on UI */
UI.searchBox = SearchKit.searchBox;
UI.searchSelect = SearchKit.searchSelect;
UI.searchQuery = SearchKit.query;
