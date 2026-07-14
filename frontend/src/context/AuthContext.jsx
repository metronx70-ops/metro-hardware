import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';
import { TOKEN_KEY, USER_KEY } from '../utils/constants';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

/**
 * Holds the authenticated user and JWT. Token + user are persisted in
 * LocalStorage so the session survives reloads (persistent login per spec).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  // While true, we are validating a stored token against the server.
  const [initializing, setInitializing] = useState(
    () => !!localStorage.getItem(TOKEN_KEY)
  );

  // On mount, if a token exists, refresh the user from the server. This also
  // catches a rotated saltKey (the interceptor will bounce to /login on 401).
  useEffect(() => {
    let active = true;
    if (!localStorage.getItem(TOKEN_KEY)) {
      setInitializing(false);
      return () => {};
    }
    authService
      .me()
      .then((fresh) => {
        if (!active) return;
        setUser(fresh);
        localStorage.setItem(USER_KEY, JSON.stringify(fresh));
      })
      .catch(() => {
        /* interceptor handles 401 cleanup */
      })
      .finally(() => active && setInitializing(false));
    return () => {
      active = false;
    };
  }, []);

  // Persist a freshly-issued session.
  const applySession = useCallback((token, sessionUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
  }, []);

  /**
   * Unified register-or-login. Returns the raw outcome object from the API so
   * the caller (auth modal) can show the appropriate message. Only persists a
   * session when the outcome is 'authenticated'.
   */
  const submitAuth = useCallback(
    async (payload) => {
      const result = await authService.access(payload);
      if (result.outcome === 'authenticated') {
        applySession(result.token, result.user);
      }
      return result;
    },
    [applySession]
  );

  const login = useCallback(async (credentials) => {
    const { token, user: loggedIn } = await authService.login(credentials);
    applySession(token, loggedIn);
    return loggedIn;
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      // Rotates saltKey server-side, invalidating this and all other tokens.
      await authService.logout();
    } catch {
      /* even if the call fails, clear local session */
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  // Merge partial updates (e.g. after editing addresses) into the cached user.
  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      initializing,
      login,
      submitAuth,
      logout,
      updateUser,
    }),
    [user, initializing, login, submitAuth, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
