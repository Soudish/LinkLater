import { useState } from 'react';
import { Check, FolderKanban, Plus } from 'lucide-react';
import { useLibrary } from '../hooks/useLibrary';

export default function CollectionSelector({ selectedIds = [], onChange }) {
  const { collections, addCollection } = useLibrary();
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const selectedSet = new Set(selectedIds);

  const toggleCollection = (colLocalId) => {
    const next = new Set(selectedSet);
    if (next.has(colLocalId)) {
      next.delete(colLocalId);
    } else {
      next.add(colLocalId);
    }
    onChange([...next]);
  };

  const handleCreateCollection = async () => {
    const trimmed = newName.trim();
    if (!trimmed || creating) return;

    const existing = collections.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      if (!selectedSet.has(existing.local_id)) {
        onChange([...selectedSet, existing.local_id]);
      }
      setNewName('');
      setError(null);
      return;
    }

    setError(null);
    setCreating(true);
    const res = await addCollection({ name: trimmed, description: '' });
    setCreating(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.collection) {
      onChange([...selectedSet, res.collection.local_id]);
      setNewName('');
    }
  };

  return (
    <div className="selector-block">
      <div className="selector-inline-add">
        <input
          type="text"
          className="input"
          placeholder="New collection (e.g., Java Learning)..."
          maxLength={150}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCreateCollection();
            }
          }}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleCreateCollection}
          disabled={creating || !newName.trim()}
        >
          <Plus size={15} />
          <span>Create</span>
        </button>
      </div>

      {error && <div className="field-error">{error}</div>}

      {collections.length > 0 ? (
        <div className="chip-picker" role="group" aria-label="Select collections">
          {collections.map((col) => {
            const active = selectedSet.has(col.local_id);
            return (
              <button
                key={col.local_id}
                type="button"
                className={`chip-option ${active ? 'selected' : ''}`}
                onClick={() => toggleCollection(col.local_id)}
              >
                {active ? <Check size={13} /> : <FolderKanban size={13} />}
                <span>{col.name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="field-hint">
          No collections yet — create one above to group related items.
        </p>
      )}
    </div>
  );
}
