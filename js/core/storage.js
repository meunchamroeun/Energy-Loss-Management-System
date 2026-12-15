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
    /* a browser refuses a keepalive request above 64 KB (the 324 plant meters are about 120 KB):
       large values go one per request, without keepalive, so they still reach the store */
    const LIMIT = 60000, send = (body, keep) => { try { fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: keep }).catch(() => {}); } catch (e) { /* offline: kept locally */ } };
    let small = {};
    Object.keys(set).forEach(k => { const one = JSON.stringify({ set: { [k]: set[k] }, remove: [] }); if (one.length > LIMIT) send(one, false); else small[k] = set[k]; });
    const body = JSON.stringify({ set: small, remove });
    if (Object.keys(small).length || remove.length) {
      if (body.length <= LIMIT) send(body, true);
      else {
        Object.keys(small).forEach(k => send(JSON.stringify({ set: { [k]: small[k] }, remove: [] }), true));
        if (remove.length) send(JSON.stringify({ set: {}, remove }), true);
      }
    }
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

  // Buffer synchronous related writes until the caller has checked every result.
  let staged = null;
  function batch(write) {
    if (staged) throw new Error('Nested storage batch');
    const changes = new Map(), originals = new Map();
    staged = changes;
    try {
      const result = write();
      if (result.errors.length) return result;
      for (const [key, value] of changes) {
        const k = _key(key), prior = localStorage.getItem(k);
        localStorage.setItem(k, JSON.stringify(value));
        originals.set(k, prior);
      }
      for (const [key, value] of changes) {
        if (shared(key)) { pend[key] = value; pendRm.delete(key); }
      }
      if (changes.size) queue();
      return result;
    } catch (error) {
      for (const [k, prior] of [...originals].reverse()) {
        if (prior === null) localStorage.removeItem(k);
        else localStorage.setItem(k, prior);
      }
      throw error;
    } finally { staged = null; }
  }
  function get(key, fallback = null) {
    if (staged?.has(key)) return structuredClone(staged.get(key));
    try { const v = localStorage.getItem(_key(key)); return v !== null ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  }
  function set(key, value) {
    if (staged) { staged.set(key, structuredClone(value)); return true; }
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

  /* ── live: new data from other people, and a new push of the prototype ──
     Every 10 s: read the shared data; keys changed by someone else are written here and the open page is redrawn.
     Every 10 s: ask which build is live; after a new push the page reloads itself (or shows a bar while a form is open). */
  const busy = () => !!document.querySelector('.modal-backdrop, .modal.open') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
  let lastSeen = null, buildV = null;
  function pullData() {
    if (!online || document.hidden) return;
    fetch(API, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.rows) return;
      let changed = false;
      Object.keys(j.rows).forEach(k => {
        if (k in pend) return;   /* our own change is on its way */
        const v = JSON.stringify(j.rows[k]);
        if (localStorage.getItem(_key(k)) !== v) { try { localStorage.setItem(_key(k), v); changed = true; } catch (e) {} }
      });
      if (changed && !busy() && typeof Router !== 'undefined' && Router.reload) {
        Router.reload();
        if (typeof Toast !== 'undefined') Toast.show(document.documentElement.lang === 'en' ? 'Updated with the latest data' : 'បានធ្វើបច្ចុប្បន្នភាពទិន្នន័យថ្មី', 'info');
      }
    }).catch(() => {});
  }
  function showBar(msg) {
    if (document.getElementById('elms-upd')) return;
    const b = document.createElement('div');
    b.id = 'elms-upd';
    b.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#1f6f9c;color:#fff;padding:10px 16px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:14px;display:flex;gap:12px;align-items:center';
    b.innerHTML = '<span>មានកំណែថ្មី' + (msg ? ' · ' + msg.replace(/</g, '&lt;') : '') + '</span><button style="background:#fff;color:#1f6f9c;border:0;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:600">ផ្ទុកឡើងវិញ</button>';
    b.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(b);
  }
  function checkBuild() {
    if (!online || document.hidden) return;
    fetch('/api/version', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.v) return;
      if (buildV === null) { buildV = j.v; return; }
      if (j.v !== buildV) { flush(); if (busy()) showBar(j.msg); else setTimeout(() => location.reload(), 300); }
    }).catch(() => {});
  }
  if (online) {
    checkBuild();
    setInterval(pullData, 10000);
    setInterval(checkBuild, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { pullData(); checkBuild(); } });
  }

  return { get, set, remove, clear, isShared, batch };
})();
