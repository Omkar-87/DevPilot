import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { startGitHubLogin } from '../../services/auth';

const COLORS = ['#5eead4', '#a5b4fc', '#14b8c8', '#f9a8d4'];

export function useLogin() {
  const [searchParams] = useSearchParams();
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

  const errorCode = searchParams.get('error');
  const errorMessage = errorCode === 'oauth_failed'
    ? 'GitHub sign-in failed or was cancelled. Please try again.'
    : errorCode === 'session_expired'
      ? 'Your session expired. Sign in again to continue.'
      : errorCode === 'sign_in_required'
        ? 'Sign in with GitHub to access your workspace.'
      : errorCode === 'auth_unavailable'
        ? 'DevPilot could not verify your session. Try signing in again.'
        : null;

  return { dots, errorMessage, onLogin: startGitHubLogin };
}
