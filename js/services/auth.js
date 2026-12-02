'use strict';
/* ═══════════════════════════════════════════════════════════
   AuthService — stands in for the OMMD login and user roles.
   ELMS does not have its own login; this is prototype only.
   ═══════════════════════════════════════════════════════════ */
const AuthService = (() => {
  const PASSWORD = 'edc1234';
  let _user = null;

  const ROLES = ['role_mgmt', 'role_gen', 'role_trn', 'role_dst', 'role_ict', 'role_loss'];

  function init() { _user = Storage.get('user'); }

  function login(username, password, role) {
    if (password !== PASSWORD) return { ok: false, error: i18n.t('login_err_bad') };
    const name = username.trim();
    _user = {
      username: name,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      initials: name.slice(0, 2).toUpperCase(),
      role: ROLES.includes(role) ? role : 'role_mgmt',
    };
    Storage.set('user', _user);
    return { ok: true };
  }

  function logout() { _user = null; Storage.remove('user'); }
  function isLoggedIn() { return !!_user; }
  function getUser() { return _user; }

  return { init, login, logout, isLoggedIn, getUser, ROLES };
})();
