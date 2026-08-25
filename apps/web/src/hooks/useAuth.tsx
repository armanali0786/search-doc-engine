import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { clearToken, getToken, setToken } from '../api/client.js';
import * as api from '../api/endpoints.js';

interface AuthState {
  userId: string | null;
  email: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getToken()));

  const applyAuth = useCallback((response: { token: string; userId: string; email: string }) => {
    setToken(response.token);
    setUserId(response.userId);
    setEmail(response.email);
    setIsAuthenticated(true);
  }, []);

  const login = useCallback(
    async (loginEmail: string, password: string) => {
      applyAuth(await api.login(loginEmail, password));
    },
    [applyAuth],
  );

  const register = useCallback(
    async (registerEmail: string, password: string) => {
      applyAuth(await api.register(registerEmail, password));
    },
    [applyAuth],
  );

  const logout = useCallback(() => {
    clearToken();
    setUserId(null);
    setEmail(null);
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ userId, email, isAuthenticated, login, register, logout }),
    [userId, email, isAuthenticated, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
