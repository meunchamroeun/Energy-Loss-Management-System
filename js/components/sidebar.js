'use strict';
/* ═══════════════════════════════════════════════════════════
   Sidebar — Menu OMMD › Loss Management (study section 4)
   ═══════════════════════════════════════════════════════════ */
const Sidebar = (() => {
  let _collapsed = false;
  let _open = new Set(Storage.get('nav_open') || []);

  const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    dashboard: `<svg ${S}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    setup:     `<svg ${S}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    meter:     `<svg ${S}><circle cx="12" cy="13" r="8"/><path d="M12 13l3.5-3.5"/><path d="M8 3h8"/></svg>`,
    gen:       `<svg ${S}><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    trn:       `<svg ${S}><line x1="12" y1="2" x2="12" y2="22"/><path d="M2 9l10-7 10 7"/><path d="M2 15l10 7 10-7"/><line x1="6" y1="6" x2="18" y2="6"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
    dst:       `<svg ${S}><path d="M2 9h20"/><path d="M6 9v7"/><path d="M12 9v7"/><path d="M18 9v7"/><path d="M3 16h6"/><path d="M9 16h6"/><path d="M15 16h6"/></svg>`,
    bal:       `<svg ${S}><path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/><path d="M8 21h8"/></svg>`,
    bill:      `<svg ${S}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    chevron:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
    caret:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  };

  /* Menu order follows the study table (section 4) */
  const NAV = [
    { id: 'setup', label: 'nav_setup', icon: 'setup', users: 'EDC‑ICT, Oone', items: [
      { label: 'pg_setup_network', route: '/setup/network' },
      { label: 'pg_setup_meters',  route: '/setup/meters' },
      { label: 'pg_setup_thresh',  route: '/setup/thresholds' },
      { label: 'pg_setup_audit',   route: '/setup/audit' },
    ]},
    { id: 'meter', label: 'nav_meter', icon: 'meter', items: [
      { label: 'pg_meter_hes',    route: '/meter/hes' },
      { label: 'pg_meter_manual', route: '/meter/manual' },
      { label: 'pg_meter_upload', route: '/meter/upload' },
      { label: 'pg_meter_status', route: '/meter/status' },
    ]},
    { id: 'gen', label: 'nav_gen', icon: 'gen', items: [
      { label: 'pg_gen_plants',  route: '/gen/plants' },
      { label: 'pg_gen_mb',      route: '/gen/main-backup', badge: () => DataService.mainBackup(DataService.getMonth()).filter(r => r.state === 'mb_state_open').length },
      { label: 'pg_gen_test',    route: '/gen/test-cod' },
      { label: 'pg_gen_formula', route: '/gen/formula' },
      { label: 'pg_gen_out',     route: '/gen/energy-out' },
    ]},
    { id: 'trn', label: 'nav_trn', icon: 'trn', items: [
      { label: 'pg_trn_gs',     route: '/trn/substations' },
      { label: 'pg_trn_loss',   route: '/trn/loss' },
      { label: 'pg_trn_src',    route: '/trn/sources' },
      { label: 'pg_trn_change', route: '/trn/changes' },
      { label: 'pg_trn_cutoff', route: '/trn/cutoff' },
      { label: 'pg_trn_sld',    route: '/trn/sld' },
      { label: 'pg_trn_report', route: '/trn/report' },
    ]},
    { id: 'dst', label: 'nav_dst', icon: 'dst', items: [
      { label: 'pg_dst_feeders',  route: '/dst/feeders' },
      { label: 'pg_dst_pairs',    route: '/dst/pairs' },
      { label: 'pg_dst_check',    route: '/dst/check' },
      { label: 'pg_dst_period',   route: '/dst/period' },
      { label: 'pg_dst_cabin',    route: '/dst/cabin' },
      { label: 'pg_dst_alerts',   route: '/dst/alerts' },
      { label: 'pg_dst_province', route: '/dst/province' },
    ]},
    { id: 'bal', label: 'nav_bal', icon: 'bal', items: [
      { label: 'nav_dashboard',  route: '/dashboard' },
      { label: 'pg_bal_levels',  route: '/bal/levels' },
      { label: 'pg_bal_tlntl',   route: '/bal/tl-ntl' },
      { label: 'pg_bal_confirm', route: '/bal/confirm' },
    ]},
    { id: 'bill', label: 'nav_bill', icon: 'bill', items: [
      { label: 'pg_bill_upload', route: '/bill/upload' },
      { label: 'pg_bill_links',  route: '/bill/links' },
    ]},
  ];

  function allItems() {
    return NAV.flatMap(g => g.items.map(it => Object.assign({ group: g.id, groupLabel: g.label }, it)));
  }
  function findItem(route) { return allItems().find(i => i.route === route); }
  function groupOf(route) { const it = findItem(route); return it ? it.group : null; }
  function groupItems(groupId) {
    const g = NAV.find(x => x.id === groupId);
    return g ? g.items.map(it => ({ route: it.route, label: i18n.t(it.label), badge: it.badge ? it.badge() : 0 })) : [];
  }

  function render() {
    const $sb = document.getElementById('sidebar');
    if (!$sb) return;
    if (Storage.get('sidebar_collapsed')) { _collapsed = true; $sb.classList.add('collapsed'); }

    const cur = Router.current();
    const curGroup = groupOf(cur);
    if (curGroup) _open.add(curGroup);

    const groups = NAV.map(g => {
      const open = _open.has(g.id);
      const items = g.items.map(it => {
        const b = it.badge ? it.badge() : 0;
        return `<div class="nav-item nav-sub" data-route="${it.route}" title="${UI.esc(i18n.t(it.label))}">
          <span class="nav-item-label">${i18n.t(it.label)}</span>${b ? `<span class="nav-item-badge badge-warn">${b}</span>` : ''}
        </div>`;
      }).join('');
      return `<div class="nav-group nav-fold${open ? ' open' : ''}${g.id === curGroup ? ' has-active' : ''}" data-group="${g.id}">
        <div class="nav-item nav-head" data-toggle="${g.id}" title="${UI.esc(i18n.t(g.label))}">
          ${ICONS[g.icon]}<span class="nav-item-label">${i18n.t(g.label)}</span><span class="nav-caret">${ICONS.caret}</span>
        </div>
        <div class="nav-sub-list">${items}</div>
      </div>`;
    }).join('');

    $sb.innerHTML = `
      <div class="sidebar-header">
        <div class="sidebar-logo"><img src="assets/images/icon.png" alt="OMMD" class="sidebar-logo-img"></div>
        <div class="sidebar-app-name">
          <strong>${i18n.t('module_name')}</strong>
          <span>${i18n.t('module_sub')}</span>
        </div>
        <button class="sidebar-collapse-btn" id="sidebar-collapse-btn" title="Toggle sidebar">${ICONS.chevron}</button>
      </div>
      <nav class="sidebar-nav" id="sidebar-nav">
        <div class="nav-group-label">${i18n.t('ommd')} › ${i18n.t('module_name')}</div>
        <div class="nav-item" data-route="/dashboard" title="${i18n.t('nav_dashboard')}">
          ${ICONS.dashboard}<span class="nav-item-label">${i18n.t('nav_dashboard')}</span>
        </div>
        ${groups}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-prototype-badge">${i18n.t('prototype_badge')}</div>
        <div class="sidebar-version"><span>v0.1 · 2 Dec 2026</span><span class="sidebar-confidential">${i18n.t('sample_data')}</span></div>
      </div>`;

    $sb.querySelector('#sidebar-collapse-btn').addEventListener('click', toggleCollapse);
    $sb.querySelectorAll('.nav-item[data-route]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.route)));
    $sb.querySelectorAll('[data-toggle]').forEach(el => el.addEventListener('click', () => {
      const id = el.dataset.toggle;
      if (_collapsed) { Router.go(NAV.find(g => g.id === id).items[0].route); return; }
      const $g = el.parentElement;
      $g.classList.toggle('open');
      if ($g.classList.contains('open')) _open.add(id); else _open.delete(id);
      Storage.set('nav_open', [..._open]);
    }));
    setActive(cur);
  }

  function toggleCollapse() {
    const $sb = document.getElementById('sidebar');
    _collapsed = !_collapsed;
    $sb.classList.toggle('collapsed', _collapsed);
    Storage.set('sidebar_collapsed', _collapsed);
  }
  function openMobile() {
    document.getElementById('sidebar').classList.add('mobile-open');
    document.getElementById('sidebar-overlay').classList.add('visible');
  }
  function closeMobile() {
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-overlay').classList.remove('visible');
  }

  function setActive(route) {
    const g = groupOf(route);
    document.querySelectorAll('#sidebar .nav-item[data-route]').forEach(el => el.classList.toggle('active', el.dataset.route === route));
    document.querySelectorAll('#sidebar .nav-fold').forEach(el => {
      el.classList.toggle('has-active', el.dataset.group === g);
      if (el.dataset.group === g && !el.classList.contains('open')) { el.classList.add('open'); _open.add(g); }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const $o = document.getElementById('sidebar-overlay');
    if ($o) $o.addEventListener('click', closeMobile);
  });

  return { render, toggleCollapse, openMobile, closeMobile, setActive, findItem, groupOf, groupItems, allItems, NAV };
})();
