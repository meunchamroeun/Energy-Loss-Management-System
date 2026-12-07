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
  lv_plant_fd:    { en: 'Plant → 22 kV feeder (direct supply)', km: 'រោងចក្រ → Feeder 22 kV (ផ្គត់ផ្គង់ផ្ទាល់)' },
  lv_gs_gs:       { en: 'GS → GS (line)',              km: 'GS → GS (ខ្សែ)' },
  lv_gs_cd:       { en: 'GS → large customers',        km: 'GS → អតិថិជនធំ' },
  lv_gs_fd:       { en: 'GS → 22 kV feeder',           km: 'GS → Feeder 22 kV' },
  lv_fd_cab:      { en: 'Feeder → cabin',              km: 'Feeder → កាប៊ីន' },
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
  mp_edit:        { en: 'Edit',                        km: 'កែ' },
  mp_rule:        { en: 'Multiplier = CT ratio × VT ratio. A change takes effect from its date; months before it keep the old multiplier.', km: 'មេគុណ = ផលធៀប CT × ផលធៀប VT។ ការកែមានប្រសិទ្ធភាពចាប់ពីថ្ងៃកែ ខែមុនៗរក្សាមេគុណចាស់។' },
  mp_log:         { en: 'Meter replacement and multiplier changes', km: 'ការប្តូរនាឡិកាស្ទង់ និងការកែមេគុណ' },
  ml_replace:     { en: 'Meter replaced',              km: 'ប្តូរនាឡិកាស្ទង់' },
  ml_mult:        { en: 'Multiplier changed',          km: 'កែមេគុណ' },
  ml_dir:         { en: 'Direction changed',           km: 'កែទិសដៅ' },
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
  al_cabin:       { en: 'Cabin loss',                  km: 'Loss កាប៊ីន' },
  al_feeder:      { en: 'Feeder pair loss',            km: 'Loss គូ Feeder' },
  al_nocheck:     { en: 'No EDC CHECK data',           km: 'គ្មានទិន្នន័យ EDC CHECK' },
  us_sub:         { en: 'Users sign in with their OMMD account. This page sets what each role can do in Loss Management.', km: 'អ្នកប្រើចូលដោយគណនី OMMD។ ទំព័រនេះកំណត់អ្វីដែលតួនាទីនីមួយៗអាចធ្វើក្នុង Loss Management។' },
  us_roles:       { en: 'Roles and rights',            km: 'តួនាទី និងសិទ្ធិ' },
  us_role:        { en: 'Role',                        km: 'តួនាទី' },
  us_scope:       { en: 'Scope',                       km: 'វិសាលភាព' },
  us_n:           { en: 'Users',                       km: 'អ្នកប្រើ' },
  pm_view:        { en: 'View',                        km: 'មើល' },
  pm_enter:       { en: 'Enter',                       km: 'បញ្ចូល' },
  pm_confirm:     { en: 'Confirm',                     km: 'បញ្ជាក់' },
  pm_thresh:      { en: 'Edit alert thresholds',       km: 'កែកម្រិតជូនដំណឹង' },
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
  us_rule:        { en: 'Click a mark to change a right; it applies at once. Enter, Confirm and Edit thresholds need View. The OMMD administrator has every right. Each change is recorded in the audit log.', km: 'ចុចលើសញ្ញា ដើម្បីប្តូរសិទ្ធិ ហើយអនុវត្តភ្លាម។ បញ្ចូល បញ្ជាក់ និងកែកម្រិតជូនដំណឹង ត្រូវមានសិទ្ធិមើលជាមុន។ អ្នកគ្រប់គ្រង OMMD មានសិទ្ធិទាំងអស់។ ការប្តូរនីមួយៗកត់ត្រាក្នុង Audit log។' },
  sc_gen:         { en: 'Plants, Main/Backup, test period and COD, formulas, energy out', km: 'រោងចក្រ Main/Backup រយៈពេលសាកល្បង និង COD រូបមន្ត ថាមពលចេញ' },
  sc_trn:         { en: 'Substations, line/transformer/busbar loss, network changes, energy at substations', km: 'អនុស្ថានីយ៍ Loss ខ្សែ/ត្រង់ស្វូ/busbar ការប្រែប្រួលបណ្តាញ ថាមពលនៅអនុស្ថានីយ៍' },
  sc_dst:         { en: 'Feeders, cabins, EDC CHECK, cabin loss, alerts to provinces', km: 'Feeder កាប៊ីន EDC CHECK Loss កាប៊ីន ការជូនដំណឹងទៅខេត្ត' },
  sc_prov:        { en: 'Own province only: cabin alerts and loss against the plan', km: 'តែខេត្តខ្លួន៖ ការជូនដំណឹងកាប៊ីន និង Loss ធៀបផែនការ' },
  sc_loss:        { en: 'All departments, read only; follows up alerts', km: 'គ្រប់នាយកដ្ឋាន មើលតែប៉ុណ្ណោះ តាមដានការជូនដំណឹង' },
  sc_mgmt:        { en: 'Dashboard and the five levels, read only', km: 'Dashboard និង ៥ កម្រិត មើលតែប៉ុណ្ណោះ' },
  sc_ict:         { en: 'Setup, HES status, uploads and customer code links', km: 'ការកំណត់ ស្ថានភាព HES ការ Upload និងការភ្ជាប់កូដអតិថិជន' },
  role_prov:      { en: 'Provincial units',            km: 'អង្គភាពខេត្ត' },
  ch_inapp:       { en: 'In OMMD',                     km: 'ក្នុង OMMD' },
  ch_inapp_mail:  { en: 'In OMMD + email',             km: 'ក្នុង OMMD + អ៊ីមែល' },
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
  au_confirm:     { en: 'Monthly confirmation',        km: 'ការបញ្ជាក់ប្រចាំខែ' },
  au_meter:       { en: 'Meter replaced',              km: 'ប្តូរនាឡិកាស្ទង់' },
  au_thresh:      { en: 'Threshold changed',           km: 'កែកម្រិតជូនដំណឹង' },
  au_mult:        { en: 'Multiplier changed',          km: 'កែមេគុណ' },
  au_d_rows:      { en: '742,318 rows · 1,204 codes not linked', km: '742,318 ជួរ · 1,204 កូដមិនទាន់ភ្ជាប់' },
  au_d_reading:   { en: 'Reading 418,220 · month end 24:00', km: 'អំណាន 418,220 · ចុងខែ ២៤:០០' },
  au_d_ack:       { en: 'Backup meter CT checked, values agree after correction', km: 'ពិនិត្យ CT នាឡិកាស្ទង់ Backup តម្លៃត្រូវគ្នាក្រោយកែ' },
  au_d_recalc:    { en: 'After a multiplier change on GS10', km: 'ក្រោយកែមេគុណនៅ GS10' },
  au_d_pending:   { en: 'Waiting for the Main vs Backup checks', km: 'រង់ចាំការពិនិត្យ Main ធៀប Backup' },
  au_d_ok:        { en: 'Confirmed',        km: 'បានបញ្ជាក់' },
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
  pl_edit:       { en: 'Edit',       km: 'កែ' },
  fx_sub:        { en: 'Energy and loss formulas by plant and substation, with versions and start dates', km: 'រូបមន្តថាមពល និង Loss តាមរោងចក្រ និងអនុស្ថានីយ មានកំណែ និងថ្ងៃចាប់ផ្តើម' },
  pl_sub:        { en: 'Loss plan by province and monthly energy-out plan, with date and reason for each change', km: 'ផែនការ Loss តាមខេត្ត និងផែនការថាមពលចេញតាមខែ មានកាលបរិច្ឆេទ និងមូលហេតុនៃការកែនីមួយៗ' },
  hub_sub:       { en: 'Network, meters, alert limits, user rights and the change log', km: 'បណ្តាញ នាឡិកាស្ទង់ កម្រិតជូនដំណឹង សិទ្ធិអ្នកប្រើ និងកំណត់ត្រាការកែប្រែ' },
});

