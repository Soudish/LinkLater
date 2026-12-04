import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  Clock,
  ExternalLink,
  FolderKanban,
  Pencil,
  Star,
  StickyNote,
  Tag,
  Trash2,
} from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';
import { formatSavedDate, getHostname } from '../utils/urlUtils';

export default function ItemCard({ item, onRemoveFromCollection = null }) {
  const {
    openEditModal,
    toggleFavorite,
    toggleArchive,
    removeItem,
    itemTagsByItemId,
    itemCollectionsByItemId,
  } = useLibrary();
  const [busy, setBusy] = useState(false);

  const itemTags = itemTagsByItemId.get(item.local_id) || [];
  const itemCols = itemCollectionsByItemId.get(item.local_id) || [];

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
    await removeItem(item.local_id);
    setBusy(false);
  };

  return (
    <article className="item-card">
      <div className="item-card-top">
        <div className="item-card-badges">
          <span className="badge badge-info">{item.source || 'Web'}</span>
          {item.sync_status === 'pending' && (
            <span className="badge badge-warning">Pending sync</span>
          )}
        </div>

        <div className="item-card-actions">
          <button
            type="button"
            className={`icon-btn-sm ${item.is_favorite ? 'active-star' : ''}`}
            onClick={handleToggleFavorite}
            disabled={busy}
            title={item.is_favorite ? 'Remove from favorites' : 'Mark as favorite'}
            aria-label={item.is_favorite ? 'Remove from favorites' : 'Mark as favorite'}
          >
            <Star size={15} fill={item.is_favorite ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            className="icon-btn-sm"
            onClick={() => openEditModal(item)}
            disabled={busy}
            title="Edit item"
            aria-label="Edit item"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            className="icon-btn-sm"
            onClick={handleToggleArchive}
            disabled={busy}
            title={item.is_archived ? 'Restore from archive' : 'Archive item'}
            aria-label={item.is_archived ? 'Restore from archive' : 'Archive item'}
          >
            {item.is_archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
          </button>

          <button
            type="button"
            className="icon-btn-sm danger"
            onClick={handleDelete}
            disabled={busy}
            title="Delete item"
            aria-label="Delete item"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <Link to={`/items/${encodeURIComponent(item.local_id)}`} className="item-card-title">
        {item.title}
      </Link>

      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="item-card-url"
        >
          <span>{getHostname(item.url)}</span>
          <ExternalLink size={12} />
        </a>
      )}

      {item.description && (
        <p className="item-card-desc">{item.description}</p>
      )}

      {item.personal_note && (
        <div className="item-card-note">
          <StickyNote size={14} />
          <span>{item.personal_note}</span>
        </div>
      )}

      {(itemTags.length > 0 || itemCols.length > 0) && (
        <div className="item-card-taxonomies">
          {itemTags.map((tag) => (
            <Link
              key={tag.local_id}
              to={`/saved?tag=${encodeURIComponent(tag.local_id)}`}
              className="mini-chip mini-chip-tag"
            >
              <Tag size={11} />
              <span>{tag.name}</span>
            </Link>
          ))}
          {itemCols.map((col) => (
            <Link
              key={col.local_id}
              to={`/collections/${encodeURIComponent(col.local_id)}`}
              className="mini-chip mini-chip-col"
            >
              <FolderKanban size={11} />
              <span>{col.name}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="item-card-footer">
        <span className="item-date">
          <Clock size={13} />
          {formatSavedDate(item.created_at)}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {onRemoveFromCollection && (
            <button
              type="button"
              className="text-btn-danger"
              onClick={() => onRemoveFromCollection(item.local_id)}
            >
              Remove from collection
            </button>
          )}
          <Link
            to={`/items/${encodeURIComponent(item.local_id)}`}
            className="item-detail-link"
          >
            View details →
          </Link>
        </div>
      </div>
    </article>
  );
}
