'use strict';
/* ═══════════════════════════════════════════════════════════
   AuthService — stands in for the OMMD login and user roles.
   ELMS does not have its own login; this is prototype only.
   ═══════════════════════════════════════════════════════════ */
const AuthService = (() => {
  const PASSWORD = 'edc1234';
  let _user = null;

  const ROLES = ['role_mgmt', 'role_gen', 'role_trn', 'role_dst', 'role_ict', 'role_loss', 'role_prov'];

  function init() { _user = Storage.get('user'); }

  function login(username, password, role) {
    const name = username.trim();
    /* only active accounts listed in Setup › Users & roles can sign in */
    const known = SetupData.users().find(u => u.login === name.toLowerCase());
    if (!known || !known.active || password !== PASSWORD) return { ok: false, error: i18n.t('login_err_bad') };
    _user = {
      username: known.login,
      name: known.name,
      initials: known.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      role: known.role,
      unit: known.unit,
    };
    Storage.set('user', _user);
    return { ok: true };
  }

  function logout() { _user = null; Storage.remove('user'); }
  function isLoggedIn() { return !!_user; }
  function getUser() { return _user; }

  return { init, login, logout, isLoggedIn, getUser, ROLES };
})();
