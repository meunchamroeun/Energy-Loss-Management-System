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
  lv_gs_cd:       { en: 'GS → large customer C, D',    km: 'GS → អតិថិជនធំ C, D' },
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
  sc_gen:         { en: 'Plants, Main/Backup, test period and COD, formulas, energy out A', km: 'រោងចក្រ Main/Backup រយៈពេលសាកល្បង និង COD រូបមន្ត ថាមពលចេញ A' },
  sc_trn:         { en: 'Substations, line/transformer/busbar loss, network changes, B and E', km: 'អនុស្ថានីយ៍ Loss ខ្សែ/ត្រង់ស្វូ/busbar ការប្រែប្រួលបណ្តាញ B និង E' },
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
  au_d_ok:        { en: 'Confirmed and locked',        km: 'បានបញ្ជាក់ និងចាក់សោ' },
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
    { route: '/setup/thresholds', icon: 'sliders',   label: 'pg_setup_thresh', desc: ['កម្រិតជូនដំណឹង % និង kWh តាមកម្រិត', 'Alert limits in % and kWh by level'] },
    { route: '/setup/users',      icon: 'users',     label: 'pg_setup_users',      desc: ['សិទ្ធិ មើល បញ្ចូល បញ្ជាក់ និងកែកម្រិត តាមតួនាទី', 'View, enter, confirm and threshold rights by role'] },
    { route: '/setup/audit',      icon: 'clipboard', label: 'pg_setup_audit',      desc: ['អ្នកណាកែអ្វី និងពេលណា', 'Who changed what, and when'] },
  ];
  function _hub($c) {
    const cards = HUB.filter(h => Access.canRoute(h.route)).map(h => `
      <div class="settings-hub-card" data-go="${h.route}">
        <div class="settings-hub-card-icon">${UI.icon(h.icon)}</div>
        <div class="settings-hub-card-title">${i18n.t(h.label)}</div>
        <div class="settings-hub-card-desc">${L(h.desc[0], h.desc[1])}</div>
        <div style="margin-top:auto;padding-top:12px;"><span class="btn btn-ghost" style="font-size:0.8125rem;padding:6px 12px;">${i18n.t('hub_configure')} →</span></div>
      </div>`).join('');
    $c.innerHTML = `<div class="page-header"><div class="page-header-row"><div><h1>${i18n.t('nv_config')}</h1><p>${i18n.t('hub_sub')}</p></div></div></div>
      <div class="settings-hub-grid">${cards}</div>`;
    $c.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => Router.go(el.dataset.go)));
  }

  function mount(params, path) {
    if (path !== _last) { _q = ''; _last = path; }
    const $c = document.getElementById('content');
    if (path === '/setup') { _hub($c); return; }
    const page = { '/setup/network': _network, '/setup/meters': _meters, '/setup/formulas': _formulas, '/setup/plans': _plans, '/setup/thresholds': _thresh, '/setup/users': _users, '/setup/audit': _audit }[path] || _network;
    const body = page();
    $c.innerHTML = UI.pageHeader({
      title: UI.titleFor(path),
      sub: { '/setup/formulas': i18n.t('fx_sub'), '/setup/plans': i18n.t('pl_sub') }[path] || i18n.t('set_sub'), tabs: Sidebar.groupItems('setup'), active: path, actions: body.actions || '', month: body.month !== false,
    }) + body.html;
    UI.bindPage($c);
    ElmsPager.bind($c);
    if (body.bind) body.bind($c);
  }

  const deptSel = (id, v) => `<select class="filter-select" id="${id}"><option value="all">${i18n.t('all_depts')}</option>${['gen', 'trn', 'dst'].map(d => `<option value="${d}" ${v === d ? 'selected' : ''}>${UI.deptLabel(d)}</option>`).join('')}</select>`;


  /* ═══ Formulas (configuration, not monthly results) ═══
     Generation: formula per plant with versions (moved from Generation).
     Transmission: the loss formulas in use (moved from Transmission Loss). */
  let _fxView = null, _fxFor = null, _formulaPlant = 'HPLSS2';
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
      html: `<div class="formula-seg" style="margin-bottom:var(--space-md);display:flex;align-items:center;gap:12px;">${seg}<span class="muted-sm">${L('រូបមន្តជាការកំណត់ មិនមែនលទ្ធផលប្រចាំខែទេ', 'Formulas are configuration, not monthly results')}</span></div>` + body.html,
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
    const seg = `<div class="view-switcher">${[['dst', 'rv_dst'], ['gen', 'rv_gen']].map(([k, l]) => `<button class="view-btn${_plView === k ? ' active' : ''}" data-plv="${k}">${i18n.t(l)}</button>`).join('')}</div>`;
    const ro = `<span class="badge badge-neutral">${UI.icon('lock')} ${L('មើលប៉ុណ្ណោះ', 'Read only')}</span>`;
    const btn = (kind, key) => `<button class="btn btn-ghost btn-sm" data-pl="${kind}|${key}">${i18n.t('pl_edit')}</button>`;
    const genSet = P.gen.filter(g => g.gwh !== null).length;
    let body;
    if (_plView === 'dst') {
      const rows = [{ cls: 'row-hl', cells: [`<strong>${L('សរុប EDC', 'EDC total')}</strong>`, '—', `<strong>${P.edc.toFixed(2)}%</strong>`, edDst ? btn('dst', 'EDC') : ''] }]
        .concat(P.provinces.map(x => ({ cells: [L(x.km, x.en), x.ab, x.plan.toFixed(2) + '%', edDst ? btn('dst', x.ab) : ''] })));
      body = UI.card({ title: L('ផែនការ Loss ចែកចាយ ២០២៦', 'Distribution loss plan 2026'), sub: L(`EDC សរុប និង ${P.provinces.length} ខេត្ត · % នៃថាមពលចែកចាយ`, `EDC total and ${P.provinces.length} provinces · % of energy dispatched`), right: edDst ? '' : ro,
        body: UI.table([{ label: L('ខេត្ត', 'Province') }, { label: L('កូដ', 'Code') }, { label: L('ផែនការ ២០២៦', 'Plan 2026'), align: 'r' }, { label: '' }], rows), cls: 'mb-md' });
    } else {
      const rows = P.gen.map(g => ({ cells: [UI.monthLabel(g.m), g.gwh === null ? `<span class="muted-sm">${i18n.t('pa_no_plan')}</span>` : `<strong>${UI.num(g.gwh, 1)}</strong>`,
        DataService.MONTHS.includes(g.m) ? UI.gwh(DataService.balance(g.m).aTrn, 1) : '—', edGen ? btn('gen', g.m) : ''] }));
      body = UI.card({ title: L('ផែនការថាមពលចេញប្រចាំខែ ២០២៦', 'Monthly energy-out plan 2026'), sub: L(`GWh · បានកំណត់ ${genSet} ក្នុង ១២ ខែ · បង្ហាញជាខ្សែផែនការលើក្រាហ្វ ផែនការធៀបជាក់ស្តែង`, `GWh · ${genSet} of 12 months set · drawn as the plan line on the plan vs actual chart`), right: edGen ? '' : ro,
        body: UI.table([{ label: i18n.t('month') }, { label: L('ផែនការ (GWh)', 'Plan (GWh)'), align: 'r' }, { label: L('ជាក់ស្តែង A ប្រគល់ទៅកម្រិត ១ (GWh)', 'Actual A handed to level 1 (GWh)'), align: 'r' }, { label: '' }], rows), cls: 'mb-md' });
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

  function _fxGen(newBtn) {
    const plants = [...new Set(DataService.FORMULAS.map(f => f.plant))];
    const vers = DataService.FORMULAS.filter(f => f.plant === _formulaPlant);
    const cur = vers.find(v => v.state === 'formula_current');
    const verRows = vers.map(v => ({ cls: v.state === 'formula_current' ? 'row-hl' : '', cells: [
      `<strong>${v.ver}</strong>`, `<code class="expr">${v.expr}</code>`, v.from, v.ref,
      `<span class="badge ${v.state === 'formula_current' ? 'badge-success' : 'badge-neutral'}">${i18n.t(v.state)}</span>`,
    ] }));
    const missing = cur.terms.filter(t => !t[1]);
    const termRows = cur.terms.map(([term, ch]) => [
      `<strong>${term}</strong>`, ch ? `<code>${ch}</code>` : `<span class="err-txt">${L('គ្មានប្រភពទិន្នន័យ', 'No data source')}</span>`,
      ch ? UI.status('measured') : UI.status('missing'),
    ]);
    return {
      html: `<div class="formula-head">
          <label class="month-select"><span>${i18n.t('plant')}</span>
            <select class="filter-select" id="fx-plant">${plants.map(p => `<option ${p === _formulaPlant ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
          <div class="formula-current">${i18n.t('formula_current')}: <code class="expr big">Net = ${cur.expr}</code></div>
        </div>` +
        `<div class="dashboard-grid-2">
          ${UI.card({ title: L('កំណែរូបមន្ត', 'Formula versions'), sub: L('រូបមន្តមានថ្ងៃចូលជាធរមាន និងឯកសារយោង', 'Each version has a start date and an agreement reference'),
            right: newBtn('fx-new'),
            body: UI.table([{ label: i18n.t('formula_ver') }, { label: i18n.t('formula_expr') }, { label: i18n.t('valid_from') }, { label: i18n.t('agreement_ref') }, { label: i18n.t('status') }], verRows) })}
          ${UI.card({ title: i18n.t('formula_terms'), sub: i18n.t('formula_note'),
            body: UI.table([{ label: L('ធាតុ', 'Term') }, { label: L('Channel នាឡិកាស្ទង់', 'Meter channel') }, { label: i18n.t('source') }], termRows) +
              (missing.length ? `<div class="note-line warn">${UI.icon('alert-triangle', { cls: 'ic-inline' })} ${L('ធាតុ «' + missing.map(t => t[0]).join(', ') + '» គ្មានប្រភពទិន្នន័យ។ កំណែថ្មីមិនអាចរក្សាទុកបានទេ រហូតធាតុនេះមានប្រភពទិន្នន័យ។', 'Term "' + missing.map(t => t[0]).join(', ') + '" has no data source. A new version cannot be saved until it has one.')}</div>` : '') })}
        </div>` +
        `<div class="note-line">${L('ពេលនាឡិកាស្ទង់មិននៅចំណុចយោង អាចអនុវត្តមេគុណកែតម្រូវដែលបានអនុម័ត ហើយបង្ហាញទាំងតម្លៃមុន និងក្រោយកែតម្រូវ។', 'When a meter is not at the reference point, an approved correction factor can be applied; both corrected and uncorrected values are shown.')}</div>`,
      bind($c) {
        $c.querySelector('#fx-plant').onchange = e => { _formulaPlant = e.target.value; Router.reload(); };
        const b = $c.querySelector('#fx-new');
        if (b) b.onclick = () => {
          if (missing.length) { Toast.show(L('មិនអាចរក្សាទុក៖ ធាតុគ្មានប្រភពទិន្នន័យ', 'Cannot save: a term has no data source'), 'warning', 4000); return; }
          DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), _formulaPlant, L('រង់ចាំការអនុម័ត', 'waiting for approval'), 'gen');
          Toast.show(L('កំណែថ្មីត្រូវការការអនុម័ត មុនចូលជាធរមាន · បានកត់ក្នុង Audit log', 'A new version needs approval before it takes effect · written to the audit log'), 'info', 4000);
        };
      },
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
          DataService.logAudit(L('កំណែរូបមន្តថ្មី', 'New formula version'), L('រូបមន្ត Loss បញ្ជូន', 'Transmission loss formulas'), L('រង់ចាំការអនុម័ត', 'waiting for approval'), 'trn');
          Toast.show(L('កំណែថ្មីត្រូវការការអនុម័ត មុនចូលជាធរមាន · បានកត់ក្នុង Audit log', 'A new version needs approval before it takes effect · written to the audit log'), 'info', 4000);
        };
      },
    };
  }

  /* ═══ 1. Network links ═══════════════════════════════ */
  const LEVELS = ['plant_gs', 'plant_fd', 'gs_gs', 'gs_cd', 'gs_fd', 'fd_cab', 'cab_cust'];
  function _network() {
    const all = SetupData.links();
    const q = _q.toLowerCase();
    const list = all.filter(r => (_lv === 'all' || r.lv === _lv) && (!q || (r.from + ' ' + r.to + ' ' + r.via).toLowerCase().includes(q)));
    const cnt = lv => all.filter(r => r.lv === lv).length;
    const shown = ElmsPager.slice('net', list);
    const rows = shown.map(r => [`<span class="lv-tag">${i18n.t('lv_' + r.lv)}</span>`, `<strong>${UI.esc(r.from)}</strong>`, '→', UI.esc(r.to), `<span class="muted-sm">${UI.esc(r.via)}</span>`, r.kv, r.since, r.until || '—']);
    const ch = SetupData.linkChanges();
    return {
      actions: `<button class="btn btn-primary btn-sm" id="lk-add" data-need="enter:setup">${UI.icon('plus')} ${i18n.t('lk_add')}</button>`,
      html: `<div class="kpi-grid">
          ${UI.kpi({ label: L('រោងចក្រ', 'Plants'), value: 48, sub: L(`${cnt('plant_gs') + cnt('plant_fd')} ភ្ជាប់ក្នុងបញ្ជីនេះ`, `${cnt('plant_gs') + cnt('plant_fd')} linked in this list`) })}
          ${UI.kpi({ label: 'GS', value: 95, sub: L(`${TrnData.GS.length} GS · ${cnt('gs_gs')} ខ្សែ`, `${TrnData.GS.length} GS · ${cnt('gs_gs')} lines`) })}
          ${UI.kpi({ label: 'Feeder → ' + i18n.t('cabin'), value: cnt('fd_cab'), sub: L('Feeder សាកល្បង ៨ · តាម Open point ចុងខែ', '8 pilot feeders · by Open point at month end') })}
          ${UI.kpi({ label: L('ការប្រែប្រួលបណ្តាញ', 'Network changes'), value: ch.length, sub: L('មានកាលបរិច្ឆេទ · សម្គាល់ខែដែលពាក់ព័ន្ធ', 'dated · affected months marked') })}
        </div>` +
        `<div class="filter-bar"><div class="filter-controls">
          <select class="filter-select" id="lk-lv"><option value="all">${i18n.t('lk_level')}: ${i18n.t('all')}</option>${LEVELS.map(l => `<option value="${l}" ${_lv === l ? 'selected' : ''}>${i18n.t('lv_' + l)} (${cnt(l)})</option>`).join('')}</select></div></div>` +
        UI.card({ title: i18n.t('pg_setup_network') + ' · ' + L('រោងចក្រ → GS → Feeder → កាប៊ីន → អតិថិជន', 'Plant → GS → feeder → cabin → customers'),
          sub: L('ភ្ជាប់ម្តង ហើយកត់ត្រាការប្រែប្រួលនីមួយៗជាមួយកាលបរិច្ឆេទ', 'Entered once; each change is recorded with its date'),
          body: UI.table([{ label: i18n.t('lk_level') }, { label: i18n.t('lk_from') }, { label: '' }, { label: i18n.t('lk_to') }, { label: i18n.t('lk_via') }, { label: 'kV' }, { label: i18n.t('lk_since') }, { label: i18n.t('lk_until') }], rows) + ElmsPager.foot('net', shown.length, list.length), cls: 'mb-md' }) +
        UI.card({ title: i18n.t('lk_changes'), sub: L('ពីម៉ឺនុយ បញ្ជូន › ការប្រែប្រួលបណ្តាញ និង ចែកចាយ › Open point', 'From Transmission › Network changes and Distribution › Open point'),
          body: UI.table([{ label: i18n.t('ch_date') }, { label: i18n.t('lk_until') }, { label: i18n.t('department') }, { label: L('ប្រភេទ', 'Type') }, { label: i18n.t('au_object') }, { label: i18n.t('reason') }],
            ch.map(c => [c.date, c.until || '—', UI.deptChip(c.dept), c.what, `<strong>${UI.esc(c.obj)}</strong>`, `<span class="muted-sm">${UI.esc(c.note)}</span>`])) }),
      bind($c) {
        $c.querySelector('#lk-lv').onchange = e => { _lv = e.target.value; ElmsPager.reset('net'); Router.reload(); };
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
    const cards = ['gen', 'trn', 'dst'].map(d => UI.card({ title: UI.deptLabel(d),
      body: UI.table([{ label: i18n.t('th_alert') }, { label: i18n.t('th_pct') }, { label: i18n.t('th_kwh') }, { label: i18n.t('th_days') }, { label: i18n.t('th_to') }, { label: i18n.t('th_ch') }, { label: i18n.t('lk_since') }, { label: i18n.t('th_now'), align: 'r' }, { label: '' }],
        T.filter(t => t.dept === d).map(t => [`<strong>${i18n.t(t.alert)}</strong>`, inp(t, 'pct', 76), inp(t, 'kwh', 100), inp(t, 'days', 64), i18n.t(t.to), `<span class="muted-sm">${i18n.t(t.ch)}</span>`,
          `<input class="form-input th-in" type="date" data-k="${t.key}" data-f="since" value="${t.since}" style="width:140px" data-need="thresh:${t.dept}">`,
          now[t.key] ? `<span class="badge badge-warning">${now[t.key]}</span>` : '<span class="muted-sm">0</span>', `<button class="btn btn-ghost btn-sm" data-sv="${t.key}" data-need="thresh:${t.dept}">${i18n.t('save')}</button>`])),
      cls: 'mb-md' })).join('');
    return {
      html: `<div class="note-box mb-md">${i18n.t('th_rule')}</div>` + cards,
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
