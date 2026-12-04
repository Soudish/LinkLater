import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FolderKanban, Plus, Trash2 } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { useLibrary } from '../hooks/useLibrary';

export default function CollectionDetailPage() {
  const { id } = useParams();
  const colLocalId = id ? decodeURIComponent(id) : '';
  const navigate = useNavigate();

  const {
    collections,
    items,
    collectionItemIdsByColId,
    assignItemToCollection,
    unassignItemFromCollection,
    removeCollection,
    openCreateModal,
  } = useLibrary();

  const [selectedAddItemId, setSelectedAddItemId] = useState('');
  const [busy, setBusy] = useState(false);

  const collection = collections.find(
    (c) => c.local_id === colLocalId || String(c.remote_id || '') === colLocalId
  );

  if (!collection) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Collection Not Found</h1>
            <p className="page-subtitle">
              This collection may have been deleted or belongs to another user.
            </p>
          </div>
        </div>
        <Link to="/collections" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Collections</span>
        </Link>
      </div>
    );
  }

  const memberIds =
    collectionItemIdsByColId.get(collection.local_id) || new Set();
  const memberItems = items.filter((item) => memberIds.has(item.local_id));
  const availableItems = items.filter(
    (item) => !item.is_archived && !memberIds.has(item.local_id)
  );

  const handleAddExistingItem = async (event) => {
    event.preventDefault();
    if (!selectedAddItemId || busy) return;
    setBusy(true);
    await assignItemToCollection(collection.local_id, selectedAddItemId);
    setSelectedAddItemId('');
    setBusy(false);
  };

  const handleRemoveItem = async (itemLocalId) => {
    await unassignItemFromCollection(collection.local_id, itemLocalId);
  };

  const handleDeleteCollection = async () => {
    const confirmed = window.confirm(
      `Delete collection "${collection.name}"? Saved items inside it will remain in your library.`
    );
    if (!confirmed) return;
    const res = await removeCollection(collection.local_id);
    if (!res.error) navigate('/collections');
  };

  return (
    <div>
      <div className="detail-breadcrumb">
        <Link to="/collections" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Collections</span>
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">{collection.name}</h1>
          <p className="page-subtitle">
            {collection.description ||
              `${memberItems.length} saved item(s) in this collection.`}
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              openCreateModal({ collectionIds: [collection.local_id] })
            }
          >
            <Plus size={16} />
            <span>Save Item Here</span>
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleDeleteCollection}
          >
            <Trash2 size={15} />
            <span>Delete Collection</span>
          </button>
        </div>
      </div>

      {availableItems.length > 0 && (
        <form
          onSubmit={handleAddExistingItem}
          className="card collection-add-bar"
          style={{ marginBottom: 20 }}
        >
          <select
            className="input"
            value={selectedAddItemId}
            onChange={(e) => setSelectedAddItemId(e.target.value)}
            aria-label="Choose an existing saved item to add"
          >
            <option value="">Add an existing saved item to this collection...</option>
            {availableItems.map((item) => (
              <option key={item.local_id} value={item.local_id}>
                {item.title} ({item.source || 'Web'})
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="btn btn-secondary"
            disabled={!selectedAddItemId || busy}
          >
            <Plus size={15} />
            <span>Add Item</span>
          </button>
        </form>
      )}

      {memberItems.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <FolderKanban size={20} />
            </div>
            <h3>No items in &ldquo;{collection.name}&rdquo; yet</h3>
            <p>
              Save new content directly into this collection or pick an existing
              item above.
            </p>
          </div>
        </div>
      ) : (
        <div className="items-grid">
          {memberItems.map((item) => (
            <ItemCard
              key={item.local_id}
              item={item}
              onRemoveFromCollection={handleRemoveItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}
