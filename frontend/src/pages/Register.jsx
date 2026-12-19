import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMessage } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await register(name, email, password);
      toast.success(`Welcome, ${u.name.split(' ')[0]}`);
      navigate('/', { replace: true });
    } catch (e2) {
      setErr(errMessage(e2, 'Could not create your account'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap page auth">
      <div className="panel">
        <p className="eyebrow">First time</p>
        <h1 style={{ marginBottom: 20 }}>Create an account</h1>
        <form onSubmit={submit} className="stack gap-m">
          <div className="field">
            <label htmlFor="n">Name</label>
            <input
              id="n"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="e">Email</label>
            <input
              id="e"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input
              id="p"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <span className="pw-hint">
              8–64 characters, with an uppercase letter, a lowercase letter, a number, and a symbol.
            </span>
          </div>
          {err && <span className="field-error">{err}</span>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>
        </form>
        <p className="muted center" style={{ marginTop: 18, fontSize: '0.9rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--brand)' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