const SetupScreen = (() => {
  const L = (km, en) => i18n.L(km, en);
  let _lv = 'all', _q = '', _dept = 'all', _mtype = 'all', _auDept = 'all', _auAct = 'all', _last = '';

  /* ── System configuration hub (sample settings-hub cards) ── */
  const HUB = [
    { route: '/setup/network',    icon: 'network',   label: 'pg_setup_network',    desc: ['GS, Feeder, គូ Feeder, Open point និងកាប៊ីន', 'GS, feeders, feeder pairs, open points and cabins'] },
    { route: '/setup/meters',     icon: 'gauge',     label: 'pg_setup_meters',     desc: ['ចំណុចវាស់ មេគុណ និងប្រភេទ HES / Offline', 'Metering points, multipliers and HES / Offline type'] },
    { route: '/setup/formulas',   icon: 'function',  label: 'pg_setup_formulas',   desc: ['រូបមន្តថាមពល និង Loss តាមរោងចក្រ និងអនុស្ថានីយ មានកំណែ និងថ្ងៃចាប់ផ្តើម', 'Energy and loss formulas by plant and substation, with versions and start dates'] },
    { route: '/setup/plans',      icon: 'trend-down', label: 'pg_setup_plans',     desc: ['ផែនការ Loss តាមខេត្ត និងផែនការថាមពលចេញប្រចាំខែ ឆ្នាំ ២០២៦', 'Loss plan by province and the monthly energy-out plan for 2026'] },
    { route: '/setup/registers',  icon: 'gauge',     label: 'pg_setup_regs',       desc: ['Register អំណាន kWh និង kVarh', 'Reading registers, kWh and kVarh'] },
    { route: '/setup/tariffs',    icon: 'clipboard', label: 'pg_setup_tariffs',    desc: ['តារាងតម្លៃ និងតម្លៃតាមថ្ងៃ', 'Tariff tables and rates by date'] },
    { route: '/setup/thresholds', icon: 'sliders',   label: 'pg_setup_thresh', desc: ['កម្រិតជូនដំណឹង % និង kWh តាមកម្រិត', 'Alert limits in % and kWh by level'] },
    { route: '/setup/users',      icon: 'users',     label: 'pg_setup_users',      desc: ['សិទ្ធិ មើល បញ្ចូល បញ្ជាក់ និងកែកម្រិត តាមតួនាទី', 'View, enter, confirm and threshold rights by role'] },
    { route: '/setup/audit',      icon: 'clipboard', label: 'pg_setup_audit',      desc: ['អ្នកណាកែអ្វី និងពេលណា', 'Who changed what, and when'] },
  ];
  function _hub($c) {
    const cards = HUB.filter(h => Access.canRoute(h.route)).map(h => `
      <div class="settings-hub-card" data-go="${h.route}">
        <div class="settings-hub-card-icon">${UI.icon(h.icon)}</div>
        <div class="settings-hub-card-title">${i18n.t(h.label)}</div>
        <div class="settings-hub-card-desc">${h.route === '/setup/formulas' && Access.formulaViews().join() === 'gen' ? L('រូបមន្តថាមពលចេញតាមរោងចក្រ មានកំណែ និងថ្ងៃចាប់ផ្តើម', 'Energy-out formula of each plant, with versions and start dates') : h.route === '/setup/thresholds' && AlertService.depts().length === 1 ? L('កម្រិតជូនដំណឹង % និង kWh', 'Alert limits in % and kWh') : L(h.desc[0], h.desc[1])}</div>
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
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: Access.isAdmin() ? ({ '/setup/formulas': i18n.t('fx_sub'), '/setup/plans': i18n.t('pl_sub') }[path] || i18n.t('set_sub')) : '', tabs: Sidebar.groupItems('setup'), active: path, actions: body.actions || '', month: body.month !== false,
    }) + body.html;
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
    const seg = views.length > 1 ? `<div class="view-switcher">${views.map(v => `<button class="view-btn${v === _fxView ? ' active' : ''}" data-fxv="${v}">${i18n.t(v === 'gen' ? 'rv_gen' : 'rv_trn')}</button>`).join('')}</div>` : '';
    const ro = edit ? '' : `<span class="badge badge-neutral">${UI.icon('lock')} ${L('មើលប៉ុណ្ណោះ', 'Read only')}</span>`;
    const newBtn = id => edit ? `<button class="btn btn-primary btn-sm" id="${id}">${UI.icon('plus')} ${i18n.t('new_version')}</button>` : ro;
    const body = _fxView === 'gen' ? _fxGen(newBtn) : _fxTrn(newBtn);
    return {
      month: false,
      html: (seg ? `<div class="formula-seg" style="margin-bottom:var(--space-md);display:flex;align-items:center;gap:12px;">${seg}<span class="muted-sm">${L('រូបមន្តជាការកំណត់ មិនមែនលទ្ធផលប្រចាំខែទេ', 'Formulas are configuration, not monthly results')}</span></div>` : '') + body.html,
      bind($c) {
        $c.querySelectorAll('[data-fxv]').forEach(b => b.onclick = () => { _fxView = b.dataset.fxv; Router.reload(); });
        body.bind($c);
      },
    };
  }

  /* ═══ Plans: Distribution loss plan and Generation energy-out plan, 2026 ═══ */
  let _plView = 'dst';
  function _plans() {
    const P = SetupData.plans();
    const edDst = Access.canEditPlan('dst'), edGen = Access.canEditPlan('gen');
    const r0 = Access.role(), own = !Access.isAdmin() && r0 && ({ role_gen: 'gen', role_dst: 'dst', role_prov: 'dst' })[r0.role];
    if (own) _plView = own;
    const seg = own ? '' : `<div class="view-switcher">${[['dst', 'rv_dst'], ['gen', 'rv_gen']].map(([k, l]) => `<button class="view-btn${_plView === k ? ' active' : ''}" data-plv="${k}">${i18n.t(l)}</button>`).join('')}</div>`;
    const ro = `<span class="badge badge-neutral">${UI.icon('lock')} ${L('មើលប៉ុណ្ណោះ', 'Read only')}</span>`;
    const btn = (kind, key) => `<button class="btn btn-ghost btn-sm" data-pl="${kind}|${key}">${i18n.t('pl_edit')}</button>`;
    const genSet = P.gen.filter(g => g.gwh !== null).length;
    let body;
    if (_plView === 'dst') {
      const rows = [{ cls: 'row-hl', cells: [`<strong>${L('សរុប EDC', 'EDC total')}</strong>`, '—', `<strong>${P.edc.toFixed(2)}%</strong>`, edDst ? btn('dst', 'EDC') : ''] }]
        .concat(P.provinces.map(x => ({ cells: [L(x.km, x.en), x.ab, x.plan.toFixed(2) + '%', edDst ? btn('dst', x.ab) : ''] })));
      body = UI.card({ title: L('ផែនការ Loss ចែកចាយ ២០២៦', 'Distribution loss plan 2026'), sub: L(`EDC សរុប និង ${P.provinces.length} ខេត្ត · % នៃថាមពលចែកចាយ`, `EDC total and ${P.provinces.length} provinces · % of energy dispatched`), right: edDst ? '' : ro,
        body: UI.table([{ label: L('ទីតាំង', 'Location') }, { label: L('កូដ', 'Code') }, { label: L('ផែនការ ២០២៦', 'Plan 2026'), align: 'r' }, { label: '' }], rows), cls: 'mb-md' });
    } else {
      const rows = P.gen.map(g => ({ cells: [UI.monthLabel(g.m), g.gwh === null ? `<span class="muted-sm">${i18n.t('pa_no_plan')}</span>` : `<strong>${UI.num(g.gwh, 1)}</strong>`,
        DataService.MONTHS.includes(g.m) ? UI.gwh(DataService.balance(g.m).aTrn, 1) : '—', edGen ? btn('gen', g.m) : ''] }));
      body = UI.card({ title: L('ផែនការថាមពលចេញប្រចាំខែ ២០២៦', 'Monthly energy-out plan 2026'), sub: L(`GWh · បានកំណត់ ${genSet} ក្នុង ១២ ខែ · បង្ហាញជាខ្សែផែនការលើក្រាហ្វ ផែនការធៀបជាក់ស្តែង`, `GWh · ${genSet} of 12 months set · drawn as the plan line on the plan vs actual chart`), right: edGen ? '' : ro,
        body: UI.table([{ label: i18n.t('month') }, { label: L('ផែនការ (GWh)', 'Plan (GWh)'), align: 'r' }, { label: L('ជាក់ស្តែង ប្រគល់ទៅប្រព័ន្ធបញ្ជូន (GWh)', 'Actual handed to Transmission (GWh)'), align: 'r' }, { label: '' }], rows), cls: 'mb-md' });
    }
    const log = P.log.filter(x => x.kind === _plView);
    const nm = (k, key) => k === 'gen' ? UI.monthLabel(key) : key === 'EDC' ? L('សរុប EDC', 'EDC total') : (P.provinces.find(x => x.ab === key) ? L(P.provinces.find(x => x.ab === key).km, P.provinces.find(x => x.ab === key).en) : key);
    const fmt = (k, v) => v === null || v === undefined ? '—' : k === 'gen' ? UI.num(v, 1) + ' GWh' : (+v).toFixed(2) + '%';
    const logCard = UI.card({ title: L('ប្រវត្តិការកែប្រែ', 'Change history'), sub: L('កាលបរិច្ឆេទ មូលហេតុ និងអ្នកកែ · កត់ក្នុង Audit log ផងដែរ', 'Date, reason and who changed it · also written to the audit log'),
      body: UI.table([{ label: L('កាលបរិច្ឆេទ', 'Date') }, { label: L('ធាតុ', 'Item') }, { label: L('ពី', 'From'), align: 'r' }, { label: L('ទៅ', 'To'), align: 'r' }, { label: i18n.t('reason') }, { label: i18n.t('mn_by') }],
        log.map(x => [x.date, nm(x.kind, x.key), fmt(x.kind, x.old), fmt(x.kind, x.value), UI.esc(x.reason), UI.esc(x.by)]), { empty: L('មិនទាន់មានការកែប្រែ', 'No changes yet') }) });
    return {
      month: false,
      html: `<div style="margin-bottom:var(--space-md);display:flex;align-items:center;gap:12px;">${seg}<span class="muted-sm">${L('ផែនការជាការកំណត់ មានថ្ងៃ និងមូលហេតុរាល់ការកែ', 'Plans are configuration · every change has a date and a reason')}</span></div>` + body + logCard,
      bind($c) {
        $c.querySelectorAll('[data-plv]').forEach(b => b.onclick = () => { _plView = b.dataset.plv; Router.reload(); });
        $c.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => {
          const [kind, key] = b.dataset.pl.split('|');
          if (!Access.canEditPlan(kind)) return;
          const cur = kind === 'gen' ? P.gen.find(g => g.m === key).gwh : key === 'EDC' ? P.edc : P.provinces.find(x => x.ab === key).plan;
          UI.formModal({
            title: i18n.t('pl_edit') + ' · ' + nm(kind, key),
            fields: [
              { id: 'value', label: kind === 'gen' ? L('ផែនការ (GWh)', 'Plan (GWh)') : L('ផែនការ Loss (%)', 'Loss plan (%)'), type: 'number', step: kind === 'gen' ? '0.1' : '0.01', half: true, value: cur === null ? '' : cur },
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
              const val = v.value === '' ? null : parseFloat(v.value);
              const by = (AuthService.getUser() || {}).name || '—';
              SetupData.setPlan(kind, key, val, v.date, v.reason, by);
              DataService.logAudit(L('កែផែនការ', 'Plan changed'), nm(kind, key), fmt(kind, cur) + ' → ' + fmt(kind, val) + ' · ' + v.reason, kind === 'gen' ? 'gen' : 'dst');
              Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
            },
          });
        });
      },
    };
  }

  /* ═══ Generation: energy-out formula of each plant (GenFormula) ═══
     versions with start dates · terms = sign + meter + register · test calculation ·
     no approval step: a version takes effect on its start date · every change in the audit log */
  let _fxSel = null, _fxMiss = false;
  function _fxGen(newBtn) {
    const plants = GenReport.rows();
    if (_formulaPlant && !plants.some(p => p.id === _formulaPlant)) _formulaPlant = '';
    const has = pid => GenFormula.versions(pid).length > 0;
    const withF = plants.filter(p => has(p.id)).length;
    const future = plants.reduce((s, p) => s + GenFormula.versions(p.id).filter(f => GenFormula.state(f) === 'future').length, 0);
    const P = GenReport.find(_formulaPlant);
    const vers = GenFormula.versions(_formulaPlant);
    const cur = GenFormula.current(_formulaPlant);
    if (!vers.some(v => v.id === _fxSel)) _fxSel = cur ? cur.id : (vers[0] && vers[0].id);
    const sel = vers.find(v => v.id === _fxSel);
    const canEdit = Access.canEditFormula('gen');
    const ST = { current: ['badge-success', L('ប្រើបច្ចុប្បន្ន', 'In force')], old: ['badge-neutral', L('ចាស់', 'Old')], future: ['badge-info', L('នឹងចូលជាធរមាន', 'Starts later')] };
    const list = plants.filter(p => !_fxMiss || !has(p.id) || p.id === _formulaPlant);
    /* 1. bar: plant (select with search), filter, summary, other plant */
    const bar = `<div class="card fx-bar mb-md">
        <label class="fx-bar-plant"><span>${i18n.t('plant')}</span>
          <select class="form-input" id="fx-plant"><option value=""${_formulaPlant ? '' : ' selected'}>${L('— គ្រប់រោងចក្រ —', '— all plants —')}</option>${list.map(p => `<option value="${p.id}"${p.id === _formulaPlant ? ' selected' : ''}>${has(p.id) ? '✓ ' : '— '}${UI.esc(p.name)}</option>`).join('')}</select></label>
        <label class="chk-inline"><input type="checkbox" id="fx-miss"${_fxMiss ? ' checked' : ''}> ${L('តែរោងចក្រគ្មានរូបមន្ត', 'Only plants without a formula')}</label>
        <div class="fx-bar-sum">
          <span class="fx-pill">${L('មានរូបមន្ត', 'With a formula')} <b>${withF} / ${plants.length}</b></span>
          <span class="fx-pill">${L('នឹងចូលជាធរមាន', 'Starting later')} <b>${future}</b></span>
          ${canEdit ? `<button class="btn btn-ghost btn-sm" id="fx-create">${UI.icon('plus')} ${L('បង្កើតរូបមន្ត', 'Create formula')}</button>` : newBtn('fx-ro')}
        </div>
      </div>`;
    if (!_formulaPlant) {
      const rowsF = plants.filter(p => _fxMiss ? !has(p.id) : has(p.id)).map(p => {
        const c = GenFormula.current(p.id), vs = GenFormula.versions(p.id), nx = vs.find(f => GenFormula.state(f) === 'future');
        return { attrs: `data-fx-open="${p.id}"`, cls: 'row-click', cells: [`<strong>${UI.esc(p.name)}</strong>`, c ? `<code class="expr" title="${UI.esc(GenFormula.expr(c.terms))}">${L('ថាមពលចេញ', 'Energy out')} = ${GenFormula.expr(c.terms)}</code>` : `<span class="muted-sm">${L('មិនទាន់មាន', 'None yet')}</span>`,
          c ? c.ver + ' · ' + c.from : '—', vs.length || '—', nx ? `<span class="badge badge-info">${nx.ver} · ${nx.from}</span>` : '—'] };
      });
      return {
        html: bar + UI.card({ title: _fxMiss ? L('រោងចក្រគ្មានរូបមន្ត', 'Plants without a formula') : L('រោងចក្រមានរូបមន្ត', 'Plants with a formula'),
          body: UI.table([{ label: i18n.t('plant') }, { label: L('រូបមន្តប្រើបច្ចុប្បន្ន', 'Formula in force') }, { label: L('កំណែ · ចាប់ពីថ្ងៃ', 'Version · from') }, { label: L('ចំនួនកំណែ', 'Versions'), align: 'r' }, { label: L('កំណែបន្ទាប់', 'Next version') }], rowsF.map(r => r.cells), { empty: L('គ្មានទិន្នន័យ', 'No data') }) }),
        bind($c) {
          _fxBindHead($c); const cr = $c.querySelector('#fx-create'); if (cr) cr.onclick = _fxPickPlant;
          const trs = $c.querySelectorAll('.card tbody tr');
          rowsF.forEach((r, i) => { const tr = trs[i]; if (!tr) return; tr.style.cursor = 'pointer'; tr.onclick = () => { _formulaPlant = r.attrs.match(/"(.+)"/)[1]; _fxSel = null; Router.reload(); }; });
        },
      };
    }
    if (!vers.length) {
      return {
        html: bar + UI.card({ title: UI.esc(P.name), body: `<div class="gm-empty">${UI.icon('function')}<div><strong>${L('រោងចក្រនេះមិនទាន់មានរូបមន្តថាមពលចេញ', 'This plant has no energy-out formula yet')}</strong><div class="muted-sm">${L('បង្កើតរូបមន្ត៖ ជ្រើសនាឡិកាស្ទង់ និង Register សម្រាប់ធាតុនីមួយៗ (ឧ. Export − Import − ថាមពលប្រើក្នុងរោងចក្រ)។', 'Create the formula: choose the meter and register of each term (for example Export − Import − Auxiliary).')}</div></div>${canEdit ? `<button class="btn btn-primary btn-sm" id="fx-new">${UI.icon('plus')} ${L('បង្កើតរូបមន្ត', 'Create formula')}</button>` : ''}</div>` }),
        bind($c) { _fxBindHead($c); const cr = $c.querySelector('#fx-create'); if (cr) cr.onclick = _fxPickPlant; const b = $c.querySelector('#fx-new'); if (b) b.onclick = () => _fxEditor(null, null); },
      };
    }
    /* 2. the formula in force */
    const hero = cur ? `<div class="card fx-hero mb-md">
        <div class="fx-hero-main">
          <div class="fx-hero-top"><span class="badge badge-success">${L('ប្រើបច្ចុប្បន្ន', 'In force')} · ${cur.ver}</span><span class="muted-sm">${L('ចាប់ពី', 'from')} ${cur.from} · ${UI.esc(cur.ref)}</span></div>
          <code class="fx-hero-expr">${L('ថាមពលចេញ', 'Energy out')} = ${GenFormula.expr(cur.terms)}</code>
        </div>
        ${canEdit ? `<button class="btn btn-primary" data-fx-fix="${cur.id}">${UI.icon('wrench')} ${L('កែរូបមន្ត', 'Edit formula')}</button>` : ''}
      </div>` : '';
    /* 3. versions, edit on each row */
    const act = v => {
      const st = GenFormula.state(v);
      return `<span class="fx-acts"><button class="btn btn-ghost btn-sm" data-fx-see="${v.id}">${L('មើល', 'View')}</button>${canEdit && st === 'current' ? `<button class="btn btn-ghost btn-sm" data-fx-fix="${v.id}">${L('កែ', 'Edit')}</button>` : ''}${canEdit && st === 'future' ? `<button class="btn btn-ghost btn-sm" data-fx-edit="${v.id}">${L('កែ', 'Edit')}</button><button class="btn btn-ghost btn-sm" data-fx-del="${v.id}" title="${L('លុប', 'Delete')}">✕</button>` : ''}</span>`;
    };
    const verRows = vers.slice().reverse().map(v => ({ cls: v.id === _fxSel ? 'row-hl' : '', cells: [
      `<strong>${v.ver}</strong>`, `<code class="expr" title="${UI.esc(GenFormula.expr(v.terms))}">${L('ថាមពលចេញ', 'Energy out')} = ${GenFormula.expr(v.terms)}</code>`, v.from,
      `<span title="${UI.esc((v.reason || '') + (v.by ? ' · ' + v.by : ''))}">${UI.esc(v.ref)}</span>` + (v.sample ? ' ' + UI.sampleBadge() : ''),
      `<span class="badge ${ST[GenFormula.state(v)][0]}">${ST[GenFormula.state(v)][1]}</span>`, _fxDiff(v), act(v),
    ] }));
    /* 4. terms of the selected version, with a test value on each line */
    const meters = GenMeter.list();
    const src = y => { const m = meters.find(x => x.serial === y.meter); return m ? `<span class="badge badge-success">${m.data === 'HES' ? 'HES' : L('ដោយដៃ', 'Manual')}</span>` : `<span class="muted-sm" title="${L('មិនទាន់មានក្នុងបញ្ជីនាឡិកាស្ទង់ ELMS', 'not yet in the ELMS meter list')}">${L('មិនទាន់មាន', 'Not listed')}</span>`; };
    const termRows = sel.terms.map((y, i) => [`<span class="fx-sign ${y.sign === '-' ? 'neg' : 'pos'}">${y.sign === '-' ? '−' : '+'}</span>`, `<strong>${UI.esc(y.name)}</strong>`, UI.esc(y.meter), `<code>${y.reg}</code>`, `<span class="muted-sm">${UI.esc(y.note || '')}</span>`, src(y)]);
    return {
      month: false,
      html: bar + hero +
        UI.card({ title: L('កំណែរូបមន្ត', 'Formula versions'),
          body: UI.table([{ label: i18n.t('formula_ver') }, { label: i18n.t('formula_expr') }, { label: L('ចាប់ពីថ្ងៃ', 'From') }, { label: i18n.t('agreement_ref') }, { label: i18n.t('status') }, { label: L('ប្តូរពីកំណែមុន', 'Change from previous') }, { label: '', align: 'r' }], verRows, { cls: 'fx-vtable' }), cls: 'mb-md' }) +
        UI.card({ title: L('ធាតុរូបមន្ត', 'Formula terms') + ' · ' + sel.ver,
          body: UI.table([{ label: L('សញ្ញា', 'Sign') }, { label: L('ធាតុ', 'Term') }, { label: L('នាឡិកាស្ទង់', 'Meter') }, { label: 'Register' }, { label: L('ពិពណ៌នា', 'Description') }, { label: i18n.t('source') }], termRows, { cls: 'fx-ttable' }), cls: 'mb-md' }) +
        ``,
      bind($c) {
        _fxBindHead($c);
        const cr = $c.querySelector('#fx-create'); if (cr) cr.onclick = _fxPickPlant;
        $c.querySelectorAll('[data-fx-see]').forEach(x => x.onclick = () => { _fxSel = x.dataset.fxSee; Router.reload(); });
        $c.querySelectorAll('[data-fx-fix]').forEach(x => x.onclick = () => _fxEditor(null, GenFormula.find(x.dataset.fxFix)));
        $c.querySelectorAll('[data-fx-edit]').forEach(x => x.onclick = () => _fxEditor(x.dataset.fxEdit, GenFormula.find(x.dataset.fxEdit)));
        $c.querySelectorAll('[data-fx-del]').forEach(x => x.onclick = () => {
          const f = GenFormula.find(x.dataset.fxDel);
          UI.formModal({ title: L('លុបកំណែ', 'Delete version') + ' ' + f.ver + ' · ' + UI.esc(P.name), intro: L('ថាមពលចេញ', 'Energy out') + ' = ' + GenFormula.expr(f.terms) + ' · ' + L('ពី', 'from') + ' ' + f.from,
            fields: [{ id: 'reason', label: i18n.t('reason') + ' *', type: 'textarea' }], confirmText: L('លុប', 'Delete'),
            validate: v => v.reason ? '' : L('ត្រូវបញ្ចូលមូលហេតុ', 'Reason is required'),
            onSave: v => { const e = GenFormula.remove(f.id, v.reason); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success'); _fxSel = null; Router.reload(); } });
        });
      },
    };
  }
  function _fxDiff(v) {
    const d = GenFormula.diff(v.pid, v.id);
    if (!d) return `<span class="muted-sm">${L('កំណែដំបូង', 'first version')}</span>`;
    const one = (y, k) => `<span class="fx-d fx-d-${k}">${k === 'add' ? L('ថែម', 'add') : L('ដក', 'remove')} ${y.sign === '-' ? '−' : '+'}${UI.esc(y.name)}</span>`;
    return d.add.map(y => one(y, 'add')).concat(d.del.map(y => one(y, 'del'))).join(' ') || `<span class="muted-sm">—</span>`;
  }
  /* create a formula for a plant that has none: pick the plant, then the editor opens */
  function _fxPickPlant() {
    const none = GenReport.rows().filter(p => !GenFormula.versions(p.id).length);
    if (!none.length) { Toast.show(L('រោងចក្រទាំងអស់មានរូបមន្តរួចហើយ៖ ប្រើ «កំណែថ្មី»', 'Every plant has a formula: use “New version”'), 'info'); return; }
    UI.formModal({ title: L('បង្កើតរូបមន្តសម្រាប់រោងចក្រ', 'Create a formula for a plant'), intro: L('រោងចក្រដែលមិនទាន់មានរូបមន្ត', 'Plants without a formula') + ' (' + none.length + ')',
      fields: [{ id: 'pid', label: i18n.t('plant') + ' *', type: 'select', options: none.map(p => [p.id, p.name]) }], confirmText: L('បន្ទាប់', 'Next'),
      validate: v => v.pid ? '' : L('ជ្រើសរោងចក្រ', 'Choose a plant'),
      onSave: v => { _formulaPlant = v.pid; _fxSel = null; Router.reload(); setTimeout(() => _fxEditor(null, null), 50); } });
  }
  function _fxBindHead($c) {
    $c.querySelector('#fx-plant').onchange = e => { _formulaPlant = e.target.value; _fxSel = null; Router.reload(); };
    $c.querySelector('#fx-miss').onchange = e => { _fxMiss = e.target.checked; Router.reload(); };
  }
  /* editor: new version (base = version to start from) or edit a future version (id) */
  function _fxEditor(id, base) {
    const P = GenReport.find(_formulaPlant);
    const nextMonth = (() => { const d = new Date(), y = d.getFullYear() + (d.getMonth() === 11 ? 1 : 0), m = (d.getMonth() + 1) % 12 + 1; return y + '-' + String(m).padStart(2, '0') + '-01'; })();
    let terms = base ? base.terms.map(y => Object.assign({}, y)) : [{ name: 'Export', sign: '+', meter: '', reg: '2.8.0', note: '' }, { name: 'Import', sign: '-', meter: '', reg: '1.8.0', note: '' }, { name: 'Auxiliary', sign: '-', meter: '', reg: '1.8.0', note: L('ថាមពលប្រើក្នុងរោងចក្រ', 'auxiliary') }];
    /* meters to choose: this plant's meters and those already used in its formulas first, then every other ELMS meter */
    const own = [...new Set(GenMeter.byPlant(_formulaPlant).map(m => m.serial).concat(GenFormula.versions(_formulaPlant).flatMap(f => f.terms.map(y => y.meter))))].filter(Boolean);
    const others = [...new Set(GenMeter.list().map(m => m.serial))].filter(x => !own.includes(x));
    const mOpts = cur => `<option value="">${L('— ជ្រើសនាឡិកាស្ទង់ —', '— choose a meter —')}</option>` +
      (own.length ? `<optgroup label="${L('នាឡិកាស្ទង់របស់រោងចក្រនេះ', 'Meters of this plant')}">${own.map(x => `<option value="${UI.esc(x)}"${x === cur ? ' selected' : ''}>${UI.esc(x)}</option>`).join('')}</optgroup>` : '') +
      (others.length ? `<optgroup label="${L('នាឡិកាស្ទង់ផ្សេង', 'Other meters')}">${others.map(x => `<option value="${UI.esc(x)}"${x === cur ? ' selected' : ''}>${UI.esc(x)}</option>`).join('')}</optgroup>` : '');
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide fx-editor">
      <div class="modal-header"><div class="modal-title">${base ? L('កែរូបមន្ត', 'Edit formula') + ' ' + base.ver : L('បង្កើតរូបមន្ត', 'Create formula')} · ${UI.esc(P.name)}</div></div>
      <div class="modal-body">
        <div id="fe-err"></div>
        ${base && !id ? `<div class="fx-hint">${UI.icon('clock')} ${L('ការកែចូលជាធរមានចាប់ពីថ្ងៃដែលជ្រើស។ ខែមុនថ្ងៃនោះនៅប្រើរូបមន្តចាស់ (' + base.ver + ') ដូច្នេះ A ដែលបានប្រគល់រួចមិនប្តូរ។', 'The change takes effect from the chosen date. Months before it keep the old formula (' + base.ver + '), so A already handed over does not change.')}</div>` : ''}
        <div class="form-row" style="grid-template-columns:1fr 2fr">
          <div class="form-group"><label class="form-label">${base && !id ? L('ចាប់ពីថ្ងៃ', 'Takes effect from') : i18n.t('valid_from')} <span class="req">*</span></label><input class="form-input" id="fe-from" type="date" value="${id ? base.from : nextMonth}"></div>
          <div class="form-group"><label class="form-label">${i18n.t('agreement_ref')} <span class="req">*</span></label><input class="form-input" id="fe-ref" value="${id ? UI.esc(base.ref) : ''}"></div>
        </div>
        <div class="form-group"><label class="form-label">${i18n.t('reason')} <span class="req">*</span></label><input class="form-input" id="fe-reason" value="${id ? UI.esc(base.reason) : ''}"></div>
        <div class="gm-step">${L('ធាតុនៃរូបមន្ត', 'Terms of the formula')} <span class="req">*</span></div>
        <div id="fe-terms"></div>
        <div style="display:flex;gap:8px;margin:6px 0"><button class="btn btn-ghost btn-sm" data-add="+">${UI.icon('plus')} ${L('ធាតុ +', 'Term +')}</button><button class="btn btn-ghost btn-sm" data-add="-">${UI.icon('plus')} ${L('ធាតុ −', 'Term −')}</button></div>
        <div class="fx-chips-h">${L('ចុច Channel ដើម្បីថែមជាធាតុ +/−', 'Click a channel to add it as a + or − term')}</div>
        <div class="fx-chips" id="fe-chips"></div>
        <div class="fx-preview" id="fe-prev"></div>
        <div class="muted-sm">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${i18n.t('cancel')}</button><button class="btn btn-primary" data-ok>${i18n.t('save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = s => bd.querySelector(s);
    function render() {
      $('#fe-terms').innerHTML = `<div class="fe-grid fe-head"><span>${L('សញ្ញា', 'Sign')} <span class="req">*</span></span><span>${L('ឈ្មោះធាតុ', 'Term name')} <span class="req">*</span></span><span>${L('នាឡិកាស្ទង់', 'Meter')} <span class="req">*</span></span><span>Register <span class="req">*</span></span><span>${L('ពិពណ៌នា', 'Description')}</span><span></span></div>` +
        terms.map((y, i) => `<div class="fe-grid">
          <select class="form-input fe-f" data-i="${i}" data-k="sign"><option value="+"${y.sign === '+' ? ' selected' : ''}>+ ${L('បូក', 'add')}</option><option value="-"${y.sign === '-' ? ' selected' : ''}>− ${L('ដក', 'subtract')}</option></select>
          <input class="form-input fe-f" data-i="${i}" data-k="name" value="${UI.esc(y.name)}">
          <select class="form-input fe-f" data-i="${i}" data-k="meter">${mOpts(y.meter)}</select>
          <select class="form-input fe-f" data-i="${i}" data-k="reg">${GenConf.regs().map(r => `<option value="${r.code}"${r.code === y.reg ? ' selected' : ''}>${UI.esc(GenConf.regLabel(r.code))}</option>`).join('')}</select>
          <input class="form-input fe-f" data-i="${i}" data-k="note" value="${UI.esc(y.note || '')}">
          <button class="btn btn-ghost btn-sm" data-rm="${i}" title="${L('ដកចេញ', 'Remove')}">✕</button></div>`).join('');
      bd.querySelectorAll('.fe-f').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { terms[+el.dataset.i][el.dataset.k] = el.value; prev(); }));
      bd.querySelectorAll('[data-rm]').forEach(el => el.onclick = () => { terms.splice(+el.dataset.rm, 1); render(); });
      prev();
    }
    /* channels of the plant: its meters in ELMS and the meters already used in its formulas */
    const chans = [];
    GenMeter.byPlant(_formulaPlant).forEach(m => m.regs.forEach(r => chans.push({ meter: m.serial, reg: r, tag: m.role || '' })));
    GenFormula.versions(_formulaPlant).forEach(f => f.terms.forEach(y => { if (!chans.some(c => c.meter === y.meter && c.reg === y.reg)) chans.push({ meter: y.meter, reg: y.reg, tag: '' }); }));
    const regName = r => ({ '2.8.0': 'Export', '1.8.0': 'Import', '3.8.0': 'Import varh', '4.8.0': 'Export varh' })[r] || r;
    $('#fe-chips').innerHTML = chans.length ? chans.map((c, i) => `<span class="fx-chip"><button type="button" data-ch="${i}" data-s="+" title="+">+</button><span>${UI.esc(c.meter)} · <code>${c.reg}</code></span><button type="button" data-ch="${i}" data-s="-" title="−">−</button></span>`).join('')
      : `<span class="muted-sm">${L('រោងចក្រនេះមិនទាន់មាននាឡិកាស្ទង់ក្នុង ELMS៖ ភ្ជាប់នៅ Tab «រោងចក្រ» ឬវាយឈ្មោះនាឡិកាស្ទង់ក្នុងធាតុ', 'This plant has no meter in ELMS yet: map one in the “Plants” tab, or type the meter in the term')}</span>`;
    bd.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
      const c = chans[+b.dataset.ch];
      if (terms.some(y => y.meter === c.meter && y.reg === c.reg)) { Toast.show(L('Channel នេះមានក្នុងរូបមន្តរួចហើយ', 'This channel is already in the formula'), 'info'); return; }
      let nm = regName(c.reg), k = 2; while (terms.some(y => y.name === nm)) nm = regName(c.reg) + ' ' + k++;
      terms.push({ name: nm, sign: b.dataset.s, meter: c.meter, reg: c.reg, note: c.tag }); render();
    });
    const prev = () => {
      const probs = GenFormula.check(_formulaPlant, { from: '9999-12-31', ref: '-', reason: '-', terms }, id).filter(m => !/9999|ថ្ងៃ|date/i.test(m));
      $('#fe-prev').innerHTML = `${L('មើលជាមុន', 'Preview')}: <code class="expr big">${L('ថាមពលចេញ', 'Energy out')} = ${UI.esc(GenFormula.expr(terms)) || '—'}</code> ` +
        (probs.length ? `<span class="fx-bad" title="${UI.esc(probs.join(' · '))}">✗ ${L('មិនទាន់ត្រឹមត្រូវ', 'Not valid yet')} (${probs.length})</span>` : `<span class="fx-ok">✓ ${L('រូបមន្តត្រឹមត្រូវ', 'Valid formula')}</span>`);
    };
    bd.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { terms.push({ name: '', sign: b.dataset.add, meter: '', reg: b.dataset.add === '+' ? '2.8.0' : '1.8.0', note: '' }); render(); const ins = bd.querySelectorAll('[data-k="name"]'); ins[ins.length - 1].focus(); });
    render();
    $('[data-x]').onclick = () => bd.remove();
    $('[data-ok]').onclick = () => {
      const x = { from: $('#fe-from').value, ref: $('#fe-ref').value, reason: $('#fe-reason').value, terms };
      const e = id ? GenFormula.edit(id, x) : GenFormula.add(_formulaPlant, x);
      if (e.length) {
        $('#fe-err').innerHTML = `<div class="form-err fx-err">${UI.icon('alert-triangle')} <div>${e.map(UI.esc).join('<br>')}</div></div>`;
        bd.querySelectorAll('.form-group input, .fe-f').forEach(f => { const bad = (f.closest('.form-group') ? !!f.closest('.form-group').querySelector('.req') : ['name', 'meter'].includes(f.dataset.k)) && !f.value.trim(); f.classList.toggle('is-invalid', bad); });
        bd.querySelector('.modal-body').scrollTop = 0;
        const first = bd.querySelector('.is-invalid'); if (first) first.focus();
        return;
      }
      bd.remove(); _fxSel = null; Toast.show(i18n.t('saved_ok'), 'success'); Router.reload();
    };
  }

  function _fxTrn(newBtn) {
    const F = TrnData.FORMULAS;
    return {
      html: UI.card({ title: L('រូបមន្ត Loss បញ្ជូន', 'Transmission loss formulas'), sub: L('រក្សាជាទិន្នន័យ មានថ្ងៃចាប់ផ្តើមប្រើ និងកំណែ', 'kept as data with a start date and version'),
          right: newBtn('fx-trn-new'),
          body: UI.table([{ label: 'Loss' }, { label: i18n.t('formula') }, { label: i18n.t('formula_ver') }, { label: i18n.t('valid_from') }, { label: i18n.t('status') }],
            F.map(f => ({ cls: f.state === 'formula_current' ? 'row-hl' : '', cells: [`<strong>${i18n.t(f.key)}</strong>`, `<code class="expr">${f.expr}</code>`, `<strong>${f.ver}</strong>`, f.from,
              `<span class="badge ${f.state === 'formula_current' ? 'badge-success' : 'badge-neutral'}">${i18n.t(f.state)}</span>`] }))) +
            `<div class="note-line">${L('ពេលបណ្តាញផ្លាស់ប្តូរក្នុងខែ ខែត្រូវបែងចែក ហើយរយៈពេលនីមួយៗប្រើរូបមន្តដែលមានសុពលភាពក្នុងថ្ងៃទាំងនោះ។', 'When the network changes within a month, the month is split and each period uses the formula valid on those days.')}</div>` }),
      bind($c) {
        const b = $c.querySelector('#fx-trn-new');
        if (b) b.onclick = () => {
          DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), L('រូបមន្ត Loss បញ្ជូន', 'Transmission loss formulas'), L('បានបង្កើតកំណែថ្មី', 'new version created'), 'trn');
          Toast.show(L('បានបង្កើតកំណែថ្មី · ចូលជាធរមានតាមថ្ងៃដែលកំណត់ · បានកត់ក្នុង Audit log', 'New version created · takes effect from its date · written to the audit log'), 'success', 4000);
        };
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
          ${UI.kpi({ label: L('រោងចក្រ', 'Plants'), value: nPlants, sub: unl ? L(`មិនទាន់ភ្ជាប់ GS ឬ Feeder ${unl}`, `${unl} not linked to a GS or feeder`) : L('ភ្ជាប់ទាំងអស់', 'all linked'), tone: unl ? 'warn' : 'ok' })}
          ${UI.kpi({ label: 'GS', value: 95, sub: L(`${TrnData.GS.length} GS · ${cnt('gs_gs')} ខ្សែ`, `${TrnData.GS.length} GS · ${cnt('gs_gs')} lines`) })}
          ${UI.kpi({ label: 'Feeder → ' + i18n.t('cabin'), value: cnt('fd_cab'), sub: L('Feeder សាកល្បង ៨ · តាម Open point ចុងខែ', '8 pilot feeders · by Open point at month end') })}
          ${UI.kpi({ label: L('ការប្រែប្រួលបណ្តាញ', 'Network changes'), value: ch.length, sub: L('មានកាលបរិច្ឆេទ · សម្គាល់ខែដែលពាក់ព័ន្ធ', 'dated · affected months marked') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">
          <select class="filter-select" id="lk-lv"><option value="all">${i18n.t('lk_level')}: ${i18n.t('all')}</option><option value="unlinked"${_lv === 'unlinked' ? ' selected' : ''}>${L('រោងចក្រមិនទាន់ភ្ជាប់', 'Plants not linked')} (${unl})</option>${LEVELS.map(l => `<option value="${l}" ${_lv === l ? 'selected' : ''}>${i18n.t('lv_' + l)} (${cnt(l)})</option>`).join('')}</select></div></div>` +
        UI.card({ title: i18n.t('pg_setup_network') + ' · ' + L('រោងចក្រ → GS → Feeder → កាប៊ីន → អតិថិជន', 'Plant → GS → feeder → cabin → customers'),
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
              { id: 'to', label: (fd ? L('Feeder 22 kV', '22 kV feeder') : L('អនុស្ថានីយ៍ទទួល', 'Receiving substation')) + ' *', type: 'select', options: [['', '—']].concat(fd ? TrnData.FEEDERS.map(f => [f.key, f.key]) : TrnData.GS.map(g => [g.code, g.code + ' · ' + g.kv])), value: '' },
              { id: 'via', label: (fd ? L('ត្រង់ស្វូ F1', 'Transformer F1') : L('ខ្សែបណ្តាញ', 'Line')) + ' *', half: true, value: '' },
              { id: 'since', label: i18n.t('lk_since') + ' *', type: 'date', half: true, value: r.cod || new Date().toISOString().slice(0, 10) },
            ],
            validate: v => !v.to ? (fd ? L('ត្រូវជ្រើស Feeder', 'Choose the feeder') : L('ត្រូវជ្រើសអនុស្ថានីយ៍', 'Choose the substation')) : !String(v.via).trim() ? (fd ? L('ត្រូវបញ្ចូលត្រង់ស្វូ F1', 'Enter transformer F1') : L('ត្រូវបញ្ចូលខ្សែបណ្តាញ', 'Enter the line')) : !v.since ? L('ត្រូវបញ្ចូលថ្ងៃចាប់ផ្តើម', 'Start date is required') : '',
            onSave: v => { SetupData.addLink({ lv: fd ? 'plant_fd' : 'plant_gs', from: r.name, to: v.to, via: String(v.via).trim(), kv: r.kv ? r.kv + ' kV' : '', since: v.since, until: '' });
              DataService.logAudit(L('ភ្ជាប់រោងចក្រ', 'Link plant'), r.name + ' → ' + v.to, String(v.via).trim() + ' · ' + v.since); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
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
          ${UI.kpi({ label: L('ទីតាំងនាឡិកាស្ទង់', 'Meter locations'), value: UI.num(all.length), sub: L('រោងចក្រ GS និងកាប៊ីនសាកល្បង', 'plants, GS and pilot cabins') })}
          ${UI.kpi({ label: 'Smart Meter · HES', value: UI.num(hes), sub: UI.num(hes / all.length * 100, 0) + '%' })}
          ${UI.kpi({ label: 'Offline', value: UI.num(all.length - hes), sub: L('បញ្ចូលអំណានដោយដៃ', 'readings entered by hand'), tone: 'warn' })}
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
      gen_mb: mb, gen_miss: m === '2026-10' ? 3 : 1, trn_mb: ta.filter(a => a.type_en === 'Main vs Backup').length, trn_miss: ta.filter(a => a.type_en === 'Missing reading').length,
      trn_neg: ta.filter(a => a.type_en === 'Negative loss').length, dst_cab: da.filter(a => a.raised).length, dst_fd: 0,
      dst_neg: DstData.month(m).cabins.filter(c => c.lossPct !== null && c.lossPct < 0).length, dst_miss: DstData.month(m).cabins.filter(c => c.type === 'check' && c.kwh === null).length,
    };
    const inp = (t, f, w) => t[f] === undefined ? '<span class="muted-sm">—</span>' : `<input class="form-input th-in" type="number" step="any" data-k="${t.key}" data-f="${f}" value="${t[f]}" style="width:${w}px" data-need="thresh:${t.dept}">`;
    const DS = AlertService.depts();
    const cards = (DS.length ? DS : ['gen', 'trn', 'dst']).map(d => UI.card({ title: DS.length === 1 ? i18n.t('pg_setup_thresh') + ' · ' + UI.deptLabel(d) : UI.deptLabel(d),
      body: UI.table([{ label: i18n.t('th_alert') }, { label: i18n.t('th_pct') }, { label: i18n.t('th_kwh') }, { label: i18n.t('th_days') }, { label: i18n.t('th_to') }, { label: i18n.t('th_ch') }, { label: i18n.t('lk_since') }, { label: i18n.t('th_now'), align: 'r' }, { label: '' }],
        T.filter(t => t.dept === d).map(t => [`<strong>${i18n.t(t.alert)}</strong>`, inp(t, 'pct', 76), inp(t, 'kwh', 100), inp(t, 'days', 64), i18n.t(t.to), `<span class="muted-sm">${i18n.t(t.ch)}</span>`,
          `<input class="form-input th-in" type="date" data-k="${t.key}" data-f="since" value="${t.since}" style="width:140px" data-need="thresh:${t.dept}">`,
          now[t.key] ? `<span class="badge badge-warning">${now[t.key]}</span>` : '<span class="muted-sm">0</span>', `<button class="btn btn-ghost btn-sm" data-sv="${t.key}" data-need="thresh:${t.dept}">${i18n.t('save')}</button>`])),
      cls: 'mb-md' })).join('');
    return {
      html: cards,
      bind($c) {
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

  /* ═══ Registers (kWh / kVarh) ═══════════════════════ */
  function _regs() {
    const R = GenConf.regs();
    const ed = Access.isAdmin() || (Access.role() || {}).role === 'role_gen';
    const dir = d => { const x = GenConf.DIRS.find(y => y.id === d); return x ? L(x.km, x.en) : d; };
    const rows = R.map(r => { const u = GenConf.regUsed(r.code); return [`<strong>${r.code}</strong>`, UI.esc(r.name), r.unit, dir(r.dir), `<code>${UI.esc(r.obis || '')}</code>`, `<span class="muted-sm">${UI.esc(r.note || '')}</span>`,
      u.length ? u.join(', ') : '—', ed ? `<span class="fx-acts"><button class="btn btn-ghost btn-sm" data-rg-ed="${r.code}">${L('កែ', 'Edit')}</button><button class="btn btn-ghost btn-sm" data-rg-rm="${r.code}" title="${L('លុប', 'Delete')}">✕</button></span>` : '']; });
    const form = r => UI.formModal({
      title: r ? L('កែ Register', 'Edit register') + ' · ' + r.code : L('បន្ថែម Register', 'Add register'),
      fields: [
        { id: 'code', label: L('លេខកូដ (OBIS)', 'Code (OBIS)') + ' *', half: true, value: r ? r.code : '' },
        { id: 'name', label: L('ឈ្មោះ', 'Name') + ' *', half: true, value: r ? r.name : '' },
        { id: 'unit', label: L('ផ្ទាក់នាឡិកា', 'Meter unit') + ' *', type: 'select', half: true, options: GenConf.UNITS.map(u => [u, u]), value: r ? r.unit : 'kWh' },
        { id: 'dir', label: L('ទិស', 'Direction') + ' *', type: 'select', half: true, options: GenConf.DIRS.map(d => [d.id, L(d.km, d.en)]), value: r ? r.dir : 'import' },
        { id: 'obis', label: L('ឈ្មោះក្នុង OMMD', 'Name in OMMD'), half: true, value: r ? r.obis : '' },
        { id: 'note', label: L('ចំណាំ', 'Note'), half: true, value: r ? r.note : '' },
      ],
      validate: v => GenConf.regCheck(v, r ? r.code : null).join(' · '),
      onSave: v => { GenConf.regSave(v, r ? r.code : null); Toast.show(i18n.t('saved_ok'), 'success'); Router.reload(); },
    });
    return {
      month: false,
      actions: ed ? `<button class="btn btn-primary btn-sm" id="rg-add">${UI.icon('plus')} ${L('បន្ថែម Register', 'Add register')}</button>` : '',
      html: UI.card({ title: L('Register', 'Registers') + ` <span class="badge badge-neutral">${R.length}</span>`,
        body: UI.table([{ label: L('លេខកូដ', 'Code') }, { label: L('ឈ្មោះ', 'Name') }, { label: L('ផ្ទាក់នាឡិកា', 'Meter unit') }, { label: L('ទិស', 'Direction') }, { label: 'OMMD' }, { label: L('ចំណាំ', 'Note') }, { label: L('កំពុងប្រើក្នុង', 'Used in') }, { label: '', align: 'r' }], rows, { cls: 'fx-vtable' }) }),
      bind($c) {
        const a = $c.querySelector('#rg-add'); if (a) a.onclick = () => form(null);
        $c.querySelectorAll('[data-rg-ed]').forEach(b => b.onclick = () => form(GenConf.reg(b.dataset.rgEd)));
        $c.querySelectorAll('[data-rg-rm]').forEach(b => b.onclick = () => Modal.confirm({ title: L('លុប Register', 'Delete register') + ' ' + b.dataset.rgRm, message: L('លុប Register នេះ?', 'Delete this register?'), confirmText: L('លុប', 'Delete'),
          onConfirm: () => { const e = GenConf.regRemove(b.dataset.rgRm); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success'); Router.reload(); } }));
      },
    };
  }

  /* ═══ Tariff tables (Oone style: header + dated rate rows) ═══ */
  function _tariffs() {
    const T = GenConf.tariffs();
    const ed = Access.isAdmin() || (Access.role() || {}).role === 'role_gen';
    const nm = (list, id) => { const x = list.find(y => y.id === id); return x ? L(x.km, x.en) : id; };
    const rows = T.map(t => { const r = GenConf.rateNow(t), u = GenConf.tarUsed(t.code);
      return [`<span title="${UI.esc(t.company)}">${UI.esc(String(t.company).split(' ')[0])}</span>`, `<strong>${UI.esc(t.code)}</strong>`, `<span title="${UI.esc(t.note || '')}">${UI.esc(t.name)}</span>`, nm(GenConf.USE, t.use), nm(GenConf.CALC, t.calc), t.currency, t.unit,
        r ? `<span title="${L('ប្រសិទ្ធភាពចាប់ពី', 'Effective from')} ${r.from}"><strong>${r.rate}</strong>${r.steps > 1 ? '…' : ''}</span>` : '—',
        u.length ? `<span title="${UI.esc(u.join(', '))}">${u.length}</span>` : '—',
        ed ? `<span class="fx-acts"><button class="btn btn-ghost btn-sm" data-tf-ed="${UI.esc(t.code)}">${L('កែប្រែ', 'Edit')}</button><button class="btn btn-ghost btn-sm" data-tf-rm="${UI.esc(t.code)}" title="${L('លុប', 'Delete')}">✕</button></span>` : '']; });
    return {
      month: false,
      actions: ed ? `<button class="btn btn-primary btn-sm" id="tf-add">${UI.icon('plus')} ${L('បន្ថែម', 'Add')}</button>` : '',
      html: UI.card({ title: L('តារាងតម្លៃ', 'Tariff tables') + ` <span class="badge badge-neutral">${T.length}</span>`,
        body: UI.table([{ label: L('ក្រុមហ៊ុន', 'Company') }, { label: L('លេខកូដ', 'Code') }, { label: L('ឈ្មោះ', 'Name') }, { label: L('ប្រើសម្រាប់', 'Used for') }, { label: L('ការគណនា', 'Calculation') }, { label: L('រូបិយប័ណ្ណ', 'Currency') },
          { label: L('ផ្ទាក់នាឡិកា', 'Meter unit') }, { label: L('អត្រាបច្ចុប្បន្ន', 'Current rate') }, { label: L('រោងចក្រ', 'Plants'), align: 'r' }, { label: '', align: 'r' }], rows, { cls: 'fx-vtable' }) }),
      bind($c) {
        const a = $c.querySelector('#tf-add'); if (a) a.onclick = () => _tariffEditor(null);
        $c.querySelectorAll('[data-tf-ed]').forEach(b => b.onclick = () => _tariffEditor(GenConf.tariff(b.dataset.tfEd)));
        $c.querySelectorAll('[data-tf-rm]').forEach(b => b.onclick = () => Modal.confirm({ title: L('លុបតារាងតម្លៃ', 'Delete tariff') + ' ' + b.dataset.tfRm, message: L('លុបតារាងតម្លៃនេះ?', 'Delete this tariff?'), confirmText: L('លុប', 'Delete'),
          onConfirm: () => { const e = GenConf.tarRemove(b.dataset.tfRm); Toast.show(e.length ? e[0] : L('បានលុប', 'Deleted'), e.length ? 'warning' : 'success'); Router.reload(); } }));
      },
    };
  }
  /* Tariff form as in Oone: header (company, code, name, show from–until, note; used for, currency, calculation, meter unit)
     and «Tariff details»: periods (effective from–until) each with rows energy up to · rate · note */
  function _tariffEditor(t) {
    let periods = t ? JSON.parse(JSON.stringify(t.periods)) : [], sel = -1;
    const o = (list, v) => list.map(x => `<option value="${x.id}"${x.id === v ? ' selected' : ''}>${L(x.km, x.en)}</option>`).join('');
    const s = (list, v) => list.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
    const sh = (t && t.show) || { from: new Date().toISOString().slice(0, 10), to: '' };
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal modal-wide tf-modal">
      <div class="modal-header"><div class="modal-title">${t ? L('កែប្រែ តារាងតម្លៃ', 'Edit tariff') : L('បន្ថែម តារាងតម្លៃ', 'Add tariff')}</div></div>
      <div class="modal-body">
        <div id="tf-err"></div>
        <div class="tf-grid">
          <div class="form-group"><label class="form-label">${L('ក្រុមហ៊ុន', 'Company')} <span class="req">*</span></label><select class="form-input" id="tf-company">${GenReport.OMMD_SITES.map(x => `<option${t && t.company === x ? ' selected' : ''}>${UI.esc(x)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">${L('ប្រើសម្រាប់', 'Used for')} <span class="req">*</span></label><select class="form-input" id="tf-use">${o(GenConf.USE, t ? t.use : 'ipp')}</select></div>
          <div class="form-group"><label class="form-label">${L('លេខកូដ', 'Code')} <span class="req">*</span></label><input class="form-input" id="tf-code" value="${t ? UI.esc(t.code) : ''}"></div>
          <div class="form-group"><label class="form-label">${L('រូបិយប័ណ្ណ', 'Currency')} <span class="req">*</span></label><select class="form-input" id="tf-cur">${s(GenConf.CURR, t ? t.currency : 'USD')}</select></div>
          <div class="form-group"><label class="form-label">${L('ឈ្មោះ', 'Name')} <span class="req">*</span></label><input class="form-input" id="tf-name" value="${t ? UI.esc(t.name) : ''}"></div>
          <div class="form-group"><label class="form-label">${L('ការគណនា', 'Calculation')} <span class="req">*</span></label><select class="form-input" id="tf-calc">${o(GenConf.CALC, t ? t.calc : 'flat')}</select></div>
          <div class="form-group"><label class="form-label">${L('បង្ហាញចាប់ពី', 'Show from')}</label><input class="form-input" id="tf-sfrom" type="date" value="${sh.from || ''}"></div>
          <div class="form-group"><label class="form-label">${L('ផ្ទាក់នាឡិកា', 'Meter unit')} <span class="req">*</span></label><select class="form-input" id="tf-unit">${s(GenConf.UNITS, t ? t.unit : 'kWh')}</select></div>
          <div class="form-group"><label class="form-label">${L('បង្ហាញដល់', 'Show until')}</label><input class="form-input" id="tf-sto" type="date" value="${sh.to || ''}"></div>
          <div></div>
        </div>
        <div class="form-group"><label class="form-label">${L('ចំណាំ/សម្គាល់', 'Note')}</label><textarea class="form-input" id="tf-note" rows="2">${t ? UI.esc(t.note || '') : ''}</textarea></div>
        <div class="rg-top"><label class="form-label tf-dt">${L('លម្អិតតារាងតម្លៃ', 'Tariff details')} <span class="req">*</span></label><span class="rg-acts"><a class="link" data-pd-add>${L('បន្ថែម', 'Add')}</a><a class="link" data-pd-ed>${L('កែប្រែ', 'Edit')}</a><a class="link" data-pd-del>${L('លុប', 'Delete')}</a></span></div>
        <div class="rg-table pd-table" id="tf-periods"></div>
        <div class="muted-sm" style="margin-top:8px">${L('សញ្ញា', 'Fields with')} <span class="req">*</span> ${L('ពណ៌ក្រហម = ត្រូវបំពេញ', 'in red are required')}</div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-primary" data-ok>${L('រក្សាទុក', 'Save')}</button></div></div>`;
    document.getElementById('modal-container').appendChild(bd);
    const $ = q => bd.querySelector(q);
    const fmt = d => d ? d.split('-').reverse().join('/') : L('មិនកំណត់', 'no end');
    const render = () => {
      const cur = $('#tf-cur').value, unit = $('#tf-unit').value;
      $('#tf-periods').innerHTML = `<div class="rg-row rg-h"><span>${L('ថ្ងៃប្រសិទ្ធភាពនៃតារាងតម្លៃ', 'Effective period')}</span><span>${L('ថាមពល', 'Energy')} (${unit})</span><span>${L('អត្រា', 'Rate')} (${cur}/${unit})</span><span>${L('ចំណាំ/សម្គាល់', 'Note')}</span></div>` +
        (periods.length ? periods.map((p, i) => `<div class="pd-group${i === sel ? ' sel' : ''}" data-pd="${i}"><div class="pd-head">⊟ ${L('ចាប់ពី', 'From')} ${fmt(p.from)} ${L('ដល់', 'until')} ${fmt(p.to)}</div>` +
          p.rows.map((r, j) => `<div class="rg-row pd-row"><span></span><span>${j === p.rows.length - 1 ? L('មិនកំណត់', 'No limit') : UI.num(+r.upto, 0)}</span><span>${r.rate}</span><span class="muted-sm">${UI.esc(r.note || '')}</span></div>`).join('') + '</div>').join('')
        : `<div class="rg-empty">${L('ចុច «បន្ថែម» ដើម្បីបន្ថែមរយៈពេល និងអត្រា', 'Click “Add” to add a period and its rates')}</div>`);
      bd.querySelectorAll('[data-pd]').forEach(el => { el.onclick = () => { sel = +el.dataset.pd; render(); }; el.ondblclick = () => { sel = +el.dataset.pd; periodDlg(sel); }; });
    };
    /* period dialog (Oone «កែប្រែ តារាងតម្លៃ»): header shown read-only, effective from–until, rows energy · rate · note */
    const periodDlg = idx => {
      const calc = $('#tf-calc').value, cur = $('#tf-cur').value, unit = $('#tf-unit').value;
      const last = periods.length ? periods[periods.length - 1] : null;
      let p = idx >= 0 ? JSON.parse(JSON.stringify(periods[idx])) : { from: '', to: '', rows: (last ? JSON.parse(JSON.stringify(last.rows)) : [{ upto: '', rate: '', note: '' }]) };
      let rsel = -1;
      const d = document.createElement('div');
      d.className = 'modal-backdrop';
      d.innerHTML = `<div class="modal modal-wide tf-modal">
        <div class="modal-header"><div class="modal-title">${idx >= 0 ? L('កែប្រែ រយៈពេល', 'Edit period') : L('បន្ថែម រយៈពេល', 'Add period')} · ${UI.esc($('#tf-code').value || '')}</div></div>
        <div class="modal-body">
          <div id="pd-err"></div>
          <div class="tf-grid">
            <div class="form-group"><label class="form-label">${L('លេខកូដ', 'Code')}</label><div class="form-input is-ro">${UI.esc($('#tf-code').value || '—')}</div></div>
            <div class="form-group"><label class="form-label">${L('រូបិយប័ណ្ណ', 'Currency')}</label><div class="form-input is-ro">${cur}</div></div>
            <div class="form-group"><label class="form-label">${L('ឈ្មោះ', 'Name')}</label><div class="form-input is-ro">${UI.esc($('#tf-name').value || '—')}</div></div>
            <div class="form-group"><label class="form-label">${L('ប្រសិទ្ធភាពចាប់ពី', 'Effective from')} <span class="req">*</span></label><input class="form-input" id="pd-from" type="date" value="${p.from}"></div>
            <div class="form-group"><label class="form-label">${L('ការគណនា', 'Calculation')}</label><div class="form-input is-ro">${L(GenConf.CALC.find(c => c.id === calc).km, GenConf.CALC.find(c => c.id === calc).en)}</div></div>
            <div class="form-group"><label class="form-label">${L('ប្រសិទ្ធភាពដល់', 'Effective until')}</label><input class="form-input" id="pd-to" type="date" value="${p.to}"></div>
          </div>
          <div class="rg-top"><label class="form-label tf-dt">${L('លម្អិតតារាងតម្លៃ', 'Tariff details')} <span class="req">*</span></label><span class="rg-acts">${calc === 'step' ? `<a class="link" data-pr-add>${L('បន្ថែម', 'Add')}</a><a class="link" data-pr-del>${L('លុប', 'Delete')}</a>` : ''}</span></div>
          <div class="rg-table pr-table" id="pd-rows"></div>
        </div>
        <div class="modal-footer"><button class="btn btn-ghost" data-x>${L('បិទ', 'Close')}</button><button class="btn btn-primary" data-ok>${L('យល់ព្រម', 'OK')}</button></div></div>`;
      document.getElementById('modal-container').appendChild(d);
      const q = x => d.querySelector(x);
      const rrender = () => {
        q('#pd-rows').innerHTML = `<div class="rg-row rg-h"><span>${L('ថាមពល (ដល់)', 'Energy (up to)')} ${unit}</span><span>${L('អត្រា', 'Rate')} * (${cur}/${unit})</span><span>${L('ចំណាំ/សម្គាល់', 'Note')}</span></div>` +
          p.rows.map((r, j) => { const lastRow = j === p.rows.length - 1;
            return `<div class="rg-row${j === rsel ? ' sel' : ''}" data-pr="${j}">
              ${lastRow ? `<div class="form-input is-ro">${L('មិនកំណត់', 'No limit')}</div>` : `<input class="form-input pr-f" data-j="${j}" data-k="upto" inputmode="numeric" value="${r.upto}">`}
              <input class="form-input pr-f" data-j="${j}" data-k="rate" inputmode="decimal" value="${r.rate}">
              <input class="form-input pr-f" data-j="${j}" data-k="note" value="${UI.esc(r.note || '')}"></div>`; }).join('');
        d.querySelectorAll('.pr-f').forEach(el => el.addEventListener('input', () => { p.rows[+el.dataset.j][el.dataset.k] = el.value; }));
        d.querySelectorAll('[data-pr]').forEach(el => el.addEventListener('mousedown', () => { rsel = +el.dataset.pr; d.querySelectorAll('[data-pr]').forEach(x => x.classList.toggle('sel', +x.dataset.pr === rsel)); }));
      };
      if (calc === 'step') {
        q('[data-pr-add]').onclick = () => { p.rows.splice(p.rows.length - 1, 0, { upto: '', rate: '', note: '' }); rsel = p.rows.length - 2; rrender(); };
        q('[data-pr-del]').onclick = () => { if (rsel < 0 || p.rows.length < 2) { Toast.show(L('ចុចលើជួរដែលចង់លុបសិន', 'Click the row to delete first'), 'info'); return; } p.rows.splice(rsel, 1); rsel = -1; rrender(); };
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
    $('[data-pd-add]').onclick = () => periodDlg(-1);
    $('[data-pd-ed]').onclick = () => { if (sel < 0) { Toast.show(L('ចុចលើរយៈពេលដែលចង់កែសិន', 'Click the period to edit first'), 'info'); return; } periodDlg(sel); };
    $('[data-pd-del]').onclick = () => { if (sel < 0) { Toast.show(L('ចុចលើរយៈពេលដែលចង់លុបសិន', 'Click the period to delete first'), 'info'); return; } periods.splice(sel, 1); sel = -1; render(); };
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
      tg(r, 'view'), tg(r, 'enter'), tg(r, 'confirm'), tg(r, 'thresh'), U.filter(u => u.role === r.role && u.active).length]);
    /* access by menu: View when the menu is in scope; Enter / Confirm on the role's own menus */
    const MENUS = ['setup', 'meter', 'gen', 'trn', 'dst', 'bal', 'bill'];
    const RT = SetupData.RIGHTS;
    const cell = (r, mn) => {
      const has = (perm) => r[perm] && (RT[perm][r.role] || []).includes(mn);
      /* thresholds of the own department are edited in Setup › Alert thresholds */
      if (mn === 'setup' && !r.menus.includes('setup')) return r.view && r.thresh && (RT.thresh[r.role] || []).length || (r.setupPages || []).length ? `<span class="pm-lv pm-2">${i18n.t('pg_setup_thresh')}</span>` : '<span class="muted-sm">—</span>';
      if (!r.view || !r.menus.includes(mn)) return '<span class="muted-sm">—</span>';
      const lv = [i18n.t('pm_view')];
      if (has('enter')) lv.push(i18n.t('pm_enter'));
      if (has('confirm')) lv.push(i18n.t('pm_confirm'));
      if (has('thresh')) lv.push(i18n.t('pm_thresh'));
      const pages = r.pages && mn === 'dst' ? `<div class="sub-date">${r.pages.map(pg => i18n.t(Sidebar.findItem(pg).label)).join(' · ')} · ${L('តែខេត្តខ្លួន', 'own province')}</div>` : '';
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
          body: UI.table([{ label: i18n.t('us_role') }, { label: i18n.t('us_scope') }, { label: i18n.t('pm_view'), cls: 'ta-c' }, { label: i18n.t('pm_enter'), cls: 'ta-c' }, { label: i18n.t('pm_confirm'), cls: 'ta-c' }, { label: i18n.t('pm_thresh'), cls: 'ta-c' }, { label: i18n.t('us_n'), align: 'r' }], roleRows, { cls: 'perm-table' }), cls: 'mb-md' }) +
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
    const all = SetupData.audit();
    const tr = s => (s && i18n.t(s) !== s ? i18n.t(s) : s) || '';
    const acts = [...new Set(all.map(a => a.what))];
    const q = _q.toLowerCase();
    const list = all.filter(a => (_auDept === 'all' || a.dept === _auDept) && (_auAct === 'all' || a.what === _auAct) && (!q || (a.user + ' ' + tr(a.what) + ' ' + a.target + ' ' + tr(a.detail)).toLowerCase().includes(q)));
    const shown = ElmsPager.slice('au', list);
    return {
      month: false,
      actions: `<button class="btn btn-ghost btn-sm" id="au-csv">${i18n.t('export_csv')}</button>`,
      html: `<div class="filter-bar"><div class="filter-controls">${deptSel('au-dept', _auDept)}
          <select class="filter-select" id="au-act"><option value="all">${i18n.t('all_actions')}</option>${acts.map(a => `<option value="${UI.esc(a)}" ${_auAct === a ? 'selected' : ''}>${UI.esc(tr(a))}</option>`).join('')}</select></div></div>` +
        UI.card({ title: i18n.t('pg_setup_audit'), sub: L('ការបញ្ចូលដោយដៃ ការ Upload ការគណនាឡើងវិញ ការកែ និងការបញ្ជាក់ទាំងអស់ ត្រូវកត់ត្រា', 'Every manual entry, upload, recalculation, change and confirmation is recorded'),
          body: UI.table([{ label: i18n.t('au_time') }, { label: i18n.t('au_user') }, { label: i18n.t('department') }, { label: i18n.t('au_action') }, { label: i18n.t('au_object') }, { label: i18n.t('au_detail') }],
            shown.map(a => [`<span class="muted-sm">${a.at}</span>`, UI.esc(a.user), a.dept ? UI.deptChip(a.dept) : '—', `<strong>${UI.esc(tr(a.what))}</strong>`, UI.esc(a.target), `<span class="muted-sm">${UI.esc(a.seed ? tr(a.detail) : a.detail)}</span>`]))
            + ElmsPager.foot('au', shown.length, list.length) }),
      bind($c) {
        $c.querySelector('#au-dept').onchange = e => { _auDept = e.target.value; Router.reload(); };
        $c.querySelector('#au-act').onchange = e => { _auAct = e.target.value; Router.reload(); };
        $c.querySelector('#au-csv').onclick = () => ExportService.csv('ELMS_audit_log', ['Time', 'User', 'Department', 'Action', 'Object', 'Detail'],
          list.map(a => [a.at, a.user, a.dept, tr(a.what), a.target, a.seed ? tr(a.detail) : a.detail]));
      },
    };
  }

  return { mount, unmount() {}, formulaView };
})();
