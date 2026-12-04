import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Database,
  FolderKanban,
  HardDrive,
  Network,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { useAuth } from '../hooks/useAuth';
import { useLibrary } from '../hooks/useLibrary';
import {
  buildAllKnowledgeConnections,
  getStoredMinSimilarity,
} from '../services/connectionsService';

export default function DashboardPage() {
  const { user, profile, isSupabaseConfigured } = useAuth();
  const {
    items,
    tags,
    collections,
    itemTagsByItemId,
    collectionItemIdsByColId,
    loading,
    syncing,
    pendingSyncCount,
    syncError,
    refreshAndSync,
    openCreateModal,
  } = useLibrary();

  const displayName = profile?.full_name || user?.email || 'there';

  const activeItems = useMemo(
    () => items.filter((item) => !item.is_archived),
    [items]
  );
  const favoriteItems = useMemo(
    () => activeItems.filter((item) => item.is_favorite),
    [activeItems]
  );
  const recentItems = useMemo(() => activeItems.slice(0, 6), [activeItems]);

  const topConnections = useMemo(
    () =>
      buildAllKnowledgeConnections(activeItems, itemTagsByItemId, {
        userId: user?.id,
        minThreshold: getStoredMinSimilarity(),
      }).slice(0, 4),
    [activeItems, itemTagsByItemId, user?.id]
  );

  const stats = [
    { label: 'Total Saved', value: activeItems.length, icon: Bookmark },
    { label: 'Collections', value: collections.length, icon: FolderKanban },
    { label: 'Tags', value: tags.length, icon: Tag },
    { label: 'Favorites', value: favoriteItems.length, icon: Star },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {displayName}</h1>
          <p className="page-subtitle">
            Save content from any platform, organize with tags &amp; collections,
            and discover connected ideas.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={refreshAndSync}
            disabled={syncing}
          >
            <RefreshCw size={15} className={syncing ? 'spin' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openCreateModal()}
          >
            <Plus size={16} />
            <span>Save Content</span>
          </button>
        </div>
      </div>

      {syncError && (
        <div className="alert alert-error" role="alert">
          <span>{syncError}</span>
        </div>
      )}

      <section className="stats-grid" aria-label="Library summary">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="stat-label">
              <span>{label}</span>
              <Icon size={16} />
            </div>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recently Saved Content</h2>
            {activeItems.length > 0 && (
              <Link to="/saved" className="item-detail-link">
                View all ({activeItems.length}) →
              </Link>
            )}
          </div>

          {loading ? (
            <p className="muted-text">Loading saved items...</p>
          ) : recentItems.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Bookmark size={20} />
              </div>
              <h3>No saved items yet</h3>
              <p>
                Save an article, YouTube video, Instagram link, or personal snippet to
                start building your library.
              </p>
              <div style={{ marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => openCreateModal()}
                >
                  <Plus size={16} />
                  <span>Save First Item</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="recent-items-list">
              {recentItems.map((item) => (
                <ItemCard key={item.local_id} item={item} />
              ))}
            </div>
          )}
        </section>

        <div className="dashboard-side-column">
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Knowledge Connections</h2>
              <Link to="/connections" className="item-detail-link">
                Explore →
              </Link>
            </div>

            {topConnections.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px 16px' }}>
                <div className="empty-state-icon">
                  <Network size={20} />
                </div>
                <h3>No connections yet</h3>
                <p>
                  Tag at least two related items (30%+ shared tags) to see
                  explainable connections here.
                </p>
              </div>
            ) : (
              <div className="status-list">
                {topConnections.map((conn) => (
                  <div key={conn.id} className="dashboard-conn-row">
                    <div className="dashboard-conn-header">
                      <span className="badge badge-success">
                        {conn.similarityPercent}
                      </span>
                      <span className="dashboard-conn-tags">
                        {conn.sharedTags.map((t) => `#${t.name}`).join(', ')}
                      </span>
                    </div>
                    <div className="dashboard-conn-links">
                      <Link
                        to={`/items/${encodeURIComponent(conn.itemA.local_id)}`}
                        className="item-detail-link"
                      >
                        {conn.itemA.title}
                      </Link>
                      <span className="muted-text"> ↔ </span>
                      <Link
                        to={`/items/${encodeURIComponent(conn.itemB.local_id)}`}
                        className="item-detail-link"
                      >
                        {conn.itemB.title}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Collections</h2>
              <Link to="/collections" className="item-detail-link">
                Manage →
              </Link>
            </div>

            {collections.length === 0 ? (
              <p className="muted-text">
                No collections yet. Group your saved items by topic in Collections.
              </p>
            ) : (
              <div className="status-list">
                {collections.slice(0, 4).map((col) => {
                  const count =
                    collectionItemIdsByColId.get(col.local_id)?.size || 0;
                  return (
                    <Link
                      key={col.local_id}
                      to={`/collections/${encodeURIComponent(col.local_id)}`}
                      className="status-row status-row-link"
                    >
                      <div>
                        <div className="status-row-title">{col.name}</div>
                        {col.description && (
                          <div className="status-row-desc">{col.description}</div>
                        )}
                      </div>
                      <span className="badge badge-info">{count}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Sync &amp; Security Status</h2>
            </div>
            <div className="status-list">
              <div className="status-row">
                <div>
                  <div className="status-row-title">
                    <Database size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                    Supabase Cloud
                  </div>
                  <div className="status-row-desc">
                    Signed in as {profile?.email || user?.email}
                  </div>
                </div>
                <span
                  className={`badge ${
                    isSupabaseConfigured ? 'badge-success' : 'badge-warning'
                  }`}
                >
                  Synced
                </span>
              </div>

              <div className="status-row">
                <div>
                  <div className="status-row-title">
                    <HardDrive size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                    Dexie Offline Queue
                  </div>
                  <div className="status-row-desc">
                    {pendingSyncCount === 0
                      ? 'All local changes synced with cloud'
                      : `${pendingSyncCount} change(s) queued for cloud sync`}
                  </div>
                </div>
                <span
                  className={`badge ${
                    pendingSyncCount === 0 ? 'badge-success' : 'badge-warning'
                  }`}
                >
                  {pendingSyncCount === 0 ? 'Up to date' : 'Pending'}
                </span>
              </div>

              <div className="status-row">
                <div>
                  <div className="status-row-title">
                    <ShieldCheck size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                    Row-Level Security
                  </div>
                  <div className="status-row-desc">
                    Items isolated to your authenticated user ID
                  </div>
                </div>
                <span className="badge badge-info">Enforced</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
