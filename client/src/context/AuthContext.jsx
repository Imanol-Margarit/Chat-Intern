import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';

const TOKEN_KEY = 'chat_intern_token';
const AuthContext = createContext(null);

// Estat global de la sessió: usuari, token i accions de login/registre/logout
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Quan hi ha token guardat, en recuperem l'usuari en carregar l'aplicació
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    api('/auth/me', { token })
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        if (active) logout();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, logout]);

  const saveSession = useCallback(({ token: newToken, user: newUser }) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const login = useCallback(
    (email, password) =>
      api('/auth/login', { method: 'POST', body: { email, password } }).then(saveSession),
    [saveSession]
  );

  const register = useCallback(
    (name, email, password) =>
      api('/auth/register', { method: 'POST', body: { name, email, password } }).then(saveSession),
    [saveSession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth s\'ha d\'usar dins de AuthProvider');
  return ctx;
}
