'use strict';
/* ═══════════════════════════════════════════════════════════
   Login — stands in for the OMMD login (ELMS has no login of
   its own; it uses OMMD users and roles).
   ═══════════════════════════════════════════════════════════ */
const LoginScreen = (() => {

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
              <strong>${i18n.t('demo_title')}</strong><br>
              ${i18n.t('demo_user')}${i18n.L(' ', ': ')}<strong>admin</strong> &nbsp;/&nbsp; ${i18n.t('demo_pass')}${i18n.L(' ', ': ')}<strong>edc1234</strong><br>
              <span style="font-size:0.75rem;opacity:0.8;">${i18n.t('demo_also')}</span>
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
    [$u, $p].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    $p.focus();
  }

  return { mount, unmount() {} };
})();
