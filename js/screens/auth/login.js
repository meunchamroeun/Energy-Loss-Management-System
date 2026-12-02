'use strict';
/* ═══════════════════════════════════════════════════════════
   Login — stands in for the OMMD login (ELMS has no login of
   its own; it uses OMMD users and roles).
   ═══════════════════════════════════════════════════════════ */
i18n.add({
  dh_admin:      { en: 'EDC‑ICT',                      km: 'EDC‑ICT' },
  dh_manager:    { en: 'Management',                   km: 'ថ្នាក់ដឹកនាំ' },
  dh_generation: { en: 'Generation Dept',              km: 'នាយកដ្ឋានផលិតកម្ម' },
  dh_operator:   { en: 'Transmission Dept',            km: 'នាយកដ្ឋានបញ្ជូន' },
  dh_analyst:    { en: 'Loss analyst',                 km: 'អ្នកវិភាគ Loss' },
  dh_viewer:     { en: 'Provincial unit (Siem Reap)',  km: 'អង្គភាពខេត្ត (សៀមរាប)' },
  qr_title:    { en: 'Demo role',                          km: 'តួនាទីសាកល្បង' },
  qr_choose:   { en: 'Choose a role to fill the account…', km: 'ជ្រើសតួនាទី ដើម្បីបំពេញគណនី…' },
  qr_admin:    { en: 'Every menu and right',                km: 'គ្រប់ Menu និងគ្រប់សិទ្ធិ' },
  qr_manager:  { en: 'Every menu and right',                km: 'គ្រប់ Menu និងគ្រប់សិទ្ធិ' },
  qr_operator: { en: 'Transmission, energy balance, meter data, thresholds', km: 'បញ្ជូន តុល្យភាពថាមពល ទិន្នន័យនាឡិកាស្ទង់ កម្រិតជូនដំណឹង' },
  qr_analyst:  { en: 'Same menus as operator, view only',   km: 'Menu ដូច operator តែមើលប៉ុណ្ណោះ' },
  qr_generation:   { en: 'Plants, Main/Backup, energy out A, monthly confirmation', km: 'រោងចក្រ Main/Backup ថាមពលចេញ A ការបញ្ជាក់ប្រចាំខែ' },
  qr_viewer:   { en: 'Alerts and trend, Siem Reap only',    km: 'ការជូនដំណឹង និងនិន្នាការ តែខេត្តសៀមរាប' },
});

