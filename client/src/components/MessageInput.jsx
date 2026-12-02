import { useRef, useState } from 'react';

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState('');
  // useRef: per tornar el focus al camp després d'enviar
  const inputRef = useRef(null);

  function submit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value || disabled) return;
    onSend(value);
    setText('');
    inputRef.current?.focus();
  }

  // Enter envia; Shift+Enter fa salt de línia
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) submit(e);
  }

  return (
    <form className="composer" onSubmit={submit}>
      <textarea
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={disabled ? 'Connectant...' : 'Escriu un missatge...'}
        rows={1}
        maxLength={2000}
        disabled={disabled}
      />
      <button type="submit" disabled={disabled || !text.trim()}>
        Enviar
      </button>
    </form>
  );
}
