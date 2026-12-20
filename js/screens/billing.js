'use strict';
/* ═══════════════════════════════════════════════════════════
   Billing data — Menu OMMD › Loss Management › Billing data
   Upload status of monthly customer consumption by unit and month,
   billing cycles against the EDC CHECK period, and customer code
   links OMMD ↔ Oone Billing (customer ↔ meter ↔ cabin, account status).
   Study section 8. ELMS does not change any reading or bill.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  bl_sub:        { en: 'Monthly customer consumption in OMMD and the links between customer, meter and cabin. Bills are not changed here.', km: 'ថាមពលប្រើប្រាស់ប្រចាំខែរបស់អតិថិជនក្នុង OMMD និងការភ្ជាប់ អតិថិជន នាឡិកាស្ទង់ និងកាប៊ីន។ វិក្កយបត្រមិនត្រូវកែប្រែនៅទីនេះទេ។' },
  bl_matrix:     { en: 'Upload status by unit and month', km: 'ស្ថានភាព Upload តាមអង្គភាព និងខែ' },
  bl_cycles:     { en: 'Billing cycles and the EDC CHECK period', km: 'វដ្ត Billing និងរយៈពេល EDC CHECK' },
  bl_auto:       { en: 'Automatic billing at a set time', km: 'Billing ស្វ័យប្រវត្តិ តាមពេលកំណត់' },
  bl_auto_d:     { en: 'New function in Oone Billing: bills at month end 24:00, so sales fall in the same period as the check meters.', km: 'មុខងារថ្មីក្នុង Oone Billing៖ ចេញវិក្កយបត្រនៅចុងខែ ២៤:០០ ដើម្បីឱ្យការលក់ស្ថិតក្នុងរយៈពេលដូចនាឡិកាស្ទង់ត្រួតពិនិត្យ។' },
  bl_flow:       { en: 'Data between OMMD and Oone Billing', km: 'ទិន្នន័យរវាង OMMD និង Oone Billing' },
  lk_code:       { en: 'Customer code',                km: 'កូដអតិថិជន' },
  lk_cls:        { en: 'Class',                        km: 'ប្រភេទ' },
  lk_acct:       { en: 'Account',                      km: 'គណនី' },
  lk_state:      { en: 'Link',                         km: 'ការភ្ជាប់' },
  lks_linked:    { en: 'Linked',                       km: 'បានភ្ជាប់' },
  lks_no_cabin:  { en: 'No cabin',                     km: 'គ្មានកាប៊ីន' },
  lks_no_meter:  { en: 'Meter not found',              km: 'រកនាឡិកាស្ទង់មិនឃើញ' },
  lks_closed:    { en: 'Account closed',               km: 'គណនីបិទ' },
  acct_active:   { en: 'Active',                       km: 'សកម្ម' },
  acct_closed:   { en: 'Closed',                       km: 'បិទ' },
  acct_suspended:{ en: 'Suspended',                    km: 'ផ្អាក' },
  cls_Residential: { en: 'Residential',                km: 'លំនៅដ្ឋាន' },
  cls_Commercial:  { en: 'Commercial',                 km: 'ពាណិជ្ជកម្ម' },
  cls_Industry:    { en: 'Industry',                   km: 'ឧស្សាហកម្ម' },
  cls_Public:      { en: 'Public',                     km: 'សាធារណៈ' },
  lk_fix:        { en: 'Link',                         km: 'ភ្ជាប់' },
  lk_fixed:      { en: 'Link saved',                   km: 'បានរក្សាទុកការភ្ជាប់' },
  lk_effect:     { en: 'A customer without a cabin is left out of cabin loss until it is linked.', km: 'អតិថិជនគ្មានកាប៊ីន មិនចូលក្នុង Loss កាប៊ីនទេ រហូតដល់ភ្ជាប់រួច។' },
  lk_problems:   { en: 'To fix',                       km: 'ត្រូវកែប្រែ' },
});

const BillingScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _st = 'problem', _q = '', _cab = 'all', _last = '';

  function mount(params, path) {
    if (path !== _last) { _q = ''; _last = path; }
    const $c = document.getElementById('content');
    const page = { '/bill/upload': _upload, '/bill/links': _links }[path] || _upload;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: i18n.t('bl_sub'), tabs: Sidebar.groupItems('bill'), active: path, actions: body.actions || '',
    }) + body.html;
    UI.bindPage($c);
    ElmsPager.bind($c);
    if (body.bind) body.bind($c);
  }

  /* ═══ 1. Upload status ═══════════════════════════════ */
  function _upload() {
    const m = DataService.getMonth();
    const ms = DataService.yearMonths(m);
    const byM = Object.fromEntries(ms.map(x => [x, SetupData.uploads(x)]));
    const units = SetupData.units();
    const cur = byM[m];
    const head = [{ label: i18n.t('up_unit') }, { label: i18n.t('up_cycle') }].concat(ms.map(x => ({ label: UI.monthLabel(x, true), cls: x === m ? 'col-hl' : '' })));
    const rows = units.map((u, i) => [`<strong>${L(u.km, u.en)}</strong>`, `<span class="cyc cyc-${SetupData.cycleOf(u)}">${SetupData.cycleOf(u) === 'R1' ? '24:00' : '20 → 19'}</span>`]
      .concat(ms.map(x => { const r = byM[x][i]; return r.done ? UI.dot('ok', r.file + ' · ' + r.at) : UI.dot('pend', i18n.t('up_waiting')); })));
    const r1 = cur.filter(u => u.cycle === 'R1'), r2 = cur.filter(u => u.cycle === 'R2');
    const flow = [
      ['OMMD → Oone Billing', L('អំណាននាឡិកាស្ទង់អតិថិជន សម្រាប់វិក្កយបត្រ', 'Customer meter readings for the bill'), L('រាល់វដ្ត Billing', 'Each billing cycle')],
      ['Upload → OMMD', L('ថាមពលប្រើប្រាស់ប្រចាំខែ ជាមួយថ្ងៃចាប់ផ្តើម និងបញ្ចប់វដ្ត', 'Monthly consumption with cycle start and end dates'), L('ប្រចាំខែ', 'Monthly')],
      ['Oone Billing', i18n.t('bl_auto'), L('ចុងខែ ២៤:០០', 'Month end 24:00')],
      ['Upload → OMMD', L(`អតិថិជន ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} នាឡិកាស្ទង់ ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} កាប៊ីន និងស្ថានភាពគណនី`, `Customer ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} meter ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} cabin and account status`), L('ពេលមានការប្រែប្រួល', 'When there is a change')],
    ];
    const done = cur.filter(u => u.done).length;
    return {
      actions: `<button class="btn btn-primary btn-sm" id="bl-up" data-need="enter:bill">${UI.icon('upload')} ${i18n.t('up_new')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: i18n.t('up_units') + ' · ' + UI.monthLabel(m), value: done + ' / ' + cur.length, sub: done < cur.length ? L('កំពុងរង់ចាំ ' + (cur.length - done) + ' អង្គភាព', (cur.length - done) + ' units waiting') : L('គ្រប់អង្គភាព', 'all units'), tone: done < cur.length ? 'warn' : '' })}
          ${UI.kpi({ label: L('ខែដែលពេញ', 'Complete months'), value: ms.filter(x => byM[x].every(u => u.done)).length + ' / ' + ms.length, sub: m.slice(0, 4) })}
          ${UI.kpi({ label: i18n.t('up_r1'), value: r1.length, sub: L('អង្គភាព · Loss កាប៊ីនគណនាបាន', 'units · cabin loss can be calculated') })}
          ${UI.kpi({ label: i18n.t('up_r2'), value: r2.length, sub: L('អង្គភាព · ខុសរយៈពេល EDC CHECK', 'units · differ from the EDC CHECK period'), tone: 'warn' })}
        </div>` +
        UI.card({ title: i18n.t('bl_matrix'), sub: UI.icon('check', { cls: 'ic-inline' }) + L(' = បាន Upload · ', ' = uploaded · ') + UI.icon('clock', { cls: 'ic-inline' }) + L(' = កំពុងរង់ចាំ · ដាក់ Mouse លើសញ្ញា ដើម្បីមើលឯកសារ', ' = waiting · hover a mark to see the file'),
          right: `<a class="link" id="bl-go">${i18n.t('up_new')} →</a>`,
          body: UI.table(head, rows, { cls: 'matrix' }), cls: 'mb-md' }) +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: i18n.t('bl_cycles') + ' · ' + UI.monthLabel(m), sub: i18n.t('bl_auto_d'),
            body: UI.table([{ label: i18n.t('up_cycle') }, { label: L('អង្គភាព', 'Units'), align: 'r' }, { label: L('រយៈពេល', 'Period') }, { label: L('ដូច EDC CHECK', 'Same as EDC CHECK') }], [
              [i18n.t('up_r1'), r1.length, r1[0] ? r1[0].start + ' → ' + r1[0].end : '—', `<span class="chk ok"><span>${UI.icon('check')}</span></span>`],
              [i18n.t('up_r2'), r2.length, r2[0] ? r2[0].start + ' → ' + r2[0].end : '—', `<span class="chk no"><span>${UI.icon('alert-triangle')}</span></span>`],
            ]) + `<div class="note-line">${L('អង្គភាពវដ្ត ២០ → ១៩ ត្រូវប្តូរទៅ Billing ស្វ័យប្រវត្តិ ចុងខែ ២៤:០០ ដើម្បីគណនា Loss កាប៊ីនបាន។', 'Units on the 20 → 19 cycle need automatic billing at month end 24:00 before cabin loss can be calculated.')}</div>` })}
          ${UI.card({ title: i18n.t('bl_flow'), body: UI.table([{ label: L('ទិស', 'Direction') }, { label: L('ទិន្នន័យ', 'Data') }, { label: L('ពេល', 'When') }], flow.map(f => [`<strong>${f[0]}</strong>`, f[1], `<span class="muted-sm">${f[2]}</span>`])) })}
        </div>`,
      bind($c) {
        const up = $c.querySelector('#bl-up');
        if (up) up.onclick = () => MeterScreen.openUpload(m); $c.querySelector('#bl-go').onclick = () => Router.go('/meter/upload'); },
    };
  }

  /* ═══ 2. Customer code links ═════════════════════════ */
  function _links() {
    const all = SetupData.customers();
    const q = _q.toLowerCase();
    const isProb = c => c.link === 'no_cabin' || c.link === 'no_meter';
    const cabins = [...new Set(all.map(c => c.home))];
    const list = all.filter(c => (_st === 'all' || (_st === 'problem' ? isProb(c) : c.link === _st)) && (_cab === 'all' || c.home === _cab) && (!q || (c.code + ' ' + (c.meter || '') + ' ' + (c.cabin || '')).toLowerCase().includes(q)));
    const shown = ElmsPager.slice('lk', list);
    const cnt = s => all.filter(c => c.link === s).length;
    const chip = s => `<span class="lk-chip lk-${s}">${i18n.t('lks_' + s)}</span>`;
    const rows = shown.map(c => [`<strong>${c.code}</strong>`, i18n.t('cls_' + c.cls), c.meter || UI.noData(), c.cabin ? `<strong>${c.cabin}</strong>` : UI.noData(), c.cabin ? c.feeder : '—',
      `<span class="muted-sm">${i18n.t('acct_' + c.acct)}</span>`, chip(c.link), c.since,
      isProb(c) ? `<button class="btn btn-primary btn-sm" data-lk="${c.code}" data-need="enter:bill">${i18n.t('lk_fix')}</button>` : '']);
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="lk-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('អតិថិជនក្រោមកាប៊ីន EDC CHECK', 'Customers under EDC CHECK cabins'), value: UI.num(all.length), sub: L(`${cabins.length} កាប៊ីនសាកល្បង`, `${cabins.length} pilot cabins`), filter: '' })}
          ${UI.kpi({ label: i18n.t('lks_linked'), value: UI.num(cnt('linked')), sub: UI.num(cnt('linked') / all.length * 100, 1) + '%', filter: 'linked' })}
          ${UI.kpi({ label: i18n.t('lk_problems'), value: UI.num(cnt('no_cabin') + cnt('no_meter')), sub: i18n.t('lks_no_cabin') + ' ' + cnt('no_cabin') + ' · ' + i18n.t('lks_no_meter') + ' ' + cnt('no_meter'), tone: 'warn', filter: 'problem' })}
          ${UI.kpi({ label: i18n.t('lks_closed'), value: cnt('closed'), sub: L('មិនចូលក្នុងការលក់ខែនេះ', 'not in this month’s sales'), filter: 'closed' })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">
          <select class="filter-select" id="lk-st">
            <option value="problem" ${_st === 'problem' ? 'selected' : ''}>${i18n.t('lk_problems')}</option>
            <option value="all" ${_st === 'all' ? 'selected' : ''}>${i18n.t('lk_state')}: ${i18n.t('all')}</option>
            ${['linked', 'no_cabin', 'no_meter', 'closed'].map(s => `<option value="${s}" ${_st === s ? 'selected' : ''}>${i18n.t('lks_' + s)} (${cnt(s)})</option>`).join('')}
          </select>
          <select class="filter-select" id="lk-cab"><option value="all">${i18n.t('cabin')}: ${i18n.t('all')}</option>${cabins.map(c => `<option ${_cab === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>` +
        UI.card({ title: i18n.t('pg_bill_links') + ` · OMMD ${UI.icon('arrow-left-right', { cls: 'ic-inline' })} Oone Billing`, sub: i18n.t('lk_effect'),
          body: UI.table([{ label: i18n.t('lk_code') }, { label: i18n.t('lk_cls') }, { label: i18n.t('mp_meter') }, { label: i18n.t('cabin') }, { label: i18n.L('ទ្វារចរន្ត', 'Feeder') }, { label: i18n.t('lk_acct') }, { label: i18n.t('lk_state') }, { label: i18n.t('lk_since') }, { label: '' }], rows,
            { empty: L('គ្មានកូដត្រូវកែប្រែ', 'No codes to fix') }) + ElmsPager.foot('lk', shown.length, list.length) }),
      bind($c) {
        $c.querySelector('#lk-st').onchange = e => { _st = e.target.value; ElmsPager.reset('lk'); Router.reload(); };
        /* cards = the link-state filter: all customers · linked · to fix · account closed */
        UI.bindKpiFilters($c, _st === 'all' ? '' : _st, key => { _st = key || 'all'; ElmsPager.reset('lk'); Router.reload(); });
        $c.querySelector('#lk-cab').onchange = e => { _cab = e.target.value; ElmsPager.reset('lk'); Router.reload(); };
        $c.querySelector('#lk-csv').onclick = () => ExportService.csv('ELMS_customer_links', ['Customer code', 'Class', 'Meter', 'Cabin', 'Feeder', 'Account', 'Link', 'Since'],
          list.map(c => [c.code, c.cls, c.meter || '', c.cabin || '', c.cabin ? c.feeder : '', c.acct, c.link, c.since]));
        $c.querySelectorAll('[data-lk]').forEach(b => b.onclick = () => {
          const c = all.find(x => x.code === b.dataset.lk);
          UI.formModal({
            title: i18n.t('lk_fix') + ' · ' + c.code,
            intro: i18n.t('lk_effect'),
            fields: [
              { id: 'meter', label: i18n.t('mp_meter'), half: true, value: c.meter || '' },
              { id: 'cabin', label: i18n.t('cabin'), type: 'select', half: true, options: cabins.map(x => [x, x]), value: c.cabin || c.home },
              { id: 'since', label: i18n.t('lk_since'), type: 'date', half: true, value: DataService.getMonth() + '-01' },
              { id: 'note', label: i18n.t('reason'), half: true, value: L('ពិនិត្យនៅនឹងកន្លែង', 'Checked on site') },
            ],
            validate: v => !v.meter ? L('សូមបញ្ចូលលេខនាឡិកាស្ទង់', 'Enter the meter number') : '',
            onSave: v => {
              SetupData.setLink(c.code, { meter: v.meter, cabin: v.cabin, link: 'linked' });
              DataService.logAudit(i18n.t('lk_fix'), c.code + ' → ' + v.cabin, v.meter + ' · ' + v.since, 'dst');
              Toast.show(i18n.t('lk_fixed'), 'success'); Router.reload();
            },
          });
        });
      },
    };
  }

  return { mount, unmount() {} };
})();
