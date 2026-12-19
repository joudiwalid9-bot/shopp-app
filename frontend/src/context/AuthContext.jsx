import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

import { authApi } from '../api';
import { getToken, setToken, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);
const USER_KEY = 'tag.user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [ready, setReady] = useState(false);

  const persistUser = useCallback((u) => {
    setUser(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    persistUser(null);
  }, [persistUser]);

  // A dead/expired token anywhere in the app logs the user out cleanly.
  useEffect(() => {
    setUnauthorizedHandler(() => logout());
  }, [logout]);

  // On boot, if a token is stored, verify it and refresh the user record.
  useEffect(() => {
    let active = true;
    (async () => {
      if (getToken()) {
        try {
          const { user: u } = await authApi.me();
          if (active) persistUser(u);
        } catch {
          if (active) logout();
        }
      }
      if (active) setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [logout, persistUser]);

  const login = useCallback(
    async (email, password) => {
      const { token, user: u } = await authApi.login({ email, password });
      setToken(token);
      persistUser(u);
      return u;
    },
    [persistUser]
  );

  const register = useCallback(
    async (name, email, password) => {
      const { token, user: u } = await authApi.register({ name, email, password });
      setToken(token);
      persistUser(u);
      return u;
    },
    [persistUser]
  );

  const value = useMemo(
    () => ({
      user,
      ready,
      isAuthed: !!user,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [user, ready, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
