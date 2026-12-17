'use strict';
/* ═══════════════════════════════════════════════════════════
   Access — applies Setup › Users & roles to the UI.
   View    : which menus and pages a role can open (sidebar, tabs, URL guard)
   Enter   : add / save / record / correct / upload / send buttons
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
  let _as = null;   /* withUser: read the rights of another account (Knowledge Base role table) */
  function withUser(user, fn) { const p = _as; _as = user; try { return fn(); } finally { _as = p; } }
  function me() {
    if (_as) return _as;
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
  const DST_BILL = ['role_dst', 'role_loss'];
  /* Oone Billing Demo sync: the Distribution Dept and administrators; the Loss Office views only */
  function canSyncDstBilling() {
    if (isAdmin()) return true;
    const r = role();
    return !!(r && r.view && r.role === 'role_dst');
  }
  function canMenu(menu) {
    if (isAdmin()) return true;
    const r = role();
    if (!r || !r.view) return false;
    if (menu === 'dst_bill') return DST_BILL.includes(r.role);   /* Oone Billing Demo */
    if (menu === 'setup' && r.thresh && (SetupData.RIGHTS.thresh[r.role] || []).length) return true;
    if (menu === 'setup' && (r.setupPages || []).length) return true;
    return r.menus.includes(menu);
  }
  function canRoute(path) {
    if (!path || path === '/login') return true;
    if (path === '/knowledge') return !!me();   /* every role, viewer included */
    if (isAdmin()) return true;
    const r = role();
    if (!r || !r.view) return false;
    if (path === '/dashboard') return r.menus.includes('bal');
    /* Oone Billing Demo (read only): the Distribution Dept and its Loss Office; every other role is denied, sidebar and URL */
    if (path.startsWith('/dst/billing/') || path.startsWith('/dst/loss/')) return DST_BILL.includes(r.role) && !!Sidebar.findItem(path);
    if (path === '/dst/alerts') return AlertService.depts().length > 0;
    /* site inspections: the Distribution Dept, the Loss Management Office and the provinces (their own unit only, see DstMaster.canInspect) */
    if (path === '/dst/inspect' && ['role_dst', 'role_prov', 'role_loss', 'role_mgmt'].includes(r.role)) return true;   /* each role sees its own department's alerts */
    if (path === '/trn/report') return reportViews().length > 0;
    if (['/report/gen-monthly', '/report/gen-dispatch', '/report/gen-fuel', '/report/gen-meters', '/report/gen-register'].includes(path)) return reportViews().includes('gen');
    if (['/report/trn-monthly', '/report/trn-cover', '/report/trn-graph', '/report/trn-compare', '/report/trn-border', '/report/trn-aux', '/report/trn-concept', '/report/trn-src', '/report/trn-gs', '/report/trn-lines', '/report/trn-busbar', '/report/trn-system', '/report/trn-readings', '/report/trn-meters', '/report/trn-register'].includes(path)) return reportViews().includes('trn');
    if (['/report/dst-lbp', '/report/dst-edc', '/report/dst-pp', '/report/dst-p15', '/report/dst-trend', '/report/dst-cabin', '/report/dst-inspect'].includes(path)) return reportViews().includes('dst');
    if (path === '/setup/formulas') return formulaViews().length > 0;
    /* Registers and tariff tables: the Generation Dept (edits); administrators */
    if (path === '/setup/registers' || path === '/setup/tariffs') return r.role === 'role_gen' || (path === '/setup/registers' && r.role === 'role_trn');   /* Transmission meters use the same register codes (view) */
    if (path === '/setup/plans' && r.role === 'role_gen') return false;
    /* Generation also sees its own audit log */
    if (path === '/setup/audit' && (r.role === 'role_gen' || r.role === 'role_trn')) return true;   /* Generation keeps its plan on each plant (annual kWh) */
    if (path === '/setup/plans') return ['/setup/network', '/setup/meters', '/setup/thresholds', '/setup/users', '/setup/audit'].some(canRoute);
    if (path === '/gen/formula') return canRoute('/setup/formulas');   /* old link, opens /setup/formulas */
    if (path === '/gen/test-cod') return canRoute('/gen/plants');      /* old link: status by date and tests are in the Plants tab */
    if (path === '/setup/thresholds' && r.thresh && (SetupData.RIGHTS.thresh[r.role] || []).length) return true;
    if ((r.setupPages || []).includes(path)) return true;
    /* the configuration hub opens when at least one of its pages opens */
    if (path === '/setup') return ['/setup/network', '/setup/meters', '/setup/formulas', '/setup/plans', '/setup/registers', '/setup/tariffs', '/setup/thresholds', '/setup/users', '/setup/audit'].some(canRoute);
    /* Transmission: no Billing upload, no all-department balance pages (its own dashboard stays);
       its readings are entered by hand, so no HES pages either */
    if (r.role === 'role_trn' && ['/meter/upload', '/meter/hes', '/meter/status', '/bal/levels', '/bal/tl-ntl'].includes(path)) return false;
    /* Distribution: its documents give the LBP letter, the cabin-loss report of EDC-ICT and the inspection letters;
       the pilot feeder pages, the network tree, HES readings and the Billing upload have no data from them (minutes 19-11-2026) */
    if (r.role === 'role_dst' && ['/dst/feeders', '/dst/pairs', '/dst/check', '/dst/period', '/network/hierarchy', '/meter/hes', '/meter/manual', '/meter/upload', '/meter/status', '/bill/upload', '/bill/links'].includes(path)) return false;
    /* Generation: its 324 meters are read by hand (minutes 16-11-2026: no network at the plants, no HES);
       the HES, meter-status and customer-consumption upload pages carry Distribution pilot data, not its own */
    if (r.role === 'role_gen' && ['/meter/hes', '/meter/upload', '/meter/status'].includes(path)) return false;
    const g = Sidebar.groupOf(path);
    if (!g || !r.menus.includes(g)) return false;
    if (r.pages && g === 'dst' && !r.pages.includes(path)) return false;
    return true;
  }

  /* Enter, thresh on a menu or department */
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
  function alertVisible(a) { return AlertService.visible(a); }

  /* Loss Reports views: a department sees its own view plus All levels;
     management, the loss office and administrators see every view */
  function reportViews() {
    if (isAdmin()) return ['gen', 'trn', 'dst', 'all'];
    const r = role();
    if (!r) return [];
    if (['role_mgmt', 'role_ict'].includes(r.role)) return ['gen', 'trn', 'dst', 'all'];
    const own = { role_gen: 'gen', role_trn: 'trn', role_dst: 'dst', role_loss: 'dst' }[r.role];   /* the Loss Office is part of Distribution */
    if (own === 'trn' || own === 'dst') return [own];   /* Transmission, Distribution and the Loss Office: their own report only, no all-level summary */
    return own ? [own, 'all'] : [];
  }

  /* Formulas (System Configuration): the Generation and Transmission departments see
     their own view; others who can open System Configuration see both, read only.
     Edit: the department itself, the loss office (analyst) and administrators. */
  function formulaViews() {
    if (isAdmin()) return ['gen', 'trn', 'dst'];
    const r = role();
    if (!r || !r.view) return [];
    if (r.role === 'role_gen') return ['gen'];
    if (r.role === 'role_trn') return ['trn'];
    if (r.role === 'role_dst') return ['dst'];   /* Distribution: its own loss formulas (LBP, EDC Check), read only */
    if (r.role === 'role_loss') return ['dst'];   /* the Loss Office is part of the Distribution Dept */
    const cfg = ['/setup/network', '/setup/meters', '/setup/thresholds', '/setup/users', '/setup/audit'].some(canRoute);
    return cfg ? ['gen', 'trn', 'dst'] : [];
  }
  /* Plans: Distribution plans by the Distribution Dept, the Generation plan by the Generation Dept; administrators both */
  function canEditPlan(view) {
    if (isAdmin()) return true;
    const r = role();
    return !!r && ((view === 'dst' && r.role === 'role_dst') || (view === 'gen' && r.role === 'role_gen') || (view === 'trn' && r.role === 'role_trn'));
  }
  function canEditFormula(view) {
    if (view === 'dst') return false;   /* Distribution formulas come from the documents (LBP, EDC Check): not edited in ELMS */
    if (isAdmin()) return true;
    const r = role();
    if (!r) return false;
    return (view === 'gen' && r.role === 'role_gen') || (view === 'trn' && r.role === 'role_trn');
  }

  /* First page after login: a department opens on its own work */
  const DEPT_HOME = { role_gen: '/gen/plants', role_trn: '/dashboard', role_dst: '/dashboard', role_prov: '/dst/alerts' };
  function home() {
    const r = role();
    if (r && !isAdmin() && DEPT_HOME[r.role] && canRoute(DEPT_HOME[r.role])) return DEPT_HOME[r.role];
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

  return { me, isAdmin, role, canMenu, canRoute, canSyncDstBilling, can, province, provinceInfo, alertVisible, home, withUser, reportViews, formulaViews, canEditFormula, canEditPlan, apply, DeniedScreen };
})();
