import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ApiError, AUTHENTICATION_REQUIRED_EVENT, getErrorMessage } from '../services/api';
import { getCurrentUser, logout, type UserResponse } from '../services/auth';

interface AuthContextValue {
  user: UserResponse | null;
  loading: boolean;
  error: string | null;
  sessionExpired: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const authenticated = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSessionExpired(false);
    try {
      setUser(await getCurrentUser());
      authenticated.current = true;
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401 && authenticated.current) setSessionExpired(true);
      authenticated.current = false;
      setUser(null);
      if (!(reason instanceof ApiError && reason.status === 401)) {
        setError(getErrorMessage(reason, 'Could not verify your session.'));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch (reason) {
      if (!(reason instanceof ApiError && reason.status === 401)) throw reason;
    }
    authenticated.current = false;
    setUser(null);
    setError(null);
    setSessionExpired(false);
  }, []);

  useEffect(() => {
    const onAuthenticationRequired = () => {
      if (authenticated.current) setSessionExpired(true);
      authenticated.current = false;
      setUser(null);
      setLoading(false);
      setError(null);
    };
    window.addEventListener(AUTHENTICATION_REQUIRED_EVENT, onAuthenticationRequired);
    void refresh();
    return () => window.removeEventListener(AUTHENTICATION_REQUIRED_EVENT, onAuthenticationRequired);
  }, [refresh]);

  const value = useMemo(() => ({ user, loading, error, sessionExpired, refresh, signOut }), [user, loading, error, sessionExpired, refresh, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
