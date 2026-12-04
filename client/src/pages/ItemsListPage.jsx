import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Archive,
  Bookmark,
  Clock,
  Filter,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Star,
  X,
} from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { useLibrary } from '../hooks/useLibrary';
import { SOURCE_OPTIONS } from '../utils/urlUtils';

const MODE_CONFIG = {
  saved: {
    title: 'All Saved',
    subtitle: 'Search and filter your unified library by tags, collections, platform, or date.',
    icon: Bookmark,
    emptyTitle: 'No saved content yet',
    emptyText:
      'Click "Save Content" to bookmark a webpage, video, post, or personal snippet.',
    defaultStatus: 'active',
  },
  recent: {
    title: 'Recently Added',
    subtitle: 'Your most recently captured items ordered from newest to oldest.',
    icon: Clock,
    emptyTitle: 'Nothing saved recently',
    emptyText: 'Items you save will appear here right away, even offline.',
    defaultStatus: 'active',
  },
  favorites: {
    title: 'Favorites',
    subtitle: 'Starred resources you want to revisit quickly.',
    icon: Star,
    emptyTitle: 'No favorite items yet',
    emptyText:
      'Click the star icon on any saved item to pin it to your Favorites.',
    defaultStatus: 'favorites',
  },
  archived: {
    title: 'Archived',
    subtitle: 'Items tucked away from your active library. Restore or delete anytime.',
    icon: Archive,
    emptyTitle: 'Your archive is empty',
    emptyText:
      'Archived items stay safely stored without cluttering your active workspace.',
    defaultStatus: 'archived',
  },
};

function matchesDateFilter(isoDate, range) {
  if (range === 'all' || !isoDate) return true;
  const created = new Date(isoDate).getTime();
  if (Number.isNaN(created)) return true;

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  if (range === 'today') return now - created <= dayMs;
  if (range === '7d') return now - created <= 7 * dayMs;
  if (range === '30d') return now - created <= 30 * dayMs;
  return true;
}

export default function ItemsListPage({ mode = 'saved' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    items,
    tags,
    collections,
    itemTagsByItemId,
    itemCollectionsByItemId,
    loading,
    syncing,
    syncError,
    refreshAndSync,
    openCreateModal,
  } = useLibrary();

  const config = MODE_CONFIG[mode] || MODE_CONFIG.saved;
  const Icon = config.icon;

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedTag, setSelectedTag] = useState(
    () => searchParams.get('tag') || ''
  );
  const [selectedCollection, setSelectedCollection] = useState(
    () => searchParams.get('collection') || ''
  );
  const [selectedSource, setSelectedSource] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [statusFilter, setStatusFilter] = useState(config.defaultStatus);

  useEffect(() => {
    setStatusFilter(config.defaultStatus);
  }, [config.defaultStatus, mode]);

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    const paramTag = searchParams.get('tag') || '';
    const paramCol = searchParams.get('collection') || '';
    setQuery(paramQ);
    setSelectedTag(paramTag);
    setSelectedCollection(paramCol);
  }, [searchParams]);

  const hasActiveFilters = Boolean(
    query.trim() ||
      selectedTag ||
      selectedCollection ||
      selectedSource ||
      dateRange !== 'all' ||
      (mode === 'saved' && statusFilter !== 'active')
  );

  const clearAllFilters = () => {
    setQuery('');
    setSelectedTag('');
    setSelectedCollection('');
    setSelectedSource('');
    setDateRange('all');
    setStatusFilter(config.defaultStatus);
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    return items.filter((item) => {
      if (statusFilter === 'active' && item.is_archived) return false;
      if (statusFilter === 'favorites' && (item.is_archived || !item.is_favorite)) {
        return false;
      }
      if (statusFilter === 'archived' && !item.is_archived) return false;

      if (selectedSource && (item.source || 'Web') !== selectedSource) {
        return false;
      }

      if (!matchesDateFilter(item.created_at, dateRange)) {
        return false;
      }

      const itemTags = itemTagsByItemId.get(item.local_id) || [];
      if (selectedTag && !itemTags.some((t) => t.local_id === selectedTag)) {
        return false;
      }

      const itemCols = itemCollectionsByItemId.get(item.local_id) || [];
      if (
        selectedCollection &&
        !itemCols.some((c) => c.local_id === selectedCollection)
      ) {
        return false;
      }

      if (q) {
        const haystacks = [
          item.title,
          item.description,
          item.personal_note,
          item.url,
          item.source,
          ...itemTags.map((t) => t.name),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystacks.includes(q)) return false;
      }

      return true;
    });
  }, [
    items,
    statusFilter,
    selectedSource,
    dateRange,
    selectedTag,
    selectedCollection,
    query,
    itemTagsByItemId,
    itemCollectionsByItemId,
  ]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{config.title}</h1>
          <p className="page-subtitle">{config.subtitle}</p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={refreshAndSync}
            disabled={syncing}
          >
            <RefreshCw size={15} className={syncing ? 'spin' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync'}</span>
          </button>

          {mode !== 'archived' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openCreateModal()}
            >
              <Plus size={16} />
              <span>Save Content</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <section className="filter-panel card" aria-label="Search and filters">
        <div className="filter-search-row">
          <label className="search-box filter-search-input">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search by title, description, personal notes, or tag..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearAllFilters}
            >
              <X size={15} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        <div className="filter-controls-row">
          <div className="filter-label">
            <Filter size={14} />
            <span>Filters:</span>
          </div>

          <select
            className="input filter-select"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            aria-label="Filter by tag"
          >
            <option value="">All Tags</option>
            {tags.map((tag) => (
              <option key={tag.local_id} value={tag.local_id}>
                #{tag.name}
              </option>
            ))}
          </select>

          <select
            className="input filter-select"
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            aria-label="Filter by collection"
          >
            <option value="">All Collections</option>
            {collections.map((col) => (
              <option key={col.local_id} value={col.local_id}>
                {col.name}
              </option>
            ))}
          </select>

          <select
            className="input filter-select"
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            aria-label="Filter by source platform"
          >
            <option value="">All Platforms</option>
            {SOURCE_OPTIONS.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          <select
            className="input filter-select"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label="Filter by date added"
          >
            <option value="all">Any Date</option>
            <option value="today">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          {mode === 'saved' && (
            <select
              className="input filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="active">Active Only</option>
              <option value="favorites">Favorites Only</option>
              <option value="archived">Archived Only</option>
              <option value="all">All Statuses</option>
            </select>
          )}
        </div>
      </section>

      {syncError && (
        <div className="alert alert-error" role="alert">
          <span>{syncError}</span>
        </div>
      )}

      {loading ? (
        <div className="card loading-card">
          <Loader2 size={24} className="spin" />
          <span>Loading your library...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <section className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Icon size={20} />
            </div>
            <h3>
              {hasActiveFilters
                ? 'No items match your search or filters'
                : config.emptyTitle}
            </h3>
            <p>
              {hasActiveFilters
                ? 'Try adjusting your keywords, tag, collection, or date range.'
                : config.emptyText}
            </p>
            <div style={{ marginTop: 18 }}>
              {hasActiveFilters ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearAllFilters}
                >
                  <X size={15} />
                  <span>Reset Filters</span>
                </button>
              ) : (
                mode !== 'archived' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openCreateModal()}
                  >
                    <Plus size={16} />
                    <span>Save Your First Item</span>
                  </button>
                )
              )}
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="results-count">
            Showing {filteredItems.length}{' '}
            {filteredItems.length === 1 ? 'item' : 'items'}
          </div>
          <div className="items-grid">
            {filteredItems.map((item) => (
              <ItemCard key={item.local_id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
