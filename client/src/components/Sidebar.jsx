import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Bookmark,
  FolderKanban,
  Network,
  Clock,
  Star,
  Archive,
  Settings,
  X,
  LogOut,
  Download,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePwaInstall } from '../hooks/usePwaInstall';
import LinqoraLogo from './landing/LinqoraLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/saved', label: 'All Saved', icon: Bookmark },
  { to: '/collections', label: 'Collections', icon: FolderKanban },
  { to: '/connections', label: 'Knowledge Connections', icon: Network },
  { to: '/recent', label: 'Recently Added', icon: Clock },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/archived', label: 'Archived', icon: Archive },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function Sidebar({ isOpen, onClose }) {
  const { profile, user, signOut, authActionLoading } = useAuth();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const displayName = profile?.full_name || user?.email || 'Linqora User';
  const email = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatar_url || '';

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div>
            <LinqoraLogo size={32} />
            <div className="brand-subtitle" style={{ marginTop: 4, paddingLeft: 2 }}>
              Everything you save. Connected.
            </div>
          </div>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {canInstall && !isInstalled && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={promptInstall}
              style={{ width: '100%', marginBottom: 12 }}
            >
              <Download size={15} />
              <span>Install App</span>
            </button>
          )}
          <div className="sidebar-user">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="user-avatar user-avatar-fallback" aria-hidden="true">
                {getInitials(displayName, email)}
              </div>
            )}
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{displayName}</div>
              {email && <div className="sidebar-user-email">{email}</div>}
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={signOut}
              disabled={authActionLoading}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
