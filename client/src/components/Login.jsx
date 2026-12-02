import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Si ja hi ha sessió, no mostrem el formulari
  if (user) return <Navigate to="/" replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Iniciar sessió</h1>
        {error && <div className="error">{error}</div>}
        <label>
          Correu electrònic
          <input type="email" value={form.email} onChange={update('email')} required />
        </label>
        <label>
          Contrasenya
          <input type="password" value={form.password} onChange={update('password')} required />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? 'Entrant...' : 'Entrar'}
        </button>
        <p>
          No tens compte? <Link to="/register">Registra't</Link>
        </p>
      </form>
    </div>
  );
}
