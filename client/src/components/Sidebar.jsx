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
  Link2,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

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

  const displayName = profile?.full_name || user?.email || 'LinkLater User';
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
          <div className="brand-mark">
            <div className="brand-icon">
              <Link2 size={18} />
            </div>
            <div>
              <div className="brand-title">LinkLater</div>
              <div className="brand-subtitle">Personal Knowledge Library</div>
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
