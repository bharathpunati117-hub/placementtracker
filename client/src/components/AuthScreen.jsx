import { useState } from 'react';
import * as api from '../api.js';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('signup');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const authenticate = (result) => {
    localStorage.setItem('placement_token', result.token);
    api.setToken(result.token);
    onAuthenticated(result.user);
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') {
        authenticate(await api.login({ email: form.email, password: form.password }));
      } else {
        authenticate(await api.signup(form));
      }
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div>
          <p className="auth-kicker">PLACEMENT TRACKER</p>
          <h1 id="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="muted">
            {mode === 'login'
              ? 'Sign in to view your application pipeline.'
              : 'Keep every application and deadline organized.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && (
            <label>Name<input name="name" value={form.name} onChange={set} autoComplete="name" required /></label>
          )}
          <label>Email<input type="email" name="email" value={form.email} onChange={set} autoComplete="email" required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={set} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength="6" required /></label>
          {error && <p className="error banner" role="alert">{error}</p>}
          <button className="primary auth-submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to Placement Tracker?'}{' '}
          <button type="button" onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}>
            {mode === 'signup' ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </section>
    </main>
  );
}
