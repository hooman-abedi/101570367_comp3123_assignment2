import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginRequest } from '../api/auth';
import { loadSession, saveSession, clearSession, isTokenExpired } from '../utils/session';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(() => loadSession());
  const [authMessage, setAuthMessage] = useState(null);

  const login = useCallback(async (identifier, password) => {
    const data = await loginRequest(identifier, password);
    const user = data.user || { username: identifier };
    saveSession(data.jwt_token, user);
    setSession({ token: data.jwt_token, user });
    setAuthMessage(null);
    return user;
  }, []);

  const logout = useCallback(
    (message) => {
      clearSession();
      setSession({ token: null, user: null });
      setAuthMessage(message || null);
      // replace: the Back button cannot return to the protected page we were on
      navigate('/login', { replace: true });
    },
    [navigate]
  );

  // The Axios interceptor fires this event on any 401 from a protected endpoint
  useEffect(() => {
    const onExpired = (e) => logout(e.detail);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  // Log out automatically when the token's exp time passes while the tab is open
  useEffect(() => {
    if (!session.token) return undefined;
    const id = setInterval(() => {
      if (isTokenExpired(session.token)) logout('Your session has expired. Please log in again.');
    }, 30000);
    return () => clearInterval(id);
  }, [session.token, logout]);

  // Logging out in one tab logs out the other tabs too
  useEffect(() => {
    const onStorage = () => {
      const s = loadSession();
      if (!s.token && session.token) {
        setSession({ token: null, user: null });
        navigate('/login', { replace: true });
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [session.token, navigate]);

  const value = useMemo(
    () => ({
      token: session.token,
      user: session.user,
      isAuthenticated: Boolean(session.token),
      login,
      logout,
      authMessage,
      clearAuthMessage: () => setAuthMessage(null),
    }),
    [session, login, logout, authMessage]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
