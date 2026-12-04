import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bookmark,
  ExternalLink,
  Network,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLibrary } from '../hooks/useLibrary';
import {
  buildAllKnowledgeConnections,
  findRelatedItemsForItem,
  getStoredMinSimilarity,
  setStoredMinSimilarity,
} from '../services/connectionsService';

export default function ConnectionsPage() {
  const { user } = useAuth();
  const { items, itemTagsByItemId, loading } = useLibrary();

  const [thresholdPct, setThresholdPct] = useState(() =>
    Math.round(getStoredMinSimilarity() * 100)
  );
  const [focusItemId, setFocusItemId] = useState('');

  const updateThresholdPct = (nextPct) => {
    setThresholdPct(nextPct);
    setStoredMinSimilarity(nextPct / 100);
  };

  const minThreshold = thresholdPct / 100;

  const activeItems = useMemo(
    () => items.filter((item) => !item.is_archived),
    [items]
  );

  const taggedItems = useMemo(
    () =>
      activeItems.filter(
        (item) => (itemTagsByItemId.get(item.local_id) || []).length > 0
      ),
    [activeItems, itemTagsByItemId]
  );

  const focusItem = useMemo(
    () => taggedItems.find((item) => item.local_id === focusItemId) || null,
    [taggedItems, focusItemId]
  );

  const allPairs = useMemo(
    () =>
      buildAllKnowledgeConnections(activeItems, itemTagsByItemId, {
        userId: user?.id,
        minThreshold,
      }),
    [activeItems, itemTagsByItemId, user?.id, minThreshold]
  );

  const focusedRelated = useMemo(() => {
    if (!focusItem) return [];
    return findRelatedItemsForItem(focusItem, activeItems, itemTagsByItemId, {
      minThreshold,
      limit: 50,
    });
  }, [focusItem, activeItems, itemTagsByItemId, minThreshold]);

  const connectedItemCount = useMemo(() => {
    const ids = new Set();
    for (const pair of allPairs) {
      ids.add(pair.itemA.local_id);
      ids.add(pair.itemB.local_id);
    }
    return ids.size;
  }, [allPairs]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Knowledge Connections</h1>
          <p className="page-subtitle">
            Explainable relationships across your saved content powered by
            tag-based Jaccard similarity.
          </p>
        </div>
        <span className="badge badge-info">
          <Network size={13} />
          Min Similarity: {thresholdPct}%
        </span>
      </div>

      {/* Controls & Summary */}
      <section className="card filter-panel" aria-label="Connection controls">
        <div className="connections-controls-grid">
          <div className="form-group">
            <label htmlFor="threshold-slider" className="threshold-label">
              <span>
                <SlidersHorizontal
                  size={14}
                  style={{ verticalAlign: '-2px', marginRight: 6 }}
                />
                Minimum Similarity Threshold: <strong>{thresholdPct}%</strong>
              </span>
              {thresholdPct !== 30 && (
                <button
                  type="button"
                  className="text-btn-link"
                  onClick={() => updateThresholdPct(30)}
                >
                  Reset to 30%
                </button>
              )}
            </label>
            <input
              id="threshold-slider"
              type="range"
              min={10}
              max={100}
              step={5}
              value={thresholdPct}
              onChange={(e) => updateThresholdPct(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div className="form-group">
            <label htmlFor="focus-item-select">Focus on Specific Item</label>
            <select
              id="focus-item-select"
              className="input"
              value={focusItemId}
              onChange={(e) => setFocusItemId(e.target.value)}
            >
              <option value="">All Connected Pairs ({allPairs.length})</option>
              {taggedItems.map((item) => (
                <option key={item.local_id} value={item.local_id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="connections-stats-strip">
          <span>
            <strong>{taggedItems.length}</strong> tagged active items
          </span>
          <span>•</span>
          <span>
            <strong>{connectedItemCount}</strong> connected items
          </span>
          <span>•</span>
          <span>
            <strong>{allPairs.length}</strong> connections at &ge; {thresholdPct}%
          </span>
        </div>
      </section>

      {loading ? (
        <div className="card loading-card">
          <span>Analyzing tag connections...</span>
        </div>
      ) : taggedItems.length < 2 ? (
        <section className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Sparkles size={20} />
            </div>
            <h3>Add tags to at least 2 saved items to discover connections</h3>
            <p>
              LinkLater connects ideas transparently by comparing shared tags with
              Jaccard similarity (<code>shared tags / total unique tags</code>).
              Items without tags are safely skipped.
            </p>
            <div className="empty-state-actions">
              <Link to="/saved" className="btn btn-primary">
                <Bookmark size={16} />
                <span>Go to All Saved</span>
              </Link>
              <Link to="/collections" className="btn btn-secondary">
                <Tag size={16} />
                <span>Manage Tags</span>
              </Link>
            </div>
          </div>
        </section>
      ) : focusItem ? (
        <div>
          <div className="card focus-banner" style={{ marginBottom: 18 }}>
            <div className="focus-banner-top">
              <div>
                <div className="muted-text">Showing connections for</div>
                <Link
                  to={`/items/${encodeURIComponent(focusItem.local_id)}`}
                  className="item-card-title"
                >
                  {focusItem.title}
                </Link>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setFocusItemId('')}
              >
                Show All Pairs
              </button>
            </div>
            <div className="item-card-taxonomies" style={{ marginTop: 10 }}>
              {(itemTagsByItemId.get(focusItem.local_id) || []).map((tag) => (
                <span key={tag.local_id} className="mini-chip mini-chip-tag">
                  <Tag size={11} />
                  <span>{tag.name}</span>
                </span>
              ))}
            </div>
          </div>

          {focusedRelated.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Network size={20} />
                </div>
                <h3>No related items above {thresholdPct}% similarity</h3>
                <p>
                  Try lowering the similarity threshold or assigning more shared
                  tags to &ldquo;{focusItem.title}&rdquo;.
                </p>
                {thresholdPct > 10 && (
                  <div style={{ marginTop: 16 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => updateThresholdPct(10)}
                    >
                      Lower Threshold to 10%
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="connections-list">
              {focusedRelated.map((rel) => (
                <article key={rel.item.local_id} className="card connection-card">
                  <div className="connection-card-header">
                    <span className="badge badge-success">
                      {rel.similarityPercent} Similarity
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

                  <p className="connection-reason">{rel.reason}</p>

                  <div className="item-card-taxonomies">
                    {rel.sharedTags.map((tag) => (
                      <span
                        key={tag.local_id}
                        className="mini-chip mini-chip-col"
                        title="Shared tag"
                      >
                        <Tag size={11} />
                        <span>{tag.name}</span>
                      </span>
                    ))}
                  </div>

                  <div className="item-card-footer">
                    <Link
                      to={`/items/${encodeURIComponent(rel.item.local_id)}`}
                      className="item-detail-link"
                    >
                      Open item details →
                    </Link>
                    {rel.item.url && (
                      <a
                        href={rel.item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="item-card-url"
                      >
                        <span>Original URL</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : allPairs.length === 0 ? (
        <section className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Network size={20} />
            </div>
            <h3>No knowledge connections found at &ge; {thresholdPct}%</h3>
            <p>
              None of your tagged items share enough tags to meet the{' '}
              {thresholdPct}% threshold yet. Try lowering the threshold or adding
              common tags across related resources.
            </p>
            {thresholdPct > 10 && (
              <div style={{ marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setThresholdPct(10)}
                >
                  Lower Threshold to 10%
                </button>
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="connections-list">
          {allPairs.map((pair) => (
            <article key={pair.id} className="card connection-pair-card">
              <div className="connection-pair-top">
                <span className="badge badge-success">
                  {pair.similarityPercent} Similarity
                </span>
                <span className="connection-reason">{pair.reason}</span>
              </div>

              <div className="connection-pair-nodes">
                <div className="connection-node">
                  <span className="badge badge-info">
                    {pair.itemA.source || 'Web'}
                  </span>
                  <Link
                    to={`/items/${encodeURIComponent(pair.itemA.local_id)}`}
                    className="item-card-title"
                  >
                    {pair.itemA.title}
                  </Link>
                  <div className="item-card-taxonomies">
                    {(itemTagsByItemId.get(pair.itemA.local_id) || []).map((t) => (
                      <span key={t.local_id} className="mini-chip mini-chip-tag">
                        #{t.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="connection-bridge" aria-hidden="true">
                  <ArrowLeftRight size={18} />
                </div>

                <div className="connection-node">
                  <span className="badge badge-info">
                    {pair.itemB.source || 'Web'}
                  </span>
                  <Link
                    to={`/items/${encodeURIComponent(pair.itemB.local_id)}`}
                    className="item-card-title"
                  >
                    {pair.itemB.title}
                  </Link>
                  <div className="item-card-taxonomies">
                    {(itemTagsByItemId.get(pair.itemB.local_id) || []).map((t) => (
                      <span key={t.local_id} className="mini-chip mini-chip-tag">
                        #{t.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="connection-shared-row">
                <span className="muted-text">Shared tags:</span>
                {pair.sharedTags.map((tag) => (
                  <Link
                    key={tag.local_id}
                    to={`/saved?tag=${encodeURIComponent(tag.local_id)}`}
                    className="mini-chip mini-chip-col"
                  >
                    <Tag size={11} />
                    <span>{tag.name}</span>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
