'use strict';
/* ═══════════════════════════════════════════════════════════
   Storage — localStorage wrapper, shared through Neon
   ───────────────────────────────────────────────────────────
   Data keys are kept in Neon Postgres (Netlify Function /api/store), so
   every browser that opens the prototype sees the same data.
   On page load the shared data is read once (before the app starts) and
   written into localStorage; every change is sent back right away.
   Keys that belong to one browser only (language, theme, month, the
   signed-in user, sidebar) stay local and are not shared.
   When the store cannot be reached (e.g. a local preview) the prototype
   works on localStorage only, as before.
   ═══════════════════════════════════════════════════════════ */
const Storage = (() => {
  const PREFIX = 'elms_';
  const _key = k => PREFIX + k;
  const API = '/api/store';
  const LOCAL_ONLY = /^(lang|month|motion|period_mode|sidebar_collapsed|user|theme_.*)$/;
  const shared = k => !LOCAL_ONLY.test(k);
  let online = false;

  /* push changes in small batches, a moment after they happen */
  let pend = {}, pendRm = new Set(), timer = null;
  function flush() {
    timer = null;
    if (!online) return;
    const set = pend, remove = [...pendRm]; pend = {}; pendRm = new Set();
    if (!Object.keys(set).length && !remove.length) return;
    try { fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ set, remove }), keepalive: true }).catch(() => {}); } catch (e) { /* offline: kept locally */ }
  }
  const queue = () => { if (online && !timer) timer = setTimeout(flush, 300); };
  window.addEventListener('pagehide', flush);

  /* load the shared data once, before the app starts (synchronous on purpose: every screen reads Storage synchronously) */
  (function load() {
    if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    try {
      const x = new XMLHttpRequest();
      x.open('GET', API, false);
      x.send();
      if (x.status !== 200) return;
      const rows = (JSON.parse(x.responseText) || {}).rows || {};
      online = true;
      const keys = Object.keys(rows);
      if (!keys.length) {
        /* empty store: this browser's data becomes the shared start */
        Object.keys(localStorage).filter(k => k.startsWith(PREFIX) && shared(k.slice(PREFIX.length))).forEach(k => { try { pend[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)); } catch (e) {} });
        flush();
        return;
      }
      /* the shared data replaces this browser's copy of every shared key */
      Object.keys(localStorage).filter(k => k.startsWith(PREFIX) && shared(k.slice(PREFIX.length)) && !(k.slice(PREFIX.length) in rows)).forEach(k => localStorage.removeItem(k));
      keys.forEach(k => { try { localStorage.setItem(_key(k), JSON.stringify(rows[k])); } catch (e) {} });
    } catch (e) { online = false; }
  })();

  function get(key, fallback = null) {
    try { const v = localStorage.getItem(_key(key)); return v !== null ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(_key(key), JSON.stringify(value)); }
    catch { return false; }
    if (shared(key)) { pend[key] = value; pendRm.delete(key); queue(); }
    return true;
  }
  function remove(key) {
    try { localStorage.removeItem(_key(key)); }
    catch { return false; }
    if (shared(key)) { delete pend[key]; pendRm.add(key); queue(); }
    return true;
  }
  function clear() {
    try { Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => { localStorage.removeItem(k); const s = k.slice(PREFIX.length); if (shared(s)) pendRm.add(s); }); queue(); return true; }
    catch { return false; }
  }
  const isShared = () => online;

  return { get, set, remove, clear, isShared };
})();
