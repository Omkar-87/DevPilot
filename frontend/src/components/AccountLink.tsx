import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?';
}

export default function AccountLink({ className }: { className: string }) {
  const { user } = useAuth();
  const name = user?.displayName || user?.gitHubusername || 'Account';
  return (
    <Link to="/settings" className={className} aria-label={`Account settings for ${name}`} title={name}>
      {initials(user?.displayName || user?.gitHubusername || '?')}
    </Link>
  );
}
