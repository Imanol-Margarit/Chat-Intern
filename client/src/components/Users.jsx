import { GENERAL } from '../chat/chatReducer.js';

// Llista de converses: xat general + usuaris (amb estat connectat i badge de no llegits)
export default function Users({ users, online, unread, selected, onSelect }) {
  const onlineSet = new Set(online);

  return (
    <aside className="sidebar">
      <h3>Converses</h3>
      <ul>
        <li>
          <button
            className={selected === GENERAL ? 'conv active' : 'conv'}
            onClick={() => onSelect(GENERAL)}
          >
            <span className="name"># General</span>
            {unread[GENERAL] > 0 && <span className="badge">{unread[GENERAL]}</span>}
          </button>
        </li>
      </ul>

      <h3>Usuaris</h3>
      <ul>
        {users.map((u) => (
          <li key={u.id}>
            <button
              className={selected === u.id ? 'conv active' : 'conv'}
              onClick={() => onSelect(u.id)}
            >
              <span className={`dot ${onlineSet.has(u.id) ? 'on' : ''}`} />
              <span className="name">{u.name}</span>
              {unread[u.id] > 0 && <span className="badge">{unread[u.id]}</span>}
            </button>
          </li>
        ))}
        {users.length === 0 && <li className="muted">Cap altre usuari encara.</li>}
      </ul>
    </aside>
  );
}
