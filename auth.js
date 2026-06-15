// ============================================================
// RailEase — Auth Module
// Login · Register · Session management (localStorage + Supabase)
// ============================================================

const Auth = {
  SESSION_KEY: 'railease_session',
  USER_KEY:    'railease_user',

  // ── Get current session ──────────────────────────────────────
  getSession() {
    try { return JSON.parse(localStorage.getItem(this.SESSION_KEY)); }
    catch { return null; }
  },

  getUser() {
    try { return JSON.parse(localStorage.getItem(this.USER_KEY)); }
    catch { return null; }
  },

  isLoggedIn() { return !!this.getSession(); },

  isAdmin() {
    const u = this.getUser();
    return u && u.role === 'admin';
  },

  // ── Save session ─────────────────────────────────────────────
  _save(session, user) {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(this.USER_KEY,    JSON.stringify(user));
  },

  // ── Clear session ────────────────────────────────────────────
  _clear() {
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.USER_KEY);
  },

  // ── Require auth (redirect if not logged in) ─────────────────
  requireAuth(redirect = 'auth.html') {
    if (!this.isLoggedIn()) {
      UI.toast('Please login to continue', 'warning');
      setTimeout(() => { window.location.href = redirect + '?next=' + encodeURIComponent(window.location.href); }, 800);
      return false;
    }
    return true;
  },

  // ── Register ─────────────────────────────────────────────────
  async register({ name, email, phone, password, dob }) {
    // Validation
    if (!name.trim() || name.length < 2)
      return { ok: false, error: 'Name must be at least 2 characters' };
    if (!/^\S+@\S+\.\S+$/.test(email))
      return { ok: false, error: 'Enter a valid email address' };
    if (!/^\d{10}$/.test(phone))
      return { ok: false, error: 'Phone must be 10 digits' };
    if (password.length < 8)
      return { ok: false, error: 'Password must be at least 8 characters' };

    // Try Supabase
    const { data, error } = await DB.signUp(email, password, { name, phone, dob });
    if (error) {
      // Fallback: local session (demo mode)
      if (CONFIG.SUPABASE_URL === 'YOUR_SUPABASE_URL') {
        const fakeUser = { id: Date.now().toString(), name, email, phone, dob, role: 'user' };
        this._save({ token: 'demo_' + Date.now(), expiresAt: Date.now() + 86400000 }, fakeUser);
        return { ok: true, user: fakeUser, demo: true };
      }
      return { ok: false, error: error.message };
    }
    const user = { id: data.user.id, name, email, phone, dob, role: 'user' };
    if (data.session) {
      this._save(data.session, user);
      return { ok: true, user };
    } else {
      return { ok: true, user, needsConfirmation: true };
    }
  },

  // ── Login ────────────────────────────────────────────────────
  async login({ email, password }) {
    if (!email || !password) return { ok: false, error: 'Email and password required' };

    // Demo admin
    if (email === 'admin@railease.in' && password === 'admin123') {
      const admin = { id: 'admin', name: 'Admin', email, role: 'admin' };
      this._save({ token: 'admin_demo', expiresAt: Date.now() + 86400000 }, admin);
      return { ok: true, user: admin };
    }

    // Demo user
    if (email === 'user@railease.in' && password === 'password123') {
      const user = { id: 'demo_user', name: 'Demo User', email, role: 'user' };
      this._save({ token: 'demo_user_token', expiresAt: Date.now() + 86400000 }, user);
      return { ok: true, user };
    }

    const { data, error } = await DB.signIn(email, password);
    if (error) {
      // Demo mode fallback
      if (CONFIG.SUPABASE_URL === 'YOUR_SUPABASE_URL') {
        const demo = { id: 'demo_user', name: email.split('@')[0], email, role: 'user' };
        this._save({ token: 'demo_' + Date.now(), expiresAt: Date.now() + 86400000 }, demo);
        return { ok: true, user: demo, demo: true };
      }
      return { ok: false, error: error.message };
    }
    const user = { id: data.user.id, name: data.user.user_metadata?.name || email.split('@')[0],
      email, phone: data.user.user_metadata?.phone, role: 'user' };
    this._save(data.session, user);
    return { ok: true, user };
  },

  // ── Logout ───────────────────────────────────────────────────
  async logout() {
    await DB.signOut();
    this._clear();
    UI.toast('Logged out successfully', 'info');
    setTimeout(() => window.location.href = 'index.html', 600);
  },

  // ── Update navbar to show logged-in state ─────────────────────
  updateNavbar() {
    const user = this.getUser();
    const isLoggedIn = this.isLoggedIn();
    const loginBtn  = document.getElementById('nav-login-btn');
    const userMenu  = document.getElementById('nav-user-menu');
    const userName  = document.getElementById('nav-user-name');
    const logoutBtn = document.getElementById('nav-logout-btn');

    if (isLoggedIn && user) {
      loginBtn  && (loginBtn.style.display  = 'none');
      userMenu  && (userMenu.style.display  = 'flex');
      userName  && (userName.textContent    = user.name.split(' ')[0]);
      logoutBtn && logoutBtn.addEventListener('click', () => this.logout());
    } else {
      loginBtn  && (loginBtn.style.display  = 'inline-flex');
      userMenu  && (userMenu.style.display  = 'none');
    }
  },
};

document.addEventListener('DOMContentLoaded', () => Auth.updateNavbar());
