'use strict';
/* ═══════════════════════════════════════════════════════════
   GridFlow — illustrated energy flow for the Dashboard.
   A drawn scene, from the plant to the customers: the plant with its
   Main and Backup meters (A), HV lines on towers, the grid substation
   with its line meters (B), distribution and the customers. Energy runs
   along the wires; at each loss point a red drop falls into the loss
   figure. Direct supply 22/35 kV (A(DS)) leaves the plant on its own arc.
   Below the scene, the Generation Department's month runs step by step.
   Motion is CSS only: paused by the card's button, and off with
   prefers-reduced-motion (WCAG 2.2.2 pause, stop, hide).
   ═══════════════════════════════════════════════════════════ */
const GridFlow = (() => {
  const L = (km, en) => i18n.L(km, en);
  const W = 1200, H = 470, GY = 252;                 /* scene size, ground line */
  const C = { gen: '#7C9BFF', trn: '#38BDF8', dst: '#2DD4BF', cus: '#34D399', loss: '#F87171', ds: '#A78BFA' };
  const g = v => v === null || v === undefined ? '—' : UI.gwh(v, 1);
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
  const tag = (cx, w, name, val, sub, col, key) => `<g class="g2-tag" transform="translate(${cx - w / 2},12)">
      <rect width="${w}" height="54" rx="10" style="stroke:${col}"/><circle cx="16" cy="18" r="5" style="fill:${col}"/>
      <text x="28" y="22" class="g2-tn">${UI.esc(name)}</text>
      <text x="14" y="45" class="g2-tv"><tspan class="num" data-to="${val === null ? '' : val / 1e6}" data-dec="1" data-key="${key}">${g(val)}</tspan><tspan class="g2-tu">${val === null ? '' : ' GWh'}</tspan>${sub ? `<tspan class="g2-ts" dx="8">${UI.esc(sub)}</tspan>` : ''}</text></g>`;
  const badge = (cx, n, kwh, pct, wait) => `<g class="g2-badge${wait ? ' pend' : ''}" transform="translate(${cx - 110},300)" tabindex="0" role="img"
      aria-label="${UI.esc(n)}: ${wait ? L('រង់ចាំ Billing', 'waiting for billing') : UI.num(pct, 2) + '% · ' + g(kwh) + ' GWh'}">
      <rect width="220" height="56" rx="12"/><text x="110" y="22" text-anchor="middle" class="g2-bn">${UI.esc(n)}</text>
      <text x="110" y="44" text-anchor="middle" class="g2-bv">${wait ? L('រង់ចាំ Billing', 'Waiting for billing') : `${UI.num(pct, 2)}% · ${g(kwh)} GWh`}</text></g>`;
  const leak = (x, y1, wait, d) => `<path d="M${x},${y1} L${x},300" class="g2-leak${wait ? ' pend' : ''}"/>` +
    (wait ? '' : `<circle cx="${x}" cy="${y1}" r="4" class="g2-drop" style="--fall:${300 - y1}px;--dl:${d}s"/>`);

  /* the Generation Department's month, in order (study: data in → check → formula → A beside B → confirm → hand over) */
  const STEPS = () => [
    [L('ទិន្នន័យចូល', 'Data in'), L('HES ឬបញ្ចូលដោយដៃ', 'HES or by hand')],
    [L('ពិនិត្យ Main/Backup', 'Check Main/Backup'), L('ខុសគ្នាលើស 0.4%', 'over 0.4% apart')],
    [L('គណនាតាមរូបមន្ត', 'Formula'), L('ដកថាមពលតេស្ត', 'test energy out')],
    [L('ពិនិត្យ A ក្បែរ B', 'A beside B'), L('Loss L1 = A − A(DS) − B', 'Loss L1 = A − A(DS) − B')],
    [L('បញ្ជាក់ថាមពលចេញ', 'Confirm energy out'), L('តួលេខរក្សាមិនប្រែ', 'figures kept')],
    [L('ប្រគល់ A', 'Hand over A'), L('នាយកដ្ឋានបញ្ជូន (L1)', 'Transmission Dept (L1)')],
  ];

  function html(b) {
    const wait = b.dst.sold === null;
    const wire = (d, col, cls = '') => `<path d="${d}" class="g2-w ${cls}" style="stroke:${col}"/><path d="${d}" class="g2-flow ${cls}" style="stroke:${col}"/>`;
    const steps = STEPS(), n = steps.length;
    const motionOn = on();
    return `<div class="gf-card g2 mb-md">
      <div class="gf-head">
        <div><div class="gf-title">${UI.icon('zap', { cls: 'ic-inline' })} ${L('លំហូរថាមពល', 'Energy flow')}</div>
          <div class="gf-subt">${L('ពីរោងចក្រដល់អតិថិជន · បន្ទាត់ក្រហម = Loss', 'From the plant to the customers · red = loss')} · ${UI.monthLabel(b.month)}</div></div>
        <div class="gf-legend">
          ${[[C.gen, L('ផលិតកម្ម', 'Generation')], [C.trn, L('បញ្ជូន', 'Transmission')], [C.dst, L('ចែកចាយ', 'Distribution')], [C.cus, L('អតិថិជន', 'Customers')], [C.loss, 'Loss'], [C.ds, L('ផ្គត់ផ្គង់ផ្ទាល់', 'Direct supply')]]
            .map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}
          <button class="gf-pause" id="db-motion" aria-pressed="${motionOn}" title="${L('បិទ/បើកចលនា', 'Pause or play the animation')}">${motionOn ? PAUSE : PLAY}<span>${motionOn ? L('បិទចលនា', 'Pause') : L('បើកចលនា', 'Play')}</span></button>
        </div>
      </div>
      <div class="gf-stage"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('លំហូរថាមពលពីរោងចក្រដល់អតិថិជន Loss និងជំហានប្រចាំខែរបស់នាយកដ្ឋានផលិតកម្ម', 'Energy flow from the plant to the customers, the losses, and the Generation Department month')}">
        <rect x="0" y="${GY}" width="${W}" height="2" class="g2-ground"/>

        <!-- direct supply 22/35 kV: A(DS) leaves the plant and goes to distribution -->
        <path d="M200,96 C330,64 760,64 900,118" class="g2-ds"/><path d="M200,96 C330,64 760,64 900,118" class="g2-flow ds" style="stroke:${C.ds}"/>
        <text x="410" y="64" text-anchor="middle" class="g2-dst">A(DS) · ${L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'direct supply 22/35 kV')} · ${g(b.direct)} GWh</text>

        <!-- plant: cooling tower, building, chimneys with steam -->
        <g class="g2-plant">
          <path d="M36,${GY} C46,206 46,170 34,124 L96,124 C84,170 84,206 94,${GY} Z" class="ct"/>
          <rect x="104" y="176" width="112" height="${GY - 176}" rx="3" class="bld"/>
          ${[0, 1, 2, 3, 4].map(k => `<rect x="${114 + k * 20}" y="192" width="12" height="12" rx="1" class="win"/>`).join('')}
          <rect x="146" y="98" width="12" height="78" class="chim"/><rect x="176" y="112" width="12" height="64" class="chim"/>
          <rect x="146" y="106" width="12" height="5" class="band"/><rect x="176" y="120" width="12" height="5" class="band"/>
          <circle cx="152" cy="88" r="9" class="g2-steam"/><circle cx="182" cy="102" r="8" class="g2-steam s1"/><circle cx="66" cy="112" r="11" class="g2-steam s2"/>
        </g>
        ${meter(214, 200, 'Main', C.gen)}${meter(262, 200, 'Backup', C.gen)}

        <!-- HV line on towers: plant → substation -->
        ${tower(380)}${tower(540)}
        ${wire('M232,150 Q300,126 352,108 Q460,132 512,108 Q590,130 640,128', C.trn)}

        <!-- grid substation with its line meter (B) -->
        <g class="g2-gs">
          <path d="M624,${GY} V128 H776 V${GY} M624,148 H776 M700,128 V${GY - 64}" class="gantry"/>
          <rect x="636" y="${GY - 62}" width="54" height="60" rx="4" class="tx"/><rect x="706" y="${GY - 62}" width="54" height="60" rx="4" class="tx"/>
          ${[0, 1, 2].map(k => `<rect x="${642 + k * 16}" y="${GY - 54}" width="9" height="44" rx="2" class="fin"/><rect x="${712 + k * 16}" y="${GY - 54}" width="9" height="44" rx="2" class="fin"/>`).join('')}
        </g>
        ${meter(786, 200, 'B', C.trn)}

        <!-- distribution: MV line, pole and pole transformer -->
        ${wire('M776,140 Q840,150 900,124', C.dst)}
        <g class="g2-pole"><path d="M900,110 V${GY} M878,122 H922" class="pole"/><rect x="890" y="150" width="20" height="30" rx="6" class="ptx"/></g>

        <!-- customers -->
        ${wire('M922,124 Q960,150 1018,184 M922,124 Q1050,140 1118,184', C.cus)}
        ${house(990, 56)}${house(1090, 56)}

        <!-- losses fall out of the line -->
        ${leak(460, 124, false, 0)}${leak(700, GY, false, 1.4)}${leak(960, 146, wait, 2.8)}
        ${badge(460, L('Loss ខ្សែបញ្ជូន (L1)', 'Transmission line loss (L1)'), b.l1.kwh, b.l1.pct, b.l1.kwh === null)}
        ${badge(700, L('Loss ក្នុងអនុស្ថានីយ៍', 'Loss inside substations'), b.l2.kwh, b.l2.pct, b.l2.kwh === null)}
        ${badge(960, L('Loss ចែកចាយ', 'Distribution loss'), b.dst.kwh, b.dst.pct, wait)}

        <!-- figures -->
        ${tag(140, 230, L('រោងចក្រ · A ចូលខ្សែបញ្ជូន', 'Plant · A into transmission'), b.aTrn, '', C.gen, 'gf0')}
        ${tag(700, 210, L('អនុស្ថានីយ៍ (GS) · B', 'Substation (GS) · B'), b.B, '', C.trn, 'gf1')}
        ${tag(890, 150, L('ចែកចាយ', 'Distribution'), b.CD + b.E, '', C.dst, 'gf2')}
        ${tag(1100, 160, L('អតិថិជន', 'Customers'), b.dst.sold, wait ? L('រង់ចាំ Billing', 'Waiting for billing') : '', C.cus, 'gf3')}

        <!-- the Generation Department's month, step by step -->
        <text x="24" y="392" class="g2-sh">${L('ដំណើរការប្រចាំខែ · នាយកដ្ឋានផលិតកម្ម', 'Every month · Generation Department')}</text>
        ${steps.map(([t, s], i) => { const w = (W - 48 - (n - 1) * 14) / n, x = 24 + i * (w + 14);
          return `<g class="g2-step" style="--i:${i};--n:${n}" transform="translate(${x},404)">
            <rect width="${w}" height="54" rx="10"/><circle cx="20" cy="27" r="11" class="dot"/><text x="20" y="31" text-anchor="middle" class="g2-sn">${i + 1}</text>
            <text x="40" y="24" class="g2-st">${UI.esc(t)}</text><text x="40" y="43" class="g2-ss">${UI.esc(s)}</text>
            ${i < n - 1 ? `<path d="M${w + 2},27 l8,0" class="g2-arr"/>` : ''}</g>`; }).join('')}
      </svg></div>
    </div>`;
  }

  function start($root) {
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
