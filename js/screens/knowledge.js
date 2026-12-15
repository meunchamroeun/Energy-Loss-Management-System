'use strict';
/* ═══════════════════════════════════════════════════════════
   Knowledge Base — the user guide of ELMS v2 (layout of the sample's
   Knowledge Base: search + section list on the left, section on the right).
   Every figure, formula and threshold below is read from the same services
   the screens use (DataService, TrnData, DstData, SetupData), so the guide
   always matches what the pages show.
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  kb_title:    { en: 'Knowledge Base', km: 'មូលដ្ឋានចំណេះដឹង' },
  kb_sub:      { en: 'User guide: every screen, figure, formula and setting in ELMS', km: 'មគ្គុទ្ទេសក៍អ្នកប្រើ៖ គ្រប់ទំព័រ តួលេខ រូបមន្ត និងការកំណត់ក្នុង ELMS' },
  kb_search:   { en: 'Search knowledge base…', km: 'ស្វែងរកក្នុងមូលដ្ឋានចំណេះដឹង…' },
  kb_found:    { en: 'Found in {{n}} sections', km: 'រកឃើញក្នុង {{n}} ផ្នែក' },
  kb_found1:   { en: 'Found in 1 section', km: 'រកឃើញក្នុង ១ ផ្នែក' },
  kb_none:     { en: 'No results for «{{q}}». Try another word.', km: 'គ្មានលទ្ធផលសម្រាប់ «{{q}}»។ សូមសាកពាក្យផ្សេង។' },
  kb_help:     { en: 'Open the guide for this page', km: 'បើកមគ្គុទ្ទេសក៍សម្រាប់ទំព័រនេះ' },
  kb_s_intro:  { en: 'System introduction', km: 'ណែនាំប្រព័ន្ធ' },
  kb_s_nav:    { en: 'How to navigate', km: 'របៀបប្រើ' },
  kb_s_roles:  { en: 'Roles and what each one does', km: 'តួនាទី និងការងារ' },
  kb_s_month:  { en: 'One month in ELMS', km: 'មួយខែក្នុង ELMS' },
  kb_s_gen:    { en: 'Generation', km: 'ផលិតកម្ម' },
  kb_s_trn:    { en: 'Transmission', km: 'បញ្ជូន' },
  kb_s_dst:    { en: 'Distribution', km: 'ចែកចាយ' },
  kb_s_formulas: { en: 'Calculation formulas', km: 'រូបមន្តគណនា' },
  kb_s_status: { en: 'Data status and colours', km: 'ស្ថានភាពទិន្នន័យ និងពណ៌' },
  kb_s_settings: { en: 'Settings guide', km: 'ការកំណត់' },
  kb_s_glossary: { en: 'Glossary', km: 'វាក្យសព្ទ' },
  kb_s_faq:    { en: 'FAQ', km: 'សំណួរញឹកញាប់' },
});

const KnowledgeScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  const n0 = v => UI.num(v, 0), n2 = v => UI.num(v, 2);
  const mwh = v => UI.mwh(v, 2) + ' MWh';
  let _active = 'intro', _q = '';

  const ICO = {
    book: 'knowledge', nav: 'dashboard', users: 'users', clock: 'clock', gen: 'generation', trn: 'substation',
    dst: 'feeder', formula: 'function', color: 'layers', settings: 'settings', glossary: 'clipboard', faq: 'question',
  };
  const QUESTION = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
  const ico = k => k === 'question' ? QUESTION : k === 'function' || k === 'clock' ? UI.icon(k) : (Sidebar.ICONS[k] || UI.icon(k));

  const SECTIONS = [
    ['intro', 'book'], ['nav', 'nav'], ['roles', 'users'], ['month', 'clock'], ['gen', 'gen'], ['trn', 'trn'], ['dst', 'dst'],
    ['formulas', 'formula'], ['status', 'color'], ['settings', 'settings'], ['glossary', 'glossary'], ['faq', 'faq'],
  ];

  /* ── small builders (sample kb-* classes) ── */
  const h3 = t => `<h3 class="kb-h3">${t}</h3>`;
  const h4 = t => `<h4 class="kb-h4">${t}</h4>`;
  const p = t => `<p>${t}</p>`;
  const tip = t => `<div class="kb-tip">${t}</div>`;
  const table = (head, rows) => `<div class="kb-table-wrap"><table class="kb-table"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const steps = list => `<div class="kb-step-list">${list.map((s, i) => `<div class="kb-step"><span>${i + 1}</span><div>${s}</div></div>`).join('')}</div>`;
  const plain = (t, b) => `<div class="kb-plain-card"><strong>${t}</strong>${p(b)}</div>`;
  const row = cards => `<div class="kb-card-row${cards.length === 3 ? ' kb-card-row-3' : ''}">${cards.join('')}</div>`;
  const formula = (t, eq, d, ex) => `<div class="kb-formula-block"><div class="kb-formula-title">${t}</div><div class="kb-formula-equation">${eq}</div>${d ? `<p class="kb-formula-desc">${d}</p>` : ''}${ex ? `<div class="kb-formula-example">${ex}</div>` : ''}</div>`;
  const where = (who, page) => `<div class="muted-sm" style="margin-top:4px;">${L('អ្នកធ្វើ', 'Who')}: <strong>${who}</strong> · ${L('ទំព័រ', 'Page')}: ${page}</div>`;
  const dept = d => UI.deptLabel(d);
  /* in a department view, shared sections keep only that department's items */
  const only = (tags, h) => (!_dept || _dept === 'all' || tags.split(' ').includes(_dept)) ? h : '';
  const page = (...k) => k.map(x => i18n.t(x)).join(' › ');

  /* ═══ Sections ═══════════════════════════════════════ */
  const CONTENT = {
    intro() {
      const m = DataService.getMonth(), b = DataService.balance(m);
      return `
        <div class="kb-intro-banner">
          <div class="kb-intro-icon">${UI.icon('zap')}</div>
          <div><strong>${L('ELMS៖ ការគ្រប់គ្រង Loss ថាមពល ជាម៉ូឌុលមួយរបស់ OMMD', 'ELMS: Energy Loss Management, a module of OMMD')}</strong>
          ${p(L('ELMS តាមដានថាមពលពីរោងចក្រដល់អតិថិជន ក្នុងតុល្យភាពប្រចាំខែតែមួយ។ នាយកដ្ឋាននីមួយៗបញ្ចូលផ្នែករបស់ខ្លួន ហើយថ្នាក់ដឹកនាំឃើញ Loss ទាំង ៥ កម្រិត។',
            'ELMS follows energy from the plant to the customer in one monthly balance. Each department enters its own part, and management sees the loss at all five levels.'))}</div>
        </div>` +
        row([
          `<div class="kb-info-card kb-amber"><div class="kb-info-card-title">${UI.icon('zap')} ${L('Loss បច្ចេកទេស (TL)', 'Technical loss (TL)')}</div>${p(L('ថាមពលបាត់ជាកំដៅក្នុងខ្សែ ត្រង់ស្វូ និង Busbar។ មិនអាចលុបបាត់ទាំងស្រុងបាន តែអាចកាត់បន្ថយបាន។', 'Energy lost as heat in lines, transformers and busbars. It cannot be removed completely, but it can be reduced.'))}</div>`,
          `<div class="kb-info-card kb-red"><div class="kb-info-card-title">${UI.icon('alert-triangle')} ${L('Loss មិនមែនបច្ចេកទេស (NTL)', 'Non-technical loss (NTL)')}</div>${p(L('ថាមពលប្រើ តែមិនបានវាស់ ឬមិនបានចេញវិក្កយបត្រ៖ នាឡិកាស្ទង់ខុស ការភ្ជាប់ខុសច្បាប់ កំហុស Billing ឬថ្ងៃស្រង់ទិន្នន័យខុសគ្នា។', 'Energy used but not measured or billed: faulty meters, illegal connections, billing errors or different cut-off dates.'))}</div>`,
        ]) +
        h3(L('ថាមពល ៥ កម្រិត', 'The five levels')) +
        table([L('កម្រិត', 'Level'), L('ពី → ទៅ', 'From → to'), L('នាយកដ្ឋាន', 'Owner'), L('ទិន្នន័យ', 'Data used'), UI.monthLabel(m)], [
          ['L1', L('A → B · ខ្សែបញ្ជូន', 'A → B · lines'), dept('trn'), L('នាឡិកាស្ទង់រោងចក្រ និងនាឡិកាស្ទង់ខ្សែនៅ GS (HES)', 'Plant meters and GS line meters (HES)'), n2(b.l1.pct) + '% · ' + mwh(b.l1.kwh)],
          ['L2', L('B → C, D, E · ក្នុង GS', 'B → C, D, E · inside the GS'), dept('trn'), L('ត្រង់ស្វូ Busbar អតិថិជនធំ C, D និង Feeder 22 kV', 'Transformers, busbars, large customers C, D and 22 kV feeders'), n2(b.l2.pct) + '% · ' + mwh(b.l2.kwh)],
          ['L3–L5', L('E → កាប៊ីន / ត្រង់ស្វូ → អតិថិជន', 'E → cabin / transformer → customers'), dept('dst'), L('EDC CHECK តាមគូ Feeder និងថាមពលប្រើប្រាស់ពី Billing', 'EDC CHECK by feeder pair and consumption from billing'), b.dst.pct === null ? i18n.t('no_data') : n2(b.dst.pct) + '% · ' + mwh(b.dst.kwh)],
        ]) +
        tip(L(`A ជាថាមពលដែលផលិតកម្មប្រគល់ (${mwh(b.aTrn)} ទៅកម្រិត ១ និង ${mwh(b.direct)} ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV ក្នុង${UI.monthLabel(m)})។ ផលិតកម្មមិនគណនា Loss ទេ។`,
          `A is the energy Generation hands over (${mwh(b.aTrn)} to level 1 and ${mwh(b.direct)} direct supply 22/35 kV in ${UI.monthLabel(m)}). Generation does not calculate loss.`));
    },

    nav() {
      const groups = Sidebar.NAV.map(g => `<strong>${i18n.t(g.group)}</strong>: ${g.items.map(i => i18n.t(i.label)).join(', ')}`);
      return p(L('ម៉ឺនុយខាងឆ្វេងរៀបតាមក្រុម។ អ្នកប្រើឃើញតែម៉ឺនុយដែលតួនាទីរបស់ខ្លួនអាចបើកបាន។', 'The menu on the left is grouped. Each user sees only the items their role can open.')) +
        `<ul class="kb-list">${groups.map(g => `<li>${g}</li>`).join('')}</ul>` +
        h3(L('របារតម្រង', 'Filter bar')) +
        row([
          plain(L('ស្វែងរក', 'Search'), L('ប្រអប់ស្វែងរកនៅខាងឆ្វេង ត្រងគ្រប់តារាង និងបញ្ជីលើទំព័រ។ «-» ធម្មតា ត្រូវនឹង «‑» ក្នុងកូដ ហើយឈ្មោះខ្មែរ ត្រូវនឹងឈ្មោះអង់គ្លេស។', 'The search box on the left filters every table and list on the page. A normal "-" matches the "‑" in codes, and Khmer names match English names.')),
          plain(L('រយៈពេល', 'Period'), L('ខែចុងក្រោយ · ខែមុន · ពីដើមឆ្នាំ · ជ្រើសខែ។ ELMS គណនាប្រចាំខែ ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០។', 'Latest month · Last month · YTD · Custom. ELMS works per month, cut-off 24:00 at month end.')),
          plain(L('ទំព័ររង និងនាំចេញ', 'Views and export'), L('ប៊ូតុងតម្រៀប ប្តូរទំព័ររងនៃម៉ឺនុយដដែល។ នាំចេញ CSV, Excel ឬ PDF យកតែជួរដែលបានត្រង។', 'The segmented buttons switch the views of one menu item. Export CSV, Excel or PDF takes only the filtered rows.')),
        ]) +
        h3(L('ផ្នែកខាងលើ', 'Top bar')) +
        `<ul class="kb-list">
          <li>${L('ភាសា ខ្មែរ / English និងពន្លឺ / ងងឹត', 'Language Khmer / English and light / dark theme')}</li>
          <li>${L('កណ្តឹង៖ ការជូនដំណឹងមិនទាន់បិទ ដែលអ្នកមានសិទ្ធិមើល', 'Bell: open alerts you are allowed to see')}</li>
          <li>${L('«ត្រូវយកចិត្តទុកដាក់»៖ ធាតុលើសកម្រិតក្នុងខែ នៅខាងស្តាំជួរចំណាត់ថ្នាក់', '"Requires attention": items over the threshold this month, to the right of the ranking')}</li>
          <li>${L('ចុចលើជួរ ឬកាត បើកផ្ទាំងលម្អិត', 'Click a row or a card to open its detail window')}</li>
        </ul>`;
    },

    roles() {
      const RT = SetupData.RIGHTS;
      const MN = { gen: 'kb_s_gen', trn: 'kb_s_trn', dst: 'kb_s_dst', meter: 'nv_meter', bill: 'nv_bill', setup: 'nv_config', bal: 'nv_levels' };
      const ms = list => list.length ? list.map(x => i18n.t(MN[x] || x)).join(', ') : '—';
      const rows = ['admin', 'manager', 'generation', 'operator', 'distribution', 'viewer'].map(login => {
        const u = SetupData.users().find(x => x.login === login);
        if (!u) return null;
        const r = SetupData.roles().find(x => x.role === u.role) || {};
        const seen = Access.withUser(u, () => Sidebar.NAV.flatMap(g => g.items).filter(it => it.routes.some(Access.canRoute)).map(it => i18n.t(it.label)));
        const all = Object.keys(MN);
        const enter = u.admin ? all : r.enter ? (RT.enter[u.role] || []) : [];
        return [`<strong>${login}</strong><div class="muted-sm">${UI.esc(u.name)} · ${i18n.t(u.role)}${u.unit && u.unit !== 'HQ' ? ' · ' + u.unit : ''}</div>`,
          `<span class="muted-sm">${seen.join(', ')}</span>`, ms(enter)];
      }).filter(Boolean);
      return p(L('សិទ្ធិមកពី ការកំណត់ › អ្នកប្រើ និងតួនាទី ហើយអនុវត្តភ្លាមលើម៉ឺនុយ និងប៊ូតុងកែប្រែ។', 'Rights come from Configuration › Users & roles and apply at once to the menus and the edit buttons.')) +
        table([L('គណនី', 'Account'), L('ម៉ឺនុយដែលឃើញ', 'Menus seen'), L('បញ្ចូលបាន', 'Can enter')], rows) +
        tip(L('ពាក្យសម្ងាត់សាកល្បង edc1234 សម្រាប់គ្រប់គណនី។ viewer ឃើញតែខេត្តរបស់ខ្លួន (សៀមរាប)។', 'The demo password is edc1234 for every account. viewer sees only its own province (Siem Reap).'));
    },

    month() {
      return steps([
        `<strong>${L('Load profile ពី HES ចូល', 'HES load profile comes in')}</strong> — ${L('នាឡិកាស្ទង់ដែលភ្ជាប់ HES បញ្ជូនទិន្នន័យដោយស្វ័យប្រវត្តិ។', 'Meters on HES send their data automatically.')}${where('OMMD', page('nv_meter', 'pg_meter_hes'))}`,
        `<strong>${L('បញ្ចូលអំណាននាឡិកាស្ទង់ Offline នៅចុងខែ ២៤:០០', 'Offline readings entered at month end 24:00')}</strong> — ${L('អំណាននាឡិកាស្ទង់ Offline នៃរោងចក្រ និង GS បញ្ចូលនៅ ទិន្នន័យនាឡិកាស្ទង់ › បញ្ចូលដោយដៃ នៅចុងខែ ២៤:០០ (បញ្ចូលអំណាន ឬនាំចូលឯកសារ)។ EDC CHECK ស្រង់ដោយដៃ ឬ Handheld។', 'Offline readings of plants and GS are entered in Meter Data › Manual at month end 24:00 (Enter readings or Import file). EDC CHECK is read by hand or Handheld.')}${where(dept('gen') + ', ' + dept('trn') + ', ' + dept('dst'), page('nv_meter', 'pg_meter_manual'))}`,
        `<strong>${L('Billing ស្វ័យប្រវត្តិ ចុងខែ', 'Automatic billing at month end')}</strong> — ${L('អំណានអតិថិជននៅចុងខែ ២៤:០០ សម្រាប់ Loss កាប៊ីន។', 'Customer readings at month end 24:00 for cabin loss.')}${where('Oone Billing', page('nv_bill', 'pg_bill_upload'))}`,
        `<strong>${L('ផលិតកម្ម ពិនិត្យ Main/Backup ដកថាមពលតេស្ត ហើយ A ប្រគល់ទៅកម្រិត L1 ដោយស្វ័យប្រវត្តិ', 'Generation checks Main/Backup, takes out test energy, and A goes to level L1 by itself')}</strong>${where(dept('gen'), page('kb_s_gen') + ' › ' + i18n.t('pg_gen_out'))}`,
        `<strong>${L('បញ្ជូន គណនា Loss ខ្សែ ត្រង់ស្វូ និង Busbar ហើយពិនិត្យតុល្យភាពមិនធម្មតា', 'Transmission computes line, transformer and busbar loss and checks abnormal balances')}</strong>${where(dept('trn'), page('nv_trn'))}`,
        `<strong>${L('ចែកចាយ Upload ថាមពលប្រើប្រាស់ប្រចាំខែ · Loss Feeder កាប៊ីន និងត្រង់ស្វូ ជាមួយស្ថានភាពទិន្នន័យ', 'Distribution uploads monthly consumption; feeder, cabin and transformer loss with data status')}</strong>${where(dept('dst'), page('nv_bill') + ' · ' + page('nv_feeder') + ' · ' + page('nv_cabin'))}`,
        `<strong>${L('ការជូនដំណឹងទៅខេត្ត · ថ្នាក់ដឹកនាំមើល ៥ កម្រិត', 'Alerts go to provinces; management sees the five levels')}</strong>${where(L('អង្គភាពខេត្ត · ថ្នាក់ដឹកនាំ', 'Provincial units · Management'), page('nv_alerts') + ' · ' + page('nav_dashboard'))}`,
      ]);
    },

    gen() {
      const T = DataService.GEN_TOTALS;
      const mb = SetupData.thresholds().find(t => t.key === 'gen_mb');
      const offline = DataService.PLANTS.filter(x => x.offline).map(x => x.code).join(', ');
      return tip(L('នាយកដ្ឋានផលិតកម្មមិនគណនា Loss ទេ។ ថាមពលចេញ A ប្រគល់ទៅកម្រិត ១ ដោយស្វ័យប្រវត្តិ ពេលទិន្នន័យគ្រប់។', 'The Generation Dept does not calculate loss. Energy out A goes to level 1 by itself once the data is in.')) +
        h3(i18n.t('sg_gen_plants')) + p(L(`រោងចក្រ និងនាឡិកាស្ទង់ ${n0(T.meters)}៖ គូ Main និង Backup មេគុណ (CT × VT) និង Rollover ពេល Register ត្រឡប់ទៅ 0។`, `Plants and their ${n0(T.meters)} meters: Main and Backup pairs, the multiplier (CT × VT) and rollover when a register returns to 0.`)) +
        h3(i18n.t('sg_gen_mb')) + p(L(`Main និង Backup ត្រូវវាស់ដូចគ្នា។ ពេលខុសគ្នាលើស ${mb.pct}% ប្រព័ន្ធលើកការជូនដំណឹង។ ចុច «ទទួលស្គាល់» ហើយវាយមូលហេតុ។`, `Main and Backup must measure the same. When they differ by more than ${mb.pct}% an alert is raised. Click “Acknowledge” and type the reason.`)) +
        h3(i18n.t('sg_gen_test')) + p(L('ថាមពលពេលតេស្ត និងមុនថ្ងៃ COD ត្រូវដកចេញពីថាមពលចេញ A។', 'Energy during tests and before the COD date is taken out of energy out A.')) +
        h3(i18n.t('sg_gen_out')) + p(L('ថាមពលចេញតាមរូបមន្តរោងចក្រ (Export − Import − Auxiliary − Wheeling)។ «ពិនិត្យនៅ GS» ធៀបថាមពលចេញ និងថាមពលទទួលនៅចំណុចភ្ជាប់ GS។ ថ្ងៃអំណានរោងចក្របង្ហាញក្បែរថ្ងៃដាច់ខែ។', 'Energy out by the plant formula (Export − Import − Auxiliary − Wheeling). "Check at GS" compares energy out with the energy received at the GS connection point. Each plant\'s reading date shows next to the month-end cut-off.')) +
        h3(L('រោងចក្រគ្មានបណ្តាញ', 'Plants with no network')) + p(L(`រោងចក្រដែលនាឡិកាស្ទង់មិនភ្ជាប់ HES (${offline}) បញ្ចូលអំណាននៅ ទិន្នន័យនាឡិកាស្ទង់ › បញ្ចូលដោយដៃ។`, `Plants whose meters are not on HES (${offline}) are entered in Meter Data › Manual.`))
    },

    trn() {
      const m = DataService.getMonth(), b = DataService.balance(m);
      return p(L('Loss បញ្ជូនមាន ៣ ផ្នែក៖ ខ្សែ (L1) ត្រង់ស្វូ និង Busbar ក្នុង GS (L2)។', 'Transmission loss has three parts: lines (L1), and transformers and busbars inside the GS (L2).')) +
        row([
          plain(L('ខ្សែ', 'Lines'), L(`(ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ · ${UI.monthLabel(m)}៖ L1 = ${n2(b.l1.pct)}%`, `(sending − receiving) ÷ sending · ${UI.monthLabel(m)}: L1 = ${n2(b.l1.pct)}%`)),
          plain(L('ត្រង់ស្វូ', 'Transformers'), L('(TR Import − TR Incoming) ÷ TR Import', '(TR Import − TR Incoming) ÷ TR Import')),
          plain('Busbar', L(`(ΣImport − ΣExport) ÷ ΣImport · L2 = ${n2(b.l2.pct)}%`, `(ΣImport − ΣExport) ÷ ΣImport · L2 = ${n2(b.l2.pct)}%`)),
        ]) +
        `<ul class="kb-list">
          <li>${L('ការផ្លាស់ប្តូរបណ្តាញក្នុងខែ (ខ្សែថ្មី T‑Connection ត្រង់ស្វូចល័ត) បែងចែកខែ ហើយរយៈពេលនីមួយៗប្រើរូបមន្តរបស់ខ្លួន។', 'A network change during the month (new line, T‑Connection, mobile transformer) splits the month, and each period uses its own formula.')}</li>
          <li>${L('Load profile ដដែលផ្តល់ ២ រយៈពេល៖ ថ្ងៃទី ២៧ សម្រាប់ Billing អតិថិជន C និង D និងចុងខែ ២៤:០០ សម្រាប់ Loss។', 'The same load profile gives two periods: day 27 for billing large customers, and month end 24:00 for loss.')}</li>
          <li>${L('ថាមពលព្រះអាទិត្យ 22 kV ដែលហូរបញ្ច្រាស ចាត់ទុកជាប្រភពថាមពលចូល។', '22 kV solar reverse flow counts as a source of energy in.')}</li>
          <li>${L('SLD បង្ហាញខ្សែ និងចំណុចវាស់របស់ GS នីមួយៗ។', 'The SLD shows the lines and metering points of each GS.')}</li>
          <li>${L(`របាយការណ៍ Loss៖ សរុប និងតាម GS។ បញ្ជូនប្រគល់ B (${mwh(b.B)}) និង E (${mwh(b.E)}) ទៅចែកចាយ។`, `Loss Reports: consolidated and per substation. Transmission hands over B (${mwh(b.B)}) and E (${mwh(b.E)}) to Distribution.`)}</li>
        </ul>`;
    },

    dst() {
      const T = DstData.THRESHOLD;
      return h3(L('ប្រភពទិន្នន័យ', 'Data sources')) +
        `<ul class="kb-list">
          <li>${L('លិខិត LBP ប្រចាំខែ៖ ថាមពលចែកចាយ ថាមពលលក់ និង % បាត់បង់តាមអង្គភាព ធៀបផែនការឆ្នាំ។', 'Monthly LBP letter: energy dispatched, sold and loss % by unit against the yearly plan.')}</li>
          <li>${L('របាយការណ៍ Loss កាប៊ីនប្រចាំខែរបស់ EDC-ICT (Bill ធៀប EDC Check)។ Loss ចែកចាយ គិតពីត្រង់ស្វូចុះក្រោម។', 'The monthly cabin-loss report of EDC-ICT (Bill vs EDC Check). Distribution loss is counted from the transformer down.')}</li>
          <li>${L('លិខិតស្នើពិនិត្យកាប៊ីន (ឧ. លិខិត ១៤៤២ កំពង់ចាម) និងប្រវត្តិអតិថិជនតាំងពីឆ្នាំ ២០២៤។', 'Cabin inspection letters (e.g. letter 1442, Kampong Cham) and customer history since 2024.')}</li>
        </ul>` +
        h3(L('Loss កាប៊ីន', 'Cabin loss')) +
        p(L('គណនាតែពេល EDC Check និង Billing គ្របរយៈពេលដូចគ្នា។ បើមិនដូចគ្នា Loss មិនគណនា ហើយបង្ហាញ «គ្មានទិន្នន័យ»។', 'Calculated only when EDC Check and billing cover the same period. Otherwise the loss is not calculated and shows «No data».')) +
        h3(L('ការជូនដំណឹង និង TL / NTL', 'Alerts and TL / NTL')) +
        `<ul class="kb-list">
          <li>${L(`កាប៊ីនលើស ${T.pct}% និង ${n0(T.kwh)} kWh លើកការជូនដំណឹង តម្រៀបតាម kWh ហើយផ្ញើទៅខេត្ត។ kWh អប្បបរមា ការពារការជូនដំណឹងខុសចំពោះអតិថិជនប្រើភ្លើងតិច។`, `A cabin above ${T.pct}% and ${n0(T.kwh)} kWh raises an alert, ranked by kWh and sent to the province. The minimum kWh avoids false alarms on low-use customers.`)}</li>
          <li>${L('TL និង NTL បែងចែកដោយការចុះពិនិត្យ (កំណត់ហេតុ ១៩-១១-២០២៦)។', 'TL and NTL are separated by site inspection (minutes 19-11-2026).')}</li>
          <li>${L(`និន្នាការ៖ Loss តាមខេត្ត ធៀបផែនការ (EDC ${SetupData.plans().edc.toFixed(2)}%)។ ខែអវិជ្ជមាន មិនចូលនិន្នាការ និងចំណាត់ថ្នាក់។`, `Trend: loss by province against plan (EDC ${SetupData.plans().edc.toFixed(2)}%). Negative months are left out of the trend and ranking.`)}</li>
        </ul>`;
    },

    formulas() {
      const m = DataService.getMonth(), b = DataService.balance(m), mL = UI.monthLabel(m);
      const r = SetupData.manualRows(m).find(x => !x.waiting);
      const fx = DataService.FORMULAS.find(f => f.plant === 'HPLSS2' && f.state === 'formula_current');
      const mb = DataService.mainBackup(m).find(x => x.main !== null);
      const ln = TrnData.lineLoss(m).find(x => !x.agg && x.pct !== null);
      const t = BalanceScreen.tlntl(m).dst;
      const ex = s => `${L('គំរូគណនា', 'Example')} ${mL}: ${s}`;
      return p(L('រូបមន្តកំណត់ និងមានកំណែ នៅ ការកំណត់ › រូបមន្ត។ គំរូគណនាខាងក្រោមប្រើតួលេខខែដែលបានជ្រើស។', 'Formulas are set and versioned in System Configuration › Formulas. The examples below use the figures of the selected month.')) +
        only('dst', r ? formula(L('ថាមពលពី Register', 'Energy from a register'), L('ថាមពល = (អំណានថ្មី − អំណានមុន) × មេគុណ', 'Energy = (new − previous) × multiplier'), L('សម្រាប់នាឡិកាស្ទង់បញ្ចូលដោយដៃ ឬ Handheld។', 'For meters entered by hand or by Handheld.'),
          ex(`${r.node} · (${n2(r.cur)} − ${n2(r.prev)}) × ${n0(r.mult)} = <strong>${n0(r.kwh)} kWh</strong>`)) : '') +
        only('gen', formula('HPLSS2', 'E = ' + fx.expr, L('អនុវត្តចាប់ពីវិក្កយបត្រខែកញ្ញា ឆ្នាំ២០២១', 'Effective from the September 2021 invoice'), fx.ref)) +
        only('gen', mb ? formula(L('ភាពខុសគ្នា Main/Backup', 'Main/Backup difference'), L('ខុសគ្នា % = (Main − Backup) ÷ Main × 100', 'Difference % = (Main − Backup) ÷ Main × 100'), L(`លើស ${SetupData.thresholds().find(x => x.key === 'gen_mb').pct}% លើកការជូនដំណឹង។`, `Above ${SetupData.thresholds().find(x => x.key === 'gen_mb').pct}% raises an alert.`),
          ex(`${mb.plant} ${mb.pair} · (${n0(mb.main)} − ${n0(mb.backup)}) ÷ ${n0(mb.main)} × 100 = <strong>${n2(mb.diff)}%</strong>`)) : '') +
        only('trn', formula('L1 %', 'L1 % = L1 ÷ A (230/115 kV) × 100', L('Loss ខ្សែបញ្ជូន ធៀបថាមពលចូលបណ្តាញបញ្ជូន។', 'Line loss against the energy into transmission.'),
          ex(`${mwh(b.l1.kwh)} ÷ ${mwh(b.aTrn)} × 100 = <strong>${n2(b.l1.pct)}%</strong>`))) +
        only('trn', formula('L2', 'L2 = B − (C + D + E)', L('Loss ក្នុង GS៖ ថាមពលចូល GS ដកថាមពលចេញទៅអតិថិជនធំ C, D និង Feeder E។', 'Loss inside the GS: energy into the GS less the energy out to large customers C, D and feeders E.'),
          ex(`${mwh(b.B)} − (${mwh(b.CD)} + ${mwh(b.E)}) = <strong>${mwh(b.l2.kwh)}</strong> · ${n2(b.l2.pct)}%`))) +
        only('trn', formula(L('Loss ខ្សែ', 'Line loss'), L('Loss ខ្សែ % = (ថាមពលផ្ញើ − ថាមពលទទួល) ÷ ថាមពលផ្ញើ × 100', 'Line loss % = (sending − receiving) ÷ sending × 100'), '',
          ex(`Line ${ln.id} ${ln.from} → ${ln.to} · (${n0(ln.send)} − ${n0(ln.recv)}) ÷ ${n0(ln.send)} × 100 = <strong>${n2(ln.pct)}%</strong>`))) +
        /* the Transmission Department's concept (documents «Concept of Energy Loss Calculation» and «Present GS Loss») */
        (() => {
          if (typeof TrnForms === 'undefined' || !DataService.hasSampleMonth(m)) return '';
          const g = TrnData.gsLoss(m), hv = g.find(r => Number.isFinite(r.bus230)), gs = g.find(r => /22/.test((TrnData.GS.find(x => x.code === r.code) || {}).kv || '')) || g[0];
          const lp = TrnForms.lossParts(m), pc = (a, b2) => n2(a / b2 * 100);
          const trIn = gs.eIn - (gs.bus230 || 0), inc = trIn - gs.tr, out = inc - gs.mv;
          const ev = TrnForms.BORDER.find(x => x.key === 'evn');
          return only('trn', formula(L('Loss Bus Bar 230/115 kV', 'Busbar loss 230/115 kV'), '% Busbar Loss = [Σ Busbar Import − Σ Busbar Export] ÷ Σ Busbar Import × 100',
              L('ថាមពលចូល Bus Bar ពីខ្សែ និងប្រភព ធៀបនឹងថាមពលចេញទៅខ្សែ និងត្រង់ស្វូ។', 'Energy into the busbar from lines and sources against the energy out to lines and transformers.'),
              hv ? ex(`${hv.code} · (${n0(hv.eIn)} − ${n0(hv.eIn - hv.bus230)}) ÷ ${n0(hv.eIn)} × 100 = <strong>${pc(hv.bus230, hv.eIn)}%</strong>`) : '')) +
            only('trn', formula(L('Loss ត្រង់ស្វូ', 'Transformer loss'), '% TR Loss = [Σ TR Import − Σ TR Incoming] ÷ Σ TR Import × 100',
              L('ត្រង់ស្វូ 230/115/22, 230/22 និង 115/22 kV៖ ថាមពលខាង HV ធៀបនឹងទូ Incoming 22 kV។', 'Transformers 230/115/22, 230/22 and 115/22 kV: HV-side energy against the 22 kV incoming panels.'),
              ex(`${gs.code} · (${n0(trIn)} − ${n0(inc)}) ÷ ${n0(trIn)} × 100 = <strong>${pc(gs.tr, trIn)}%</strong>`))) +
            only('trn', formula(L('Loss Bus Bar MV ក្នុង GS', 'MV busbar loss in the GS'), '% MV Loss = [Σ TR Incoming + Σ Import 22kV − Σ Outgoing (Feeder + Aux)] ÷ [Σ TR Incoming + Σ Import 22kV] × 100',
              L('Import 22kV = ថាមពលរោងចក្រដែលចូលតាមទ្វារចរន្ត 22 kV។ Outgoing រួមទាំង Auxiliary។', 'Import 22kV = plant energy coming in at 22 kV bays. Outgoing includes the auxiliary use.'),
              ex(`${gs.code} · (${n0(inc)} − ${n0(out)}) ÷ ${n0(inc)} × 100 = <strong>${pc(gs.mv, inc)}%</strong>`))) +
            only('trn', formula(L('Loss សរុបក្នុងប្រព័ន្ធបញ្ជូន', 'Total transmission system loss'), 'Total Loss ≈ Line Loss + TR Loss + 22kV Loss + Loss 22kV Import',
              L('ដូចលិខិតជូនប្រចាំខែ៖ ពីប្រភពផលិត មកដល់ទ្វារចរន្តចេញ ២២ គីឡូវ៉ុល។ ភាគរយធៀបនឹងថាមពលបញ្ជូនសរុប A។', 'As the monthly cover letter: from the sources to the 22 kV outgoing bays. Percentages against the energy sent A.'),
              lp.A ? ex(`${mwh(lp.l1)} + ${mwh(lp.tr)} + ${mwh(lp.mv)} + ${mwh(lp.imp22)} = <strong>${mwh(lp.l1 + lp.tr + lp.mv + lp.imp22)}</strong> · ${pc(lp.l1 + lp.tr + lp.mv + lp.imp22, lp.A)}%`) : '')) +
            only('trn', formula(L('Loss ខ្សែព្រំដែន', 'Border line loss'), 'Loss to Border = (ER sending − ER receiving) × Z(Ω) to the interconnection point ÷ Z(Ω) total',
              L('បែងចែក Loss ខ្សែនាំចូល រវាងប្រទេសដៃគូ និងកម្ពុជា នៅចំណុចព្រំដែន តាម impedance។', 'Shares an import line’s loss between the partner country and Cambodia at the border, by impedance.'),
              ex(`Chau Doc → Takeo 220kV · Z = 1.89623 ÷ 5.809015 = <strong>${n2(ev.z * 100)}%</strong> ${L('នៃ Loss ខ្សែ នៅខាងវៀតណាម', 'of the line loss is on the Vietnam side')}`)));
        })() +
        (() => { const lm = DstLbp.clamp(m), e = DstLbp.month('edc', +lm.slice(0, 4), +lm.slice(5, 7) - 1);
          return only('dst', e ? formula(L('Loss តាមអង្គភាព (LBP)', 'Loss by unit (LBP)'), L('Loss % = (ថាមពលចែកចាយ − ថាមពលលក់) ÷ ថាមពលចែកចាយ × 100', 'Loss % = (energy dispatched − energy sold) ÷ energy dispatched × 100'), L('លិខិត LBP ប្រចាំខែរបស់ការិយាល័យគ្រប់គ្រងការបាត់បង់។', 'The monthly LBP letter of the Loss Management Office.'),
            `${L('គំរូគណនា', 'Example')} EDC ${UI.monthLabel(lm)}: (${n0(e.d)} − ${n0(e.s)}) ÷ ${n0(e.d)} × 100 = <strong>${n2(e.pct)}%</strong>`) : ''); })() +
        (() => { const k = DstData.LETTER_1442.find(x => x.cabin === 'S155');
          return only('dst', k ? formula(L('Loss កាប៊ីន', 'Cabin loss'), L('Loss % = (ថាមពល EDC Check − ថាមពលលក់) ÷ ថាមពល EDC Check × 100', 'Loss % = (EDC Check energy − sales) ÷ EDC Check energy × 100'), L('ពីរបាយការណ៍ Loss កាប៊ីនប្រចាំខែរបស់ EDC-ICT · តែពេលរយៈពេលដូចគ្នា។', 'From the monthly cabin-loss report of EDC-ICT · only when the periods match.'),
            `${L('ពីលិខិត ១៤៤២ (សីហា ២០២៦)', 'From letter 1442 (August 2026)')}: ${k.cabin} · Loss ${n0(k.kwh)} kWh = <strong>${n2(k.pct)}%</strong>`) : ''); })() +
        only('', b.dst.kwh !== null ? formula(L('Loss សរុប', 'Total loss'), L('Loss សរុប = (L1 + L2 + L3–L5) ÷ (A + ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV)', 'Total loss = (L1 + L2 + L3–L5) ÷ (A + direct supply 22/35 kV)'),
          L('ចែកនឹងថាមពលចេញពីរោងចក្រទាំងអស់៖ A ប្រគល់ទៅកម្រិត ១ បូកផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV។', 'Divided by the energy out of all plants: A handed to level 1 plus direct supply 22/35 kV.'),
          ex(`(${UI.mwh(b.l1.kwh, 2)} + ${UI.mwh(b.l2.kwh, 2)} + ${UI.mwh(b.dst.kwh, 2)}) MWh ÷ (${UI.mwh(b.aTrn, 2)} + ${UI.mwh(b.direct, 2)}) MWh = <strong>${n2((b.trn.kwh + b.dst.kwh) / (b.aTrn + b.direct) * 100)}%</strong>`)) : '') +
        only('dst', t.tl !== null ? formula(L('ការប៉ាន់ស្មាន TL / NTL', 'TL / NTL estimate'), L('NTL = Loss − TL (TL ប៉ាន់ស្មានពីទិន្នន័យខ្សែ និងត្រង់ស្វូ)', 'NTL = loss − TL (TL estimated from line and transformer data)'), L('ជាការប៉ាន់ស្មាន ស្ថានភាព «ប៉ាន់ស្មាន»។', 'An estimate, shown with the status "Estimated".'),
          ex(`L3–L5 ${mwh(t.total)} − TL ${mwh(t.tl)} (${n2(t.tl / t.base * 100)}%) = <strong>NTL ${mwh(t.ntl)}</strong> (${n2(t.ntl / t.base * 100)}%)`)) : '');
    },

    status() {
      const th = SetupData.thresholds();
      const sw = (cls, color, t, d) => `<div class="kb-color-row"><div class="kb-color-swatch ${cls}" ${color ? `style="background:${color}"` : ''}></div><div><strong>${t}</strong>${p(d)}</div></div>`;
      const rows = th.filter(t => (t.pct !== undefined || t.days !== undefined || t.key.endsWith('neg')) && only(t.dept, 1) && (t.key !== 'dst_fd' || Access.isAdmin())).map(t => [UI.deptLabel(t.dept), i18n.t(t.alert),
        t.pct !== undefined ? `${t.pct}%` + (t.kwh !== undefined ? ` · ${n0(t.kwh)} kWh` : '') : t.days !== undefined ? L(`${t.days} ថ្ងៃ`, `${t.days} days`) : L('តម្លៃ < 0', 'value < 0'), i18n.t(t.to), t.since]);
      return h3(L('ស្ថានភាពទិន្នន័យ', 'Data status')) +
        `<div class="kb-color-guide">
          ${sw('', 'var(--c-success)', i18n.t('st_measured'), L('វាស់ដោយនាឡិកាស្ទង់ តាម HES។', 'Measured by a meter on HES.'))}
          ${sw('', 'var(--c-warning)', i18n.t('st_estimated'), L('ប៉ាន់ស្មានដោយប្រព័ន្ធ ត្រូវពិនិត្យ។', 'Estimated by the system; to be checked.'))}
          ${sw('', 'var(--c-info)', i18n.t('st_manual'), L('បញ្ចូលដោយដៃ ឬ Handheld មានឈ្មោះ និងពេល។', 'Entered by hand or Handheld, with who and when.'))}
          ${sw('', 'var(--c-error)', i18n.t('st_missing'), L('គ្មានទិន្នន័យ · មិនបង្ហាញជា 0។', 'No data · never shown as 0.'))}
          ${sw('', 'var(--c-chart-4, #8B5CF6)', i18n.t('st_partial'), L('ទិន្នន័យខ្វះមួយផ្នែក · តួលេខអាចប្រែប្រួល។', 'Part of the data is missing · the figure may change.'))}
        </div>` +
        h3(L('កម្រិតជូនដំណឹង (ការកំណត់ › កម្រិតជូនដំណឹង)', 'Alert thresholds (Configuration › Thresholds)')) +
        table([i18n.t('department'), L('ការជូនដំណឹង', 'Alert'), L('កម្រិត', 'Limit'), L('ផ្ញើទៅ', 'Sent to'), L('ចាប់ពី', 'Since')], rows) +
        h3(L('ដំណើរការនៃការជូនដំណឹង', 'Alert status flow')) +
        steps([
          `<strong>${i18n.t('al_st_new')}</strong> — ${L('ELMS លើកការជូនដំណឹង ពេលតម្លៃលើសកម្រិតខាងលើ។', 'ELMS raises the alert when a value passes the limit above.')}`,
          `<strong>${i18n.t('al_st_ack')}</strong> — ${L('នាយកដ្ឋានទទួលបន្ទុក ទទួលស្គាល់ ជាមួយមូលហេតុ។', 'The department in charge acknowledges it, with a reason.')}`,
          `<strong>${i18n.t('al_st_sent')}</strong> — ${L('ចែកចាយប៉ុណ្ណោះ៖ ផ្ញើទៅខេត្តដែលកាប៊ីនស្ថិតនៅ។', 'Distribution only: sent to the province of the cabin.')}`,
          `<strong>${i18n.t('al_st_inspected')}</strong> — ${L('ខេត្តកត់លទ្ធផល៖ មូលហេតុដែលរកឃើញ វិធានការដែលបានធ្វើ និងថ្ងៃ។', 'The province records the finding: cause found, action taken and date.')}`,
          `<strong>${i18n.t('al_st_closed')}</strong> — ${L('នាយកដ្ឋានទទួលបន្ទុក បិទការជូនដំណឹង។', 'The department in charge closes the alert.')}`,
        ]) +
        p(L('ផលិតកម្ម និងបញ្ជូន៖ ថ្មី → បានទទួលស្គាល់ → បានបិទ។ គ្រប់ជំហានកត់ក្នុង Audit log។ ប្រអប់រាប់ «ថ្មី» «កំពុងដោះស្រាយ» និង «បានបិទ» នៅលើទំព័រ ការជូនដំណឹង។', 'Generation and Transmission: New → Acknowledged → Closed. Every step is written to the audit log. The Alerts page counts New, In progress and Closed.')) +
        h3(L('ពណ៌ Loss', 'Loss colours')) +
        `<div class="kb-color-guide">
          ${sw('kb-green', '', L('បៃតង', 'Green'), L('ក្រោមកម្រិតព្រមាន។', 'Below the warning level.'))}
          ${sw('', 'var(--c-warning)', L('លឿង', 'Amber'), L('ជិតដល់កម្រិត (Main/Backup លើស 0.3%)។', 'Close to the limit (Main/Backup above 0.3%).'))}
          ${sw('kb-red', '', L('ក្រហម', 'Red'), L(`លើសកម្រិត · Main/Backup លើស ${th.find(t => t.key === 'gen_mb').pct}% · កាប៊ីន ${th.find(t => t.key === 'dst_cab').pct}%។`, `Above the limit · Main/Backup above ${th.find(t => t.key === 'gen_mb').pct}% · cabin ${th.find(t => t.key === 'dst_cab').pct}%.`))}
          ${sw('', '#3B82F6', L('ខៀវ', 'Blue'), L('Loss អវិជ្ជមាន។', 'Negative loss.'))}
        </div>` +
        tip(L('Loss អវិជ្ជមាន មិនមែនជាលទ្ធផលល្អទេ៖ ចំណុចទទួលលើសចំណុចផ្ញើ។ ពិនិត្យការវាស់ មេគុណ ឬថ្ងៃស្រង់ទិន្នន័យ។ ខែអវិជ្ជមានមិនចូលនិន្នាការ និងចំណាត់ថ្នាក់។', 'A negative loss is not a gain: the receiving end shows more than the sending end. Check the metering, the multiplier or the cut-off date. Negative months are held out of trend and ranking.'));
    },

    settings() {
      const c = (t, what, who) => `<div class="kb-plain-card"><strong>${t}</strong>${p(what)}<div class="muted-sm">${L('អ្នកកែប្រែ', 'Who can change it')}: ${who}</div></div>`;
      const adm = L('អ្នកគ្រប់គ្រង', 'administrators');
      return p(L('ការកែប្រែនីមួយៗមានកាលបរិច្ឆេទ មូលហេតុ និងកត់ក្នុង Audit log។', 'Every change has a date, a reason and an audit-log entry.')) +
        `<div class="kb-card-row kb-card-row-3">
          ${c(i18n.t('pg_setup_network'), L('ការភ្ជាប់ រោងចក្រ → GS → Feeder → កាប៊ីន → អតិថិជន ជាមួយថ្ងៃប្រែប្រួល។', 'Links plant → GS → feeder → cabin → customers, with the date of each change.'), 'EDC‑ICT · ' + adm)}
          ${c(i18n.t('pg_setup_meters'), L('ចំណុចវាស់ មេគុណ និងប្រភេទ HES / Offline។', 'Metering points, multipliers and HES / Offline type.'), 'EDC‑ICT · ' + adm)}
          ${c(i18n.t('pg_setup_formulas'), L('រូបមន្តថាមពល និង Loss មានកំណែ និងថ្ងៃចាប់ផ្តើម។', 'Energy and loss formulas with versions and start dates.'), dept('gen') + ', ' + dept('trn') + ', ' + dept('dst') + ' (' + L('មើល', 'view') + ') · ' + adm)}
          ${c(i18n.t('pg_setup_plans'), L('ផែនការ Loss តាមខេត្ត និងផែនការថាមពលចេញប្រចាំខែ។', 'Loss plan by province and the monthly energy-out plan.'), dept('dst') + ', ' + dept('gen') + ' · ' + adm)}
          ${c(i18n.t('pg_setup_thresh'), L('កម្រិតជូនដំណឹង % និង kWh តាមកម្រិត និងអ្នកទទួល។', 'Alert limits in % and kWh by level, and who receives them.'), L('នាយកដ្ឋាននៃកម្រិតនីមួយៗ', 'the department of each level') + ' · ' + adm)}
          ${c(i18n.t('pg_setup_users'), L('អ្នកប្រើ តួនាទី និងសិទ្ធិ មើល បញ្ចូល កែប្រែកម្រិត។', 'Users, roles and the rights to view, enter and edit thresholds.'), adm)}
          ${c(i18n.t('pg_setup_audit'), L('អ្នកណាកែប្រែអ្វី និងពេលណា · មិនអាចកែប្រែបាន។', 'Who changed what, and when · cannot be edited.'), L('មើលប៉ុណ្ណោះ', 'read only'))}
        </div>`;
    },

    glossary() {
      const G = [
        ['A', 'A', L('ថាមពលចេញពីរោងចក្រ ប្រគល់ទៅកម្រិត ១ ឬផ្គត់ផ្គង់ផ្ទាល់។', 'Energy out of the plants, handed to level 1 or supplied directly.')],
        ['B', 'B', L('ថាមពលចូល GS បន្ទាប់ពី Loss ខ្សែ។', 'Energy into the GS after line loss.')],
        ['C, D', 'C, D', L('អតិថិជនធំនៅ GS អានថ្ងៃទី ២៧ សម្រាប់ Billing។', 'Large customers at the GS, read on day 27 for billing.')],
        ['E', 'E', L('ថាមពលចេញតាម Feeder 22 kV ផ្គត់ផ្គង់ទៅចែកចាយ។', 'Energy out on 22 kV feeders, handed to Distribution.')],
        ['F', 'F', L('ថាមពលនៅកាប៊ីន ឬត្រង់ស្វូ (F1, F2 តាមគូ Feeder)។', 'Energy at the cabin or transformer (F1, F2 by feeder pair).')],
        ['GS', 'GS', L('អនុស្ថានីយ៍ 230/115/22 kV។', 'Substation 230/115/22 kV.')],
        ['Feeder', 'Feeder', L('ខ្សែ 22 kV ចេញពី GS។', '22 kV line leaving a GS.')],
        [L('កាប៊ីន', 'Cabin'), 'Cabin', L('ត្រង់ស្វូចែកចាយ ឬកាប៊ីន MV/LV។', 'Distribution transformer or MV/LV cabin.')],
        ['EDC CHECK', 'EDC CHECK', L('នាឡិកាស្ទង់ពិនិត្យនៅកាប៊ីន ធៀបនឹងការលក់។', 'Check meter at the cabin, compared with sales.')],
        ['HES', 'HES', L('ប្រព័ន្ធទទួលទិន្នន័យនាឡិកាស្ទង់ពីចម្ងាយ។', 'Head-end system that reads meters remotely.')],
        ['MultiDrive', 'MultiDrive', L('ឈ្មោះ HES ដែល EDC ប្រើ · MultiDrive = HES។', 'The HES used by EDC · MultiDrive = HES.')],
        ['Load profile', 'Load profile', L('តម្លៃ Register តាមចន្លោះពេល ពី HES។', 'Register values at intervals, from HES.')],
        [L('នាឡិកាស្ទង់ Offline', 'Offline meter'), 'Offline meter', L('មិនភ្ជាប់ HES · ស្រង់ដោយដៃ ឬ Handheld។', 'Not on HES · read by hand or Handheld.')],
        ['Handheld', 'Handheld', L('ឧបករណ៍ស្រង់អំណាននៅនឹងកន្លែង ហើយនាំចូលជាឯកសារ។', 'Device that reads the meter on site; its file is imported.')],
        ['Main / Backup', 'Main / Backup', L('នាឡិកាស្ទង់ពីរ វាស់ចំណុចដូចគ្នា។', 'Two meters measuring the same point.')],
        [L('មេគុណ', 'Multiplier'), 'Multiplier', L('CT × VT · ថាមពល = ΔRegister × មេគុណ។', 'CT × VT · energy = Δregister × multiplier.')],
        ['Rollover', 'Rollover', L('Register ត្រឡប់ទៅ 0 ពេលពេញ។', 'The register returns to 0 when full.')],
        ['COD', 'COD', L('ថ្ងៃចាប់ផ្តើមលក់ពាណិជ្ជកម្មរបស់រោងចក្រ។', 'Commercial operation date of a plant.')],
        [L('ថាមពលតេស្ត', 'Test energy'), 'Test energy', L('ថាមពលពេលតេស្ត ដកចេញពី A។', 'Energy during tests, taken out of A.')],
        ['Wheeling', 'Wheeling', L('ថាមពលឆ្លងកាត់បណ្តាញទៅកន្លែងផ្សេង ដកចេញក្នុងរូបមន្តរោងចក្រ។', 'Energy passed through the network to another party, taken out in the plant formula.')],
        [L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'Direct supply 22/35 kV'), 'Direct supply 22/35 kV', L('រោងចក្រភ្ជាប់ផ្ទាល់ចែកចាយ មិនឆ្លង GS។', 'Plant connected straight to distribution, not through a GS.')],
        ['T‑Connection', 'T‑Connection', L('ខ្សែបំបែកពីខ្សែមួយទៀត · បែងចែកការវាស់។', 'A line tapped from another line · splits the metering.')],
        ['Open point', 'Open point', L('ចំណុចបើករវាង Feeder ពីរ ដែលអាចផ្លាស់ទី។', 'The open switch between two feeders, which can move.')],
        [L('ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០', 'Cut-off 24:00'), 'Cut-off 24:00', L('ពេលកត់អំណានចុងខែ។', 'The month-end reading time.')],
        ['TL', 'TL', L('Loss បច្ចេកទេស។', 'Technical loss.')],
        ['NTL', 'NTL', L('Loss មិនមែនបច្ចេកទេស។', 'Non-technical loss.')],
        ['BESS', 'BESS', L('ប្រព័ន្ធស្តុកថាមពលដោយថ្ម · ជាប្រភពចូល។', 'Battery energy storage system · counted as a source.')],
        [L('ស្ថានភាពទិន្នន័យ', 'Data status'), 'Data status', L('វាស់ · ប៉ាន់ស្មាន · ដោយដៃ · បាត់ · មិនពេញលេញ។', 'Measured · estimated · manual entry · missing · partial.')],
      ];
      return table([L('ពាក្យ', 'Term'), 'English', L('អត្ថន័យ', 'Meaning')], G.map(x => [`<strong>${x[0]}</strong>`, x[1], x[2]]));
    },

    faq() {
      const th = SetupData.thresholds();
      const Q = [
        [L('ហេតុអ្វី Loss អវិជ្ជមាន?', 'Why is a loss negative?'), L('ថាមពលទទួលបង្ហាញលើសថាមពលផ្ញើ៖ មេគុណខុស នាឡិកាស្ទង់ខុស ឬថ្ងៃស្រង់ទិន្នន័យខុសគ្នា។ ខែនោះមិនចូលនិន្នាការ និងចំណាត់ថ្នាក់ រហូតត្រូវបានពិនិត្យ។', 'The receiving end shows more than the sending end: a wrong multiplier, a faulty meter or different cut-off dates. The month is held out of trend and ranking until it is checked.')],
        [L('ហេតុអ្វី Loss កាប៊ីនបាត់?', 'Why is a cabin loss missing?'), L('EDC CHECK មិនទាន់មានអំណាន ឬ Billing មិនគ្របរយៈពេលដូចគ្នា។ ELMS មិនបង្ហាញ 0 ជំនួសទេ។', 'EDC CHECK has no reading yet, or billing does not cover the same period. ELMS does not show 0 instead.')],
        [L('ហេតុអ្វីផលិតកម្មមិនគណនា Loss?', 'Why does Generation not calculate loss?'), L('ផលិតកម្មប្រគល់ថាមពលចេញ A។ Loss ចាប់ផ្តើមពី A ទៅ B (កម្រិត ១)។', 'Generation hands over energy out A. Loss starts from A to B (level 1).')],
        [L('ហេតុអ្វីមានថ្ងៃអំណានពីរ?', 'Why are there two reading dates?'), L('ថ្ងៃទី ២៧ សម្រាប់ Billing អតិថិជនធំ និងចុងខែ ២៤:០០ សម្រាប់ Loss · ពី Load profile ដដែល។', 'Day 27 for billing large customers, and month end 24:00 for loss · from the same load profile.')],
        [L('ពេលនាឡិកាស្ទង់ Offline កើតអ្វី?', 'What happens when a meter is offline?'), L(`បុគ្គលិកបញ្ចូលអំណាននៅ ទិន្នន័យនាឡិកាស្ទង់ › បញ្ចូលដោយដៃ ឬនាំចូល Handheld។ បើគ្មានអំណានលើស ${th.find(t => t.key === 'gen_miss').days} ថ្ងៃ ការជូនដំណឹងត្រូវផ្ញើ។`, `Staff enter the reading in Meter Data › Manual or import a Handheld file. If there is no reading after ${th.find(t => t.key === 'gen_miss').days} days, an alert is sent.`)],
        [L('ការជូនដំណឹងមួយដំណើរការយ៉ាងដូចម្តេច?', 'How does an alert move from New to Closed?'), L('ថ្មី → បានទទួលស្គាល់ (មានមូលហេតុ) → បានផ្ញើទៅខេត្ត (ចែកចាយប៉ុណ្ណោះ) → បានចុះពិនិត្យ (ខេត្តកត់មូលហេតុ វិធានការ និងថ្ងៃ) → បានបិទ។ នាយកដ្ឋានទទួលបន្ទុក ទទួលស្គាល់ និងបិទ · ខេត្តកត់តែការចុះពិនិត្យនៃខេត្តខ្លួន។ គ្រប់ជំហាននៅក្នុង Audit log។', 'New → Acknowledged (with a reason) → Sent to province (Distribution only) → Inspected (the province records the cause, the action and the date) → Closed. The department in charge acknowledges and closes; a province records only the inspection of its own province. Every step is in the audit log.')],
        [L('ប្តូរកម្រិតជូនដំណឹង ឬរូបមន្តយ៉ាងដូចម្តេច?', 'How do I change an alert threshold or a formula?'), L('ការកំណត់ › កម្រិតជូនដំណឹង ឬ › រូបមន្ត។ តួនាទីរបស់អ្នកត្រូវមានសិទ្ធិ ហើយការកែប្រែត្រូវមានមូលហេតុ។', 'Configuration › Thresholds or › Formulas. Your role needs the right, and each change needs a reason.')],
        [L('ហេតុអ្វី GS ទទួលតិចជាងរោងចក្របញ្ជូន?', 'Why does the GS receive less than the plant sends?'), L('Loss ខ្សែរវាងរោងចក្រ និង GS និងភាពត្រឹមត្រូវនាឡិកាស្ទង់។ «ពិនិត្យនៅ GS» ក្នុង ថាមពលចេញ បង្ហាញភាពខុសគ្នា ធៀបកម្រិត 0.4%។', 'Line loss between the plant and the GS, and meter accuracy. "Check at GS" in Energy out shows the difference against the 0.4% limit.')],
      ];
      return `<div class="kb-faq-list">${Q.map(([q, a]) => `<div class="kb-faq-item"><div class="kb-faq-q">${QUESTION}<span>${q}</span></div><div class="kb-faq-a">${a}</div></div>`).join('')}</div>`;
    },
  };

  /* ═══ Generation Dept guide: only what the Generation Dept sees and does ═══ */
  const go = (route, label) => `<button type="button" class="btn btn-ghost btn-sm kb-go" data-go="${route}">${label || L('បើកទំព័រ', 'Open page')} ${UI.icon('arrow-right', { cls: 'ic-inline' })}</button>`;
  const pcard = (route, t, has, todo) => `<div class="kb-page-card"><div class="kb-page-head"><strong>${t}</strong>${go(route)}</div>
    <div class="kb-page-row"><span>${L('មានអ្វី', 'What is there')}</span><div>${has}</div></div>
    <div class="kb-page-row"><span>${L('ធ្វើអ្វី', 'What you do')}</span><div>${todo}</div></div></div>`;
  const stat = (v, t) => `<div class="kb-stat"><div class="kb-stat-v">${v}</div><div class="kb-stat-t">${t}</div></div>`;
  const thr = k => SetupData.thresholds().find(t => t.key === k) || {};

  const GEN = {
    g_intro() {
      const m = DataService.getMonth(), rows = GenReport.rows(), ms = GenMeter.list();
      const edc = rows.filter(r => r.src === 'EDC').length, ipp = rows.filter(r => r.src === 'IPPs').length;
      return `
        <div class="kb-intro-banner">
          <div class="kb-intro-icon">${UI.icon('zap')}</div>
          <div><strong>${L('នាយកដ្ឋានផលិតកម្មក្នុង ELMS', 'The Generation Dept in ELMS')}</strong>
          ${p(L('នាយកដ្ឋានផលិតកម្មកត់ត្រារោងចក្រ និងនាឡិកាស្ទង់ បញ្ចូលថាមពលបញ្ចេញសុទ្ធប្រចាំខែ ពិនិត្យ Main/Backup និងដកថាមពលតេស្ត និងថាមពលមុនថ្ងៃដំណើរការពាណិជ្ជកម្ម (COD)។ ថាមពលចេញប្រគល់ទៅនាយកដ្ឋានបញ្ជូនដោយស្វ័យប្រវត្តិ ពេលទិន្នន័យគ្រប់។',
            'The Generation Dept records the plants and meters, enters the monthly net energy dispatched, checks Main/Backup, and takes out test energy and energy before the commercial operation date (COD). Energy out goes to the Transmission Dept by itself once the data is in.'))}</div>
        </div>` +
        `<div class="kb-stat-row">
          ${stat(rows.length, L(`រោងចក្រ និងប្រភពនាំចូល · EDC ${edc} · IPP ${ipp}`, `Plants and import sources · EDC ${edc} · IPP ${ipp}`))}
          ${stat(ms.length, L('នាឡិកាស្ទង់ក្នុង ELMS', 'Meters in ELMS'))}
          ${stat(GenFormula.lib().length, L('រូបមន្តក្នុងបណ្ណាល័យ', 'Formulas in the library'))}
          ${stat(GenerationScreen.handover(m).ready ? L('A ប្រគល់រួច', 'A handed over') : L('រង់ចាំទិន្នន័យ', 'Waiting for data'), UI.monthLabel(m))}
        </div>` +
        tip(L('នាយកដ្ឋានផលិតកម្មមិនគណនា Loss ទេ។ ថាមពលចេញ ជាចំណុចចាប់ផ្តើមនៃ Loss ខ្សែបញ្ជូន។', 'The Generation Dept does not calculate loss. Energy out is where transmission line loss starts.')) +
        h3(L('ការងារ ៣ ក្រុម', 'Three groups of work')) +
        row([
          plain(L('ទិន្នន័យមេ', 'Master data'), L('រោងចក្រ និងនាឡិកាស្ទង់៖ បង្កើតម្តង ហើយកែប្រែពេលមានការផ្លាស់ប្តូរ។', 'Plants and meters: created once, changed when something changes.')),
          plain(L('ការងារប្រចាំខែ', 'Monthly work'), L('របាយការណ៍ប្រចាំខែ Main/Backup ស្ថានភាពតាមថ្ងៃ និងថាមពលចេញ។', 'Monthly report, Main/Backup, status by date and energy out.')),
          plain(L('ការកំណត់', 'Settings'), L('លេខកូដស្រង់អំណាន តារាងតម្លៃ រូបមន្ត កម្រិតជូនដំណឹង និង Audit log។', 'Reading codes, tariff tables, formulas, alert thresholds and the audit log.')),
        ]);
    },

    g_month() {
      const mb = thr('gen_mb'), miss = thr('gen_miss');
      return p(L('លំដាប់ការងាររបស់នាយកដ្ឋានផលិតកម្ម ក្នុងមួយខែ។ ចុច «បើកទំព័រ» ដើម្បីទៅកន្លែងធ្វើការងារនោះ។', 'The Generation Dept\'s work in one month, in order. Click "Open page" to go where the step is done.')) +
        steps([
          `<strong>${L('ទិន្នន័យនាឡិកាស្ទង់ចូល', 'Meter data comes in')}</strong> — ${L(`នាឡិកាស្ទង់ភ្ជាប់ HES បញ្ជូនទិន្នន័យដោយស្វ័យប្រវត្តិ។ នាឡិកាស្ទង់ Offline បញ្ចូលអំណាននៅចុងខែ ម៉ោង ២៤:០០។ បើគ្មានអំណានលើស ${miss.days} ថ្ងៃ ប្រព័ន្ធលើកការជូនដំណឹង។`, `Meters on HES send their data automatically. Offline meters are read at month end, 24:00. With no reading after ${miss.days} days an alert is raised.`)} ${go('/meter/manual')}`,
          `<strong>${L('ពិនិត្យថាមពលបញ្ចេញសុទ្ធ', 'Review net energy dispatched')}</strong> — ${L('ធៀបថាមពលប្រចាំខែរបស់រោងចក្រនីមួយៗជាមួយខែមុន និងផែនការ។', 'Compare each plant’s monthly dispatch with the previous month and the plan.')} ${go('/gen/report')}`,
          `<strong>${L('ពិនិត្យ Main/Backup', 'Check Main/Backup')}</strong> — ${L(`ខុសគ្នាលើស ${mb.pct}% លើកការជូនដំណឹង។ ពិនិត្យ ហើយចុច «ទទួលស្គាល់» ជាមួយមូលហេតុ។`, `A difference above ${mb.pct}% raises an alert. Check it and click “Acknowledge” with a reason.`)} ${go('/gen/main-backup')}`,
          `<strong>${L('ពិនិត្យស្ថានភាពតាមថ្ងៃ', 'Check status by date')}</strong> — ${L('រោងចក្រកំពុងដំណើរការសាកល្បង ឬមុនថ្ងៃ COD៖ ថាមពលនៃថ្ងៃទាំងនោះត្រូវដកចេញពីថាមពលចេញ។', 'A plant in testing or before its COD: the energy of those days is taken out of energy out.')} ${go('/gen/test-cod')}`,
          `<strong>${L('ពិនិត្យថាមពលចេញ', 'Check energy out')}</strong> — ${L('ថាមពលចេញតាមរូបមន្តរោងចក្រ និង «ពិនិត្យនៅ GS» ធៀបថាមពលទទួលនៅចំណុចភ្ជាប់ GS (កម្រិត 0.4%)។', 'Energy out by the plant formula, and "Check at GS" against the energy received at the GS connection point (0.4% limit).')} ${go('/gen/energy-out')}`,
        ]) +
        tip(L('ការកែប្រែតម្លៃទាំងអស់ កត់ក្នុង Audit log។', 'Every change of a value is written to the audit log.'));
    },

    g_pages() {
      const mb = thr('gen_mb');
      return p(L('ទំព័រទាំង ៧ ក្រោមម៉ឺនុយ ផលិតកម្ម។', 'The seven pages under the Generation menu.')) +
        h3(L('ទិន្នន័យមេ', 'Master data')) +
        pcard('/gen/plants', i18n.t('pg_gen_plants'),
          L('បញ្ជីរោងចក្រ EDC រោងចក្រ IPP និងប្រភពនាំចូល ជាមួយនាឡិកាស្ទង់ ផែនការឆ្នាំ តម្លៃខែ សរុបពីដើមឆ្នាំ អត្រាធៀបផែនការ និងស្ថានភាព។', 'The list of EDC plants, IPP plants and import sources, with meters, annual plan, month value, year to date, rate against plan and status.'),
          L('បង្កើត ឬកែប្រែរោងចក្រ៖ លេខកូដ ឈ្មោះ ប្រភព ប្រភេទ ខេត្ត ថាមពលអាចផលិតបាន (MW) តង់ស្យុងភ្ជាប់ ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV Register និងតារាងតម្លៃ រូបមន្តថាមពលចេញ និងនាឡិកាស្ទង់ Main/Backup។ ផែនការប្រចាំឆ្នាំកំណត់ដាច់ដោយឡែក ហើយមូលហេតុកែប្រែជាវាលស្រេចចិត្ត។', 'Create or edit a plant: code, name, source, type, province, available capacity (MW), connection voltage, direct supply 22/35 kV, registers and tariffs, the energy-out formula and its Main/Backup meters. The annual plan is set separately, and the reason for a change is optional.')) +
        pcard('/gen/meters', i18n.t('pg_gen_meters'),
          L('នាឡិកាស្ទង់ទាំងអស់ ពី OMMD និងដែលបង្កើតក្នុង ELMS៖ លេខសេរី ម៉ាក ប្រភេទ រោងចក្រ ចំណុចវាស់ Main / Backup មេគុណ ខ្ទង់អំណាន និងវិធីទទួលទិន្នន័យ។', 'All meters, from OMMD and created in ELMS: serial, brand, type, plant, metering point, Main / Backup, multiplier, reading digits and how data comes in.'),
          L('បង្កើតនាឡិកាស្ទង់ (ខ្ទង់អំណាន ខ្ទង់ទសភាគ Register ថ្ងៃចាប់ផ្តើមប្រើ អំណានដំបូង ចំណាំ/សម្គាល់) ហើយភ្ជាប់វាទៅរោងចក្រ។', 'Create a meter (reading digits, decimals, registers, start-of-use date, first reading, note), and map it to a plant.')) +
        h3(L('ការងារប្រចាំខែ', 'Monthly work')) +
        pcard('/gen/report', i18n.t('pg_gen_report'),
          L('តារាងថាមពលបញ្ចេញសុទ្ធក្នុងប្រព័ន្ធបញ្ជូនជាតិ តាមរោងចក្រ និងខែ សរុប EDC និង IPP ធៀបផែនការ។', 'The table of net energy dispatched into the national grid by plant and month, with EDC and IPP totals against the plan.'),
          L('របាយការណ៍នេះសម្រាប់មើល និងនាំចេញតែប៉ុណ្ណោះ។', 'This report is read-only. You can search, filter and export it.')) +
        pcard('/gen/main-backup', i18n.t('pg_gen_mb'),
          L('Main និង Backup នៃចំណុចវាស់នីមួយៗ ភាពខុសគ្នា kWh និង % ជាមួយពណ៌ស្ថានភាព។', 'Main and Backup of each metering point, the difference in kWh and %, with a status colour.'),
          L(`ពិនិត្យជួរលើស ${mb.pct}%៖ រកមូលហេតុ (មេគុណ Register វិលខួប ឬនាឡិកាស្ទង់ខូច) ទទួលស្គាល់ ហើយបិទការជូនដំណឹង។`, `Check rows above ${mb.pct}%: find the cause (multiplier, register rollover or a faulty meter), acknowledge and close the alert.`)) +
        pcard('/gen/plants', i18n.t('pg_gen_test'),
          L('ប្រវត្តិស្ថានភាពរោងចក្រ៖ ដំណើរការសាកល្បង → ដំណើរការពាណិជ្ជកម្ម (COD) → ផ្អាក → ឈប់ប្រើ ជាមួយថ្ងៃចាប់ផ្តើម។', 'Plant status history: testing → commercial operation (COD) → suspended → retired, with start dates.'),
          L('បន្ថែមស្ថានភាពថ្មី និងថ្ងៃ។ ELMS ប្រើស្ថានភាពដែលមានប្រសិទ្ធភាពនៅថ្ងៃនីមួយៗ ដើម្បីដកថាមពលតេស្ត និងបង្ហាញថាមពលមុន COD ដាច់ដោយឡែក។', 'Add a new status and date. ELMS uses the status in force on each day to take out test energy and to show energy before COD separately.')) +
        pcard('/gen/energy-out', i18n.t('pg_gen_out'),
          L('ថាមពលចេញរបស់រោងចក្រនីមួយៗ តាមរូបមន្ត ថាមពលតេស្ត មុន COD ថ្ងៃអំណាន និង «ពិនិត្យនៅ GS»។', 'Each plant\'s energy out by its formula, test energy, before COD, reading date and "Check at GS".'),
          L('ពិនិត្យរោងចក្រដែល «ពិនិត្យនៅ GS» លើស 0.4% ឬទិន្នន័យបាត់។', 'Check plants where "Check at GS" is above 0.4% or data is missing.'));
    },

    g_formulas() {
      const m = DataService.getMonth(), mL = UI.monthLabel(m);
      const ex = s => `${L('គំរូគណនា', 'Example')} ${mL}: ${s}`;
      const r = SetupData.manualRows(m).find(x => x.dept === 'gen' && !x.waiting && x.kwh !== undefined && x.kwh !== null);
      const all = DataService.genEnergy(m).filter(x => !x.agg);
      const g = all.find(x => x.test > 0) || all[0];
      const fx = GenFormula.lib()[0], fc = fx && GenFormula.fxCurrent(fx.id);
      const mb = DataService.mainBackup(m).find(x => x.main !== null);
      const gm = GenMeter.list().find(x => x.digits);
      const pl = GenReport.rows().find(x => x.plan && GenReport.ytd(x, m));
      const th = thr('gen_mb');
      return p(L('រូបមន្តដែលនាយកដ្ឋានផលិតកម្មប្រើ។ រូបមន្តថាមពលចេញ កំណត់ក្នុង ការកំណត់ › រូបមន្ត ហើយរោងចក្រជ្រើសរូបមន្តក្នុងទម្រង់រោងចក្រ។', 'The formulas the Generation Dept uses. Energy-out formulas are set in Settings › Formulas, and each plant chooses its formula in the plant form.')) +
        (r ? formula(L('ថាមពលពីអំណាន', 'Energy from readings'), L('ថាមពល = (អំណានថ្មី − អំណានមុន) × មេគុណ', 'Energy = (new − previous) × multiplier'), L('មេគុណ = CT × VT។ សម្រាប់នាឡិកាស្ទង់បញ្ចូលដោយដៃ ឬ Handheld។', 'Multiplier = CT × VT. For meters entered by hand or Handheld.'),
          ex(`${r.node} · (${n2(r.cur)} − ${n2(r.prev)}) × ${n0(r.mult)} = <strong>${n0(r.kwh)} kWh</strong>`)) : '') +
        formula(L('ពេលវិលខួប', 'At rollover'), L('ថាមពល = (តម្លៃវិលខួប − អំណានមុន + អំណានថ្មី) × មេគុណ', 'Energy = (rollover value − previous + new) × multiplier'), L('តម្លៃវិលខួបមកពីខ្ទង់អំណាន និងខ្ទង់ទសភាគ នៃនាឡិកាស្ទង់។', 'The rollover value comes from the meter\'s reading digits and decimals.'),
          gm ? `${UI.esc(gm.serial)} · ${gm.digits} ${L('ខ្ទង់', 'digits')}, ${gm.dec || 0} ${L('ទសភាគ', 'decimals')} → <strong>${GenMeter.rollover(gm.digits, gm.dec).toLocaleString('en-US')}</strong>` : '') +
        (fc ? formula(L('ថាមពលចេញតាមរូបមន្តរោងចក្រ', 'Energy out by plant formula'), `${L('ថាមពលចេញ', 'Energy out')} = ${GenFormula.expr(fc.terms)}`, `${fx.id} · ${UI.esc(fx.name || '')} · ${fc.ver}. ` + L('រូបមន្តមានកំណែ និងថ្ងៃចាប់ផ្តើម៖ ខែនីមួយៗប្រើកំណែដែលមានប្រសិទ្ធភាព។', 'Formulas have versions and start dates: each month uses the version in force.')) : '') +
        (g ? formula(L('ថាមពលចេញ ក្រោយដកតេស្ត', 'Energy out after test'), L('ថាមពលចេញ = ថាមពលតាមរូបមន្ត − ថាមពលតេស្ត (ថាមពលមុន COD បង្ហាញដាច់ដោយឡែក)', 'Energy out = energy by formula − test energy (energy before COD shown separately)'), '',
          ex(`${g.code} · ${n0(g.phys)} − ${n0(g.test)} = <strong>${n0(g.billable)} kWh</strong>`)) : '') +
        (mb ? formula(L('ភាពខុសគ្នា Main/Backup', 'Main/Backup difference'), L('ខុសគ្នា % = (Main − Backup) ÷ Main × 100', 'Difference % = (Main − Backup) ÷ Main × 100'), L(`លើស ${th.pct}% និង ${n0(th.kwh)} kWh លើកការជូនដំណឹង។`, `Above ${th.pct}% and ${n0(th.kwh)} kWh raises an alert.`),
          ex(`${mb.plant} ${mb.pair} · (${n0(mb.main)} − ${n0(mb.backup)}) ÷ ${n0(mb.main)} × 100 = <strong>${n2(mb.diff)}%</strong>`)) : '') +
        formula(L('ពិនិត្យនៅ GS', 'Check at GS'), L('ខុសគ្នា % = (ថាមពលចេញ − ថាមពលទទួលនៅ GS) ÷ ថាមពលចេញ × 100', 'Difference % = (energy out − energy received at the GS) ÷ energy out × 100'), L('លើស 0.4% ត្រូវពិនិត្យ។ រោងចក្រផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV មិនឆ្លង GS ទេ។', 'Above 0.4% needs checking. Plants on direct supply 22/35 kV do not pass through a GS.'), '') +
        (pl ? formula(L('អត្រាធៀបផែនការ', 'Rate against plan'), L('អត្រា % = សរុបពីដើមឆ្នាំ ÷ ផែនការឆ្នាំ × 100', 'Rate % = year to date ÷ annual plan × 100'), '',
          ex(`${UI.esc(pl.name)} · ${n0(GenReport.ytd(pl, m))} ÷ ${n0(pl.plan)} × 100 = <strong>${n2(GenReport.ytd(pl, m) / pl.plan * 100)}%</strong>`)) : '');
    },

    g_alerts() {
      const mb = thr('gen_mb'), miss = thr('gen_miss');
      const sw = (color, t, d) => `<div class="kb-color-row"><div class="kb-color-swatch" style="background:${color}"></div><div><strong>${t}</strong>${p(d)}</div></div>`;
      return h3(L('ការជូនដំណឹងរបស់ផលិតកម្ម', 'Generation alerts')) +
        table([L('ការជូនដំណឹង', 'Alert'), L('កម្រិត', 'Limit'), L('ផ្ញើទៅ', 'Sent to'), L('ចាប់ពី', 'Since')], [
          [i18n.t(mb.alert), `${mb.pct}%`, i18n.t(mb.to), mb.since],
          [i18n.t(miss.alert), L(`${miss.days} ថ្ងៃ`, `${miss.days} days`), i18n.t(miss.to), miss.since],
        ]) +
        steps([
          `<strong>${i18n.t('al_st_new')}</strong> — ${L('ELMS លើកការជូនដំណឹង ពេលតម្លៃលើសកម្រិត។', 'ELMS raises the alert when a value passes the limit.')}`,
          `<strong>${i18n.t('al_st_ack')}</strong> — ${L('នាយកដ្ឋានផលិតកម្មទទួលស្គាល់ ជាមួយមូលហេតុ។', 'The Generation Dept acknowledges it, with a reason.')}`,
          `<strong>${i18n.t('al_st_closed')}</strong> — ${L('ក្រោយដោះស្រាយ នាយកដ្ឋានផលិតកម្មបិទការជូនដំណឹង។ គ្រប់ជំហានកត់ក្នុង Audit log។', 'Once cleared, the Generation Dept closes the alert. Every step is written to the audit log.')}`,
        ]) +
        tip(L('«ពិនិត្យនៅ GS» លើស 0.4% បង្ហាញជាពណ៌លឿងក្នុង ថាមពលចេញ។', '"Check at GS" above 0.4% shows in amber in Energy out.')) +
        h3(L('ស្ថានភាពទិន្នន័យ', 'Data status')) +
        `<div class="kb-color-guide">
          ${sw('var(--c-success)', i18n.t('st_measured'), L('វាស់ដោយនាឡិកាស្ទង់ តាម HES។', 'Measured by a meter on HES.'))}
          ${sw('var(--c-info)', i18n.t('st_manual'), L('បញ្ចូលដោយដៃ ឬ Handheld មានឈ្មោះ និងពេល។', 'Entered by hand or Handheld, with who and when.'))}
          ${sw('var(--c-warning)', i18n.t('st_estimated'), L('ប៉ាន់ស្មាន ត្រូវពិនិត្យ។', 'Estimated; to be checked.'))}
          ${sw('var(--c-error)', i18n.t('st_missing'), L('គ្មានទិន្នន័យ · មិនបង្ហាញជា 0។', 'No data · never shown as 0.'))}
        </div>` +
        h3(L('ស្ថានភាពរោងចក្រ', 'Plant status')) +
        table([L('ស្ថានភាព', 'Status'), L('អត្ថន័យ', 'Meaning'), L('ថាមពលចេញ', 'Energy out')], [
          [i18n.t('st_testing'), L('រោងចក្រកំពុងដំណើរការសាកល្បង មុនដំណើរការពាណិជ្ជកម្ម។', 'The plant is testing, before commercial operation.'), L('ដកចេញ', 'Taken out')],
          [i18n.t('st_commercial'), L('ចាប់ពីថ្ងៃ COD។', 'From the COD date.'), L('រាប់បញ្ចូល', 'Counted')],
          [i18n.t('st_suspended'), L('ផ្អាកដំណើរការ។', 'Operation suspended.'), L('គ្មាន', 'None')],
          [i18n.t('st_retired'), L('ឈប់ប្រើជាស្ថាពរ។', 'Retired for good.'), L('គ្មាន', 'None')],
        ]);
    },

    g_setup() {
      return p(L('ការកំណត់សម្រាប់នាយកដ្ឋានផលិតកម្ម មាន ៥ ផ្នែក តាមលំដាប់នេះ។', 'Settings for the Generation Dept has five parts, in this order.')) +
        pcard('/setup/registers', i18n.t('pg_setup_regs'),
          L(`បញ្ជីលេខកូដស្រង់អំណាន (${GenConf.regs().length})៖ ថ្នាក់នាឡិកា (kWh ឬ kVar) លេខកូដ និងចំណាំ។ នាឡិកាស្ទង់ រូបមន្ត និងតារាងតម្លៃ ជ្រើសលេខកូដពីបញ្ជីនេះ។`, `The list of reading codes (${GenConf.regs().length}): meter unit (kWh or kVar), code and note. Meters, formulas and tariff tables pick their codes from this list.`),
          L('បន្ថែម ឬកែប្រែលេខកូដ។ លេខកូដដែលកំពុងប្រើ កែប្រែមិនបាន ហើយបង្ហាញកន្លែងដែលប្រើ។', 'Add or edit a code. A code in use cannot be changed, and shows where it is used.')) +
        pcard('/setup/tariffs', i18n.t('pg_setup_tariffs'),
          L(`តារាងតម្លៃ (${GenConf.tariffs().length})៖ ក្រុមហ៊ុន លេខកូដ ឈ្មោះ ថ្នាក់អតិថិជន ការគណនា រូបិយប័ណ្ណ និងចំណាំ។`, `Tariff tables (${GenConf.tariffs().length}): company, code, name, customer class, calculation, currency and note.`),
          L('ចុចលើជួរ ដើម្បីបើក។ បន្ថែមអត្រាតាមថ្ងៃប្រសិទ្ធភាព ថាមពល អត្រា និងគណនី។ «ប្រវត្តិកែប្រែ» បង្ហាញអ្នកណាកែប្រែអ្វី។', 'Click a row to open it. Add rates by effective date, energy, rate and account. "Change history" shows who changed what.')) +
        pcard('/setup/formulas', i18n.t('pg_setup_formulas'),
          L(`បណ្ណាល័យរូបមន្តថាមពលចេញ (${GenFormula.lib().length})៖ រូបមន្តនីមួយៗមានកំណែ ថ្ងៃចាប់ផ្តើម និងរោងចក្រដែលប្រើ។`, `The energy-out formula library (${GenFormula.lib().length}): each formula has versions, start dates and the plants that use it.`),
          L('បង្កើតរូបមន្ត កំណែថ្មី កែប្រែ ឬប្តូរឈ្មោះ។ ការកែប្រែកំណែដែលកំពុងប្រើ រក្សាទុកជាកំណែថ្មី។ រោងចក្រជ្រើសរូបមន្តក្នុងទម្រង់រោងចក្រ។', 'Create a formula, a new version, edit or rename. Editing the version in force saves a new version. A plant chooses its formula in the plant form.')) +
        pcard('/setup/thresholds', i18n.t('pg_setup_thresh'),
          L('កម្រិតជូនដំណឹង Main/Backup និងអំណានបាត់ ជាមួយអ្នកទទួល។', 'Alert limits for Main/Backup and missing readings, with who receives them.'),
          L('ប្តូរកម្រិត % kWh ឬចំនួនថ្ងៃ។ ការប្តូរត្រូវមានមូលហេតុ និងថ្ងៃចាប់ផ្តើម។', 'Change a % or kWh limit or a number of days. A change needs a reason and a start date.')) +
        pcard('/setup/audit', i18n.t('pg_setup_audit'),
          L('គ្រប់ការកែប្រែរបស់ផលិតកម្ម ថ្មីបំផុតនៅខាងលើ៖ ពេល អ្នកប្រើ សកម្មភាព និងគោលដៅ។', 'Every Generation change, newest first: time, user, action and target.'),
          L('ចុច «លម្អិត →» ដើម្បីមើលតម្លៃមុន → ក្រោយ មូលហេតុ និងឯកសារយោង។ Audit log កែប្រែមិនបាន។', 'Click "Details →" to see the before → after values, the reason and the reference. The audit log cannot be edited.'));
    },

    g_glossary() {
      const G = [
        [L('ថាមពលបញ្ចេញសុទ្ធ', 'Net energy dispatched'), L('ថាមពលដែលរោងចក្របញ្ចេញចូលប្រព័ន្ធបញ្ជូនជាតិក្នុងមួយខែ។', 'The energy a plant sends into the national grid in a month.')],
        [L('ថាមពលចេញ', 'Energy out'), L('ថាមពលតាមរូបមន្តរោងចក្រ ក្រោយដកថាមពលតេស្ត។ ថាមពលមុន COD បង្ហាញដាច់ដោយឡែក។ ប្រគល់ទៅនាយកដ្ឋានបញ្ជូន។', 'Energy by the plant formula after test energy is taken out. Energy before COD is shown separately. Handed to the Transmission Dept.')],
        ['IPP', L('ក្រុមហ៊ុនផលិតថាមពលឯករាជ្យ (Independent Power Producer)៖ រោងចក្រឯកជនដែល EDC ទិញថាមពល។', 'Independent Power Producer: a private plant EDC buys energy from.')],
        ['COD', L('ថ្ងៃដំណើរការពាណិជ្ជកម្ម (Commercial Operation Date)។ ថាមពលមុនថ្ងៃនេះដកចេញ។', 'Commercial Operation Date. Energy before this date is taken out.')],
        ['BESS', L('ប្រព័ន្ធស្តុកថាមពលដោយថ្ម (Battery Energy Storage System)។', 'Battery Energy Storage System.')],
        [L('ថាមពលតេស្ត', 'Test energy'), L('ថាមពលពេលរោងចក្រតេស្ត ដកចេញពីថាមពលចេញ។', 'Energy while the plant is testing, taken out of energy out.')],
        ['Main / Backup', L('នាឡិកាស្ទង់ពីរ វាស់ចំណុចដូចគ្នា ដើម្បីពិនិត្យគ្នាទៅវិញទៅមក។', 'Two meters measuring the same point, to check each other.')],
        [L('ចំណុចវាស់', 'Metering point'), L('កន្លែងដែលនាឡិកាស្ទង់វាស់ថាមពលរបស់រោងចក្រ។', 'Where a meter measures the plant\'s energy.')],
        [L('មេគុណ', 'Multiplier'), L('CT × VT · ថាមពល = ភាពខុសគ្នាអំណាន × មេគុណ។', 'CT × VT · energy = reading difference × multiplier.')],
        [L('តម្លៃវិលខួប', 'Rollover value'), L('អំណានខ្ពស់បំផុត មុននាឡិកាស្ទង់ត្រឡប់ទៅ 0។', 'The highest reading before the meter returns to 0.')],
        [L('លេខកូដស្រង់អំណាន', 'Reading code'), L('ថ្នាក់នាឡិកា (kWh ឬ kVar) និងលេខកូដ ដែលនាឡិកាស្ទង់ រូបមន្ត និងតារាងតម្លៃប្រើ។', 'Meter unit (kWh or kVar) and code used by meters, formulas and tariff tables.')],
        [L('តារាងតម្លៃ', 'Tariff table'), L('អត្រាតាមថ្ងៃប្រសិទ្ធភាព សម្រាប់ក្រុមហ៊ុន និងថ្នាក់អតិថិជនមួយ។', 'Rates by effective date for one company and customer class.')],
        [L('ថ្នាក់អតិថិជន', 'Customer class'), L('IPP · នាំចូល · រោងចក្រ EDC។', 'IPP · import · EDC plant.')],
        ['Wheeling', L('ថាមពលឆ្លងកាត់បណ្តាញទៅកន្លែងផ្សេង ដកចេញក្នុងរូបមន្តរោងចក្រ។', 'Energy passed through the network to another party, taken out in the plant formula.')],
        [L('ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV', 'Direct supply 22/35 kV'), L('រោងចក្រភ្ជាប់ផ្ទាល់ចែកចាយ មិនឆ្លង GS។', 'A plant connected straight to distribution, not through a GS.')],
        ['HES', L('ប្រព័ន្ធទទួលទិន្នន័យនាឡិកាស្ទង់ពីចម្ងាយ។', 'Head-end system that reads meters remotely.')],
        [L('នាឡិកាស្ទង់ Offline', 'Offline meter'), L('មិនភ្ជាប់ HES · ស្រង់ដោយដៃ ឬ Handheld។', 'Not on HES · read by hand or Handheld.')],
        ['GS', L('អនុស្ថានីយ៍ 230/115/22 kV ដែលរោងចក្រភ្ជាប់។', 'The 230/115/22 kV substation a plant connects to.')],
        [L('ថ្ងៃដាច់ខែ ម៉ោង ២៤:០០', 'Cut-off 24:00'), L('ពេលកត់អំណានចុងខែ។', 'The month-end reading time.')],
      ];
      return table([L('ពាក្យ', 'Term'), L('អត្ថន័យ', 'Meaning')], G.map(x => [`<strong>${x[0]}</strong>`, x[1]]));
    },

    g_faq() {
      const mb = thr('gen_mb'), miss = thr('gen_miss');
      const Q = [
        [L('Main និង Backup ខុសគ្នាច្រើន ត្រូវធ្វើអ្វី?', 'Main and Backup differ a lot. What do I do?'), L(`ពិនិត្យមេគុណ (CT × VT) Register វិលខួប និងថ្ងៃអំណាន រួចចុច «ទទួលស្គាល់» ហើយវាយមូលហេតុ។ កម្រិតបច្ចុប្បន្ន ${mb.pct}%${mb.kwh !== undefined ? ' និង ' + n0(mb.kwh) + ' kWh' : ''}។`, `Check the multiplier (CT × VT), register rollover and reading date, then click “Acknowledge” and type the reason. The current limit is ${mb.pct}%${mb.kwh !== undefined ? ' and ' + n0(mb.kwh) + ' kWh' : ''}.`)],
        [L('រោងចក្រថ្មីកំពុងតេស្ត ត្រូវបញ្ចូលយ៉ាងដូចម្តេច?', 'A new plant is testing. How do I enter it?'), L('បង្កើតរោងចក្រ ហើយក្នុង ស្ថានភាពតាមថ្ងៃ កំណត់ «តេស្ត» និងថ្ងៃ COD។ ថាមពលតេស្តដកចេញ ហើយថាមពលមុន COD បង្ហាញដាច់ដោយឡែកដោយស្វ័យប្រវត្តិ។', 'Create the plant, then in Status by date set "Testing" and the COD date. Test energy is taken out and energy before COD is shown separately automatically.')],
        [L('នាឡិកាស្ទង់មិនភ្ជាប់ HES ត្រូវធ្វើអ្វី?', 'A meter is not on HES. What do I do?'), L(`បញ្ចូលអំណាននៅ ទិន្នន័យនាឡិកាស្ទង់ › បញ្ចូលដោយដៃ នៅចុងខែ ២៤:០០ ឬនាំចូលឯកសារ Handheld។ បើគ្មានអំណានលើស ${miss.days} ថ្ងៃ ការជូនដំណឹងត្រូវបញ្ជូន។`, `Enter the reading in Meter Data › Manual at month end 24:00, or import a Handheld file. With no reading after ${miss.days} days an alert is sent.`)],
        [L('ប្តូររូបមន្តរោងចក្រ ប៉ះពាល់ខែមុនទេ?', 'Does changing a plant formula change past months?'), L('ទេ។ ការកែប្រែរក្សាទុកជាកំណែថ្មី មានថ្ងៃចាប់ផ្តើម។ ខែមុនៗនៅប្រើកំណែចាស់។', 'No. A change is saved as a new version with a start date. Earlier months keep the old version.')],
        [L('ហេតុអ្វីលេខកូដស្រង់អំណានកែប្រែមិនបាន?', 'Why can a reading code not be changed?'), L('លេខកូដនោះកំពុងប្រើក្នុងនាឡិកាស្ទង់ រូបមន្ត ឬតារាងតម្លៃ។ ទម្រង់បង្ហាញកន្លែងដែលប្រើ។ បង្កើតលេខកូដថ្មី បើត្រូវការ។', 'The code is used by a meter, a formula or a tariff table. The form shows where it is used. Create a new code if needed.')],
        [L('ហេតុអ្វី GS ទទួលតិចជាងរោងចក្របញ្ជូន?', 'Why does the GS receive less than the plant sends?'), L('Loss ខ្សែរវាងរោងចក្រ និង GS និងភាពត្រឹមត្រូវនាឡិកាស្ទង់។ «ពិនិត្យនៅ GS» ក្នុង ថាមពលចេញ បង្ហាញភាពខុសគ្នា ធៀបកម្រិត 0.4%។', 'Line loss between the plant and the GS, and meter accuracy. "Check at GS" in Energy out shows the difference against the 0.4% limit.')],
        [L('ហេតុអ្វីផលិតកម្មមិនគណនា Loss?', 'Why does Generation not calculate loss?'), L('ផលិតកម្មប្រគល់ថាមពលចេញ។ Loss ចាប់ផ្តើមពីថាមពលចេញ ទៅថាមពលចូល GS។', 'Generation hands over energy out. Loss starts from energy out to the energy into the GS.')],
      ];
      return `<div class="kb-faq-list">${Q.map(([q, a]) => `<div class="kb-faq-item"><div class="kb-faq-q">${QUESTION}<span>${q}</span></div><div class="kb-faq-a">${a}</div></div>`).join('')}</div>`;
    },
  };
  Object.assign(CONTENT, GEN);

  /* ═══ Department views: each department opens on its own guide ═══ */
  const SETS = {
    all: SECTIONS,
    gen: [['g_intro', 'book'], ['g_month', 'clock'], ['g_pages', 'gen'], ['g_formulas', 'formula'], ['g_alerts', 'color'], ['g_setup', 'settings'], ['g_glossary', 'glossary'], ['g_faq', 'faq']],
    trn: [['trn', 'trn'], ['month', 'clock'], ['formulas', 'formula'], ['status', 'color'], ['settings', 'settings'], ['glossary', 'glossary'], ['faq', 'faq']],
    dst: [['dst', 'dst'], ['month', 'clock'], ['formulas', 'formula'], ['status', 'color'], ['settings', 'settings'], ['glossary', 'glossary'], ['faq', 'faq']],
  };
  const DEPT_OF = { role_gen: 'gen', role_trn: 'trn', role_dst: 'dst', role_prov: 'dst' };
  function _ownDept() { const r = Access.role(); return (r && !Access.isAdmin() && DEPT_OF[r.role]) || 'all'; }
  let _dept = null;
  const cur = () => SETS[_dept || 'all'];
  /* a section asked for by id (help buttons, links) opens in the view that has it */
  const ALIAS = { gen: { intro: 'g_intro', gen: 'g_pages', month: 'g_month', formulas: 'g_formulas', status: 'g_alerts', settings: 'g_setup', glossary: 'g_glossary', faq: 'g_faq' } };
  function _resolve(id) {
    if (ALIAS[_dept] && ALIAS[_dept][id]) return ALIAS[_dept][id];
    if (cur().some(s => s[0] === id)) return id;
    const d = id.startsWith('g_') ? 'gen' : 'all';
    _dept = d;
    return id;
  }
  function _deptBar() {
    /* the Transmission Dept reads its own guide only */
    if (_ownDept() === 'trn') { _dept = 'trn'; return ''; }
    const D = [['gen', L('ផលិតកម្ម', 'Generation')], ['trn', L('បញ្ជូន', 'Transmission')], ['dst', L('ចែកចាយ', 'Distribution')], ['all', L('ទាំងអស់', 'All')]];
    return `<div class="kb-dept"><div class="kb-dept-label">${L('មគ្គុទ្ទេសក៍សម្រាប់', 'Guide for')}</div><div class="kb-dept-grid">${D.map(([k, t]) => `<button type="button" class="kb-dept-btn${_dept === k ? ' active' : ''}" data-dept="${k}">${t}</button>`).join('')}</div></div>`;
  }

  /* ── render ── */
  const GT = {
    g_intro: ['ផលិតកម្មក្នុង ELMS', 'Generation in ELMS'], g_month: ['មួយខែរបស់ផលិតកម្ម', 'A Generation month'],
    g_pages: ['ទំព័រផលិតកម្ម', 'Generation pages'], g_formulas: ['រូបមន្តផលិតកម្ម', 'Generation formulas'],
    g_alerts: ['ការជូនដំណឹង និងស្ថានភាព', 'Alerts and status'], g_setup: ['ការកំណត់ផលិតកម្ម', 'Generation settings'],
    g_glossary: ['វាក្យសព្ទ', 'Glossary'], g_faq: ['សំណួរញឹកញាប់', 'FAQ'],
  };
  const title = id => GT[id] ? L(GT[id][0], GT[id][1]) : i18n.t('kb_s_' + id);
  function _toc() {
    return cur().map(([id, ic]) => `<div class="kb-toc-item${_active === id && !_q ? ' active' : ''}" data-section="${id}"><span class="kb-toc-icon">${ico(ICO[ic])}</span><span class="kb-toc-label">${title(id)}</span></div>`).join('');
  }
  function _section(id) {
    return `<div class="kb-section-header"><h2 class="kb-section-title">${title(id)}</h2></div><div class="kb-section-body">${CONTENT[id]()}</div>`;
  }
  const norm = s => (typeof SearchKit !== 'undefined' ? SearchKit.norm(s) : String(s).toLowerCase());
  function _hl(text, q) {
    const esc = UI.esc(text);
    if (!q) return esc;
    const i = norm(text).indexOf(norm(q));
    return i < 0 ? esc : UI.esc(text.slice(0, i)) + '<mark class="kb-highlight">' + UI.esc(text.slice(i, i + q.length)) + '</mark>' + UI.esc(text.slice(i + q.length));
  }
  function _results(q) {
    const nq = norm(q), out = [];
    cur().forEach(([id]) => {
      const plain = (title(id) + ' ' + CONTENT[id]().replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
      const h = typeof SearchKit !== 'undefined' ? SearchKit.hay(plain) : plain.toLowerCase();
      if (!h.includes(nq)) return;
      const i = norm(plain).indexOf(nq);
      out.push({ id, snip: i >= 0 ? plain.slice(Math.max(0, i - 70), i + 140).trim() : plain.slice(0, 160) });
    });
    if (!out.length) return `<div class="kb-no-results">${UI.esc(i18n.t('kb_none', { q }))}</div>`;
    return `<div class="kb-search-results-header">${out.length === 1 ? i18n.t('kb_found1') : i18n.t('kb_found', { n: out.length })}</div>` +
      out.map(r => `<div class="kb-search-result" data-section="${r.id}"><div class="kb-result-title">${_hl(title(r.id), q)}</div><div class="kb-result-snippet">…${_hl(r.snip, q)}…</div></div>`).join('');
  }

  function mount(params) {
    const fromHash = (location.hash.split('?')[1] || '').match(/(?:^|&)s=([a-z]+)/);
    const want = (params && params.s) || (fromHash && fromHash[1]);
    const dHash = (location.hash.split('?')[1] || '').match(/(?:^|&)d=([a-z]+)/);
    if (_dept === null || (dHash && SETS[dHash[1]])) { _dept = dHash && SETS[dHash[1]] ? dHash[1] : _ownDept(); if (!cur().some(x => x[0] === _active)) _active = cur()[0][0]; }
    if (_ownDept() === 'trn' && _dept !== 'trn') { _dept = 'trn'; if (!cur().some(x => x[0] === _active)) _active = cur()[0][0]; }
    if (want && CONTENT[want]) { _active = _resolve(want); _q = ''; }
    const $c = document.getElementById('content');
    $c.innerHTML = `
      <div class="page-header"><div class="page-header-row"><div><h1>${i18n.t('kb_title')}</h1><p>${i18n.t('kb_sub')}</p></div></div></div>
      <div class="kb-shell">
        <aside class="kb-toc-panel">
          <div class="kb-search-wrap"><span class="kb-search-icon">${SEARCH}</span>
            <input class="kb-search-input" id="kb-search" type="search" placeholder="${UI.esc(i18n.t('kb_search'))}" autocomplete="off" value="${UI.esc(_q)}"></div>
          <div id="kb-dept">${_deptBar()}</div>
          <nav class="kb-toc" id="kb-toc">${_toc()}</nav>
        </aside>
        <div class="kb-content-panel" id="kb-content-panel"><div id="kb-main-content">${_q ? _results(_q) : _section(_active)}</div></div>
      </div>`;
    const $s = $c.querySelector('#kb-search');
    let t;
    $s.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { _q = $s.value.trim(); _update(); }, 200); });
    $s.addEventListener('keydown', e => { if (e.key === 'Escape') { $s.value = ''; _q = ''; _update(); } });
    $c.querySelector('.kb-shell').addEventListener('click', e => {
      const g = e.target.closest('[data-go]');
      if (g) { Router.go(g.dataset.go); return; }
      const d = e.target.closest('[data-dept]');
      if (d) {
        const ids = SETS[d.dataset.dept].map(x => x[0]);
        const same = Object.entries(ALIAS.gen || {}).find(([a, b]) => a === _active || b === _active);
        _dept = d.dataset.dept;
        _active = ids.includes(_active) ? _active : (same && ids.includes(_dept === 'gen' ? same[1] : same[0])) ? (_dept === 'gen' ? same[1] : same[0]) : ids[0];
        _q = ''; $s.value = ''; _update(); return;
      }
      const el = e.target.closest('[data-section]');
      if (!el) return;
      _active = el.dataset.section; _q = ''; $s.value = '';
      _update();
      $c.querySelector('#kb-content-panel').scrollTop = 0;
    });
    _syncHash();
  }
  function _update() {
    document.getElementById('kb-toc').innerHTML = _toc();
    document.getElementById('kb-dept').innerHTML = _deptBar();
    document.getElementById('kb-main-content').innerHTML = _q ? _results(_q) : _section(_active);
    _syncHash();
  }
  /* the open section is kept in the URL: #/knowledge?s=formulas */
  function _syncHash() {
    const h = '#/knowledge?s=' + _active + '&d=' + _dept;
    if (location.hash !== h) history.replaceState({ path: '/knowledge', params: { s: _active } }, '', h);
  }

  return { mount, unmount() {}, SECTIONS: SECTIONS.map(s => s[0]) };
})();
