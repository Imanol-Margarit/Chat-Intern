import { useEffect, useRef } from 'react';

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });

export default function MessageList({ messages, currentUserId, isPrivate }) {
  // useRef: element al final de la llista per fer scroll automàtic
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return <div className="messages empty">Encara no hi ha missatges.</div>;
  }

  return (
    <div className="messages">
      {messages.map((m) => {
        const mine = m.from.id === currentUserId;
        // Només als xats privats: el destinatari ha llegit el missatge?
        const seen = isPrivate && m.readBy.includes(m.to);

        return (
          <div key={m.id} className={`message ${mine ? 'mine' : 'theirs'}`}>
            {!mine && <div className="meta sender">{m.from.name}</div>}
            <div className="bubble">{m.text}</div>
            <div className="meta">
              {formatTime(m.createdAt)}
              {mine && isPrivate && (
                <span className={seen ? 'receipt seen' : 'receipt'}>
                  {seen ? ' · ✓✓ Vist' : ' · ✓ No vist'}
                </span>
              )}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
