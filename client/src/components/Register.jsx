import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Crear compte</h1>
        {error && <div className="error">{error}</div>}
        <label>
          Nom
          <input value={form.name} onChange={update('name')} maxLength={60} required />
        </label>
        <label>
          Correu electrònic
          <input type="email" value={form.email} onChange={update('email')} required />
        </label>
        <label>
          Contrasenya (mínim 6 caràcters)
          <input
            type="password"
            value={form.password}
            onChange={update('password')}
            minLength={6}
            required
          />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? 'Creant compte...' : 'Registrar-me'}
        </button>
        <p>
          Ja tens compte? <Link to="/login">Inicia sessió</Link>
        </p>
      </form>
    </div>
  );
}
