'use strict';
/* ═══════════════════════════════════════════════════════════
   App bootstrap — OMMD › Loss Management (ELMS) prototype
   ═══════════════════════════════════════════════════════════ */
(function init() {
  i18n.init();
  ThemeService.init();
  AuthService.init();
  SetupData.plans();   /* apply the plans saved in System Configuration › Plans */

  /* a stored session for an account no longer listed (or disabled) is closed */
  if (AuthService.isLoggedIn() && !(Access.me() && Access.me().active)) AuthService.logout();
  Router.setAuthCheck(() => AuthService.isLoggedIn());
  /* rights from Setup › Users & roles: guard each page, then strip controls the role may not use */
  Router.setGuard(path => Access.canRoute(path), Access.DeniedScreen, $c => {
    Access.apply($c);
    RecordDetails.attach($c);
  });

  const samplePeriod = screen => ({
    mount(params, path) {
      if (DataService.hasSampleMonth(DataService.getMonth())) {
        screen.mount(params, path);
        return;
      }
      const root = document.getElementById('content');
      const item = Sidebar.findItem(path);
      const message = i18n.L('គ្មានទិន្នន័យសម្រាប់ខែដែលបានជ្រើស', 'No data for the selected month');
      root.innerHTML = UI.pageHeader({ title: item ? i18n.t(item.label) : UI.titleFor(path), ytd: true }) +
        UI.card({ title: message, sub: UI.monthLabel(DataService.getMonth()), cls: 'period-empty' });
      UI.bindPage(root, { moduleTop: false, onExport() { Toast.show(message, 'info'); return true; } });
    },
    unmount() { screen.unmount?.(); },
  });

  Router.register('/login',     LoginScreen);
  Router.register('/dashboard', samplePeriod(DashboardScreen));

  /* Generation menu */
  ['/gen/plants', '/gen/annual-plan', '/gen/meters', '/gen/report', '/gen/main-backup', '/gen/test-cod']
    .forEach(r => Router.register(r, GenerationScreen));
  ['/gen/energy-out', '/gen/generated', '/gen/imports'].forEach(r => Router.register(r, samplePeriod(GenerationScreen)));

  /* Transmission menu: master data (sites, lines, meters) does not depend on the month */
  ['/trn/sites', '/trn/feeders', '/trn/lines', '/trn/meters'].forEach(r => Router.register(r, TransmissionScreen));
  Router.registerAlias('/trn/bays', '/trn/feeders');
  ['/trn/dashboard', '/trn/substations', '/trn/loss', '/trn/sources', '/trn/cutoff']
    .forEach(r => Router.register(r, samplePeriod(TransmissionScreen)));
  Router.registerAlias('/trn/sld', '/trn/cutoff');      /* «ប្លង់ខ្សែតែមួយ» hidden (2026-12-17); old links open the cut-off page */
  Router.registerAlias('/trn/changes', '/trn/loss');   /* «ការផ្លាស់ប្តូរបណ្តាញ» hidden (not in the Transmission documents); old links open Loss */

  /* Loss Reports: Generation | Transmission | Distribution | All levels */
  Router.register('/trn/report', samplePeriod(ReportsScreen));
  ['/report/gen-monthly', '/report/gen-dispatch', '/report/gen-fuel'].forEach(path => Router.register(path, GenReportSheetsScreen));   /* any month or year: the form shows what ELMS holds */
  Router.register('/report/gen-meters', GenReportSheetsScreen);
  Router.register('/report/gen-register', GenReportSheetsScreen);
  /* Transmission Department forms (TrnForms): the monthly loss report, one route per printed part */
  ['/report/trn-monthly', '/report/trn-cover', '/report/trn-graph', '/report/trn-compare', '/report/trn-border', '/report/trn-aux', '/report/trn-concept', '/report/trn-src', '/report/trn-gs', '/report/trn-lines', '/report/trn-busbar', '/report/trn-system', '/report/trn-readings'].forEach(r => Router.register(r, GenReportSheetsScreen));
  Router.register('/report/trn-meters', GenReportSheetsScreen);
  Router.register('/report/trn-register', GenReportSheetsScreen);
  ['/report/dst-lbp', '/report/dst-edc', '/report/dst-pp', '/report/dst-p15', '/report/dst-trend', '/report/dst-cabin', '/report/dst-inspect'].forEach(p => Router.register(p, GenReportSheetsScreen));

  /* Distribution menu */
  ['/dst/feeders', '/dst/pairs', '/dst/check', '/dst/period', '/dst/cabin', '/dst/province']
    .forEach(r => Router.register(r, samplePeriod(DistributionScreen)));

  /* Distribution master data and site inspections (DstMaster): not tied to the month */
  Sidebar.navItemFor('/dst/master').routes.forEach(r => Router.register(r, DstMasterScreen));
  Router.register('/dst/inspect', DstMasterScreen);
  Sidebar.navItemFor('/dst/loss/overview').routes.forEach(r => Router.register(r, DstLossScreen));

  /* Monitoring › Alerts: the alerts of all three departments (route kept) */
  Router.register('/dst/alerts', AlertsScreen);
  Router.register('/dst/lbp-entry', DstLbpEntryScreen);   /* Loss Office: monthly LBP input */
  /* Oone Billing Demo (read only, not tied to the month): Distribution Dept and Loss Office */
  Sidebar.NAV.find(g => g.group === 'grp_dst_bill').items.forEach(it => Router.register(it.route, DstBillingScreen));

  /* Energy balance menu (the Dashboard is its first page) */
  ['/bal/levels', '/bal/tl-ntl']
    .forEach(r => Router.register(r, samplePeriod(BalanceScreen)));

  /* Setup, Meter data and Billing data menus */
  Router.register('/network/hierarchy', samplePeriod(NetworkScreen));
  Router.register('/setup', SetupScreen);
  Router.register('/setup/formulas', SetupScreen);
  Router.register('/setup/plans', SetupScreen);
  Router.register('/setup/registers', SetupScreen);
  Router.register('/setup/tariffs', SetupScreen);
  Router.register('/knowledge', KnowledgeScreen);
  /* old link: Generation › Formula now lives in System Configuration › Formulas */
  Router.register('/gen/formula', { mount() {
    SetupScreen.formulaView('gen');
    setTimeout(() => { window.history.replaceState(null, '', '#/setup/formulas'); Router.go('/setup/formulas'); }, 0);
  }, unmount() {} });
  ['/setup/network', '/setup/meters', '/setup/thresholds', '/setup/users', '/setup/audit'].forEach(r => Router.register(r, SetupScreen));
  ['/meter/hes', '/meter/status'].forEach(r => Router.register(r, samplePeriod(MeterScreen)));
  ['/meter/manual', '/meter/upload'].forEach(r => Router.register(r, MeterScreen));
  ['/bill/upload', '/bill/links'].forEach(r => Router.register(r, BillingScreen));

  /* Pages of other menus show "built in the next step" until added */
  Router.setFallback(UI.NextStepScreen);

  /* Demo preview of the Generation update (Netlify deploy preview): open signed in as the Generation Dept.
     Only on deploy-preview hosts and only when nobody is signed in; the main site keeps its login page. */
  if (!AuthService.isLoggedIn() && /^deploy-preview-\d+--/.test(window.location.hostname)) AuthService.login('generation', 'edc1234');
  const hash = window.location.hash.replace('#', '').split('?')[0];
  if (AuthService.isLoggedIn()) { Sidebar.render(); TopBar.render(); }
  Router.go(AuthService.isLoggedIn() ? (hash && hash !== '/login' ? hash : Access.home()) : '/login');

  /* One toggle re-renders the whole UI in the other language */
  document.addEventListener('lms:langchange', () => {
    if (!AuthService.isLoggedIn()) return;
    Sidebar.render(); TopBar.render();
    Router.reload();
  });
  document.addEventListener('lms:monthchange', () => {
    if (!AuthService.isLoggedIn()) return;
    Sidebar.render(); TopBar.render();
  });
  document.addEventListener('lms:themechange', () => {
    if (AuthService.isLoggedIn() && Router.current() !== '/login') Router.reload();
  });
})();

/* text cut with … shows its full text on hover */
document.addEventListener('mouseover', e => {
  const el = e.target;
  if (!(el instanceof HTMLElement) || el.title || el.closest('svg')) return;
  if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).textOverflow === 'ellipsis') el.title = el.innerText.trim();
});
