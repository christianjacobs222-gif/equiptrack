import { Boxes, CalendarCheck2, ShieldCheck, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: 'admin@equiptrack.local', password: 'Admin123!' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email, form.password);
    } catch (requestError) {
      setError(requestError.status === 401 ? 'The email or password is incorrect.' : requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function useDemo(role) {
    setForm(role === 'admin'
      ? { email: 'admin@equiptrack.local', password: 'Admin123!' }
      : { email: 'user@equiptrack.local', password: 'User123!' });
    setError('');
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-brand"><span><ShieldCheck size={24} /></span>EquipTrack</div>
        <div className="login-copy">
          <div className="eyebrow eyebrow-light">Equipment operations, simplified</div>
          <h1>Know what you have.<br />Know where it is.</h1>
          <p>One reliable workspace for high-value inventory, reservations, checkouts, and maintenance readiness.</p>
          <div className="feature-grid">
            <div><Boxes /><span>Live inventory</span></div>
            <div><CalendarCheck2 /><span>Smart reservations</span></div>
            <div><Wrench /><span>Maintenance alerts</span></div>
          </div>
        </div>
        <div className="login-orbit orbit-one" />
        <div className="login-orbit orbit-two" />
      </section>

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="mobile-login-brand"><ShieldCheck size={24} /> EquipTrack</div>
          <div>
            <div className="eyebrow">Secure workspace</div>
            <h2>Welcome back</h2>
            <p>Sign in to manage equipment activity.</p>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <label className="field">
            <span>Email address</span>
            <input type="email" value={form.email} autoComplete="username" required
              onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} autoComplete="current-password" required
              onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          <button className="button button-primary button-full" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="demo-logins">
            <span>Development demo</span>
            <div>
              <button type="button" onClick={() => useDemo('admin')}>Use admin</button>
              <button type="button" onClick={() => useDemo('user')}>Use standard user</button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
