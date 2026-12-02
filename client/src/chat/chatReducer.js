// Clau del xat general dins de l'estat de no llegits
export const GENERAL = 'general';

export const initialChatState = {
  messages: [], // missatges del xat seleccionat
  online: [], // ids d'usuaris connectats
  unread: {}, // { general: n, [userId]: n }
};

export function chatReducer(state, action) {
  switch (action.type) {
    case 'RESET_MESSAGES':
      return { ...state, messages: [] };

    // Fusiona l'historial amb els missatges que ja han arribat per socket (sense duplicats)
    case 'LOAD_HISTORY': {
      const byId = new Map();
      [...action.messages, ...state.messages].forEach((m) => byId.set(m.id, m));
      const messages = [...byId.values()].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      return { ...state, messages };
    }

    case 'ADD_MESSAGE':
      if (state.messages.some((m) => m.id === action.message.id)) return state;
      return { ...state, messages: [...state.messages, action.message] };

    // L'altre usuari ha vist els meus missatges privats
    case 'RECEIPT':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.to === action.by && !m.readBy.includes(action.by)
            ? { ...m, readBy: [...m.readBy, action.by] }
            : m
        ),
      };

    case 'SET_ONLINE':
      return { ...state, online: action.ids };

    case 'SET_UNREAD':
      return { ...state, unread: action.unread };

    case 'INCREMENT_UNREAD':
      return {
        ...state,
        unread: { ...state.unread, [action.key]: (state.unread[action.key] || 0) + 1 },
      };

    case 'CLEAR_UNREAD': {
      const unread = { ...state.unread };
      delete unread[action.key];
      return { ...state, unread };
    }

    default:
      return state;
  }
}
