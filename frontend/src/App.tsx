import { useEffect, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import Landing from './pages/Landing/Landing';
import Login from './pages/Login/Login';
import AuthCallback from './pages/AuthCallback/AuthCallback';
import Overview from './pages/Overview/Overview';
import Repositories from './pages/Repositories/Repositories';
import RepoDetails from './pages/RepoDetails/RepoDetails';
import Chat from './pages/Chat/Chat';
import Settings from './pages/Settings/Settings';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, error, sessionExpired } = useAuth();
  if (loading) return <main role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#060d12', color: '#e6f1f5' }}>Checking your session…</main>;
  if (error) return <Navigate to="/login?error=auth_unavailable" replace />;
  if (!user) return <Navigate to={sessionExpired ? '/login?error=session_expired' : '/login?error=sign_in_required'} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/overview" element={<RequireAuth><Overview /></RequireAuth>} />
        <Route path="/repositories" element={<RequireAuth><Repositories /></RequireAuth>} />
        <Route path="/repositories/:id" element={<RequireAuth><RepoDetails /></RequireAuth>} />
        <Route path="/repositories/:id/chat" element={<RequireAuth><Chat /></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
