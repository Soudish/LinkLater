import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Share2,
  Star,
} from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';
import {
  detectSourceFromUrl,
  extractUrlFromText,
  getHostname,
  SOURCE_OPTIONS,
  validateOptionalUrl,
} from '../utils/urlUtils';
import TagSelector from '../components/TagSelector';
import CollectionSelector from '../components/CollectionSelector';

export default function SharePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { items, saveNewItem } = useLibrary();

  const initialData = useMemo(() => {
    const rawUrlParam = (searchParams.get('url') || '').trim();
    const rawTitleParam = (searchParams.get('title') || '').trim();
    const rawTextParam = (searchParams.get('text') || '').trim();
    const rawSourceParam = (searchParams.get('source') || '').trim();

    let resolvedUrl = rawUrlParam;
    let resolvedNote = rawTextParam;

    if (!resolvedUrl && rawTextParam) {
      const { extractedUrl, remainingText } = extractUrlFromText(rawTextParam);
      if (extractedUrl) {
        resolvedUrl = extractedUrl;
        resolvedNote = remainingText;
      }
    }

    const urlValidation = validateOptionalUrl(resolvedUrl);
    const validUrl = urlValidation.valid ? urlValidation.normalizedUrl : resolvedUrl;

    const fallbackTitle = validUrl
      ? `Saved from ${getHostname(validUrl) || 'Web'}`
      : resolvedNote
        ? resolvedNote.slice(0, 72)
        : '';

    return {
      url: validUrl,
      invalidInitialUrlError:
        resolvedUrl && !urlValidation.valid ? urlValidation.error : null,
      title: rawTitleParam || fallbackTitle,
      description: '',
      personal_note: resolvedNote,
      source:
        rawSourceParam && SOURCE_OPTIONS.includes(rawSourceParam)
          ? rawSourceParam
          : detectSourceFromUrl(validUrl),
    };
  }, [searchParams]);

  const [form, setForm] = useState({
    url: initialData.url,
    title: initialData.title,
    description: initialData.description,
    personal_note: initialData.personal_note,
    source: initialData.source,
    is_favorite: false,
  });
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [selectedCollectionIds, setSelectedCollectionIds] = useState([]);
  const [sourceEdited, setSourceEdited] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(initialData.invalidInitialUrlError);

  useEffect(() => {
    setForm({
      url: initialData.url,
      title: initialData.title,
      description: initialData.description,
      personal_note: initialData.personal_note,
      source: initialData.source,
      is_favorite: false,
    });
    setError(initialData.invalidInitialUrlError);
    setSourceEdited(false);
  }, [initialData]);

  const duplicateItem = useMemo(() => {
    const urlCheck = validateOptionalUrl(form.url);
    if (!urlCheck.valid || !urlCheck.normalizedUrl) return null;
    const target = urlCheck.normalizedUrl.toLowerCase();
    return (
      items.find((item) => (item.url || '').toLowerCase() === target) || null
    );
  }, [form.url, items]);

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

    const res = await saveNewItem(form, {
      tagIds: selectedTagIds,
      collectionIds: selectedCollectionIds,
    });

    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.item) {
      navigate(`/items/${encodeURIComponent(res.item.local_id)}`, {
        replace: true,
      });
    } else {
      navigate('/saved', { replace: true });
    }
  };

  return (
    <div>
      <div className="detail-breadcrumb">
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Share2
              size={22}
              style={{ verticalAlign: '-3px', marginRight: 8, color: '#60a5fa' }}
            />
            Save Shared Content
          </h1>
          <p className="page-subtitle">
            Review captured details, add personal notes, and organize with tags or
            collections before saving.
          </p>
        </div>
      </div>

      <section className="card share-card">
        {duplicateItem && (
          <div className="alert alert-warning" role="status">
            <AlertCircle size={18} />
            <div>
              <strong>Already saved:</strong> This link is already in your library
              as{' '}
              <Link
                to={`/items/${encodeURIComponent(duplicateItem.local_id)}`}
                className="item-detail-link"
              >
                {duplicateItem.title}
              </Link>
              .
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="share-url">URL (optional for text notes)</label>
            <input
              id="share-url"
              type="text"
              className="input"
              placeholder="https://example.com/..."
              value={form.url}
              onChange={(e) => handleUrlChange(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="share-title">Title *</label>
              <input
                id="share-title"
                type="text"
                className="input"
                maxLength={500}
                placeholder="Give this content a clear title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="share-source">Source / Platform</label>
              <select
                id="share-source"
                className="input"
                value={form.source}
                onChange={(e) => {
                  setSourceEdited(true);
                  setForm((prev) => ({ ...prev, source: e.target.value }));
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
            <label htmlFor="share-desc">Description</label>
            <textarea
              id="share-desc"
              className="input textarea"
              rows={2}
              placeholder="Optional summary..."
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="share-note">Personal Note</label>
            <textarea
              id="share-note"
              className="input textarea"
              rows={3}
              placeholder="Why did you save this? Add context or highlighted text..."
              value={form.personal_note}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, personal_note: e.target.value }))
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
                setForm((prev) => ({ ...prev, is_favorite: e.target.checked }))
              }
            />
            <Star size={15} />
            <span>Mark as favorite</span>
          </label>

          <div className="modal-footer">
            <Link to="/saved" className="btn btn-secondary">
              Cancel
            </Link>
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
              ) : (
                <span>Save to LinkLater</span>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
