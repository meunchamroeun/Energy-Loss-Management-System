'use strict';
/* ═══════════════════════════════════════════════════════════
   GridFlow — illustrated energy flow for the Dashboard.
   A drawn scene, from the plant to the customers: the plant with its
   Main and Backup meters (A), HV lines on towers, the grid substation
   with its line meters (B), distribution and the customers. Energy runs
   along the wires; at each loss point a red drop falls into the loss
   figure. Direct supply 22/35 kV (A(DS)) leaves the plant on its own arc.
   Motion is CSS only: paused by the card's button, and off with
   prefers-reduced-motion (WCAG 2.2.2 pause, stop, hide).
   ═══════════════════════════════════════════════════════════ */
const GridFlow = (() => {
  const L = (km, en) => i18n.L(km, en);
  const W = 1200, H = 370, GY = 252;                 /* scene size, ground line */
  const C = { gen: '#7C9BFF', trn: '#38BDF8', dst: '#2DD4BF', cus: '#34D399', loss: '#F87171', ds: '#A78BFA' };
  const g = v => v === null || v === undefined ? '—' : UI.mwh(v, 1);
  const PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>';
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = () => Storage.get('motion') !== 'off' && !reduced();

  /* ── drawn parts ── */
  const meter = (x, y, label, col) => `<g class="g2-meter" transform="translate(${x},${y})">
      <rect width="26" height="34" rx="4"/><rect x="4" y="5" width="18" height="8" rx="1.5" class="scr" style="fill:${col}"/>
      <circle cx="8" cy="22" r="1.6"/><circle cx="13" cy="22" r="1.6"/><circle cx="18" cy="22" r="1.6"/>
      <text x="13" y="48" text-anchor="middle" class="g2-ml">${UI.esc(label)}</text></g>`;
  const tower = x => `<g class="g2-tower">
      <path d="M${x},88 L${x - 30},${GY} M${x},88 L${x + 30},${GY} M${x - 26},108 L${x + 26},108 M${x - 20},132 L${x + 20},132
        M${x - 22},${GY - 60} L${x + 22},${GY - 60} M${x - 14},132 L${x + 22},${GY - 60} M${x + 14},132 L${x - 22},${GY - 60}
        M${x - 22},${GY - 60} L${x + 30},${GY} M${x + 22},${GY - 60} L${x - 30},${GY}"/></g>`;
  const house = (x, w) => `<g class="g2-house"><path d="M${x},${GY} V${GY - 38} L${x + w / 2},${GY - 64} L${x + w},${GY - 38} V${GY} Z" class="wall"/>
      <path d="M${x - 6},${GY - 36} L${x + w / 2},${GY - 68} L${x + w + 6},${GY - 36}" class="roof"/>
      <rect x="${x + w / 2 - 7}" y="${GY - 22}" width="14" height="22" class="door"/><rect x="${x + 8}" y="${GY - 32}" width="12" height="10" class="win"/><rect x="${x + w - 20}" y="${GY - 32}" width="12" height="10" class="win"/></g>`;
  const tag = (cx, w, name, val, sub, col, key, hit) => `<g class="g2-tag g2-hit" data-g2="${hit}" tabindex="0" role="button" transform="translate(${cx - w / 2},12)">
      <rect width="${w}" height="54" rx="10" style="stroke:${col}"/><circle cx="16" cy="18" r="5" style="fill:${col}"/>
      <text x="28" y="22" class="g2-tn">${UI.esc(name)}</text>
      <text x="14" y="45" class="g2-tv"><tspan class="num" data-to="${val === null ? '' : val / 1e3}" data-dec="1" data-key="${key}">${g(val)}</tspan><tspan class="g2-tu">${val === null ? '' : ' MWh'}</tspan>${sub ? `<tspan class="g2-ts" dx="8">${UI.esc(sub)}</tspan>` : ''}</text></g>`;
  const badge = (cx, n, kwh, pct, wait, key) => `<g class="g2-badge g2-hit${wait ? ' pend' : ''}" data-g2="${key}" transform="translate(${cx - 110},300)" tabindex="0" role="button"
      aria-label="${UI.esc(n)}: ${wait ? L('រង់ចាំ Billing', 'waiting for billing') : UI.num(pct, 2) + '% · ' + g(kwh) + ' MWh'}">
      <rect width="220" height="56" rx="12"/><text x="110" y="22" text-anchor="middle" class="g2-bn">${UI.esc(n)}</text>
      <text x="110" y="44" text-anchor="middle" class="g2-bv">${wait ? L('រង់ចាំ Billing', 'Waiting for billing') : `${UI.num(pct, 2)}% · ${g(kwh)} MWh`}</text></g>`;
  const leak = (x, y1, wait, d) => `<path d="M${x},${y1} L${x},300" class="g2-leak${wait ? ' pend' : ''}"/>` +
    (wait ? '' : `<circle cx="${x}" cy="${y1}" r="4" class="g2-drop" style="--fall:${300 - y1}px;--dl:${d}s"/>`);

  let _b = null;
  function html(b) {
    _b = b;
    if (!b || !isFinite(b.aTrn)) {
      const lm = DataService.latestDataMonth();
      return `<div class="gf-card g2 mb-md">
      <div class="gf-head"><div><div class="gf-title">${UI.icon('zap', { cls: 'ic-inline' })} ${L('លំហូរថាមពល', 'Energy flow')}</div>
        <div class="gf-subt">${L('ពីរោងចក្រដល់អតិថិជន', 'From the plant to the customers')} · ${UI.monthLabel(b ? b.month : DataService.getMonth())}</div></div></div>
      <div class="gf-empty">${UI.icon('clock', { size: 28 })}
        <div><strong>${L('ខែ ', 'No figures yet for ')}${UI.monthLabel(b ? b.month : DataService.getMonth())}${L(' មិនទាន់មានទិន្នន័យ', '')}</strong>
        <div class="muted-sm">${L('លំហូរថាមពលបង្ហាញពេលថាមពលចេញ A ពីផលិតកម្ម និងថាមពលនៅអនុស្ថានីយ៍មានរួច។ ខែចុងក្រោយដែលមានទិន្នន័យ៖ ', 'The flow shows once energy out A from Generation and the energy at the substations are in. Latest month with figures: ')}${UI.monthLabel(lm)}</div></div>
        <button class="btn btn-primary btn-sm" data-go-latest="${lm}">${L('មើល ', 'View ')}${UI.monthLabel(lm)}</button></div></div>`;
    }
    const wait = b.dst.sold === null;
    const wire = (d, col, cls = '') => `<path d="${d}" class="g2-w ${cls}" style="stroke:${col}"/><path d="${d}" class="g2-flow ${cls}" style="stroke:${col}"/>`;
    const motionOn = on();
    return `<div class="gf-card g2 mb-md">
      <div class="gf-head">
        <div><div class="gf-title">${UI.icon('zap', { cls: 'ic-inline' })} ${L('លំហូរថាមពល', 'Energy flow')}</div>
          <div class="gf-subt">${L('ពីរោងចក្រដល់អតិថិជន · បន្ទាត់ក្រហម = Loss · ចុចលើផ្នែកណាមួយ ដើម្បីមើលលម្អិត', 'From the plant to the customers · red = loss · click any part for details')} · ${UI.monthLabel(b.month)}</div></div>
        <div class="gf-legend">
          ${[[C.gen, L('ផលិតកម្ម', 'Generation')], [C.trn, L('បញ្ជូន', 'Transmission')], [C.dst, L('ចែកចាយ', 'Distribution')], [C.cus, L('អតិថិជន', 'Customers')], [C.loss, 'Loss'], [C.ds, L('ផ្គត់ផ្គង់ផ្ទាល់', 'Direct supply')]]
            .map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}
          <button class="gf-pause" id="db-motion" aria-pressed="${motionOn}" title="${L('បិទ/បើកចលនា', 'Pause or play the animation')}">${motionOn ? PAUSE : PLAY}<span>${motionOn ? L('បិទចលនា', 'Pause') : L('បើកចលនា', 'Play')}</span></button>
        </div>
      </div>
      <div class="gf-stage"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('លំហូរថាមពលពីរោងចក្រដល់អតិថិជន និង Loss', 'Energy flow from the plant to the customers, and loss')}">
        <rect x="0" y="${GY}" width="${W}" height="2" class="g2-ground"/>

        <!-- direct supply 22/35 kV: A(DS) leaves the plant and goes to distribution -->
        <g class="g2-hit" data-g2="ds" tabindex="0" role="button" aria-label="A(DS)"><path d="M200,96 C330,64 760,64 900,118" class="g2-ds-hit"/><path d="M200,96 C330,64 760,64 900,118" class="g2-ds"/><path d="M200,96 C330,64 760,64 900,118" class="g2-flow ds" style="stroke:${C.ds}"/>
        <text x="410" y="64" text-anchor="middle" class="g2-dst">A(DS) · ${L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'direct supply 22/35 kV')} · ${g(b.direct)} MWh</text></g>

        <!-- plant: cooling tower, building, chimneys with steam -->
        <g class="g2-plant g2-hit" data-g2="plant" tabindex="0" role="button" aria-label="${L('រោងចក្រ', 'Plant')}">
          <path d="M36,${GY} C46,206 46,170 34,124 L96,124 C84,170 84,206 94,${GY} Z" class="ct"/>
          <rect x="104" y="176" width="112" height="${GY - 176}" rx="3" class="bld"/>
          ${[0, 1, 2, 3, 4].map(k => `<rect x="${114 + k * 20}" y="192" width="12" height="12" rx="1" class="win"/>`).join('')}
          <rect x="146" y="98" width="12" height="78" class="chim"/><rect x="176" y="112" width="12" height="64" class="chim"/>
          <rect x="146" y="106" width="12" height="5" class="band"/><rect x="176" y="120" width="12" height="5" class="band"/>
          <circle cx="152" cy="88" r="9" class="g2-steam"/><circle cx="182" cy="102" r="8" class="g2-steam s1"/><circle cx="66" cy="112" r="11" class="g2-steam s2"/>
        </g>
        <g class="g2-hit" data-g2="meters" tabindex="0" role="button" aria-label="Main / Backup">${meter(214, 200, 'Main', C.gen)}${meter(262, 200, 'Backup', C.gen)}</g>

        <!-- HV line on towers: plant → substation -->
        <g class="g2-hit" data-g2="line" tabindex="0" role="button" aria-label="${L('ខ្សែបញ្ជូន', 'Transmission line')}">${tower(380)}${tower(540)}
        ${wire('M232,150 Q300,126 352,108 Q460,132 512,108 Q590,130 640,128', C.trn)}</g>

        <!-- grid substation with its line meter (B) -->
        <g class="g2-gs g2-hit" data-g2="gs" tabindex="0" role="button" aria-label="${L('អនុស្ថានីយ៍', 'Substation')}">
          <path d="M624,${GY} V128 H776 V${GY} M624,148 H776 M700,128 V${GY - 64}" class="gantry"/>
          <rect x="636" y="${GY - 62}" width="54" height="60" rx="4" class="tx"/><rect x="706" y="${GY - 62}" width="54" height="60" rx="4" class="tx"/>
          ${[0, 1, 2].map(k => `<rect x="${642 + k * 16}" y="${GY - 54}" width="9" height="44" rx="2" class="fin"/><rect x="${712 + k * 16}" y="${GY - 54}" width="9" height="44" rx="2" class="fin"/>`).join('')}
        </g>
        <g class="g2-hit" data-g2="gs" tabindex="0" role="button" aria-label="B">${meter(786, 200, 'B', C.trn)}</g>

        <!-- distribution: MV line, pole and pole transformer -->
        ${wire('M776,140 Q840,150 900,124', C.dst)}
        <g class="g2-pole g2-hit" data-g2="dst" tabindex="0" role="button" aria-label="${L('ចែកចាយ', 'Distribution')}"><path d="M900,110 V${GY} M878,122 H922" class="pole"/><rect x="890" y="150" width="20" height="30" rx="6" class="ptx"/></g>

        <!-- customers -->
        ${wire('M922,124 Q960,150 1018,184 M922,124 Q1050,140 1118,184', C.cus)}
        <g class="g2-hit" data-g2="cus" tabindex="0" role="button" aria-label="${L('អតិថិជន', 'Customers')}">${house(990, 56)}${house(1090, 56)}</g>

        <!-- losses fall out of the line -->
        ${leak(460, 124, false, 0)}${leak(700, GY, false, 1.4)}${leak(960, 146, wait, 2.8)}
        ${badge(460, L('Loss ខ្សែបញ្ជូន (L1)', 'Transmission line loss (L1)'), b.l1.kwh, b.l1.pct, b.l1.kwh === null, 'line')}
        ${badge(700, L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'), b.l2.kwh, b.l2.pct, b.l2.kwh === null, 'gs')}
        ${badge(960, L('Loss ចែកចាយ', 'Distribution loss'), b.dst.kwh, b.dst.pct, wait, 'dst')}

        <!-- figures -->
        ${tag(140, 230, L('រោងចក្រ · A ចូលខ្សែបញ្ជូន', 'Plant · A into transmission'), b.aTrn, '', C.gen, 'gf0', 'plant')}
        ${tag(700, 210, L('អនុស្ថានីយ៍ (GS) · B', 'Substation (GS) · B'), b.B, '', C.trn, 'gf1', 'gs')}
        ${tag(900, 175, L('ចែកចាយ', 'Distribution'), b.CD + b.E, '', C.dst, 'gf2', 'dst')}
        ${tag(1100, 175, L('អតិថិជន', 'Customers'), b.dst.sold, wait ? L('រង់ចាំ Billing', 'Waiting for billing') : '', C.cus, 'gf3', 'cus')}

      </svg></div>
    </div>`;
  }


  /* ── details of each part, on click or Enter ── */
  const pct = v => v === null || v === undefined ? '—' : UI.num(v, 2) + '%';
  const kv = rows => `<table class="data-table dt-kv"><tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
  const go = (r, t) => `<button class="btn btn-primary btn-sm" data-go="${r}">${t}</button>`;
  function detail(key, trigger) {
    const b = _b; if (!b) return;
    const m = UI.monthLabel(b.month), wait = b.dst.sold === null;
    const st = s => s === 'partial' ? L('មិនពេញលេញ', 'Partial') : s === 'measured' ? L('វាស់', 'Measured') : s || '—';
    const D = {
      plant: () => ({ id: L('រោងចក្រ · A', 'Plant · A'), sub: m,
        kpis: [{ label: L('A សរុប', 'A total'), value: g(b.A) + ' MWh' }, { label: L('A ចូលខ្សែបញ្ជូន', 'A into transmission'), value: g(b.aTrn) + ' MWh', color: C.gen }, { label: 'A(DS)', value: g(b.direct) + ' MWh', color: C.ds }],
        sections: [{ title: L('របៀបគណនា', 'How it is calculated'), html: kv([
          [L('ថាមពលចេញ', 'Energy out'), L('Export − Import − ថាមពលប្រើក្នុងរោងចក្រ − Wheeling តាមរូបមន្តរោងចក្រ', 'Export − Import − auxiliary − wheeling, by the plant formula')],
          [L('ថាមពលតេស្ត', 'Test energy'), L('ដកចេញ', 'Taken out')],
          [L('ថាមពលមុន COD', 'Energy before COD'), L('បង្ហាញដាច់ដោយឡែក ព្រោះតម្លៃភ្លើងខុសគ្នា', 'Shown separately, because the tariff differs')],
          [L('ប្រគល់ទៅ', 'Handed to'), L('នាយកដ្ឋានបញ្ជូន (កម្រិត L1) ដោយស្វ័យប្រវត្តិ ពេលទិន្នន័យគ្រប់', 'Transmission Dept (level L1), automatically once the data is in')]]) },
          { title: '', html: go('/gen/energy-out', L('មើលថាមពលចេញ', 'Open energy out')) + ' ' + go('/gen/plants', L('មើលរោងចក្រ', 'Open plants')) }] }),
      meters: () => ({ id: L('នាឡិកាស្ទង់ Main / Backup', 'Main / Backup meters'), sub: m,
        kpis: [{ label: 'Main', value: UI.num(GenMeter.list().filter(x => x.plantId && x.role === 'Main').length) }, { label: 'Backup', value: UI.num(GenMeter.list().filter(x => x.plantId && x.role === 'Backup').length) }, { label: L('កម្រិតជូនដំណឹង', 'Alert threshold'), value: '0.4%' }],
        sections: [{ title: L('គោលការណ៍', 'Rules'), html: kv([
          [L('ផ្គូ', 'Pairing'), L('Main និង Backup នៅខ្សែបណ្តាញដដែល តាមលេខកូដស្រង់អំណាននីមួយៗ', 'Main and Backup on the same line, for each reading code')],
          [L('ជូនដំណឹង', 'Alert'), L('ពេលខុសគ្នាលើស 0.4%', 'When over 0.4% apart')],
          [L('Main គ្មានទិន្នន័យ', 'Main has no data'), L('ប្រើ Backup «ពី Backup»', 'Use Backup, “from Backup”')]]) },
          { title: '', html: go('/gen/main-backup', L('ប្រៀបធៀប Main / Backup', 'Compare Main / Backup')) }] }),
      line: () => ({ id: L('ខ្សែបញ្ជូន · Loss L1', 'Transmission line · Loss L1'), sub: m,
        kpis: [{ label: 'Loss L1', value: g(b.l1.kwh) + ' MWh', color: C.loss }, { label: '%', value: pct(b.l1.pct), color: C.loss }, { label: L('ស្ថានភាព', 'Status'), value: st(b.l1.status) }],
        sections: [{ title: L('រូបមន្ត', 'Formula'), html: kv([['Loss L1', 'A − A(DS) − B'], ['A − A(DS)', g(b.aTrn) + ' MWh'], ['B', g(b.B) + ' MWh']]) }] }),
      gs: () => ({ id: L('អនុស្ថានីយ៍ (GS) · B', 'Substation (GS) · B'), sub: m,
        kpis: [{ label: 'B', value: g(b.B) + ' MWh', color: C.trn }, { label: L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'), value: g(b.l2.kwh) + ' MWh', color: C.loss }, { label: '%', value: pct(b.l2.pct), color: C.loss }],
        sections: [{ title: L('ប្រភព', 'Source'), html: kv([['B', L('នាឡិកាស្ទង់ខ្សែនៅអនុស្ថានីយ៍ · នាយកដ្ឋានបញ្ជូន', 'Line meters at the substations · Transmission Dept')], [L('ប្រើសម្រាប់', 'Used for'), L('ពិនិត្យ A ក្បែរ B និង Loss L1', 'A beside B and Loss L1')]]) }] }),
      dst: () => ({ id: L('ចែកចាយ', 'Distribution'), sub: m,
        kpis: [{ label: L('ចូលចែកចាយ', 'Into distribution'), value: g(b.CD + b.E) + ' MWh', color: C.dst }, { label: L('Loss ចែកចាយ', 'Distribution loss'), value: wait ? L('រង់ចាំ Billing', 'Waiting for billing') : g(b.dst.kwh) + ' MWh', color: C.loss }, { label: '%', value: wait ? '—' : pct(b.dst.pct), color: wait ? '' : C.loss }],
        sections: [{ title: L('ចំណាំ', 'Note'), html: kv([['A(DS)', L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV បូកចូលនៅកម្រិត L3', 'Direct supply 22/35 kV is added at level L3')], [L('លក់', 'Sold'), wait ? L('រង់ចាំ Billing', 'Waiting for billing') : g(b.dst.sold) + ' MWh']]) }] }),
      cus: () => ({ id: L('អតិថិជន', 'Customers'), sub: m,
        kpis: [{ label: L('ថាមពលលក់', 'Energy sold'), value: wait ? L('រង់ចាំ Billing', 'Waiting for billing') : g(b.dst.sold) + ' MWh', color: C.cus }],
        sections: [{ title: L('ប្រភព', 'Source'), html: kv([[L('ថាមពលលក់', 'Energy sold'), L('ពីប្រព័ន្ធ Billing ក្រោយបិទវិក្កយបត្រប្រចាំខែ', 'From billing, after the monthly bills')]]) }] }),
      ds: () => ({ id: 'A(DS) · ' + L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'Direct supply 22/35 kV'), sub: m,
        kpis: [{ label: 'A(DS)', value: g(b.direct) + ' MWh', color: C.ds }, { label: L('ចំណែកក្នុង A', 'Share of A'), value: b.A ? UI.num(b.direct / b.A * 100, 1) + '%' : '—' }],
        sections: [{ title: L('គោលការណ៍', 'Rules'), html: kv([[L('វាស់', 'Measured'), L('នាឡិកាស្ទង់ខ្សែប្រភេទ «ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV» ក្នុងទម្រង់រោងចក្រ', 'Meters on lines of type “direct supply 22/35 kV” in the plant form')], ['L1', L('ដកចេញ', 'Taken out')], ['L3', L('បូកចូលវិញ', 'Added back')]]) }] }),
    };
    if (!D[key]) return;
    const bd = UI.detailModal({ ...D[key](), trigger });
    bd.querySelectorAll('[data-go]').forEach(el => el.onclick = () => { bd.remove(); Router.go(el.dataset.go); });
  }

  function start($root) {
    const go = $root.querySelector('[data-go-latest]');
    if (go) go.onclick = () => { Storage.set('period_mode', ''); DataService.setMonth(go.dataset.goLatest); if (typeof Router !== 'undefined' && Router.reload) Router.reload(); };
    $root.querySelectorAll('.g2 [data-g2]').forEach(el => {
      el.addEventListener('click', e => { e.stopPropagation(); detail(el.dataset.g2, el); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); detail(el.dataset.g2, el); } });
    });
    const btn = $root.querySelector('#db-motion');
    document.documentElement.dataset.motion = on() ? 'on' : 'off';
    if (btn) btn.onclick = () => {
      Storage.set('motion', on() ? 'off' : 'on');
      const o = on(); document.documentElement.dataset.motion = o ? 'on' : 'off';
      btn.setAttribute('aria-pressed', o); btn.innerHTML = (o ? PAUSE : PLAY) + `<span>${o ? L('បិទចលនា', 'Pause') : L('បើកចលនា', 'Play')}</span>`;
    };
  }
  function stop() {}

  return { html, start, stop };
})();
