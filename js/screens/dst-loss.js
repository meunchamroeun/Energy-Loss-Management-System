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
    mixed_boundary:['ចំណុចវាស់ខុសកម្រិត','Mixed meter sides'],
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
    root.innerHTML = UI.pageHeader({title, bar:false, month:false,
      sub:L('ទិន្នន័យសិប្បនិម្មិតសម្រាប់សាកល្បង · ដាច់ពីរបាយការណ៍ផ្លូវការ','Synthetic network · excluded from official reporting'),
      actions:`<a class="btn btn-ghost" href="#/dst/billing/reconciliation">${L('ផ្ទៀងផ្ទាត់ Billing','Review billing')} →</a>`}) +
      '<div class="dlv"><div class="dlv-filters"></div><div class="dlv-body" aria-live="polite"></div></div>';
    const form = root.querySelector('.dlv-filters'), body = root.querySelector('.dlv-body');
    function render() {
      const parts = [];
      const select = (key,label,opts,all=false) => {
        const values = uniq(opts);
        if(all) values.unshift('');
        if(!values.includes(filters[key])) filters[key] = values[0];
        parts.push(`<label>${label}<select class="filter-select" data-dlv="${key}">${values.map(v=>
          `<option value="${esc(v)}" ${v===filters[key]?'selected':''}>${esc(v ? key==='status' ? statusLabel(v) : v : L('ទាំងអស់','All'))}</option>`).join('')}</select></label>`);
        return filters[key];
      };
      let scoped = data;
      for(const [key,label] of [['unit',L('អង្គភាព','Unit')],['gs','GS'],['feeder','Feeder'],['month',L('រយៈពេល','Period')]]) {
        const value = select(key,label,scoped.map(f=>f[key]));
        scoped = scoped.filter(f=>f[key]===value);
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
      const flow = stages.map(([name,v])=>`<div><span>${name}</span><b>${n(v)}</b> kWh<meter min="0" max="${ceiling}" value="${v||0}" aria-label="${name}" ${v===null?'hidden':''}></meter></div>`).join('');
      const models = [
        ['mv',L('ខាងលើត្រង់ស្វូ','MV network'),'Feeder + In − Out − MV sales − Σ Primary',mv],
        ['transformer',L('ក្នុងត្រង់ស្វូ','Transformer'),'Primary − Secondary',null],
        ['lv',L('ខាងក្រោមត្រង់ស្វូ','LV network'),'Secondary − Billing',null],
        ['overview',L('បាត់បង់សរុប','Total loss'),'Feeder + In − Out − Sales',total]
      ];
      const calc = (key,t) => key==='lv' ? D.calculateLVLoss(t) : D.calculateTransformerLoss(t);
      const aggregate = (key,items) => {
        const results = items.map(t=>calc(key,t));
        if(!items.length || results.some(r=>r.status!=='verified')) return {loss:null,pct:null};
        const input=results.reduce((s,r)=>s+r.input,0),loss=results.reduce((s,r)=>s+r.loss,0);
        return {loss,pct:input>0?loss/input*100:null};
      };
      const cards = models.map(([key,name,formula,result])=>{
        const r=result||aggregate(key,trs);
        return `<a href="#/dst/loss/${key}" ${key===level?'aria-current="page"':''}><span>${name} ↗</span>
          <strong>${n(r.loss)} kWh</strong><b>${pct(r)}</b><small>${formula}</small></a>`;
      }).join('');
      const match = t=>(!tr||t.id===tr)&&(!cabin||t.cabin===cabin);
      const subset=trs.filter(match);
      const records = [];
      const add=(name,r,items,scope)=>{if(!state||r.status===state) records.push({name,r,items,scope});};
      if(level==='mv') add(f.feeder,mv,trs,'MV');
      if(level==='overview'){
        for(const code of uniq(subset.map(t=>t.cabin))){
          const group=trs.filter(t=>t.cabin===code),r=D.calculateCabinLoss(group);
          add(code,r,group,({primary:'MV → Billing',secondary:'LV → Billing',shared:L('វាស់រួម','Shared'),unknown:'—'})[r.boundary]||r.boundary);
        }
      }
      if(level==='transformer'||level==='lv') subset.forEach(t=>add(t.id,calc(level,t),[t],level==='lv'?'LV → Billing':'MV → LV'));
      records.sort((a,b)=>(b.r.loss??-Infinity)-(a.r.loss??-Infinity));
      const byMonth = new Map(data.filter(x => x.feeder === f.feeder && x.unit === f.unit && x.gs === f.gs)
        .map(x => [x.month, x]));
      const [year, endMonth] = f.month.split('-').map(Number);
      const history = Array.from({length: 12}, (_, i) => {
        const month = new Date(Date.UTC(year, endMonth - 12 + i, 1)).toISOString().slice(0, 7);
        const x = byMonth.get(month);
        if (!x) return {month, loss: null};
        const result = level === 'overview' ? D.calculateTotalLoss(x) :
          level === 'mv' ? D.calculateMVLoss(x) : aggregate(level, x.transformers);
        return {month, loss: result.loss};
      });
      const details = table([level==='overview'?L('កាប៊ីន','Cabin'):level==='mv'?'Feeder':L('ត្រង់ស្វូ','Transformer'),
        L('ចំណុចវាស់','Boundary'),L('ចូល kWh','Input kWh'),L('ចេញ kWh','Output kWh'),'Loss kWh','Loss %',L('ស្ថានភាព','Status')],
        records.map(({name,r,scope},i)=>[`<button type="button" class="btn btn-ghost" data-detail="${i}">${esc(name)} ↗</button>`,
          esc(scope),n(r.input),n(r.output),n(r.loss),pct(r),flag(r)]));
      const estimate = level==='transformer' ? table(['TR',L('គ្មានបន្ទុក kWh','No load kWh'), L('មានបន្ទុក kWh','Load kWh'),L('ប៉ាន់ស្មាន kWh','Estimated kWh'),L('វាស់ជាក់ស្ដែង kWh','Metered kWh')],
        records.map(({name,r,items})=>{
          const e=D.estimateTransformerLoss(items[0].ratings);
          return [esc(name),n(e.noLoad),n(e.load),n(e.total),n(r.loss)];
        })) : '';
      const missing=trs.filter(t=>!D.validateMapping(t));
      body.innerHTML=`<section><h3>${L('លំហូរថាមពលសរុប','Feeder energy flow')} · ${esc(f.feeder)} · ${esc(f.month)}</h3>
        <div class="dlv-flow">${flow}</div><div class="dlv-models">${cards}</div>
        ${total.flags.length ? '<p>'+flag(total)+'</p>' : ''}
        ${models.some(([key,,,result])=>(result||aggregate(key,trs)).loss===null) ?
          '<p>'+L('សញ្ញា «—» បង្ហាញកម្រិតដែលទិន្នន័យមិនគ្រប់ ឬមិនអាចផ្ទៀងផ្ទាត់បាន។ ចុចកម្រិតដើម្បីមើលមូលហេតុ។','A dash means incomplete or unverified data. Select that level to see why.')+'</p>' : ''}</section>
        <section><h3>${L('តាមចំណុចវាស់','Measurement detail')} · ${title}</h3>
        <p>${L('តម្រងកាប៊ីន និងត្រង់ស្វូសម្រាប់បញ្ជីលម្អិត។ នាឡិកាវាស់រួមគិតម្តងតាមកាប៊ីន។','Cabin and transformer filters select detail rows. A shared meter counts once for the whole cabin.')}</p>
        ${details}${missing.length?`<p>${L('រង់ចាំផ្ទៀងផ្ទាត់','Pending verification')} · ${missing.map(t=>esc(t.id)).join(', ')}</p>`:''}</section>
        ${estimate?`<section><h3>${L('ការប៉ាន់ស្មានតាមបន្ទុកគំរូ','Estimate from synthetic load profile')}</h3>
        <p>${L('ឧទាហរណ៍ត្រង់ស្វូ 500 kVA · បន្ទុក 250 kVA ពាក់កណ្ដាលវគ្គ និង 125 kVA ពាក់កណ្ដាលវគ្គ។ លទ្ធផលប៉ាន់ស្មានបង្ហាញដោយឡែក។','Example 500 kVA unit at 250 and 125 kVA for equal hours. Estimates stay separate from metered losses.')} · 400 W / 2,000 W</p>${estimate}</section>`:''}
        <section><h3>${title} · ${esc(f.feeder)} · kWh</h3>${chart(history)}</section>`;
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
          {title:L('ចំណុចវាស់','Meter points'),html:points},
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
      form.querySelector('[data-dlv="'+key+'"]').focus({preventScroll:true});
    };
    render();
  }
  return {mount,unmount(){}};
})();
