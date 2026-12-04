import { useState } from 'react';
import { Check, Plus, Tag } from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';

export default function TagSelector({ selectedIds = [], onChange }) {
  const { tags, addTag } = useLibrary();
  const [newTagName, setNewTagName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const selectedSet = new Set(selectedIds);

  const toggleTag = (tagLocalId) => {
    const next = new Set(selectedSet);
    if (next.has(tagLocalId)) {
      next.delete(tagLocalId);
    } else {
      next.add(tagLocalId);
    }
    onChange([...next]);
  };

  const handleCreateTag = async () => {
    const trimmed = newTagName.trim();
    if (!trimmed || creating) return;

    const existing = tags.find(
      (t) => t.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      if (!selectedSet.has(existing.local_id)) {
        onChange([...selectedSet, existing.local_id]);
      }
      setNewTagName('');
      setError(null);
      return;
    }

    setError(null);
    setCreating(true);
    const res = await addTag(trimmed);
    setCreating(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.tag) {
      onChange([...selectedSet, res.tag.local_id]);
      setNewTagName('');
    }
  };

  return (
    <div className="selector-block">
      <div className="selector-inline-add">
        <input
          type="text"
          className="input"
          placeholder="Add or create tag (e.g., Java, Threads)..."
          maxLength={100}
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCreateTag();
            }
          }}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleCreateTag}
          disabled={creating || !newTagName.trim()}
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </div>

      {error && <div className="field-error">{error}</div>}

      {tags.length > 0 ? (
        <div className="chip-picker" role="group" aria-label="Select tags">
          {tags.map((tag) => {
            const active = selectedSet.has(tag.local_id);
            return (
              <button
                key={tag.local_id}
                type="button"
                className={`chip-option ${active ? 'selected' : ''}`}
                onClick={() => toggleTag(tag.local_id)}
              >
                {active ? <Check size={13} /> : <Tag size={13} />}
                <span>{tag.name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="field-hint">
          No tags yet — type a tag name above and press Add.
        </p>
      )}
    </div>
  );
}
