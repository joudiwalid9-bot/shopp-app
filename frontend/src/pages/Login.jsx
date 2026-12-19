import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMessage } from '../api/client';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}`);
      navigate(from, { replace: true });
    } catch (e2) {
      setErr(errMessage(e2, 'Could not sign in'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap page auth">
      <div className="panel">
        <p className="eyebrow">Welcome back</p>
        <h1 style={{ marginBottom: 20 }}>Sign in</h1>
        <form onSubmit={submit} className="stack gap-m">
          <div className="field">
            <label htmlFor="e">Email</label>
            <input
              id="e"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input
              id="p"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {err && <span className="field-error">{err}</span>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="muted center" style={{ marginTop: 18, fontSize: '0.9rem' }}>
          New here?{' '}
          <Link to="/register" style={{ color: 'var(--brand)' }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
