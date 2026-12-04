import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  FolderKanban,
  Pencil,
  Plus,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';

export default function CollectionsPage() {
  const {
    collections,
    tags,
    collectionItemIdsByColId,
    tagUsageCount,
    addCollection,
    editCollection,
    removeCollection,
    addTag,
    editTag,
    removeTag,
  } = useLibrary();

  // Collection form state
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [editingColId, setEditingColId] = useState(null);
  const [colBusy, setColBusy] = useState(false);
  const [colError, setColError] = useState(null);

  // Tag manager state
  const [newTagName, setNewTagName] = useState('');
  const [editingTagId, setEditingTagId] = useState(null);
  const [editingTagName, setEditingTagName] = useState('');
  const [tagBusy, setTagBusy] = useState(false);
  const [tagError, setTagError] = useState(null);

  const resetColForm = () => {
    setColName('');
    setColDesc('');
    setEditingColId(null);
    setColError(null);
  };

  const handleCollectionSubmit = async (event) => {
    event.preventDefault();
    if (colBusy) return;
    setColError(null);
    setColBusy(true);

    const res = editingColId
      ? await editCollection(editingColId, { name: colName, description: colDesc })
      : await addCollection({ name: colName, description: colDesc });

    setColBusy(false);

    if (res.error) {
      setColError(res.error);
      return;
    }

    resetColForm();
  };

  const handleStartEditCol = (col) => {
    setEditingColId(col.local_id);
    setColName(col.name);
    setColDesc(col.description || '');
    setColError(null);
  };

  const handleDeleteCol = async (col) => {
    const confirmed = window.confirm(
      `Delete collection "${col.name}"? Saved items inside it will NOT be deleted.`
    );
    if (!confirmed) return;
    const res = await removeCollection(col.local_id);
    if (res.error) setColError(res.error);
    if (editingColId === col.local_id) resetColForm();
  };

  const handleCreateTag = async (event) => {
    event.preventDefault();
    if (tagBusy || !newTagName.trim()) return;
    setTagError(null);
    setTagBusy(true);
    const res = await addTag(newTagName);
    setTagBusy(false);
    if (res.error) {
      setTagError(res.error);
      return;
    }
    setNewTagName('');
  };

  const handleSaveRenameTag = async (tagLocalId) => {
    if (tagBusy) return;
    setTagError(null);
    setTagBusy(true);
    const res = await editTag(tagLocalId, editingTagName);
    setTagBusy(false);
    if (res.error) {
      setTagError(res.error);
      return;
    }
    setEditingTagId(null);
    setEditingTagName('');
  };

  const handleDeleteTag = async (tag) => {
    const confirmed = window.confirm(
      `Delete tag "${tag.name}"? It will be removed from all saved items.`
    );
    if (!confirmed) return;
    const res = await removeTag(tag.local_id);
    if (res.error) setTagError(res.error);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Collections &amp; Tags</h1>
          <p className="page-subtitle">
            Organize saved content into topic collections and manage reusable tags.
          </p>
        </div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 24 }}>
        {/* Create / Edit Collection */}
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">
              {editingColId ? 'Edit Collection' : 'Create Collection'}
            </h2>
            {editingColId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetColForm}
              >
                Cancel Edit
              </button>
            )}
          </div>

          {colError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{colError}</span>
            </div>
          )}

          <form onSubmit={handleCollectionSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="col-name">Collection Name *</label>
              <input
                id="col-name"
                type="text"
                className="input"
                maxLength={150}
                placeholder="e.g., Java Learning, Web Development"
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="col-desc">Description</label>
              <textarea
                id="col-desc"
                className="input textarea"
                rows={2}
                placeholder="Optional summary of what belongs in this collection..."
                value={colDesc}
                onChange={(e) => setColDesc(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={colBusy}>
                <Plus size={16} />
                <span>
                  {colBusy
                    ? 'Saving...'
                    : editingColId
                      ? 'Save Collection'
                      : 'Create Collection'}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* Manage Tags */}
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Tags ({tags.length})</h2>
          </div>

          {tagError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{tagError}</span>
            </div>
          )}

          <form
            onSubmit={handleCreateTag}
            className="selector-inline-add"
            style={{ marginBottom: 14 }}
          >
            <input
              type="text"
              className="input"
              maxLength={100}
              placeholder="New tag name (e.g., Threads, React)..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={tagBusy || !newTagName.trim()}
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
          </form>

          {tags.length === 0 ? (
            <p className="muted-text">
              No tags created yet. Add tags to categorize items and unlock Knowledge
              Connections.
            </p>
          ) : (
            <div className="tag-manager-list">
              {tags.map((tag) => {
                const count = tagUsageCount.get(tag.local_id) || 0;
                const isEditing = editingTagId === tag.local_id;

                return (
                  <div key={tag.local_id} className="tag-manager-row">
                    {isEditing ? (
                      <div className="tag-edit-inline">
                        <input
                          type="text"
                          className="input"
                          maxLength={100}
                          value={editingTagName}
                          onChange={(e) => setEditingTagName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveRenameTag(tag.local_id);
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="icon-btn-sm"
                          onClick={() => handleSaveRenameTag(tag.local_id)}
                          aria-label="Save tag name"
                        >
                          <Check size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn-sm"
                          onClick={() => setEditingTagId(null)}
                          aria-label="Cancel rename"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Link
                          to={`/saved?tag=${encodeURIComponent(tag.local_id)}`}
                          className="tag-row-link"
                        >
                          <Tag size={14} />
                          <span>{tag.name}</span>
                          <span className="badge badge-info">{count}</span>
                        </Link>
                        <div className="item-card-actions">
                          <button
                            type="button"
                            className="icon-btn-sm"
                            onClick={() => {
                              setEditingTagId(tag.local_id);
                              setEditingTagName(tag.name);
                              setTagError(null);
                            }}
                            title="Rename tag"
                            aria-label="Rename tag"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn-sm danger"
                            onClick={() => handleDeleteTag(tag)}
                            title="Delete tag"
                            aria-label="Delete tag"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Collections Grid */}
      <section>
        <div className="card-header">
          <h2 className="card-title">Your Collections ({collections.length})</h2>
        </div>

        {collections.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">
                <FolderKanban size={20} />
              </div>
              <h3>No collections yet</h3>
              <p>
                Create collections like &ldquo;Java Learning&rdquo;, &ldquo;Web
                Development&rdquo;, or &ldquo;Project Ideas&rdquo; above.
              </p>
            </div>
          </div>
        ) : (
          <div className="items-grid">
            {collections.map((col) => {
              const count = collectionItemIdsByColId.get(col.local_id)?.size || 0;
              return (
                <article key={col.local_id} className="item-card">
                  <div className="item-card-top">
                    <span className="badge badge-info">
                      <FolderKanban size={12} />
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>

                    <div className="item-card-actions">
                      <button
                        type="button"
                        className="icon-btn-sm"
                        onClick={() => handleStartEditCol(col)}
                        title="Edit collection"
                        aria-label="Edit collection"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn-sm danger"
                        onClick={() => handleDeleteCol(col)}
                        title="Delete collection"
                        aria-label="Delete collection"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <Link
                    to={`/collections/${encodeURIComponent(col.local_id)}`}
                    className="item-card-title"
                  >
                    {col.name}
                  </Link>

                  <p className="item-card-desc">
                    {col.description || 'No description provided.'}
                  </p>

                  <div className="item-card-footer">
                    <span className="muted-text">Collection</span>
                    <Link
                      to={`/collections/${encodeURIComponent(col.local_id)}`}
                      className="item-detail-link"
                    >
                      Open collection →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
