'use strict';
/* ═══════════════════════════════════════════════════════════
   App bootstrap — OMMD › Loss Management (ELMS) prototype
   ═══════════════════════════════════════════════════════════ */
(function init() {
  i18n.init();
  ThemeService.init();
  AuthService.init();

  Router.setAuthCheck(() => AuthService.isLoggedIn());

  Router.register('/login',     LoginScreen);
  Router.register('/dashboard', DashboardScreen);

  /* Generation menu */
  ['/gen/plants', '/gen/main-backup', '/gen/test-cod', '/gen/formula', '/gen/energy-out']
    .forEach(r => Router.register(r, GenerationScreen));

  /* Transmission menu */
  ['/trn/substations', '/trn/loss', '/trn/sources', '/trn/changes', '/trn/cutoff', '/trn/sld', '/trn/report']
    .forEach(r => Router.register(r, TransmissionScreen));

  /* Pages of other menus show "built in the next step" until added */
  Router.setFallback(UI.NextStepScreen);

  const hash = window.location.hash.replace('#', '').split('?')[0];
  if (AuthService.isLoggedIn()) { Sidebar.render(); TopBar.render(); }
  Router.go(AuthService.isLoggedIn() ? (hash && hash !== '/login' ? hash : '/dashboard') : '/login');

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
