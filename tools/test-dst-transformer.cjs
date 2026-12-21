'use strict';
// Run with node tools/test-dst-transformer.cjs. Uses no network or persistent storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const billingData = require('../assets/demo/oone-billing.json');

function visibleText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function createMiniDom() {
  const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const decodeEnt = s => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const encodeEnt = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toKebab = k => String(k).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
  const toCamel = k => String(k).slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());

  class MiniNode {
    constructor(nodeType, tagName = '') {
      this.nodeType = nodeType;
      this.tagName = tagName ? tagName.toUpperCase() : '';
      this.attrs = new Map();
      this.childNodes = [];
      this.parentNode = null;
      this.style = {};
      this._listeners = new Map();
      this._text = '';
      this._value = undefined;
      this._checked = undefined;
    }
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
    get children() { return this.childNodes.filter(c => c.nodeType === 1); }
    get childElementCount() { return this.children.length; }
    get firstElementChild() { return this.children[0] || null; }
    get nextElementSibling() {
      if (!this.parentNode) return null;
      const sibs = this.parentNode.children;
      const idx = sibs.indexOf(this);
      return idx >= 0 && idx + 1 < sibs.length ? sibs[idx + 1] : null;
    }
    get previousElementSibling() {
      if (!this.parentNode) return null;
      const sibs = this.parentNode.children;
      const idx = sibs.indexOf(this);
      return idx > 0 ? sibs[idx - 1] : null;
    }
    get id() { return this.attrs.get('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
    get name() { return this.attrs.get('name') || ''; }
    set name(v) { this.setAttribute('name', v); }
    get type() { return this.attrs.get('type') || ''; }
    set type(v) { this.setAttribute('type', v); }
    get className() { return this.attrs.get('class') || ''; }
    set className(v) { this.setAttribute('class', v); }
    get hidden() { return this.hasAttribute('hidden'); }
    set hidden(v) { if (v) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
    get open() { return this.hasAttribute('open'); }
    set open(v) { if (v) this.setAttribute('open', ''); else this.removeAttribute('open'); }
    get checked() {
      if (this._checked !== undefined) return this._checked;
      return this.hasAttribute('checked');
    }
    set checked(v) {
      this._checked = Boolean(v);
      if (this._checked) this.setAttribute('checked', '');
      else this.removeAttribute('checked');
    }
    get value() {
      if (this._value !== undefined) return this._value;
      if (this.tagName === 'SELECT') {
        const opts = this.querySelectorAll('option');
        const sel = opts.find(o => o.hasAttribute('selected')) || opts[0];
        return sel ? sel.value : '';
      }
      if (this.tagName === 'TEXTAREA') return this.textContent;
      if (this.tagName === 'OPTION') return this.attrs.has('value') ? this.attrs.get('value') : this.textContent;
      return this.attrs.get('value') || '';
    }
    set value(v) {
      const sv = v === null || v === undefined ? '' : String(v);
      this._value = sv;
      if (this.tagName === 'SELECT') {
        for (const o of this.querySelectorAll('option')) {
          if (o.value === sv) o.setAttribute('selected', '');
          else o.removeAttribute('selected');
        }
      }
    }
    getAttribute(n) { const k = String(n).toLowerCase(); return this.attrs.has(k) ? this.attrs.get(k) : null; }
    hasAttribute(n) { return this.attrs.has(String(n).toLowerCase()); }
    setAttribute(n, v) { this.attrs.set(String(n).toLowerCase(), String(v)); }
    removeAttribute(n) { this.attrs.delete(String(n).toLowerCase()); }
    get classList() {
      const self = this;
      const list = () => (self.attrs.get('class') || '').trim().split(/\s+/).filter(Boolean);
      return {
        contains: c => list().includes(c),
        add(...cs) { const s = new Set(list()); cs.forEach(c => c && s.add(c)); self.setAttribute('class', [...s].join(' ')); },
        remove(...cs) { const rm = new Set(cs); self.setAttribute('class', list().filter(c => !rm.has(c)).join(' ')); },
        toggle(c, force) {
          const has = list().includes(c);
          const next = force === undefined ? !has : Boolean(force);
          if (next) this.add(c); else this.remove(c);
          return next;
        },
      };
    }
    get dataset() {
      const self = this;
      return new Proxy({}, {
        get(_, prop) { return self.attrs.get('data-' + toKebab(prop)); },
        set(_, prop, val) { self.attrs.set('data-' + toKebab(prop), String(val)); return true; },
        has(_, prop) { return self.attrs.has('data-' + toKebab(prop)); },
        ownKeys() { return [...self.attrs.keys()].filter(k => k.startsWith('data-')).map(toCamel); },
        getOwnPropertyDescriptor(_, prop) {
          const v = self.attrs.get('data-' + toKebab(prop));
          return v === undefined ? undefined : { enumerable: true, configurable: true, value: v };
        },
      });
    }
    appendChild(node) {
      if (node.parentNode) {
        const idx = node.parentNode.childNodes.indexOf(node);
        if (idx >= 0) node.parentNode.childNodes.splice(idx, 1);
      }
      node.parentNode = this;
      this.childNodes.push(node);
      return node;
    }
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.childNodes.indexOf(this);
      if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
      this.parentNode = null;
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      const arr = this._listeners.get(type);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx >= 0) arr.splice(idx, 1);
    }
    dispatchEvent(ev) {
      return emit(this, ev.type, ev);
    }
    focus() {}
    scrollIntoView() {}
    get textContent() {
      if (this.nodeType === 3) return this._text;
      return this.childNodes.map(c => c.textContent).join('');
    }
    set textContent(v) {
      this.childNodes = [];
      const t = new MiniNode(3);
      t._text = String(v === undefined || v === null ? '' : v);
      t.parentNode = this;
      this.childNodes.push(t);
    }
    get innerText() { return this.textContent; }
    get innerHTML() {
      const ser = n => {
        if (n.nodeType === 3) return encodeEnt(n._text);
        const tag = n.tagName.toLowerCase();
        const attrs = [...n.attrs.entries()].map(([k, v]) => v === '' && (k === 'hidden' || k === 'open' || k === 'disabled' || k === 'checked' || k === 'selected')
          ? ` ${k}` : ` ${k}="${encodeEnt(v)}"`).join('');
        if (VOID_TAGS.has(tag)) return `<${tag}${attrs}>`;
        return `<${tag}${attrs}>${n.childNodes.map(ser).join('')}</${tag}>`;
      };
      return this.childNodes.map(ser).join('');
    }
    set innerHTML(html) {
      this.childNodes = [];
      this._value = undefined;
      const str = String(html || '');
      const stack = [this];
      const tokenRe = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^<>]*?)?)(\/?)>|([^<]+)/g;
      let m;
      while ((m = tokenRe.exec(str))) {
        const cur = stack[stack.length - 1];
        if (m[5] !== undefined) {
          const t = new MiniNode(3);
          t._text = decodeEnt(m[5]);
          cur.appendChild(t);
          continue;
        }
        if (m[2] === undefined) continue;
        const isClose = m[1] === '/';
        const tag = m[2].toLowerCase();
        if (isClose) {
          for (let i = stack.length - 1; i >= 1; i--) {
            if (stack[i].tagName.toLowerCase() === tag) { stack.length = i; break; }
          }
          continue;
        }
        const el = new MiniNode(1, tag);
        const attrStr = m[3] || '';
        const attrRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
        let am;
        while ((am = attrRe.exec(attrStr))) {
          const name = am[1].toLowerCase();
          const rawVal = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ''));
          el.attrs.set(name, decodeEnt(rawVal));
        }
        cur.appendChild(el);
        if (!VOID_TAGS.has(tag) && m[4] !== '/') stack.push(el);
      }
    }
    insertAdjacentHTML(pos, html) {
      const tmp = new MiniNode(1, 'div');
      tmp.innerHTML = html;
      if (pos === 'beforeend') {
        for (const ch of [...tmp.childNodes]) this.appendChild(ch);
      }
    }
    matches(selector, scopeNode = null) {
      return splitTopCommas(selector).some(sel => matchSelectorChain(this, sel.trim(), scopeNode));
    }
    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (cur.matches(selector, this)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(selector) {
      const out = [];
      const seen = new Set();
      const walk = node => {
        for (const ch of node.children) {
          if (!seen.has(ch) && ch.matches(selector, this)) { seen.add(ch); out.push(ch); }
          walk(ch);
        }
      };
      walk(this);
      return out;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  }

  function splitTopCommas(sel) {
    const res = [];
    let depth = 0, quote = '', buf = '';
    for (const ch of sel) {
      if (quote) { buf += ch; if (ch === quote) quote = ''; continue; }
      if (ch === '"' || ch === "'") { quote = ch; buf += ch; continue; }
      if (ch === '[' || ch === '(') depth++;
      else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) { res.push(buf); buf = ''; continue; }
      buf += ch;
    }
    if (buf) res.push(buf);
    return res;
  }

  function matchSimple(el, simple, scopeNode) {
    if (!el || el.nodeType !== 1) return false;
    if (simple === ':scope') return el === scopeNode;
    let rest = simple;
    if (rest.startsWith(':scope')) {
      if (el !== scopeNode) return false;
      rest = rest.slice(6);
      if (!rest) return true;
    }
    let notMatch;
    while ((notMatch = rest.match(/:not\(([^)]+)\)/))) {
      if (matchSimple(el, notMatch[1], scopeNode)) return false;
      rest = rest.replace(notMatch[0], '');
    }
    const tagMatch = rest.match(/^([a-zA-Z0-9_-]+)/);
    if (tagMatch) {
      if (el.tagName.toLowerCase() !== tagMatch[1].toLowerCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest.length) {
      if (rest[0] === '#') {
        const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
        if (!m || el.id !== m[1]) return false;
        rest = rest.slice(m[0].length);
      } else if (rest[0] === '.') {
        const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
        if (!m || !el.classList.contains(m[1])) return false;
        rest = rest.slice(m[0].length);
      } else if (rest[0] === '[') {
        const m = rest.match(/^\[([a-zA-Z0-9_-]+)(?:(\$?=|\*=|\^=)(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
        if (!m) return false;
        const attrName = m[1].toLowerCase();
        if (!el.hasAttribute(attrName)) return false;
        if (m[2]) {
          const expected = m[3] ?? m[4] ?? m[5] ?? '';
          const actual = el.getAttribute(attrName) || '';
          if (m[2] === '=' && actual !== expected) return false;
          if (m[2] === '$=' && !actual.endsWith(expected)) return false;
          if (m[2] === '^=' && !actual.startsWith(expected)) return false;
          if (m[2] === '*=' && !actual.includes(expected)) return false;
        }
        rest = rest.slice(m[0].length);
      } else {
        return false;
      }
    }
    return true;
  }

  function tokenizeChain(sel) {
    const tokens = [];
    let i = 0;
    while (i < sel.length) {
      while (i < sel.length && /\s/.test(sel[i])) i++;
      if (i >= sel.length) break;
      if (sel[i] === '>') { tokens.push('>'); i++; continue; }
      let buf = '', depth = 0, quote = '';
      while (i < sel.length) {
        const ch = sel[i];
        if (quote) { buf += ch; if (ch === quote) quote = ''; i++; continue; }
        if (ch === '"' || ch === "'") { quote = ch; buf += ch; i++; continue; }
        if (ch === '[' || ch === '(') { depth++; buf += ch; i++; continue; }
        if (ch === ']' || ch === ')') { depth = Math.max(0, depth - 1); buf += ch; i++; continue; }
        if (depth === 0 && (ch === '>' || /\s/.test(ch))) break;
        buf += ch; i++;
      }
      if (buf) tokens.push(buf);
    }
    return tokens;
  }

  function matchSelectorChain(el, sel, scopeNode) {
    const tokens = tokenizeChain(sel);
    if (!tokens.length) return false;
    const checkAt = (node, idx) => {
      if (!matchSimple(node, tokens[idx], scopeNode)) return false;
      if (idx === 0) return true;
      if (tokens[idx - 1] === '>') return node.parentElement ? checkAt(node.parentElement, idx - 2) : false;
      let p = node.parentElement;
      while (p) {
        if (checkAt(p, idx - 1)) return true;
        p = p.parentElement;
      }
      return false;
    };
    return checkAt(el, tokens.length - 1);
  }

  const emit = (el, type, eventObj = {}) => {
    const ev = {
      type,
      target: eventObj.target || el,
      currentTarget: el,
      defaultPrevented: false,
      propagationStopped: false,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.propagationStopped = true; },
      ...eventObj,
    };
    const invoke = node => {
      ev.currentTarget = node;
      const handler = node['on' + type];
      if (typeof handler === 'function') handler(ev);
      for (const fn of [...(node._listeners.get(type) || [])]) fn(ev);
    };
    let cur = el;
    while (cur && cur.nodeType === 1) {
      invoke(cur);
      if (ev.propagationStopped || type === 'toggle' || type === 'input' || type === 'change' || type === 'submit') break;
      cur = cur.parentElement;
    }
    return ev;
  };

  const clickEl = (el, target = el) => {
    if (el.tagName === 'INPUT' && el.type === 'checkbox') {
      el.checked = !el.checked;
      const ev = emit(el, 'click', { target });
      emit(el, 'change', { target: el });
      return ev;
    }
    return emit(el, 'click', { target });
  };
  const inputEl = (el, value) => {
    el.value = value;
    const ev = emit(el, 'input', { target: el });
    emit(el, 'change', { target: el });
    return ev;
  };
  const changeEl = (el, value) => {
    if (value !== undefined) el.value = value;
    return emit(el, 'change', { target: el });
  };
  const submitForm = form => emit(form, 'submit', { target: form });

  return { MiniNode, clickEl, inputEl, changeEl, submitForm };
}

function makeBilling(data, { onWrite } = {}) {
  const src = fs.readFileSync(require.resolve('../js/services/data-dst-billing.js'), 'utf8');
  const store = new Map();
  const localStorage = {
    getItem: k => store.get(k),
    setItem: (k, v) => {
      if (onWrite) onWrite(k, v);
      store.set(k, v);
    },
    removeItem: k => {
      if (onWrite) onWrite(k, null);
      store.delete(k);
    },
  };
  const svc = vm.runInNewContext(src + '\nDstBilling', {
    window: { localStorage },
    Access: { canSyncDstBilling: () => true },
    setTimeout: cb => cb(),
    fetch: async () => ({ ok: true, json: async () => data }),
  });
  return { svc, store };
}

function createHarness({
  roleName = 'role_dst',
  isAdmin = false,
  userName = 'Sokha Meas',
  billingSvc = null,
  withMaster = true,
  withLoss = true,
  withAccessAndSidebar = false,
} = {}) {
  const dom = createMiniDom();
  const rootEl = new dom.MiniNode(1, 'main');
  rootEl.id = 'content';
  const modalContainer = new dom.MiniNode(1, 'div');
  modalContainer.id = 'modal-container';
  const bodyEl = new dom.MiniNode(1, 'body');
  bodyEl.appendChild(rootEl);
  bodyEl.appendChild(modalContainer);
  const docListeners = new Map();

  const db = {};
  const auditLogs = [];
  const toasts = [];
  const dict = {};
  let curLang = 'km';
  let curRoute = '/dst/transformers';
  let curMonth = '2026-12';
  let storageSetResult = true;
  const storageWrites = [];

  const MONTHS_KM = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const KH = '០១២៣៤៥៦៧៨៩';
  const khD = s => String(s).replace(/[0-9]/g, d => KH[d]);
  const esc = s => String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const num = (v, dec = 0) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)))
    ? '—'
    : Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const doc = {
    body: bodyEl,
    activeElement: null,
    createElement: tag => new dom.MiniNode(1, tag),
    getElementById: id => id === 'content' ? rootEl : id === 'modal-container' ? modalContainer : bodyEl.querySelector('#' + id),
    querySelector: sel => bodyEl.querySelector(sel),
    querySelectorAll: sel => bodyEl.querySelectorAll(sel),
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = docListeners.get(type);
      if (!arr) return;
      const i = arr.indexOf(fn);
      if (i >= 0) arr.splice(i, 1);
    },
    dispatchEvent(ev) {
      for (const fn of [...(docListeners.get(ev.type) || [])]) fn(ev);
      return true;
    },
  };

  class MockCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  let screenRef = null;
  const ctx = {
    document: doc,
    window: { location: { hostname: '127.0.0.1', protocol: 'http:' } },
    CustomEvent: MockCustomEvent,
    setTimeout: cb => { if (typeof cb === 'function') cb(); return 1; },
    clearTimeout: () => {},
    i18n: {
      L: (km, en) => (curLang === 'km' ? (km || en) : (en || km)),
      t: k => {
        const entry = dict[k];
        if (entry && typeof entry === 'object') return entry[curLang] || entry.km || entry.en || k;
        return entry || k;
      },
      add: obj => Object.assign(dict, obj),
      all: () => dict,
      getLang: () => curLang,
      setLang: l => { curLang = l; },
      isKhmer: () => curLang === 'km',
    },
    Storage: {
      get: (key, fallback = null) => (key in db ? structuredClone(db[key]) : fallback),
      set(key, value) {
        storageWrites.push(key);
        if (!storageSetResult) return false;
        db[key] = structuredClone(value);
        return true;
      },
      remove(key) {
        storageWrites.push('rm:' + key);
        if (!storageSetResult) return false;
        delete db[key];
        return true;
      },
      batch(fn) { return fn(); },
    },
    DataService: {
      MONTHS: ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'],
      OPEN_MONTH: '2026-10',
      getMonth: () => curMonth,
      setMonth: m => { curMonth = m; },
      hasSampleMonth: () => true,
      logAudit(what, target, detail, dept) {
        auditLogs.push({ what, target, detail, dept });
      },
    },
    Access: {
      isAdmin: () => isAdmin,
      role: () => roleName ? { role: roleName, view: true, enter: isAdmin || roleName === 'role_dst', menus: ['dst', 'bal'] } : null,
      me: () => ({ login: 'tester', name: userName, role: roleName, unit: 'HQ', active: true, admin: isAdmin }),
      province: () => null,
      canSyncDstBilling: () => isAdmin || roleName === 'role_dst',
      canRoute: () => true,
      can: () => isAdmin || roleName === 'role_dst',
      apply() {},
    },
    Toast: {
      show(msg, kind = 'info') { toasts.push({ msg, kind }); },
    },
    Modal: {
      confirm({ onConfirm }) { if (onConfirm) onConfirm(); },
    },
    Router: {
      current: () => curRoute,
      go(p) { curRoute = p; },
      reload() { if (screenRef) screenRef.mount({}, curRoute); },
    },
    SearchKit: {
      syncKey() {},
      query: () => '',
      attach() {},
    },
    RecordDetails: {
      attach() {},
      bind() {},
    },
    Sidebar: {
      findItem: p => ({ label: p === '/dst/transformers' ? 'pg_dst_tr' : p, navLabel: p === '/dst/transformers' ? 'nv_dst_tr' : p, groupLabel: 'grp_loss', menu: 'dst' }),
      navItemFor: () => ({ id: 'dst_tr', routes: ['/dst/transformers'] }),
      segFor: () => [],
      groupItems: () => [],
    },
    UI: {
      L: (km, en) => (curLang === 'km' ? (km || en) : (en || km)),
      esc,
      num,
      kwh: (v, dec = 0) => num(v, dec),
      mwh: (v, dec = 1) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : num(v / 1e3, dec)),
      pct: (v, dec = 2) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : num(v, dec) + '%'),
      icon: name => `<i data-ico="${esc(name)}"></i>`,
      noData: () => '—',
      titleFor: p => (p === '/dst/transformers' ? (curLang === 'km' ? 'ត្រង់ស្វូ' : 'Transformers') : p),
      monthLabel: (m, short = false) => {
        if (!m || !/^\d{4}-\d{2}$/.test(m)) return m || '';
        const [y, mo] = m.split('-').map(Number);
        return curLang === 'km'
          ? MONTHS_KM[mo - 1] + (short ? '' : ' ' + khD(y))
          : MONTHS_EN[mo - 1] + (short ? '' : ' ' + y);
      },
      pageHeader: ({ title = '', sub = '', actions = '', bar = true }) =>
        `<div class="page-header"><div class="page-header-row"><div><h1>${title}</h1><p>${sub}</p></div><div class="page-header-actions">${actions}</div></div></div>` +
        (bar ? '<div class="filter-bar"><div class="filter-controls"></div></div>' : ''),
      card: ({ title = '', sub = '', right = '', body = '', cls = '' }) =>
        `<div class="card ${cls}"><div class="card-header"><div class="card-title">${title}</div><div class="card-sub">${sub}</div>${right}</div><div class="card-body">${body}</div></div>`,
      kpi: ({ label = '', value = '', sub = '', status = '', cls = '' }) =>
        `<div class="kpi-card elms-kpi ${cls}"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div><div>${status}</div></div>`,
      rankRows: (rows, empty = '') => rows.length
        ? rows.map(r => `<div class="fl-rank-row" data-detail="${r.key || ''}"><span>${r.id}</span><span>${r.sub || ''}</span><span>${r.val}</span><span>${r.right || ''}</span></div>`).join('')
        : `<div class="empty-cell">${empty}</div>`,
      table: (cols, rows, opts = {}) => {
        const th = cols.map(c => `<th>${c.label || ''}</th>`).join('');
        const tr = rows.length
          ? rows.map(r => {
              const cells = Array.isArray(r) ? r : r.cells;
              const attrs = !Array.isArray(r) && r.attrs ? ' ' + r.attrs : '';
              return `<tr${attrs}>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
            }).join('')
          : `<tr><td colspan="${cols.length}">${opts.empty || ''}</td></tr>`;
        return `<table class="data-table"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`;
      },
      detailModal: ({ id = '', badge = '', sub = '', kpis = [], fields = [], sections = [] }) => {
        const kvRows = [
          ...kpis.map(k => `<tr><th>${k.label}</th><td>${k.value ?? '—'}</td></tr>`),
          ...fields.map(([lbl, val]) => `<tr><th>${esc(lbl)}</th><td>${esc(val ?? '—')}</td></tr>`),
        ].join('');
        const bd = new dom.MiniNode(1, 'dialog');
        bd.className = 'fl-modal-backdrop';
        bd.innerHTML = `<div class="fl-modal"><header class="fl-modal-header"><div class="fl-modal-title"><h2>${id}</h2>${badge}</div>${sub ? `<p>${sub}</p>` : ''}</header><div class="fl-modal-body">${kvRows ? `<section><table><tbody>${kvRows}</tbody></table></section>` : ''}${sections.map(s => `<section><h3>${s.title || ''}</h3>${s.html || ''}</section>`).join('')}</div></div>`;
        bd.showModal = () => { bd.open = true; };
        bd.close = () => { bd.open = false; bd.remove(); };
        modalContainer.appendChild(bd);
        bd.showModal();
        return bd;
      },
      bindPage() {},
      pinList() {},
    },
    SetupData: {
      plans: () => ({ edc: 5.60, pp: 5.58, provinces: [] }),
      thresholds: () => [{ key: 'dst_fd', pct: 4 }, { key: 'dst_cab', pct: 5 }],
      setPlan() {},
      units: () => [{ ab: 'PP', km: 'ភ្នំពេញ', en: 'Phnom Penh' }],
      roles: () => [
        { role: 'role_gen',  dept: 'gen', view: true, enter: true,  thresh: true,  menus: ['gen', 'meter', 'bal'] },
        { role: 'role_trn',  dept: 'trn', view: true, enter: true,  thresh: true,  menus: ['trn', 'meter', 'bal'] },
        { role: 'role_dst',  dept: 'dst', view: true, enter: true,  thresh: true,  menus: ['dst', 'meter', 'bill', 'bal'] },
        { role: 'role_loss', dept: 'dst', view: true, enter: false, thresh: false, menus: ['dst', 'bal'], pages: ['/dst/province', '/dst/cabin', '/dst/alerts'], setupPages: ['/setup/thresholds'] },
        { role: 'role_prov', dept: 'dst', view: true, enter: false, thresh: false, menus: ['dst'], own: true, pages: ['/dst/alerts', '/dst/province'] },
        { role: 'role_mgmt', dept: '',    view: true, enter: false, thresh: false, menus: ['bal'] },
        { role: 'role_ict',  dept: '',    view: true, enter: true,  thresh: true,  menus: ['setup', 'meter', 'bill'] },
      ],
      users: () => [
        { login: 'admin', name: 'Dara Sokha', role: 'role_ict', unit: 'HQ', active: true, admin: true },
        { login: 'distribution', name: 'Sokha Meas', role: 'role_dst', unit: 'HQ', active: true, admin: false },
        { login: 'analyst', name: 'Sophea Chan', role: 'role_loss', unit: 'HQ', active: true, admin: false },
        { login: 'generation', name: 'Vanna Kim', role: 'role_gen', unit: 'HQ', active: true, admin: false },
        { login: 'operator', name: 'Chanda Vong', role: 'role_trn', unit: 'HQ', active: true, admin: false },
        { login: 'viewer', name: 'Ratana Khem', role: 'role_prov', unit: 'SR', active: true, admin: false },
        { login: 'sovann.h', name: 'Sovann', role: 'role_mgmt', unit: 'HQ', active: true, admin: false },
      ],
    },
    TrnData: { feederE: () => [] },
    Chart: { line() {}, bar() {}, miniDonut() {} },
    DstBilling: billingSvc || undefined,
  };

  const loadInto = (relPath, exportName) => {
    const src = fs.readFileSync(require.resolve(relPath), 'utf8');
    ctx[exportName] = vm.runInNewContext(`${src}\n${exportName}`, ctx);
    return ctx[exportName];
  };

  // Load i18n keys from core/i18n.js if present so sidebar/access labels resolve cleanly
  const i18nSrc = fs.readFileSync(require.resolve('../js/core/i18n.js'), 'utf8');
  const i18nDictMatch = i18nSrc.match(/const\s+DICT\s*=\s*(\{[\s\S]*?\n\});/);
  if (i18nDictMatch) {
    try {
      const parsed = vm.runInNewContext('(' + i18nDictMatch[1] + ')');
      Object.assign(dict, parsed);
    } catch (_) {}
  }

  if (withLoss) {
    loadInto('../js/services/dst-loss.js', 'DstLoss');
  }
  if (withMaster) {
    loadInto('../js/services/data-dst-lbp.js', 'DstLbp');
    loadInto('../js/services/data-dst-grid.js', 'DstGridDoc');
    loadInto('../js/services/data-dst-dp-text.js', 'DstDpText');
    loadInto('../js/services/data-trn-grid.js', 'TrnGridDoc');
    loadInto('../js/services/data-distribution.js', 'DstData');
    loadInto('../js/services/data-dst-master.js', 'DstMaster');
  }
  if (withAccessAndSidebar) {
    const loginForRole = () => {
      if (isAdmin) return 'admin';
      const u = ctx.SetupData.users().find(x => x.role === roleName);
      return u ? u.login : '';
    };
    ctx.AuthService = { getUser: () => ({ username: loginForRole() }) };
    ctx.AlertService = { depts: () => [], openCount: () => 0, visible: () => true };
    loadInto('../js/components/sidebar.js', 'Sidebar');
    loadInto('../js/services/access.js', 'Access');
  }

  const DstTransformer = loadInto('../js/services/data-dst-transformer.js', 'DstTransformer');
  let DstTransformerScreen = null;
  const screenPath = path.resolve(__dirname, '../js/screens/dst-transformer.js');
  if (fs.existsSync(screenPath)) {
    DstTransformerScreen = loadInto('../js/screens/dst-transformer.js', 'DstTransformerScreen');
    screenRef = DstTransformerScreen;
  }

  return {
    dom,
    ctx,
    db,
    rootEl,
    modalContainer,
    auditLogs,
    toasts,
    storageWrites,
    DstTransformer,
    DstTransformerScreen,
    setLang(l) { curLang = l; },
    setRoute(r) { curRoute = r; },
    setRole(nextRole, nextAdmin = false) { roleName = nextRole; isAdmin = nextAdmin; },
    setStorageSetResult(ok) { storageSetResult = ok; },
  };
}

async function run() {
  const { svc: unsyncedBilling } = makeBilling(structuredClone(billingData));
  const billingWriteLog = [];
  const { svc: syncedBilling, store: billingStore } = makeBilling(structuredClone(billingData), {
    onWrite: (k, v) => billingWriteLog.push({ k, v }),
  });
  assert.equal((await syncedBilling.sync()).ok, true);
  const initialBillingSnapshotJson = JSON.stringify(syncedBilling.getSnapshot());
  const initialBillingRawValue = billingStore.get('dst_billing_demo_snapshot_v1');
  billingWriteLog.length = 0;

  // =========================================================================
  // 1. Initial empty state (0 fake records) & Storage key isolation
  // =========================================================================
  {
    const h = createHarness({ billingSvc: syncedBilling });
    const T = h.DstTransformer;
    assert.equal(T.KEY, 'dst_transformers_v1');
    assert.deepEqual([...T.list()], [], 'initial state must have 0 fake records');
    assert.equal(T.get('TR-1'), null);
    assert.equal(T.findByCode('TR-1'), null);

    const sum = T.summary();
    assert.equal(sum.totalTransformers, 0);
    assert.equal(Object.hasOwn(sum, 'verifiedGis'), false);
    assert.equal(Object.hasOwn(sum, 'pendingGis'), false);
    assert.equal(sum.ooneTotalCabins, 55);
    assert.equal(sum.cabinsAwaitingMapping, 55);

    // Corrupt Storage value safely yields []
    h.db[T.KEY] = { invalid: true };
    assert.deepEqual([...T.list()], []);
    h.db[T.KEY] = 'corrupt';
    assert.deepEqual([...T.list()], []);
    delete h.db[T.KEY];
  }

  // =========================================================================
  // 2. Full CRUD lifecycle
  // =========================================================================
  {
    const h = createHarness({ billingSvc: syncedBilling });
    const T = h.DstTransformer;

    const cRes = T.create({
      code: '  TR-WP-001  ',
      name: '  Toul Kork Substation Feeder 1 TR-01  ',
      unit: 'PP-WP',
      feeder: 'GS01-F01',
      linkedCabins: ['PP-WP-CAB-001', 'PP-WP-CAB-001', '  '],
      installType: 'pole',
      ratedKva: 400,
      voltageRatio: '22 / 0.4 kV',
      brand: 'ABB',
      serial: 'SN-400-001',
      noLoadW: 450,
      ratedLoadW: 3200,
      mvMeterId: 'MV-WP-001',
      lvMeterId: 'LV-WP-001',
      status: 'active',
      remarks: 'Initial field check',
    });
    assert.equal(cRes.ok, true);
    assert.deepEqual([...cRes.errors], []);
    const rec = cRes.record;
    assert.ok(rec.id && typeof rec.id === 'string');
    assert.equal(rec.code, 'TR-WP-001');
    assert.equal(rec.name, 'Toul Kork Substation Feeder 1 TR-01');
    assert.deepEqual([...rec.linkedCabins], ['PP-WP-CAB-001']);
    assert.equal(Object.hasOwn(rec, 'gisStatus'), false);
    assert.equal(Object.hasOwn(rec, 'verifiedAt'), false);
    assert.equal(Object.hasOwn(rec, 'verifiedBy'), false);
    assert.ok(rec.createdAt && rec.updatedAt);
    assert.equal(Object.keys(h.db).length, 1, 'only transformer storage key may be written');
    assert.ok(T.KEY in h.db);
    assert.equal(h.auditLogs.length, 1);
    assert.equal(h.auditLogs[0].dept, 'dst');

    // Safe clone on read
    const got = T.get(rec.id);
    assert.equal(got.code, 'TR-WP-001');
    got.name = 'MUTATED_LOCALLY';
    assert.equal(T.get(rec.id).name, 'Toul Kork Substation Feeder 1 TR-01');

    // Case-insensitive findByCode
    assert.equal(T.findByCode('  tr-wp-001 ').id, rec.id);
    assert.equal(T.findByCode('TR-UNKNOWN'), null);

    // Updating a legacy record preserves old metadata without exposing a workflow for it.
    const legacyMetadata = {
      gisStatus: 'verified',
      verifiedAt: '2026-01-02T03:04:05.000Z',
      verifiedBy: 'legacy-user',
    };
    Object.assign(h.db[T.KEY][0], legacyMetadata);
    const u1 = T.update(rec.id, {
      id: 'HIJACK-ID',
      createdAt: '1999-01-01T00:00:00.000Z',
      ratedKva: 630,
      remarks: 'Existing transformer record updated',
    });
    assert.equal(u1.ok, true);
    assert.equal(u1.record.id, rec.id, 'id must stay immutable');
    assert.equal(u1.record.createdAt, rec.createdAt, 'createdAt must stay immutable');
    assert.equal(u1.record.ratedKva, 630);
    assert.equal(u1.record.gisStatus, legacyMetadata.gisStatus);
    assert.equal(u1.record.verifiedAt, legacyMetadata.verifiedAt);
    assert.equal(u1.record.verifiedBy, legacyMetadata.verifiedBy);

    const u2 = T.update(rec.id, { status: 'standby' });
    assert.equal(u2.ok, true);
    assert.equal(u2.record.status, 'standby');
    assert.equal(u2.record.gisStatus, legacyMetadata.gisStatus);
    assert.equal(u2.record.verifiedAt, legacyMetadata.verifiedAt);
    assert.equal(u2.record.verifiedBy, legacyMetadata.verifiedBy);
    assert.equal(T.verify, undefined, 'manual GIS verification operation must be removed');
    assert.equal(T.update('MISSING-ID', { name: 'X' }).ok, false);

    // remove()
    const rm1 = T.remove(rec.id);
    assert.equal(rm1.ok, true);
    assert.equal(T.list().length, 0);
    assert.equal(T.remove(rec.id).ok, false);

    // reset()
    assert.equal(T.create({ code: 'TR-A', name: 'A', unit: 'PP', ratedKva: 250, voltageRatio: '22 / 0.4 kV' }).ok, true);
    assert.equal(T.list().length, 1);
    const rs = T.reset();
    assert.equal(rs.ok, true);
    assert.deepEqual([...T.list()], []);
  }

  // =========================================================================
  // 3. Validation, normalization, and Storage.set() failure atomicity
  // =========================================================================
  {
    const h = createHarness({ billingSvc: syncedBilling });
    const T = h.DstTransformer;

    // Missing required fields
    const emptyRes = T.create({});
    assert.equal(emptyRes.ok, false);
    assert.ok(emptyRes.errors.length >= 4, 'must report multiple missing required fields at once');
    assert.equal(T.list().length, 0);

    // Blank noLoadW & ratedLoadW normalize to null (NEVER 0)
    const blankLosses = T.create({
      code: 'TR-NORM-1',
      name: 'Blank loss params',
      unit: 'PP-CAK',
      ratedKva: '250',
      voltageRatio: '22 / 0.4 kV',
      noLoadW: '   ',
      ratedLoadW: '',
    });
    assert.equal(blankLosses.ok, true);
    assert.equal(blankLosses.record.ratedKva, 250);
    assert.equal(blankLosses.record.noLoadW, null, 'blank noLoadW must normalize to null, not 0');
    assert.equal(blankLosses.record.ratedLoadW, null, 'blank ratedLoadW must normalize to null, not 0');

    // Explicit 0 for noLoadW / ratedLoadW stays 0
    const zeroLosses = T.create({
      code: 'TR-NORM-2',
      name: 'Zero loss params',
      unit: 'PP-CAK',
      ratedKva: 100,
      voltageRatio: '22 / 0.4 kV',
      noLoadW: 0,
      ratedLoadW: 0,
    });
    assert.equal(zeroLosses.ok, true);
    assert.equal(zeroLosses.record.noLoadW, 0);
    assert.equal(zeroLosses.record.ratedLoadW, 0);

    // Duplicate code rejection (case-insensitive)
    const dupCreate = T.create({
      code: 'tr-norm-1',
      name: 'Duplicate',
      unit: 'PP-CAK',
      ratedKva: 160,
      voltageRatio: '22 / 0.4 kV',
    });
    assert.equal(dupCreate.ok, false);
    assert.ok(dupCreate.errors.length > 0);

    // Update to another record's code rejected; update keeping own code allowed
    const dupUpdate = T.update(zeroLosses.record.id, { code: 'TR-NORM-1' });
    assert.equal(dupUpdate.ok, false);
    const selfUpdate = T.update(zeroLosses.record.id, { code: 'tr-norm-2' });
    assert.equal(selfUpdate.ok, true);

    // Numeric bounds
    for (const badKva of [0, -50, 'abc', NaN, Infinity, 50001]) {
      const r = T.validate({ code: 'TR-X', name: 'X', unit: 'PP', ratedKva: badKva, voltageRatio: '22 / 0.4 kV' });
      assert.equal(r.ok, false, `ratedKva=${badKva} must fail validation`);
    }
    for (const badW of [-1, -0.5, 'nope', 100001]) {
      const r = T.validate({ code: 'TR-X', name: 'X', unit: 'PP', ratedKva: 100, voltageRatio: '22 / 0.4 kV', noLoadW: badW });
      assert.equal(r.ok, false, `noLoadW=${badW} must fail validation`);
    }
    for (const badPk of [-1, 'nope', 500001]) {
      const r = T.validate({ code: 'TR-X', name: 'X', unit: 'PP', ratedKva: 100, voltageRatio: '22 / 0.4 kV', ratedLoadW: badPk });
      assert.equal(r.ok, false, `ratedLoadW=${badPk} must fail validation`);
    }

    // Enum validation
    assert.equal(T.validate({ code: 'TR-X', name: 'X', unit: 'PP', ratedKva: 100, voltageRatio: '22 / 0.4 kV', installType: 'subsea' }).ok, false);
    assert.equal(T.validate({ code: 'TR-X', name: 'X', unit: 'PP', ratedKva: 100, voltageRatio: '22 / 0.4 kV', status: 'broken' }).ok, false);

    // Storage.set() failure aborts cleanly without DataService.logAudit
    const countBeforeFail = T.list().length;
    const auditsBeforeFail = h.auditLogs.length;
    h.setStorageSetResult(false);

    const failCreate = T.create({ code: 'TR-FAIL', name: 'Fail', unit: 'PP', ratedKva: 160, voltageRatio: '22 / 0.4 kV' });
    assert.equal(failCreate.ok, false);
    assert.ok(failCreate.errors.length > 0);
    assert.equal(T.list().length, countBeforeFail);
    assert.equal(h.auditLogs.length, auditsBeforeFail, 'Storage.set failure on create must not logAudit');

    const failUpdate = T.update(blankLosses.record.id, { name: 'Should not persist' });
    assert.equal(failUpdate.ok, false);
    assert.equal(T.get(blankLosses.record.id).name, 'Blank loss params');
    assert.equal(h.auditLogs.length, auditsBeforeFail, 'Storage.set failure on update must not logAudit');

    const failRemove = T.remove(blankLosses.record.id);
    assert.equal(failRemove.ok, false);
    assert.equal(T.list().length, countBeforeFail);
    assert.equal(h.auditLogs.length, auditsBeforeFail, 'Storage.set failure on remove must not logAudit');

    const failReset = T.reset();
    assert.equal(failReset.ok, false);
    assert.equal(T.list().length, countBeforeFail);
    assert.equal(h.auditLogs.length, auditsBeforeFail, 'Storage.set failure on reset must not logAudit');
  }

  // =========================================================================
  // 4. Permission enforcement (canEdit & Access.canRoute + Sidebar wiring)
  // =========================================================================
  {
    const h = createHarness({ roleName: 'role_dst', isAdmin: false, billingSvc: syncedBilling, withAccessAndSidebar: true });
    const T = h.DstTransformer;
    const { Access, Sidebar } = h.ctx;

    // Sidebar item placement in grp_loss right after cabin and before dstm
    const grpLoss = Sidebar.NAV.find(g => g.group === 'grp_loss');
    assert.ok(grpLoss, 'grp_loss sidebar group must exist');
    const ids = grpLoss.items.map(it => it.id);
    const cabinIdx = ids.indexOf('cabin');
    const trIdx = ids.indexOf('dst_tr');
    const dstmIdx = ids.indexOf('dstm');
    assert.ok(cabinIdx >= 0 && trIdx > cabinIdx && dstmIdx > trIdx, `expected dst_tr between cabin and dstm, got: ${ids.join(', ')}`);
    const sbItem = Sidebar.findItem('/dst/transformers');
    assert.ok(sbItem && sbItem.route === '/dst/transformers');

    // role_dst: can route & edit
    assert.equal(Access.canRoute('/dst/transformers'), true);
    assert.equal(T.canEdit(), true);
    const dstCreate = T.create({ code: 'TR-PERM-1', name: 'Perm', unit: 'PP', ratedKva: 250, voltageRatio: '22 / 0.4 kV' });
    assert.equal(dstCreate.ok, true);

    // admin: can route & edit
    h.setRole('role_ict', true);
    assert.equal(Access.canRoute('/dst/transformers'), true);
    assert.equal(T.canEdit(), true);

    // role_loss: can route read-only, CANNOT edit
    h.setRole('role_loss', false);
    assert.equal(Access.canRoute('/dst/transformers'), true, 'role_loss must be allowed read-only route /dst/transformers');
    assert.equal(T.canEdit(), false, 'role_loss must NOT be able to edit');
    const auditsBefore = h.auditLogs.length;
    assert.equal(T.create({ code: 'TR-DENY', name: 'Deny', unit: 'PP', ratedKva: 100, voltageRatio: '22 / 0.4 kV' }).ok, false);
    assert.equal(T.update(dstCreate.record.id, { name: 'Hacked' }).ok, false);
    assert.equal(T.remove(dstCreate.record.id).ok, false);
    assert.equal(T.reset().ok, false);
    assert.equal(T.list().length, 1);
    assert.equal(h.auditLogs.length, auditsBefore);

    // role_gen, role_trn, role_prov, role_mgmt: route denied & edit denied
    for (const deniedRole of ['role_gen', 'role_trn', 'role_prov', 'role_mgmt']) {
      h.setRole(deniedRole, false);
      assert.equal(Access.canRoute('/dst/transformers'), false, `${deniedRole} must be denied /dst/transformers`);
      assert.equal(T.canEdit(), false, `${deniedRole} must not have canEdit()`);
    }
  }

  // =========================================================================
  // 5. IEC Loss Estimator (wrapping DstLoss.estimateTransformerLoss)
  // =========================================================================
  {
    const h = createHarness({ billingSvc: syncedBilling });
    const T = h.DstTransformer;

    const eFactor = T.estimateLoss({ noLoadW: 400, ratedLoadW: 2000, ratedKva: 500, loadFactor: 0.5, hours: 720 });
    const ePct = T.estimateLoss({ noLoadW: 400, ratedLoadW: 2000, ratedKva: 500, loadFactorPct: 50, hours: 720 });
    const eKva = T.estimateLoss({ noLoadW: 400, ratedLoadW: 2000, ratedKva: 500, loadKva: 250, hours: 720 });
    for (const est of [eFactor, ePct, eKva]) {
      assert.equal(est.noLoad, 288);
      assert.equal(est.load, 360);
      assert.equal(est.total, 648);
      assert.equal(est.hours, 720);
      assert.equal(est.ratedKva, 500);
      assert.equal(est.effectiveLoadKva, 250);
      assert.equal(est.loadFactorPct, 50);
      assert.ok(Math.abs(est.lossPct - 0.36) < 1e-9);
    }

    // Custom intervals wrapping DstLoss.estimateTransformerLoss
    const eInt = T.estimateLoss({
      noLoadW: 400,
      ratedLoadW: 2000,
      ratedKva: 500,
      hours: 10,
      intervals: [{ kva: 250, hours: 6 }, { kva: 500, hours: 4 }],
    });
    assert.equal(eInt.noLoad, 4);
    assert.equal(eInt.load, 11);
    assert.equal(eInt.total, 15);

    // Null when noLoadW or ratedLoadW is null / blank (never coerced to 0)
    const eNullP0 = T.estimateLoss({ noLoadW: null, ratedLoadW: 2000, ratedKva: 500, loadFactorPct: 50, hours: 720 });
    assert.equal(eNullP0.noLoad, null);
    assert.equal(eNullP0.load, null);
    assert.equal(eNullP0.total, null);
    assert.equal(eNullP0.lossPct, null);

    const eBlankPk = T.estimateLoss({ noLoadW: 400, ratedLoadW: '', ratedKva: 500, loadFactorPct: 50, hours: 720 });
    assert.equal(eBlankPk.noLoad, null);
    assert.equal(eBlankPk.load, null);
    assert.equal(eBlankPk.total, null);
    assert.equal(eBlankPk.lossPct, null);

    // Zero load -> noLoad & total computed, load === 0, lossPct === null
    const eZeroLoad = T.estimateLoss({ noLoadW: 400, ratedLoadW: 2000, ratedKva: 500, loadFactorPct: 0, hours: 720 });
    assert.equal(eZeroLoad.noLoad, 288);
    assert.equal(eZeroLoad.load, 0);
    assert.equal(eZeroLoad.total, 288);
    assert.equal(eZeroLoad.lossPct, null, 'zero load must yield lossPct === null, never Infinity');

    // Invalid ratedKva / hours -> null
    assert.equal(T.estimateLoss({ noLoadW: 400, ratedLoadW: 2000, ratedKva: 0, loadFactorPct: 50, hours: 720 }).total, null);
    assert.equal(T.estimateLoss({ noLoadW: 400, ratedLoadW: 2000, ratedKva: 500, loadFactorPct: 50, hours: 0 }).total, null);
  }

  // =========================================================================
  // 6. Read-only isolation from DstMaster and DstBilling
  // =========================================================================
  {
    const h = createHarness({ billingSvc: syncedBilling });
    const T = h.DstTransformer;
    const M = h.ctx.DstMaster;

    assert.deepEqual([...M.KINDS], ['unit', 'feeder', 'cabin', 'plan', 'insp']);
    assert.ok(M.save('transformer', { code: 'TR1' }).errors.length > 0);
    const unitsBefore = JSON.stringify(M.list('unit'));
    const feedersBefore = JSON.stringify(M.list('feeder'));
    const cabinsBefore = JSON.stringify(M.list('cabin'));
    assert.equal(M.list('unit').length, 28);
    assert.equal(M.list('feeder').length, 152);
    assert.equal(M.list('cabin').length, 5066);

    h.storageWrites.length = 0;
    billingWriteLog.length = 0;

    // Exercise read-only cross-reference + full CRUD + reset
    assert.ok(T.getUnits().length >= 28);
    assert.equal(T.getFeeders().length, 152);
    assert.equal(T.getMasterCabins().length, 5066);
    T.getBillingCabins();
    const tr = T.create({
      code: 'TR-ISO-1',
      name: 'Isolation test',
      unit: 'PP-CAK',
      feeder: 'GS01-F01',
      linkedCabins: ['PP-CAK-CAB-068A'],
      ratedKva: 630,
      voltageRatio: '22 / 0.4 kV',
    }).record;
    T.getTransformerBillingStats(tr);
    T.summary();
    T.update(tr.id, { ratedKva: 800 });
    T.remove(tr.id);
    T.reset();

    assert.deepEqual([...M.KINDS], ['unit', 'feeder', 'cabin', 'plan', 'insp']);
    assert.equal(JSON.stringify(M.list('unit')), unitsBefore, 'DstMaster units must stay 100% unmutated');
    assert.equal(JSON.stringify(M.list('feeder')), feedersBefore, 'DstMaster feeders must stay 100% unmutated');
    assert.equal(JSON.stringify(M.list('cabin')), cabinsBefore, 'DstMaster cabins must stay 100% unmutated');
    assert.equal(billingWriteLog.length, 0, 'DstBilling localStorage must receive 0 writes');
    assert.equal(JSON.stringify(syncedBilling.getSnapshot()), initialBillingSnapshotJson, 'DstBilling snapshot must stay 100% unmutated');
    assert.equal(billingStore.get('dst_billing_demo_snapshot_v1'), initialBillingRawValue);
    assert.ok(h.storageWrites.every(k => k === T.KEY || k === 'rm:' + T.KEY), `unexpected Storage keys written: ${h.storageWrites.join(', ')}`);
  }

  // =========================================================================
  // 7. Oone Billing cross-reference & cross-unit collision prevention
  // =========================================================================
  {
    // Unsynced state
    const hUnsynced = createHarness({ billingSvc: unsyncedBilling });
    const bcEmpty = hUnsynced.DstTransformer.getBillingCabins();
    assert.equal(bcEmpty.hasData, false);
    assert.deepEqual([...bcEmpty.cabins], []);
    assert.equal(bcEmpty.awaitingCount, 0);
    assert.equal(bcEmpty.totalCabins, 0);

    // Synced real 55 Oone cabins
    const h = createHarness({ billingSvc: syncedBilling });
    const T = h.DstTransformer;
    const bc = T.getBillingCabins();
    assert.equal(bc.hasData, true);
    assert.equal(bc.month, '2026-11');
    assert.equal(bc.totalCabins, 55);
    assert.equal(bc.cabins.length, 55);
    assert.equal(bc.awaitingCount, 55);

    const cab068A = bc.cabins.find(c => c.id === 'PP-CAK-CAB-068A');
    assert.ok(cab068A, 'PP-CAK-CAB-068A must exist in getBillingCabins');
    assert.equal(cab068A.customers, 1);
    assert.equal(cab068A.billedKwh, 86880);
    assert.equal(cab068A.billedKvar, 340);
    assert.equal(cab068A.edcCheckKwh, 85438);
    assert.equal(cab068A.hasOoneTransformer, false);
    assert.equal(cab068A.awaitingMapping, true);
    assert.ok(cab068A.flags.includes('no_transformer'));

    const cab642 = bc.cabins.find(c => c.id === 'PP-OBK-CAB-642');
    assert.ok(cab642);
    assert.equal(cab642.placeKm, 'លើបង្គោលភ្លើង');
    assert.ok(String(cab642.placeKm).includes('បង្គោល'));

    // Link PP-CAK-CAB-068A + PP-WP-CAB-621 and verify aggregation
    const cab621 = bc.cabins.find(c => c.id === 'PP-WP-CAB-621');
    assert.ok(cab621);
    const trCak = T.create({
      code: 'TR-CAK-068A',
      name: 'CAK 068A Transformer',
      unit: 'PP-CAK',
      linkedCabins: ['PP-CAK-CAB-068A'],
      ratedKva: 2000,
      voltageRatio: '22 / 0.4 kV',
    }).record;
    const statsCak = T.getTransformerBillingStats(trCak);
    assert.equal(statsCak.matchedCabins.length, 1);
    assert.equal(statsCak.customerCount, 1);
    assert.equal(statsCak.billedKwh, 86880);
    assert.equal(statsCak.billedKvar, 340);
    assert.equal(statsCak.edcCheckKwh, 85438);

    const bcAfter = T.getBillingCabins();
    assert.equal(bcAfter.awaitingCount, 54);
    assert.equal(T.getBillingCabins({ awaitingOnly: true }).cabins.length, 54);
    assert.equal(bcAfter.cabins.find(c => c.id === 'PP-CAK-CAB-068A').awaitingMapping, false);

    // Cross-unit code collision protection:
    // 1) A transformer in 'KC' linking bare code '068A' must NOT match PP-CAK-CAB-068A
    const trKcBare = T.create({
      code: 'TR-KC-COLLIDE',
      name: 'KC bare code',
      unit: 'KC',
      linkedCabins: ['068A'],
      ratedKva: 250,
      voltageRatio: '22 / 0.4 kV',
    }).record;
    const statsKc = T.getTransformerBillingStats(trKcBare);
    assert.equal(statsKc.matchedCabins.length, 0, 'bare cabin code must never match across unrelated units');
    assert.equal(statsKc.customerCount, 0);
    assert.equal(statsKc.billedKwh, null);

    // 2) Synthetic 2-branch collision where PP-WP and KC both have cabin code '999'
    const collideData = structuredClone(billingData);
    collideData.branches.push({ id: 'KC', code: 'KC', nameKm: 'កំពង់ចាម', nameEn: 'Kampong Cham' });
    collideData.cabins.push(
      { id: 'PP-WP-CAB-999', code: '999', demoCode: 'PP-WP / 999', branchId: 'PP-WP', placeKm: 'លើបង្គោលភ្លើង', placeEn: 'On pole', src: 'oone_demo_anonymized' },
      { id: 'KC-CAB-999', code: '999', demoCode: 'KC / 999', branchId: 'KC', placeKm: 'ក្នុងបន្ទប់ភ្លើង', placeEn: 'In switch room', src: 'oone_demo_anonymized' }
    );
    collideData.installations.push(
      { id: '990001', customerId: '1572', cabinId: 'PP-WP-CAB-999', src: 'oone_demo_anonymized' },
      { id: '990002', customerId: '219306', cabinId: 'KC-CAB-999', src: 'oone_demo_anonymized' },
      { id: '990003', customerId: '231997', cabinId: 'KC-CAB-999', src: 'oone_demo_anonymized' }
    );
    const { svc: collideBilling } = makeBilling(collideData);
    assert.equal((await collideBilling.sync()).ok, true);
    const hc = createHarness({ billingSvc: collideBilling });
    const trWp999 = hc.DstTransformer.create({
      code: 'TR-WP-999',
      name: 'WP 999',
      unit: 'PP-WP',
      linkedCabins: ['999'],
      ratedKva: 160,
      voltageRatio: '22 / 0.4 kV',
    }).record;
    const statsWp999 = hc.DstTransformer.getTransformerBillingStats(trWp999);
    assert.equal(statsWp999.matchedCabins.length, 1, 'unit-qualified code 999 in PP-WP must match only PP-WP-CAB-999');
    assert.equal(statsWp999.matchedCabins[0].id, 'PP-WP-CAB-999');
    assert.equal(statsWp999.customerCount, 1);
  }

  // =========================================================================
  // 8. DstTransformerScreen.mount({}, '/dst/transformers') in 'km' and 'en'
  // =========================================================================
  {
    const h = createHarness({ billingSvc: syncedBilling, roleName: 'role_dst' });
    const Scr = h.DstTransformerScreen;
    assert.ok(Scr, 'js/screens/dst-transformer.js must exist and export DstTransformerScreen');

    const findTabButtons = root => {
      const btns = root.querySelectorAll('button, [role="tab"]');
      const listTab = btns.find(b => /បញ្ជីត្រង់ស្វូ|Transformers/i.test(b.textContent) && !/\+|បង្កើត|Add/i.test(b.textContent));
      const awaitTab = btns.find(b => /កាប៊ីនរង់ចាំ|awaiting/i.test(b.textContent));
      const lossTab = btns.find(b => /Loss ត្រង់ស្វូ|Transformer loss/i.test(b.textContent));
      return { listTab, awaitTab, lossTab };
    };

    for (const lang of ['km', 'en']) {
      h.setLang(lang);
      Scr.mount({}, '/dst/transformers');
      const html = h.rootEl.innerHTML;
      const text = visibleText(html);

      assert.equal(/demo/i.test(text), false, `${lang} screen must contain zero "Demo" text`);
      assert.ok(h.rootEl.querySelector('[data-srch-custom]'), `${lang} screen must include [data-srch-custom] to suppress duplicate SearchKit box`);

      assert.equal(h.rootEl.querySelectorAll('#dtr-add-btn, [data-dtr-open-create]').length, 1,
        `${lang} empty state offers one create action`);
      assert.equal(h.rootEl.querySelectorAll('.dtr-filters').length, 0,
        `${lang} no filters until a transformer exists`);

      assert.equal(h.rootEl.querySelectorAll('.filter-bar').length, 1, `${lang} one shared toolbar`);
      assert.equal(h.rootEl.querySelectorAll('.filter-bar .view-btn').length, 3, `${lang} exactly three views use the toolbar`);
      assert.equal(h.rootEl.querySelectorAll('[data-dtr-tab]').length, 3, `${lang} must expose exactly three tabs`);
      assert.equal(h.rootEl.querySelectorAll('.kpi-grid .elms-kpi').length, 3, `${lang} standard distribution KPIs`);

      // 3 KPI cards
      const kpis = h.rootEl.querySelectorAll('.kpi-card');
      assert.equal(kpis.length, 3, `${lang} screen must render 3 KPI cards`);

      // Exactly 3 tabs, with one bilingual loss view
      const { listTab, awaitTab, lossTab } = findTabButtons(h.rootEl);
      assert.ok(listTab && awaitTab && lossTab, `${lang} screen must render all 3 tabs`);
      assert.match(lossTab.textContent, lang === 'km' ? /Loss ត្រង់ស្វូ/ : /Transformer loss/i,
        `${lang} third tab label must be localized`);
      assert.equal(h.rootEl.querySelectorAll('[data-dtr-tab="loss"]').length, 1,
        `${lang} must expose one loss tab, not separate estimator and data tabs`);

      // Hierarchy order in header
      if (lang === 'km') {
        const sub = h.rootEl.querySelector('.page-header p')?.textContent || '';
        assert.ok(sub.includes('ត្រង់ស្វូ') && sub.includes('កាប៊ីន'));
        assert.ok(sub.indexOf('ត្រង់ស្វូ') < sub.indexOf('កាប៊ីន'));
      } else {
        const sub = (h.rootEl.querySelector('.page-header p')?.textContent || '').toLowerCase();
        assert.ok(sub.includes('transformer') && sub.includes('cabin'));
        assert.ok(sub.indexOf('transformer') < sub.indexOf('cabin'));
      }

      // Switch to Tab 2: Cabins awaiting transformer -> 55 real Oone cabins rendered with data-record-details
      h.dom.clickEl(awaitTab);
      const tab2Text = visibleText(h.rootEl.innerHTML);
      assert.equal(/demo/i.test(tab2Text), false, `${lang} Tab 2 must contain zero "Demo" text`);
      const awaitingRows = h.rootEl.querySelectorAll('table.data-table tbody tr[data-record-details]');
      assert.equal(awaitingRows.length, 55, `${lang} Tab 2 must render all 55 real Oone Billing cabins with data-record-details`);
      assert.ok(tab2Text.includes('PP-CAK') && tab2Text.includes('068A'));
      assert.ok(tab2Text.includes('PP-OBK') && tab2Text.includes('642'));

      // Click "+ Create & link transformer" on PP-OBK-CAB-642 ('លើបង្គោលភ្លើង' -> installType 'pole')
      const row642 = awaitingRows.find(r => r.textContent.includes('642') && r.textContent.includes('PP-OBK'));
      assert.ok(row642, 'row for PP-OBK / 642 must be present');
      const linkBtn642 = row642.querySelector('button');
      assert.ok(linkBtn642, 'row for PP-OBK / 642 must have a quick link button');
      h.dom.clickEl(linkBtn642);

      const modal642 = h.modalContainer.querySelector('[data-dtr-modal]');
      assert.ok(modal642, 'clicking quick link must open modal in #modal-container with data-dtr-modal');
      assert.equal(/demo/i.test(visibleText(modal642.innerHTML)), false, `${lang} modal must contain zero "Demo" text`);
      assert.equal(modal642.querySelectorAll('details.dtr-form-details').length, 0,
        `${lang} create form must not render the additional-information disclosure`);
      for (const id of ['dtr-f-brand', 'dtr-f-serial', 'dtr-f-mv', 'dtr-f-lv', 'dtr-f-remarks']) {
        assert.equal(modal642.querySelector(`#${id}`), null, `${lang} create form must omit #${id}`);
      }
      assert.equal(modal642.querySelector('label[for="dtr-f-unit"]').textContent.trim().startsWith(lang === 'km' ? 'សាខា' : 'Unit / Branch'), true,
        `${lang} unit field must use the intended label`);
      assert.equal(modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-opt').length, 0,
        `${lang} cabin picker must not render candidate cards before search`);
      assert.equal(modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-group').length, 0,
        `${lang} cabin picker must not render bulk candidate groups before search`);
      const cabinLabel = modal642.querySelector('label[for="dtr-cab-toggle"]');
      const cabinBox = modal642.querySelector('#dtr-cab-box');
      const cabinMenu = modal642.querySelector('#dtr-cab-menu');
      const cabinToggle = modal642.querySelector('#dtr-cab-toggle');
      const cabinQuery = modal642.querySelector('#dtr-cab-q');
      assert.ok(cabinBox && cabinLabel && cabinLabel.parentElement.querySelector('#dtr-cab-box') === cabinBox,
        `${lang} selection controls must sit inside the linked-cabins field`);
      assert.equal(modal642.querySelectorAll('.dtr-cab-picker').length, 0,
        `${lang} cabin picker must not render a separate panel`);
      for (const selector of ['#dtr-cab-toggle', '#dtr-cab-select-value', '#dtr-cab-chips', '#dtr-cab-menu', '#dtr-cab-q', '#dtr-cab-lists']) {
        assert.ok(cabinBox.querySelector(selector), `${lang} ${selector} must be inside the linked-cabins field`);
      }
      assert.equal(cabinBox.querySelector('#dtr-cab-manual'), null,
        `${lang} cabin field must not include manual-code entry`);
      assert.equal(cabinBox.querySelector('#dtr-cab-mapping-hint'), null,
        `${lang} cabin field must not include a mapping hint`);
      assert.equal(cabinBox.querySelector('#dtr-cab-q').getAttribute('aria-describedby'), null,
        `${lang} cabin search must not reference the removed mapping hint`);
      assert.doesNotMatch(cabinLabel.textContent, /ជ្រើសបានច្រើន|ស្រេចចិត្ត|multi-select|optional/i,
        `${lang} cabin label must not include extra selection or optional markers`);
      assert.doesNotMatch(cabinBox.textContent, /បន្ថែមកូដ|សូមផ្ទៀងផ្ទាត់ mapping កាប៊ីនមុនប្រើ|ស្វែងរកតាមឈ្មោះ ឬលេខកូដកាប៊ីន|add code|verify cabin mapping|search by cabin name or code/i,
        `${lang} cabin field must omit removed helper copy`);
      assert.match(cabinBox.querySelector('#dtr-cab-q').getAttribute('placeholder'),
        lang === 'km' ? /ស្វែងរកកាប៊ីន Oone/ : /Search Oone cabins/,
        `${lang} cabin search placeholder must remain`);
      assert.equal(cabinToggle.tagName, 'BUTTON', `${lang} cabin selector must support native keyboard activation`);
      assert.equal(cabinToggle.type, 'button');
      assert.equal(cabinToggle.getAttribute('aria-expanded'), 'false');
      assert.equal(cabinToggle.getAttribute('aria-controls'), 'dtr-cab-menu');
      assert.equal(cabinMenu.hidden, true, `${lang} closed cabin selector must hide the search input`);
      assert.ok(cabinMenu.querySelector('#dtr-cab-q'), `${lang} search input must be inside the opened dropdown`);
      assert.equal(modal642.querySelector('#dtr-cab-select-value').textContent.includes('642'), true,
        `${lang} closed selector must summarize the selected cabin`);
      assert.equal(modal642.querySelector('#dtr-cab-lists').textContent.trim(), '',
        `${lang} cabin field must not render an empty-query helper`);
      const selectedChip = modal642.querySelector('#dtr-cab-chips [data-dtr-rm-cab]');
      assert.ok(selectedChip && selectedChip.getAttribute('data-dtr-rm-cab') === 'PP-OBK-CAB-642',
        `${lang} preselected cabin must remain visible as a removable chip`);

      assert.ok(cabinToggle, `${lang} cabin field must have a dropdown affordance`);
      h.dom.clickEl(cabinToggle);
      assert.ok(cabinBox.classList.contains('is-open'),
        `${lang} clicking the closed selector must open results with an empty query`);
      assert.equal(cabinMenu.hidden, false);
      const emptyQueryOptions = modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-opt');
      assert.ok(emptyQueryOptions.length > 0 && emptyQueryOptions.length <= 40,
        `${lang} empty-query dropdown must be bounded across cabin sources`);
      for (const group of modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-group')) {
        assert.ok(group.querySelectorAll('.dtr-cab-opt').length <= 20,
          `${lang} empty-query dropdown must show at most 20 options per source`);
      }

      h.dom.clickEl(cabinToggle);
      assert.equal(cabinBox.classList.contains('is-open'), false,
        `${lang} dropdown affordance must close an open menu`);
      assert.equal(modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-opt').length, 0);
      h.dom.clickEl(cabinToggle);
      assert.equal(cabinBox.classList.contains('is-open'), true,
        `${lang} dropdown affordance must open the menu`);
      const escapeEvent = { type: 'keydown', key: 'Escape', preventDefault() { this.defaultPrevented = true; } };
      h.ctx.document.dispatchEvent(escapeEvent);
      assert.equal(cabinBox.classList.contains('is-open'), false,
        `${lang} Escape must close the cabin dropdown first`);
      assert.equal(h.modalContainer.querySelector('[data-dtr-modal]'), modal642,
        `${lang} closing the dropdown with Escape must leave the form open`);

      h.dom.clickEl(cabinBox);
      assert.equal(cabinBox.classList.contains('is-open'), true,
        `${lang} clicking the cabin field must open the menu`);
      h.dom.clickEl(modal642.querySelector('#dtr-f-name'));
      assert.equal(cabinBox.classList.contains('is-open'), false,
        `${lang} clicking outside the cabin field must close its dropdown`);
      assert.equal(cabinMenu.hidden, true);
      assert.equal(h.modalContainer.querySelector('[data-dtr-modal]'), modal642,
        `${lang} clicking outside the dropdown must not close the form`);

      h.dom.clickEl(cabinToggle);
      h.dom.inputEl(cabinQuery, 'PP-OBK-CAB-642');
      const exactMatches = modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-opt');
      assert.ok(exactMatches.length > 0 && exactMatches.length < emptyQueryOptions.length,
        `${lang} typing must filter the open dropdown`);
      h.dom.inputEl(cabinQuery, 'PP');
      const cabinGroups = modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-group');
      const cabinOptions = modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-opt');
      assert.ok(cabinBox.querySelectorAll('.dtr-cab-opt').length > 0,
        `${lang} bounded result choices must stay inside the linked-cabins field`);
      assert.ok(cabinOptions.length > 0 && cabinOptions.length <= 40,
        `${lang} search results must be present and bounded across Oone and DP cabins`);
      assert.ok(cabinGroups.length > 0);
      for (const group of cabinGroups) {
        assert.ok(group.querySelectorAll('.dtr-cab-opt').length <= 20,
          `${lang} each cabin source must show at most 20 search results`);
      }
      const additionalCabin = cabinOptions.find(option => !option.className.includes('is-on'));
      assert.ok(additionalCabin, `${lang} search must offer an unselected cabin to add`);
      const additionalCabinCode = additionalCabin.getAttribute('data-dtr-toggle-cab');
      h.dom.clickEl(additionalCabin);
      assert.equal(cabinBox.classList.contains('is-open'), true,
        `${lang} selecting an option must keep the dropdown open for multi-select`);
      assert.equal(modal642.querySelectorAll('#dtr-cab-lists [data-dtr-toggle-cab]')
        .find(option => option.getAttribute('data-dtr-toggle-cab') === additionalCabinCode)
        .getAttribute('aria-pressed'), 'true',
        `${lang} selected options must expose their pressed state`);
      assert.equal(modal642.querySelectorAll('#dtr-cab-chips .dtr-chip').length, 2,
        `${lang} picker must keep multi-select behavior`);
      const removeInitialCabin = modal642.querySelectorAll('#dtr-cab-chips [data-dtr-rm-cab]')
        .find(button => button.getAttribute('data-dtr-rm-cab') === 'PP-OBK-CAB-642');
      h.dom.clickEl(removeInitialCabin);
      assert.equal(modal642.querySelectorAll('#dtr-cab-chips .dtr-chip').length, 1);
      assert.ok(modal642.querySelectorAll('#dtr-cab-chips [data-dtr-rm-cab]')
        .some(button => button.getAttribute('data-dtr-rm-cab') === additionalCabinCode),
        `${lang} removing one chip must preserve other selected cabins`);
      const removeRemainingCabin = modal642.querySelector(`#dtr-cab-chips [data-dtr-rm-cab="${additionalCabinCode}"]`);
      h.dom.clickEl(removeRemainingCabin);
      assert.equal(modal642.querySelectorAll('#dtr-cab-chips .dtr-chip').length, 0);
      assert.equal(modal642.querySelector('#dtr-cab-select-value').textContent, '—',
        `${lang} empty closed selector value must use the native-select placeholder`);
      assert.ok(modal642.querySelector('#dtr-cab-select-value').classList.contains('is-placeholder'));
      h.dom.inputEl(cabinQuery, '');
      const emptyAfterClear = modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-opt');
      assert.ok(emptyAfterClear.length > 0 && emptyAfterClear.length <= 40,
        `${lang} clearing cabin search must show bounded options`);
      assert.equal(modal642.querySelectorAll('#dtr-cab-lists .dtr-cab-empty').length, 0,
        `${lang} clearing cabin search must not show helper text`);
      assert.ok(modal642.querySelector('#dtr-f-status'), `${lang} operational status must remain visible`);
      assert.ok(modal642.querySelector('#dtr-f-p0') && modal642.querySelector('#dtr-f-pk'),
        `${lang} loss calculation fields must remain visible`);
      const requiredFormLabels = ['code', 'name', 'unit', 'kva', 'vr'].map(id =>
        modal642.querySelector(`label[for="dtr-f-${id}"]`)
      );
      assert.ok(requiredFormLabels.every(label => label && label.querySelector('.req')),
        `${lang} code, name, unit, capacity, and voltage ratio must retain required markers`);
      const feederLabel = modal642.querySelector('label[for="dtr-f-feeder"]');
      const p0Label = modal642.querySelector('label[for="dtr-f-p0"]');
      const pkLabel = modal642.querySelector('label[for="dtr-f-pk"]');
      const optionalText = lang === 'km' ? 'ស្រេចចិត្ត' : 'Optional';
      for (const [field, label] of [['feeder', feederLabel], ['P0', p0Label], ['Pk', pkLabel]]) {
        assert.ok(label && !label.textContent.includes(optionalText), `${lang} ${field} must not show an optional label`);
        assert.equal(label.querySelector('.req'), null, `${lang} ${field} must not appear required`);
      }
      assert.match(modal642.querySelector('#dtr-feeder-hint').textContent,
        lang === 'km' ? /ផ្ទៀងផ្ទាត់.*mapping.*មុនប្រើ/ : /verify feeder mapping before use/i,
        `${lang} feeder mapping must be verified before use`);
      const lossInputHint = modal642.querySelector('#dtr-f-p0').parentElement.parentElement.nextElementSibling;
      assert.match(lossInputHint.textContent,
        lang === 'km' ? /ប៉ាន់ស្មាន Loss P0\/Pk.*មិនមែនជាតម្លៃវាស់វែង/ : /P0\/Pk loss estimates.*not measured readings/i,
        `${lang} P0/Pk must be explained as optional estimate inputs, not measured readings`);
      const selects642 = modal642.querySelectorAll('select');
      const installSelect642 = selects642.find(s => s.querySelectorAll('option').some(o => o.value === 'switch_room'));
      assert.ok(installSelect642, 'modal must include installType select');
      assert.equal(installSelect642.value, 'pole', `${lang} PP-OBK-CAB-642 ('លើបង្គោលភ្លើង') must prefill installType='pole'`);

      // Unmount cleans up screen-owned modal
      Scr.unmount();
      assert.equal(h.modalContainer.querySelectorAll('[data-dtr-modal]').length, 0, `${lang} unmount() must remove [data-dtr-modal] modals`);

      // Re-mount and check PP-CAK-CAB-068A ('ក្នុងបន្ទប់ភ្លើង' -> installType 'switch_room')
      Scr.mount({}, '/dst/transformers');
      h.dom.clickEl(findTabButtons(h.rootEl).awaitTab);
      const row068A = h.rootEl.querySelectorAll('table.data-table tbody tr[data-record-details]')
        .find(r => r.textContent.includes('068A') && r.textContent.includes('PP-CAK'));
      assert.ok(row068A);
      h.dom.clickEl(row068A.querySelector('button'));
      const modal068A = h.modalContainer.querySelector('[data-dtr-modal]');
      assert.ok(modal068A);
      const installSelect068A = modal068A.querySelectorAll('select').find(s => s.querySelectorAll('option').some(o => o.value === 'switch_room'));
      assert.equal(installSelect068A.value, 'switch_room', `${lang} PP-CAK-CAB-068A ('ក្នុងបន្ទប់ភ្លើង') must prefill installType='switch_room'`);
      Scr.unmount();

      // Switch to Tab 3: consolidated transformer loss summary and monthly table
      Scr.mount({}, '/dst/transformers');
      h.dom.clickEl(findTabButtons(h.rootEl).lossTab);
      const tab3Text = visibleText(h.rootEl.innerHTML);
      assert.equal(/demo/i.test(tab3Text), false, `${lang} Tab 3 must contain zero "Demo" text`);
      assert.equal(/dtr-guide|dtr-chain/i.test(h.rootEl.innerHTML), false, `${lang} Tab 3 must not render the removed 3-level loss guide`);
      const emptyLossCard = h.rootEl.querySelector('.dtr-loss-card');
      assert.ok(emptyLossCard, `${lang} Tab 3 must render the unified loss card`);
      assert.equal(h.rootEl.querySelectorAll('#dtr-loss-results .card').length, 1,
        `${lang} empty loss state must contain exactly one card`);
      assert.equal(emptyLossCard.querySelectorAll('.card').length, 0,
        `${lang} empty loss card must not contain nested cards`);
      assert.equal(emptyLossCard.querySelector('.card-body').textContent.trim(),
        lang === 'km' ? 'មិនមានទិន្នន័យ' : 'No data',
        `${lang} empty loss card body must contain only the localized short message`);
      assert.equal(emptyLossCard.querySelectorAll('.dtr-auto-summary, .dtr-auto-needs, p, button').length, 0,
        `${lang} empty loss state must not show readiness details or extra actions`);
      assert.equal(h.rootEl.querySelectorAll('.dtr-loss-table table.data-table').length, 0,
        `${lang} empty loss state must not render a duplicate or empty monthly table`);
      Scr.unmount();

      // Leaving route resets screen state back to Tab 1
      h.ctx.document.dispatchEvent(new h.ctx.CustomEvent('lms:routechange', { detail: { path: '/dashboard' } }));
    }

    // Create a transformer & verify Tab 1 row + data-record-details + inspect modal
    h.setLang('km');
    h.DstTransformer.create({
      code: 'TR-SCR-068A',
      name: 'CAK 068A Main Transformer',
      unit: 'PP-CAK',
      feeder: 'GS01-F01',
      linkedCabins: ['PP-CAK-CAB-068A'],
      installType: 'switch_room',
      ratedKva: 2000,
      voltageRatio: '22 / 0.4 kV',
      noLoadW: 1800,
      ratedLoadW: 14500,
      brand: 'ABB',
      serial: 'SN-SCR-068A',
      mvMeterId: 'MV-SCR-068A',
      lvMeterId: 'LV-SCR-068A',
      status: 'active',
      remarks: 'Main substation transformer',
    });
    Scr.mount({}, '/dst/transformers');
    h.dom.clickEl(findTabButtons(h.rootEl).listTab);
    assert.ok(h.rootEl.querySelector('.filter-bar #dtr-q'), 'The toolbar includes search for a populated list');
    assert.equal(h.rootEl.querySelector('#dtr-gis'), null, 'the transformer list has no GIS filter');
    assert.doesNotMatch(visibleText(h.rootEl.innerHTML), /GIS/i, 'transformer UI must not expose GIS workflow');
    const listRows = h.rootEl.querySelectorAll('table.data-table tbody tr[data-record-details]');
    assert.equal(listRows.length, 1, 'Tab 1 must render created transformer row with data-record-details');
    assert.ok(listRows[0].textContent.includes('TR-SCR-068A'));
    assert.ok(visibleText(h.rootEl.innerHTML).includes('86,880'), 'KPI/table must show linked Oone Billing kWh (86,880)');

    // Click inspect button on row 1 and verify detail modal renders linked billing & loss info
    const inspectBtn = listRows[0].querySelector('button');
    assert.ok(inspectBtn, 'row must have action button');
    h.dom.clickEl(inspectBtn);
    const detailModal = h.modalContainer.querySelector('[data-dtr-modal]');
    assert.ok(detailModal, 'inspecting row must open detail modal in #modal-container');
    const modalText = visibleText(detailModal.innerHTML);
    assert.doesNotMatch(modalText, /GIS/i, 'transformer details must not expose GIS metadata');
    assert.ok(modalText.includes('TR-SCR-068A'), 'detail modal must show transformer code');
    assert.ok(modalText.includes('86,880'), 'detail modal must show linked Oone Billing kWh');
    assert.ok(modalText.includes('068A'), 'detail modal must show linked Oone cabin');
    for (const value of ['ABB', 'SN-SCR-068A', 'MV-SCR-068A', 'LV-SCR-068A', 'Main substation transformer']) {
      assert.ok(modalText.includes(value), `read-only detail modal must retain saved metadata: ${value}`);
    }
    assert.equal(/demo/i.test(modalText), false);

    // Editing unrelated fields must preserve metadata not exposed in the form.
    Scr.unmount();
    Scr.mount({}, '/dst/transformers');
    const editRow = h.rootEl.querySelector('table.data-table tbody tr[data-record-details]');
    const editBtn = editRow && editRow.querySelector('[data-dtr-edit]');
    assert.ok(editBtn, 'populated transformer row must offer edit');
    h.dom.clickEl(editBtn);
    const editModal = h.modalContainer.querySelector('[data-dtr-modal]');
    assert.ok(editModal, 'edit button must open a form modal');
    assert.equal(editModal.querySelectorAll('details.dtr-form-details').length, 0,
      'edit form must not render the additional-information disclosure');
    for (const id of ['dtr-f-brand', 'dtr-f-serial', 'dtr-f-mv', 'dtr-f-lv', 'dtr-f-remarks']) {
      assert.equal(editModal.querySelector(`#${id}`), null, `edit form must omit #${id}`);
    }
    assert.ok(editModal.querySelector('#dtr-f-status') && editModal.querySelector('#dtr-f-kva'),
      'status and calculation fields must remain available while editing');
    editModal.querySelector('#dtr-f-name').value = 'CAK 068A Main Transformer (updated)';
    h.dom.clickEl(editModal.querySelector('[data-dtr-save]'));
    const savedTransformer = h.DstTransformer.list().find(t => t.code === 'TR-SCR-068A');
    assert.equal(savedTransformer.brand, 'ABB');
    assert.equal(savedTransformer.serial, 'SN-SCR-068A');
    assert.equal(savedTransformer.mvMeterId, 'MV-SCR-068A');
    assert.equal(savedTransformer.lvMeterId, 'LV-SCR-068A');
    assert.equal(savedTransformer.remarks, 'Main substation transformer');
    Scr.unmount();
    assert.equal(h.modalContainer.querySelectorAll('[data-dtr-modal]').length, 0);

    // The single loss tab exposes an explicitly labeled estimate, readiness, and searchable incomplete rows.
    const incompleteLossTransformer = h.DstTransformer.create({
      code: 'TR-SCR-INCOMPLETE',
      name: 'Transformer missing loss parameters',
      unit: 'PP-CAK',
      feeder: 'GS01-F01',
      linkedCabins: ['PP-CAK-CAB-068A'],
      ratedKva: 2000,
      voltageRatio: '22 / 0.4 kV',
      status: 'active',
    });
    assert.equal(incompleteLossTransformer.ok, true);
    h.ctx.DataService.setMonth('2026-11');
    h.setLang('en');
    Scr.mount({}, '/dst/transformers');
    h.dom.clickEl(findTabButtons(h.rootEl).lossTab);
    const assertEstimateLabels = lang => {
      const text = visibleText(h.rootEl.innerHTML);
      if (lang === 'en') {
        assert.match(text, /Estimated monthly transformer loss/);
        assert.match(text, /Estimate from P0\/Pk and average monthly load/);
        assert.match(text, /not measured Primary-to-Secondary loss/);
        assert.match(text, /must not be subtracted from a metered residual/);
        assert.match(text, /Estimated transformer loss/);
        assert.match(text, /Estimated loss %/);
        assert.match(text, /Est\. P0 \(kWh\)/);
        assert.match(text, /Est\. Pk \(kWh\)/);
        assert.match(text, /Estimated total loss \(kWh\)/);
        assert.match(text, /Avg\. monthly load %/);
        assert.match(text, /EDC CHECK when available, otherwise Billing/);
      } else {
        assert.match(text, /ការប៉ាន់ស្មាន Loss ត្រង់ស្វូប្រចាំខែ/);
        assert.match(text, /ប៉ាន់ស្មានពី P0\/Pk និងបន្ទុកមធ្យមប្រចាំខែ/);
        assert.match(text, /មិនមែនជាការវាស់ Loss ពី Primary ទៅ Secondary/);
        assert.match(text, /មិនត្រូវដកចេញពី residual ដែលបានវាស់ដោយម៉ែត្រ/);
        assert.match(text, /Loss ត្រង់ស្វូសរុបប៉ាន់ស្មាន/);
        assert.match(text, /ភាគរយ Loss ប៉ាន់ស្មាន/);
        assert.match(text, /ប៉ាន់ស្មាន P0 \(kWh\)/);
        assert.match(text, /ប៉ាន់ស្មាន Pk \(kWh\)/);
        assert.match(text, /Loss សរុបប៉ាន់ស្មាន \(kWh\)/);
        assert.match(text, /បន្ទុកមធ្យមប្រចាំខែ %/);
        assert.match(text, /EDC CHECK ប្រសិនបើមាន បើមិនដូច្នោះទេប្រើ Billing/);
      }
      assert.match(text, lang === 'en' ? /Estimated/ : /ប៉ាន់ស្មាន/,
        `${lang} complete-row status and calculated filter must identify estimates`);
      assert.ok(h.rootEl.querySelector('#dtr-loss-status').textContent.includes(lang === 'en' ? 'Estimated' : 'ប៉ាន់ស្មាន'),
        `${lang} status filter label must identify estimates`);
    };
    assertEstimateLabels('en');
    Scr.unmount();
    h.setLang('km');
    Scr.mount({}, '/dst/transformers');
    h.dom.clickEl(findTabButtons(h.rootEl).lossTab);
    assertEstimateLabels('km');
    Scr.unmount();
    h.setLang('en');
    Scr.mount({}, '/dst/transformers');
    h.dom.clickEl(findTabButtons(h.rootEl).lossTab);

    const lossQuery = h.rootEl.querySelector('.filter-bar #dtr-loss-q');
    assert.ok(lossQuery, 'the loss tab must provide focused loss-data search');
    assert.ok(h.rootEl.querySelector('.filter-bar #dtr-loss-status'), 'the loss tab must filter calculated and incomplete rows');
    assert.ok(h.rootEl.querySelector('.dtr-auto-summary .dtr-auto-needs'), 'readiness must remain visible alongside the loss table');
    const populatedLossCard = h.rootEl.querySelector('.dtr-loss-card');
    assert.ok(populatedLossCard, 'the populated view must use the unified loss card');
    assert.equal(h.rootEl.querySelectorAll('#dtr-loss-results .card').length, 1,
      'the populated loss view must contain exactly one card');
    assert.equal(populatedLossCard.querySelectorAll('.card').length, 0,
      'the populated loss card must not contain nested cards');
    assert.equal(h.rootEl.querySelectorAll('.dtr-loss-table table.data-table').length, 1,
      'the consolidated loss tab must render exactly one monthly loss table');
    const lossRows = () => h.rootEl.querySelectorAll('table.data-table tbody tr[data-dtr-loss-row]');
    assert.equal(lossRows().length, 2, 'the loss tab must render one calculated and one incomplete real transformer row');
    const completeLossRow = lossRows().find(r => r.textContent.includes('TR-SCR-068A'));
    const incompleteLossRow = lossRows().find(r => r.textContent.includes('TR-SCR-INCOMPLETE'));
    assert.ok(completeLossRow && /EDC CHECK/.test(completeLossRow.textContent), 'monthly output must identify the EDC CHECK source');
    assert.ok(/Estimated/.test(completeLossRow.textContent), 'complete rows must have an explicit estimated status');
    assert.ok(incompleteLossRow && /kVA\s*\/\s*P0\s*\/\s*Pk missing/i.test(incompleteLossRow.textContent),
      'incomplete rows must explain that transformer loss parameters are missing');
    assert.match(visibleText(h.rootEl.innerHTML), /A dash means the value could not be estimated/i,
      'the table must explain the incomplete-value markers');
    h.dom.inputEl(lossQuery, 'TR-SCR-068A');
    assert.equal(lossRows().length, 1, 'loss-data search must filter transformer rows');
    h.dom.inputEl(lossQuery, 'kVA / P0 / Pk missing');
    assert.equal(lossRows().length, 1, 'loss-data search must find incomplete-value reasons');
    h.dom.inputEl(lossQuery, 'no matching transformer');
    assert.equal(lossRows().length, 0, 'loss-data search must show no matching rows when unmatched');
    h.dom.inputEl(lossQuery, '');
    h.dom.changeEl(h.rootEl.querySelector('#dtr-loss-status'), 'incomplete');
    assert.equal(lossRows().length, 1, 'status filter must isolate incomplete rows');
    h.dom.changeEl(h.rootEl.querySelector('#dtr-loss-status'), '');
    assert.equal(lossRows().length, 2, 'clearing status filter must restore all loss rows');
    Scr.unmount();

    // Verify read-only role_loss UI hides create/edit buttons while still rendering KPIs and awaiting cabins
    h.setRole('role_loss', false);
    Scr.mount({}, '/dst/transformers');
    assert.equal(h.rootEl.querySelectorAll('#dtr-add-btn, [data-dtr-open-create], [data-dtr-edit], [data-dtr-del], [data-dtr-verify]').length, 0,
      'role_loss read-only view must not expose create/edit/delete buttons');
    assert.equal(/demo/i.test(visibleText(h.rootEl.innerHTML)), false);
    Scr.unmount();
  }

  // Final check: original Oone Billing dataset never modified
  assert.equal(billingWriteLog.length, 0);
  assert.equal(JSON.stringify(syncedBilling.getSnapshot()), initialBillingSnapshotJson);

  console.log('PASS: DstTransformer CRUD, validation, permissions, IEC estimator, Oone cross-reference, isolation, and DstTransformerScreen checks');
}

run().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
