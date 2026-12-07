import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

function storedUser() {
  try {
    return JSON.parse(localStorage.getItem('equiptrack_user'));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);

  const login = useCallback(async (email, password) => {
    const session = await api.login({ email, password });
    const nextUser = {
      id: session.userId,
      email: session.email,
      fullName: session.fullName,
      role: session.role,
    };
    localStorage.setItem('equiptrack_token', session.token);
    localStorage.setItem('equiptrack_user', JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('equiptrack_token');
    localStorage.removeItem('equiptrack_user');
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener('equiptrack:unauthorized', logout);
    return () => window.removeEventListener('equiptrack:unauthorized', logout);
  }, [logout]);

  const value = useMemo(() => ({ user, login, logout, isAdmin: user?.role === 'ADMIN' }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
