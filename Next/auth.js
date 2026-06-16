/* ============================
   أكاديمية الباز — نظام المصادقة
   ============================ */

const Auth = (() => {
  const SESSION_KEY = 'baz_session';

  function login(name, password) {
    const user = DB.users.byName(name.trim().toLowerCase());
    if (!user)                    return { ok: false, msg: 'الاسم غير موجود.' };
    if (user.password !== password) return { ok: false, msg: 'كلمة المرور غير صحيحة.' };
    if (user.status === 'blocked') return { ok: false, msg: 'حسابك محظور. تواصل مع الإدارة.' };

    const session = { userId: user.id, role: user.role, loginAt: new Date().toISOString() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    DB.users.setLastLogin(user.id);
    DB.logs.add({ event: 'تسجيل دخول ناجح', user: user.name, ip: '---', result: 'allowed' });
    return { ok: true, user };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  }

  function session() {
    const stored = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  function currentUser() {
    const s = session();
    return s ? DB.users.byId(s.userId) : null;
  }

  function isAdmin() {
    const s = session();
    return s && s.role === 'admin';
  }

  function isLoggedIn() {
    return !!session();
  }

  return { login, logout, session, currentUser, isAdmin, isLoggedIn };
})();