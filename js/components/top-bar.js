'use strict';
/* ═══════════════════════════════════════════════════════════
   TopBar — as in the sample: breadcrumb OMMD / group / page with
   the page title; language dropdown, What's New, theme, bell with a
   red dot, avatar with initials and the user menu.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  wn_title:   { en: "What's New",                          km: 'អ្វីដែលថ្មី' },
  wn_new:     { en: 'New',                                  km: 'ថ្មី' },
  wn_improved:{ en: 'Improved',                             km: 'កែលម្អ' },
  wn_1:       { en: 'Layout and icons of the sample prototype: flat menu, filter bar, KPI rings, ranking and attention panels', km: 'ប្លង់ និង icon ដូច Prototype គំរូ៖ Menu តែមួយកម្រិត របារច្រោះ KPI មានរង្វង់ ចំណាត់ថ្នាក់ និងផ្ទាំងត្រូវយកចិត្តទុកដាក់' },
  wn_2:       { en: 'Network tree GS → Feeder → Cabin → customers', km: 'មែកធាងបណ្តាញ GS → Feeder → កាប៊ីន → អតិថិជន' },
  wn_3:       { en: 'System configuration hub: network, meters, thresholds, users & roles, audit log', km: 'ទំព័រការកំណត់ប្រព័ន្ធ៖ បណ្តាញ នាឡិកាស្ទង់ កម្រិតជូនដំណឹង អ្នកប្រើ និងតួនាទី Audit log' },
  wn_4:       { en: 'Rights from Users & roles apply to menus and buttons', km: 'សិទ្ធិពី អ្នកប្រើ និងតួនាទី អនុវត្តលើ Menu និងប៊ូតុង' },
  wn_5:       { en: 'Energy balance: five levels, TL and NTL', km: 'តុល្យភាពថាមពល៖ ៥ កម្រិត TL និង NTL' },
  wn_6:       { en: 'Setup, meter data and billing data pages', km: 'ទំព័រ ការកំណត់ ទិន្នន័យនាឡិកាស្ទង់ និងទិន្នន័យ Billing' },
});

const TopBar = (() => {
  const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    sun:      `<svg ${S}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    moon:     `<svg ${S}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    bell:     `<svg ${S}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    chevdown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
    menu:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    logout:   `<svg ${S}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    x:        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    check:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    help:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;flex-shrink:0"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    star:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;flex-shrink:0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  };

  const WHATS_NEW = [
    { version: 'v2.0', date: { en: 'Dec 2026', km: 'ធ្នូ ២០២៦' }, items: [['new', 'wn_1'], ['new', 'wn_2'], ['new', 'wn_3'], ['improved', 'wn_4']] },
    { version: 'v1.9', date: { en: 'Dec 2026', km: 'ធ្នូ ២០២៦' }, items: [['new', 'wn_5'], ['new', 'wn_6']] },
  ];

  let _bound = false;

  function render() {
    const $bar = document.getElementById('top-bar');
    if (!$bar) return;
    const user = AuthService.getUser();
    const alertCount = AlertService.openCount(DataService.getMonth());
    const km = i18n.getLang() === 'km';
    $bar.innerHTML = `
      <button class="topbar-hamburger" id="topbar-hamburger" title="Menu">${ICONS.menu}</button>
      <div class="topbar-breadcrumb" id="topbar-breadcrumb">
        <div class="topbar-breadcrumb-path"></div>
        <div class="topbar-title"></div>
      </div>
      <div class="topbar-actions">
        <button class="topbar-lang" id="topbar-lang-btn" title="ខ្មែរ / English">
          <span class="topbar-lang-icon">${km ? 'ក' : 'Aa'}</span>
          <span>${km ? 'ខ្មែរ' : 'English'}</span>
          ${ICONS.chevdown}
        </button>
        <button class="topbar-whats-new" id="topbar-whats-new-btn" title="${i18n.t('wn_title')}">${ICONS.help}<span>${i18n.t('wn_title')}</span></button>
        <button class="topbar-btn" id="topbar-theme-btn" title="Light / Dark">${ThemeService.isDark() ? ICONS.sun : ICONS.moon}</button>
        <button class="topbar-btn" id="topbar-bell-btn" title="${i18n.t('nv_alerts')}">${ICONS.bell}${alertCount > 0 ? `<span class="tb-count">${alertCount > 99 ? '99+' : alertCount}</span>` : ''}</button>
        <div class="topbar-avatar" id="topbar-avatar" title="${user ? UI.esc(user.name) : ''}">${user ? UI.esc(user.initials) : 'U'}</div>
      </div>`;

    $bar.querySelector('#topbar-hamburger').onclick = () => Sidebar.openMobile();
    $bar.querySelector('#topbar-lang-btn').onclick = e => { e.stopPropagation(); _toggleLang(); };
    $bar.querySelector('#topbar-whats-new-btn').onclick = e => { e.stopPropagation(); _openWhatsNew(); };
    $bar.querySelector('#topbar-theme-btn').onclick = () => { ThemeService.toggle(); render(); update(Router.current()); };
    $bar.querySelector('#topbar-bell-btn').onclick = e => { e.stopPropagation(); _bell(); };
    $bar.querySelector('#topbar-avatar').onclick = e => { e.stopPropagation(); _toggleUser(); };
    if (!_bound) {
      _bound = true;
      document.addEventListener('click', e => {
        if (!e.target.closest('.lang-dropdown') && !e.target.closest('#topbar-lang-btn')) _close('lang-dropdown');
        if (!e.target.closest('.user-dropdown') && !e.target.closest('#topbar-avatar')) _close('user-dropdown');
        if (!e.target.closest('.tb-pop') && !e.target.closest('#topbar-bell-btn')) _close('tb-bell-pop');
      });
    }
    update(Router.current());
  }

  function _close(id) { const el = document.getElementById(id); if (el) el.remove(); }

  /* ── Language dropdown ── */
  function _toggleLang() {
    if (document.getElementById('lang-dropdown')) { _close('lang-dropdown'); return; }
    const btn = document.getElementById('topbar-lang-btn');
    const r = btn.getBoundingClientRect();
    const cur = i18n.getLang();
    const div = document.createElement('div');
    div.className = 'lang-dropdown';
    div.id = 'lang-dropdown';
    div.style.cssText = `top:${r.bottom + 6}px;left:${r.left}px;min-width:${r.width}px`;
    div.innerHTML = [{ lang: 'en', icon: 'Aa', label: 'English' }, { lang: 'km', icon: 'ក', label: 'ខ្មែរ' }].map(o => `
      <div class="lang-option${cur === o.lang ? ' active' : ''}" data-lang="${o.lang}">
        <span class="lang-option-icon">${o.icon}</span>
        <span class="lang-option-label">${o.label}</span>
        ${cur === o.lang ? `<span class="lang-option-check">${ICONS.check}</span>` : ''}
      </div>`).join('');
    document.body.appendChild(div);
    div.querySelectorAll('.lang-option').forEach(o => o.onclick = () => { _close('lang-dropdown'); if (o.dataset.lang !== i18n.getLang()) i18n.setLang(o.dataset.lang); });
  }

  /* ── What's New panel ── */
  function _openWhatsNew() {
    const close = () => { _close('whats-new-panel'); _close('whats-new-backdrop'); };
    const bd = document.createElement('div');
    bd.className = 'settings-backdrop'; bd.id = 'whats-new-backdrop'; bd.onclick = close;
    document.body.appendChild(bd);
    const km = i18n.getLang() === 'km';
    const p = document.createElement('div');
    p.className = 'whats-new-panel'; p.id = 'whats-new-panel';
    p.innerHTML = `
      <div class="settings-panel-header">
        <h3 style="display:flex;align-items:center;gap:8px;">${ICONS.star}${i18n.t('wn_title')}</h3>
        <button class="settings-close-btn" id="wnp-close">${ICONS.x}</button>
      </div>
      <div class="settings-body">
        ${WHATS_NEW.map(rel => `
          <div class="wnp-release">
            <div class="wnp-release-header"><span class="wnp-version">${rel.version}</span><span class="wnp-date">${km ? rel.date.km : rel.date.en}</span></div>
            <ul class="wnp-list">${rel.items.map(([tag, key]) => `<li class="wnp-item"><span class="wnp-tag wnp-tag-${tag}">${i18n.t('wn_' + tag)}</span><span>${i18n.t(key)}</span></li>`).join('')}</ul>
          </div>`).join('')}
      </div>`;
    document.body.appendChild(p);
    p.querySelector('#wnp-close').onclick = close;
  }

  /* ── Bell: the open alerts the user may see, largest kWh first, and a link to Monitoring › Alerts ── */
  function _bell() {
    if (document.getElementById('tb-bell-pop')) { _close('tb-bell-pop'); return; }
    const btn = document.getElementById('topbar-bell-btn');
    const r = btn.getBoundingClientRect();
    const open = AlertService.list(DataService.getMonth()).filter(a => a.state !== 'closed');
    const list = open.slice(0, 6);
    const div = document.createElement('div');
    div.className = 'tb-pop'; div.id = 'tb-bell-pop';
    div.style.cssText = `position:fixed;top:${r.bottom + 6}px;right:${Math.max(8, window.innerWidth - r.right)}px;`;
    div.innerHTML = `<div class="tb-pop-head">${i18n.t('dash_top_alerts')} · ${open.length}</div>` + (list.length ? list.map(a => `
      <div class="tb-alert" data-go-alerts>
        ${UI.deptChip(a.dept)}
        <div class="tb-alert-body"><div class="tb-alert-where">${UI.esc((a.province ? i18n.t('pv_' + a.province) + ' · ' : '') + a.where)}</div>
          <div class="tb-alert-type">${i18n.t(a.type)}${a.example ? ' · ' + i18n.t('al_example') : ''} · ${i18n.t('al_st_' + a.state)} · ${UI.monthLabel(a.month)}</div></div>
        <div class="tb-alert-kwh">${a.kwh === null ? UI.noData() : UI.num(a.kwh) + ' ' + (a.unit || 'kWh')}</div>
      </div>`).join('') : `<div class="tb-alert"><span class="muted-sm">${i18n.L('គ្មានការជូនដំណឹងនៅបើក', 'No open alerts')}</span></div>`) +
      (Access.canRoute('/dst/alerts') ? `<button type="button" class="tb-pop-all" data-go-alerts>${i18n.t('nv_alerts')} ${UI.icon('arrow-right')}</button>` : '');
    document.body.appendChild(div);
    div.querySelectorAll('[data-go-alerts]').forEach(el => el.onclick = () => { if (!Access.canRoute('/dst/alerts')) return; _close('tb-bell-pop'); Router.go('/dst/alerts'); });
  }

  /* ── User menu ── */
  function _toggleUser() {
    if (document.getElementById('user-dropdown')) { _close('user-dropdown'); return; }
    const user = AuthService.getUser();
    const me = Access.me();
    const div = document.createElement('div');
    div.className = 'user-dropdown'; div.id = 'user-dropdown';
    div.innerHTML = `
      <div class="user-dropdown-profile">
        <div class="user-dropdown-avatar">${user ? UI.esc(user.initials) : 'U'}</div>
        <div class="user-dropdown-info">
          <div class="user-dropdown-name">${user ? UI.esc(user.name) : ''}</div>
          <div class="user-dropdown-email">OMMD · ${user ? UI.esc(user.username) : ''}</div>
          <span class="user-dropdown-role">${user ? i18n.t(user.role) : ''}${me && me.admin ? ' · ' + i18n.t('ommd_admin') : ''}</span>
        </div>
      </div>
      ${Access.canRoute('/setup') ? `<div class="user-dropdown-divider"></div>
      <div class="user-dropdown-item" id="dd-sysconfig">${Sidebar.ICONS.settings}<span>${i18n.t('nv_config')}</span></div>` : ''}
      <div class="user-dropdown-divider"></div>
      <div class="user-dropdown-item signout" id="dd-logout">${ICONS.logout}<span>${i18n.t('logout')}</span></div>`;
    document.body.appendChild(div);
    const sc = div.querySelector('#dd-sysconfig');
    if (sc) sc.onclick = () => { _close('user-dropdown'); Router.go('/setup'); };
    div.querySelector('#dd-logout').onclick = () => { _close('user-dropdown'); Modal.confirm({
      title: i18n.t('logout'), message: i18n.t('logout_confirm'), confirmText: i18n.t('logout'), confirmClass: 'btn-primary',
      onConfirm: () => { AuthService.logout(); Router.go('/login'); },
    }); };
  }

  /* ── Breadcrumb OMMD / group / page, title under it ── */
  function update(path) {
    const $bc = document.getElementById('topbar-breadcrumb');
    if (!$bc) return;
    const it = Sidebar.navItemFor(path);
    const pg = Sidebar.findItem(path);
    const parts = ['OMMD'];
    if (it) {
      parts.push(i18n.t(it.group));
      /* a menu item named like its group (Reports / Reports) shows its sub-heading instead */
      const sub = (Sidebar.PAGES.find(p => p.route === path) || {}).sub;
      const label = i18n.t(it.label) === i18n.t(it.group) && sub ? i18n.t(sub) : i18n.t(it.label);
      if (label !== parts[parts.length - 1]) parts.push(label);
    }
    $bc.querySelector('.topbar-breadcrumb-path').innerHTML = parts.map((p, i) => `<span>${p}</span>${i < parts.length - 1 ? '<span class="topbar-breadcrumb-sep">/</span>' : ''}`).join('');
    $bc.querySelector('.topbar-title').textContent = pg ? i18n.t(pg.label) : '';
  }

  return { render, update };
})();
