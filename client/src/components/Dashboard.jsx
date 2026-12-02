import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

// Dashboard d'administrador (ampliació opcional)
export default function Dashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    Promise.all([api('/admin/stats', { token }), api('/admin/users', { token })])
      .then(([s, u]) => {
        setStats(s);
        setUsers(u.users);
      })
      .catch((e) => setError(e.message));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleRole(u) {
    setError('');
    try {
      await api(`/admin/users/${u.id}/role`, {
        method: 'PATCH',
        token,
        body: { role: u.role === 'admin' ? 'user' : 'admin' },
      });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <strong>Dashboard d'administrador</strong>
        <div className="spacer" />
        <Link to="/">Tornar al xat</Link>
      </header>

      <main className="dashboard">
        {error && <div className="error">{error}</div>}

        {stats && (
          <div className="stats">
            <Stat label="Usuaris" value={stats.totalUsers} />
            <Stat label="Missatges totals" value={stats.totalMessages} />
            <Stat label="Últimes 24 h" value={stats.messagesLast24h} />
            <Stat label="Connectats ara" value={stats.onlineUsers} />
          </div>
        )}

        {stats && stats.topSenders.length > 0 && (
          <section className="card">
            <h3>Usuaris més actius</h3>
            <ol>
              {stats.topSenders.map((s) => (
                <li key={s.name}>
                  {s.name} <span className="muted">({s.count} missatges)</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="card">
          <h3>Usuaris</h3>
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Correu</th>
                <th>Rol</th>
                <th>Estat</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <span className={`dot ${u.online ? 'on' : ''}`} />
                    {u.online ? 'Connectat' : 'Desconnectat'}
                  </td>
                  <td>
                    <button className="secondary" onClick={() => toggleRole(u)}>
                      {u.role === 'admin' ? 'Treure admin' : 'Fer admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  );
}
