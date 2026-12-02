'use strict';
/* ═══════════════════════════════════════════════════════════
   Storage — localStorage wrapper
   ═══════════════════════════════════════════════════════════ */
const Storage = (() => {
  const PREFIX = 'elms_';
  const _key = k => PREFIX + k;

  function get(key, fallback = null) {
    try { const v = localStorage.getItem(_key(key)); return v !== null ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(_key(key), JSON.stringify(value)); return true; }
    catch { return false; }
  }
  function remove(key) {
    try { localStorage.removeItem(_key(key)); return true; }
    catch { return false; }
  }
  function clear() {
    try { Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k)); return true; }
    catch { return false; }
  }

  return { get, set, remove, clear };
})();