const LoginScreen = (() => {
  const DEMO = ['admin', 'manager', 'operator', 'analyst', 'viewer', 'generation'];
  /* accounts listed in the Demo credentials box, in this order */
  const DEMO_HINT = [
    ['admin',      'Dara Sokha',  'dh_admin'],
    ['manager',    'Virak Seng',  'dh_manager'],
    ['generation', 'Vanna Kim',   'dh_generation'],
    ['operator',   'Chanda Vong', 'dh_operator'],
    ['analyst',    'Sophea Chan', 'dh_analyst'],
    ['viewer',     'Ratana Khem', 'dh_viewer'],
  ];
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  function mount() {
    const $s = document.getElementById('screen');
    $s.innerHTML = `
      <div class="login-page">
        <div class="login-brand">
          <div class="login-brand-logo login-brand-ommd">OMMD</div>
          <h1>Loss Management (ELMS)</h1>
          <p>${i18n.t('login_brand_sub')}</p>
          <div class="login-brand-badges">
            <span class="login-brand-badge">${i18n.t('badge_5levels')}</span>
            <span class="login-brand-badge">${i18n.t('badge_hes')}</span>
            <span class="login-brand-badge">${i18n.t('badge_alerts')}</span>
            <span class="login-brand-badge">${i18n.t('badge_monthly')}</span>
          </div>
        </div>
        <div class="login-form-area">
          <div class="login-card">
            <div class="login-top-tools">
              <button class="topbar-lang" id="lg-lang"><span class="topbar-lang-icon">${i18n.isKhmer() ? 'ក' : 'Aa'}</span><span>${i18n.isKhmer() ? 'ខ្មែរ' : 'English'}</span><span class="lang-switch-to">→ ${i18n.isKhmer() ? 'EN' : 'ខ្មែរ'}</span></button>
              <button class="topbar-btn" id="lg-theme" title="Light / Dark">${UI.icon(ThemeService.isDark() ? 'sun' : 'moon')}</button>
            </div>
            <div class="login-card-header">
              <h2>${i18n.t('login_title')}</h2>
              <p>${i18n.t('login_sub')}</p>
            </div>
            <div id="lg-err" class="login-err" style="display:none"></div>
            <div class="form-group login-role-pick">
              <label class="form-label" for="lg-role">${i18n.t('qr_title')}</label>
              <select class="form-input form-select" id="lg-role">
                <option value="">${i18n.t('qr_choose')}</option>
                ${DEMO.map(l => SetupData.users().find(u => u.login === l && u.active)).filter(Boolean).map(u => `<option value="${u.login}">${u.login} · ${i18n.t(u.role)}</option>`).join('')}
              </select>
              <div class="login-role-card" id="lg-role-card" hidden></div>
            </div>
            <div class="form-group">
              <label class="form-label" for="lg-user">${i18n.t('username_label')}</label>
              <input class="form-input" id="lg-user" type="text" placeholder="admin" autocomplete="username">
            </div>
            <div class="form-group">
              <label class="form-label" for="lg-pass">${i18n.t('password_label')}</label>
              <input class="form-input" id="lg-pass" type="password" placeholder="••••••••" autocomplete="current-password">
            </div>
            <button class="btn btn-primary btn-full" id="lg-btn" style="margin-top:8px;">${i18n.t('login_btn')}</button>
            <div class="login-demo-hint">
              <strong>${i18n.t('demo_title')}</strong>
              <div class="login-demo-list">${DEMO_HINT.map(([u, n, r]) => `<strong>${u}</strong><span>${n}</span><span>${i18n.t(r)}</span>`).join('')}</div>
              ${i18n.t('demo_pass')}${i18n.L(' ', ': ')}<strong>edc1234</strong> <span style="font-size:0.75rem;opacity:0.8;">${i18n.t('demo_same')}</span>
            </div>
          </div>
        </div>
      </div>`;

    const $u = $s.querySelector('#lg-user'), $p = $s.querySelector('#lg-pass'), $e = $s.querySelector('#lg-err');
    $s.querySelector('#lg-lang').onclick = () => { i18n.toggle(); mount(); };
    $s.querySelector('#lg-theme').onclick = () => { ThemeService.toggle(); $s.querySelector('#lg-theme').innerHTML = UI.icon(ThemeService.isDark() ? 'sun' : 'moon'); };
    const go = () => {
      if (!$u.value.trim() || !$p.value) { $e.textContent = i18n.t('login_err_empty'); $e.style.display = 'block'; return; }
      const r = AuthService.login($u.value, $p.value);
      if (!r.ok) { $e.textContent = r.error; $e.style.display = 'block'; $p.value = ''; $p.focus(); return; }
      Sidebar.render(); TopBar.render();
      Router.go(Access.home());
    };
    $s.querySelector('#lg-btn').onclick = go;
    /* choosing a demo role fills its account; Sign in (or Enter) opens it */
    const $r = $s.querySelector('#lg-role'), $card = $s.querySelector('#lg-role-card');
    $r.onchange = () => {
      const u = SetupData.users().find(x => x.login === $r.value);
      if (!u) { $card.hidden = true; $u.value = ''; $p.value = ''; return; }
      $u.value = u.login; $p.value = 'edc1234'; $e.style.display = 'none';
      $card.innerHTML = `<span class="login-role-av">${initials(u.name)}</span><span class="login-role-txt"><strong>${UI.esc(u.name)}</strong> · ${i18n.t(u.role)}<small>${i18n.t('qr_' + u.login)}</small></span>`;
      $card.hidden = false;
      $s.querySelector('#lg-btn').focus();
    };
    $r.addEventListener('keydown', e => { if (e.key === 'Enter' && $r.value) go(); });
    [$u, $p].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    $p.focus();
  }

  return { mount, unmount() {} };
})();
