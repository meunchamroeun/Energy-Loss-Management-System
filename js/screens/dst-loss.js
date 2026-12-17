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
      actions:`<a class="btn btn-ghost" href="#/dst/billing/reconciliation">${L('ផ្ទៀងផ្ទាត់ Billing','Review billing')} →</a>`}) +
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
        ['transformer',L('ក្នុងត្រង់ស្វូ','Transformer'),'Primary − Secondary',null],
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
        return UI.kpi({ icon: key === 'overview' ? 'activity' : 'layers', label: name, value: pct(r), sub: n(r.loss) + ' kWh', status: formula })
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
      const details = table([level==='overview'?L('កាប៊ីន','Cabin'):level==='mv'?'Feeder':L('ត្រង់ស្វូ','Transformer'),
        L('វាស់ពី → ដល់','Measured from → to'),L('ចូល kWh','Input kWh'),L('ចេញ kWh','Output kWh'),'Loss kWh','Loss %',L('ស្ថានភាព','Status')],
        records.map(({name,r,scope},i)=>[`<button type="button" class="record-title-link" data-detail="${i}" aria-haspopup="dialog">${esc(name)}</button>`,
          esc(scope),n(r.input),n(r.output),n(r.loss),pct(r),flag(r)]));
      const estimate = level==='transformer' ? '<div data-dlv-est>' + table(['TR',L('គ្មានបន្ទុក kWh','No load kWh'), L('មានបន្ទុក kWh','Load kWh'),L('ប៉ាន់ស្មាន kWh','Estimated kWh'),L('វាស់ជាក់ស្ដែង kWh','Metered kWh')],
        records.map(({name,r,items})=>{
          const e=D.estimateTransformerLoss(items[0].ratings);
          return [esc(name),n(e.noLoad),n(e.load),n(e.total),n(r.loss)];
        })) + '</div>' : '';
      const missing=trs.filter(t=>!D.validateMapping(t));
      const note = models.some(([key,,,result])=>(result||aggregate(key,trs)).loss===null) ?
        `<div class="note-line">${L('សញ្ញា «—» បង្ហាញកម្រិតដែលទិន្នន័យមិនគ្រប់ ឬមិនអាចផ្ទៀងផ្ទាត់បាន។ ចុចកម្រិតដើម្បីមើលមូលហេតុ។','A dash means incomplete or unverified data. Select that level to see why.')}</div>` : '';
      body.innerHTML = `<div class="kpi-grid">${cards}</div>` +
        UI.card({ title: L('លំហូរថាមពលសរុប','Feeder energy flow') + ' · ' + esc(f.feeder), sub: UI.monthLabel(f.month) + ' · ' + esc(f.unit) + ' · ' + esc(f.gs), cls: 'mb-md',
          right: total.flags.length ? flag(total) : '', body: `<div class="dlv-flow">${flow}</div>${note}` }) +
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
        ? table(['TR', L('កាប៊ីន','Cabin'), L('ចូល kWh','Input kWh'), L('ចេញ kWh','Output kWh'), 'Loss kWh', 'Loss %', L('ស្ថានភាព','Status')],
            trs.map(t => { const r = calc(key, t); return [esc(t.id), esc(t.cabin), n(r.input), n(r.output), n(r.loss), pct(r), flag(r)]; }))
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
        UI.detailModal({id:esc(name),sub:`Demo · ${esc(f.month)} · ${n(r.loss)} kWh`,trigger:b,sections:[
          {title:L('អំណាននាឡិកាស្ទង់','Meter readings'),html:points},
          {title:L('ការប្រើប្រាស់អតិថិជនគំរូ','Synthetic customer usage'),html:table(['TR','ID',L('ចាប់ពី','From'),L('ដល់','To'),'kWh'],customers)},
          {title:L('ប្រវត្តិប្រើប្រាស់តាមទីតាំង','Consumption history by installation'),html:table(['IN',L('ខែ','Month'),'kWh'],historyRows)}
        ]});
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
