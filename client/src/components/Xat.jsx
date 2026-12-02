import { useEffect, useReducer, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import { createSocket } from '../socket.js';
import { chatReducer, initialChatState, GENERAL } from '../chat/chatReducer.js';
import Users from './Users.jsx';
import MessageList from './MessageList.jsx';
import MessageInput from './MessageInput.jsx';

export default function Xat() {
  const { user, token, logout, isAdmin } = useAuth();
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(GENERAL); // 'general' o id d'usuari
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');

  // useRef: instància del socket i darrer xat seleccionat (per als handlers del socket)
  const socketRef = useRef(null);
  const selectedRef = useRef(selected);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  // Usuaris i comptadors de missatges no llegits
  useEffect(() => {
    api('/users', { token })
      .then((d) => setUsers(d.users))
      .catch((e) => setError(e.message));
    api('/messages/unread', { token })
      .then((d) => dispatch({ type: 'SET_UNREAD', unread: d.unread }))
      .catch(() => {});
  }, [token]);

  // Connexió Socket.io en temps real
  useEffect(() => {
    const socket = createSocket(token);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setError('');
      socket.emit('messages:read', { with: selectedRef.current });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (err) => setError(`No s'ha pogut connectar: ${err.message}`));
    socket.on('users:online', (ids) => dispatch({ type: 'SET_ONLINE', ids }));
    socket.on('messages:read', ({ by }) => dispatch({ type: 'RECEIPT', by }));

    socket.on('message:new', (msg) => {
      const isMine = msg.from.id === user.id;
      // Clau de la conversa a la qual pertany el missatge
      const key = msg.to === null ? GENERAL : isMine ? msg.to : msg.from.id;

      if (key === selectedRef.current) {
        dispatch({ type: 'ADD_MESSAGE', message: msg });
        if (!isMine) socket.emit('messages:read', { with: key });
      } else if (!isMine) {
        dispatch({ type: 'INCREMENT_UNREAD', key });
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, user.id]);

  // Carrega l'historial en canviar de conversa i marca com a llegit
  useEffect(() => {
    let active = true;
    dispatch({ type: 'RESET_MESSAGES' });
    api(`/messages?with=${selected}`, { token })
      .then((d) => {
        if (active) dispatch({ type: 'LOAD_HISTORY', messages: d.messages });
      })
      .catch((e) => {
        if (active) setError(e.message);
      });

    dispatch({ type: 'CLEAR_UNREAD', key: selected });
    if (socketRef.current?.connected) {
      socketRef.current.emit('messages:read', { with: selected });
    }
    return () => {
      active = false;
    };
  }, [selected, token]);

  function handleSend(text) {
    setError('');
    socketRef.current?.emit(
      'message:send',
      { to: selected === GENERAL ? null : selected, text },
      (res) => {
        if (!res?.ok) setError(res?.message || 'No s\'ha pogut enviar el missatge');
      }
    );
  }

  const partner = users.find((u) => u.id === selected);
  const title = selected === GENERAL ? '# General' : `Xat privat amb ${partner?.name ?? '...'}`;

  return (
    <div className="app-shell">
      <header className="topbar">
        <strong>Xat intern</strong>
        <span className={`status ${connected ? 'on' : 'off'}`}>
          {connected ? 'Connectat' : 'Sense connexió'}
        </span>
        <div className="spacer" />
        <span>{user.name}</span>
        {isAdmin && <Link to="/admin">Dashboard</Link>}
        <button className="secondary" onClick={logout}>
          Sortir
        </button>
      </header>

      <div className="chat-layout">
        <Users
          users={users}
          online={state.online}
          unread={state.unread}
          selected={selected}
          onSelect={setSelected}
        />
        <section className="chat-main">
          <div className="chat-title">{title}</div>
          {error && <div className="error">{error}</div>}
          <MessageList
            messages={state.messages}
            currentUserId={user.id}
            isPrivate={selected !== GENERAL}
          />
          <MessageInput onSend={handleSend} disabled={!connected} />
        </section>
      </div>
    </div>
  );
}
