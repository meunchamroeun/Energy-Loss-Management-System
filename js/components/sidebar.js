'use strict';
/* ═══════════════════════════════════════════════════════════
   Sidebar — flat grouped list as in the sample (EDC-LMS v1).
   Group label in small caps, then items with an icon; no nesting.
   Every route of the prototype belongs to one item (deep links keep
   working; a sub-route marks its parent item active).
   Pages (old menus gen / trn / dst / bal / meter / bill / setup) are
   kept as PAGES for rights (Access) and breadcrumbs.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  grp_overview:   { en: 'Overview',              km: 'ទិដ្ឋភាពទូទៅ' },
  grp_loss:       { en: 'Loss Analysis',         km: 'វិភាគ Loss' },
  grp_gmeter:     { en: 'Meters',                km: 'នាឡិកាស្ទង់' },
  grp_bal:        { en: 'Energy Balance',        km: 'តុល្យភាពថាមពល' },
  grp_network:    { en: 'Network',               km: 'បណ្តាញ' },
  grp_monitoring: { en: 'Monitoring',            km: 'ការតាមដាន' },
  /* Loss Management Office: an office of the Distribution Business Dept (LBP 09-2026, minutes 19-11-2026, letter 1442) */
  grp_lossoff:    { en: 'Loss Office',           km: 'ការិយាល័យបាត់បង់' },
  nv_lbp:         { en: 'Loss by unit (LBP)',    km: 'បាត់បង់តាមអង្គភាព (LBP)' },
  nv_lbpin:       { en: 'Monthly LBP input',     km: 'បញ្ចូល LBP ប្រចាំខែ' },
  pg_dst_lbpin:   { en: 'Monthly LBP input',     km: 'បញ្ចូល LBP ប្រចាំខែ' },
  grp_data:       { en: 'Data',                  km: 'ទិន្នន័យ' },
  /* Oone Billing Demo of the Distribution Business Dept (read only, /dst/billing/*) */
  grp_plan:       { en: 'Planning',              km: 'ផែនការ' },
  pg_dstm_plan:   { en: 'Annual plan',           km: 'ផែនការប្រចាំឆ្នាំ' },
  grp_dst_bill:   { en: 'Billing Data',          km: 'ទិន្នន័យ Billing' },
  nv_dbl_sync:    { en: 'Sync data',             km: 'ទាញទិន្នន័យ' },
  nv_dbl_units:   { en: 'Units',                 km: 'អង្គភាព' },
  nv_dbl_cust:    { en: 'Customers',             km: 'អតិថិជន' },
  nv_dbl_cab:     { en: 'Cabins & gates',        km: 'កាប៊ីន និងទ្វារចរន្ត' },
  nv_dbl_meter:   { en: 'Customer meters',       km: 'នាឡិកាស្ទង់អតិថិជន' },
  nv_dbl_cons:    { en: 'Consumption',           km: 'ប្រវត្តិប្រើប្រាស់' },
  nv_dbl_inv:     { en: 'Invoices',              km: 'វិក្កយបត្រ' },
  nv_dbl_rec:     { en: 'Data reconciliation',   km: 'ការផ្ទៀងផ្ទាត់ទិន្នន័យ' },
  grp_reports:    { en: 'Reports',               km: 'របាយការណ៍' },
  nav_reports:    { en: 'Reports',               km: 'របាយការណ៍' },
  grp_config:     { en: 'Configuration',         km: 'ការកំណត់' },
  grp_help:       { en: 'Help',                  km: 'ជំនួយ' },
  nv_kb:          { en: 'Knowledge Base',        km: 'មូលដ្ឋានចំណេះដឹង' },
  nv_gen:         { en: 'Generation',            km: 'ផលិតកម្ម' },
  /* one shared name for the meter master data of Generation and Transmission (one form, one module) */
  nv_meters:      { en: 'Meters',                km: 'នាឡិកាស្ទង់' },
  sg_m_gen:       { en: 'Generation',            km: 'ផលិតកម្ម' },
  sg_m_trn:       { en: 'Transmission',          km: 'បញ្ជូន' },
  nv_trn:         { en: 'Transmission Loss',     km: 'Loss បញ្ជូន' },
  nv_feeder:      { en: 'Feeder Loss',           km: 'Loss ទ្វារចរន្ត' },
  nv_cabin:       { en: 'Cabin Loss',            km: 'Loss កាប៊ីន' },
  nv_dst_tr:      { en: 'Transformers',          km: 'ត្រង់ស្វូ' },
  pg_dst_tr:      { en: 'Transformers',          km: 'ត្រង់ស្វូ' },
  nv_levels:      { en: 'Loss Levels',           km: 'កម្រិត Loss' },
  nv_tlntl:       { en: 'TL & NTL',              km: 'TL និង NTL' },
  nv_tree:        { en: 'Network Tree',          km: 'មែកធាងបណ្តាញ' },
  nv_stations:    { en: 'Substations & Feeders', km: 'អនុស្ថានីយ៍ និងទ្វារចរន្ត' },
  nv_alerts:      { en: 'Alerts',                km: 'ការជូនដំណឹង' },
  nv_trend:       { en: 'Trend Analysis',        km: 'និន្នាការ' },
  nv_meter:       { en: 'Meter Data',            km: 'ទិន្នន័យនាឡិកាស្ទង់' },
  nv_bill:        { en: 'Billing Data',          km: 'ទិន្នន័យ Billing' },
  rsg_loss:       { en: 'Energy loss',           km: 'ការបាត់បង់ថាមពល' },
  rsg_trn:        { en: 'Transmission',          km: 'បញ្ជូន' },
  sg_trn_lossrep: { en: 'Loss report',           km: 'របាយការណ៍ Loss' },
  sg_trn_system:  { en: 'Monthly summary',       km: 'សរុបប្រចាំខែ' },
  sg_trn_meters:  { en: 'Meter count',           km: 'ចំនួននាឡិកាស្ទង់' },
  sg_trn_register:{ en: 'Meter details',         km: 'លម្អិតនាឡិកាស្ទង់' },
  rsg_gen:        { en: 'Generation',            km: 'ផលិតកម្ម' },
  rsg_dst:        { en: 'Distribution',          km: 'ចែកចាយ' },
  sg_rep_loss:    { en: 'Loss by department',    km: 'Loss តាមនាយកដ្ឋាន' },
  pg_rep_gen_monthly: { en: 'Monthly production report', km: 'របាយការណ៍ផលិតកម្មប្រចាំខែ' },
  pg_rep_gen_meters:  { en: 'Plant meter inventory',     km: 'ទិន្នន័យនាឡិកាស្ទង់តាមរោងចក្រ' },
  pg_rep_gen_register: { en: 'Plant meter details',      km: 'ព័ត៌មានលម្អិតនាឡិកាស្ទង់តាមរោងចក្រ' },
  nv_config:      { en: 'System Configuration',  km: 'ការកំណត់ប្រព័ន្ធ' },
  nv_audit:       { en: 'Audit log',             km: 'Audit log' },
  pg_net_tree:    { en: 'Network tree',          km: 'មែកធាងបណ្តាញ' },
  pg_setup_hub:   { en: 'System configuration',  km: 'ការកំណត់ប្រព័ន្ធ' },
  sg_gen_plants:  { en: 'Plants',                km: 'រោងចក្រ' },
  sg_gen_meters:  { en: 'Meters',                km: 'នាឡិកាស្ទង់' },
  gsg_master:     { en: 'Master data',           km: 'ទិន្នន័យមេ' },
  gsg_month:      { en: 'Monthly work',          km: 'ការងារប្រចាំខែ' },
  pg_gen_report:  { en: 'Monthly report',        km: 'របាយការណ៍ប្រចាំខែ' },
  pg_gen_plan:    { en: 'Plan',                  km: 'ផែនការ' },
  sg_gen_mb:      { en: 'Main / Backup',         km: 'Main / Backup' },
  sg_gen_test:    { en: 'Status by date',        km: 'ស្ថានភាពតាមថ្ងៃ' },
  sg_gen_formula: { en: 'Formula',               km: 'រូបមន្ត' },
  sg_gen_out:     { en: 'Energy out',        km: 'ថាមពលចេញ' },
  pg_gen_generated: { en: 'Generated energy', km: 'ថាមពលផលិត' },
  pg_gen_imports:   { en: 'Imported energy',  km: 'ថាមពលនាំចូល' },
  pg_setup_plans: { en: 'Plans',                 km: 'ផែនការ' },
  pg_setup_formulas: { en: 'Formulas',           km: 'រូបមន្ត' },
  pg_setup_regs:  { en: 'Reading codes',         km: 'លេខកូដស្រង់អំណាន' },
  pg_setup_tariffs: { en: 'Tariff tables',       km: 'តារាងតម្លៃ' },
  sg_trn_loss:    { en: 'Transmission loss',     km: 'Loss បញ្ជូន' },
  sg_trn_src:     { en: 'Sources',               km: 'ប្រភព' },
  sg_trn_change:  { en: 'Changes',               km: 'ការផ្លាស់ប្តូរ' },
  sg_trn_cutoff:  { en: 'Cut-off',               km: 'ថ្ងៃស្រង់ទិន្នន័យ' },
  sg_trn_sld:     { en: 'SLD',                   km: 'ប្លង់ខ្សែតែមួយ' },
  sg_trn_sites:   { en: 'Sites',                 km: 'ទីតាំង' },
  sg_trn_lines:   { en: 'Lines',                 km: 'ខ្សែបញ្ជូន' },
  sg_dst_feeders: { en: 'Feeders & cabins',      km: 'ទ្វារចរន្ត និងកាប៊ីន' },
  sg_dst_pairs:   { en: 'Pairs & open points',   km: 'គូ និង Open point' },
  sg_dst_check:   { en: 'EDC CHECK',             km: 'EDC CHECK' },
  sg_dst_period:  { en: 'Period check',          km: 'ពិនិត្យរយៈពេល' },
  sg_meter_hes:   { en: 'HES',                   km: 'HES' },
  sg_meter_manual:{ en: 'Manual',                km: 'បញ្ចូលដោយដៃ' },
  sg_meter_upload:{ en: 'Upload',                km: 'Upload' },
  sg_meter_status:{ en: 'Status',                km: 'ស្ថានភាព' },
  sg_bill_upload: { en: 'Upload',                km: 'Upload' },
  sg_bill_links:  { en: 'Links',                 km: 'ការភ្ជាប់' },
  sb_sub:         { en: 'Energy Loss Management', km: 'គ្រប់គ្រងការបាត់បង់ថាមពល' },
});

