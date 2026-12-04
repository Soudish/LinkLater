import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Star, X } from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';
import { detectSourceFromUrl, SOURCE_OPTIONS } from '../utils/urlUtils';
import TagSelector from './TagSelector';
import CollectionSelector from './CollectionSelector';

const EMPTY_FORM = {
  url: '',
  title: '',
  description: '',
  personal_note: '',
  source: 'Web',
  is_favorite: false,
};

export default function SaveItemModal() {
  const {
    modalState,
    closeModal,
    saveNewItem,
    editItem,
    itemTagsByItemId,
    itemCollectionsByItemId,
  } = useLibrary();
  const { open, mode, item, prefill } = modalState;

  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [selectedCollectionIds, setSelectedCollectionIds] = useState([]);
  const [sourceEdited, setSourceEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitting(false);

    if (mode === 'edit' && item) {
      setForm({
        url: item.url || '',
        title: item.title || '',
        description: item.description || '',
        personal_note: item.personal_note || '',
        source: item.source || 'Web',
        is_favorite: Boolean(item.is_favorite),
      });
      setSelectedTagIds(
        (itemTagsByItemId.get(item.local_id) || []).map((t) => t.local_id)
      );
      setSelectedCollectionIds(
        (itemCollectionsByItemId.get(item.local_id) || []).map((c) => c.local_id)
      );
      setSourceEdited(true);
    } else {
      const initialUrl = prefill?.url || '';
      setForm({
        url: initialUrl,
        title: prefill?.title || '',
        description: prefill?.description || '',
        personal_note: prefill?.personal_note || '',
        source: prefill?.source || detectSourceFromUrl(initialUrl),
        is_favorite: Boolean(prefill?.is_favorite),
      });
      setSelectedTagIds(prefill?.tagIds || []);
      setSelectedCollectionIds(prefill?.collectionIds || []);
      setSourceEdited(Boolean(prefill?.source));
    }
  }, [open, mode, item, prefill, itemTagsByItemId, itemCollectionsByItemId]);

  if (!open) return null;

  const handleUrlChange = (value) => {
    setForm((prev) => ({
      ...prev,
      url: value,
      source: sourceEdited ? prev.source : detectSourceFromUrl(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setSubmitting(true);

    const options = {
      tagIds: selectedTagIds,
      collectionIds: selectedCollectionIds,
    };

    const result =
      mode === 'edit' && item
        ? await editItem(item.local_id, form, options)
        : await saveNewItem(form, options);

    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    closeModal();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) closeModal();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="save-modal-title" className="modal-title">
              {mode === 'edit' ? 'Edit Saved Content' : 'Save Content to LinkLater'}
            </h2>
            <p className="modal-subtitle">
              Save a URL or snippet with personal notes, tags, and collections.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={closeModal}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="item-url">URL (optional for text snippets)</label>
            <input
              id="item-url"
              type="text"
              className="input"
              placeholder="https://youtube.com/watch?v=... or leave empty for a note"
              value={form.url}
              onChange={(e) => handleUrlChange(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="item-title">Title *</label>
              <input
                id="item-title"
                type="text"
                className="input"
                placeholder="e.g., Java Multithreading Tutorial"
                maxLength={500}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="item-source">Source / Platform</label>
              <select
                id="item-source"
                className="input"
                value={form.source}
                onChange={(e) => {
                  setSourceEdited(true);
                  setForm((p) => ({ ...p, source: e.target.value }));
                }}
              >
                {SOURCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="item-description">Description / Summary</label>
            <textarea
              id="item-description"
              className="input textarea"
              rows={2}
              placeholder="Brief summary or context of the content..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="item-note">Personal Note (Why I saved this)</label>
            <textarea
              id="item-note"
              className="input textarea"
              rows={2}
              placeholder="Key takeaways, reminders, or why this connects to your learning..."
              value={form.personal_note}
              onChange={(e) =>
                setForm((p) => ({ ...p, personal_note: e.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label>Tags</label>
            <TagSelector
              selectedIds={selectedTagIds}
              onChange={setSelectedTagIds}
            />
          </div>

          <div className="form-group">
            <label>Collections</label>
            <CollectionSelector
              selectedIds={selectedCollectionIds}
              onChange={setSelectedCollectionIds}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.is_favorite}
              onChange={(e) =>
                setForm((p) => ({ ...p, is_favorite: e.target.checked }))
              }
            />
            <Star size={15} />
            <span>Mark as favorite</span>
          </label>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeModal}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Saving...</span>
                </>
              ) : mode === 'edit' ? (
                <span>Save Changes</span>
              ) : (
                <span>Save Content</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
