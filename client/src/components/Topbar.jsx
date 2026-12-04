import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download,
  Menu,
  Plus,
  Search,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLibrary } from '../hooks/useLibrary';
import { usePwaInstall } from '../hooks/usePwaInstall';
import ThemeToggle from './ThemeToggle';

export default function Topbar({ onOpenMenu }) {
  const { profile, user } = useAuth();
  const { openCreateModal, pendingSyncCount } = useLibrary();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    navigate(trimmed ? `/saved?q=${encodeURIComponent(trimmed)}` : '/saved');
  };

  const firstName =
    (profile?.full_name || user?.email || 'Account').split(/[\s@]/)[0] || 'Account';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <form onSubmit={handleSearchSubmit} className="search-box" role="search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search library..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search saved content"
          />
        </form>
      </div>

      <div className="topbar-actions">
        {pendingSyncCount > 0 && (
          <span
            className="badge badge-warning topbar-hide-mobile"
            title="Offline changes waiting to sync"
          >
            {pendingSyncCount} pending
          </span>
        )}

        <span
          className={`badge topbar-hide-mobile ${
            isOnline ? 'badge-success' : 'badge-warning'
          }`}
        >
          {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
          {isOnline ? 'Online' : 'Offline'}
        </span>

        {canInstall && !isInstalled && (
          <button
            type="button"
            className="btn btn-secondary topbar-hide-mobile"
            onClick={promptInstall}
            title="Install Linqora as an app"
          >
            <Download size={15} />
            <span>Install</span>
          </button>
        )}

        <ThemeToggle />

        <Link
          to="/settings"
          className="btn btn-secondary topbar-user-pill topbar-hide-mobile"
        >
          <UserCheck size={15} />
          <span>{firstName}</span>
        </Link>

        <button
          type="button"
          className="btn btn-primary topbar-save-btn"
          onClick={() => openCreateModal()}
        >
          <Plus size={16} />
          <span className="topbar-hide-mobile">Save Content</span>
          <span className="mobile-only">Save</span>
        </button>
      </div>
    </header>
  );
}