const Sidebar = (() => {
  let _collapsed = false;

  /* ── Icons: the sample's ICONS object, plus new icons in the same style ── */
  const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    dashboard:   `<svg ${S}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    generation:  `<svg ${S}><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    substation:  `<svg ${S}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    cabinElectric: `<svg ${S}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M14 6l-5 7h4l-1 5 4-7h-4l2-5z"/></svg>`,
    feeder:      `<svg ${S}><path d="M2 9h20"/><path d="M6 9v7"/><path d="M12 9v7"/><path d="M18 9v7"/><path d="M3 16h6"/><path d="M9 16h6"/><path d="M15 16h6"/></svg>`,
    transformer: `<svg ${S}><rect x="4.5" y="1" width="3" height="6" rx="1.5"/><line x1="4.2" y1="2.8" x2="7.8" y2="2.8"/><line x1="4.2" y1="4.5" x2="7.8" y2="4.5"/><rect x="10.5" y="1" width="3" height="6" rx="1.5"/><line x1="10.2" y1="2.8" x2="13.8" y2="2.8"/><line x1="10.2" y1="4.5" x2="13.8" y2="4.5"/><rect x="16.5" y="1" width="3" height="6" rx="1.5"/><line x1="16.2" y1="2.8" x2="19.8" y2="2.8"/><line x1="16.2" y1="4.5" x2="19.8" y2="4.5"/><rect x="2" y="7" width="20" height="2" rx="0.5"/><rect x="0.5" y="10.5" width="2.5" height="8" rx="0.5"/><rect x="21" y="10.5" width="2.5" height="8" rx="0.5"/><rect x="3" y="9" width="18" height="13" rx="0.5"/><path d="M13.5 10.5 L9.5 16 L12 16 L10.5 21 L14.5 15.5 L12 15.5 Z"/></svg>`,
    network:     `<svg ${S}><circle cx="12" cy="5" r="3"/><circle cx="4" cy="19" r="3"/><circle cx="20" cy="19" r="3"/><line x1="12" y1="8" x2="4" y2="16"/><line x1="12" y1="8" x2="20" y2="16"/></svg>`,
    map:         `<svg ${S}><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>`,
    alert:       `<svg ${S}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    trend:       `<svg ${S}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
    report:      `<svg ${S}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
    settings:    `<svg ${S}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    knowledge:   `<svg ${S}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    chevron:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
    layers:      `<svg ${S}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    split:       `<svg ${S}><path d="M12 22V12"/><path d="M12 12L5 4"/><path d="M12 12l7-8"/><polyline points="5 9 5 4 10 4"/><polyline points="14 4 19 4 19 9"/></svg>`,
    checkCircle: `<svg ${S}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    gauge:       `<svg ${S}><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
    database:    `<svg ${S}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`,
    users:       `<svg ${S}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    meterbox:    `<svg ${S}><rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="6" width="10" height="5" rx="1"/><circle cx="12" cy="16" r="2"/></svg>`,
    clipboard:   `<svg ${S}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>`,
  };

  /* ── Pages: every route, its label and its menu (for rights) ── */
  i18n.add({ nv_dlv: { km: 'ការវិភាគ Loss តាមកម្រិត', en: 'Loss analysis by level' } });
  const lossPages = [
    ['overview', 'ទិដ្ឋភាពទូទៅការបាត់បង់', 'Loss overview'],
    ['mv', 'ការបាត់បង់ខាងលើត្រង់ស្វូ', 'MV network'],
    ['lv', 'ការបាត់បង់ខាងក្រោមត្រង់ស្វូ', 'LV network']
  ].map(([key, km, en]) => {
    const label = 'dlv_' + key;
    i18n.add({ [label]: { km, en } });
    return { route: '/dst/loss/' + key, label, menu: 'dst_bill' };
  });
  const PAGES = [
    ...lossPages,
    { route: '/dashboard',         label: 'nav_dashboard',    menu: 'bal' },
    { route: '/gen/plants',        label: 'pg_gen_plants',    menu: 'gen', seg: 'sg_gen_plants', sub: 'gsg_master' },
    { route: '/gen/annual-plan',   label: 'pg_gen_plan',      menu: 'gen', sub: 'gsg_master' },
    { route: '/gen/meters',        label: 'pg_gen_meters',    menu: 'gen', seg: 'sg_m_gen' },   /* own sidebar module «នាឡិកាស្ទង់»; rights still follow the Generation menu */
    { route: '/gen/main-backup',   label: 'pg_gen_mb',        menu: 'gen', seg: 'sg_gen_mb', sub: 'gsg_month' },
    { route: '/gen/energy-out',    label: 'pg_gen_out',       menu: 'gen', seg: 'sg_gen_out', sub: 'gsg_month' },
    { route: '/gen/generated',     label: 'pg_gen_generated', menu: 'gen', sub: 'gsg_month' },
    { route: '/gen/imports',       label: 'pg_gen_imports',   menu: 'gen', sub: 'gsg_month' },
    { route: '/trn/dashboard',     label: 'pg_trn_dash',      menu: 'trn' },
    { route: '/trn/sites',         label: 'pg_trn_sites',     menu: 'trn', seg: 'sg_trn_sites', sub: 'gsg_master' },
    { route: '/trn/feeders',       label: 'pg_trn_bays',      menu: 'trn' },
    { route: '/trn/lines',         label: 'pg_trn_lines',     menu: 'trn', seg: 'sg_trn_lines', sub: 'gsg_master' },
    { route: '/trn/meters',        label: 'pg_trn_meters',    menu: 'trn', seg: 'sg_m_trn' },   /* own sidebar module, like /gen/meters */
    { route: '/trn/loss',          label: 'pg_trn_loss',      menu: 'trn', seg: 'sg_trn_loss', sub: 'gsg_month' },
    { route: '/trn/sources',       label: 'pg_trn_src',       menu: 'trn', seg: 'sg_trn_src', sub: 'gsg_month' },
    /* «ការផ្លាស់ប្តូរបណ្តាញ» hidden: not in the Transmission documents, demo data only — back when the Transmission Dept confirms (2026-12-15)
    { route: '/trn/changes',       label: 'pg_trn_change',    menu: 'trn', seg: 'sg_trn_change', sub: 'gsg_month' }, */
    { route: '/trn/cutoff',        label: 'pg_trn_cutoff',    menu: 'trn', seg: 'sg_trn_cutoff', sub: 'gsg_month' },
    /* «ប្លង់ខ្សែតែមួយ» hidden at the user's request (2026-12-17); code kept, old links open the cut-off page
    { route: '/trn/sld',           label: 'pg_trn_sld',       menu: 'trn', seg: 'sg_trn_sld', sub: 'gsg_month' }, */
    { route: '/trn/substations',   label: 'pg_trn_gs',        menu: 'trn' },
    { route: '/trn/report',        label: 'pg_trn_report',    menu: 'trn', seg: 'sg_rep_loss', sub: 'rsg_loss' },
    /* the monthly loss report: one page per printed part, nested under its name (parent) — rights: Access.reportViews() includes 'trn' */
    { route: '/report/trn-cover',   label: 'pg_rep_trn_cover',   menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-src',     label: 'pg_rep_trn_src',     menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-gs',      label: 'pg_rep_trn_gs',      menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-lines',   label: 'pg_rep_trn_lines',   menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-busbar',  label: 'pg_rep_trn_busbar',  menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-graph',   label: 'pg_rep_trn_graph',   menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-system',  label: 'pg_rep_trn_system',  menu: 'trn', seg: 'sg_trn_system', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-compare', label: 'pg_rep_trn_compare', menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-aux',  label: 'pg_rep_trn_aux',  menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-concept',  label: 'pg_rep_trn_concept',  menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-border',  label: 'pg_rep_trn_border',  menu: 'trn', sub: 'rsg_trn', parent: 'sg_trn_lossrep' },
    { route: '/report/trn-readings', label: 'pg_rep_trn_readings', menu: 'trn', sub: 'rsg_trn' },
    { route: '/report/trn-meters',  label: 'pg_rep_trn_meters',  menu: 'trn', seg: 'sg_trn_meters', sub: 'rsg_trn' },
    { route: '/report/trn-register', label: 'pg_rep_trn_register', menu: 'trn', seg: 'sg_trn_register', sub: 'rsg_trn' },
    { route: '/gen/report',        label: 'pg_gen_report',    menu: 'gen', sub: 'rsg_gen' },
    { route: '/report/gen-monthly', label: 'rp_gf_tab1', menu: 'gen', sub: 'rsg_gen', parent: 'pg_rep_gen_monthly' },
    { route: '/report/gen-dispatch', label: 'rp_gf_tab2', menu: 'gen', sub: 'rsg_gen', parent: 'pg_rep_gen_monthly' },
    { route: '/report/gen-fuel', label: 'rp_gf_tab7', menu: 'gen', sub: 'rsg_gen', parent: 'pg_rep_gen_monthly' },
    { route: '/report/gen-meters',  label: 'pg_rep_gen_meters',  menu: 'gen', sub: 'rsg_gen' },
    { route: '/report/gen-register', label: 'pg_rep_gen_register', menu: 'gen', sub: 'rsg_gen' },
    /* Distribution Department and Loss Management Office forms — rights: Access.reportViews() includes 'dst' */
    ...['lbp', 'edc', 'pp', 'p15', 'trend'].map(key => ({
      route: '/report/dst-' + key, label: 'pg_rep_dst_' + key, menu: 'dst', sub: 'rsg_dst', parent: 'rp_lbp_group',
    })),
    { route: '/report/dst-cabin',   label: 'pg_rep_dst_cabin',   menu: 'dst', sub: 'rsg_dst' },
    { route: '/report/dst-inspect', label: 'pg_rep_dst_inspect', menu: 'dst', sub: 'rsg_dst' },
    { route: '/dst/feeders',       label: 'pg_dst_feeders',   menu: 'dst', seg: 'sg_dst_feeders' },
    { route: '/dst/pairs',         label: 'pg_dst_pairs',     menu: 'dst', seg: 'sg_dst_pairs' },
    { route: '/dst/check',         label: 'pg_dst_check',     menu: 'dst', seg: 'sg_dst_check' },
    { route: '/dst/period',        label: 'pg_dst_period',    menu: 'dst', seg: 'sg_dst_period' },
    { route: '/dst/cabin',         label: 'pg_dst_cabin',     menu: 'dst' },
    { route: '/dst/transformers',  label: 'pg_dst_tr',        menu: 'dst' },
    { route: '/dst/master/plan',   label: 'pg_dstm_plan',      menu: 'dst', dstKind: 'plan' },
    { route: '/dst/alerts',        label: 'pg_dst_alerts',    menu: 'dst' },
    { route: '/dst/province',      label: 'pg_dst_province',  menu: 'dst' },
    { route: '/network/hierarchy', label: 'pg_net_tree',      menu: 'dst' },
    { route: '/bal/levels',        label: 'pg_bal_levels',    menu: 'bal' },
    { route: '/bal/tl-ntl',        label: 'pg_bal_tlntl',     menu: 'bal' },
    { route: '/meter/hes',         label: 'pg_meter_hes',     menu: 'meter', seg: 'sg_meter_hes' },
    { route: '/meter/manual',      label: 'pg_meter_manual',  menu: 'meter', seg: 'sg_meter_manual' },
    { route: '/meter/upload',      label: 'pg_meter_upload',  menu: 'meter', seg: 'sg_meter_upload' },
    { route: '/meter/status',      label: 'pg_meter_status',  menu: 'meter', seg: 'sg_meter_status' },
    ...[['sync', 'nv_dbl_sync'], ['units', 'nv_dbl_units'], ['customers', 'nv_dbl_cust'], ['cabins', 'nv_dbl_cab'], ['meters', 'nv_dbl_meter'], ['consumption', 'nv_dbl_cons'], ['invoices', 'nv_dbl_inv'], ['reconciliation', 'nv_dbl_rec']]
      .map(([k, label]) => ({ route: '/dst/billing/' + k, label, menu: 'dst_bill' })),
    { route: '/bill/upload',       label: 'pg_bill_upload',   menu: 'bill', seg: 'sg_bill_upload' },
    { route: '/bill/links',        label: 'pg_bill_links',    menu: 'bill', seg: 'sg_bill_links' },
    { route: '/setup',             label: 'pg_setup_hub',     menu: 'setup' },
    { route: '/setup/network',     label: 'pg_setup_network', menu: 'setup' },
    { route: '/setup/meters',      label: 'pg_setup_meters',  menu: 'setup' },
    { route: '/setup/formulas',    label: 'pg_setup_formulas', menu: 'setup' },
    { route: '/setup/plans',       label: 'pg_setup_plans',   menu: 'setup' },
    { route: '/setup/registers',   label: 'pg_setup_regs',    menu: 'setup' },
    { route: '/setup/tariffs',     label: 'pg_setup_tariffs', menu: 'setup' },
    { route: '/knowledge',         label: 'nv_kb',            menu: 'help' },
    { route: '/setup/thresholds',  label: 'pg_setup_thresh',  menu: 'setup' },
    { route: '/setup/users',       label: 'pg_setup_users',   menu: 'setup' },
    { route: '/setup/audit',       label: 'pg_setup_audit',   menu: 'setup' },
  ];

  /* ── Sidebar items (order and groups as asked) ── */
  const NAV = [
    { group: 'grp_overview', items: [
      { id: 'dashboard', label: 'nav_dashboard', icon: 'dashboard', route: '/dashboard', routes: ['/dashboard'] },
    ]},
    { group: 'grp_loss', items: [
      { id: 'gen',    label: 'nv_gen',    icon: 'generation',  route: '/gen/plants',  routes: ['/gen/plants', '/gen/annual-plan', '/gen/main-backup', '/gen/energy-out', '/gen/generated', '/gen/imports'], seg: true, expand: true },
      { id: 'trn',    label: 'nv_trn',    icon: 'substation',  route: '/trn/dashboard', routes: ['/trn/dashboard', '/trn/sites', '/trn/lines', '/trn/loss', '/trn/sources', '/trn/cutoff'], seg: true, expand: true },
      { id: 'trn-feeders', label: 'pg_trn_bays', icon: 'feeder', route: '/trn/feeders', routes: ['/trn/feeders'] },
      { id: 'feeder', label: 'nv_feeder', icon: 'feeder',      route: '/dst/feeders', routes: ['/dst/feeders', '/dst/pairs', '/dst/check', '/dst/period'], seg: true },
      { id: 'dlv', label: 'nv_dlv', icon: 'trend', route: lossPages[0].route, routes: lossPages.map(p => p.route), expand: true },
      { id: 'cabin',  label: 'nv_cabin',  icon: 'cabinElectric', route: '/dst/cabin', routes: ['/dst/cabin'] },
      { id: 'dst_tr', label: 'nv_dst_tr', icon: 'transformer', route: '/dst/transformers', routes: ['/dst/transformers'] },
    ]},
    { group: 'grp_plan', items: [
      { id: 'dst_plan', label: 'pg_dstm_plan', icon: 'clipboard', route: '/dst/master/plan', routes: ['/dst/master/plan', '/dst/master'] },
    ]},
    { group: 'grp_dst_bill', items: [
      { id: 'dbl_sync',  label: 'nv_dbl_sync',  icon: 'database',    route: '/dst/billing/sync',           routes: ['/dst/billing/sync'] },
      { id: 'dbl_units', label: 'nv_dbl_units', icon: 'network',     route: '/dst/billing/units',          routes: ['/dst/billing/units'] },
      { id: 'dbl_cust',  label: 'nv_dbl_cust',  icon: 'users',       route: '/dst/billing/customers',      routes: ['/dst/billing/customers'] },
      { id: 'dbl_cab',   label: 'nv_dbl_cab',   icon: 'cabinElectric', route: '/dst/billing/cabins',         routes: ['/dst/billing/cabins'] },
      { id: 'dbl_meter', label: 'nv_dbl_meter', icon: 'meterbox',    route: '/dst/billing/meters',         routes: ['/dst/billing/meters'] },
      { id: 'dbl_cons',  label: 'nv_dbl_cons',  icon: 'trend',       route: '/dst/billing/consumption',    routes: ['/dst/billing/consumption'] },
      { id: 'dbl_inv',   label: 'nv_dbl_inv',   icon: 'report',      route: '/dst/billing/invoices',       routes: ['/dst/billing/invoices'] },
      { id: 'dbl_rec',   label: 'nv_dbl_rec',   icon: 'checkCircle', route: '/dst/billing/reconciliation', routes: ['/dst/billing/reconciliation'] },
    ]},
    { group: 'grp_lossoff', items: [
      { id: 'lbp',       label: 'nv_lbp',       icon: 'trend',     route: '/dst/province',     routes: ['/dst/province'] },
    ]},
    { group: 'grp_gmeter', items: [
      { id: 'meters', label: 'nv_meters', icon: 'meterbox',    route: '/gen/meters',  routes: ['/gen/meters', '/trn/meters'], seg: true },
    ]},
    { group: 'grp_bal', items: [
      { id: 'levels',  label: 'nv_levels',  icon: 'layers',      route: '/bal/levels',  routes: ['/bal/levels'] },
      { id: 'tlntl',   label: 'nv_tlntl',   icon: 'split',       route: '/bal/tl-ntl',  routes: ['/bal/tl-ntl'] },
    ]},
    { group: 'grp_network', items: [
      { id: 'tree',     label: 'nv_tree',     icon: 'network', route: '/network/hierarchy', routes: ['/network/hierarchy'] },
      { id: 'stations', label: 'nv_stations', icon: 'map',     route: '/trn/substations',   routes: ['/trn/substations'] },
    ]},
    { group: 'grp_monitoring', items: [
      { id: 'alerts', label: 'nv_alerts', icon: 'alert', route: '/dst/alerts',   routes: ['/dst/alerts'], badge: true },
    ]},
    { group: 'grp_data', items: [
      { id: 'meter', label: 'nv_meter', icon: 'gauge',    route: '/meter/hes',   routes: ['/meter/hes', '/meter/manual', '/meter/upload', '/meter/status'], seg: true },
      { id: 'bill',  label: 'nv_bill',  icon: 'database', route: '/bill/upload', routes: ['/bill/upload', '/bill/links'], seg: true },
    ]},
    { group: 'grp_reports', items: [
      { id: 'reports', label: 'nav_reports', icon: 'report', route: '/trn/report', routes: ['/trn/report', '/report/trn-cover', '/report/trn-src', '/report/trn-gs', '/report/trn-lines', '/report/trn-busbar', '/report/trn-graph', '/report/trn-system', '/report/trn-compare', '/report/trn-border', '/report/trn-aux', '/report/trn-concept', '/report/trn-readings', '/report/trn-meters', '/report/trn-register', '/gen/report', '/report/gen-monthly', '/report/gen-dispatch', '/report/gen-fuel', '/report/gen-meters', '/report/gen-register', '/report/dst-lbp', '/report/dst-edc', '/report/dst-pp', '/report/dst-p15', '/report/dst-trend', '/report/dst-cabin', '/report/dst-inspect'], expand: true },
    ]},
    { group: 'grp_config', items: [
      { id: 'config', label: 'nv_config', icon: 'settings', route: '/setup', routes: ['/setup', '/setup/network', '/setup/meters', '/setup/formulas', '/setup/plans', '/setup/registers', '/setup/tariffs', '/setup/thresholds', '/setup/users'] },
      { id: 'audit', label: 'nv_audit', icon: 'clipboard', route: '/setup/audit', routes: ['/setup/audit'] },
    ]},
    { group: 'grp_help', items: [
      { id: 'kb', label: 'nv_kb', icon: 'knowledge', route: '/knowledge', routes: ['/knowledge'] },
    ]},
  ];
  const ITEMS = NAV.flatMap(g => g.items.map(it => Object.assign({ group: g.group }, it)));

  /* ── Lookups used by the router, top bar, rights and pages ── */
  function navItemFor(route) { return ITEMS.find(it => it.routes.includes(route)) || null; }
  function findItem(route) {
    const p = PAGES.find(x => x.route === route);
    if (!p) return null;
    const it = navItemFor(route);
    return { route, label: p.label, menu: p.menu, group: p.menu, groupLabel: it ? it.group : 'grp_overview', navLabel: it ? it.label : p.label };
  }
  function groupOf(route) { const p = PAGES.find(x => x.route === route); return p ? p.menu : null; }
  function allItems() { return PAGES.map(p => Object.assign({ group: p.menu }, p)); }
  function groupItems(menu) { return PAGES.filter(p => p.menu === menu && !_hide(p.route)).map(p => ({ route: p.route, label: i18n.t(p.label) })); }
  /* segmented control: sibling pages of the sidebar item */
  function segFor(route) {
    const it = navItemFor(route);
    if (!it || !it.seg) return [];
    const cur = PAGES.find(x => x.route === route);
    return it.routes.map(r => PAGES.find(x => x.route === r)).filter(p => p && (!cur || !cur.sub || p.sub === cur.sub))
      .map(p => ({ route: p.route, label: i18n.t(p.seg || p.label) }));
  }
  /* a Transmission Department user has its dashboard on /dashboard: /trn/dashboard is not listed twice */
  const _trnOnDash = () => typeof Access !== 'undefined' && !Access.isAdmin() && (Access.role() || {}).dept === 'trn';
  const _hide = r => r === '/trn/dashboard' && _trnOnDash();
  /* first page of an item the user can open */
  function _target(it) {
    const ok = r => !_hide(r) && (typeof Access === 'undefined' || Access.canRoute(r));
    if (it.id === 'config') return ok('/setup') ? '/setup' : null;
    return it.routes.find(ok) || null;
  }

  function _alertBadge() {
    if (typeof DataService === 'undefined') return 0;
    return typeof AlertService !== 'undefined' ? AlertService.openCount(DataService.getMonth()) : 0;
  }

  /* expandable item: the item, then its pages under their sub-group labels */
  const _openKey = id => 'sb_open_' + id;
  function _buildExpand(it, to) {
    const ok = r => !_hide(r) && (typeof Access === 'undefined' || Access.canRoute(r));
    const pages = it.routes.map(r => PAGES.find(x => x.route === r)).filter(p => p && ok(p.route));
    const open = Storage.get(_openKey(it.id)) === true || it.routes.includes(Router.current());
    /* groups: a small caption, then its pages on a guide line */
    const groups = [];
    pages.forEach(p => { const g = groups.find(x => x.sub === (p.sub || '')); if (g) g.pages.push(p); else groups.push({ sub: p.sub || '', pages: [p] }); });
    const subItem = p => `<div class="nav-sub-item" data-route="${p.route}" title="${UI.esc(i18n.t(p.seg || p.label))}">${i18n.t(p.seg || p.label)}</div>`;
    /* pages with the same parent: the parent's name, then its pages on a second guide line */
    const list = ps => ps.map((p, i) => {
      if (!p.parent) return subItem(p);
      if (i > 0 && ps[i - 1].parent === p.parent) return '';
      const kids = ps.filter(x => x.parent === p.parent);
      const key = 'sb_open_' + p.parent, open = Storage.get(key) === true || kids.some(x => x.route === Router.current());
      return `<div class="nav-sub-parent${open ? ' open' : ''}" data-sub-parent="${p.parent}" role="button" tabindex="0" aria-expanded="${open}" title="${UI.esc(i18n.t(p.parent))}">
          <span>${i18n.t(p.parent)}</span><span class="nav-sub-caret">${ICONS.chevron || '›'}</span></div>
        <div class="nav-sub-list nav-sub-nested${open ? ' open' : ''}">${kids.map(subItem).join('')}</div>`;
    }).join('');
    const sub = groups.map(g => `<div class="nav-sub-group">${g.sub ? `<div class="nav-sub-label">${i18n.t(g.sub)}</div>` : ''}<div class="nav-sub-list">` +
      list(g.pages) + '</div></div>').join('');
    return `
      <div class="nav-item nav-item-parent${open ? ' open' : ''}" data-route="${to}" data-item="${it.id}" data-expand="${it.id}" title="${UI.esc(i18n.t(it.label))}" aria-expanded="${open}">
        ${ICONS[it.icon] || ''}
        <span class="nav-item-label">${i18n.t(it.label)}</span>
        <span class="nav-caret">${ICONS.chevron || '›'}</span>
      </div>
      <div class="nav-sub${open ? ' open' : ''}" data-sub="${it.id}">${sub}</div>`;
  }
  function _buildNavItem(it) {
    const to = _target(it);
    if (!to) return '';
    if (it.expand) return _buildExpand(it, to);
    const n = it.badge ? _alertBadge() : 0;
    const badge = n ? `<span class="nav-item-badge badge-warn">${n}</span>` : '';
    return `
      <div class="nav-item" data-route="${to}" data-item="${it.id}" title="${UI.esc(i18n.t(it.label))}">
        ${ICONS[it.icon] || ''}
        <span class="nav-item-label">${i18n.t(it.label)}</span>
        ${badge}
      </div>`;
  }

  function render() {
    const $sb = document.getElementById('sidebar');
    if (!$sb) return;
    if (Storage.get('sidebar_collapsed')) { _collapsed = true; $sb.classList.add('collapsed'); }

    const navHTML = NAV.map(g => {
      const items = g.items.map(_buildNavItem).join('');
      const showLabel = g.items.length !== 1 || g.items[0].label !== g.group;
      return items.trim() ? `
      <div class="nav-group">
        ${showLabel ? `<div class="nav-group-label">${i18n.t(g.group)}</div>` : ''}
        ${items}
      </div>` : '';
    }).join('');

    $sb.innerHTML = `
      <div class="sidebar-header">
        <div class="sidebar-logo"><img src="assets/images/icon.png" alt="ELMS" class="sidebar-logo-img"></div>
        <div class="sidebar-app-name">
          <strong>ELMS</strong>
          <span>${i18n.t('sb_sub')}</span>
        </div>
        <button class="sidebar-collapse-btn" id="sidebar-collapse-btn" title="Toggle sidebar">${ICONS.chevron}</button>
      </div>
      <nav class="sidebar-nav" id="sidebar-nav">${navHTML}</nav>
      <div class="sidebar-footer">
        <div class="sidebar-prototype-badge">UI PROTOTYPE · v2</div>
        <div class="sidebar-version">
          <span>v2.0.0</span>
          <span class="sidebar-confidential">CONFIDENTIAL</span>
        </div>
      </div>`;

    $sb.querySelector('#sidebar-collapse-btn').addEventListener('click', toggleCollapse);
    $sb.querySelectorAll('.nav-item[data-route]:not([data-expand])').forEach(el => el.addEventListener('click', () => { closeMobile(); Router.go(el.dataset.route); }));
    $sb.querySelectorAll('.nav-sub-item[data-route]').forEach(el => el.addEventListener('click', () => { closeMobile(); Router.go(el.dataset.route); }));
    $sb.querySelectorAll('[data-sub-parent]').forEach(el => {
      const flip = () => {
        const open = !el.classList.contains('open');
        el.classList.toggle('open', open); el.nextElementSibling.classList.toggle('open', open); el.setAttribute('aria-expanded', open);
        Storage.set('sb_open_' + el.dataset.subParent, open);
      };
      el.addEventListener('click', flip);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    });
    $sb.querySelectorAll('[data-expand]').forEach(el => el.addEventListener('click', () => {
      if (_collapsed) { closeMobile(); Router.go(el.dataset.route); return; }   /* icon only: open the first page */
      const id = el.dataset.expand, $s = $sb.querySelector(`[data-sub="${id}"]`), open = !el.classList.contains('open');
      el.classList.toggle('open', open); $s.classList.toggle('open', open); el.setAttribute('aria-expanded', open);
      Storage.set(_openKey(id), open);
    }));
    setActive(Router.current());
  }

  function toggleCollapse() {
    const $sb = document.getElementById('sidebar');
    _collapsed = !_collapsed;
    $sb.classList.toggle('collapsed', _collapsed);
    Storage.set('sidebar_collapsed', _collapsed);
  }
  function openMobile() {
    document.getElementById('sidebar').classList.add('mobile-open');
    document.getElementById('sidebar-overlay').classList.add('visible');
  }
  function closeMobile() {
    const $s = document.getElementById('sidebar'), $o = document.getElementById('sidebar-overlay');
    if ($s) $s.classList.remove('mobile-open');
    if ($o) $o.classList.remove('visible');
  }

  /* a sub-route marks its parent item active */
  function setActive(route) {
    const it = navItemFor(route);
    document.querySelectorAll('#sidebar .nav-item').forEach(el => el.classList.toggle('active', !!it && el.dataset.item === it.id));
    document.querySelectorAll('#sidebar .nav-sub-item').forEach(el => el.classList.toggle('active', el.dataset.route === route));
    const nested = document.querySelector('#sidebar .nav-sub-nested .nav-sub-item.active')?.parentElement;
    if (nested) {
      nested.classList.add('open');
      nested.previousElementSibling.classList.add('open');
      nested.previousElementSibling.setAttribute('aria-expanded', 'true');
    }
    /* an expandable item is open while one of its pages is shown, otherwise as the user left it */
    ITEMS.filter(x => x.expand).forEach(x => {
      const $p = document.querySelector(`#sidebar [data-expand="${x.id}"]`), $s = document.querySelector(`#sidebar [data-sub="${x.id}"]`);
      if (!$p || !$s) return;
      const open = x.routes.includes(route) || Storage.get(_openKey(x.id)) === true;
      $p.classList.toggle('open', open); $s.classList.toggle('open', open); $p.setAttribute('aria-expanded', open);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const $o = document.getElementById('sidebar-overlay');
    if ($o) $o.addEventListener('click', closeMobile);
  });

  return { render, toggleCollapse, openMobile, closeMobile, setActive, findItem, groupOf, groupItems, allItems, navItemFor, segFor, NAV, PAGES, ICONS };
})();
