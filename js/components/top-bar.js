'use strict';
/* ═══════════════════════════════════════════════════════════
   TopBar — OMMD header: brand, breadcrumb, KH/EN, theme,
   alerts and user menu. ELMS sits under OMMD › Loss Management.
   ═══════════════════════════════════════════════════════════ */
const TopBar = (() => {
  const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    sun:    `<svg ${S}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    moon:   `<svg ${S}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    bell:   `<svg ${S}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    menu:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    logout: `<svg ${S}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    grid:   `<svg ${S}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  };

  let _openMenu = null;

  function render() {
    const $bar = document.getElementById('top-bar');
    if (!$bar) return;
    const user = AuthService.getUser();
    const n = DataService.alertCount();

    $bar.innerHTML = `
      <button class="topbar-hamburger" id="tb-ham" title="Menu">${ICONS.menu}</button>
      <div class="ommd-brand" title="OMMD">
        <span class="ommd-logo">OMMD</span>
        <span class="ommd-menu-chip">${ICONS.grid}<span>Menu</span></span>
      </div>
      <div class="topbar-breadcrumb">
        <div class="topbar-breadcrumb-path" id="tb-path"></div>
        <div class="topbar-title" id="tb-title"></div>
      </div>
      <div class="topbar-actions">
        <button class="topbar-lang" id="tb-lang" title="ខ្មែរ / English">
          <span class="topbar-lang-icon">${i18n.isKhmer() ? 'ក' : 'Aa'}</span>
          <span>${i18n.isKhmer() ? 'ខ្មែរ' : 'English'}</span>
          <span class="lang-switch-to">→ ${i18n.isKhmer() ? 'EN' : 'ខ្មែរ'}</span>
        </button>
        <button class="topbar-btn" id="tb-theme" title="Light / Dark">${ThemeService.isDark() ? ICONS.sun : ICONS.moon}</button>
        <div class="tb-pop-wrap">
          <button class="topbar-btn" id="tb-bell" title="${i18n.t('alerts')}">${ICONS.bell}${n ? `<span class="tb-count">${n}</span>` : ''}</button>
          <div class="tb-pop hidden" id="tb-bell-pop"></div>
        </div>
        <div class="tb-pop-wrap">
          <div class="topbar-avatar" id="tb-avatar" title="${user ? UI.esc(user.name) : ''}">${user ? UI.esc(user.initials) : 'U'}</div>
          <div class="tb-pop tb-user hidden" id="tb-user-pop">
            <div class="user-dropdown-profile">
              <div class="user-dropdown-avatar">${user ? UI.esc(user.initials) : 'U'}</div>
              <div class="user-dropdown-info">
                <div class="user-dropdown-name">${user ? UI.esc(user.name) : ''}</div>
                <div class="user-dropdown-email">${user ? i18n.t(user.role) : ''} · OMMD</div>
              </div>
            </div>
            <div class="user-dropdown-divider"></div>
            <div class="user-dropdown-item signout" id="tb-logout">${ICONS.logout}<span>${i18n.t('logout')}</span></div>
          </div>
        </div>
      </div>`;

    $bar.querySelector('#tb-ham').onclick = () => Sidebar.openMobile();
    $bar.querySelector('#tb-lang').onclick = () => i18n.toggle();
    $bar.querySelector('#tb-theme').onclick = () => { ThemeService.toggle(); render(); update(Router.current()); };
    $bar.querySelector('#tb-bell').onclick = e => { e.stopPropagation(); _toggle('tb-bell-pop', _fillBell); };
    $bar.querySelector('#tb-avatar').onclick = e => { e.stopPropagation(); _toggle('tb-user-pop'); };
    $bar.querySelector('#tb-logout').onclick = () => Modal.confirm({
      title: i18n.t('logout'), message: i18n.t('logout_confirm'), confirmText: i18n.t('logout'), confirmClass: 'btn-primary',
      onConfirm: () => { AuthService.logout(); Router.go('/login'); },
    });
  }

  function _toggle(id, fill) {
    const $p = document.getElementById(id);
    const willOpen = $p.classList.contains('hidden');
    document.querySelectorAll('.tb-pop').forEach(x => x.classList.add('hidden'));
    if (willOpen) { if (fill) fill($p); $p.classList.remove('hidden'); _openMenu = id; } else _openMenu = null;
  }

  function _fillBell($p) {
    const m = DataService.getMonth();
    const list = DataService.alerts(m).slice(0, 6);
    $p.innerHTML = `<div class="tb-pop-head">${i18n.t('dash_top_alerts')}</div>` + list.map(a => `
      <div class="tb-alert">
        ${UI.deptChip(a.dept)}
        <div class="tb-alert-body"><div class="tb-alert-where">${UI.esc(a.where)}</div>
          <div class="tb-alert-type">${i18n.L(a.type_km, a.type_en)} · ${UI.monthLabel(a.month)}</div></div>
        <div class="tb-alert-kwh">${a.kwh === null ? UI.noData() : UI.num(a.kwh) + ' kWh'}</div>
      </div>`).join('');
  }

  document.addEventListener('click', () => {
    if (_openMenu) { document.querySelectorAll('.tb-pop').forEach(x => x.classList.add('hidden')); _openMenu = null; }
  });

  function update(path) {
    const $path = document.getElementById('tb-path'), $title = document.getElementById('tb-title');
    if (!$path) return;
    const item = Sidebar.findItem(path);
    const parts = [i18n.t('ommd'), i18n.t('module_name')];
    let title = i18n.t('nav_dashboard');
    if (path === '/dashboard') { parts.push(i18n.t('nav_bal')); }
    else if (item) { parts.push(i18n.t(item.groupLabel)); title = i18n.t(item.label); }
    $path.innerHTML = parts.map(p => `<span>${p}</span>`).join('<span class="topbar-breadcrumb-sep">›</span>');
    $title.textContent = title;
  }

  return { render, update };
})();
