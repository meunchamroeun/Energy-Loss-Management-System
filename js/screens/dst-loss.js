'use strict';
/* Synthetic network only. Never hydrate master records or official reports from this view. */
const DstLossScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  const n = v => Number.isFinite(v) ? UI.num(v, Number.isInteger(v) ? 0 : 2) : '—';
  const pct = r => Number.isFinite(r.pct) ? UI.num(r.pct, 2) + '%' : '—';
  const esc = x => UI.esc(String(x));
  const uniq = values => [...new Set(values)];
  const filters = {};
  const statusLabel = key => key === 'verified' ? L('ផ្ទៀងផ្ទាត់បាន','Verified') : L('ត្រូវពិនិត្យ','Pending');
  const labels = {
    mixed_boundary:['នាឡិកាស្ទង់ខាង MV និង LV លាយគ្នា','Mixed MV and LV meters'],
    missing_input: ['ខ្វះថាមពលចូល','Missing input'], zero_input:['ថាមពលចូលសូន្យ','Zero input'],
    missing_output:['ខ្វះថាមពលចេញ','Missing output'], missing_billing:['ខ្វះ Billing','Missing billing'],
    incomplete_billing:['Billing មិនគ្រប់','Incomplete billing'], missing_primary:['ខ្វះនាឡិកា MV','Missing MV meter'],
    missing_secondary:['ខ្វះនាឡិកា LV','Missing LV meter'], unknown_side:['មិនស្គាល់ទីតាំងវាស់','Unconfirmed side'],
    shared_meter:['នាឡិកាវាស់រួម','Shared meter'], period_mismatch:['វគ្គស្រង់ខុសគ្នា','Period mismatch'],
    needs_review:['រង់ចាំផ្ទៀងផ្ទាត់','Pending verification'], duplicate:['ស្ទួន','Duplicate'],
    incomplete_boundary:['ព្រំដែនវាស់មិនគ្រប់','Incomplete boundary'], negative_loss:['Loss អវិជ្ជមាន','Negative loss'],
    zero_sales:['ការលក់សូន្យ','Zero sales']
  };
  function flag(r) {
    const text = r.flags.map(k => labels[k] ? L(...labels[k]) : esc(k)).join(' · ');
    return text ? `<span class="badge badge-warning">${text}</span>` :
      `<span class="badge badge-success">${L('ផ្ទៀងផ្ទាត់បាន','Verified')}</span>`;
  }
  function table(cols, rows) {
    return UI.table(cols.map(label => ({label, align: /kWh|%/.test(label) ? 'r' : ''})), rows);
  }
  /* threshold % from Configuration › Thresholds: dst_cab for cabin and transformer rows, dst_fd for the feeder */
  const limit = key => { const t = typeof SetupData !== 'undefined' ? SetupData.thresholds().find(x => x.key === key) : null;
    return t && Number.isFinite(t.pct) ? t.pct : key === 'dst_fd' ? 4 : 5; };
  /* only a verified result is compared with the threshold; a provisional difference never counts as over */
  const isOver = (r, lim) => r.status === 'verified' && Number.isFinite(r.pct) && r.pct >= lim;
  const pctCell = (r, lim) => isOver(r, lim) ? `${pct(r)} <span class="badge badge-error">≥ ${esc(lim)}%</span>` : pct(r);
  /* provisional difference: input − output while the meter side, mapping or period is not confirmed (no Loss %) */
  const provisional = r => r.status !== 'verified' && Number.isFinite(r.input) && Number.isFinite(r.output) ? r.input - r.output : null;
  const custCount = items => uniq(items.flatMap(t => (t.customers || []).map(c => c.id))).length;
  const span = (a, b) => a && b ? esc(a) + ' → ' + esc(b) : '—';
  /* reading period of the meters and Billing cycle(s) of the customers under them; both must be the same */
  function periods(items) {
    const meter = uniq(items.flatMap(t => [t, t.mvPeriod, t.lvPeriod, t.commonPeriod].filter(Boolean).map(p => p.from + '|' + p.to)));
    const bill = uniq(items.flatMap(t => (t.customers || []).map(c => c.from + '|' + c.to)));
    return { meter, bill, same: meter.length === 1 && bill.every(b => b === meter[0]) };
  }
  const periodText = list => list.length ? list.map(p => span(...p.split('|'))).join('<br>') : '—';
  const notVerifiable = () => `<span class="badge badge-warning">${L('មិនអាចផ្ទៀងផ្ទាត់បាន','Cannot be verified')}</span>`;
  function periodCell(items) {
    const p = periods(items);
    return `<span class="dlv-per">EDC Check ${periodText(p.meter)}<br>Billing ${periodText(p.bill)}</span>` + (p.same ? '' : '<br>' + notVerifiable());
  }
  /* TL / NTL is decided after a site inspection («ការចុះពិនិត្យ»), never from the loss figure */
  function inspOf(cabins, month) {
    if (typeof DstMaster === 'undefined') return null;
    return DstMaster.list('insp').filter(x => cabins.includes(x.cabin) && x.month === month).pop() || null;
  }
  function inspCell(x) {
    if (!x) return `<span class="muted-sm">${L('មិនទាន់ចុះពិនិត្យ','Not inspected yet')}</span>`;
    const c = DstMaster.cause(x.cause), kind = c ? c[1] : '';
    return (kind ? `<span class="badge ${kind === 'NTL' ? 'badge-warning' : kind === 'TL' ? 'badge-info' : 'badge-neutral'}">${kind === 'other' ? L('ផ្សេងៗ','Other') : esc(kind)}</span> ` : '') +
      (c ? esc(L(c[2], c[3])) : '') + ` <span class="muted-sm">(${esc(DstMaster.lab(DstMaster.INSP_STATUS, x.status))})</span>`;
  }
  function chart(rows) {
    const max = Math.max(1, ...rows.map(r=>Math.abs(r.loss || 0)));
    return '<div class="dlv-chart">' + rows.map(({month,loss}) =>
      `<div class="dlv-col" title="${esc(month)} · ${n(loss)} kWh"><strong>${n(loss)}</strong>
       <div class="dlv-bar ${loss < 0 ? 'minus' : ''}" style="height:${Math.abs(loss || 0)/max*65}%"></div>
       <span>${esc(month)}</span></div>`).join('') + '</div>';
  }
  function mount(params, path) {
    const root = document.getElementById('content'), level = path.split('/').pop();
    const D = DstLoss, data = D.demo();
    const title = i18n.t(Sidebar.findItem(path).label);
    const month = DataService.getMonth();
    root.innerHTML = UI.pageHeader({title,
      sub:L('ទិន្នន័យ Demo ពី Oone Billing · ដាច់ពីរបាយការណ៍ផ្លូវការ','Oone Billing demo data · excluded from official reporting'),
      actions:''}) +
      '<div class="dlv"><div class="dlv-body" aria-live="polite"></div></div>';
    /* the feeder, cabin, transformer and status selects sit in the page filter bar, like the other pages; the month is the page month */
    const fc = root.querySelector('.filter-bar .filter-controls');
    fc.insertAdjacentHTML('afterbegin', '<div class="dlv-filters" style="display:contents"></div>');
    const form = root.querySelector('.dlv-filters'), body = root.querySelector('.dlv-body');
    UI.bindPage(root);
    function render() {
      const parts = [];
      const select = (key,label,opts,all=false) => {
        const values = uniq(opts);
        if(all) values.unshift('');
        if(!values.includes(filters[key])) filters[key] = values[0];
        parts.push(`<select class="filter-select" data-dlv="${key}" aria-label="${esc(label)}" title="${esc(label)}">${values.map(v=>
          `<option value="${esc(v)}" ${v===filters[key]?'selected':''}>${esc(v ? key==='status' ? statusLabel(v) : v : label + ' · ' + L('ទាំងអស់','All'))}</option>`).join('')}</select>`);
        return filters[key];
      };
      let scoped = data.filter(x => x.month === month);
      if (!scoped.length) {
        form.innerHTML = '';
        body.innerHTML = UI.card({ title, body: `<div class="empty-cell">${L('គ្មានទិន្នន័យ Demo សម្រាប់ ','No demo data for ') + UI.monthLabel(month)} · ${L('ជ្រើសខែផ្សេង','choose another month')}</div>` });
        return;
      }
      for(const [key,label] of [['unit',L('អង្គភាព','Unit')],['gs','GS'],['feeder','Feeder']]) {
        const opts = scoped.map(x=>x[key]);
        const value = uniq(opts).length > 1 || key === 'feeder' ? select(key,label,opts) : (filters[key] = opts[0]);
        scoped = scoped.filter(x=>x[key]===value);
      }
      const f = scoped[0], trs = f.transformers;
      const cabin = select('cabin',L('កាប៊ីន','Cabin'),trs.map(t=>t.cabin),true);
      const tr = select('tr',L('ត្រង់ស្វូ','Transformer'),trs.filter(t=>!cabin||t.cabin===cabin).map(t=>t.id),true);
      if(level==='mv') parts.splice(-2);
      const state = select('status',L('ស្ថានភាព','Status'),['verified','pending'],true);
      form.innerHTML = parts.join('');
      const mv = D.calculateMVLoss(f), total = D.calculateTotalLoss(f);
      const primary = L('ចូលត្រង់ស្វូ','Primary'), secondary = L('ចេញត្រង់ស្វូ','Secondary');
      const sum = key => trs.every(t=>Number.isFinite(t[key])) ? trs.reduce((a,t)=>a+t[key],0) : null;
      const stages = [['Feeder',f.input],[primary,sum('mv')],[secondary,sum('lv')],['Billing',sum('sales')]];
      const ceiling = Math.max(1,...stages.map(([,v])=>v||0));
      const flow = stages.map(([name,v],i)=>`<div data-dlv-stage="${i}"><span>${name}</span><b>${n(v)}</b> kWh<meter min="0" max="${ceiling}" value="${v||0}" aria-label="${name}" ${v===null?'hidden':''}></meter></div>`).join('');
      const models = [
        ['mv',L('ការបាត់បង់ខាងលើត្រង់ស្វូ','MV network'),'Feeder + In − Out − MV sales − Σ Primary',mv],
        ['lv',L('ការបាត់បង់ខាងក្រោមត្រង់ស្វូ','LV network'),'Secondary − Billing',null],
        ['overview',L('បាត់បង់សរុប','Total loss'),'Feeder + In − Out − Sales',total]
      ];
      const calc = (key,t) => key==='lv' ? D.calculateLVLoss(t) : D.calculateTransformerLoss(t);
      const aggregate = (key,items) => {
        const results = items.map(t=>calc(key,t));
        if(!items.length || results.some(r=>r.status!=='verified')) return {loss:null,pct:null,flags:uniq(results.flatMap(r=>r.flags||[])),status:'pending'};
        const input=results.reduce((s,r)=>s+r.input,0),loss=results.reduce((s,r)=>s+r.loss,0);
        return {input,output:results.reduce((s,r)=>s+r.output,0),loss,pct:input>0?loss/input*100:null,flags:[],status:'verified'};
      };
      const levelRes = {};
      const cards = models.map(([key,name,formula,result])=>{
        const r=result||aggregate(key,trs);
        levelRes[key] = r;
        const lim = key === 'mv' || key === 'overview' ? limit('dst_fd') : limit('dst_cab');
        return UI.kpi({ icon: key === 'overview' ? 'activity' : 'layers', label: name, value: pct(r), sub: n(r.loss) + ' kWh · ' + L('កម្រិត','Limit') + ' ' + esc(lim) + '%', status: formula, ringColor: isOver(r, lim) ? '#DC2626' : '' })
          .replace('class="kpi-card elms-kpi', `data-dlv-kpi="${key}" class="kpi-card elms-kpi${key === level ? ' dlv-on' : ''}`);
      }).join('');
      const match = t=>(!tr||t.id===tr)&&(!cabin||t.cabin===cabin);
      const subset=trs.filter(match);
      const records = [];
      const add=(name,r,items,scope)=>{if(!state||r.status===state) records.push({name,r,items,scope});};
      if(level==='mv') add(f.feeder,mv,trs,L('Feeder → នាឡិកាស្ទង់ MV','Feeder → MV meter'));
      if(level==='overview'){
        for(const code of uniq(subset.map(t=>t.cabin))){
          const group=trs.filter(t=>t.cabin===code),r=D.calculateCabinLoss(group);
          add(code,r,group,({primary:L('នាឡិកាស្ទង់ MV → Billing','MV meter → Billing'),secondary:L('នាឡិកាស្ទង់ LV → Billing','LV meter → Billing'),shared:L('នាឡិកាស្ទង់រួម → Billing','Shared meter → Billing'),unknown:'—'})[r.boundary]||r.boundary);
        }
      }
      if(level==='transformer'||level==='lv') subset.forEach(t=>add(t.id,calc(level,t),[t],level==='lv'?L('នាឡិកាស្ទង់ LV → Billing','LV meter → Billing'):L('នាឡិកាស្ទង់ MV → នាឡិកាស្ទង់ LV','MV meter → LV meter')));
      records.sort((a,b)=>(b.r.loss??-Infinity)-(a.r.loss??-Infinity));
      const byMonth = new Map(data.filter(x => x.feeder === f.feeder && x.unit === f.unit && x.gs === f.gs)
        .map(x => [x.month, x]));
      const [year, endMonth] = f.month.split('-').map(Number);
      const history = Array.from({length: 12}, (_, i) => {
        const month = new Date(Date.UTC(year, endMonth - 12 + i, 1)).toISOString().slice(0, 7);
        const x = byMonth.get(month);
        if (!x) return {month, loss: null, x: null};
        const result = level === 'overview' ? D.calculateTotalLoss(x) :
          level === 'mv' ? D.calculateMVLoss(x) : aggregate(level, x.transformers);
        return {month, loss: result.loss, x};
      });
      const rowLim = level==='mv' ? limit('dst_fd') : limit('dst_cab');
      const details = table([level==='overview'?L('កាប៊ីន','Cabin'):level==='mv'?'Feeder':L('ត្រង់ស្វូ','Transformer'),
        L('វាស់ពី → ដល់','Measured from → to'),L('វគ្គអំណាន','Reading period'),L('អតិថិជន','Customers'),L('ចូល kWh','Input kWh'),L('ចេញ kWh','Output kWh'),'Loss kWh','Loss %',
        L('ខុសគ្នាបណ្តោះអាសន្ន kWh','Provisional difference kWh'),'TL / NTL',L('ស្ថានភាព','Status')],
        records.map(({name,r,scope,items},i)=>[`<button type="button" class="record-title-link" data-detail="${i}" aria-haspopup="dialog">${esc(name)}</button>`,
          esc(scope),periodCell(items),UI.num(custCount(items)),n(r.input),n(r.output),n(r.loss),pctCell(r,rowLim),
          provisional(r)===null?'—':`<span class="muted-sm">${n(provisional(r))}</span>`,inspCell(inspOf(uniq(items.map(t=>t.cabin)),f.month)),flag(r)]));
      const estimate = level==='transformer' ? '<div data-dlv-est>' + table(['TR',L('គ្មានបន្ទុក kWh','No load kWh'), L('មានបន្ទុក kWh','Load kWh'),L('ប៉ាន់ស្មាន kWh','Estimated kWh'),L('វាស់ជាក់ស្ដែង kWh','Metered kWh')],
        records.map(({name,r,items})=>{
          const e=D.estimateTransformerLoss(items[0].ratings);
          return [esc(name),n(e.noLoad),n(e.load),n(e.total),n(r.loss)];
        })) + '</div>' : '';
      const missing=trs.filter(t=>!D.validateMapping(t));
      const note = models.some(([key,,,result])=>(result||aggregate(key,trs)).loss===null) ?
        `<div class="note-line">${L('សញ្ញា «—» បង្ហាញកម្រិតដែលទិន្នន័យមិនគ្រប់ ឬមិនអាចផ្ទៀងផ្ទាត់បាន។ ចុចកម្រិតដើម្បីមើលមូលហេតុ។','A dash means incomplete or unverified data. Select that level to see why.')}</div>` : '';
      /* problems from the minutes of 19-11-2026 that keep a loss from being verified, counted only from flags and fields that exist */
      const B = typeof DstBilling !== 'undefined' && DstBilling.hasData() ? DstBilling : null;
      const bill = B ? B.compareLoss({ month }) : [];
      const billWith = test => B ? uniq(bill.filter(test).map(r => r.cabin.code)) : 'nopull';
      const trFlags = t => uniq([...calc('transformer', t).flags, ...calc('lv', t).flags]);
      const trWith = test => trs.filter(t => test(trFlags(t), t)).map(t => t.id);
      const meterChanges = () => {
        /* a later meter assignment that starts inside a bill period of this month; shown by cabin, never by customer */
        const d = (B.getSnapshot() || {}).data || {}, as = d.meterAssignments || [], first = new Map();
        as.forEach(a => { const p = first.get(a.installationId); if (a.start && (!p || a.start < p)) first.set(a.installationId, a.start); });
        const inv = (d.invoices || []).filter(x => x.month === month && B.validInv(x));
        const cabinOf = id => { const i = (d.installations || []).find(x => x.id === id), c = i && (d.cabins || []).find(x => x.id === i.cabinId); return c ? c.code : '—'; };
        return uniq(as.filter(a => a.start && a.start !== first.get(a.installationId) &&
          inv.some(x => x.installationId === a.installationId && x.from < a.start && a.start <= x.to)).map(a => cabinOf(a.installationId)));
      };
      const xfer = [f.transferIn, f.transferOut].some(v => v > 0) || !!(f.transferInPeriod || f.transferOutPeriod);
      const issues = [
        [L('ម៉ោង ឬថ្ងៃអំណានខុសគ្នា (SIM 00:00 · ស្រង់ដោយដៃពេលថ្ងៃ)','Reading time or day differs (SIM 00:00 · manual in daytime)'),
          uniq((mv.flags.includes('period_mismatch') ? [f.feeder] : []).concat(trWith(fl => fl.includes('period_mismatch')))), billWith(r => r.flags.includes('period_mismatch'))],
        [L('នាឡិកាស្ទង់មិនមែន Smart / SIM','Meter not Smart / SIM'), null, null],
        [L('ផ្ទេរបន្ទុកពាក់កណ្ដាលខែ','Load transferred mid-month'), xfer ? [f.feeder] : [], null],
        [L('ប្តូរនាឡិកាស្ទង់ពាក់កណ្ដាលខែ','Meter changed mid-month'), null, B ? meterChanges() : 'nopull'],
        [L('ការលក់សូន្យ (អគារថ្មី)','Zero sales (new building)'), trs.filter(t => t.sales === 0).map(t => t.id), billWith(r => r.flags.includes('zero_billing'))],
        [L('Mapping ឬខាងវាស់មិនទាន់បញ្ជាក់','Mapping or meter side not confirmed'),
          uniq((mv.flags.includes('needs_review') ? [f.feeder] : []).concat(trWith(fl => fl.includes('needs_review') || fl.includes('unknown_side')))),
          billWith(r => r.flags.includes('needs_review') || r.flags.includes('unknown_side'))]
      ];
      const noSrc = `<span class="muted-sm">${L('មិនទាន់មានទិន្នន័យ','No data yet')}</span>`;
      const cnt = (v, unit) => v === null ? noSrc : v === 'nopull' ? `<span class="muted-sm">${L('មិនទាន់ទាញ Billing','Billing not pulled')}</span>` : `<b>${UI.num(v.length)}</b> ${unit}`;
      const issueCard = UI.card({ title: L('បញ្ហាទិន្នន័យដែលប៉ះពាល់ Loss','Data problems that affect loss'),
        sub: L('ពីកំណត់ហេតុប្រជុំ ១៩-១១-២០២៦ · រាប់ពីទិន្នន័យដែលមាន · ','From the minutes of 19-11-2026 · counted from the data held · ') + UI.monthLabel(month), cls: 'mb-md',
        body: `<div class="dlv-issues">${issues.map(([name, a, b], i) => `<div class="dlv-issue" data-dlv-issue="${i}"><span>${name}</span>
          <div>Feeder ${esc(f.feeder)} · ${cnt(a, L('ចំណុច','items'))}</div><div>Oone Billing · ${cnt(b, L('កាប៊ីន','cabins'))}</div></div>`).join('')}</div>` });
      const xferLine = `<div class="note-line">${L('ផ្ទេរចូល','Transfer in')} ${n(f.transferIn)} kWh · ${L('ផ្ទេរចេញ','Transfer out')} ${n(f.transferOut)} kWh · ${L('វគ្គ','Period')} ` +
        `${span((f.transferInPeriod || f).from, (f.transferInPeriod || f).to)}${xfer ? '' : ' · ' + L('គ្មានការផ្ទេរបន្ទុកក្នុងខែនេះ','no load transfer this month')}</div>`;
      body.innerHTML = `<div class="kpi-grid">${cards}</div>` + issueCard +
        UI.card({ title: L('លំហូរថាមពលសរុប','Feeder energy flow') + ' · ' + esc(f.feeder), sub: UI.monthLabel(f.month) + ' · ' + esc(f.unit) + ' · ' + esc(f.gs), cls: 'mb-md',
          right: total.flags.length ? flag(total) : '', body: `<div class="dlv-flow">${flow}</div>${xferLine}${note}` }) +
        UI.card({ title: (level==='overview'?L('លម្អិតតាមកាប៊ីន','Detail by cabin'):level==='mv'?L('លម្អិតតាម Feeder','Detail by feeder'):L('លម្អិតតាមត្រង់ស្វូ','Detail by transformer')) + ' · ' + title, sub: L('តម្រងកាប៊ីន និងត្រង់ស្វូសម្រាប់បញ្ជីលម្អិត · នាឡិកាវាស់រួមគិតម្តងតាមកាប៊ីន','Cabin and transformer filters select detail rows · a shared meter counts once for the whole cabin'), cls: 'mb-md',
          body: '<div data-dlv-det>' + details + '</div>' + (missing.length ? `<div class="note-line">${L('រង់ចាំផ្ទៀងផ្ទាត់','Pending verification')} · ${missing.map(t=>esc(t.id)).join(', ')}</div>` : '') }) +
        (estimate ? UI.card({ title: L('ការប៉ាន់ស្មានតាមបន្ទុកគំរូ','Estimate from a sample load profile'), sub: L('ត្រង់ស្វូ 500 kVA · បន្ទុក 250 kVA និង 125 kVA ពាក់កណ្ដាលវគ្គ · 400 W / 2,000 W · ដាច់ពី Loss វាស់ជាក់ស្ដែង','500 kVA unit at 250 and 125 kVA for equal hours · 400 W / 2,000 W · kept apart from metered loss'), cls: 'mb-md', body: estimate }) : '') +
        UI.card({ title: title + ' · ' + esc(f.feeder) + ' · kWh', sub: L('១២ ខែចុងក្រោយ', 'Last 12 months'), body: `<div class="dlv-chart-wrap">${chart(history)}</div>` });
      UI.drawRings(body);
      /* every block opens its detail: level cards, flow stages, chart months, estimate rows, table rows */
      const clickable = (el, fn) => { el.classList.add('kpi-click', 'dlv-click'); el.setAttribute('role', 'button'); el.tabIndex = 0;
        el.setAttribute('aria-haspopup', 'dialog'); el.onclick = e => { if (!e.target.closest('button, a')) fn(el); };
        el.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); fn(el); } }; };
      const kwhRow = (label, v) => ({ label, value: v === null || v === undefined ? '—' : n(v) + ' kWh' });
      const trTable = cols => table(['TR', L('កាប៊ីន','Cabin'), ...cols.map(c => c[0])], trs.map(t => [esc(t.id), esc(t.cabin), ...cols.map(c => c[1](t))]));
      const levelTable = key => key === 'transformer' || key === 'lv'
        ? table(['TR', L('កាប៊ីន','Cabin'), L('អតិថិជន','Customers'), L('ចូល kWh','Input kWh'), L('ចេញ kWh','Output kWh'), 'Loss kWh', 'Loss %', L('ស្ថានភាព','Status')],
            trs.map(t => { const r = calc(key, t); return [esc(t.id), esc(t.cabin), UI.num(custCount([t])), n(r.input), n(r.output), n(r.loss), pctCell(r, limit('dst_cab')), flag(r)]; }))
        : trTable([['MV kWh', t => n(t.mv)], ['LV kWh', t => n(t.lv)], ['Billing kWh', t => n(t.sales)]]);
      const feederRows = () => [kwhRow(L('ថាមពលចូល Feeder','Feeder input'), f.input), kwhRow(L('ផ្ទេរចូល','Transfer in'), f.transferIn),
        kwhRow(L('ផ្ទេរចេញ','Transfer out'), f.transferOut), kwhRow(L('លក់ផ្ទាល់ MV','Direct MV sales'), f.directMV)];
      const openBtn = key => key === level ? '' : `<button type="button" class="btn btn-primary btn-sm" data-dlv-open="/dst/loss/${key}">${L('បើកទំព័រ','Open page')} ${esc(models.find(m => m[0] === key)[1])} →</button>`;
      const bindOpen = dlg => dlg?.querySelectorAll('[data-dlv-open]').forEach(b => b.onclick = () => { const to = b.dataset.dlvOpen; dlg.close(); Router.go(to); });
      body.querySelectorAll('[data-dlv-kpi]').forEach(c => clickable(c, () => {
        const key = c.dataset.dlvKpi, [, name, formula] = models.find(m => m[0] === key), r = levelRes[key];
        bindOpen(UI.detailModal({ id: esc(name), badge: flag(r), trigger: c,
          sub: UI.monthLabel(f.month) + ' · Feeder ' + esc(f.feeder) + ' · Demo',
          kpis: [{ label: 'Loss %', value: pct(r) }, kwhRow('Loss', r.loss), kwhRow(L('ថាមពលចូល','Input'), r.input), kwhRow(L('ថាមពលចេញ','Output'), r.output),
            { label: L('រូបមន្ត','Formula'), value: esc(formula) }, ...(key === 'mv' || key === 'overview' ? feederRows() : [])],
          sections: [{ title: L('តាមត្រង់ស្វូ','By transformer'), html: levelTable(key) },
            ...(openBtn(key) ? [{ title: '', html: openBtn(key) }] : [])],
          insight: r.loss === null ? { level: 'warning', text: L('ទិន្នន័យមិនគ្រប់ ឬមិនទាន់ផ្ទៀងផ្ទាត់ · មើលស្ថានភាពតាមត្រង់ស្វូខាងលើ','Incomplete or unverified data · see the status by transformer above') } : null }));
      }));
      const stageInfo = [
        [L('ថាមពលចូល Feeder ពីនាឡិកាស្ទង់នៅ GS','Feeder energy from the GS meter'), null],
        [L('ថាមពលចូលត្រង់ស្វូ · នាឡិកាស្ទង់ខាង MV','Transformer input · MV-side meter'), 'mv'],
        [L('ថាមពលចេញត្រង់ស្វូ · នាឡិកាស្ទង់ខាង LV','Transformer output · LV-side meter'), 'lv'],
        [L('ថាមពលលក់ឲ្យអតិថិជន · ពី Oone Billing','Energy sold to customers · from Oone Billing'), 'sales']];
      body.querySelectorAll('[data-dlv-stage]').forEach(el => clickable(el, () => {
        const i = +el.dataset.dlvStage, [name, v] = stages[i], [meaning, field] = stageInfo[i];
        UI.detailModal({ id: esc(name), sub: UI.monthLabel(f.month) + ' · Feeder ' + esc(f.feeder) + ' · Demo', trigger: el,
          kpis: [kwhRow(L('សរុប','Total'), v), { label: L('អត្ថន័យ','Meaning'), value: esc(meaning) }, ...(field ? [] : feederRows())],
          sections: field ? [{ title: L('តាមត្រង់ស្វូ','By transformer'), html: trTable([[name + ' kWh', t => n(t[field])], [L('នាឡិកាស្ទង់នៅខាង','Meter side'), t => ({primary:L('ខាង MV','MV side'),secondary:L('ខាង LV','LV side'),shared:L('វាស់រួម','Shared')})[t.inputPoint] || '—']]) }] : [],
          insight: v === null ? { level: 'warning', text: L('ត្រង់ស្វូខ្លះគ្មានអំណាន ដូច្នេះមិនអាចបូកសរុបបាន','Some transformers have no reading, so no total') } : null });
      }));
      body.querySelectorAll('.dlv-col').forEach((el, i) => clickable(el, () => {
        const { month: hm, x } = history[i];
        const rows = x ? models.map(([key, name]) => { const r = key === 'overview' ? D.calculateTotalLoss(x) : key === 'mv' ? D.calculateMVLoss(x) : aggregate(key, x.transformers);
          return [esc(name), n(r.input), n(r.output), n(r.loss), pct(r), flag(r)]; }) : [];
        UI.detailModal({ id: esc(title) + ' · ' + UI.monthLabel(hm), sub: 'Feeder ' + esc(f.feeder) + ' · Demo', trigger: el,
          kpis: [kwhRow('Loss', history[i].loss)],
          sections: x ? [{ title: L('គ្រប់កម្រិតក្នុងខែនេះ','All levels this month'), html: table([L('កម្រិត','Level'), L('ចូល kWh','Input kWh'), L('ចេញ kWh','Output kWh'), 'Loss kWh', 'Loss %', L('ស្ថានភាព','Status')], rows) }] : [],
          insight: x ? null : { level: 'info', text: L('គ្មានទិន្នន័យ Demo សម្រាប់ខែនេះ','No demo data for this month') } });
      }));
      body.querySelectorAll('[data-dlv-issue]').forEach(el => clickable(el, () => {
        const [name, a, b] = issues[+el.dataset.dlvIssue];
        const list = v => Array.isArray(v) ? (v.length ? v.map(esc).join(', ') : L('គ្មាន','None')) : v === null ? noSrc : cnt(v);
        UI.detailModal({ id: name, sub: UI.monthLabel(month) + ' · ' + L('កំណត់ហេតុប្រជុំ ១៩-១១-២០២៦','Minutes of 19-11-2026'), trigger: el,
          kpis: [{ label: 'Feeder ' + esc(f.feeder), value: list(a) }, { label: 'Oone Billing · ' + L('កាប៊ីន','cabins'), value: list(b) }],
          insight: { level: 'info', text: L('ចំណុចទាំងនេះមិនអាចផ្ទៀងផ្ទាត់ Loss បាន រហូតដល់កែទិន្នន័យ · «មិនទាន់មានទិន្នន័យ» = គ្មានប្រភពទិន្នន័យសម្រាប់រាប់','These items cannot have a verified loss until the data is fixed · «No data yet» = no source to count from') } });
      }));
      body.querySelectorAll('[data-dlv-est] tbody tr').forEach((row, i) => clickable(row, () => {
        const { name, r, items } = records[i], g = items[0].ratings || {}, e = D.estimateTransformerLoss(g);
        UI.detailModal({ id: esc(name) + ' · ' + L('ការប៉ាន់ស្មាន','Estimate'), sub: UI.monthLabel(f.month) + ' · Demo', trigger: row,
          kpis: [{ label: 'kVA', value: n(g.ratedKva) }, { label: L('Loss គ្មានបន្ទុក','No-load loss'), value: n(g.noLoadW) + ' W' },
            { label: L('Loss មានបន្ទុក','Load loss'), value: n(g.ratedLoadW) + ' W' }, { label: L('ម៉ោង','Hours'), value: n(g.hours) },
            kwhRow(L('គ្មានបន្ទុក','No load'), e.noLoad), kwhRow(L('មានបន្ទុក','Load'), e.load), kwhRow(L('ប៉ាន់ស្មានសរុប','Estimated total'), e.total),
            kwhRow(L('វាស់ជាក់ស្ដែង','Metered'), r.loss), kwhRow(L('ខុសគ្នា','Difference'), Number.isFinite(r.loss) && Number.isFinite(e.total) ? r.loss - e.total : null)],
          sections: [{ title: L('បន្ទុកគំរូ','Sample load'), html: table(['kVA', L('ម៉ោង','Hours')], (g.intervals || []).map(v => [n(v.kva), n(v.hours)])) }],
          insight: { level: 'info', text: L('រូបមន្ត៖ គ្មានបន្ទុក = W × ម៉ោង ÷ 1000 · មានបន្ទុក = W × (kVA ÷ kVA ពិកាត)² × ម៉ោង ÷ 1000','No load = W × h ÷ 1000 · Load = W × (kVA ÷ rated kVA)² × h ÷ 1000') } });
      }));
      body.querySelectorAll('[data-dlv-det] tbody tr').forEach(row => { const b = row.querySelector('[data-detail]'); if (b) clickable(row, () => b.click()); });
      /* search box in the filter bar, like the other tabs */
      if (typeof SearchKit !== 'undefined') { SearchKit.attach(root, path); SearchKit.apply(root); }
      body.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{
        const {name,items,r}=records[+b.dataset.detail];
        const commonSeen=new Set();
        function sharedKwh(t) {
          if(!t.commonId || commonSeen.has(t.commonId)) return '—';
          commonSeen.add(t.commonId);
          return n(t.common);
        }
        const points=table([L('កាប៊ីន','Cabin'),'TR','MV kWh','LV kWh',L('វាស់រួម kWh','Shared kWh'),'Billing kWh'],
          items.map(t=>[esc(t.cabin),esc(t.id),n(t.mv),n(t.lv),sharedKwh(t),n(t.sales)]));
        const trIds=new Set(items.map(t=>t.id));
        const historyRows = data.filter(x=>x.feeder===f.feeder && x.unit===f.unit && x.gs===f.gs && x.month<=f.month)
          .flatMap(x=>x.transformers.filter(t=>trIds.has(t.id)).flatMap(t=>t.customers.map(c=>[esc(c.id),esc(x.month),n(c.kwh)])));
        const customers=items.flatMap(t=>t.customers.map(c=>[esc(t.id),esc(c.id),esc(c.from),esc(c.to),n(c.kwh)]));
        const per=periods(items),x=inspOf(uniq(items.map(t=>t.cabin)),f.month),side={primary:L('ខាង MV','MV side'),secondary:L('ខាង LV','LV side'),shared:L('វាស់រួម','Shared')};
        const meters=table(['TR',L('នាឡិកា MV','MV meter'),L('នាឡិកា LV','LV meter'),L('នាឡិកាវាស់រួម','Shared meter'),L('នាឡិកាស្ទង់នៅខាង','Meter side'),'Mapping',L('មានសុពលភាពពី → ដល់','Effective from → to')],
          items.map(t=>[esc(t.id),esc(t.mvMeterId||'—'),esc(t.lvMeterId||'—'),esc(t.commonId||'—'),side[t.inputPoint]||'—',
            D.validateMapping(t)?`<span class="badge badge-success">${L('បញ្ជាក់រួច','Confirmed')}</span>`:`<span class="badge badge-warning">${L('មិនទាន់បញ្ជាក់','Not confirmed')}</span>`,
            (t.since?esc(t.since):'—')+' → '+(t.until?esc(t.until):'—')]));
        const canInsp=typeof DstMaster!=='undefined'&&DstMaster.canInspect();
        const inspHtml=`<p>${inspCell(x)}${x&&x.detail?' · '+esc(x.detail):''}</p><p class="muted-sm">${L('TL / NTL សម្រេចក្រោយចុះពិនិត្យនៅទីតាំង មិនមែនពីលេខ Loss ទេ','TL / NTL is decided after a site inspection, not from the loss figure')}</p>`+
          (canInsp?`<button type="button" class="btn btn-primary btn-sm" data-dlv-insp>${L('កត់ការចុះពិនិត្យ','Record an inspection')} →</button>`:'');
        const lim=level==='mv'?limit('dst_fd'):limit('dst_cab');
        const dlg=UI.detailModal({id:esc(name),badge:flag(r),sub:`Demo · ${esc(f.month)} · ${n(r.loss)} kWh`,trigger:b,
          kpis:[{label:'Loss %',value:pctCell(r,lim)},{label:L('កម្រិតកំណត់','Threshold'),value:esc(lim)+'%'},
            {label:L('ខុសគ្នាបណ្តោះអាសន្ន','Provisional difference'),value:provisional(r)===null?'—':n(provisional(r))+' kWh'},
            {label:L('អតិថិជន','Customers'),value:UI.num(custCount(items))},
            {label:'EDC Check',value:periodText(per.meter)},{label:L('វគ្គ Billing','Billing cycle'),value:periodText(per.bill)+(per.same?'':' '+notVerifiable())}],
          sections:[
          {title:L('នាឡិកាស្ទង់ និង Mapping','Meters and mapping'),html:meters},
          {title:'TL / NTL',html:inspHtml},
          {title:L('អំណាននាឡិកាស្ទង់','Meter readings'),html:points},
          {title:L('ការប្រើប្រាស់អតិថិជនគំរូ','Synthetic customer usage'),html:table(['TR','ID',L('ចាប់ពី','From'),L('ដល់','To'),'kWh'],customers)},
          {title:L('ប្រវត្តិប្រើប្រាស់តាមទីតាំង','Consumption history by installation'),html:table(['IN',L('ខែ','Month'),'kWh'],historyRows)}
        ]});
        const ib=dlg?.querySelector('[data-dlv-insp]');
        if(ib) ib.onclick=()=>{dlg.close();Router.go('/dst/inspect');};
      });
    }
    form.onchange=e=>{
      const key=e.target.dataset.dlv;
      if(!key)return;
      filters[key]=e.target.value;
      render();
      root.querySelector('[data-dlv="'+key+'"]')?.focus({preventScroll:true});
    };
    render();
  }
  return {mount,unmount(){}};
})();
