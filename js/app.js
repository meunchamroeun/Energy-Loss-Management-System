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
  Router.setGuard(path => Access.canRoute(path), Access.DeniedScreen, $c => Access.apply($c));

  Router.register('/login',     LoginScreen);
  Router.register('/dashboard', DashboardScreen);

  /* Generation menu */
  ['/gen/plants', '/gen/meters', '/gen/report', '/gen/manual', '/gen/main-backup', '/gen/test-cod', '/gen/energy-out', '/gen/confirm']
    .forEach(r => Router.register(r, GenerationScreen));

  /* Transmission menu */
  ['/trn/substations', '/trn/loss', '/trn/sources', '/trn/changes', '/trn/cutoff', '/trn/sld']
    .forEach(r => Router.register(r, TransmissionScreen));

  /* Loss Reports: Generation | Transmission | Distribution | All levels */
  Router.register('/trn/report', ReportsScreen);

  /* Distribution menu */
  ['/dst/feeders', '/dst/pairs', '/dst/check', '/dst/period', '/dst/cabin', '/dst/province']
    .forEach(r => Router.register(r, DistributionScreen));

  /* Monitoring › Alerts: the alerts of all three departments (route kept) */
  Router.register('/dst/alerts', AlertsScreen);

  /* Energy balance menu (the Dashboard is its first page) */
  ['/bal/levels', '/bal/tl-ntl', '/bal/confirm']
    .forEach(r => Router.register(r, BalanceScreen));

  /* Setup, Meter data and Billing data menus */
  Router.register('/network/hierarchy', NetworkScreen);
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
  ['/meter/hes', '/meter/manual', '/meter/upload', '/meter/status'].forEach(r => Router.register(r, MeterScreen));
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
