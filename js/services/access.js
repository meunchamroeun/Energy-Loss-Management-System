'use strict';
/* ═══════════════════════════════════════════════════════════
   Access — applies Setup › Users & roles to the UI.
   View    : which menus and pages a role can open (sidebar, tabs, URL guard)
   Enter   : add / save / record / correct / upload / send buttons
   Confirm : monthly confirmation and change requests
   Thresh  : alert thresholds of the role's own department
   The OMMD administrator account has every right.
   A provincial role sees only its own province (unit of the user).
   Rights are read on every call, so a change in Users & roles
   applies at once.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  deny_title: { en: 'You do not have access to this page', km: 'គ្មានសិទ្ធិចូលទំព័រនេះ' },
  deny_desc:  { en: 'Your role ({{role}}) cannot open this page. EDC‑ICT can change the rights in Setup › Users & roles.', km: 'តួនាទីរបស់អ្នក ({{role}}) មិនអាចបើកទំព័រនេះទេ។ EDC‑ICT អាចប្តូរសិទ្ធិនៅ ការកំណត់ › អ្នកប្រើ និងតួនាទី។' },
  deny_back:  { en: 'Back to Dashboard',                 km: 'ត្រឡប់ទៅ Dashboard' },
  deny_home:  { en: 'Back to my first page',             km: 'ត្រឡប់ទៅទំព័រដើមរបស់ខ្ញុំ' },
  ommd_admin: { en: 'OMMD administrator',                km: 'អ្នកគ្រប់គ្រង OMMD' },
});

const Access = (() => {
  function me() {
    const u = AuthService.getUser();
    if (!u) return null;
    return SetupData.users().find(x => x.login === u.username) || null;
  }
  function isAdmin() { const u = me(); return !!(u && u.admin); }
  function role() {
    const u = me();
    return u ? SetupData.roles().find(r => r.role === u.role) || null : null;
  }

  /* View */
  function canMenu(menu) {
    if (isAdmin()) return true;
    const r = role();
    if (!r || !r.view) return false;
    if (menu === 'setup' && r.thresh && (SetupData.RIGHTS.thresh[r.role] || []).length) return true;
    if (menu === 'setup' && (r.setupPages || []).length) return true;
    return r.menus.includes(menu);
  }
  function canRoute(path) {
    if (!path || path === '/login') return true;
    if (isAdmin()) return true;
    const r = role();
    if (!r || !r.view) return false;
    if (path === '/dashboard') return r.menus.includes('bal');
    if (path === '/setup/thresholds' && r.thresh && (SetupData.RIGHTS.thresh[r.role] || []).length) return true;
    if ((r.setupPages || []).includes(path)) return true;
    /* the configuration hub opens when at least one of its pages opens */
    if (path === '/setup') return ['/setup/network', '/setup/meters', '/setup/thresholds', '/setup/users', '/setup/audit'].some(canRoute);
    const g = Sidebar.groupOf(path);
    if (!g || !r.menus.includes(g)) return false;
    if (r.pages && g === 'dst' && !r.pages.includes(path)) return false;
    return true;
  }

  /* Enter, confirm, thresh on a menu or department */
  function can(perm, menu) {
    if (isAdmin()) return true;
    const r = role();
    if (!r || !r.view || !r[perm]) return false;
    return ((SetupData.RIGHTS[perm] || {})[r.role] || []).includes(menu);
  }

  /* Own province for a provincial role (alert key, e.g. 'sr'), otherwise null */
  function province() {
    if (isAdmin()) return null;
    const r = role(), u = me();
    return r && r.own && u && u.unit && u.unit !== 'HQ' ? u.unit.toLowerCase() : null;
  }
  function provinceInfo() {
    const p = province();
    return p ? SetupData.units().find(x => x.ab.toLowerCase() === p) || null : null;
  }

  /* Alerts the user may see (top bar, dashboard) */
  function alertVisible(a) {
    if (!canMenu(a.dept)) return false;
    const p = province();
    return !p || a.province === p;
  }

  function home() {
    if (canRoute('/dashboard')) return '/dashboard';
    const it = Sidebar.allItems().find(i => canRoute(i.route));
    return it ? it.route : '/dashboard';
  }

  /* After a page is drawn: remove edit controls the role may not use.
     data-need="perm:menu"; inputs and toggles are disabled, other elements removed.
     Links to other pages (data-go) are removed when the page cannot be opened. */
  function apply(root) {
    if (!root) return;
    root.querySelectorAll('[data-need]').forEach(el => {
      const [p, m] = el.dataset.need.split(':');
      if (can(p, m)) return;
      if (el.matches('input, select, textarea') || el.classList.contains('perm-tg')) { el.disabled = true; el.classList.add('is-locked'); }
      else el.remove();
    });
    root.querySelectorAll('[data-go]').forEach(el => { if (!canRoute(el.dataset.go)) el.remove(); });
  }

  const DeniedScreen = {
    mount(params, path) {
      const $c = document.getElementById('content');
      const r = role();
      const h = home();
      const item = Sidebar.findItem(path);
      $c.innerHTML = UI.pageHeader({ title: item ? i18n.t(item.label) : path, sub: item ? i18n.t(item.groupLabel) : '', month: false, bar: false, pill: ' ' }) +
        `<div class="card next-step deny-card">
          <div class="next-step-icon">${UI.icon('lock', { size: 40 })}</div>
          <div class="next-step-title">${i18n.t('deny_title')}</div>
          <div class="next-step-desc">${i18n.t('deny_desc', { role: r ? i18n.t(r.role) : '—' })}</div>
          <button class="btn btn-primary" id="deny-back">${h === '/dashboard' ? i18n.t('deny_back') : i18n.t('deny_home')}</button>
        </div>`;
      $c.querySelector('#deny-back').onclick = () => Router.go(home() === path ? '/dashboard' : home());
    },
    unmount() {},
  };

  return { me, isAdmin, role, canMenu, canRoute, can, province, provinceInfo, alertVisible, home, apply, DeniedScreen };
})();
