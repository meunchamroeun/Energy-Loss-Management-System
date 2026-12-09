'use strict';
/* ═══════════════════════════════════════════════════════════
   i18n — ខ្មែរ / English (one toggle for every screen)
   Khmer wording follows the ELMS project word lists.
   ═══════════════════════════════════════════════════════════ */
const i18n = (() => {
  const SUPPORTED = ['km', 'en'];
  let _lang = 'km';

  const D = {
    /* ── App ─────────────────────────────────────────────── */
    ommd:               { en: 'OMMD',                                km: 'OMMD' },
    module_name:        { en: 'Loss Management',                     km: 'Loss Management' },
    module_sub:         { en: 'ELMS · Module of OMMD',               km: 'ELMS · Module របស់ OMMD' },
    cancel:             { en: 'Cancel',                              km: 'បោះបង់' },
    save:               { en: 'Save',                                km: 'រក្សាទុក' },
    close:              { en: 'Close',                               km: 'បិទ' },
    confirm:            { en: 'Confirm',                             km: 'ផ្ទៀងផ្ទាត់' },
    export_csv:         { en: 'Export CSV',                          km: 'នាំចេញ CSV' },
    export_excel:       { en: 'Excel',                               km: 'Excel' },
    export_pdf:         { en: 'PDF',                                 km: 'PDF' },
    search:             { en: 'Search…',                             km: 'ស្វែងរក…' },
    all:                { en: 'All',                                 km: 'ទាំងអស់' },
    month:              { en: 'Month',                               km: 'ខែ' },
    total:              { en: 'Total',                               km: 'សរុប' },
    details:            { en: 'Details',                             km: 'លម្អិត' },
    status:             { en: 'Status',                              km: 'ស្ថានភាព' },
    reason:             { en: 'Reason',                              km: 'មូលហេតុ' },
    note:               { en: 'Note',                                km: 'កំណត់សម្គាល់' },
    yes:                { en: 'Yes',                                 km: 'បាទ/ចាស' },
    no:                 { en: 'No',                                  km: 'ទេ' },
    next_step:          { en: 'Built in the next step',              km: 'នឹងបង្កើតជំហានបន្ទាប់' },
    next_step_desc:     { en: 'This page is part of the Loss Management menu and will be added in the next build step.', km: 'ទំព័រនេះស្ថិតក្នុង Menu Loss Management ហើយនឹងបន្ថែមក្នុងជំហានបន្ទាប់។' },
    back_dashboard:     { en: 'Back to Dashboard',                   km: 'ត្រឡប់ទៅ Dashboard' },

    /* ── Login (OMMD) ────────────────────────────────────── */
    login_title:        { en: 'Sign in to OMMD',                     km: 'ចូល OMMD' },
    login_sub:          { en: 'ELMS uses the OMMD login and user roles.', km: 'ELMS ប្រើ Login និងតួនាទីអ្នកប្រើរបស់ OMMD។' },
    login_brand_sub:    { en: 'Electricité du Cambodge · OMMD<br>Loss Management Module (ELMS)', km: 'អគ្គិសនីកម្ពុជា · OMMD<br>Loss Management Module (ELMS)' },
    username_label:     { en: 'Username',                            km: 'ឈ្មោះអ្នកប្រើ' },
    password_label:     { en: 'Password',                            km: 'ពាក្យសម្ងាត់' },
    login_btn:          { en: 'Sign in',                             km: 'ចូល' },
    login_err_empty:    { en: 'Enter your username and password.',   km: 'សូមបញ្ចូលឈ្មោះអ្នកប្រើ និងពាក្យសម្ងាត់។' },
    login_err_bad:      { en: 'Invalid username or password',         km: 'ឈ្មោះអ្នកប្រើ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ' },
    demo_title:         { en: 'Demo credentials',                    km: 'គណនីសាកល្បង' },
    demo_user:          { en: 'Username',                            km: 'ឈ្មោះអ្នកប្រើ' },
    demo_pass:          { en: 'Password',                            km: 'ពាក្យសម្ងាត់' },
    demo_same:          { en: '(same for all)',                      km: '(ដូចគ្នាសម្រាប់គ្រប់គណនី)' },
    logout:             { en: 'Sign out',                            km: 'ចេញ' },
    logout_confirm:     { en: 'Sign out of OMMD?',                   km: 'ចេញពី OMMD?' },
    badge_5levels:      { en: '5 loss levels',                       km: 'Loss ៥ កម្រិត' },
    badge_hes:          { en: 'HES load profile',                    km: 'HES Load Profile' },
    badge_alerts:       { en: 'Alerts by kWh',                       km: 'ការជូនដំណឹងតាម kWh' },
    badge_monthly:      { en: 'Monthly, cut-off 24:00',              km: 'ប្រចាំខែ ថ្ងៃកត់ ២៤:០០' },

    /* ── Roles ───────────────────────────────────────────── */
    role_mgmt:          { en: 'Management',                          km: 'ថ្នាក់ដឹកនាំ' },
    role_gen:           { en: 'Generation Dept',                     km: 'នាយកដ្ឋានផលិតកម្ម' },
    role_trn:           { en: 'Transmission Dept',                   km: 'នាយកដ្ឋានបញ្ជូន' },
    role_dst:           { en: 'Distribution Business Dept',          km: 'នាយកដ្ឋានអាជីវកម្មចែកចាយ' },
    role_ict:           { en: 'EDC‑ICT',                             km: 'EDC‑ICT' },
    role_loss:          { en: 'Loss office',                         km: 'ការិយាល័យគ្រប់គ្រងការបាត់បង់' },

    /* ── Menu (OMMD › Loss Management) ──────────────────── */
    exp_btn:            { en: 'Export',                              km: 'នាំចេញ' },
    exp_label:          { en: 'Export current view',                 km: 'នាំចេញទិដ្ឋភាពនេះ' },
    cutoff_2400:        { en: 'cut-off 24:00',                       km: 'ថ្ងៃកត់ ២៤:០០' },
    back_config:        { en: 'Back to Configuration',               km: 'ត្រឡប់ទៅការកំណត់' },
    pr_month:           { en: 'Latest month',                        km: 'ខែចុងក្រោយ' },
    pr_last:            { en: 'Last month',                          km: 'ខែមុន' },
    pr_ytd:             { en: 'YTD',                                 km: 'ពីដើមឆ្នាំ' },
    pr_custom:          { en: 'Custom',                              km: 'ជ្រើសខែ' },
    ytd_na:             { en: 'This page is monthly: {{m}}',         km: 'ទំព័រនេះបង្ហាញប្រចាំខែ៖ {{m}}' },
    kpi_attention:      { en: 'Requires attention',                  km: 'ត្រូវយកចិត្តទុកដាក់' },
    kpi_review:         { en: 'To review',                           km: 'ត្រូវពិនិត្យ' },
    att_none:           { en: 'Nothing requires attention',          km: 'គ្មានអ្វីត្រូវយកចិត្តទុកដាក់' },
    att_title:          { en: 'Requires attention',                  km: 'ត្រូវយកចិត្តទុកដាក់' },
    att_pill:           { en: '{{n}} require action',                km: '{{n}} ត្រូវចាត់វិធានការ' },
    nav_dashboard:      { en: 'Dashboard',                           km: 'Dashboard' },
    nav_setup:          { en: 'Setup',                               km: 'ការកំណត់' },
    nav_meter:          { en: 'Meter data',                          km: 'ទិន្នន័យនាឡិកាស្ទង់' },
    nav_gen:            { en: 'Generation',                          km: 'ផលិតកម្ម' },
    nav_trn:            { en: 'Transmission',                        km: 'បញ្ជូន' },
    nav_dst:            { en: 'Distribution',                        km: 'ចែកចាយ' },
    nav_bal:            { en: 'Energy balance',                      km: 'Energy balance' },
    nav_bill:           { en: 'Billing data',                        km: 'ទិន្នន័យ Billing' },

    pg_setup_network:   { en: 'Network links',                       km: 'ការភ្ជាប់បណ្តាញ' },
    pg_setup_meters:    { en: 'Meter locations & multipliers',       km: 'ទីតាំងនាឡិកាស្ទង់ និងមេគុណ' },
    pg_setup_thresh:    { en: 'Alert thresholds',                    km: 'កម្រិតជូនដំណឹង' },
    pg_setup_users:     { en: 'Users & roles',                       km: 'អ្នកប្រើ និងតួនាទី' },
    pg_setup_audit:     { en: 'Audit log',                           km: 'Audit log' },

    pg_meter_hes:       { en: 'HES status',                          km: 'ស្ថានភាព HES' },
    pg_meter_manual:    { en: 'Manual entry',                        km: 'បញ្ចូលដោយដៃ' },
    pg_meter_upload:    { en: 'Monthly consumption upload',          km: 'Upload ថាមពលប្រើប្រាស់ប្រចាំខែ' },
    pg_meter_status:    { en: 'Data status',                         km: 'ស្ថានភាពទិន្នន័យ' },

    pg_gen_plants:      { en: 'Plants',                              km: 'រោងចក្រ' },
    pg_gen_meters:      { en: 'Plant meters',                        km: 'នាឡិកាស្ទង់រោងចក្រ' },
    pg_gen_mb:          { en: 'Main vs Backup',                      km: 'Main ធៀប Backup' },
    pg_gen_test:        { en: 'Status by date & tests',              km: 'ស្ថានភាពតាមថ្ងៃ និងតេស្ត' },
    pg_gen_formula:     { en: 'Formula per plant',                   km: 'រូបមន្តតាមរោងចក្រ' },
    pg_gen_out:         { en: 'Monthly energy out',              km: 'ថាមពលចេញប្រចាំខែ' },

    pg_trn_gs:          { en: 'Substations (GS)',                    km: 'អនុស្ថានីយ៍ (GS)' },
    pg_trn_loss:        { en: 'Line, transformer & busbar loss',     km: 'Loss ខ្សែ ត្រង់ស្វូ និង busbar' },
    pg_trn_src:         { en: 'Energy in by source',                 km: 'ថាមពលចូលតាមប្រភព' },
    pg_trn_change:      { en: 'Network changes',                     km: 'ការផ្លាស់ប្តូរបណ្តាញ' },
    pg_trn_cutoff:      { en: 'Cut-off & hand-over',                 km: 'ថ្ងៃកត់ និងការប្រគល់' },
    pg_trn_sld:         { en: 'Single line diagram',                 km: 'Diagram ខ្សែតែមួយ' },
    pg_trn_report:      { en: 'Monthly report',                      km: 'របាយការណ៍ប្រចាំខែ' },

    pg_dst_feeders:     { en: 'Feeders & cabins',                    km: 'Feeder និងកាប៊ីន' },
    pg_dst_pairs:       { en: 'Feeder pairs & Open point',           km: 'គូ Feeder និង Open point' },
    pg_dst_check:       { en: 'EDC CHECK connection',                km: 'ការតភ្ជាប់ EDC CHECK' },
    pg_dst_period:      { en: 'Same-period check',                   km: 'ពិនិត្យរយៈពេលដូចគ្នា' },
    pg_dst_cabin:       { en: 'Cabin loss',                          km: 'Loss កាប៊ីន' },
    pg_dst_alerts:      { en: 'Alerts',                              km: 'ការជូនដំណឹង' },
    pg_dst_province:    { en: 'Loss by province vs plan',            km: 'Loss តាមខេត្តធៀបផែនការ' },

    pg_bal_levels:      { en: 'Five levels',                         km: '៥ កម្រិត' },
    pg_bal_tlntl:       { en: 'TL and NTL',                          km: 'TL និង NTL' },
    pg_bal_confirm:     { en: 'Monthly confirmation',                km: 'ការផ្ទៀងផ្ទាត់ប្រចាំខែ' },

    pg_bill_upload:     { en: 'Upload status',                       km: 'ស្ថានភាព Upload' },
    pg_bill_links:      { en: 'Customer code links',                 km: 'ការភ្ជាប់កូដអតិថិជន' },

    /* ── Data status (every value) ───────────────────────── */
    st_measured:        { en: 'Measured',                            km: 'វាស់ដោយនាឡិកាស្ទង់' },
    st_estimated:       { en: 'Estimated',                           km: 'ប៉ាន់ស្មានដោយប្រព័ន្ធ' },
    st_manual:          { en: 'Manual entry',                        km: 'បញ្ចូលដោយដៃ' },
    st_missing:         { en: 'Missing',                             km: 'បាត់ទិន្នន័យ' },
    st_partial:         { en: 'Partial',                             km: 'មិនពេញ' },
    no_data:            { en: 'No data',                             km: 'គ្មានទិន្នន័យ' },
    no_data_hint:       { en: 'A blank is never shown as 0%.',       km: 'តម្លៃទទេមិនបង្ហាញជា 0% ទេ។' },

    /* ── Common energy terms ─────────────────────────────── */
    energy_in:          { en: 'Energy in',                           km: 'ថាមពលចូល' },
    energy_out:         { en: 'Energy out',                          km: 'ថាមពលចេញ' },
    consumption:        { en: 'Consumption',                         km: 'ថាមពលប្រើប្រាស់' },
    loss:               { en: 'Loss',                                km: 'Loss' },
    loss_pct:           { en: 'Loss %',                              km: 'Loss %' },
    loss_kwh:           { en: 'Loss kWh',                            km: 'Loss kWh' },
    level:              { en: 'Level',                               km: 'កម្រិត' },
    formula:            { en: 'Formula',                             km: 'រូបមន្ត' },
    department:         { en: 'Department',                          km: 'នាយកដ្ឋាន' },
    meter:              { en: 'Meter',                               km: 'នាឡិកាស្ទង់' },
    meters:             { en: 'Meters',                              km: 'នាឡិកាស្ទង់' },
    smart_meter:        { en: 'Smart Meter (HES)',                   km: 'Smart Meter (HES)' },
    offline_meter:      { en: 'Offline meter',                       km: 'នាឡិកាស្ទង់ Offline' },
    multiplier:         { en: 'Multiplier',                          km: 'មេគុណ' },
    reading:            { en: 'Reading',                             km: 'អំណាន' },
    source:             { en: 'Source',                              km: 'ប្រភព' },
    src_hes:            { en: 'HES load profile',                    km: 'HES Load Profile' },
    src_manual:         { en: 'Manual entry',                        km: 'បញ្ចូលដោយដៃ' },
    plan:               { en: 'Plan',                                km: 'ផែនការ' },
    actual:             { en: 'Actual',                              km: 'ជាក់ស្តែង' },
    alert:              { en: 'Alert',                               km: 'ការជូនដំណឹង' },
    alerts:             { en: 'Alerts',                              km: 'ការជូនដំណឹង' },
    alert_threshold:    { en: 'Alert threshold',                     km: 'កម្រិតជូនដំណឹង' },
    abnormal:           { en: 'Abnormal',                            km: 'ខុសប្រក្រតី' },
    direct_supply:      { en: 'Direct supply 22/35 kV',              km: 'ផ្គត់ផ្គង់ផ្ទាល់ 22/35 kV' },
    customers:          { en: 'Customers',                           km: 'អតិថិជន' },
    cutoff_month_end:   { en: 'Cut-off: month end 24:00',            km: 'ថ្ងៃកត់៖ ចុងខែ ២៤:០០' },

    /* ── Confirmation states ─────────────────────────────── */
    cf_confirmed:       { en: 'Confirmed',                           km: 'បានផ្ទៀងផ្ទាត់' },
    cf_pending:         { en: 'Waiting to confirm',                  km: 'រង់ចាំផ្ទៀងផ្ទាត់' },
    cf_not_ready:       { en: 'Data not complete',                   km: 'ទិន្នន័យមិនទាន់គ្រប់' },
    cf_confirm_btn:     { en: 'Confirm month',                       km: 'ផ្ទៀងផ្ទាត់ខែ' },
    cf_confirmed_by:    { en: 'Confirmed by {{who}} on {{date}}',     km: 'ផ្ទៀងផ្ទាត់ដោយ {{who}} ថ្ងៃ {{date}}' },
    gen_verified_by:    { en: 'Verified by {{who}} on {{date}}',      km: 'ផ្ទៀងផ្ទាត់ដោយ {{who}} ថ្ងៃ {{date}}' },

    /* ── Dashboard ───────────────────────────────────────── */
    dash_title:         { en: 'Energy balance · Dashboard',          km: 'Energy balance · Dashboard' },
    dash_sub:           { en: 'Loss at five levels, from plant to customer · {{month}}', km: 'Loss ៥ កម្រិត ពីរោងចក្រដល់អតិថិជន · {{month}}' },
    dash_kpi_a:         { en: 'Energy out of plants',            km: 'ថាមពលចេញពីរោងចក្រ' },
    dash_kpi_trn:       { en: 'Transmission loss',                   km: 'Loss បញ្ជូន' },
    dash_kpi_dst:       { en: 'Distribution loss',                   km: 'Loss ចែកចាយ' },
    dash_kpi_alerts:    { en: 'Open alerts',                         km: 'ការជូនដំណឹងនៅបើក' },
    dash_flow:          { en: 'Five-level flow',                     km: 'លំហូរ ៥ កម្រិត' },
    dash_flow_sub:      { en: 'Plants → substations → 22 kV feeders → cabins → customers · monthly', km: 'រោងចក្រ → អនុស្ថានីយ៍ → Feeder 22 kV → កាប៊ីន → អតិថិជន · ប្រចាំខែ' },
    dash_levels:        { en: 'Loss by level',                       km: 'Loss តាមកម្រិត' },
    dash_trend:         { en: 'Monthly loss, 2026',                  km: 'Loss ប្រចាំខែ ឆ្នាំ ២០២៦' },
    dash_trend_sub:     { en: 'Transmission and distribution · % of energy in', km: 'បញ្ជូន និងចែកចាយ · % នៃថាមពលចូល' },
    dash_confirm:       { en: 'Monthly confirmation by department',  km: 'ការផ្ទៀងផ្ទាត់ប្រចាំខែតាមនាយកដ្ឋាន' },
    dash_top_alerts:    { en: 'Top alerts by kWh',                   km: 'ការជូនដំណឹងធំបំផុតតាម kWh' },
    dash_coverage:      { en: 'Meter data coverage',                 km: 'ភាពពេញលេញទិន្នន័យនាឡិកាស្ទង់' },
    dash_ytd:           { en: 'Jan–{{m}} 2026',                      km: 'មករា–{{m}} ២០២៦' },
    dash_dst_missing:   { en: 'Consumption for this month is not uploaded yet', km: 'ថាមពលប្រើប្រាស់ខែនេះមិនទាន់ Upload' },
    by_department:      { en: 'Hand-over',                           km: 'ការប្រគល់' },
    trn_series:         { en: 'Transmission',                        km: 'បញ្ជូន' },
    dst_series:         { en: 'Distribution',                        km: 'ចែកចាយ' },
    excluded_negative:  { en: 'A negative month is marked on the chart, flagged and kept out of rankings until reviewed. A month with no data is shown as a gap, not 0%.', km: 'ខែអវិជ្ជមាន មានសញ្ញាសម្គាល់លើក្រាហ្វ ហើយទុកចេញពីចំណាត់ថ្នាក់ រហូតដល់មានការពិនិត្យ។ ខែគ្មានទិន្នន័យបង្ហាញជាចន្លោះ មិនមែន 0% ទេ។' },

    /* ── Levels ──────────────────────────────────────────── */
    lv_l1:              { en: 'Plant → substation line meters',      km: 'រោងចក្រ → នាឡិកាស្ទង់ខ្សែនៅអនុស្ថានីយ៍' },
    lv_l2:              { en: 'Substation → large customers and 22 kV feeders', km: 'អនុស្ថានីយ៍ → អតិថិជនធំ និង Feeder 22 kV' },
    lv_l3:              { en: 'Feeder → cabin / transformer',        km: 'Feeder → កាប៊ីន / ត្រង់ស្វូ' },
    lv_l4:              { en: 'Transformer F1 → customers',          km: 'ត្រង់ស្វូ F1 → អតិថិជន' },
    lv_l5:              { en: 'Transformer F2 → customers',          km: 'ត្រង់ស្វូ F2 → អតិថិជន' },
    nm_l1:              { en: 'Transmission line loss',              km: 'Loss ខ្សែបញ្ជូន' },
    nm_l2:              { en: 'Loss inside substations',             km: 'Loss ក្នុងអនុស្ថានីយ៍' },
    nm_dst_tot:         { en: 'Distribution loss, total',            km: 'Loss ចែកចាយសរុប' },
    nm_l3:              { en: '22 kV feeder loss',                   km: 'Loss Feeder 22 kV' },
    nm_cab:             { en: 'Cabin loss',                          km: 'Loss កាប៊ីន' },
    nm_a:               { en: 'Energy out of plants',                km: 'ថាមពលចេញពីរោងចក្រ' },
    nm_b:               { en: 'Energy received at substations',      km: 'ថាមពលទទួលនៅអនុស្ថានីយ៍' },
    nm_e:               { en: 'Energy out on 22 kV feeders',         km: 'ថាមពលចេញតាម Feeder 22 kV' },
    nm_cd:              { en: 'Large customers',                     km: 'អតិថិជនធំ' },
    node_a:             { en: 'Plants',                              km: 'រោងចក្រ' },
    node_b:             { en: 'Substations (GS)',                    km: 'អនុស្ថានីយ៍ (GS)' },
    node_e:             { en: '22 kV feeders',                       km: 'Feeder 22 kV' },
    node_cd:            { en: 'Large customers',                     km: 'អតិថិជនធំ' },
    node_f:             { en: 'Cabins / transformers',               km: 'កាប៊ីន / ត្រង់ស្វូ' },
    node_cust:          { en: 'Customers (monthly use)',             km: 'អតិថិជន (ប្រើប្រាស់ប្រចាំខែ)' },

    /* ── Generation ──────────────────────────────────────── */
    gen_title:          { en: 'Generation',                          km: 'ផលិតកម្ម' },
    gen_sub:            { en: 'Energy out of each plant, handed to Transmission. The Generation Dept does not calculate loss.', km: 'ថាមពលចេញពីរោងចក្រនីមួយៗ ប្រគល់ទៅប្រព័ន្ធបញ្ជូន។ នាយកដ្ឋានផលិតកម្មមិនគណនា Loss ទេ។' },
    gen_kpi_plants:     { en: 'Plants in the meter list',            km: 'រោងចក្រក្នុងបញ្ជីនាឡិកាស្ទង់' },
    gen_kpi_meters:     { en: 'Plant meters',                        km: 'នាឡិកាស្ទង់រោងចក្រ' },
    gen_kpi_offline:    { en: 'Offline meters (manual entry)',       km: 'នាឡិកាស្ទង់ Offline (បញ្ចូលដោយដៃ)' },
    gen_kpi_mb:         { en: 'Main/Backup alerts > 0.4%',           km: 'ការជូនដំណឹង Main/Backup > 0.4%' },
    gen_inventory:      { en: 'Meter list by source type',           km: 'បញ្ជីនាឡិកាស្ទង់តាមប្រភេទប្រភព' },
    gen_inventory_src:  { en: 'Plant meters of the Generation Dept, by brand', km: 'នាឡិកាស្ទង់រោងចក្ររបស់នាយកដ្ឋានផលិតកម្ម តាមម៉ាក' },
    gen_plant_list:     { en: 'Plants',                              km: 'រោងចក្រ' },
    plant:              { en: 'Plant',                               km: 'រោងចក្រ' },
    plant_type:         { en: 'Type',                                km: 'ប្រភេទ' },
    voltage:            { en: 'Voltage',                             km: 'វ៉ុល' },
    lifecycle:          { en: 'Stage',                               km: 'ដំណាក់កាល' },
    lc_commercial:      { en: 'Commercial',                          km: 'ពាណិជ្ជកម្ម' },
    lc_trial:           { en: 'Trial',                               km: 'សាកល្បង' },
    lc_construction:    { en: 'Construction',                        km: 'សាងសង់' },
    t_fuel:             { en: 'Fuel',                                km: 'ឥន្ធនៈ' },
    t_hydro:            { en: 'Hydro',                               km: 'វារីអគ្គិសនី' },
    t_coal:             { en: 'Coal',                                km: 'ធ្យូងថ្ម' },
    t_biomass:          { en: 'Biomass',                             km: 'ជីវម៉ាស' },
    t_solar:            { en: 'Solar',                               km: 'សូឡា' },
    brand:              { en: 'Brand',                               km: 'ម៉ាក' },
    role:               { en: 'Role',                                km: 'តួនាទី' },
    meter_type:         { en: 'Meter type',                          km: 'ប្រភេទនាឡិកាស្ទង់' },
    serial:             { en: 'Serial no.',                          km: 'លេខស៊េរី' },
    hes_link:           { en: 'HES link',                            km: 'ការភ្ជាប់ HES' },
    connected:          { en: 'Connected',                           km: 'ភ្ជាប់' },
    not_connected:      { en: 'Not connected',                       km: 'មិនភ្ជាប់' },
    main_kwh:           { en: 'Main kWh',                            km: 'Main kWh' },
    backup_kwh:         { en: 'Backup kWh',                          km: 'Backup kWh' },
    diff_pct:           { en: 'Difference',                          km: 'ភាពខុសគ្នា' },
    register:           { en: 'Register',                            km: 'Register' },
    mb_rule:            { en: 'Alert when |Main − Backup| ÷ Main > 0.4% and the gap is above the minimum kWh.', km: 'ជូនដំណឹងពេល |Main − Backup| ÷ Main > 0.4% ហើយគម្លាតលើស kWh អប្បបរមា។' },
    mb_state_open:      { en: 'Open',                                km: 'នៅបើក' },
    mb_state_ack:       { en: 'Acknowledged',                        km: 'បានទទួលស្គាល់' },
    mb_state_ok:        { en: 'Within threshold',                    km: 'ក្នុងកម្រិត' },
    mb_ack_btn:         { en: 'Acknowledge',                         km: 'ទទួលស្គាល់' },
    mb_ack_prompt:      { en: 'Record the reason for this gap.',     km: 'កត់ត្រាមូលហេតុនៃគម្លាតនេះ។' },
    mb_acked:           { en: 'Alert acknowledged and logged',       km: 'បានទទួលស្គាល់ការជូនដំណឹង ហើយកត់ត្រាទុក' },
    test_periods:       { en: 'Test periods',                        km: 'រយៈពេលតេស្ត' },
    test_reason:        { en: 'Test type',                           km: 'ប្រភេទតេស្ត' },
    test_machine:       { en: 'Machine test',                        km: 'តេស្តម៉ាស៊ីន' },
    test_meter:         { en: 'Annual meter test',                   km: 'តេស្តនាឡិកាស្ទង់ប្រចាំឆ្នាំ' },
    start:              { en: 'Start',                               km: 'ចាប់ផ្តើម' },
    end:                { en: 'End',                                 km: 'បញ្ចប់' },
    test_energy:        { en: 'Test energy taken out',               km: 'ថាមពលតេស្តដែលដកចេញ' },
    cod_table:          { en: 'COD and tariff',                      km: 'COD និងតម្លៃអគ្គិសនី' },
    cod_date:           { en: 'COD date',                            km: 'ថ្ងៃ COD' },
    tariff:             { en: 'Tariff (US¢/kWh)',                    km: 'តម្លៃ (US¢/kWh)' },
    valid_from:         { en: 'Valid from',                          km: 'ចាប់ពីថ្ងៃ' },
    pre_cod:            { en: 'Energy before COD',                   km: 'ថាមពលមុន COD' },
    add_test:           { en: 'Add test period',                     km: 'បន្ថែមរយៈពេលតេស្ត' },
    formula_ver:        { en: 'Version',                             km: 'កំណែ' },
    formula_expr:       { en: 'Expression',                          km: 'កន្សោម' },
    agreement_ref:      { en: 'Agreement reference',                 km: 'ឯកសារយោងកិច្ចព្រមព្រៀង' },
    formula_current:    { en: 'In use',                              km: 'កំពុងប្រើ' },
    formula_old:        { en: 'Replaced',                            km: 'ត្រូវបានជំនួស' },
    formula_terms:      { en: 'Terms mapped to meter channels',      km: 'ធាតុរូបមន្តភ្ជាប់ទៅ Channel នាឡិកាស្ទង់' },
    formula_note:       { en: 'Each term must have a data source before a version can be saved.', km: 'ធាតុនីមួយៗត្រូវមានប្រភពទិន្នន័យ ទើបរក្សាទុកកំណែបាន។' },
    new_version:        { en: 'New version',                         km: 'កំណែថ្មី' },
    out_physical:       { en: 'Physical injection',                  km: 'ថាមពលបញ្ចូលជាក់ស្តែង' },
    out_billable:       { en: 'Billable generation',                 km: 'ថាមពលគិតលុយបាន' },
    out_a:              { en: 'Energy handed to Transmission',       km: 'ថាមពលប្រគល់ទៅប្រព័ន្ធបញ្ជូន' },
    out_trend:          { en: 'Monthly energy out, 2026 (GWh)',      km: 'ថាមពលចេញប្រចាំខែ ឆ្នាំ ២០២៦ (GWh)' },
    export_term:        { en: 'Export',                              km: 'Export' },
    import_term:        { en: 'Import',                              km: 'Import' },
    aux_term:           { en: 'Auxiliary',                           km: 'Auxiliary' },
    wheeling_term:      { en: 'Wheeling',                            km: 'Wheeling' },
    gen_confirm_q:      { en: 'Confirm energy out of all plants for {{month}} and hand it to Transmission?', km: 'ផ្ទៀងផ្ទាត់ថាមពលចេញនៃរោងចក្រទាំងអស់ សម្រាប់ {{month}} ហើយប្រគល់ទៅប្រព័ន្ធបញ្ជូន?' },
    gen_confirm_block:  { en: 'Open Main/Backup alerts or estimated values must be reviewed first.', km: 'ត្រូវពិនិត្យការជូនដំណឹង Main/Backup ដែលនៅបើក ឬតម្លៃប៉ាន់ស្មាន ជាមុនសិន។' },
    gen_confirmed:      { en: 'Energy out confirmed and handed to Transmission', km: 'បានផ្ទៀងផ្ទាត់ថាមពលចេញ ហើយប្រគល់ទៅប្រព័ន្ធបញ្ជូន' },
    plan_vs_actual:     { en: 'Plan vs actual',                      km: 'ផែនការធៀបជាក់ស្តែង' },
    saved_ok:           { en: 'Saved',                               km: 'បានរក្សាទុក' },
  };

  function t(key, vars = {}) {
    const entry = D[key];
    if (!entry) return key;
    const str = (entry[_lang] && entry[_lang] !== '') ? entry[_lang] : (entry.en || key);
    return Object.entries(vars).reduce((s, [k, v]) => s.split('{{' + k + '}}').join(v), str);
  }

  /* Pick between two inline strings: L('ខ្មែរ', 'English') */
  function L(km, en) { return _lang === 'km' ? km : en; }

  function add(dict) { Object.assign(D, dict); }
  function getLang() { return _lang; }
  function isKhmer() { return _lang === 'km'; }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    _lang = lang;
    Storage.set('lang', lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
    document.dispatchEvent(new CustomEvent('lms:langchange', { detail: { lang } }));
  }

  function toggle() { setLang(_lang === 'en' ? 'km' : 'en'); }

  function init() {
    const saved = Storage.get('lang');
    setLang(SUPPORTED.includes(saved) ? saved : 'km');
  }

  return { t, L, add, getLang, isKhmer, setLang, toggle, init, SUPPORTED, all: () => D };
})();
