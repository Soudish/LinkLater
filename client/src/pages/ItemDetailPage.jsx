import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Calendar,
  ExternalLink,
  FolderKanban,
  Network,
  Pencil,
  Star,
  StickyNote,
  Tag,
  Trash2,
} from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';
import { formatSavedDate } from '../utils/urlUtils';
import TagSelector from '../components/TagSelector';
import CollectionSelector from '../components/CollectionSelector';
import {
  findRelatedItemsForItem,
  getStoredMinSimilarity,
} from '../services/connectionsService';

export default function ItemDetailPage() {
  const { id } = useParams();
  const decodedId = id ? decodeURIComponent(id) : '';
  const navigate = useNavigate();

  const {
    items,
    loading,
    itemTagsByItemId,
    itemCollectionsByItemId,
    openEditModal,
    toggleFavorite,
    toggleArchive,
    removeItem,
    updateItemTags,
    updateItemCollections,
  } = useLibrary();

  const [busy, setBusy] = useState(false);

  const item = items.find(
    (entry) =>
      entry.local_id === decodedId || String(entry.remote_id || '') === decodedId
  );

  const minThreshold = getStoredMinSimilarity();

  const relatedItems = useMemo(() => {
    if (!item) return [];
    return findRelatedItemsForItem(item, items, itemTagsByItemId, {
      minThreshold,
      limit: 6,
    });
  }, [item, items, itemTagsByItemId, minThreshold]);

  if (loading) {
    return (
      <div className="card loading-card">
        <span>Loading item details...</span>
      </div>
    );
  }

  if (!item) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Item Not Found</h1>
            <p className="page-subtitle">
              This saved item may have been deleted or belongs to another account.
            </p>
          </div>
        </div>
        <div className="card">
          <Link to="/saved" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Back to All Saved</span>
          </Link>
        </div>
      </div>
    );
  }

  const assignedTags = itemTagsByItemId.get(item.local_id) || [];
  const assignedCollections = itemCollectionsByItemId.get(item.local_id) || [];

  const handleToggleFavorite = async () => {
    if (busy) return;
    setBusy(true);
    await toggleFavorite(item);
    setBusy(false);
  };

  const handleToggleArchive = async () => {
    if (busy) return;
    setBusy(true);
    await toggleArchive(item);
    setBusy(false);
  };

  const handleDelete = async () => {
    if (busy) return;
    const confirmed = window.confirm(`Delete "${item.title}" permanently?`);
    if (!confirmed) return;
    setBusy(true);
    const res = await removeItem(item.local_id);
    setBusy(false);
    if (!res.error) {
      navigate('/saved');
    }
  };

  return (
    <div>
      <div className="detail-breadcrumb">
        <Link to="/saved" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Library</span>
        </Link>
      </div>

      <article className="card detail-card">
        <div className="detail-header">
          <div className="item-card-badges">
            <span className="badge badge-info">{item.source || 'Web'}</span>
            {item.is_favorite && <span className="badge badge-warning">Favorite</span>}
            {item.is_archived && <span className="badge badge-info">Archived</span>}
            {item.sync_status === 'pending' && (
              <span className="badge badge-warning">Pending sync</span>
            )}
          </div>

          <div className="detail-actions">
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <ExternalLink size={15} />
                <span>Open Original URL</span>
              </a>
            )}

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openEditModal(item)}
              disabled={busy}
            >
              <Pencil size={15} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleToggleFavorite}
              disabled={busy}
            >
              <Star
                size={15}
                fill={item.is_favorite ? 'currentColor' : 'none'}
              />
              <span>{item.is_favorite ? 'Unfavorite' : 'Favorite'}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleToggleArchive}
              disabled={busy}
            >
              {item.is_archived ? (
                <>
                  <ArchiveRestore size={15} />
                  <span>Restore</span>
                </>
              ) : (
                <>
                  <Archive size={15} />
                  <span>Archive</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={busy}
            >
              <Trash2 size={15} />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <h1 className="detail-title">{item.title}</h1>

        {item.url && (
          <div className="detail-url-box">
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              {item.url}
            </a>
          </div>
        )}

        <div className="detail-meta">
          <span>
            <Calendar size={14} />
            Saved {formatSavedDate(item.created_at)}
          </span>
          {item.updated_at && item.updated_at !== item.created_at && (
            <span>Updated {formatSavedDate(item.updated_at)}</span>
          )}
        </div>

        <div className="detail-sections">
          <section className="detail-section">
            <h2>Description</h2>
            <p className={item.description ? '' : 'muted-text'}>
              {item.description || 'No description added.'}
            </p>
          </section>

          <section className="detail-section detail-note-box">
            <h2>
              <StickyNote size={16} />
              <span>Personal Note</span>
            </h2>
            <p className={item.personal_note ? '' : 'muted-text'}>
              {item.personal_note ||
                'No personal note yet. Click Edit to add why you saved this item.'}
            </p>
          </section>

          <div className="detail-split">
            <section className="detail-section">
              <h2>
                <Tag size={15} />
                <span>Tags ({assignedTags.length})</span>
              </h2>
              <TagSelector
                selectedIds={assignedTags.map((t) => t.local_id)}
                onChange={(nextTagIds) => updateItemTags(item.local_id, nextTagIds)}
              />
            </section>

            <section className="detail-section">
              <h2>
                <FolderKanban size={15} />
                <span>Collections ({assignedCollections.length})</span>
              </h2>
              <CollectionSelector
                selectedIds={assignedCollections.map((c) => c.local_id)}
                onChange={(nextColIds) =>
                  updateItemCollections(item.local_id, nextColIds)
                }
              />
            </section>
          </div>

          <section className="detail-section">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <h2 style={{ margin: 0 }}>
                <Network size={15} />
                <span>Related Content ({relatedItems.length})</span>
              </h2>
              <Link to="/connections" className="item-detail-link">
                Open Connections →
              </Link>
            </div>

            {assignedTags.length === 0 ? (
              <p className="muted-text">
                Assign tags above to discover related items in your library.
              </p>
            ) : relatedItems.length === 0 ? (
              <p className="muted-text">
                No related items meet the 30% tag similarity threshold yet.
              </p>
            ) : (
              <div className="related-grid">
                {relatedItems.map((rel) => (
                  <div key={rel.item.local_id} className="related-card">
                    <div className="related-card-top">
                      <span className="badge badge-success">
                        {rel.similarityPercent} Match
                      </span>
                      <span className="badge badge-info">
                        {rel.item.source || 'Web'}
                      </span>
                    </div>

                    <Link
                      to={`/items/${encodeURIComponent(rel.item.local_id)}`}
                      className="item-card-title"
                    >
                      {rel.item.title}
                    </Link>

                    <div className="connection-reason">{rel.reason}</div>

                    <div className="item-card-taxonomies">
                      {rel.sharedTags.map((tag) => (
                        <span
                          key={tag.local_id}
                          className="mini-chip mini-chip-col"
                        >
                          <Tag size={11} />
                          <span>{tag.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </article>
    </div>
  );
}
