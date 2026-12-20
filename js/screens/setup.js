'use strict';
/* ═══════════════════════════════════════════════════════════
   Setup — Menu OMMD › Loss Management › Setup (EDC‑ICT, Oone)
   Network links with dates (SYS-01), meter locations and
   multipliers with the replacement log (SYS-06), alert thresholds
   per department, audit log (SYS-08). Study sections 1, 3 and 4.
   ═══════════════════════════════════════════════════════════ */

i18n.add({
  set_sub:        { en: 'What is connected to what, meter locations and multipliers, alert thresholds and the record of every change.', km: 'អ្វីភ្ជាប់ទៅអ្វី ទីតាំងនាឡិកាស្ទង់ និងមេគុណ កម្រិតជូនដំណឹង និងកំណត់ត្រានៃការកែប្រែទាំងអស់។' },
  lv_plant_gs:    { en: 'Plant → GS (line)',           km: 'រោងចក្រ → GS (ខ្សែ)' },
  lv_plant_fd:    { en: 'Plant → 22 kV feeder (direct supply)', km: 'រោងចក្រ → ទ្វារចរន្ត 22 kV (ផ្គត់ផ្គង់ផ្ទាល់)' },
  lv_gs_gs:       { en: 'GS → GS (line)',              km: 'GS → GS (ខ្សែ)' },
  lv_gs_cd:       { en: 'GS → large customers',        km: 'GS → អតិថិជនធំ' },
  lv_gs_fd:       { en: 'GS → 22 kV feeder',           km: 'GS → ទ្វារចរន្ត 22 kV' },
  lv_fd_cab:      { en: 'Feeder → transformer → cabin', km: 'ទ្វារចរន្ត → ត្រង់ស្វូ → កាប៊ីន' },
  lv_cab_cust:    { en: 'Cabin → customers',           km: 'កាប៊ីន → អតិថិជន' },
  lk_from:        { en: 'From',                        km: 'ពី' },
  lk_to:          { en: 'To',                          km: 'ទៅ' },
  lk_via:         { en: 'Through',                     km: 'តាមរយៈ' },
  lk_since:       { en: 'From date',                   km: 'ចាប់ពីថ្ងៃ' },
  lk_until:       { en: 'Until',                       km: 'ដល់ថ្ងៃ' },
  lk_add:         { en: 'Add link',                    km: 'បន្ថែមការភ្ជាប់' },
  lk_changes:     { en: 'Network changes with dates',  km: 'ការប្រែប្រួលបណ្តាញ តាមកាលបរិច្ឆេទ' },
  lk_level:       { en: 'Link type',                   km: 'ប្រភេទការភ្ជាប់' },
  search:         { en: 'Search',                      km: 'ស្វែងរក' },
  show_all:       { en: 'Show all',                    km: 'បង្ហាញទាំងអស់' },
  showing:        { en: 'Showing {{n}} of {{t}}',      km: 'បង្ហាញ {{n}} ក្នុងចំណោម {{t}}' },
  mp_point:       { en: 'Meter location',              km: 'ទីតាំងនាឡិកាស្ទង់' },
  mp_meter:       { en: 'Meter',                       km: 'នាឡិកាស្ទង់' },
  mp_mult:        { en: 'Multiplier',                  km: 'មេគុណ' },
  mp_dir:         { en: 'Direction',                   km: 'ទិសដៅ' },
  mp_exp:         { en: 'Export',                      km: 'Export' },
  mp_rev:         { en: 'Import (reverse)',            km: 'Import (បញ្ច្រាស)' },
  mp_type:        { en: 'Meter type',                  km: 'ប្រភេទនាឡិកាស្ទង់' },
  mt_hes:         { en: 'Smart Meter · HES',           km: 'Smart Meter · HES' },
  mt_offline:     { en: 'Offline',                     km: 'Offline' },
  mp_edit:        { en: 'Edit',                        km: 'កែប្រែ' },
  mp_rule:        { en: 'Multiplier = CT ratio × VT ratio. A change takes effect from its date; months before it keep the old multiplier.', km: 'មេគុណ = ផលធៀប CT × ផលធៀប VT។ ការកែប្រែមានប្រសិទ្ធភាពចាប់ពីថ្ងៃកែប្រែ ខែមុនៗរក្សាមេគុណចាស់។' },
  mp_log:         { en: 'Meter replacement and multiplier changes', km: 'ការប្តូរនាឡិកាស្ទង់ និងការកែប្រែមេគុណ' },
  ml_replace:     { en: 'Meter replaced',              km: 'ប្តូរនាឡិកាស្ទង់' },
  ml_mult:        { en: 'Multiplier changed',          km: 'កែប្រែមេគុណ' },
  ml_dir:         { en: 'Direction changed',           km: 'កែប្រែទិសដៅ' },
  meter_fault:    { en: 'Meter fault',                 km: 'នាឡិកាស្ទង់ខូច' },
  tr_upgrade:     { en: 'Transformer upgraded to 1,600 kVA', km: 'ដំឡើងត្រង់ស្វូទៅ 1,600 kVA' },
  wiring:         { en: 'Wiring checked on site',      km: 'ពិនិត្យខ្សែនៅនឹងកន្លែង' },
  month_marked:   { en: 'Month marked for recalculation', km: 'ខែត្រូវគណនាឡើងវិញ' },
  th_alert:       { en: 'Alert',                       km: 'ការជូនដំណឹង' },
  th_pct:         { en: 'Above %',                     km: 'លើស %' },
  th_kwh:         { en: 'Minimum kWh',                 km: 'kWh អប្បបរមា' },
  th_days:        { en: 'Days without data',           km: 'ចំនួនថ្ងៃគ្មានទិន្នន័យ' },
  th_to:          { en: 'Sent to',                     km: 'ផ្ញើទៅ' },
  th_ch:          { en: 'Channel',                     km: 'មធ្យោបាយ' },
  th_now:         { en: 'Alerts this month',           km: 'ការជូនដំណឹងខែនេះ' },
  th_rule:        { en: 'An alert is raised when loss is above the % limit and the energy is above the kWh minimum. Alerts are sorted by kWh, so the largest losses come first. A new value applies from its date.', km: 'ការជូនដំណឹងកើតឡើង ពេល Loss លើសកម្រិត % និងថាមពលលើស kWh អប្បបរមា។ ការជូនដំណឹងតម្រៀបតាម kWh ដើម្បីឱ្យ Loss ធំបំផុតនៅមុនគេ។ តម្លៃថ្មីអនុវត្តចាប់ពីថ្ងៃកំណត់។' },
  al_mb:          { en: 'Main vs Backup',              km: 'Main ធៀប Backup' },
  al_missing:     { en: 'Missing reading',             km: 'អំណានបាត់' },
  al_negative:    { en: 'Negative loss',               km: 'Loss អវិជ្ជមាន' },
  al_line:        { en: 'Line loss above the limit',   km: 'Line Loss លើសកម្រិត' },
  al_tr:          { en: 'Transformer loss above the limit', km: 'Loss ត្រង់ស្វូលើសកម្រិត' },
  f_imp22:        { en: '22 kV import',                km: 'នាំចូល 22 kV' },
  f_border:       { en: 'Line to the border',          km: 'ខ្សែដល់ព្រំដែន' },
  al_cabin:       { en: 'Cabin loss',                  km: 'Loss កាប៊ីន' },
  al_feeder:      { en: 'Feeder pair loss',            km: 'Loss គូទ្វារចរន្ត' },
  al_nocheck:     { en: 'No EDC CHECK data',           km: 'គ្មានទិន្នន័យ EDC CHECK' },
  us_sub:         { en: 'Users sign in with their OMMD account. This page sets what each role can do in Loss Management.', km: 'អ្នកប្រើចូលដោយគណនី OMMD។ ទំព័រនេះកំណត់អ្វីដែលតួនាទីនីមួយៗអាចធ្វើក្នុង Loss Management។' },
  us_roles:       { en: 'Roles and rights',            km: 'តួនាទី និងសិទ្ធិ' },
  us_role:        { en: 'Role',                        km: 'តួនាទី' },
  us_scope:       { en: 'Scope',                       km: 'វិសាលភាព' },
  us_n:           { en: 'Users',                       km: 'អ្នកប្រើ' },
  pm_view:        { en: 'View',                        km: 'មើល' },
  pm_enter:       { en: 'Enter',                       km: 'បញ្ចូល' },
  pm_thresh:      { en: 'Edit alert thresholds',       km: 'កែប្រែកម្រិតជូនដំណឹង' },
  us_menus:       { en: 'Access by menu',              km: 'សិទ្ធិតាម Menu' },
  us_list:        { en: 'Users',                       km: 'អ្នកប្រើ' },
  us_login:       { en: 'OMMD account',                km: 'គណនី OMMD' },
  us_name:        { en: 'Name',                        km: 'ឈ្មោះ' },
  us_unit:        { en: 'Unit',                        km: 'អង្គភាព' },
  us_last:        { en: 'Last sign‑in',                km: 'ចូលចុងក្រោយ' },
  us_active:      { en: 'Active',                      km: 'សកម្ម' },
  us_off:         { en: 'Disabled',                    km: 'បិទ' },
  us_add:         { en: 'Add user',                    km: 'បន្ថែមអ្នកប្រើ' },
  us_disable:     { en: 'Disable',                     km: 'បិទ' },
  us_enable:      { en: 'Enable',                      km: 'បើក' },
  us_changerole:  { en: 'Change role',                 km: 'ប្តូរតួនាទី' },
  us_hq:          { en: 'Head office',                 km: 'ទីស្នាក់ការកណ្តាល' },
  us_rule:        { en: 'Click a mark to change a right; it applies at once. Enter and Edit thresholds need View. The OMMD administrator has every right. Each change is recorded in the audit log.', km: 'ចុចលើសញ្ញា ដើម្បីប្តូរសិទ្ធិ ហើយអនុវត្តភ្លាម។ បញ្ចូល និងកែប្រែកម្រិតជូនដំណឹង ត្រូវមានសិទ្ធិមើល។ អ្នកគ្រប់គ្រង OMMD មានសិទ្ធិទាំងអស់។ ការផ្លាស់ប្តូរនីមួយៗត្រូវកត់ក្នុង Audit log។' },
  sc_gen:         { en: 'Plants, Main/Backup, test period and COD, formulas, energy out', km: 'រោងចក្រ Main/Backup រយៈពេលសាកល្បង និង COD រូបមន្ត ថាមពលចេញ' },
  sc_trn:         { en: 'Substations, line/transformer/busbar loss, network changes, energy at substations', km: 'អនុស្ថានីយ៍ Loss ខ្សែ/ត្រង់ស្វូ/busbar ការប្រែប្រួលបណ្តាញ ថាមពលនៅអនុស្ថានីយ៍' },
  sc_dst:         { en: 'Whole department, Loss Office included: loss by province (LBP), feeders, cabins, EDC CHECK, cabin loss, alerts, inspections', km: 'គ្រប់ការងារនាយកដ្ឋាន រួមទាំងការិយាល័យបាត់បង់៖ បាត់បង់តាមអង្គភាព (LBP) ទ្វារចរន្ត កាប៊ីន EDC CHECK Loss កាប៊ីន ការជូនដំណឹង ការចុះពិនិត្យ' },
  sc_prov:        { en: 'Own province only: cabin alerts and loss against the plan', km: 'តែខេត្តខ្លួន៖ ការជូនដំណឹងកាប៊ីន និង Loss ធៀបផែនការ' },
  sc_loss:        { en: 'Office of the Distribution Business Dept · loss by province (LBP), cabin loss, alerts (view only); records site inspections', km: 'ការិយាល័យក្នុងនាយកដ្ឋានអាជីវកម្មចែកចាយ · Loss តាមខេត្ត (LBP) Loss កាប៊ីន ការជូនដំណឹង (មើល) និងកត់ត្រាការចុះពិនិត្យ' },
  sc_mgmt:        { en: 'Dashboard and the five levels, read only', km: 'Dashboard និង ៥ កម្រិត មើលតែប៉ុណ្ណោះ' },
  sc_ict:         { en: 'Setup, HES status, uploads and customer code links', km: 'ការកំណត់ ស្ថានភាព HES ការ Upload និងការភ្ជាប់កូដអតិថិជន' },
  role_prov:      { en: 'Provincial units',            km: 'អង្គភាពខេត្ត' },
  ch_inapp:       { en: 'In App',                      km: 'In App' },
  ch_inapp_mail:  { en: 'In App + email',              km: 'In App + អ៊ីមែល' },
  th_saved:       { en: 'Threshold saved',             km: 'បានរក្សាទុកកម្រិត' },
  au_time:        { en: 'Time',                        km: 'ពេល' },
  au_user:        { en: 'User',                        km: 'អ្នកប្រើ' },
  au_action:      { en: 'Action',                      km: 'សកម្មភាព' },
  au_object:      { en: 'Object',                      km: 'វត្ថុ' },
  au_detail:      { en: 'Detail',                      km: 'ព័ត៌មានលម្អិត' },
  au_upload:      { en: 'Consumption uploaded',        km: 'Upload ថាមពលប្រើប្រាស់' },
  au_manual:      { en: 'Manual reading entered',      km: 'បញ្ចូលអំណានដោយដៃ' },
  au_ack:         { en: 'Alert acknowledged',          km: 'ទទួលស្គាល់ការជូនដំណឹង' },
  au_recalc:      { en: 'Recalculated',                km: 'គណនាឡើងវិញ' },
  au_meter:       { en: 'Meter replaced',              km: 'ប្តូរនាឡិកាស្ទង់' },
  au_thresh:      { en: 'Threshold changed',           km: 'កែប្រែកម្រិតជូនដំណឹង' },
  au_mult:        { en: 'Multiplier changed',          km: 'កែប្រែមេគុណ' },
  au_d_rows:      { en: '742,318 rows · 1,204 codes not linked', km: '742,318 ជួរ · 1,204 កូដមិនទាន់ភ្ជាប់' },
  au_d_reading:   { en: 'Reading 418,220 · month end 24:00', km: 'អំណាន 418,220 · ចុងខែ ២៤:០០' },
  au_d_ack:       { en: 'Backup meter CT checked, values agree after correction', km: 'ពិនិត្យ CT នាឡិកាស្ទង់ Backup តម្លៃត្រូវគ្នាក្រោយកែប្រែ' },
  au_d_recalc:    { en: 'After a multiplier change on GS10', km: 'ក្រោយកែប្រែមេគុណនៅ GS10' },
  au_d_pending:   { en: 'Waiting for the Main vs Backup checks', km: 'រង់ចាំការពិនិត្យ Main ធៀប Backup' },
  au_d_replace:   { en: 'Mitsubishi 31512044 → EDMI 31588210', km: 'Mitsubishi 31512044 → EDMI 31588210' },
  au_d_thresh:    { en: 'Cabin loss 5% · 1,000 kWh',   km: 'Loss កាប៊ីន 5% · 1,000 kWh' },
  au_d_mult:      { en: '1500/5 → 2500/5 · ×300 → ×500', km: '1500/5 → 2500/5 · ×300 → ×500' },
  all_depts:      { en: 'All departments',             km: 'គ្រប់នាយកដ្ឋាន' },
  all_actions:    { en: 'All actions',                 km: 'គ្រប់សកម្មភាព' },
});

/* shared by Setup, Meter data and Billing data screens */
const ElmsPager = (() => {
  const _all = {};
  function slice(key, rows, n = 50) { return _all[key] || (typeof SearchKit !== 'undefined' && SearchKit.query()) ? rows : rows.slice(0, n); }
  function foot(key, shown, total) {
    if (total <= shown) return '';
    return `<div class="pager-line"><span class="muted-sm">${i18n.t('showing', { n: UI.num(shown), t: UI.num(total) })}</span> <button class="btn btn-ghost btn-sm" data-showall="${key}">${i18n.t('show_all')}</button></div>`;
  }
  function bind($c) { $c.querySelectorAll('[data-showall]').forEach(b => b.onclick = () => { _all[b.dataset.showall] = true; Router.reload(); }); }
  function reset(key) { delete _all[key]; }
  return { slice, foot, bind, reset };
})();

i18n.add({
  hub_configure: { en: 'Configure',  km: 'កំណត់' },
  pl_edit:       { en: 'Edit',       km: 'កែប្រែ' },
  fx_sub:        { en: 'Energy and loss formulas by plant and substation, with versions and start dates', km: 'រូបមន្តថាមពល និង Loss តាមរោងចក្រ និងអនុស្ថានីយ មានកំណែ និងថ្ងៃចាប់ផ្តើម' },
  pl_sub:        { en: 'Loss plan by province and monthly energy-out plan, with date and reason for each change', km: 'ផែនការ Loss តាមខេត្ត និងផែនការថាមពលចេញតាមខែ មានកាលបរិច្ឆេទ និងមូលហេតុនៃការកែប្រែនីមួយៗ' },
  hub_sub:       { en: 'Network, meters, alert limits, user rights and the change log', km: 'បណ្តាញ នាឡិកាស្ទង់ កម្រិតជូនដំណឹង សិទ្ធិអ្នកប្រើ និងកំណត់ត្រាការកែប្រែ' },
});

const SetupScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _lv = 'all', _q = '', _dept = 'all', _mtype = 'all', _auDept = 'all', _auAct = 'all', _last = '';

  /* ── System configuration hub (sample settings-hub cards) ── */
  const HUB = [
    { route: '/setup/network',    icon: 'network',   label: 'pg_setup_network',    desc: ['GS, ទ្វារចរន្ត, គូទ្វារចរន្ត, Open point និងកាប៊ីន', 'GS, feeders, feeder pairs, open points and cabins'] },
    { route: '/setup/meters',     icon: 'gauge',     label: 'pg_setup_meters',     desc: ['ចំណុចវាស់ មេគុណ និងប្រភេទ HES / Offline', 'Metering points, multipliers and HES / Offline type'] },
    { route: '/setup/formulas',   icon: 'function',  label: 'pg_setup_formulas',   desc: ['រូបមន្តថាមពល និង Loss តាមរោងចក្រ និងអនុស្ថានីយ មានកំណែ និងថ្ងៃចាប់ផ្តើម', 'Energy and loss formulas by plant and substation, with versions and start dates'] },
    { route: '/setup/plans',      icon: 'trend-down', label: 'pg_setup_plans',     desc: ['ផែនការ Loss តាមខេត្ត និងផែនការថាមពលចេញប្រចាំខែ ឆ្នាំ ២០២៦', 'Loss plan by province and the monthly energy-out plan for 2026'] },
    { route: '/setup/registers',  icon: 'gauge',     label: 'pg_setup_regs',       desc: ['ថ្នាក់នាឡិកា kWh ឬ kVar និងលេខកូដ', 'Meter register kWh or kVar and its code'] },
    { route: '/setup/tariffs',    icon: 'clipboard', label: 'pg_setup_tariffs',    desc: ['តារាងតម្លៃ និងតម្លៃតាមថ្ងៃ', 'Tariff tables and rates by date'] },
    { route: '/setup/thresholds', icon: 'sliders',   label: 'pg_setup_thresh', desc: ['កម្រិតជូនដំណឹង % និង kWh តាមកម្រិត', 'Alert limits in % and kWh by level'] },
    { route: '/setup/users',      icon: 'users',     label: 'pg_setup_users',      desc: ['សិទ្ធិ មើល បញ្ចូល និងកែប្រែកម្រិត តាមតួនាទី', 'View, enter and threshold rights by role'] },
  ];
  /* Generation Dept: settings in the order of its work; the audit log shows its own changes */
  const _isGen = () => !Access.isAdmin() && (Access.me() || {}).role === 'role_gen';
  const GEN_ORDER = ['/setup/registers', '/setup/tariffs', '/setup/formulas', '/setup/thresholds'];
  /* Transmission Dept: its settings from the «2 . Calculation» files, in the order of its work */
  const _isTrn = () => !Access.isAdmin() && (Access.me() || {}).role === 'role_trn';
  const TRN_ORDER = ['/setup/formulas', '/setup/plans', '/setup/thresholds', '/setup/registers'];
  const TRN_DESC = {
    '/setup/formulas':   ['រូបមន្ត Loss តាមកម្រិត · Impedance ខ្សែព្រំដែន · រោងចក្រនាំចូល 22 kV', 'Loss formulas by level · border line impedance · 22 kV import plants'],
    '/setup/plans':      ['ផែនការ Loss ប្រព័ន្ធបញ្ជូនតាមកម្រិត និង Loss ជាក់ស្តែង ២០២១–២០២៥', 'Transmission loss plan by level and actual loss 2021–2025'],
    '/setup/thresholds': ['ថ្ងៃស្រង់អំណាន (ចុងខែ និងថ្ងៃទី ២៧) · អំណានបាត់ · Loss អវិជ្ជមាន · Line និងត្រង់ស្វូលើស 1%', 'Reading days (month end and day 27) · missing reading · negative loss · line and transformer above 1%'],
    '/setup/registers':  ['លេខកូដស្រង់អំណាន ប្រើរួមជាមួយនាឡិកាស្ទង់រោងចក្រ · បន្ថែម និងកែប្រែ', 'Reading codes, shared with the plant meters · add and edit'],
  };
  const _hubList = () => { const l = HUB.filter(h => Access.canRoute(h.route));
    return _isGen() ? GEN_ORDER.map(r => l.find(h => h.route === r)).filter(Boolean) : _isTrn() ? TRN_ORDER.map(r => l.find(h => h.route === r)).filter(Boolean) : l; };
  function _hub($c) {
    const cards = _hubList().map(h => `
      <div class="settings-hub-card" data-go="${h.route}">
        <div class="settings-hub-card-icon">${UI.icon(h.icon)}</div>
        <div class="settings-hub-card-title">${i18n.t(h.label)}</div>
        <div class="settings-hub-card-desc">${_isTrn() && TRN_DESC[h.route] ? L(TRN_DESC[h.route][0], TRN_DESC[h.route][1]) : h.route === '/setup/formulas' && Access.formulaViews().join() === 'dst' ? L('រូបមន្ត Loss ចែកចាយ និង Loss កាប៊ីន តាមឯកសារ LBP និង EDC Check', 'Distribution and cabin loss formulas from the LBP and EDC Check documents') : h.route === '/setup/plans' && ['role_dst', 'role_loss'].includes((Access.role() || {}).role) ? L('ផែនការ Loss EDC ភ្នំពេញ និង ១៥ ខេត្ត · Budget kWh ២០២៤–២០២៦ ពី LBP', 'Loss plan for EDC, Phnom Penh and 15 provinces · budget kWh 2024–2026 from LBP') : h.route === '/setup/formulas' && Access.formulaViews().join() === 'gen' ? L('បញ្ជីរូបមន្តថាមពលចេញ មានកំណែ និងថ្ងៃចាប់ផ្តើម · រោងចក្រជ្រើសរូបមន្តពេលបង្កើត', 'Energy-out formulas with versions and start dates · a plant chooses one when it is created') : h.route === '/setup/thresholds' && AlertService.depts().length === 1 ? L('កម្រិតជូនដំណឹង % និង kWh', 'Alert limits in % and kWh') : L(h.desc[0], h.desc[1])}</div>
        <div style="margin-top:auto;padding-top:12px;"><span class="btn btn-ghost" style="font-size:0.8125rem;padding:6px 12px;">${i18n.t('hub_configure')} →</span></div>
      </div>`).join('');
    $c.innerHTML = `<div class="page-header"><div class="page-header-row"><div><h1>${i18n.t('nv_config')}</h1>${Access.isAdmin() ? `<p>${i18n.t('hub_sub')}</p>` : ''}</div></div></div>
      <div class="settings-hub-grid">${cards}</div>`;
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  function mount(params, path) {
    if (path !== _last) { _q = ''; _last = path; }
    const $c = document.getElementById('content');
    if (path === '/setup') { _hub($c); return; }
    const page = { '/setup/network': _network, '/setup/meters': _meters, '/setup/formulas': _formulas, '/setup/plans': _plans, '/setup/registers': _regs, '/setup/tariffs': _tariffs, '/setup/thresholds': _thresh, '/setup/users': _users, '/setup/audit': _audit }[path] || _network;
    const body = page();
    /* same layout as the sample shown to EDC: back button, title, list of settings on the left, the setting on the right */
    const nav = _hubList().map(h =>
      `<a class="settings-subnav-item${h.route === path ? ' active' : ''}" data-go="${h.route}"><span class="settings-subnav-icon">${UI.icon(h.icon)}</span><span>${i18n.t(h.label)}</span></a>`).join('');
    /* Audit log has its own place in the sidebar: no settings list beside it */
    if (path === '/setup/audit') { $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: '', actions: body.actions || '', month: false, bar: false }) + body.html; UI.bindPage($c); ElmsPager.bind($c); if (body.bind) body.bind($c); return; }
    $c.innerHTML = UI.pageHeader({ title: UI.titleFor(path), sub: '', actions: body.actions || '', month: false, bar: false }) +
      `<div class="settings-page-layout">
        <div class="settings-page-subnav"><div class="settings-subnav-card">${nav}</div></div>
        <div class="settings-page-content">${body.html}</div>
      </div>`;
    $c.querySelectorAll('.settings-subnav-item[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
    UI.bindPage($c);
    ElmsPager.bind($c);
    if (body.bind) body.bind($c);
  }

  const deptSel = (id, v) => `<select class="filter-select" id="${id}"><option value="all">${i18n.t('all_depts')}</option>${['gen', 'trn', 'dst'].map(d => `<option value="${d}" ${v === d ? 'selected' : ''}>${UI.deptLabel(d)}</option>`).join('')}</select>`;


  /* ═══ Formulas (configuration, not monthly results) ═══
     Generation: formula per plant with versions (moved from Generation).
     Transmission: the loss formulas in use (moved from Transmission Loss). */
  let _fxView = null, _fxFor = null, _formulaPlant = '';
  function formulaView(v) { _fxView = v; const me = Access.me(); _fxFor = me && me.login; }
  function _formulas() {
    const views = Access.formulaViews();
    const me = Access.me();
    if (_fxFor !== (me && me.login) || !views.includes(_fxView)) { _fxFor = me && me.login; if (!views.includes(_fxView)) _fxView = views[0]; }
    const edit = Access.canEditFormula(_fxView);
    const seg = views.length > 1 ? `<div class="view-switcher">${views.map(v => `<button class="view-btn${v === _fxView ? ' active' : ''}" data-fxv="${v}">${i18n.t(v === 'gen' ? 'rv_gen' : v === 'dst' ? 'rv_dst' : 'rv_trn')}</button>`).join('')}</div>` : '';
    const ro = edit ? '' : `<span class="badge badge-neutral">${UI.icon('lock')} ${L('មើលប៉ុណ្ណោះ', 'Read only')}</span>`;
    const newBtn = id => edit ? `<button class="btn btn-primary btn-sm" id="${id}">${UI.icon('plus')} ${i18n.t('new_version')}</button>` : ro;
    const body = _fxView === 'gen' ? _fxGen(newBtn) : _fxView === 'dst' ? _fxDst() : _fxTrn(newBtn);
    return {
      month: false,
      html: (seg ? `<div class="formula-seg" style="margin-bottom:var(--space-md);display:flex;align-items:center;gap:12px;">${seg}<span class="muted-sm">${L('រូបមន្តជាការកំណត់ មិនមែនលទ្ធផលប្រចាំខែទេ', 'Formulas are configuration, not monthly results')}</span></div>` : '') + body.html,
      bind($c) {
        $c.querySelectorAll('[data-fxv]').forEach(b => b.onclick = () => { _fxView = b.dataset.fxv; Router.reload(); });
        body.bind($c);
      },
    };
  }

  /* ═══ Distribution: the loss formulas of the department's own documents (read only) ═══
     LBP 09-2026 (Loss Office letter), P548 / K022 (cabin Bill vs EDC Check), minutes 19-11-2026.
     Each row shows a worked example from the document so the formula can be checked by eye. */
  function _fxDst() {
    const pct = v => v === null || v === undefined || !isFinite(v) ? '—' : v.toFixed(2) + '%';
    const lbp = typeof DstLbp !== 'undefined' ? DstLbp : null;
    const mi = lbp ? +lbp.LAST.slice(5) - 1 : 8, mName = lbp ? UI.monthLabel(lbp.LAST) : '';
    const one = lbp && lbp.month('edc', 2026, mi), acc = lbp && lbp.span('edc', 2026, 0, mi), pl = lbp && lbp.plan('edc', 2026);
    const h = (DstData.CABIN_HIST || {}).P548, y = h && h.years[2025];
    const cab = y ? (() => { const c = y.check.reduce((t, v) => t + (v || 0), 0), sl = y.sale.reduce((t, v, i) => t + (y.check[i] ? v : 0), 0); return c ? (c - sl) / c * 100 : null; })() : null;
    const src = t => `<span class="muted-sm">${t}</span>`;
    const rows = [
      [`<strong>${L('Loss អង្គភាព (ប្រចាំខែ)', 'Unit loss (month)')}</strong>`, `<code class="expr">Loss = ${L('ចែកចាយ', 'Dispatch')} − ${L('លក់', 'Sales')} · Loss % = Loss ÷ ${L('ចែកចាយ', 'Dispatch')} × 100</code>`,
        L('EDC · ខេត្ត · សាខា', 'EDC · province · branch'), src('LBP 09-2026'), one ? `EDC ${mName}: <strong>${pct(one.pct)}</strong>` : '—'],
      [`<strong>${L('Loss បង្គរ', 'Accumulated loss')}</strong>`, `<code class="expr">Σ Loss ${L('ពីខែមករា', 'from January')} ÷ Σ ${L('ចែកចាយ ពីខែមករា', 'dispatch from January')} × 100</code>`,
        L('EDC · ខេត្ត · សាខា', 'EDC · province · branch'), src(L('LBP 09-2026 · ជួរបង្គរ', 'LBP 09-2026 · accumulated column')), acc ? `EDC ${L('មករា', 'Jan')}–${mName}: <strong>${pct(acc.pct)}</strong>` : '—'],
      [`<strong>${L('ផែនការ Loss', 'Loss plan')}</strong>`, `<code class="expr">(Budget ${L('ចែកចាយ', 'dispatch')} − Budget ${L('លក់', 'sales')}) ÷ Budget ${L('ចែកចាយ', 'dispatch')} × 100</code>`,
        L('EDC · ខេត្ត', 'EDC · province'), src(L('LBP 09-2026 · ជួរ Budget', 'LBP 09-2026 · Budget column')), pl ? `EDC 2026: <strong>${pct(pl.pct)}</strong>` : '—'],
      [`<strong>${L('Loss កាប៊ីន', 'Cabin loss')}</strong>`, `<code class="expr">(EDC Check − Sales) ÷ EDC Check × 100</code>`,
        L('ត្រង់ស្វូ → កាប៊ីន', 'Transformer → cabin'), src('P548.pdf · k022.pdf'), cab !== null ? `P548 2025: <strong>${pct(cab)}</strong>` : '—'],
    ];
    const card = UI.card({ title: L('រូបមន្ត Loss ចែកចាយ', 'Distribution loss formulas'),
      sub: L('តាមឯកសារនាយកដ្ឋានអាជីវកម្មចែកចាយ · ឧទាហរណ៍គណនាពីតួលេខក្នុងឯកសារ', 'From the Distribution Business Dept documents · examples worked out from the document figures'),
      right: `<span class="badge badge-neutral">${UI.icon('lock')} ${L('តាមឯកសារ · មើលប៉ុណ្ណោះ', 'From the documents · read only')}</span>`,
      body: UI.table([{ label: i18n.t('formula') }, { label: L('កន្សោម', 'Expression') }, { label: L('កម្រិត', 'Level') }, { label: L('ប្រភព', 'Source') }, { label: L('ឧទាហរណ៍', 'Example') }], rows) +
        `<div class="note-line">${L('ការកែរូបមន្ត ស្នើតាមនាយកដ្ឋានអាជីវកម្មចែកចាយ និងការិយាល័យគ្រប់គ្រងការបាត់បង់ · មិនកែក្នុងប្រព័ន្ធ', 'A formula change is requested through the Distribution Business Dept and the Loss Office · not edited in ELMS')}</div>`, cls: 'mb-md' });
    const scope = UI.card({ title: L('វិសាលភាពគណនា', 'What is counted'), sub: L('កំណត់ហេតុអង្គប្រជុំ ១៩-១១-២០២៦', 'Minutes 19-11-2026'),
      body: `<ul class="muted-list" style="margin:0;padding-left:18px;line-height:1.8">
        <li>${L('Loss ចែកចាយ រាប់ពីត្រង់ស្វូចុះមក (អនុស្ថានីយ៍ (GS) → ទ្វារចរន្ត 22 kV → ត្រង់ស្វូ → កាប៊ីន → អតិថិជន)', 'Distribution loss is counted from the transformer down (Substation (GS) → Feeder 22 kV → Transformer → Cabin → Customer)')}</li>
        <li>${L('ទិន្នន័យ៖ របាយការណ៍ Loss តាមកាប៊ីនប្រចាំខែ ដែល EDC-ICT ផ្ញើ (EDC Check ធៀបការលក់)', 'Data: the monthly loss-by-cabin report sent by EDC-ICT (EDC Check vs sales)')}</li>
        <li>${L('សាខាមិនគណនា Loss ទេ មានតែចុះពិនិត្យ និងរាយការណ៍ · ការិយាល័យបាត់បង់ ពិនិត្យគ្រប់អង្គភាពពីប្រវត្តិចាប់ពីឆ្នាំ ២០២៤', 'Branches do not calculate loss; they inspect and report · the Loss Office checks every unit from the history since 2024')}</li>
        <li>${L('Loss បច្ចេកទេស (TL) ឬមិនមែនបច្ចេកទេស (NTL) កំណត់ដោយការចុះពិនិត្យនៅទីតាំង', 'Technical (TL) or non-technical (NTL) loss is decided by a site inspection')}</li>
        <li>${L('ការផ្ទេរបន្ទុកក្នុងខែ ដែលមិនទាន់កែក្នុងប្រព័ន្ធ ធ្វើឲ្យ Loss កាប៊ីនខុស (អាចអវិជ្ជមាន)', 'A load transfer during the month that is not yet updated makes the cabin loss wrong (it can be negative)')}</li>
      </ul>` });
    return { html: card + scope, bind() {} };
  }

  /* ═══ Plans: Distribution loss plan and Generation energy-out plan, 2026 ═══ */
  let _plView = 'dst', _plYear = 2026;
  function _plans() {
    const P = SetupData.plans();
    const edDst = Access.canEditPlan('dst'), edGen = Access.canEditPlan('gen');
    const r0 = Access.role(), own = !Access.isAdmin() && r0 && ({ role_gen: 'gen', role_trn: 'trn', role_dst: 'dst', role_prov: 'dst', role_loss: 'dst' })[r0.role];
    if (own) _plView = own;
    if (_plView === 'trn') return _plansTrn(own);
    const seg = own ? '' : `<div class="view-switcher">${[['dst', 'rv_dst'], ['gen', 'rv_gen'], ['trn', 'rv_trn']].map(([k, l]) => `<button class="view-btn${_plView === k ? ' active' : ''}" data-plv="${k}">${i18n.t(l)}</button>`).join('')}</div>`;
    const ro = `<span class="badge badge-neutral">${UI.icon('lock')} ${L('មើលប៉ុណ្ណោះ', 'Read only')}</span>`;
    const btn = (kind, key) => `<button class="btn btn-ghost btn-sm" data-pl="${kind}|${key}">${i18n.t('pl_edit')}</button>`;
    const genSet = P.gen.filter(g => g.gwh !== null).length;
    let body;
    if (_plView === 'dst') {
      /* LBP 09-2026: every unit has a Budget (dispatch, sales) for 2024, 2025 and 2026; 2026 is the plan in use (editable),
         earlier years are shown from the document, read only */
      const lbp = typeof DstLbp !== 'undefined' ? DstLbp : null;
      const Y = _plYear, cur = Y === 2026, edY = edDst && cur;
      const lid = ab => { const u = lbp && lbp.UNITS.find(x => x.ab === ab && !x.parent); return u ? u.id : null; };
      const bud = ab => { const id = lid(ab); return id ? lbp.plan(id, Y) : null; };
      const kwh = v => v ? UI.num(v) : '—';
      const row = (name, ab, code, val, hl) => { const b = bud(ab), pv = cur ? val : b ? b.pct : null;
        const off = cur && b && Math.abs(b.pct - val) >= 0.01;
        return { cls: hl ? 'row-hl' : '', cells: [hl ? `<strong>${name}</strong>` : name, code,
          (pv === null ? '—' : (hl ? `<strong>${pv.toFixed(2)}%</strong>` : pv.toFixed(2) + '%')) + (off ? ` <span class="badge badge-warning" title="${L('ខុសពី Budget kWh ក្នុង LBP', 'Differs from the LBP budget kWh')}: ${b.pct.toFixed(2)}%">!</span>` : ''),
          b ? kwh(b.d) : '—', b ? kwh(b.s) : '—', edY ? btn('dst', ab) : ''] }; };
      const rows = [row(L('សរុប EDC', 'EDC total'), 'EDC', '—', P.edc, true), row(L('ក្រុងភ្នំពេញ', 'Phnom Penh'), 'PP', 'PP', P.pp, true), row(L('សរុប ១៥ ខេត្ត', '15 provinces total'), '15P', '—', P.p15, true)]
        .concat(P.provinces.map(x => row(`<span style="padding-left:14px">${L(x.km, x.en)}</span>`, x.ab, x.ab, x.plan)));
      const yrs = `<div class="view-switcher">${[2026, 2025, 2024].map(y => `<button class="view-btn${y === Y ? ' active' : ''}" data-ply="${y}">${y}</button>`).join('')}</div>`;
      body = UI.card({ title: L(`ផែនការ Loss ចែកចាយ ${Y}`, `Distribution loss plan ${Y}`),
        sub: L(`EDC សរុប ភ្នំពេញ និង ${P.provinces.length} ខេត្ត · % = (Budget ចែកចាយ − Budget លក់) ÷ Budget ចែកចាយ · Budget ពី LBP 09-2026`, `EDC total, Phnom Penh and ${P.provinces.length} provinces · % = (budget dispatch − budget sales) ÷ budget dispatch · budget from LBP 09-2026`),
        right: `<span style="display:flex;gap:8px;align-items:center">${yrs}${edY ? '' : cur ? ro : `<span class="badge badge-neutral">${UI.icon('lock')} ${L('ពី LBP · មើលប៉ុណ្ណោះ', 'From LBP · read only')}</span>`}</span>`,
        body: UI.table([{ label: L('ទីតាំង', 'Location') }, { label: L('កូដ', 'Code') }, { label: L(`ផែនការ ${Y}`, `Plan ${Y}`), align: 'r' }, { label: L('Budget ចែកចាយ (kWh)', 'Budget dispatch (kWh)'), align: 'r' }, { label: L('Budget លក់ (kWh)', 'Budget sales (kWh)'), align: 'r' }, { label: '' }], rows), cls: 'mb-md' });
    } else {
      const rows = P.gen.map(g => ({ cells: [UI.monthLabel(g.m), g.gwh === null ? `<span class="muted-sm">${i18n.t('pa_no_plan')}</span>` : `<strong>${UI.num(g.gwh * 1000, 1)}</strong>`,
        DataService.MONTHS.includes(g.m) ? UI.mwh(DataService.balance(g.m).aTrn, 1) : '—', edGen ? btn('gen', g.m) : ''] }));
      body = UI.card({ title: L('ផែនការថាមពលចេញប្រចាំខែ ២០២៦', 'Monthly energy-out plan 2026'), sub: L(`MWh · បានកំណត់ ${genSet} ក្នុង ១២ ខែ · បង្ហាញជាខ្សែផែនការលើក្រាហ្វ ផែនការធៀបជាក់ស្តែង`, `MWh · ${genSet} of 12 months set · drawn as the plan line on the plan vs actual chart`), right: edGen ? '' : ro,
        body: UI.table([{ label: i18n.t('month') }, { label: L('ផែនការ (MWh)', 'Plan (MWh)'), align: 'r' }, { label: L('ជាក់ស្តែង ប្រគល់ទៅប្រព័ន្ធបញ្ជូន (MWh)', 'Actual handed to Transmission (MWh)'), align: 'r' }, { label: '' }], rows), cls: 'mb-md' });
    }
    const log = P.log.filter(x => x.kind === _plView);
    const nm = (k, key) => k === 'gen' ? UI.monthLabel(key) : key === 'EDC' ? L('សរុប EDC', 'EDC total') : key === 'PP' ? L('ក្រុងភ្នំពេញ', 'Phnom Penh') : key === '15P' ? L('សរុប ១៥ ខេត្ត', '15 provinces total') : (P.provinces.find(x => x.ab === key) ? L(P.provinces.find(x => x.ab === key).km, P.provinces.find(x => x.ab === key).en) : key);
    const fmt = (k, v) => v === null || v === undefined ? '—' : k === 'gen' ? UI.num(v * 1000, 1) + ' MWh' : (+v).toFixed(2) + '%';
    const logCard = UI.card({ title: L('ប្រវត្តិការកែប្រែ', 'Change history'), sub: L('កាលបរិច្ឆេទ មូលហេតុ និងអ្នកកែប្រែ · កត់ក្នុង Audit log ផងដែរ', 'Date, reason and who changed it · also written to the audit log'),
      body: UI.table([{ label: L('កាលបរិច្ឆេទ', 'Date') }, { label: L('ធាតុ', 'Item') }, { label: L('ពី', 'From'), align: 'r' }, { label: L('ទៅ', 'To'), align: 'r' }, { label: i18n.t('reason') }, { label: i18n.t('mn_by') }],
        log.map(x => [x.date, nm(x.kind, x.key), fmt(x.kind, x.old), fmt(x.kind, x.value), UI.esc(x.reason), UI.esc(x.by)]), { empty: L('មិនទាន់មានការកែប្រែ', 'No changes yet') }) });
    return {
      month: false,
      html: `<div style="margin-bottom:var(--space-md);display:flex;align-items:center;gap:12px;">${seg}<span class="muted-sm">${L('ផែនការជាការកំណត់ មានថ្ងៃ និងមូលហេតុរាល់ការកែប្រែ', 'Plans are configuration · every change has a date and a reason')}</span></div>` + body + logCard,
      bind($c) {
        $c.querySelectorAll('[data-plv]').forEach(b => b.onclick = () => { _plView = b.dataset.plv; Router.reload(); });
        $c.querySelectorAll('[data-ply]').forEach(b => b.onclick = () => { _plYear = +b.dataset.ply; Router.reload(); });
        $c.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => {
          const [kind, key] = b.dataset.pl.split('|');
          if (!Access.canEditPlan(kind)) return;
          const cur = kind === 'gen' ? P.gen.find(g => g.m === key).gwh : key === 'EDC' ? P.edc : key === 'PP' ? P.pp : key === '15P' ? P.p15 : P.provinces.find(x => x.ab === key).plan;
          UI.formModal({
            title: i18n.t('pl_edit') + ' · ' + nm(kind, key),
            fields: [
              { id: 'value', label: kind === 'gen' ? L('ផែនការ (MWh)', 'Plan (MWh)') : L('ផែនការ Loss (%)', 'Loss plan (%)'), type: 'number', step: kind === 'gen' ? 'any' : '0.01', half: true, value: cur === null ? '' : kind === 'gen' ? cur * 1000 : cur },
              { id: 'date', label: L('កាលបរិច្ឆេទ', 'Date'), type: 'date', half: true, value: new Date().toISOString().slice(0, 10) },
              { id: 'reason', label: i18n.t('reason'), type: 'textarea' },
            ],
            validate: v => {
              if (v.value === '' && kind !== 'gen') return L('សូមបញ្ចូលតម្លៃ', 'Enter a value');
              const n = parseFloat(v.value);
              if (v.value !== '' && (isNaN(n) || n < 0 || (kind === 'dst' && n > 100))) return L('តម្លៃមិនត្រឹមត្រូវ', 'The value is not valid');
              if (!v.date) return L('សូមបញ្ចូលកាលបរិច្ឆេទ', 'Enter the date');
              if (!v.reason) return L('សូមបញ្ចូលមូលហេតុ', 'Enter the reason');
              return '';
            },
            onSave: v => {
              const entered = parseFloat(v.value);
              const val = v.value === '' ? null : kind === 'gen' ? entered / 1000 : entered;
              const by = (AuthService.getUser() || {}).name || '—';
              SetupData.setPlan(kind, key, val, v.date, v.reason, by);
              DataService.logAudit(L('កែប្រែផែនការ', 'Plan changed'), nm(kind, key), fmt(kind, cur) + ' → ' + fmt(kind, val) + ' · ' + v.reason, kind === 'gen' ? 'gen' : 'dst');
              Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
            },
          });
        });
      },
    };
  }

  /* ═══ Generation: energy-out formulas (GenFormula), same layout as the sample shown to EDC ═══
     A list of formulas, each with versions and start dates. A plant chooses its formula
     in the plant form. No approval step: a version takes effect on its start date. */
  let _fxSel = '';
  function _fxGen(newBtn) {
    const list = GenFormula.lib();
    if (_fxSel && !list.some(f => f.id === _fxSel)) _fxSel = '';   /* default: all formulas */
    const F = GenFormula.get(_fxSel);
    const vers = F ? GenFormula.fxVersions(F.id) : [];
    const cur = F ? GenFormula.fxCurrent(F.id) : null;
    const show = cur || vers[vers.length - 1];
    const canEdit = Access.canEditFormula('gen');
    const ST = { current: ['badge-success', L('កំពុងប្រើ', 'In use')], old: ['badge-neutral', L('បានជំនួស', 'Replaced')], future: ['badge-info', L('នឹងចូលជាធរមាន', 'Starts later')] };
    const plants = F ? GenFormula.usedBy(F.id).map(pid => GenReport.find(pid)).filter(Boolean) : [];
    const verRows = vers.slice().reverse().map(v => { const st = GenFormula.state(v);
      return { cls: st === 'current' ? 'row-hl' : '', cells: [
        `<strong>${v.ver}</strong>`, `<code class="expr">${UI.esc(GenFormula.expr(v.terms))}</code>`, `<span style="white-space:nowrap">${v.from}</span>`, UI.esc(v.ref),
        `<span class="badge ${ST[st][0]}">${ST[st][1]}</span>`,
        canEdit ? `<button class="btn btn-ghost btn-sm" data-fx-edit="${v.id}">${L('កែប្រែ', 'Edit')}</button>` : '',
      ] }; });
    const termRows = show ? show.terms.map(y => [
      `<strong>${UI.esc(y.name)}</strong>`, y.sign === '-' ? '−' : '+', UI.esc(GenFormula.pointLabel(y.meter, y.line)), `<code>${UI.esc(y.reg)}</code>`,
    ]) : [];
    const plantRows = plants.map(p => [`<strong>${UI.esc(p.name)}</strong>`, UI.esc(p.code || GenReport.METER_CODE[p.name] || '—'), UI.esc(p.src || ''), UI.esc(p.type || '')]);
    const opts = `<option value=""${!_fxSel ? ' selected' : ''}>${L('រូបមន្តទាំងអស់', 'All formulas')} (${list.length})</option>` + list.map(f => `<option value="${f.id}"${f.id === _fxSel ? ' selected' : ''}>${UI.esc(f.name)} (${GenFormula.usedBy(f.id).length})</option>`).join('');
    const head = `<div class="formula-head">
          <label class="month-select"><span>${i18n.t('formula')}</span>
            <select class="filter-select" id="fx-pick" style="min-width:300px">${opts}</select></label>
          ${canEdit ? `<div style="margin-left:auto;display:flex;gap:8px">
            ${F ? `<button class="btn btn-ghost btn-sm" id="fx-rename">${L('កែប្រែឈ្មោះ', 'Rename')}</button>` : ''}
            <button class="btn btn-ghost btn-sm" id="fx-create">${UI.icon('plus')} ${L('បង្កើតរូបមន្ត', 'Create formula')}</button></div>` : ''}
        </div>`;
    if (!F) {
      /* all formulas: one row each; open a row to see its versions, terms and plants */
      const rows = list.map(f => { const c = GenFormula.fxCurrent(f.id) || GenFormula.fxVersions(f.id).slice(-1)[0]; const vs = GenFormula.fxVersions(f.id); const n = GenFormula.usedBy(f.id);
        return { attrs: `data-fx-open="${f.id}" style="cursor:pointer"`, cells: [
          `<strong>${UI.esc(f.name)}</strong>`, c ? `<code class="expr">${UI.esc(GenFormula.expr(c.terms))}</code>` : '—',
          c ? `<span style="white-space:nowrap">${c.ver} · ${c.from}</span>` : '—', vs.length,
          n.length ? n.map(pid => UI.esc((GenReport.find(pid) || {}).name || pid)).join(', ') : `<span class="muted">${L('មិនទាន់មាន', 'None yet')}</span>`,
          `<button class="btn btn-ghost btn-sm" data-fx-open="${f.id}">${L('មើល', 'View')} →</button>`,
        ] }; });
      return {
        html: head + UI.card({ title: L('រូបមន្តទាំងអស់', 'All formulas'), sub: L('ចុចលើរូបមន្ត ដើម្បីមើលកំណែ ធាតុ និងរោងចក្រដែលប្រើ', 'Open a formula to see its versions, terms and the plants that use it'),
          body: UI.table([{ label: i18n.t('formula') }, { label: i18n.t('formula_current') }, { label: L('កំណែ · ចាប់ពី', 'Version · from') }, { label: L('ចំនួនកំណែ', 'Versions'), align: 'r' }, { label: L('រោងចក្រដែលប្រើ', 'Plants using it') }, { label: '' }], rows, { empty: L('មិនទាន់មានរូបមន្ត', 'No formula yet') }) }),
        bind($c) {
          const pick = $c.querySelector('#fx-pick'); if (pick) pick.onchange = e => { _fxSel = e.target.value; Router.reload(); };
          const cr = $c.querySelector('#fx-create'); if (cr) cr.onclick = () => _fxEditor({ mode: 'formula' });
          $c.querySelectorAll('[data-fx-open]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); _fxSel = el.dataset.fxOpen; Router.reload(); }));
        },
      };
    }
    return {
      html: `<div class="formula-head">
          <button class="btn btn-ghost btn-sm" id="fx-all">${UI.icon('chevron-left')} ${L('រូបមន្តទាំងអស់', 'All formulas')}</button>
          <label class="month-select"><span>${i18n.t('formula')}</span>
            <select class="filter-select" id="fx-pick" style="min-width:300px">${opts}</select></label>
          ${show ? `<div class="formula-current">${i18n.t('formula_current')}: <code class="expr big">${L('ថាមពលចេញ', 'Energy out')} = ${UI.esc(GenFormula.expr(show.terms))}</code></div>` : ''}
          ${canEdit ? `<div style="margin-left:auto;display:flex;gap:8px">
            ${F ? `<button class="btn btn-ghost btn-sm" id="fx-rename">${L('កែប្រែឈ្មោះ', 'Rename')}</button>` : ''}
            <button class="btn btn-ghost btn-sm" id="fx-create">${UI.icon('plus')} ${L('បង្កើតរូបមន្ត', 'Create formula')}</button></div>` : ''}
        </div>` +
        `<div class="mb-md">${UI.card({ title: L('កំណែរូបមន្ត', 'Formula versions'), sub: L('រូបមន្តមានថ្ងៃចូលជាធរមាន និងឯកសារយោង', 'Each version has a start date and an agreement reference'),
            right: F ? newBtn('fx-new') : '',
            body: UI.table([{ label: i18n.t('formula_ver') }, { label: i18n.t('formula_expr') }, { label: i18n.t('valid_from') }, { label: i18n.t('agreement_ref') }, { label: i18n.t('status') }, { label: '' }], verRows, { empty: L('មិនទាន់មានរូបមន្ត', 'No formula yet') }) })}</div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('ធាតុរូបមន្ត', 'Formula terms'), sub: show ? show.ver + ' · ' + L('ខ្សែបណ្តាញ និង Register នៃធាតុនីមួយៗ', 'metering point and register of each term') : '',
            body: UI.table([{ label: L('ធាតុ', 'Term') }, { label: L('សញ្ញា', 'Sign') }, { label: L('ខ្សែបណ្តាញ', 'Metering point') }, { label: 'Register' }], termRows) })}
          ${UI.card({ title: L('រោងចក្រដែលប្រើរូបមន្តនេះ', 'Plants using this formula'), sub: L('រោងចក្រជ្រើសរូបមន្តនៅពេលបង្កើត ឬកែប្រែរោងចក្រ', 'A plant chooses its formula when the plant is created or edited'),
          body: UI.table([{ label: i18n.t('plant') }, { label: L('លេខកូដ', 'Code') }, { label: L('ប្រភព', 'Source') }, { label: L('ប្រភេទ', 'Type') }], plantRows, { empty: L('មិនទាន់មានរោងចក្រប្រើ', 'No plant uses it yet') }) })}
        </div>`,
      bind($c) {
        const all = $c.querySelector('#fx-all'); if (all) all.onclick = () => { _fxSel = ''; Router.reload(); };
        const pick = $c.querySelector('#fx-pick'); if (pick) pick.onchange = e => { _fxSel = e.target.value; Router.reload(); };
        const cr = $c.querySelector('#fx-create'); if (cr) cr.onclick = () => _fxEditor({ mode: 'formula' });
        const nv = $c.querySelector('#fx-new'); if (nv) nv.onclick = () => _fxEditor({ mode: 'version', fx: F.id, base: show });
        const rn = $c.querySelector('#fx-rename'); if (rn) rn.onclick = () => UI.formModal({
          title: L('កែប្រែឈ្មោះរូបមន្ត', 'Rename formula'), fields: [{ id: 'name', label: L('ឈ្មោះរូបមន្ត', 'Formula name'), value: F.name, required: true }],
          validate: v => GenFormula.rename(F.id, v.name).join(' · '), onSave: () => { Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); } });
        $c.querySelectorAll('[data-fx-edit]').forEach(b => b.onclick = () => {
          const v = vers.find(x => x.id === b.dataset.fxEdit);
          _fxEditor(GenFormula.state(v) === 'future' ? { mode: 'edit', fx: F.id, base: v } : { mode: 'version', fx: F.id, base: v, from: v });
        });
      },
    };
  }

  /* form: create a formula, add a version, or change a version that has not started */
  function _fxEditor(o) {
    const F = o.fx ? GenFormula.get(o.fx) : null;
    const base = o.base || { terms: [{ name: 'Export', sign: '+', meter: 'Main', reg: '2.8.0' }, { name: 'Import', sign: '-', meter: 'Main', reg: '1.8.0' }] };
    let T = base.terms.map(y => Object.assign({}, y));
    const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    const title = o.mode === 'formula' ? L('បង្កើតរូបមន្ត', 'Create formula') : o.mode === 'edit' ? L('កែប្រែកំណែរូបមន្ត', 'Edit formula version') + ' · ' + UI.esc(F.name) + ' ' + base.ver : L('កំណែថ្មី', 'New version') + ' · ' + UI.esc(F.name);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${title}</div></div>
      <div class="modal-body">
        ${o.from ? `<div class="note-box mb-md">${L('កំណែ ' + o.from.ver + ' ចូលជាធរមានរួចហើយ។ ការកែប្រែនេះនឹងរក្សាទុកជាកំណែថ្មី ចាប់ពីថ្ងៃដែលអ្នកកំណត់ ដើម្បីកុំឲ្យលទ្ធផលខែមុនៗប្រែប្រួល។', 'Version ' + o.from.ver + ' is already in force. This change is saved as a new version from the date you set, so earlier months do not change.')}</div>` : ''}
        ${o.mode === 'formula' ? `<div class="form-group"><label class="form-label">${L('ឈ្មោះរូបមន្ត', 'Formula name')} <span class="req">*</span></label><input class="form-input" id="fe-name"></div>` : ''}
        <div class="form-row" style="grid-template-columns:1fr 1fr">
          <div class="form-group"><label class="form-label">${i18n.t('valid_from')} <span class="req">*</span></label><input class="form-input" type="date" id="fe-from" value="${o.mode === 'edit' ? base.from : o.mode === 'formula' ? GenFormula.TODAY() : tomorrow}"></div>
          <div class="form-group"><label class="form-label">${i18n.t('agreement_ref')} <span class="req">*</span></label><input class="form-input" id="fe-ref" value="${o.mode === 'edit' ? UI.esc(base.ref) : ''}"></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('reason')} <span class="req">*</span></label><input class="form-input" id="fe-reason" value="${o.mode === 'edit' ? UI.esc(base.reason) : ''}"></div>
        <div class="gm-step">${L('ធាតុរូបមន្ត', 'Formula terms')} <span class="req">*</span></div>
        <div id="fe-terms"></div>
        <button class="btn btn-ghost btn-sm" id="fe-add" style="margin:8px 0">${UI.icon('plus')} ${L('បន្ថែមធាតុ', 'Add term')}</button>
        <div class="fx-preview" id="fe-prev"></div>
        <div id="fe-err"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const render = () => {
      bd.querySelector('#fe-terms').innerHTML = UI.table([{ label: L('ធាតុ', 'Term') }, { label: L('សញ្ញា', 'Sign') }, { label: L('ប្រភេទខ្សែបណ្តាញ', 'Metering point type') }, { label: L('ខ្សែបណ្តាញ', 'Line') }, { label: 'Register' }, { label: '' }],
        T.map((y, i) => [
          `<input class="form-input" data-t="${i}" data-k="name" value="${UI.esc(y.name)}">`,
          `<select class="form-input" data-t="${i}" data-k="sign" data-ss-off><option value="+"${y.sign !== '-' ? ' selected' : ''}>+</option><option value="-"${y.sign === '-' ? ' selected' : ''}>−</option></select>`,
          `<select class="form-input" data-t="${i}" data-k="meter"><option value="">—</option>${GenFormula.POINTS.map(p => `<option value="${UI.esc(p.id)}"${p.id === y.meter ? ' selected' : ''}>${L(p.km, p.en)}</option>`).join('')}</select>`,
          `<input class="form-input" data-t="${i}" data-k="line" maxlength="40" value="${UI.esc(y.line || '')}" title="${L('ទុកទទេ៖ គ្រប់ខ្សែនៃប្រភេទនេះ', 'Blank: every line of this type')}">`,
          `<select class="form-input" data-t="${i}" data-k="reg"><option value="">—</option>${GenConf.regs().map(r => `<option value="${r.code}"${r.code === y.reg ? ' selected' : ''}>${UI.esc(GenConf.regLabel(r.code))}</option>`).join('')}</select>`,
          `<button class="btn btn-ghost btn-sm" data-tdel="${i}" title="${L('ដកចេញ', 'Remove')}">✕</button>`,
        ]));
      bd.querySelector('#fe-prev').innerHTML = `${L('ថាមពលចេញ', 'Energy out')} = <code class="expr">${UI.esc(GenFormula.expr(T)) || '—'}</code>`;
      bd.querySelectorAll('[data-t]').forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
        T[+el.dataset.t][el.dataset.k] = el.value;
        bd.querySelector('#fe-prev').innerHTML = `${L('ថាមពលចេញ', 'Energy out')} = <code class="expr">${UI.esc(GenFormula.expr(T)) || '—'}</code>`;
      }));
      bd.querySelectorAll('[data-tdel]').forEach(el => el.onclick = () => { T.splice(+el.dataset.tdel, 1); render(); });
    };
    render();
    bd.querySelector('#fe-add').onclick = () => { T.push({ name: '', sign: '+', meter: 'line_out', line: '', reg: '' }); render(); };
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      const x = { from: bd.querySelector('#fe-from').value, ref: bd.querySelector('#fe-ref').value, reason: bd.querySelector('#fe-reason').value, terms: T };
      let e;
      if (o.mode === 'formula') { x.name = bd.querySelector('#fe-name').value; const r = GenFormula.addFormula(x); e = r.errors; if (!e.length) _fxSel = r.id; }
      else if (o.mode === 'edit') e = GenFormula.editVersion(o.fx, base.id, x);
      else e = GenFormula.addVersion(o.fx, x);
      if (e.length) { bd.querySelector('#fe-err').innerHTML = `<div class="note-box warn">${e.map(UI.esc).join('<br>')}</div>`; return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ Plans · Transmission: loss plan of the national transmission system by level ═══ */
  function _plansTrn(own) {
    const ed = Access.canEditPlan('trn'), Y = TrnConf.PLAN_YEARS;
    const ro = `<span class="badge badge-neutral">${UI.icon('lock')} ${L('មើលប៉ុណ្ណោះ', 'Read only')}</span>`;
    const seg = own ? '' : `<div class="view-switcher">${[['dst', 'rv_dst'], ['gen', 'rv_gen'], ['trn', 'rv_trn']].map(([k, l]) => `<button class="view-btn${_plView === k ? ' active' : ''}" data-plv="${k}">${i18n.t(l)}</button>`).join('')}</div>`;
    const pc = v => v === undefined || v === null ? `<span class="muted-sm">${L('មិនទាន់កំណត់', 'Not set')}</span>` : `<strong>${(+v).toFixed(2)}%</strong>`;
    /* this year's actual loss from ELMS (months with data, January to the last month) */
    const y0 = String(Y[0]), ms = DataService.yearMonths(y0 + "-12").filter(m => TrnForms.detail(m));
    const act = ms.length && typeof TrnForms !== 'undefined' ? (() => { const t = ms.map(m => TrnForms.lossParts(m)), A = t.reduce((a, x) => a + x.A, 0);
      const sum = k => t.reduce((a, x) => a + (x[k] || 0), 0);
      /* as the cover letter: total = Line + TR + 22 kV + 22 kV import, each ÷ A */
      const v = { line: sum('l1'), hv: sum('tr'), mv: sum('mv'), imp22: sum('imp22') }; v.total = v.line + v.hv + v.mv + v.imp22;
      return A ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x / A * 100])) : null; })() : null;
    const planCard = UI.card({ title: L('ផែនការ Loss ប្រព័ន្ធបញ្ជូនជាតិ', 'National transmission system loss plan'),
      sub: L('% នៃថាមពលបញ្ជូនសរុប A · តាមកម្រិតនៃ «Concept of Energy Loss Calculation»', '% of total energy transmitted A · by the levels of the «Concept of Energy Loss Calculation»'), right: ed ? '' : ro,
      body: UI.table([{ label: L('កម្រិត', 'Level') }, ...Y.map(y => ({ label: L('ផែនការ ', 'Plan ') + y, align: 'r' })), { label: L('ជាក់ស្តែង ', 'Actual ') + y0 + (ms.length ? ` (${UI.monthLabel(ms[0], true)}–${UI.monthLabel(ms[ms.length - 1], true)})` : ''), align: 'r' }, { label: '' }],
        TrnConf.LEVELS.map(lv => ({ cls: lv.id === 'total' ? 'row-hl' : '', cells: [lv.id === 'total' ? `<strong>${L(lv.km, lv.en)}</strong>` : L(lv.km, lv.en), ...Y.map(y => pc(TrnConf.plan(y)[lv.id])),
          act && Number.isFinite(act[lv.id]) ? act[lv.id].toFixed(2) + '%' : '—',
          ed ? `<span class="nw">${Y.map(y => `<button class="btn btn-ghost btn-sm" data-tpl="${y}|${lv.id}">${i18n.t('pl_edit')} ${y}</button>`).join(' ')}</span>` : ''] }))), cls: 'mb-md' });
    const histCard = UI.card({ title: L('Loss ជាក់ស្តែងប្រចាំឆ្នាំ', 'Actual loss by year'), sub: L('ភាគរយបាត់បង់ថាមពលក្នុងប្រព័ន្ធបញ្ជូនជាតិ · ឯកសារ «VI. MD Loss -24-25-26»', 'Loss % of the national transmission system · from «VI. MD Loss -24-25-26»'),
      body: UI.table([{ label: L('ឆ្នាំ', 'Year') }, { label: L('Loss សរុប', 'Total loss'), align: 'r' }, { label: L('ធៀបឆ្នាំមុន', 'Against the year before'), align: 'r' }],
        TrnConf.HISTORY.map((h, i, a) => [String(h.year), h.pct.toFixed(2) + '%', i ? `<span style="color:var(${h.pct > a[i - 1].pct ? '--c-error' : '--c-success'})">${(h.pct - a[i - 1].pct >= 0 ? '+' : '') + (h.pct - a[i - 1].pct).toFixed(2)}</span>` : '—'])), cls: 'mb-md' });
    const log = TrnConf.changes('plan');
    const logCard = UI.card({ title: L('ប្រវត្តិការកែប្រែ', 'Change history'), sub: L('កាលបរិច្ឆេទ មូលហេតុ និងអ្នកកែប្រែ · កត់ក្នុង Audit log ផងដែរ', 'Date, reason and who changed it · also written to the audit log'),
      body: UI.table([{ label: L('កាលបរិច្ឆេទ', 'Date') }, { label: L('ធាតុ', 'Item') }, { label: L('ពី', 'From'), align: 'r' }, { label: L('ទៅ', 'To'), align: 'r' }, { label: i18n.t('reason') }, { label: i18n.t('mn_by') }],
        log.map(x => [x.date, UI.esc(x.item), x.from, x.to, UI.esc(x.reason), UI.esc(x.by)]), { empty: L('មិនទាន់មានការកែប្រែ', 'No changes yet') }) });
    return {
      month: false,
      html: `<div style="margin-bottom:var(--space-md);display:flex;align-items:center;gap:12px;">${seg}<span class="muted-sm">${L('ផែនការជាការកំណត់ មានថ្ងៃ និងមូលហេតុរាល់ការកែប្រែ', 'Plans are configuration · every change has a date and a reason')}</span></div>` + planCard + histCard + logCard,
      bind($c) {
        $c.querySelectorAll('[data-plv]').forEach(b => b.onclick = () => { _plView = b.dataset.plv; Router.reload(); });
        $c.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => {
          const [y, lvId] = b.dataset.tpl.split('|'), lv = TrnConf.LEVELS.find(l => l.id === lvId), cur = TrnConf.plan(y)[lvId];
          UI.formModal({ title: i18n.t('pl_edit') + ' ' + y + ' · ' + L(lv.km, lv.en),
            fields: [
              { id: 'value', label: L('ផែនការ Loss (%)', 'Loss plan (%)'), type: 'number', step: '0.01', half: true, value: cur === undefined ? '' : cur, hint: L('ទុកទទេ ដើម្បីលុបផែនការ', 'Leave blank to clear the plan') },
              { id: 'date', label: L('កាលបរិច្ឆេទ *', 'Date *'), type: 'date', half: true, value: '' },
              { id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' },
            ],
            validate: v => { const n = parseFloat(v.value); if (v.value !== '' && (isNaN(n) || n < 0 || n >= 100)) return L('ផែនការ % ត្រូវនៅចន្លោះ 0 និង 100', 'The plan % must be between 0 and 100'); if (!v.date) return L('សូមបញ្ចូលកាលបរិច្ឆេទ', 'Enter the date'); if (!v.reason) return L('សូមបញ្ចូលមូលហេតុ', 'Enter the reason'); return ''; },
            onSave: v => { const e = TrnConf.setPlan(+y, lvId, v.value === '' ? null : parseFloat(v.value), v.date, v.reason, (AuthService.getUser() || {}).name);
              if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
          });
        });
      },
    };
  }

  /* ═══ Formulas · Transmission: loss formulas by level, border line parameters, 22 kV import plants ═══ */
  /* ═══ Formulas · Transmission: one formula (versions, terms, GS using it), as the Generation formulas ═══ */
  let _ftSel = '';
  function _ftDetail(newBtn) {
    const F = TrnFormula.get(_ftSel), list = TrnFormula.lib(), vers = TrnFormula.fxVersions(F.id), cur = TrnFormula.fxCurrent(F.id), show = cur || vers[vers.length - 1];
    const canEdit = Access.canEditFormula('trn');
    const ST = { current: ['badge-success', L('កំពុងប្រើ', 'In use')], old: ['badge-neutral', L('បានជំនួស', 'Replaced')], future: ['badge-info', L('នឹងចូលជាធរមាន', 'Starts later')] };
    const verRows = vers.slice().reverse().map(v => { const st = TrnFormula.state(v);
      return { cls: st === 'current' ? 'row-hl' : '', cells: [`<strong>${v.ver}</strong>`, `<code class="expr">${UI.esc(TrnFormula.full(v.terms))}</code>`, `<span style="white-space:nowrap">${v.from}</span>`, UI.esc(v.ref),
        `<span class="badge ${ST[st][0]}">${ST[st][1]}</span>`, canEdit ? `<button class="btn btn-ghost btn-sm" data-ft-edit="${v.id}">${L('កែប្រែ', 'Edit')}</button>` : ''] }; });
    const termRows = show ? show.terms.map(y => [`<strong>${UI.esc(y.name)}</strong>`, y.sign === '-' ? '−' : '+', UI.esc(TrnFormula.pointLabel(y.point, y.bay)) + (TrnFormula.isRev(F.level, y) ? ` <span class="badge badge-warning">${L('លំហូរត្រឡប់', 'Reverse flow')}</span>` : ''), `<code>${UI.esc(y.reg)}</code>`, y.sign !== '-' ? `<span class="badge badge-info">${L('ផលចែក', 'Base')}</span>` : '']) : [];
    const used = TrnFormula.usedBy(F.id).map(id => TrnSite.site(id)).filter(Boolean);
    const gsRows = used.map(s => [`<strong>${UI.esc(s.code)}</strong>`, UI.esc(s.name || ''), UI.esc(TrnSite.name(TrnSite.TYPES, s.type)), s.kv || '—',
      canEdit && !F.def ? `<button class="btn btn-ghost btn-sm" data-ft-un="${s.id}">${L('ដកចេញ', 'Remove')}</button>` : '']);
    const opts = `<option value="">${L('រូបមន្តទាំងអស់', 'All formulas')} (${list.length})</option>` + list.map(f => `<option value="${f.id}"${f.id === F.id ? ' selected' : ''}>${UI.esc(f.name)}</option>`).join('');
    return {
      html: `<div class="formula-head">
          <button class="btn btn-ghost btn-sm" id="ft-all">${UI.icon('chevron-left')} ${L('រូបមន្តទាំងអស់', 'All formulas')}</button>
          <label class="month-select"><span>${i18n.t('formula')}</span><select class="filter-select" id="ft-pick" style="min-width:300px">${opts}</select></label>
          ${show ? `<div class="formula-current">${i18n.t('formula_current')}: <code class="expr big">Loss % = ${UI.esc(TrnFormula.full(show.terms))}</code></div>` : ''}
          ${canEdit ? `<div style="margin-left:auto;display:flex;gap:8px"><button class="btn btn-ghost btn-sm" id="ft-rename">${L('កែប្រែឈ្មោះ', 'Rename')}</button>
            <button class="btn btn-ghost btn-sm" id="ft-create">${UI.icon('plus')} ${L('បង្កើតរូបមន្ត', 'Create formula')}</button></div>` : ''}
        </div>` +
        `<div class="mb-md">${UI.card({ title: L('កំណែរូបមន្ត', 'Formula versions'), sub: TrnFormula.levelName(F.level) + ' · ' + L('រូបមន្តមានថ្ងៃចូលជាធរមាន និងឯកសារយោង', 'each version has a start date and a reference'),
            right: newBtn('ft-new'),
            body: UI.table([{ label: i18n.t('formula_ver') }, { label: i18n.t('formula_expr') }, { label: i18n.t('valid_from') }, { label: i18n.t('agreement_ref') }, { label: i18n.t('status') }, { label: '' }], verRows) })}</div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('ធាតុរូបមន្ត', 'Formula terms'), sub: show ? show.ver + ' · ' + L('ប្រភេទទ្វារចរន្ត និង Register នៃធាតុនីមួយៗ', 'bay type and register of each term') : '',
            body: UI.table([{ label: L('ធាតុ', 'Term') }, { label: L('សញ្ញា', 'Sign') }, { label: L('ទ្វារចរន្ត', 'Bay') }, { label: 'Register' }, { label: '' }], termRows) })}
          ${UI.card({ title: L('GS ដែលប្រើរូបមន្តនេះ', 'GS using this formula'),
            sub: F.def ? L('រូបមន្តលំនាំដើម៖ គ្រប់ GS ដែលមិនមានរូបមន្តផ្សេងសម្រាប់កម្រិតនេះ', 'Default formula: every GS without another formula for this level') : L('GS ដែលប្រើរូបមន្តនេះជំនួសរូបមន្តលំនាំដើម (ឧ. GS Mobile, T-Connection)', 'GS that use this formula in place of the default (e.g. mobile GS, T-connection)'),
            right: canEdit && !F.def ? `<button class="btn btn-ghost btn-sm" id="ft-use">${UI.icon('plus')} ${L('បន្ថែម GS', 'Add GS')}</button>` : '',
            body: UI.table([{ label: 'GS' }, { label: L('ឈ្មោះ', 'Name') }, { label: L('ប្រភេទ', 'Type') }, { label: 'kV' }, { label: '' }], gsRows, { empty: L('មិនទាន់មាន GS ប្រើ', 'No GS uses it yet') }), cls: 'pin-list' })}
        </div>`,
      bind($c) {
        UI.pinList($c);
        $c.querySelector('#ft-all').onclick = () => { _ftSel = ''; Router.reload(); };
        $c.querySelector('#ft-pick').onchange = e => { _ftSel = e.target.value; Router.reload(); };
        const cr = $c.querySelector('#ft-create'); if (cr) cr.onclick = () => _ftEditor({ mode: 'formula' });
        const nv = $c.querySelector('#ft-new'); if (nv) nv.onclick = () => _ftEditor({ mode: 'version', fx: F.id, base: show });
        const rn = $c.querySelector('#ft-rename'); if (rn) rn.onclick = () => UI.formModal({
          title: L('កែប្រែឈ្មោះរូបមន្ត', 'Rename formula'), fields: [{ id: 'name', label: L('ឈ្មោះរូបមន្ត', 'Formula name'), value: F.name, required: true }],
          validate: v => TrnFormula.rename(F.id, v.name).join(' · '), onSave: () => { Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); } });
        $c.querySelectorAll('[data-ft-edit]').forEach(b => b.onclick = () => {
          const v = vers.find(x => x.id === b.dataset.ftEdit);
          _ftEditor(TrnFormula.state(v) === 'future' ? { mode: 'edit', fx: F.id, base: v } : { mode: 'version', fx: F.id, base: v, from: v });
        });
        const us = $c.querySelector('#ft-use'); if (us) us.onclick = () => {
          const free = TrnFormula.gsList().filter(s => TrnFormula.useOf(s.id, F.level) !== F.id);
          UI.formModal({ title: L('បន្ថែម GS', 'Add GS') + ' · ' + UI.esc(F.name),
            intro: `<div class="muted-sm">${L('GS នេះនឹងប្រើរូបមន្តនេះសម្រាប់', 'This GS will use this formula for')} ${TrnFormula.levelName(F.level)} ${L('ជំនួសរូបមន្តដែលកំពុងប្រើ', 'in place of the formula it uses now')}</div>`,
            fields: [{ id: 'site', label: 'GS *', type: 'select', options: [['', '—']].concat(free.map(s => [s.id, UI.esc(s.code + (s.name && s.name !== s.code ? ' · ' + s.name : ''))])), value: '' }],
            validate: x => x.site ? '' : L('សូមជ្រើស GS', 'Choose a GS'),
            onSave: x => { const e = TrnFormula.setUse(x.site, F.id, true); if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); } });
        };
        $c.querySelectorAll('[data-ft-un]').forEach(b => b.onclick = () => { TrnFormula.setUse(b.dataset.ftUn, F.id, false); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); });
      },
    };
  }
  /* form: create a formula, add a version, or change a version that has not started (as the Generation formula form) */
  function _ftEditor(o) {
    const F = o.fx ? TrnFormula.get(o.fx) : null;
    let T = (o.base ? o.base.terms : [{ name: '', sign: '+', point: '', bay: '', reg: '' }, { name: '', sign: '-', point: '', bay: '', reg: '' }]).map(y => Object.assign({}, y));
    let lv = F ? F.level : '';
    const title = o.mode === 'formula' ? L('បង្កើតរូបមន្ត', 'Create formula') : o.mode === 'edit' ? L('កែប្រែកំណែរូបមន្ត', 'Edit formula version') + ' · ' + UI.esc(F.name) + ' ' + o.base.ver : L('កំណែថ្មី', 'New version') + ' · ' + UI.esc(F.name);
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide">
      <div class="modal-header"><div class="modal-title">${title}</div></div>
      <div class="modal-body">
        ${o.from ? `<div class="note-box mb-md">${L('កំណែ ' + o.from.ver + ' ចូលជាធរមានរួចហើយ។ ការកែប្រែនេះនឹងរក្សាទុកជាកំណែថ្មី ចាប់ពីថ្ងៃដែលអ្នកកំណត់ ដើម្បីកុំឲ្យលទ្ធផលខែមុនៗប្រែប្រួល។', 'Version ' + o.from.ver + ' is already in force. This change is saved as a new version from the date you set, so earlier months do not change.')}</div>` : ''}
        ${o.mode === 'formula' ? `<div class="form-row" style="grid-template-columns:1fr 1fr">
          <div class="form-group"><label class="form-label">${L('ឈ្មោះរូបមន្ត', 'Formula name')} <span class="req">*</span></label><input class="form-input" id="fe-name"></div>
          <div class="form-group"><label class="form-label">${L('កម្រិត', 'Level')} <span class="req">*</span></label><select class="form-input" id="fe-level" data-ss-off><option value="">—</option>${TrnFormula.LEVELS.map(l => `<option value="${l.id}">${L(l.km, l.en)}</option>`).join('')}</select></div></div>` : ''}
        <div class="form-row" style="grid-template-columns:1fr 1fr">
          <div class="form-group"><label class="form-label">${i18n.t('valid_from')} <span class="req">*</span></label><input class="form-input" type="date" id="fe-from" value="${o.mode === 'edit' ? o.base.from : ''}"></div>
          <div class="form-group"><label class="form-label">${i18n.t('agreement_ref')} <span class="req">*</span></label><input class="form-input" id="fe-ref" value="${o.mode === 'edit' ? UI.esc(o.base.ref) : ''}"></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('reason')} <span class="req">*</span></label><input class="form-input" id="fe-reason" value="${o.mode === 'edit' ? UI.esc(o.base.reason) : ''}"></div>
        <div class="note-box mb-md" id="fe-rule"></div>
        <div class="gm-step">${L('ធាតុរូបមន្ត', 'Formula terms')} <span class="req">*</span> <span class="muted-sm">${L('«+» ថាមពលចូល (ជាផលចែកផងដែរ) · «−» ថាមពលចេញ', '«+» energy in (also the divisor) · «−» energy out')}</span></div>
        <div id="fe-terms"></div>
        <button class="btn btn-ghost btn-sm" id="fe-add" style="margin:8px 0">${UI.icon('plus')} ${L('បន្ថែមធាតុ', 'Add term')}</button>
        <div class="fx-preview" id="fe-prev"></div>
        <div id="fe-err"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const prev = () => { bd.querySelector('#fe-prev').innerHTML = `Loss % = <code class="expr">${UI.esc(TrnFormula.full(T))}</code>`; };
    const render = () => {
      const R = TrnFormula.RULES[lv];
      bd.querySelector('#fe-rule').innerHTML = R ? `<strong>${L('រូបមន្តនាយកដ្ឋានបញ្ជូន', 'Transmission formula')} · ${TrnFormula.levelName(lv)}</strong><br>${L(R.km, R.en)}<br><span class="muted-sm">${L('ថាមពលចូល', 'Energy in')}: ${R.in.map(p => UI.esc(TrnFormula.pointLabel(p))).join(', ')} · ${L('ថាមពលចេញ', 'Energy out')}: ${R.out.map(p => UI.esc(TrnFormula.pointLabel(p))).join(', ')} · ${L('ឯកសារ', 'Document')} «${UI.esc(R.doc)}»</span>${R.rin.length || R.rout.length ? `<br><span class="muted-sm">${L('លំហូរត្រឡប់ (សូឡា 22 kV រុញឡើង)៖ ', 'Reverse flow (22 kV solar pushing up): ')}${R.rin.length ? L('ចូល ', 'in ') + R.rin.map(p => UI.esc(TrnFormula.pointLabel(p))).join(', ') : ''}${R.rin.length && R.rout.length ? ' · ' : ''}${R.rout.length ? L('ចេញ ', 'out ') + R.rout.map(p => UI.esc(TrnFormula.pointLabel(p))).join(', ') : ''} · ${L('ប្រើ Register ផ្ទុយពីលំហូរធម្មតា', 'with the other register than the normal flow')}</span>` : ''}`
        : L('ជ្រើសកម្រិតជាមុនសិន ដើម្បីដឹងថាទ្វារចរន្តណាជាថាមពលចូល និងចេញ', 'Choose the level first, to know which bays are energy in and out');
      bd.querySelector('#fe-terms').innerHTML = UI.table([{ label: L('ធាតុ', 'Term') }, { label: L('សញ្ញា', 'Sign') }, { label: L('ប្រភេទទ្វារចរន្ត', 'Bay type') }, { label: L('ឈ្មោះទ្វារចរន្ត', 'Bay name') }, { label: 'Register' }, { label: '' }],
        T.map((y, i) => [
          `<input class="form-input" data-t="${i}" data-k="name" value="${UI.esc(y.name)}">`,
          `<select class="form-input" data-t="${i}" data-k="sign" data-ss-off><option value="+"${y.sign !== '-' ? ' selected' : ''}>+</option><option value="-"${y.sign === '-' ? ' selected' : ''}>−</option></select>`,
          `<select class="form-input" data-t="${i}" data-k="point"${R ? '' : ' disabled'}><option value="">—</option>${TrnFormula.pointsFor(lv, y.sign).map(p => `<option value="${p}"${p === y.point ? ' selected' : ''}>${UI.esc(TrnFormula.pointLabel(p))}${TrnFormula.isRev(lv, { sign: y.sign, point: p }) ? ' · ' + L('លំហូរត្រឡប់', 'reverse flow') : ''}</option>`).join('')}</select>`,
          `<input class="form-input" data-t="${i}" data-k="bay" maxlength="40" value="${UI.esc(y.bay || '')}" title="${L('ទុកទទេ៖ គ្រប់ទ្វារចរន្តនៃប្រភេទនេះ', 'Blank: every bay of this type')}">`,
          `<select class="form-input" data-t="${i}" data-k="reg"><option value="">—</option>${TrnFormula.REGS().map(r => `<option value="${r}"${r === y.reg ? ' selected' : ''}>${UI.esc(GenConf.regLabel(r))}</option>`).join('')}</select>`,
          `<button class="btn btn-ghost btn-sm" data-tdel="${i}" title="${L('ដកចេញ', 'Remove')}">${UI.icon('x')}</button>`,
        ]));
      prev();
      bd.querySelectorAll('[data-t]').forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => {
        const y = T[+el.dataset.t]; y[el.dataset.k] = el.value;
        /* the sign decides energy in or out: a bay type of the other side is cleared */
        if (el.dataset.k === 'sign' && y.point && !TrnFormula.pointsFor(lv, y.sign).includes(y.point)) { y.point = ''; render(); return; }
        if (el.dataset.k === 'sign') { render(); return; }
        prev();
      }));
      bd.querySelectorAll('[data-tdel]').forEach(el => el.onclick = () => { T.splice(+el.dataset.tdel, 1); render(); });
    };
    render();
    const lvSel = bd.querySelector('#fe-level');
    if (lvSel) lvSel.onchange = () => { lv = lvSel.value; T.forEach(y => { if (y.point && !TrnFormula.pointsFor(lv, y.sign).includes(y.point)) y.point = ''; }); render(); };
    bd.querySelector('#fe-add').onclick = () => { T.push({ name: '', sign: '-', point: '', bay: '', reg: '' }); render(); };
    bd.querySelector('[data-x]').onclick = () => bd.remove();
    bd.querySelector('[data-ok]').onclick = () => {
      const x = { from: bd.querySelector('#fe-from').value, ref: bd.querySelector('#fe-ref').value, reason: bd.querySelector('#fe-reason').value, terms: T };
      let e;
      if (o.mode === 'formula') { x.name = bd.querySelector('#fe-name').value; x.level = bd.querySelector('#fe-level').value; const r = TrnFormula.addFormula(x); e = r.errors; if (!e.length) _ftSel = r.id; }
      else if (o.mode === 'edit') e = TrnFormula.editVersion(o.fx, o.base.id, x);
      else e = TrnFormula.addVersion(o.fx, x);
      if (e.length) { bd.querySelector('#fe-err').innerHTML = `<div class="note-box warn">${e.map(UI.esc).join('<br>')}</div>`; return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  function _fxTrn(newBtn) {
    const edit = Access.canEditFormula('trn'), F = TrnConf.fxList().filter(f => ['f_imp22', 'f_gs', 'f_system', 'f_border'].includes(f.key));
    if (_ftSel && !TrnFormula.get(_ftSel)) _ftSel = '';
    if (_ftSel) return _ftDetail(newBtn);
    const lvName = id => { const lv = TrnConf.LEVELS.find(l => l.id === id); return lv ? L(lv.km, lv.en) : id; };
    const FST = { current: ['badge-success', L('កំពុងប្រើ', 'In use')], old: ['badge-neutral', L('បានជំនួស', 'Replaced')], future: ['badge-info', L('នឹងចូលជាធរមាន', 'Starts later')] };
    const dmy = d => d ? d.split('-').reverse().join('/') : '—';
    const list = TrnFormula.lib();
    const opts = `<option value="" selected>${L('រូបមន្តទាំងអស់', 'All formulas')} (${list.length})</option>` + list.map(f => `<option value="${f.id}">${UI.esc(f.name)}</option>`).join('');
    const head = `<div class="formula-head">
          <label class="month-select"><span>${i18n.t('formula')}</span>
            <select class="filter-select" id="ft-pick" style="min-width:300px">${opts}</select></label>
          ${edit ? `<div style="margin-left:auto;display:flex;gap:8px"><button class="btn btn-ghost btn-sm" id="ft-create">${UI.icon('plus')} ${L('បង្កើតរូបមន្ត', 'Create formula')}</button></div>` : ''}
        </div>`;
    const libRows = list.map(f => { const c = TrnFormula.fxCurrent(f.id) || TrnFormula.fxVersions(f.id).slice(-1)[0], vs = TrnFormula.fxVersions(f.id), n = TrnFormula.usedBy(f.id);
      return { attrs: `data-ft-open="${f.id}" style="cursor:pointer"`, cells: [
        `<strong>${UI.esc(f.name)}</strong>${f.def ? ` <span class="badge badge-neutral">${L('លំនាំដើម', 'Default')}</span>` : ''}`, `<span class="muted-sm">${TrnFormula.levelName(f.level)}</span>`,
        c ? `<code class="expr">${UI.esc(TrnFormula.full(c.terms))}</code>` : '—', c ? `<span style="white-space:nowrap">${c.ver} · ${c.from}</span>` : '—', vs.length,
        f.def ? L(`GS ${n.length} (គ្រប់ GS ផ្សេងទៀត)`, `${n.length} GS (every other GS)`) : n.length ? n.map(id => UI.esc((TrnSite.site(id) || {}).code || id)).join(', ') : `<span class="muted">${L('មិនទាន់មាន', 'None yet')}</span>`,
        `<button class="btn btn-ghost btn-sm" data-ft-open="${f.id}">${L('មើល', 'View')} →</button>`] }; });
    const libCard = UI.card({ title: L('រូបមន្តទាំងអស់', 'All formulas'), sub: L('Loss = Σ ± ធាតុ · Loss % = Loss ÷ ធាតុផលចែក · ចុចលើរូបមន្ត ដើម្បីមើលកំណែ ធាតុ និង GS ដែលប្រើ', 'Loss = Σ ± terms · Loss % = Loss ÷ base terms · open a formula to see its versions, terms and the GS that use it'),
      body: UI.table([{ label: i18n.t('formula') }, { label: L('កម្រិត', 'Level') }, { label: i18n.t('formula_current') }, { label: L('កំណែ · ចាប់ពី', 'Version · from') }, { label: L('ចំនួនកំណែ', 'Versions'), align: 'r' }, { label: L('GS ដែលប្រើ', 'GS using it') }, { label: '' }], libRows, { empty: L('មិនទាន់មានរូបមន្ត', 'No formula yet') }), cls: 'mb-md' });
    const fxCard = UI.card({ title: L('រូបមន្តសរុប', 'Totals'), sub: L('គណនាពីលទ្ធផលនៃរូបមន្តខាងលើ · ការកែប្រែនីមួយៗជាកំណែថ្មី មានថ្ងៃចាប់ផ្តើម និងមូលហេតុ', 'Worked out from the results of the formulas above · each change is a new version with a start date and a reason'),
      body: UI.table([{ label: L('កម្រិត', 'Level') }, { label: 'Loss' }, { label: i18n.t('formula') }, { label: i18n.t('formula_ver') }, { label: i18n.t('valid_from') }, { label: i18n.t('status') }, { label: '' }],
        F.map(f => { const vs = TrnConf.fxVersions(f.key), v = TrnConf.fxAt(f.key) || vs[0], next = vs.find(x => x.since > (v ? v.since : '') && TrnConf.fxState(f.key, x) === 'future');
          const st = v ? TrnConf.fxState(f.key, v) : 'future';
          return { cls: st === 'current' ? 'row-hl' : '', cells: [`<span class="muted-sm">${lvName(f.level)}</span>`,
            `<strong>${UI.esc(TrnConf.fxName(f))}</strong>${f.custom ? ` <span class="badge badge-info">${L('បន្ថែមថ្មី', 'Added')}</span>` : ''}${f.scope ? `<div class="muted-sm">${UI.esc(f.scope)}</div>` : ''}`,
            `<code class="expr">${UI.esc(v.expr)}</code>${next ? `<div class="muted-sm">${L('កំណែបន្ទាប់', 'Next version')} ${next.ver} · ${dmy(next.since)}</div>` : ''}`,
            `<strong>${v.ver}</strong>${vs.length > 1 ? ` <span class="muted-sm">/ ${vs.length}</span>` : ''}`, `<span style="white-space:nowrap">${dmy(v.since)}</span>`,
            `<span class="badge ${FST[st][0]}">${FST[st][1]}</span>`,
            `<span style="white-space:nowrap">${edit ? `<button class="btn btn-ghost btn-sm" data-fxe="${f.key}">${L('កែប្រែ', 'Edit')}</button>` : ''}<button class="btn btn-ghost btn-sm" data-fxh="${f.key}">${L('ប្រវត្តិ', 'History')}</button></span>`] }; })) +
        `<div class="note-line">${L('ពេលបណ្តាញផ្លាស់ប្តូរក្នុងខែ (ត្រង់ស្វូ Mobile, T-Connection, ខ្សែប្តូរទៅ GS ថ្មី) បញ្ចូលកំណែថ្មីជាមួយថ្ងៃចាប់ផ្តើម៖ ថ្ងៃមុនប្រើកំណែចាស់ ថ្ងៃចាប់ពីនោះប្រើកំណែថ្មី។', 'When the network changes within a month (mobile TR, T-connection, a line moved to a new GS), enter a new version with its start date: earlier days use the old version, days from then on use the new one.')}</div>`, cls: 'mb-md' });
    const meth = id => { const m = TrnConf.METHODS.find(x => x.id === id); return m ? L(m.km, m.en) : id; };
    const bd = TrnConf.borders();
    const borderCard = UI.card({ title: L('ប៉ារ៉ាម៉ែត្រខ្សែព្រំដែន', 'Border line parameters'),
      sub: L('Loss ដល់ព្រំដែន = [(ER ផ្ញើ − ER ទទួល) × LZ ដល់ចំណុចភ្ជាប់] ÷ LZ សរុប · ឯកសារ «X. Line Loss To Border Import-2026» · របាយការណ៍ «ខ្សែព្រំដែន» ប្រើតម្លៃនេះ', 'Loss to the border = [(ER sent − ER received) × LZ to the interconnection point] ÷ LZ total · from «X. Line Loss To Border Import-2026» · the «Border lines» report uses these values'),
      body: UI.table([{ label: L('ខ្សែ', 'Line') }, { label: L('ដៃគូ', 'Partner') }, { label: L('វិធី', 'Method') }, { label: L('ដល់ព្រំដែន', 'To the border'), align: 'r' }, { label: L('សរុបខ្សែ', 'Whole line'), align: 'r' }, { label: L('ចំណែកខាងដៃគូ', 'Partner side share'), align: 'r' }, { label: i18n.t('lk_since') }, { label: '' }],
        bd.map(v => { const u = v.method === 'len' ? 'km' : 'Ω', n = TrnConf.borderVersions(v.key).length;
          return [`<strong>${UI.esc(v.name)}</strong> <span class="muted-sm">${UI.esc(v.lines)}</span>`, v.partner, `<span class="muted-sm">${meth(v.method)}</span>`, `${v.a} ${u}`, `${v.b} ${u}`, `<strong>${(v.a / v.b * 100).toFixed(2)}%</strong>`,
            v.since + (n > 1 ? ` <span class="badge badge-neutral">${n} ${L('កំណែ', 'versions')}</span>` : ''), edit ? `<button class="btn btn-ghost btn-sm" data-bz="${v.key}">${i18n.t('pl_edit')}</button>` : '']; })), cls: 'mb-md' });
    const plants = typeof GenReport !== 'undefined' ? [...new Set(GenReport.rows().filter(p => !p.meterOnly).map(p => p.name))] : [];
    const imp = TrnConf.imp22();
    const impCard = UI.card({ title: L('រោងចក្រនាំចូល 22 kV', '22 kV import plants') + ` <span class="badge badge-neutral">${imp.filter(r => r.include && r.plant).length} / ${imp.length}</span>`,
      sub: L('រោងចក្រដែលភ្ជាប់ចូល Bus Bar 22 kV ក្នុង GS · Loss នាំចូល 22 kV = Σ Loss ÷ A · ឯកសារ «III.22kV.-.import loss»', 'Plants that feed the 22 kV busbar inside a GS · 22 kV import loss = Σ loss ÷ A · from «III.22kV.-.import loss»'),
      body: UI.table([{ label: L('ឈ្មោះក្នុងឯកសារ', 'Name in the document') }, { label: L('រោងចក្រក្នុង ELMS', 'Plant in ELMS') }, { label: L('បូកក្នុង Loss', 'Counted') }, { label: L('ចំណាំ', 'Note') }, { label: '' }],
        imp.map(r => [`<strong>${UI.esc(r.doc)}</strong>`, r.plant ? UI.esc(r.plant) : `<span class="badge badge-warning">${L('មិនទាន់មានក្នុងបញ្ជីរោងចក្រ', 'Not in the plant register yet')}</span>`,
          r.include && r.plant ? `<span class="badge badge-success">${L('បូក', 'Counted')}</span>` : `<span class="badge badge-neutral">${L('មិនបូក', 'Not counted')}</span>`, `<span class="muted-sm">${UI.esc(r.note || '')}</span>`,
          edit ? `<button class="btn btn-ghost btn-sm" data-i22="${r.key}">${i18n.t('pl_edit')}</button>` : ''])), cls: 'mb-md' });
    const log = TrnConf.changes().filter(x => !['plan', 'read'].includes(x.kind));
    const logCard = UI.card({ title: L('ប្រវត្តិការកែប្រែ', 'Change history'), sub: L('កាលបរិច្ឆេទ មូលហេតុ និងអ្នកកែប្រែ · កត់ក្នុង Audit log ផងដែរ', 'Date, reason and who changed it · also written to the audit log'),
      body: UI.table([{ label: L('កាលបរិច្ឆេទ', 'Date') }, { label: L('ធាតុ', 'Item') }, { label: L('ពី', 'From') }, { label: L('ទៅ', 'To') }, { label: i18n.t('reason') }, { label: i18n.t('mn_by') }],
        log.map(x => [x.date, UI.esc(x.item), UI.esc(x.from), UI.esc(x.to), UI.esc(x.reason), UI.esc(x.by)]), { empty: L('មិនទាន់មានការកែប្រែ', 'No changes yet') }) });
    const by = () => (AuthService.getUser() || {}).name;
    return {
      html: head + libCard + fxCard + borderCard + impCard + logCard,
      bind($c) {
        const pk = $c.querySelector('#ft-pick'); if (pk) pk.onchange = e => { _ftSel = e.target.value; Router.reload(); };
        const cr = $c.querySelector('#ft-create'); if (cr) cr.onclick = () => _ftEditor({ mode: 'formula' });
        $c.querySelectorAll('[data-ft-open]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); _ftSel = el.dataset.ftOpen; Router.reload(); }));
        const add = $c.querySelector('#fx-trn-add');
        if (add) add.onclick = () => UI.formModal({ title: L('បន្ថែមរូបមន្ត', 'Add formula'),
          intro: `<div class="muted-sm">${L('ឧទាហរណ៍៖ រូបមន្តសម្រាប់ត្រង់ស្វូ Mobile ឬ T-Connection · ចាប់ផ្តើមប្រើពីថ្ងៃដែលកំណត់', 'For example a formula for a mobile TR or a T-connection · used from its start date')}</div>`,
          fields: [
            { id: 'level', label: L('កម្រិត', 'Level') + ' *', type: 'select', half: true, options: [['', '—']].concat(TrnConf.LEVELS.map(l => [l.id, L(l.km, l.en)])), value: '' },
            { id: 'km', label: L('ឈ្មោះរូបមន្ត', 'Formula name') + ' *', half: true, value: '' },
            { id: 'en', label: L('ឈ្មោះជាអង់គ្លេស', 'Name in English'), half: true, value: '' },
            { id: 'scope', label: L('អនុវត្តលើ (GS / ខ្សែ)', 'Applies to (GS / line)'), half: true, value: '' },
            { id: 'expr', label: i18n.t('formula') + ' *', type: 'textarea', value: '' },
            { id: 'since', label: i18n.t('valid_from') + ' *', type: 'date', half: true, value: '' },
            { id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' },
          ],
          validate: x => TrnConf.checkAdd(x).join(' · '),
          onSave: x => { const e = TrnConf.addFx(x, by()); if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
        });
        $c.querySelectorAll('[data-fxe]').forEach(el => el.onclick = () => {
          const k = el.dataset.fxe, f = TrnConf.fxList().find(x => x.key === k), cur = TrnConf.fxAt(k) || TrnConf.fxVersions(k)[0];
          UI.formModal({ title: L('កែប្រែរូបមន្ត', 'Edit formula') + ' · ' + UI.esc(TrnConf.fxName(f)),
            intro: `<div class="muted-sm">${L('កំណែបច្ចុប្បន្ន', 'Current version')} <strong>${cur.ver}</strong> · <code class="expr">${UI.esc(cur.expr)}</code><br>${L('ការកែប្រែបង្កើតកំណែថ្មី ថ្ងៃមុនថ្ងៃចាប់ផ្តើមរក្សាកំណែចាស់', 'The change makes a new version; days before its start date keep the old version')}</div>`,
            fields: [
              { id: 'expr', label: i18n.t('formula') + ' *', type: 'textarea', value: cur.expr },
              { id: 'since', label: i18n.t('valid_from') + ' *', type: 'date', half: true, value: '' },
              { id: 'ref', label: L('ឯកសារយោង', 'Reference'), half: true, value: '' },
              { id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' },
            ],
            validate: x => TrnConf.checkFx(k, x).join(' · '),
            onSave: x => { const e = TrnConf.saveFx(k, x, by()); if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
          });
        });
        $c.querySelectorAll('[data-fxh]').forEach(el => el.onclick = () => {
          const k = el.dataset.fxh, f = TrnConf.fxList().find(x => x.key === k), vs = TrnConf.fxVersions(k).slice().reverse();
          UI.detailModal({ id: L('ប្រវត្តិរូបមន្ត', 'Formula history'), sub: UI.esc(TrnConf.fxName(f)) + ' · ' + lvName(f.level),
            sections: [{ title: L('កំណែ', 'Versions'), html: UI.table([{ label: i18n.t('formula_ver') }, { label: i18n.t('formula') }, { label: i18n.t('valid_from') }, { label: i18n.t('reason') }, { label: i18n.t('mn_by') }, { label: i18n.t('status') }],
              vs.map(v => { const st = TrnConf.fxState(k, v); return [`<strong>${v.ver}</strong>`, `<code class="expr">${UI.esc(v.expr)}</code>`, `<span style="white-space:nowrap">${dmy(v.since)}</span>`, `<span class="muted-sm">${UI.esc(v.reason || '')}${v.ref ? ' · ' + UI.esc(v.ref) : ''}</span>`, UI.esc(v.by || '—'), `<span class="badge ${FST[st][0]}">${FST[st][1]}</span>`]; })) }] });
        });
        $c.querySelectorAll('[data-bz]').forEach(el => el.onclick = () => {
          const v = TrnConf.borderAt(el.dataset.bz), u = v.method === 'len' ? 'km' : 'Ω';
          UI.formModal({ title: L('កែប្រែប៉ារ៉ាម៉ែត្រ', 'Edit parameter') + ' · ' + UI.esc(v.name) + ' · ' + UI.esc(v.lines),
            intro: `<div class="muted-sm">${meth(v.method)} · ${L('តម្លៃថ្មីអនុវត្តចាប់ពីថ្ងៃដែលកំណត់ ខែមុនៗរក្សាតម្លៃចាស់', 'The new value applies from its date; earlier months keep the old value')}</div>`,
            fields: [
              { id: 'a', label: L('ដល់ចំណុចព្រំដែន', 'To the border point') + ` (${u}) *`, type: 'number', step: 'any', half: true, value: v.a },
              { id: 'b', label: L('សរុបខ្សែ', 'Whole line') + ` (${u}) *`, type: 'number', step: 'any', half: true, value: v.b },
              { id: 'since', label: i18n.t('lk_since') + ' *', type: 'date', half: true, value: '' },
              { id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' },
            ],
            validate: x => TrnConf.checkBorder(el.dataset.bz, x).join(' · '),
            onSave: x => { const e = TrnConf.saveBorder(el.dataset.bz, x, by()); if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
          });
        });
        $c.querySelectorAll('[data-i22]').forEach(el => el.onclick = () => {
          const r = TrnConf.imp22().find(x => x.key === el.dataset.i22);
          UI.formModal({ title: L('រោងចក្រនាំចូល 22 kV', '22 kV import plant') + ' · ' + UI.esc(r.doc),
            fields: [
              { id: 'plant', label: L('រោងចក្រក្នុង ELMS', 'Plant in ELMS'), type: 'select', half: true, options: [['', '—']].concat(plants.map(n => [n, UI.esc(n)])), value: r.plant },
              { id: 'include', label: L('បូកក្នុង Loss នាំចូល 22 kV', 'Count in the 22 kV import loss') + ' *', type: 'select', half: true, options: [['', '—'], ['1', L('បូក', 'Counted')], ['0', L('មិនបូក', 'Not counted')]], value: '' },
              { id: 'date', label: L('កាលបរិច្ឆេទ *', 'Date *'), type: 'date', half: true, value: '' },
              { id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' },
            ],
            validate: x => x.include === '' ? L('សូមជ្រើស បូក ឬ មិនបូក', 'Choose counted or not counted') : '',
            onSave: x => { const e = TrnConf.setImp22(r.key, { plant: x.plant, include: x.include === '1', date: x.date, reason: x.reason }, by());
              if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
          });
        });
      },
    };
  }

  /* ═══ 1. Network links ═══════════════════════════════ */
  const LEVELS = ['plant_gs', 'plant_fd', 'gs_gs', 'gs_cd', 'gs_fd', 'fd_cab', 'cab_cust'];
  function _network() {
    const all = SetupData.links();
    const q = _q.toLowerCase();
    const list = all.filter(r => (_lv === 'all' || (_lv === 'unlinked' ? r.unlinked : r.lv === _lv)) && (!q || (r.from + ' ' + r.to + ' ' + r.via).toLowerCase().includes(q)))
      .sort((a, b) => (b.unlinked ? 1 : 0) - (a.unlinked ? 1 : 0));
    const unl = all.filter(r => r.unlinked).length, nPlants = typeof GenReport !== 'undefined' ? GenReport.rows().length : 48;
    const cnt = lv => all.filter(r => r.lv === lv).length;
    const shown = ElmsPager.slice('net', list);
    const rows = shown.map(r => [`<span class="lv-tag">${i18n.t('lv_' + r.lv)}</span>`, `<strong>${UI.esc(r.from)}</strong>`, '→', r.unlinked ? `<span class="badge badge-warning">${L('មិនទាន់ភ្ជាប់', 'Not linked')}</span>` : UI.esc(r.to), `<span class="muted-sm">${UI.esc(r.via)}</span>`, r.kv, r.since || '—', r.until || '—',
      r.unlinked ? `<button class="btn btn-primary btn-sm" data-plink="${r.pid}" data-need="enter:setup">${L('ភ្ជាប់', 'Link')}</button>` : '']);
    const ch = SetupData.linkChanges();
    return {
      actions: `<button class="btn btn-primary btn-sm" id="lk-add" data-need="enter:setup">${UI.icon('plus')} ${i18n.t('lk_add')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('រោងចក្រ', 'Plants'), value: nPlants, sub: unl ? L(`មិនទាន់ភ្ជាប់ GS ឬទ្វារចរន្ត ${unl}`, `${unl} not linked to a GS or feeder`) : L('ភ្ជាប់ទាំងអស់', 'all linked'), tone: unl ? 'warn' : 'ok' })}
          ${UI.kpi({ label: 'GS', value: 95, sub: L(`${TrnData.GS.length} GS · ${cnt('gs_gs')} ខ្សែ`, `${TrnData.GS.length} GS · ${cnt('gs_gs')} lines`) })}
          ${UI.kpi({ label: L('ទ្វារចរន្ត → ត្រង់ស្វូ → កាប៊ីន', 'Feeder → transformer → cabin'), value: cnt('fd_cab'), sub: L('ទ្វារចរន្ត សាកល្បង ៨ · តាម Open point ចុងខែ', '8 pilot feeders · by Open point at month end') })}
          ${UI.kpi({ label: L('ការប្រែប្រួលបណ្តាញ', 'Network changes'), value: ch.length, sub: L('មានកាលបរិច្ឆេទ · សម្គាល់ខែដែលពាក់ព័ន្ធ', 'dated · affected months marked') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">
          <select class="filter-select" id="lk-lv"><option value="all">${i18n.t('lk_level')}: ${i18n.t('all')}</option><option value="unlinked"${_lv === 'unlinked' ? ' selected' : ''}>${L('រោងចក្រមិនទាន់ភ្ជាប់', 'Plants not linked')} (${unl})</option>${LEVELS.map(l => `<option value="${l}" ${_lv === l ? 'selected' : ''}>${i18n.t('lv_' + l)} (${cnt(l)})</option>`).join('')}</select></div></div>` +
        UI.card({ title: i18n.t('pg_setup_network') + ' · ' + L('រោងចក្រ → អនុស្ថានីយ៍ (GS) → ទ្វារចរន្ត 22 kV → ត្រង់ស្វូ → កាប៊ីន → អតិថិជន', 'Plant → GS → 22 kV feeder → transformer → cabin → customers'),
          sub: L('ភ្ជាប់ម្តង ហើយកត់ត្រាការប្រែប្រួលនីមួយៗជាមួយកាលបរិច្ឆេទ', 'Entered once; each change is recorded with its date'),
          body: UI.table([{ label: i18n.t('lk_level') }, { label: i18n.t('lk_from') }, { label: '' }, { label: i18n.t('lk_to') }, { label: i18n.t('lk_via') }, { label: 'kV' }, { label: i18n.t('lk_since') }, { label: i18n.t('lk_until') }, { label: '' }], rows) + ElmsPager.foot('net', shown.length, list.length), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('lk_changes'), sub: L('ពីម៉ឺនុយ បញ្ជូន › ការប្រែប្រួលបណ្តាញ និង ចែកចាយ › Open point', 'From Transmission › Network changes and Distribution › Open point'),
          body: UI.table([{ label: i18n.t('ch_date') }, { label: i18n.t('lk_until') }, { label: i18n.t('department') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('au_object') }, { label: i18n.t('reason') }],
            ch.map(c => [c.date, c.until || '—', UI.deptChip(c.dept), c.what, `<strong>${UI.esc(c.obj)}</strong>`, `<span class="muted-sm">${UI.esc(c.note)}</span>`])) }),
      bind($c) {
        $c.querySelector('#lk-lv').onchange = e => { _lv = e.target.value; ElmsPager.reset('net'); Router.reload(); };
        $c.querySelectorAll('[data-plink]').forEach(b => b.onclick = () => {
          const r = GenReport.find(b.dataset.plink); if (!r) return;
          const fd = r.direct === 'yes';
          UI.formModal({
            title: L('ភ្ជាប់រោងចក្រ', 'Link plant') + ' · ' + UI.esc(r.name),
            fields: [
              { id: 'to', label: (fd ? L('ទ្វារចរន្ត 22 kV', '22 kV feeder') : L('អនុស្ថានីយ៍ទទួល', 'Receiving substation')) + ' *', type: 'select', options: [['', '—']].concat(fd ? TrnData.FEEDERS.map(f => [f.key, f.key]) : TrnData.GS.map(g => [g.code, g.code + ' · ' + g.kv])), value: '' },
              { id: 'via', label: (fd ? L('ត្រង់ស្វូ F1', 'Transformer F1') : L('ខ្សែបណ្តាញ', 'Line')) + ' *', half: true, value: '' },
              { id: 'since', label: i18n.t('lk_since') + ' *', type: 'date', half: true, value: r.cod || new Date().toISOString().slice(0, 10) },
            ],
            validate: v => !v.to ? (fd ? L('ត្រូវជ្រើស ទ្វារចរន្ត', 'Choose the feeder') : L('ត្រូវជ្រើសអនុស្ថានីយ៍', 'Choose the substation')) : !String(v.via).trim() ? (fd ? L('ត្រូវបញ្ចូលត្រង់ស្វូ F1', 'Enter transformer F1') : L('ត្រូវបញ្ចូលខ្សែបណ្តាញ', 'Enter the line')) : !v.since ? L('ត្រូវបញ្ចូលថ្ងៃចាប់ផ្តើម', 'Start date is required') : '',
            onSave: v => { SetupData.addLink({ lv: fd ? 'plant_fd' : 'plant_gs', from: r.name, to: v.to, via: String(v.via).trim(), kv: r.kv ? r.kv + ' kV' : '', since: v.since, until: '' });
              DataService.logAudit(L('ភ្ជាប់រោងចក្រ', 'Link plant'), r.name + ' → ' + v.to, String(v.via).trim() + ' · ' + v.since, 'gen'); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
          });
        });
        $c.querySelector('#lk-add').onclick = () => UI.formModal({
          title: i18n.t('lk_add'),
          fields: [
            { id: 'lv', label: i18n.t('lk_level'), type: 'select', options: LEVELS.map(l => [l, i18n.t('lv_' + l)]), value: 'fd_cab' },
            { id: 'from', label: i18n.t('lk_from'), half: true, value: 'GS01‑F40' },
            { id: 'to', label: i18n.t('lk_to'), half: true, value: '' },
            { id: 'via', label: i18n.t('lk_via'), half: true, value: '' },
            { id: 'kv', label: 'kV', type: 'select', half: true, options: ['230 kV', '115 kV', '22 kV', '0.4 kV'].map(x => [x, x]), value: '22 kV' },
            { id: 'since', label: i18n.t('lk_since'), type: 'date', half: true, value: DataService.getMonth() + '-01' },
            { id: 'until', label: i18n.t('lk_until'), type: 'date', half: true, value: '' },
          ],
          validate: v => !v.from || !v.to ? L('សូមបញ្ចូល «ពី» និង «ទៅ»', 'Enter “From” and “To”') : (v.until && v.until < v.since ? L('«ដល់ថ្ងៃ» ត្រូវនៅក្រោយ «ចាប់ពីថ្ងៃ»', '“Until” must be after “From date”') : ''),
          onSave: v => { SetupData.addLink(v); DataService.logAudit(i18n.t('lk_add'), v.from + ' → ' + v.to, v.since); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
        });
      },
    };
  }

  /* ═══ 2. Meter locations and multipliers ═════════════ */
  function _meters() {
    const all = SetupData.points();
    const q = _q.toLowerCase();
    const list = all.filter(p => (_dept === 'all' || p.dept === _dept) && (_mtype === 'all' || p.type === _mtype) && (!q || (p.node + ' ' + p.point + ' ' + p.meter).toLowerCase().includes(q)));
    const shown = ElmsPager.slice('mp', list);
    const vt = kv => kv === '0.4 kV' ? '—' : kv.replace(' kV', '') + 'kV/110V';
    const rows = shown.map(p => [UI.deptChip(p.dept), `<strong>${UI.esc(p.node)}</strong>`, p.point, `<span class="muted-sm">${UI.esc(p.meter)}</span>`, `<span class="nw">${p.kv}</span>`, `<span class="nw">${p.ct}</span>`,
      `<strong class="nw" title="CT ${p.ct} × VT ${vt(p.kv)}">×${UI.num(p.mult)}</strong>`, p.dir === 'rev' ? `<span class="dir-rev">${i18n.t('mp_rev')}</span>` : i18n.t('mp_exp'), p.reg,
      `<span class="mt-chip mt-${p.type}">${i18n.t('mt_' + p.type)}</span>`, `<span class="nw">${p.since}</span>`, `<button class="btn btn-ghost btn-sm" data-ed="${p.id}" data-need="enter:setup">${i18n.t('mp_edit')}</button>`]);
    const log = SetupData.meterLog();
    const hes = all.filter(p => p.type === 'hes').length;
    return {
      actions: `<button class="btn btn-ghost btn-sm" id="mp-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('ទីតាំងនាឡិកាស្ទង់', 'Meter locations'), value: UI.num(all.length), sub: L('រោងចក្រ GS និងកាប៊ីនសាកល្បង', 'plants, GS and pilot cabins'), filter: '' })}
          ${UI.kpi({ label: 'Smart Meter · HES', value: UI.num(hes), sub: UI.num(hes / all.length * 100, 0) + '%', filter: 'hes' })}
          ${UI.kpi({ label: 'Offline', value: UI.num(all.length - hes), sub: L('បញ្ចូលអំណានដោយដៃ', 'readings entered by hand'), tone: 'warn', filter: 'offline' })}
          ${UI.kpi({ label: L('ទិសដៅបញ្ច្រាស', 'Reverse direction'), value: all.filter(p => p.dir === 'rev').length, sub: L('Import ជំនួស Export', 'import instead of export') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">${deptSel('mp-dept', _dept)}
          <select class="filter-select" id="mp-type"><option value="all">${i18n.t('mp_type')}: ${i18n.t('all')}</option><option value="hes" ${_mtype === 'hes' ? 'selected' : ''}>${i18n.t('mt_hes')}</option><option value="offline" ${_mtype === 'offline' ? 'selected' : ''}>${i18n.t('mt_offline')}</option></select></div></div>` +
        UI.card({ title: i18n.t('pg_setup_meters'), sub: i18n.t('mp_rule'),
          body: UI.table([{ label: i18n.t('department') }, { label: L('ទីតាំង', 'Location') }, { label: i18n.t('mp_point') }, { label: i18n.t('mp_meter') }, { label: 'kV' }, { label: 'CT' },
            { label: i18n.t('mp_mult'), align: 'r' }, { label: i18n.t('mp_dir') }, { label: 'Register' }, { label: i18n.t('mp_type') }, { label: i18n.t('lk_since') }, { label: '' }], rows) + ElmsPager.foot('mp', shown.length, list.length), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('mp_log'), sub: L('ខែដែលពាក់ព័ន្ធត្រូវសម្គាល់ ហើយគណនាឡើងវិញ', 'The affected month is marked and recalculated'),
          body: UI.table([{ label: i18n.t('ch_date') }, { label: L('ទីតាំង', 'Location') }, { label: L('ប្រភេទ', 'Type') }, { label: L('មុន', 'Before') }, { label: L('ក្រោយ', 'After') }, { label: i18n.t('reason') }, { label: i18n.t('month') }],
            log.map(x => [x.date, `<strong>${UI.esc(x.node)}</strong> <span class="muted-sm">${UI.esc(x.id)}</span>`, i18n.t('ml_' + x.what), `<span class="muted-sm">${UI.esc(x.from)}</span>`, UI.esc(x.to),
              ['meter_fault', 'tr_upgrade', 'wiring'].includes(x.note) ? i18n.t(x.note) : UI.esc(x.note || ''), `<span class="badge badge-warning">${UI.monthLabel(x.date.slice(0, 7))} · ${i18n.t('month_marked')}</span>`])) }),
      bind($c) {
        $c.querySelector('#mp-dept').onchange = e => { _dept = e.target.value; ElmsPager.reset('mp'); Router.reload(); };
        $c.querySelector('#mp-type').onchange = e => { _mtype = e.target.value; ElmsPager.reset('mp'); Router.reload(); };
        /* cards: all locations · Smart Meter HES · Offline = the meter-type filter */
        UI.bindKpiFilters($c, _mtype === 'all' ? '' : _mtype, key => { _mtype = key || 'all'; ElmsPager.reset('mp'); Router.reload(); });
        $c.querySelector('#mp-csv').onclick = () => ExportService.csv('ELMS_meter_locations', ['Department', 'Location', 'Point', 'Meter', 'kV', 'CT', 'Multiplier', 'Direction', 'Register', 'Meter type', 'Since'],
          list.map(p => [p.dept, p.node, p.point, p.meter, p.kv, p.ct, p.mult, p.dir === 'rev' ? 'Import (reverse)' : 'Export', p.reg, p.type === 'hes' ? 'Smart Meter HES' : 'Offline', p.since]));
        $c.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => {
          const p = all.find(x => x.id === b.dataset.ed);
          UI.formModal({
            title: i18n.t('mp_edit') + ' · ' + p.node + ' · ' + p.point,
            intro: i18n.t('mp_rule'),
            fields: [
              { id: 'ct', label: 'CT', half: true, value: p.ct },
              { id: 'dir', label: i18n.t('mp_dir'), type: 'select', half: true, options: [['exp', i18n.t('mp_exp')], ['rev', i18n.t('mp_rev')]], value: p.dir },
              { id: 'date', label: i18n.t('lk_since'), type: 'date', half: true, value: DataService.getMonth() + '-15' },
              { id: 'reason', label: i18n.t('reason'), half: true, value: '' },
            ],
            validate: v => /^\d+(\.\d+)?\/\d+(\.\d+)?$/.test(v.ct) ? (v.reason ? '' : L('សូមបញ្ចូលមូលហេតុ', 'Enter a reason')) : L('CT ត្រូវមានទម្រង់ 400/5', 'CT must look like 400/5'),
            onSave: v => {
              const [a, s] = v.ct.split('/').map(Number);
              const vtR = p.kv === '0.4 kV' ? 1 : parseFloat(p.kv) * 1000 / 110;
              SetupData.editPoint(p.id, { ct: v.ct, dir: v.dir, mult: Math.round(a / s * vtR) }, v.date, v.reason);
              DataService.logAudit(i18n.t('au_mult'), p.node + ' · ' + p.point, p.ct + ' → ' + v.ct, p.dept);
              Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
            },
          });
        });
      },
    };
  }

  /* ═══ 3. Alert thresholds per department ═════════════ */
  function _thresh() {
    const m = DataService.getMonth();
    const T = SetupData.thresholds();
    const mb = DataService.mainBackup(m).filter(r => r.raise).length;
    const ta = TrnData.alerts(m);
    const da = DstData.alerts(m);
    const now = {
      gen_mb: mb, gen_miss: m === DataService.OPEN_MONTH ? 3 : 1, trn_miss: ta.filter(a => a.type_en === 'Missing reading').length,
      trn_neg: ta.filter(a => a.type_en === 'Negative loss').length,
      trn_line: (() => { const t = T.find(x => x.key === 'trn_line'); return t ? TrnPeriod.lineLoss(m).filter(s => !s.agg && s.send > 0 && s.loss / s.send * 100 > t.pct).length : 0; })(),
      trn_tr: (() => { const t = T.find(x => x.key === 'trn_tr'); return t ? TrnData.gsLoss(m).filter(r => !r.agg && r.eIn - (r.bus230 || 0) > 0 && r.tr / (r.eIn - (r.bus230 || 0)) * 100 > t.pct).length : 0; })(), dst_cab: da.filter(a => a.raised).length, dst_fd: 0,
      /* Distribution: counted on letter 1442 (Kampong Cham, Aug 2026) — negative loss, and #DIV/0! (no EDC Check energy) */
      dst_neg: DstData.LETTER_1442.filter(k => k.pct !== null && k.pct < 0).length, dst_miss: DstData.LETTER_1442.filter(k => k.div0).length,
    };
    const inp = (t, f, w) => t[f] === undefined ? '<span class="muted-sm">—</span>' : `<input class="form-input th-in" type="number" step="any" data-k="${t.key}" data-f="${f}" value="${t[f]}" style="width:${w}px" data-need="thresh:${t.dept}">`;
    const DS = AlertService.depts();
    /* a column shows only when an alert of that department uses it (Generation has no minimum kWh) */
    /* the feeder-pair rule is for the pilot feeders (not in the Distribution minutes): administrators only */
    const cards = (DS.length ? DS : ['gen', 'trn', 'dst']).map(d => { const TT = T.filter(t => t.dept === d && (t.key !== 'dst_fd' || Access.isAdmin())), has = f => TT.some(t => t[f] !== undefined);
      /* «Sent to» only when more than one department is shown: a department sees alerts sent to itself */
      const keep = [true, has('pct'), has('kwh'), has('days'), DS.length !== 1, true, true, true, true], pick = a => a.filter((_, i) => keep[i]);
      /* Distribution: the minutes (19-11-2026) ask for alerts «by the set % limit» but give no figure; the values here are proposals */
      const dstNote = d !== 'dst' ? '' : `<div class="note-line">${L('កំណត់ហេតុ ១៩-១១-២០២៦៖ ជូនដំណឹងតាមកម្រិត % ដែលបានកំណត់ ប៉ុន្តែការជូនដំណឹងដោយដៃ មានការជូនដំណឹងខុសចំពោះអតិថិជនប្រើភ្លើងតិច ដូច្នេះច្បាប់នីមួយៗមាន kWh អប្បបរមាផង · ម៉ោងអាន SIM (00:00) និងអានដោយដៃ ខុសគ្នា ១–២ ថ្ងៃ ដូច្នេះ «គ្មាន EDC Check» រង់ចាំ ៣ ថ្ងៃ · ចំនួន «ខែនេះ» រាប់ពីលិខិត ១៤៤២ (កំពង់ចាម ខែសីហា ២០២៦)', 'Minutes 19-11-2026: alerts follow the set % limit, but manual alerts raised false alarms on low-use customers, so each rule also has a minimum kWh · SIM reads (00:00) and manual reads differ by 1–2 days, so «No EDC Check» waits 3 days · the «This month» counts come from letter 1442 (Kampong Cham, August 2026)')}</div>`;
      return UI.card({ title: DS.length === 1 ? i18n.t('pg_setup_thresh') + ' · ' + UI.deptLabel(d) : UI.deptLabel(d),
      right: d === 'dst' ? `<span class="badge badge-warning" title="${L('មិនមានតួលេខក្នុងឯកសារ', 'No figure in the documents')}">${L('តម្លៃស្នើ · រង់ចាំនាយកដ្ឋានបញ្ជាក់', 'Proposed · awaiting the department')}</span>` : '',
      body: UI.table(pick([{ label: i18n.t('th_alert') }, { label: i18n.t('th_pct') }, { label: i18n.t('th_kwh') }, { label: i18n.t('th_days') }, { label: i18n.t('th_to') }, { label: i18n.t('th_ch') }, { label: i18n.t('lk_since') }, { label: i18n.t('th_now'), align: 'r' }, { label: '' }]),
        TT.map(t => pick([`<strong>${i18n.t(t.alert)}</strong>`, inp(t, 'pct', 76), inp(t, 'kwh', 100), inp(t, 'days', 64), i18n.t(t.to), `<span class="muted-sm">${i18n.t(t.ch)}</span>`,
          `<input class="form-input th-in" type="date" data-k="${t.key}" data-f="since" value="${t.since}" style="width:140px" data-need="thresh:${t.dept}">`,
          (now[t.key] ? `<span class="badge badge-warning">${now[t.key]}</span>` : '<span class="muted-sm">0</span>') + (t.dept === 'dst' && t.key !== 'dst_fd' ? ` <span class="muted-sm">${L('លិខិត ១៤៤២', 'letter 1442')}</span>` : ''), `<button class="btn btn-ghost btn-sm" data-sv="${t.key}" data-need="thresh:${t.dept}">${i18n.t('save')}</button>`]))) + dstNote,
      cls: 'mb-md' }); }).join('');
    /* Transmission: the reading days (minutes 18-11-2026: readings twice a month, on day 27 for billing and at month end for loss) */
    const showRead = (DS.length ? DS : ['gen', 'trn', 'dst']).includes('trn');
    const edRead = Access.canEditPlan('trn');
    const miss = T.find(x => x.key === 'trn_miss') || {}, bd = TrnConf.billDay(), dmy = d => d ? d.split('-').reverse().join('/') : '—';
    const readCard = !showRead ? '' : UI.card({ title: L('ថ្ងៃស្រង់អំណាន', 'Reading days') + (DS.length === 1 ? '' : ' · ' + UI.deptLabel('trn')),
      sub: L('ស្រង់ ២ ដងក្នុងមួយខែ ពី Load Profile ដដែល · កំណត់ហេតុប្រជុំនាយកដ្ឋានបញ្ជូន ១៨-១១-២០២៦', 'Read twice a month from the same load profile · Transmission Dept minutes 18-11-2026'),
      body: UI.table([{ label: L('ការស្រង់', 'Reading') }, { label: L('រយៈពេល', 'Period') }, { label: L('ប្រើសម្រាប់', 'Used for') }, { label: i18n.t('lk_since') }, { label: '' }], [
        [`<strong>${L('Loss ប្រចាំខែ', 'Monthly loss')}</strong>`, L('ថ្ងៃទី ១ 00:00 → ថ្ងៃចុងខែ 24:00', 'Day 1 00:00 → last day 24:00'), `<span class="muted-sm">${L('Loss បញ្ជូន និងការផ្គត់ផ្គង់ថាមពល · តាមឯកសារ Loss', 'Transmission loss and the energy hand-over · as the loss sheets')}</span>`, '—', `<span class="badge badge-neutral">${L('ថេរ', 'Fixed')}</span>`],
        [`<strong>${L('Billing អតិថិជនធំ', 'Large-customer billing')}</strong>`, L(`ថ្ងៃទី ${bd + 1} ខែមុន 00:00 → ថ្ងៃទី ${bd} 24:00`, `Day ${bd + 1} of the month before 00:00 → day ${bd} 24:00`), `<span class="muted-sm">${L('អតិថិជនធំទិញផ្ទាល់ពី GS', 'Large customers buying straight from a GS')}</span>`,
          dmy(TrnConf.billVersions().filter(v => v.since <= new Date().toISOString().slice(0, 10)).pop().since), edRead ? `<button class="btn btn-ghost btn-sm" id="rd-bill">${i18n.t('pl_edit')}</button>` : ''],
        [`<strong>${L('រយៈពេលស្រង់ក្រោយចុងខែ', 'Reading window after month end')}</strong>`, L(`${miss.days === undefined ? '—' : miss.days} ថ្ងៃ`, `${miss.days === undefined ? '—' : miss.days} days`), `<span class="muted-sm">${L('ក្រោយរយៈពេលនេះ អំណានដែលមិនទាន់បញ្ចូលជា «អំណានបាត់» · ប្រតិទិនស្រង់អំណាន', 'After it a reading not entered is «missing» · reading calendar')}</span>`,
          dmy(miss.since), `<span class="muted-sm">${L('កែក្នុងជួរ «អំណានបាត់»', 'Edit in the «Missing reading» row')}</span>`],
      ]), cls: 'mb-md' });
    return {
      html: readCard + `<div class="note-box mb-md">${DS.length === 1 && DS[0] === 'gen' ? L('Main ធៀប Backup ជូនដំណឹងពេលភាពខុសគ្នាលើសកម្រិត % (0.4%)។ អំណានបាត់ជូនដំណឹងក្រោយចំនួនថ្ងៃដែលកំណត់។ តម្លៃថ្មីអនុវត្តចាប់ពីថ្ងៃកំណត់។', 'Main vs Backup alerts when the difference is over the % limit (0.4%). Missing reading alerts after the set number of days. A new value applies from its date.') : i18n.t('th_rule')}</div>` + cards,
      bind($c) {
        const rb = $c.querySelector('#rd-bill');
        if (rb) rb.onclick = () => UI.formModal({ title: L('ថ្ងៃស្រង់ Billing អតិថិជនធំ', 'Large-customer billing day'),
          intro: `<div class="muted-sm">${L('ថ្ងៃបច្ចុប្បន្ន', 'Current day')} <strong>${TrnConf.billDay()}</strong> · ${L('តម្លៃថ្មីអនុវត្តចាប់ពីថ្ងៃដែលកំណត់ ខែមុនៗរក្សាតម្លៃចាស់', 'The new value applies from its date; earlier months keep the old value')}</div>`,
          fields: [
            { id: 'day', label: L('ថ្ងៃស្រង់ (១–២៨)', 'Reading day (1–28)') + ' *', type: 'number', step: '1', half: true, value: '' },
            { id: 'since', label: i18n.t('lk_since') + ' *', type: 'date', half: true, value: '' },
            { id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' },
          ],
          validate: x => TrnConf.checkBill(x).join(' · '),
          onSave: x => { const e = TrnConf.setBill(x, (AuthService.getUser() || {}).name); if (e.length) { Toast.show(e.join(' · '), 'error'); return; } Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
        });
        $c.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => {
          const k = b.dataset.sv, v = {};
          let bad = false;
          $c.querySelectorAll(`.th-in[data-k="${k}"]`).forEach(i => { if (i.dataset.f === 'since') v.since = i.value; else { const n = parseFloat(i.value); if (isNaN(n) || n < 0) bad = true; v[i.dataset.f] = n; } });
          if (bad) { Toast.show(L('តម្លៃត្រូវជាចំនួនវិជ្ជមាន', 'Values must be positive numbers'), 'error'); return; }
          SetupData.saveThreshold(k, v);
          const t = T.find(x => x.key === k);
          DataService.logAudit(i18n.t('au_thresh'), UI.deptLabel(t.dept) + ' · ' + i18n.t(t.alert), [v.pct !== undefined ? v.pct + '%' : '', v.kwh !== undefined ? UI.num(v.kwh) + ' kWh' : '', v.days !== undefined ? v.days + 'd' : ''].filter(Boolean).join(' · '), t.dept);
          Toast.show(i18n.t('th_saved'), 'success'); Router.reload();
        });
      },
    };
  }

  /* ═══ Registers — as in the Oone billing meter form («លេខកូដស្រង់អំណាន»): meter register (kWh / kVar), code, note ═══ */
  function _regs() {
    const R = GenConf.regs();
    /* one list for the Generation and Transmission meters: both departments add and edit their codes */
    const ed = Access.isAdmin() || ['role_gen', 'role_trn'].includes((Access.role() || {}).role);
    const rows = R.map(r => { const u = GenConf.regUsed(r.code); return [`<strong>${UI.esc(r.unit)}</strong>`, `<code>${UI.esc(r.code)}</code>`, UI.esc(r.note || ''),
      u.length ? `<span class="muted-sm">${u.join(', ')}</span>` : '—',
      ed ? `<span class="fx-acts"><button class="btn btn-ghost btn-sm" data-rg-ed="${UI.esc(r.code)}">${L('កែប្រែ', 'Edit')}</button><button class="btn btn-ghost btn-sm" data-rg-rm="${UI.esc(r.code)}" title="${L('លុប', 'Delete')}">✕</button></span>` : '']; });
    /* same three fields as the Oone meter form; a code already in use keeps its code, only its register and note change */
    const form = r => {
      const used = r ? GenConf.regUsed(r.code) : [];
      return UI.formModal({
        title: r ? L('កែប្រែលេខកូដស្រង់អំណាន', 'Edit reading code') + ' · ' + UI.esc(r.code) : L('បន្ថែមលេខកូដស្រង់អំណាន', 'Add reading code'),
        fields: [
          { id: 'unit', label: L('ថ្នាក់នាឡិកា', 'Meter register') + ' *', type: 'select', half: true, options: GenConf.UNITS.map(u => [u, u]), value: r ? r.unit : 'kWh' },
          used.length ? { id: 'codeRo', label: L('លេខកូដ', 'Code'), half: true, readonly: true, value: r.code, hint: L('ប្រើក្នុង ', 'Used in ') + used.join(', ') }
            : { id: 'code', label: L('លេខកូដ', 'Code') + ' *', half: true, value: r ? r.code : '' },
          { id: 'note', label: L('ចំណាំ/សម្គាល់', 'Note'), type: 'textarea', value: r ? r.note : '' },
        ],
        validate: v => { delete v.codeRo; return GenConf.regCheck(Object.assign({ code: r ? r.code : '' }, v), r ? r.code : null).join(' · '); },
        onSave: v => { delete v.codeRo; GenConf.regSave(Object.assign({ code: r ? r.code : '' }, v), r ? r.code : null); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
      });
    };
    return {
      month: false,
      actions: ed ? `<button class="btn btn-primary btn-sm" id="rg-add">${UI.icon('plus')} ${L('បន្ថែមលេខកូដ', 'Add code')}</button>` : '',
      html: UI.card({ title: L('លេខកូដស្រង់អំណាន', 'Reading codes') + ` <span class="badge badge-neutral">${R.length}</span>`,
        sub: L('នាឡិកាស្ទង់ រូបមន្ត និងតារាងតម្លៃ ជ្រើសលេខកូដពីបញ្ជីនេះ។', 'Meters, formulas and tariff tables pick their code from this list.'),
        body: UI.table([{ label: L('ថ្នាក់នាឡិកា', 'Meter register') }, { label: L('លេខកូដ', 'Code') }, { label: L('ចំណាំ/សម្គាល់', 'Note') }, { label: L('ប្រើក្នុង', 'Used in') }, { label: '' }], rows) }),
      bind($c) {
        const a = $c.querySelector('#rg-add'); if (a) a.onclick = () => form(null);
        $c.querySelectorAll('[data-rg-ed]').forEach(b => b.onclick = () => form(GenConf.reg(b.dataset.rgEd)));
        $c.querySelectorAll('[data-rg-rm]').forEach(b => b.onclick = () => Modal.confirm({ title: L('លុប', 'Delete') + ' ' + b.dataset.rgRm, message: L('លុបលេខកូដស្រង់អំណាននេះ?', 'Delete this reading code?'), confirmText: L('លុប', 'Delete'), danger: true,
          onConfirm: () => { const e = GenConf.regRemove(b.dataset.rgRm); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success'); Router.reload(); } }));
      },
    };
  }

  /* ═══ Tariff tables (Oone style: header + dated rate rows) ═══ */
  /* list as in Oone «តារាងតម្លៃ»: search and filters, then company · code · name · customer class · calculation · currency · note */
  let _tfCo = '', _tfUse = '', _tfCur = '';
  function _tariffs() {
    const all = GenConf.tariffs();
    const ed = Access.isAdmin() || (Access.role() || {}).role === 'role_gen';
    const nm = (list, id) => { const x = list.find(y => y.id === id); return x ? L(x.km, x.en) : id; };
    const q = _q.toLowerCase();
    const T = all.filter(t => (!_tfCo || t.company === _tfCo) && (!_tfUse || t.use === _tfUse) && (!_tfCur || t.currency === _tfCur) && (!q || (t.code + ' ' + t.name + ' ' + (t.note || '')).toLowerCase().includes(q)));
    const cos = [...new Set(all.map(t => t.company))];
    const rows = T.map(t => ({ attrs: `data-tf-ed="${UI.esc(t.code)}" style="cursor:pointer"`, cells: [UI.esc(t.company), `<strong>${UI.esc(t.code)}</strong>`, UI.esc(t.name), nm(GenConf.USE, t.use), nm(GenConf.CALC, t.calc), t.currency, `<span class="muted-sm">${UI.esc(t.note || '')}</span>`,
      ed ? `<button class="btn btn-ghost btn-sm" data-tf-rm="${UI.esc(t.code)}" title="${L('លុប', 'Delete')}">✕</button>` : ''] }));
    const opt = (v, cur, label) => `<option value="${UI.esc(v)}"${v === cur ? ' selected' : ''}>${UI.esc(label)}</option>`;
    return {
      month: false,
      actions: ed ? `<button class="btn btn-primary btn-sm" id="tf-add">${UI.icon('plus')} ${L('បន្ថែម', 'Add')}</button>` : '',
      html: `<div class="filter-bar"><div class="filter-controls">
          <select class="filter-select" id="tf-fco">${opt('', _tfCo, L('ក្រុមហ៊ុន ទាំងអស់', 'All companies'))}${cos.map(c => opt(c, _tfCo, c)).join('')}</select>
          <select class="filter-select" id="tf-fuse">${opt('', _tfUse, L('ថ្នាក់អតិថិជន ទាំងអស់', 'All customer classes'))}${GenConf.USE.map(u => opt(u.id, _tfUse, L(u.km, u.en))).join('')}</select>
          <select class="filter-select" id="tf-fcur">${opt('', _tfCur, L('រូបិយប័ណ្ណ ទាំងអស់', 'All currencies'))}${GenConf.CURR.map(c => opt(c, _tfCur, c)).join('')}</select>
        </div></div>` +
        UI.card({ title: L('តារាងតម្លៃ', 'Tariff tables') + ` <span class="badge badge-neutral">${T.length}</span>`, sub: L('ចុចលើជួរ ដើម្បីបើក', 'Click a row to open it'),
          body: UI.table([{ label: L('ក្រុមហ៊ុន', 'Company') }, { label: L('លេខកូដ', 'Code') }, { label: L('ឈ្មោះ', 'Name') }, { label: L('ថ្នាក់អតិថិជន', 'Customer class') }, { label: L('ការគណនា', 'Calculation') }, { label: L('រូបិយប័ណ្ណ', 'Currency') }, { label: L('ចំណាំ/សម្គាល់', 'Note') }, { label: '' }], rows, { empty: L('រកមិនឃើញ', 'Nothing found') }) }),
      bind($c) {
        const a = $c.querySelector('#tf-add'); if (a) a.onclick = () => _tariffEditor(null);
        const re = () => Router.reload();
        $c.querySelector('#tf-fco').onchange = e => { _tfCo = e.target.value; re(); };
        $c.querySelector('#tf-fuse').onchange = e => { _tfUse = e.target.value; re(); };
        $c.querySelector('#tf-fcur').onchange = e => { _tfCur = e.target.value; re(); };
        $c.querySelectorAll('tr[data-tf-ed]').forEach(r => r.onclick = () => _tariffEditor(GenConf.tariff(r.dataset.tfEd)));
        $c.querySelectorAll('[data-tf-rm]').forEach(b => b.onclick = e => { e.stopPropagation(); Modal.confirm({ title: L('លុបតារាងតម្លៃ', 'Delete tariff') + ' ' + b.dataset.tfRm, message: L('លុបតារាងតម្លៃនេះ?', 'Delete this tariff?'), confirmText: L('លុប', 'Delete'), danger: true,
          onConfirm: () => { const er = GenConf.tarRemove(b.dataset.tfRm); Toast.show(er.length ? er[0] : L('បានលុប', 'Deleted'), er.length ? 'warning' : 'success'); Router.reload(); } }); });
      },
    };
  }
  /* Tariff form as in Oone: header (company, code, name, show from–until, note; used for, currency, calculation, meter unit)
     and «Tariff details»: periods (effective from–until) each with rows energy up to · rate · note */
  function _tariffEditor(t) {
    let periods = t ? JSON.parse(JSON.stringify(t.periods)) : [], sel = -1;
    const o = (list, v) => list.map(x => `<option value="${x.id}"${x.id === v ? ' selected' : ''}>${L(x.km, x.en)}</option>`).join('');
    const s = (list, v) => list.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
    const sh = (t && t.show) || { from: '', to: '' };
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide tf-modal tf-web">
      <div class="modal-header"><div class="modal-title">${t ? L('កែប្រែ តារាងតម្លៃ', 'Edit tariff') : L('បន្ថែម តារាងតម្លៃ', 'Add tariff')}</div></div>
      <div class="modal-body">
        <div id="tf-err"></div>
        <div class="tf-sec">${L('ព័ត៌មានទូទៅ', 'General')}</div>
        <div class="tf-row2">
          <div class="form-group"><label class="form-label">${L('លេខកូដ', 'Code')} <span class="req">*</span></label><input class="form-input" id="tf-code" value="${t ? UI.esc(t.code) : ''}" placeholder="${L('ឧ. IPP-HYD', 'e.g. IPP-HYD')}"></div>
          <div class="form-group"><label class="form-label">${L('ឈ្មោះ', 'Name')} <span class="req">*</span></label><input class="form-input" id="tf-name" value="${t ? UI.esc(t.name) : ''}"></div>
          <div class="form-group"><label class="form-label">${L('ក្រុមហ៊ុន', 'Company')} <span class="req">*</span></label><select class="form-input" id="tf-company">${t ? '' : '<option value="">—</option>'}${GenReport.OMMD_SITES.map(x => `<option${t && t.company === x ? ' selected' : ''}>${UI.esc(x)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ថ្នាក់អតិថិជន', 'Customer class')} <span class="req">*</span></label><select class="form-input" id="tf-use">${t ? '' : '<option value="">—</option>'}${o(GenConf.USE, t ? t.use : '')}</select></div>
        </div>
        <div class="tf-sec">${L('ការគណនា', 'Calculation')}</div>
        <div class="tf-row3">
          <div class="form-group"><label class="form-label">${L('រូបិយប័ណ្ណ', 'Currency')} <span class="req">*</span></label><select class="form-input" id="tf-cur">${t ? '' : '<option value="">—</option>'}${s(GenConf.CURR, t ? t.currency : '')}</select></div>
          <div class="form-group"><label class="form-label">${L('ការគណនា', 'Calculation')} <span class="req">*</span></label><select class="form-input" id="tf-calc">${t ? '' : '<option value="">—</option>'}${o(GenConf.CALC, t ? t.calc : '')}</select></div>
          <div class="form-group"><label class="form-label">${L('ថ្នាក់នាឡិកា', 'Meter unit')} <span class="req">*</span></label><select class="form-input" id="tf-unit">${t ? '' : '<option value="">—</option>'}${s(GenConf.UNITS, t ? t.unit : '')}</select></div>
        </div>
        ${t && periods.length ? `<div class="form-hint tf-lockhint">${UI.icon('lock', { cls: 'ic-inline' })} ${L('រូបិយប័ណ្ណ និងថ្នាក់នាឡិកា កែមិនបាន ព្រោះមានលម្អិតតារាងតម្លៃរួច', 'Currency and meter unit are fixed because the tariff already has details')}</div>` : ''}
        <div class="tf-sec">${L('ពេលអាចជ្រើសក្នុងទម្រង់រោងចក្រ', 'When it can be chosen in the plant form')}</div>
        <div class="tf-row2">
          <div class="form-group"><label class="form-label">${L('បង្ហាញចាប់ពី', 'Show from')}</label><input class="form-input" id="tf-sfrom" type="date" value="${sh.from || ''}"></div>
          <div class="form-group"><label class="form-label">${L('បង្ហាញដល់', 'Show until')}</label><input class="form-input" id="tf-sto" type="date" value="${sh.to || ''}"></div>
        </div>
        <div class="form-group"><label class="form-label">${L('ចំណាំ/សម្គាល់', 'Note')}</label><textarea class="form-input" id="tf-note" rows="2">${t ? UI.esc(t.note || '') : ''}</textarea></div>
        <div class="tf-sec tf-sec-bar"><span>${L('លម្អិតតារាងតម្លៃ', 'Tariff details')} <span class="req">*</span></span><button type="button" class="btn btn-ghost btn-sm" data-pd-add>${UI.icon('plus')} ${L('បន្ថែមរយៈពេល', 'Add period')}</button></div>
        <div id="tf-periods"></div>
        <div class="muted-sm" style="margin-top:8px">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
      </div>
      <div class="modal-footer">${t ? `<button class="btn btn-ghost" data-hist style="margin-right:auto">${UI.icon('clock')} ${L('ប្រវត្តិកែប្រែ', 'Change history')}</button>` : ''}<button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-primary" data-ok>${L('រក្សាទុក', 'Save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = q => bd.querySelector(q);
    if (t) $('[data-hist]').onclick = () => {
      const h = SetupData.audit().filter(a => String(a.target || '').split(' · ')[0] === t.code || String(a.target || '').indexOf(t.code + ' ·') === 0);
      UI.detailModal({ id: L('ប្រវត្តិកែប្រែ', 'Change history'), sub: UI.esc(t.code + ' · ' + t.name),
        sections: [{ title: L('ការកែប្រែ', 'Changes'), html: h.length ? UI.table([{ label: i18n.t('au_time') }, { label: i18n.t('au_user') }, { label: i18n.t('au_action') }, { label: i18n.t('au_detail') }],
          h.map(a => [`<span class="muted-sm" style="white-space:nowrap">${a.at}</span>`, UI.esc(a.user), `<strong>${UI.esc(a.what)}</strong>`, `<span class="muted-sm">${UI.esc(a.detail || '')}</span>`])) : `<div class="muted">${L('មិនទាន់មានការកែប្រែ', 'No change yet')}</div>` }] });
    };
    const optBind = root => root.addEventListener('change', e => { const c = e.target; if (!c.dataset || !c.dataset.opt) return; const w = c.closest('.tf-opt-date'), inp = w.querySelector('input[type=date]'), ns = w.querySelector('.tf-noset');
      inp.hidden = !c.checked; ns.hidden = c.checked; if (!c.checked) inp.value = ''; else if (typeof inp.showPicker === 'function') { try { inp.showPicker(); } catch (_) {} } });
    optBind(bd);
    const fmt = d => d ? d.split('-').reverse().join('/') : L('មិនកំណត់', 'no end');
    const render = () => {
      const cur = $('#tf-cur').value, unit = $('#tf-unit').value;
      const today = new Date().toISOString().slice(0, 10), u = unit || 'kWh', rc = cur && unit ? cur + '/' + unit : '';
      $('#tf-periods').innerHTML = periods.length ? periods.map((p, i) => { const now = p.from <= today && (!p.to || p.to >= today);
        return `<div class="pc${now ? ' pc-now' : ''}" data-pd="${i}">
          <div class="pc-head"><span class="pc-date">${UI.icon('clock', { cls: 'ic-inline' })} ${fmt(p.from)} → ${fmt(p.to)}</span>${now ? `<span class="badge badge-success">${L('កំពុងប្រើ', 'In force')}</span>` : ''}
            <span class="pc-acts"><button type="button" class="btn btn-ghost btn-sm" data-pd-ed="${i}">${UI.icon('edit', { cls: 'ic-inline' })} ${L('កែប្រែ', 'Edit')}</button><button type="button" class="btn btn-ghost btn-sm pc-del" data-pd-del="${i}">${UI.icon('x', { cls: 'ic-inline' })} ${L('លុប', 'Delete')}</button></span></div>
          <table class="pc-table"><thead><tr><th>${L('ថាមពល', 'Energy')} (${u})</th><th class="ta-r">${L('អត្រា', 'Rate')}${rc ? ' (' + rc + ')' : ''}</th><th>${L('គណនី', 'Account')}</th><th>${L('ចំណាំ/សម្គាល់', 'Note')}</th></tr></thead><tbody>` +
          p.rows.map((r, j) => { const last = j === p.rows.length - 1, from = j ? +p.rows[j - 1].upto + 1 : 0;
            return `<tr><td>${UI.num(from, 0)} – ${last ? L('មិនកំណត់', 'no limit') : UI.num(+r.upto, 0)}</td><td class="ta-r num"><strong>${r.rate}</strong></td><td>${UI.esc(r.acct || '—')}</td><td class="muted-sm">${UI.esc(r.note || '')}</td></tr>`; }).join('') + '</tbody></table></div>'; }).join('')
        : `<div class="pc-empty">${UI.icon('plus')} <div><strong>${L('មិនទាន់មានរយៈពេល', 'No period yet')}</strong><div class="muted-sm">${L('ចុច «បន្ថែមរយៈពេល» ដើម្បីកំណត់ថ្ងៃប្រសិទ្ធភាព និងអត្រា', 'Click “Add period” to set the effective date and rates')}</div></div></div>`;
      bd.querySelectorAll('[data-pd-ed]').forEach(el => el.onclick = () => periodDlg(+el.dataset.pdEd));
      bd.querySelectorAll('[data-pd-del]').forEach(el => el.onclick = () => { periods.splice(+el.dataset.pdDel, 1); render(); });
    };
    /* period dialog (Oone «កែប្រែ តារាងតម្លៃ»): header shown read-only, effective from–until, rows energy · rate · note */
    const periodDlg = idx => {
      const calc = $('#tf-calc').value, cur = $('#tf-cur').value, unit = $('#tf-unit').value;
      const last = periods.length ? periods[periods.length - 1] : null;
      let p = idx >= 0 ? JSON.parse(JSON.stringify(periods[idx])) : { from: '', to: '', rows: (last ? JSON.parse(JSON.stringify(last.rows)) : [{ upto: '', rate: '', acct: '', note: '' }]) };
      let rsel = -1;
      const d = document.createElement('div');
      d.className = 'modal-backdrop';
      d.innerHTML = `<div class="modal modal-wide tf-modal tf-web">
        <div class="modal-header"><div class="modal-title">${idx >= 0 ? L('កែប្រែ រយៈពេល', 'Edit period') : L('បន្ថែម រយៈពេល', 'Add period')} · ${UI.esc($('#tf-code').value || '')}</div></div>
        <div class="modal-body">
          <div id="pd-err"></div>
          <div class="pd-sum"><strong>${UI.esc($('#tf-code').value || '—')}</strong> · ${UI.esc($('#tf-name').value || '—')}<span class="pd-chip">${L(GenConf.CALC.find(c => c.id === calc).km, GenConf.CALC.find(c => c.id === calc).en)}</span><span class="pd-chip">${cur}/${unit}</span></div>
          <div class="tf-row2">
            <div class="form-group"><label class="form-label">${L('ប្រសិទ្ធភាពចាប់ពី', 'Effective from')} <span class="req">*</span></label><input class="form-input" id="pd-from" type="date" value="${p.from}"></div>
            <div class="form-group"><label class="form-label">${L('ប្រសិទ្ធភាពដល់', 'Effective until')}</label><input class="form-input" id="pd-to" type="date" value="${p.to}"></div>
          </div>
          <div class="tf-sec tf-sec-bar"><span>${L('អត្រា', 'Rates')} <span class="req">*</span></span>${calc === 'step' || calc === 'prog' ? `<button type="button" class="btn btn-ghost btn-sm" data-pr-add>${UI.icon('plus')} ${L('បន្ថែមកម្រិតថាមពល', 'Add energy step')}</button>` : ''}</div>
          <div id="pd-rows"></div>
        </div>
        <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-primary" data-ok>${L('យល់ព្រម', 'OK')}</button></div></div>`;
      document.getElementById('modal-container').appendChild(d);
      optBind(d);
      const q = x => d.querySelector(x);
      const rrender = () => {
        q('#pd-rows').innerHTML = `<table class="pc-table pr-edit"><thead><tr><th>${L('ថាមពលពី', 'Energy from')}</th><th>${L('ថាមពលដល់', 'Energy up to')} (${unit})</th><th>${L('អត្រា', 'Rate')} (${cur}/${unit}) <span class="req">*</span></th><th>${L('គណនី', 'Account')} <span class="req">*</span></th><th>${L('ចំណាំ/សម្គាល់', 'Note')}</th><th></th></tr></thead><tbody>` +
          p.rows.map((r, j) => { const lastRow = j === p.rows.length - 1, from = j ? (String(p.rows[j - 1].upto).trim() === '' ? '…' : UI.num(+p.rows[j - 1].upto + 1, 0)) : 0;
            return `<tr><td class="muted-sm">${from}</td>
              <td>${lastRow ? `<span class="muted-sm">${L('មិនកំណត់', 'No limit')}</span>` : `<input class="form-input pr-f" data-j="${j}" data-k="upto" inputmode="numeric" value="${r.upto}">`}</td>
              <td><input class="form-input pr-f ta-r" data-j="${j}" data-k="rate" inputmode="decimal" value="${r.rate}"></td>
              <td><input class="form-input pr-f" data-j="${j}" data-k="acct" value="${UI.esc(r.acct || '')}"></td>
              <td><input class="form-input pr-f" data-j="${j}" data-k="note" value="${UI.esc(r.note || '')}"></td>
              <td>${!lastRow ? `<button type="button" class="btn btn-ghost btn-sm pc-del" data-pr-del="${j}" title="${L('លុបជួរ', 'Delete row')}">✕</button>` : ''}</td></tr>`; }).join('') + '</tbody></table>';
        d.querySelectorAll('.pr-f').forEach(el => el.addEventListener('input', () => { p.rows[+el.dataset.j][el.dataset.k] = el.value; }));
        /* "energy from" follows the row above as it is typed, without redrawing (the cursor stays) */
        const fromSync = () => d.querySelectorAll('#pd-rows tbody tr').forEach((tr, j) => { if (!j) return; const u = String(p.rows[j - 1].upto).trim(); tr.cells[0].textContent = u === '' || isNaN(+u) ? '…' : UI.num(+u + 1, 0); });
        d.querySelectorAll('.pr-f[data-k=upto]').forEach(el => el.addEventListener('input', fromSync));
        d.querySelectorAll('[data-pr-del]').forEach(el => el.onclick = () => { p.rows.splice(+el.dataset.prDel, 1); rrender(); });
      };
      if (calc === 'step' || calc === 'prog') {
        q('[data-pr-add]').onclick = () => { p.rows.splice(p.rows.length - 1, 0, { upto: '', rate: '', acct: '', note: '' }); rrender(); };
      } else p.rows = p.rows.slice(-1);
      rrender();
      q('[data-x]').onclick = () => d.remove();
      q('[data-ok]').onclick = () => {
        p.from = q('#pd-from').value; p.to = q('#pd-to').value;
        const others = periods.filter((_, i) => i !== idx).map(x => Object.assign({}, x));
        /* a new period after an open-ended one closes it the day before (months before keep the old rate) */
        if (p.from) others.forEach(x => { if (!x.to && x.from < p.from) { const dd = new Date(p.from); dd.setDate(dd.getDate() - 1); x.to = dd.toISOString().slice(0, 10); } });
        const e = GenConf.periodCheck(p, calc, others.concat([p]));
        if (e.length) { q('#pd-err').innerHTML = `<div class="form-err fx-err">${UI.icon('alert-triangle')} <div>${e.map(UI.esc).join('<br>')}</div></div>`; return; }
        periods = idx >= 0 ? others.slice(0, idx).concat([p], others.slice(idx)) : others.concat([p]);
        periods.sort((a, b) => a.from.localeCompare(b.from)); sel = periods.indexOf(p);
        d.remove(); render();
      };
    };
    ['#tf-unit', '#tf-cur'].forEach(k => $(k).addEventListener('change', render));
    if (t && periods.length) ['#tf-unit', '#tf-cur'].forEach(k => { $(k).disabled = true; if ($(k)._ssSync) $(k)._ssSync(); });
    ['#tf-code', '#tf-name', '#tf-cur', '#tf-calc', '#tf-unit'].forEach(k => ['input', 'change'].forEach(ev => $(k).addEventListener(ev, () => { if (!String($(k).value || '').trim()) return; $(k).classList.remove('is-invalid'); const g = $(k).closest('.form-group'), n = g && g.querySelector('.tf-need'); if (n) n.remove(); })));
    $('[data-pd-add]').onclick = () => {
      const need = [['#tf-code', L('សូមបញ្ចូលលេខកូដ', 'Enter the code')], ['#tf-name', L('សូមបញ្ចូលឈ្មោះ', 'Enter the name')], ['#tf-cur', L('សូមជ្រើសរូបិយប័ណ្ណ', 'Choose the currency')], ['#tf-calc', L('សូមជ្រើសការគណនា', 'Choose the calculation')], ['#tf-unit', L('សូមជ្រើសថ្នាក់នាឡិកា', 'Choose the meter unit')]]
        .filter(([k]) => !String($(k).value || '').trim());
      bd.querySelectorAll('.tf-need').forEach(x => x.remove()); bd.querySelectorAll('.is-invalid').forEach(x => x.classList.remove('is-invalid'));
      if (need.length) { need.forEach(([k, m]) => { const el = $(k), g = el.closest('.form-group'); el.classList.add('is-invalid'); if (g) g.insertAdjacentHTML('beforeend', `<div class="tf-need">${m}</div>`); }); return; }
      periodDlg(-1);
    };
    render();
    $('[data-x]').onclick = () => bd.remove();
    $('[data-ok]').onclick = () => {
      const x = { code: $('#tf-code').value, name: $('#tf-name').value, use: $('#tf-use').value, company: $('#tf-company').value, currency: $('#tf-cur').value, unit: $('#tf-unit').value, calc: $('#tf-calc').value,
        show: { from: $('#tf-sfrom').value, to: $('#tf-sto').value }, note: $('#tf-note').value, periods };
      const e = GenConf.tarSave(x, t ? t.code : null);
      if (e.length) { $('#tf-err').innerHTML = `<div class="form-err fx-err">${UI.icon('alert-triangle')} <div>${e.map(UI.esc).join('<br>')}</div></div>`; bd.querySelector('.modal-body').scrollTop = 0; return; }
      bd.remove(); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  /* ═══ 4. Users and roles ═════════════════════════════ */
  function _users() {
    const R = SetupData.roles();
    const U = SetupData.users();
    const P = SetupData.PERMS;
    const unitName = u => u === 'HQ' ? i18n.t('us_hq') : (SetupData.units().find(x => x.ab === u) ? L(SetupData.units().find(x => x.ab === u).km, SetupData.units().find(x => x.ab === u).en) : u);
    const tg = (r, p) => `<button class="perm-tg ${r[p] ? 'on' : ''}" data-role="${r.role}" data-perm="${p}" data-need="enter:setup" title="${i18n.t('pm_' + p)}">${UI.icon(r[p] ? 'check' : 'minus')}</button>`;
    const roleRows = R.map(r => [`<strong>${i18n.t(r.role)}</strong>`, `<span class="muted-sm">${i18n.t('sc_' + r.role.slice(5))}</span>`,
      tg(r, 'view'), tg(r, 'enter'), tg(r, 'thresh'), U.filter(u => u.role === r.role && u.active).length]);
    /* access by menu: View when the menu is in scope; Enter on the role's own menus */
    const MENUS = ['setup', 'meter', 'gen', 'trn', 'dst', 'bal', 'bill'];
    const RT = SetupData.RIGHTS;
    const cell = (r, mn) => {
      const has = (perm) => r[perm] && (RT[perm][r.role] || []).includes(mn);
      /* thresholds of the own department are edited in Setup › Alert thresholds */
      if (mn === 'setup' && !r.menus.includes('setup')) return r.view && r.thresh && (RT.thresh[r.role] || []).length || (r.setupPages || []).length ? `<span class="pm-lv pm-2">${i18n.t('pg_setup_thresh')}</span>` : '<span class="muted-sm">—</span>';
      if (!r.view || !r.menus.includes(mn)) return '<span class="muted-sm">—</span>';
      const lv = [i18n.t('pm_view')];
      if (has('enter')) lv.push(i18n.t('pm_enter'));
      if (has('thresh')) lv.push(i18n.t('pm_thresh'));
      const pages = r.pages && mn === 'dst' ? `<div class="sub-date">${r.pages.map(pg => i18n.t(Sidebar.findItem(pg).label)).join(' · ')}${r.own ? ' · ' + L('តែខេត្តខ្លួន', 'own province') : ''}</div>` : '';
      return `<span class="pm-lv pm-${lv.length}">${lv.join(' · ')}</span>${pages}`;
    };
    const menuRows = R.map(r => [`<strong>${i18n.t(r.role)}</strong>`].concat(MENUS.map(mn => cell(r, mn))));
    const userRows = U.map(u => ({ cls: u.active ? '' : 'row-agg', cells: [`<strong>${UI.esc(u.login)}</strong>`, UI.esc(u.name), i18n.t(u.role) + (u.admin ? ` <span class="badge badge-info">${i18n.t('ommd_admin')}</span>` : ''), unitName(u.unit), `<span class="muted-sm nw">${u.last || '—'}</span>`,
      u.active ? `<span class="badge badge-success">${i18n.t('us_active')}</span>` : `<span class="badge badge-neutral">${i18n.t('us_off')}</span>`,
      `<span class="nw"><button class="btn btn-ghost btn-sm" data-ur="${u.login}" data-need="enter:setup">${i18n.t('us_changerole')}</button> <button class="btn btn-ghost btn-sm" data-ua="${u.login}" data-need="enter:setup">${u.active ? i18n.t('us_disable') : i18n.t('us_enable')}</button></span>`] }));
    const roleOpts = R.map(r => [r.role, i18n.t(r.role)]);
    const unitOpts = [['HQ', i18n.t('us_hq')]].concat(SetupData.units().map(x => [x.ab, L(x.km, x.en)]));
    return {
      month: false,
      actions: `<button class="btn btn-primary btn-sm" id="us-add" data-need="enter:setup">${UI.icon('plus')} ${i18n.t('us_add')}</button>`,
      html: `<div class="note-box mb-md">${i18n.t('us_sub')}</div>` +
        UI.card({ title: i18n.t('us_roles'), sub: i18n.t('us_rule'),
          body: UI.table([{ label: i18n.t('us_role') }, { label: i18n.t('us_scope') }, { label: i18n.t('pm_view'), cls: 'ta-c' }, { label: i18n.t('pm_enter'), cls: 'ta-c' }, { label: i18n.t('pm_thresh'), cls: 'ta-c' }, { label: i18n.t('us_n'), align: 'r' }], roleRows, { cls: 'perm-table' }), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('us_menus'),
          body: UI.table([{ label: i18n.t('us_role') }].concat(MENUS.map(mn => ({ label: i18n.t('nav_' + mn) }))), menuRows), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('us_list'), body: UI.table([{ label: i18n.t('us_login') }, { label: i18n.t('us_name') }, { label: i18n.t('us_role') }, { label: i18n.t('us_unit') }, { label: i18n.t('us_last') }, { label: i18n.t('status') }, { label: '' }], userRows) }),
      bind($c) {
        $c.querySelectorAll('.perm-tg').forEach(b => b.onclick = () => {
          const r = R.find(x => x.role === b.dataset.role), p = b.dataset.perm, on = !r[p];
          SetupData.setPerm(r.role, p, on);
          DataService.logAudit(i18n.t('pg_setup_users'), i18n.t(r.role) + ' · ' + i18n.t('pm_' + p), on ? 'on' : 'off');
          Toast.show(i18n.t('saved_ok'), 'success'); Sidebar.render(); TopBar.render(); Router.reload();
        });
        $c.querySelector('#us-add').onclick = () => UI.formModal({
          title: i18n.t('us_add'), intro: i18n.t('us_sub'),
          fields: [
            { id: 'login', label: i18n.t('us_login'), half: true, value: '' },
            { id: 'name', label: i18n.t('us_name'), half: true, value: '' },
            { id: 'role', label: i18n.t('us_role'), type: 'select', half: true, options: roleOpts, value: 'role_prov' },
            { id: 'unit', label: i18n.t('us_unit'), type: 'select', half: true, options: unitOpts, value: 'HQ' },
          ],
          validate: v => !v.login || !v.name ? L('សូមបញ្ចូលគណនី OMMD និងឈ្មោះ', 'Enter the OMMD account and the name')
            : (U.some(u => u.login === v.login) ? L('គណនីនេះមានរួចហើយ', 'This account is already listed')
            : (v.role === 'role_prov' && v.unit === 'HQ' ? L('តួនាទីខេត្ត ត្រូវជ្រើសខេត្ត', 'A provincial role needs a province') : '')),
          onSave: v => { SetupData.addUser({ login: v.login, name: v.name, role: v.role, unit: v.unit, last: '', active: true }); DataService.logAudit(i18n.t('us_add'), v.login, i18n.t(v.role)); Toast.show(i18n.t('saved_ok'), 'success'); Sidebar.render(); TopBar.render(); Router.reload(); },
        });
        $c.querySelectorAll('[data-ur]').forEach(b => b.onclick = () => {
          const u = U.find(x => x.login === b.dataset.ur);
          UI.formModal({
            title: i18n.t('us_changerole') + ' · ' + u.login,
            fields: [
              { id: 'role', label: i18n.t('us_role'), type: 'select', half: true, options: roleOpts, value: u.role },
              { id: 'unit', label: i18n.t('us_unit'), type: 'select', half: true, options: unitOpts, value: u.unit },
            ],
            validate: v => v.role === 'role_prov' && v.unit === 'HQ' ? L('តួនាទីខេត្ត ត្រូវជ្រើសខេត្ត', 'A provincial role needs a province') : '',
            onSave: v => { SetupData.setUser(u.login, v); DataService.logAudit(i18n.t('us_changerole'), u.login, i18n.t(u.role) + ' → ' + i18n.t(v.role)); Toast.show(i18n.t('saved_ok'), 'success'); Sidebar.render(); TopBar.render(); Router.reload(); },
          });
        });
        $c.querySelectorAll('[data-ua]').forEach(b => b.onclick = () => {
          const u = U.find(x => x.login === b.dataset.ua);
          SetupData.setUser(u.login, { active: !u.active });
          DataService.logAudit(u.active ? i18n.t('us_disable') : i18n.t('us_enable'), u.login, i18n.t(u.role));
          Toast.show(i18n.t('saved_ok'), 'success'); Sidebar.render(); TopBar.render(); Router.reload();
        });
      },
    };
  }

  /* ═══ 5. Audit log ═══════════════════════════════════ */
  function _audit() {
    if (_isGen()) _auDept = 'gen';
    if (_isTrn()) _auDept = 'trn';
    const all = SetupData.audit();
    const tr = s => (s && i18n.t(s) !== s ? i18n.t(s) : s) || '';
    const acts = [...new Set(all.map(a => a.what))];
    const q = _q.toLowerCase();
    const list = all.filter(a => (_auDept === 'all' || a.dept === _auDept) && (_auAct === 'all' || a.what === _auAct) && (!q || (a.user + ' ' + tr(a.what) + ' ' + a.target + ' ' + tr(a.detail)).toLowerCase().includes(q)));
    const shown = ElmsPager.slice('au', list);
    return {
      month: false,
      actions: `<button class="btn btn-ghost btn-sm" id="au-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="filter-bar"><div class="filter-controls">${_isGen() ? UI.deptChip('gen') : _isTrn() ? UI.deptChip('trn') : deptSel('au-dept', _auDept)}
          <select class="filter-select" id="au-act"><option value="all">${i18n.t('all_actions')}</option>${acts.map(a => `<option value="${UI.esc(a)}" ${_auAct === a ? 'selected' : ''}>${UI.esc(tr(a))}</option>`).join('')}</select></div></div>` +
        UI.card({ title: i18n.t('pg_setup_audit'), sub: L('ការបញ្ចូលដោយដៃ ការ Upload ការគណនាឡើងវិញ និងការកែប្រែទាំងអស់ ត្រូវកត់ត្រា', 'Every manual entry, upload, recalculation and change is recorded'),
          body: UI.table([{ label: i18n.t('au_time') }, { label: i18n.t('au_user') }, { label: i18n.t('department'), one: _isTrn() }, { label: i18n.t('au_action') }, { label: i18n.t('au_object') }, { label: i18n.t('au_detail') }, { label: '' }].filter(c => !c.one),
            /* the Transmission user sees only its own entries, so the department column is left out */
            shown.map((a, i) => ({ attrs: `data-au="${i}" style="cursor:pointer"`, cells: [`<span class="muted-sm" style="white-space:nowrap">${a.at}</span>`, UI.esc(a.user), a.dept ? UI.deptChip(a.dept) : '—', `<strong>${UI.esc(tr(a.what))}</strong>`, UI.esc(a.target), `<span class="muted-sm">${UI.esc(a.seed ? tr(a.detail) : a.detail)}</span>`, `<button class="btn btn-ghost btn-sm" data-au="${i}">${L('លម្អិត', 'Details')} →</button>`].filter((_, k) => !(k === 2 && _isTrn())) })))
            + ElmsPager.foot('au', shown.length, list.length) }),
      bind($c) {
        const ad = $c.querySelector('#au-dept'); if (ad) ad.onchange = e => { _auDept = e.target.value; Router.reload(); };
        /* one entry: what it was before, what it became, the reason and the reference */
        $c.querySelectorAll('[data-au]').forEach(el => el.addEventListener('click', e => {
          e.stopPropagation();
          const a = shown[+el.dataset.au]; if (!a) return;
          const det = a.seed ? tr(a.detail) : a.detail;
          let before = a.before, after = a.after, reason = a.reason, ref = a.ref;
          if (!a.rich && det && det.indexOf(' → ') > 0) {   /* entries written as "before → after · reason" */
            const k = det.indexOf(' → '), rest = det.slice(k + 3), d = rest.indexOf(' · ');
            before = det.slice(0, k); after = d > 0 ? rest.slice(0, d) : rest; reason = reason || (d > 0 ? rest.slice(d + 3) : '');
          }
          const row = (l, v) => v ? `<tr><th style="width:34%;text-align:left;font-weight:600;padding:8px 0;color:var(--c-muted)">${l}</th><td style="padding:8px 0">${v}</td></tr>` : '';
          UI.detailModal({ id: UI.esc(tr(a.what)), badge: a.dept ? UI.deptChip(a.dept) : '', sub: UI.esc(a.target),
            kpis: [{ label: i18n.t('au_time'), value: UI.esc(a.at) }, { label: i18n.t('au_user'), value: UI.esc(a.user) }],
            sections: [
              before !== undefined && after !== undefined ? { title: L('ការប្រែប្រួល', 'Change'), html: `<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center">
                  <div class="note-box" style="margin:0"><div class="muted-sm">${L('មុន', 'Before')}</div><strong>${UI.esc(before || '—')}</strong></div>
                  <div style="font-size:1.2rem;color:var(--c-muted)">→</div>
                  <div class="note-box" style="margin:0;border-color:var(--c-primary)"><div class="muted-sm">${L('ក្រោយ', 'After')}</div><strong>${UI.esc(after || '—')}</strong></div></div>` } : null,
              { title: L('ព័ត៌មាន', 'Information'), html: `<table style="width:100%;border-collapse:collapse">
                  ${row(i18n.t('au_object'), UI.esc(a.target))}${row(i18n.t('reason'), UI.esc(reason || ''))}${row(L('ឯកសារយោង', 'Reference'), UI.esc(ref || ''))}${a.rich ? '' : row(i18n.t('au_detail'), UI.esc(det || ''))}</table>` },
            ].filter(Boolean) });
        }));
        $c.querySelector('#au-act').onchange = e => { _auAct = e.target.value; Router.reload(); };
        $c.querySelector('#au-csv').onclick = () => ExportService.csv('ELMS_audit_log', ['Time', 'User', 'Department', 'Action', 'Object', 'Detail'],
          list.map(a => [a.at, a.user, a.dept, tr(a.what), a.target, a.seed ? tr(a.detail) : a.detail]));
      },
    };
  }

  return { mount, unmount() {}, formulaView };
})();
