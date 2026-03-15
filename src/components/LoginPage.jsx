import { useState } from 'react';

const ROLE_AVATARS = {
  Patient:   '👨‍⚕️',
  Caregiver: '👩‍⚕️',
  Clinician: '🩺',
};

const STORAGE_KEY = 'med-reminder-users';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
      { username: 'john',  password: 'john123',  name: 'John Carter',    role: 'Patient',   avatar: '👨‍⚕️' },
      { username: 'sarah', password: 'sarah123', name: 'Sarah Mitchell', role: 'Caregiver', avatar: '👩‍⚕️' },
      { username: 'admin', password: 'admin123', name: 'Dr. Alex Reed',  role: 'Clinician', avatar: '🩺'   },
    ];
  } catch { return []; }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export default function LoginPage({ onLogin }) {
  const [mode, setMode]         = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [login, setLogin]       = useState({ username: '', password: '' });
  const [reg, setReg]           = useState({ name: '', username: '', password: '', confirm: '', role: 'Patient' });

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const users = getUsers();
      const user  = users.find(u => u.username === login.username.toLowerCase().trim() && u.password === login.password);
      if (user) { onLogin(user); } else { setError('Invalid username or password.'); }
      setLoading(false);
    }, 700);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    if (!reg.name.trim())               return setError('Full name is required.');
    if (reg.username.trim().length < 3) return setError('Username must be at least 3 characters.');
    if (reg.password.length < 6)        return setError('Password must be at least 6 characters.');
    if (reg.password !== reg.confirm)   return setError('Passwords do not match.');
    const users = getUsers();
    if (users.find(u => u.username === reg.username.toLowerCase().trim())) return setError('Username already taken.');
    setLoading(true);
    setTimeout(() => {
      const newUser = {
        username: reg.username.toLowerCase().trim(),
        password: reg.password,
        name:     reg.name.trim(),
        role:     reg.role,
        avatar:   ROLE_AVATARS[reg.role],
      };
      saveUsers([...users, newUser]);
      setSuccess(`Account created! Welcome, ${newUser.name.split(' ')[0]} 🎉`);
      setLoading(false);
      setTimeout(() => { setMode('login'); setLogin({ username: newUser.username, password: '' }); setSuccess(''); }, 1500);
    }, 700);
  };

  const switchMode = (m) => { setMode(m); setError(''); setSuccess(''); };

  return (
    <div className="login-page">
      <div className="login-blob blob1" />
      <div className="login-blob blob2" />
      <div className="login-blob blob3" />

      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">💊</div>
          <h1 className="login-app-name">MedReminder</h1>
          <p className="login-tagline">Your Smart Health Companion</p>
        </div>

        <div className="auth-toggle">
          <button className={`auth-toggle-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => switchMode('login')}>Sign In</button>
          <button className={`auth-toggle-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => switchMode('register')}>Register</button>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="login-form">
            <p className="login-sub">Sign in to manage your medications</p>
            <div className="login-field">
              <label>Username</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">👤</span>
                <input value={login.username} onChange={e => setLogin(f => ({ ...f, username: e.target.value }))} placeholder="Enter username" autoComplete="username" required />
              </div>
            </div>
            <div className="login-field">
              <label>Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">🔒</span>
                <input type={showPass ? 'text' : 'password'} value={login.password} onChange={e => setLogin(f => ({ ...f, password: e.target.value }))} placeholder="Enter password" autoComplete="current-password" required />
                <button type="button" className="show-pass-btn" onClick={() => setShowPass(s => !s)}>{showPass ? '🙈' : '👁️'}</button>
              </div>
            </div>
            {error && <div className="login-error">⚠️ {error}</div>}
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <span className="login-spinner" /> : '🚀 Sign In'}
            </button>
            <p className="auth-switch-hint">
              New here?{' '}
              <button type="button" className="auth-link" onClick={() => switchMode('register')}>Create an account</button>
            </p>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="login-form">
            <p className="login-sub">Create your free account</p>
            <div className="login-field">
              <label>Full Name</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">✍️</span>
                <input value={reg.name} onChange={e => setReg(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Jane Doe" required />
              </div>
            </div>
            <div className="login-field">
              <label>Username</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">👤</span>
                <input value={reg.username} onChange={e => setReg(f => ({ ...f, username: e.target.value }))} placeholder="Choose a username" required />
              </div>
            </div>
            <div className="login-field">
              <label>Role</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">{ROLE_AVATARS[reg.role]}</span>
                <select value={reg.role} onChange={e => setReg(f => ({ ...f, role: e.target.value }))} className="login-select">
                  <option>Patient</option>
                  <option>Caregiver</option>
                  <option>Clinician</option>
                </select>
              </div>
            </div>
            <div className="form-row-half">
              <div className="login-field">
                <label>Password</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon">🔒</span>
                  <input type={showPass ? 'text' : 'password'} value={reg.password} onChange={e => setReg(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 chars" required />
                </div>
              </div>
              <div className="login-field">
                <label>Confirm</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon">✅</span>
                  <input type={showPass ? 'text' : 'password'} value={reg.confirm} onChange={e => setReg(f => ({ ...f, confirm: e.target.value }))} placeholder="Repeat password" required />
                </div>
              </div>
            </div>
            <div className="show-pass-row">
              <label className="show-pass-label">
                <input type="checkbox" checked={showPass} onChange={() => setShowPass(s => !s)} /> Show passwords
              </label>
            </div>
            {error   && <div className="login-error">⚠️ {error}</div>}
            {success && <div className="login-success">🎉 {success}</div>}
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <span className="login-spinner" /> : '✨ Create Account'}
            </button>
            <p className="auth-switch-hint">
              Already have an account?{' '}
              <button type="button" className="auth-link" onClick={() => switchMode('login')}>Sign in</button>
            </p>
          </form>
        )}

        {mode === 'login' && (
          <div className="demo-accounts">
            <p className="demo-title">Demo Accounts</p>
            <div className="demo-list">
              {[
                { username: 'john',  password: 'john123',  name: 'John Carter',    role: 'Patient',   avatar: '👨‍⚕️' },
                { username: 'sarah', password: 'sarah123', name: 'Sarah Mitchell', role: 'Caregiver', avatar: '👩‍⚕️' },
                { username: 'admin', password: 'admin123', name: 'Dr. Alex Reed',  role: 'Clinician', avatar: '🩺'   },
              ].map(u => (
                <button key={u.username} className="demo-chip" onClick={() => { setLogin({ username: u.username, password: u.password }); setError(''); }}>
                  {u.avatar} {u.name}
                  <span className="demo-role">{u.role}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
