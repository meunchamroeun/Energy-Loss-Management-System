'use strict';
/* ═══════════════════════════════════════════════════════════
   Router — hash-based SPA router (same model as the sample)
   Auth routes render to #screen, app routes to #content.
   ═══════════════════════════════════════════════════════════ */
const Router = (() => {
  const _routes  = new Map();
  let _current   = null;
  let _params    = {};
  let _authCheck = () => false;
  let _fallback  = null;
  let _guard     = null;   /* (path) → true when the user may open it */
  let _denied    = null;   /* screen shown when the guard says no */
  let _after     = null;   /* ($content) → called after each mount */

  const AUTH_ROUTES = new Set(['/login']);

  function register(path, screen) { _routes.set(path, screen); }
  function setAuthCheck(fn) { _authCheck = fn; }
  function setFallback(screen) { _fallback = screen; }
  function setGuard(fn, deniedScreen, afterMount) { _guard = fn; _denied = deniedScreen; _after = afterMount || null; }

  function go(path, params = {}) {
    let route = _routes.get(path);
    if (!route && !AUTH_ROUTES.has(path) && _fallback && path.startsWith('/')) route = _fallback;
    if (!route) { go('/dashboard'); return; }

    if (!AUTH_ROUTES.has(path) && !_authCheck()) { go('/login'); return; }
    if (!AUTH_ROUTES.has(path) && _guard && _denied && !_guard(path)) route = _denied;

    const prev = _current && (_routes.get(_current) || _fallback);
    if (prev && prev.unmount) { try { prev.unmount(); } catch (e) {} }

    _current = path;
    _params  = params;

    const $screen  = document.getElementById('screen');
    const $shell   = document.getElementById('app-shell');
    const $overlay = document.getElementById('sidebar-overlay');

    if (AUTH_ROUTES.has(path)) {
      $screen.classList.remove('hidden');
      $shell.classList.add('hidden');
      $screen.innerHTML = '';
      if (route.mount) route.mount(params);
    } else {
      $screen.classList.add('hidden');
      $shell.classList.remove('hidden');

      const $sidebar = document.getElementById('sidebar');
      if ($sidebar) $sidebar.classList.remove('mobile-open');
      if ($overlay) $overlay.classList.remove('visible');

      const $content = document.getElementById('content');
      $content.innerHTML = '';
      $content.scrollTop = 0;
      if (route.mount) {
        try { route.mount(params, path); } catch (e) { console.error('[Router] mount error:', e); }
        if (_after) { try { _after($content); } catch (e) { console.error('[Router] after-mount error:', e); } }
      }
      $content.classList.remove('screen-enter');
      void $content.offsetWidth;
      $content.classList.add('screen-enter');

      if (typeof Sidebar !== 'undefined') Sidebar.setActive(path);
      if (typeof TopBar  !== 'undefined') TopBar.update(path);
    }

    const hash = Object.keys(params).length ? path + '?' + new URLSearchParams(params).toString() : path;
    if (window.location.hash !== '#' + hash) window.history.pushState({ path, params }, '', '#' + hash);
    document.dispatchEvent(new CustomEvent('lms:routechange', { detail: { path } }));
  }

  /* Re-mount the current screen (language or month change) */
  function reload() { if (_current) go(_current, _params); }

  function current() { return _current; }

  window.addEventListener('popstate', () => {
    const hash = window.location.hash.replace('#', '').split('?')[0];
    if (hash && hash !== _current) go(hash);
  });

  return { register, setAuthCheck, setFallback, setGuard, go, reload, current };
})();
