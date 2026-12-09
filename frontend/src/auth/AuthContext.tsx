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
const SESSION_ESTABLISHED_KEY = 'devpilot:session-established';

function hadEstablishedSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_ESTABLISHED_KEY) === 'true';
  } catch {
    return false;
  }
}

function clearEstablishedSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_ESTABLISHED_KEY);
  } catch {
    // Session storage is only a hint for the expired-session message.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const authenticated = useRef(false);
  const authRequestId = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++authRequestId.current;
    setLoading(true);
    setError(null);
    setSessionExpired(false);
    try {
      const currentUser = await getCurrentUser();
      if (requestId !== authRequestId.current) return;
      setUser(currentUser);
      authenticated.current = true;
      try {
        window.sessionStorage.setItem(SESSION_ESTABLISHED_KEY, 'true');
      } catch {
        // The backend cookie remains the source of truth for authentication.
      }
    } catch (reason) {
      if (requestId !== authRequestId.current) return;
      if (reason instanceof ApiError && reason.status === 401 && (authenticated.current || hadEstablishedSession())) {
        setSessionExpired(true);
        clearEstablishedSession();
      }
      authenticated.current = false;
      setUser(null);
      if (!(reason instanceof ApiError && reason.status === 401)) {
        setError(getErrorMessage(reason, 'Could not verify your session.'));
      }
    } finally {
      if (requestId === authRequestId.current) setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    ++authRequestId.current;
    try {
      await logout();
    } catch (reason) {
      if (!(reason instanceof ApiError && reason.status === 401)) throw reason;
    }
    authenticated.current = false;
    setUser(null);
    setError(null);
    setSessionExpired(false);
    clearEstablishedSession();
  }, []);

  useEffect(() => {
    const onAuthenticationRequired = () => {
      ++authRequestId.current;
      if (authenticated.current || hadEstablishedSession()) {
        setSessionExpired(true);
        clearEstablishedSession();
      }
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

