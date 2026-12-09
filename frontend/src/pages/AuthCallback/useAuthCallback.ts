import { useMemo } from 'react';
import { useAuth } from '../../auth/AuthContext';

const COLORS = ['#5eead4', '#a5b4fc', '#14b8c8', '#f9a8d4'];

export function useAuthCallback() {
  const { user, loading, error, refresh } = useAuth();
  const dots = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({
      x: String(4 + ((i * 47) % 92)),
      s: String(2 + (i % 3)),
      c: COLORS[i % COLORS.length],
      t: String(11 + ((i * 5) % 9)),
      dl: String(-((i * 3) % 16)),
    })),
    [],
  );
  const finished = !loading && user !== null;
  const failed = !loading && user === null;
  const fg = loading ? '#e6f1f5' : finished ? '#5eead4' : '#fdba74';

  return {
    dots,
    steps: [{
      label: loading ? 'Verifying your GitHub session' : finished ? 'Session verified' : 'Session could not be verified',
      done: finished,
      active: loading,
      pending: failed,
      fg,
      bg: loading ? 'rgba(129,140,248,.10)' : finished ? 'rgba(20,184,200,.07)' : 'rgba(251,146,60,.08)',
      bd: loading ? 'rgba(129,140,248,.4)' : finished ? 'rgba(94,234,212,.22)' : 'rgba(251,146,60,.3)',
    }],
    finished,
    failed,
    working: loading,
    title: loading ? 'Verifying your sign-in' : finished ? 'You are signed in' : 'Sign-in could not be verified',
    subtitle: loading
      ? 'Checking your session with DevPilot.'
      : finished
        ? `Signed in as @${user.gitHubusername}`
        : error || 'Your session may have expired. Please sign in again.',
    pct: String(loading ? 60 : finished ? 100 : 0),
    barBg: finished
      ? 'linear-gradient(90deg,#14b8c8,#5eead4)'
      : loading
        ? 'repeating-linear-gradient(135deg,#818cf8 0 7px,#6366f1 7px 14px)'
        : '#fb923c',
    barAnim: loading ? 'authcallback-stripes 1s linear infinite' : 'none',
    retry: refresh,
  };
}
