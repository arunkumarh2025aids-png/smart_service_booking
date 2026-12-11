import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ssb_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ssb_token') || '');
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('ssb_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('ssb_token', nextToken);
    localStorage.setItem('ssb_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('ssb_token');
    localStorage.removeItem('ssb_user');
    setToken('');
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('ssb_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const res = await authApi.getMe();
      const fetchedUser = res?.data?.user || null;
      if (fetchedUser) {
        localStorage.setItem('ssb_user', JSON.stringify(fetchedUser));
        setUser(fetchedUser);
      }
      return fetchedUser;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setLoading(false);
    }
  }, [token, refreshUser]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};

