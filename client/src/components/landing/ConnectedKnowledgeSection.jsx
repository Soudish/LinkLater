import { useMemo, useState } from 'react';
import { Network, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { fadeUpVariant, LINQORA_EASE, VIEWPORT_ONCE } from './motionPresets';

const GRAPH_NODES = [
  {
    id: 'react',
    title: 'React tutorial',
    source: 'YouTube · 22 min',
    tags: ['react', 'javascript', 'frontend'],
    x: 24,
    y: 28,
  },
  {
    id: 'arch',
    title: 'Frontend architecture article',
    source: 'Engineering Blog',
    tags: ['frontend', 'architecture', 'react'],
    x: 74,
    y: 26,
  },
  {
    id: 'ui',
    title: 'UI design website',
    source: 'Design Reference',
    tags: ['ui-design', 'frontend'],
    x: 72,
    y: 74,
  },
  {
    id: 'js',
    title: 'JavaScript tutorial',
    source: 'Web Docs',
    tags: ['javascript', 'react'],
    x: 26,
    y: 74,
  },
];

function computeNodeSimilarity(nodeA, nodeB) {
  const shared = nodeA.tags.filter((tag) => nodeB.tags.includes(tag));
  const unionSize = new Set([...nodeA.tags, ...nodeB.tags]).size;
  const score = unionSize === 0 ? 0 : shared.length / unionSize;
  const pct = score * 100;
  return {
    shared,
    unionSize,
    score,
    percentLabel: Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`,
  };
}

export default function ConnectedKnowledgeSection() {
  const [activeId, setActiveId] = useState('react');

  const activeNode = useMemo(
    () => GRAPH_NODES.find((n) => n.id === activeId) || GRAPH_NODES[0],
    [activeId]
  );

  const edges = useMemo(() => {
    const list = [];
    for (let i = 0; i < GRAPH_NODES.length; i += 1) {
      for (let j = i + 1; j < GRAPH_NODES.length; j += 1) {
        const a = GRAPH_NODES[i];
        const b = GRAPH_NODES[j];
        const sim = computeNodeSimilarity(a, b);
        if (sim.shared.length > 0 && sim.score >= 0.25) {
          list.push({ a, b, ...sim });
        }
      }
    }
    return list;
  }, []);

  const relatedToActive = useMemo(() => {
    return GRAPH_NODES.filter((n) => n.id !== activeNode.id)
      .map((candidate) => ({
        node: candidate,
        ...computeNodeSimilarity(activeNode, candidate),
      }))
      .filter((entry) => entry.shared.length > 0 && entry.score >= 0.25)
      .sort((a, b) => b.score - a.score);
  }, [activeNode]);

  const connectedIds = useMemo(
    () => new Set(relatedToActive.map((r) => r.node.id)),
    [relatedToActive]
  );

  return (
    <section className="lq-section">
      <div className="lq-container">
        <motion.div
          className="lq-section-header"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <div className="lq-eyebrow">
            <Network size={13} />
            <span>Explainable Tag Connections</span>
          </div>
          <h2 className="lq-h2">
            Your saved content has connections. Discover them.
          </h2>
          <p className="lq-lead">
            Linqora helps you find relationships between the things you save, so
            your discoveries become easier to revisit.
          </p>
        </motion.div>

        <motion.div
          className="lq-graph-shell"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {/* Desktop Interactive Graph */}
          <div
            className="lq-graph-canvas"
            aria-label="Interactive tag similarity knowledge graph"
          >
            <svg
              className="lq-graph-svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {edges.map((edge) => {
                const isHighlighted =
                  edge.a.id === activeNode.id || edge.b.id === activeNode.id;
                return (
                  <motion.line
                    key={`${edge.a.id}-${edge.b.id}`}
                    x1={edge.a.x}
                    y1={edge.a.y}
                    x2={edge.b.x}
                    y2={edge.b.y}
                    stroke={
                      isHighlighted ? 'var(--lq-cyan)' : 'var(--lq-edge-muted)'
                    }
                    strokeWidth={isHighlighted ? '0.75' : '0.4'}
                    strokeDasharray={isHighlighted ? 'none' : '1.4 1.4'}
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 1 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.8, ease: LINQORA_EASE }}
                  />
                );
              })}
            </svg>

            {GRAPH_NODES.map((node) => {
              const isSelected = node.id === activeNode.id;
              const isConnected = connectedIds.has(node.id);
              const stateClass = isSelected
                ? 'selected'
                : isConnected
                  ? 'connected'
                  : 'dimmed';

              return (
                <motion.button
                  key={node.id}
                  type="button"
                  className={`lq-graph-node ${stateClass}`}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  onMouseEnter={() => setActiveId(node.id)}
                  onClick={() => setActiveId(node.id)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2, ease: LINQORA_EASE }}
                >
                  <div className="lq-graph-node-title">{node.title}</div>
                  <div className="lq-graph-node-type">{node.source}</div>
                  <div className="lq-tag-row" style={{ marginTop: 8 }}>
                    {node.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`lq-tag-pill ${
                          activeNode.tags.includes(tag) && (isSelected || isConnected)
                            ? 'active'
                            : ''
                        }`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Mobile Touch-Friendly Node Picker */}
          <div className="lq-graph-mobile-nodes" role="group" aria-label="Select a saved item">
            {GRAPH_NODES.map((node) => {
              const isSelected = node.id === activeNode.id;
              const isConnected = connectedIds.has(node.id);
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`lq-graph-node-mobile ${
                    isSelected ? 'selected' : isConnected ? 'connected' : ''
                  }`}
                  onClick={() => setActiveId(node.id)}
                >
                  <div className="lq-graph-node-title">{node.title}</div>
                  <div className="lq-graph-node-type">{node.source}</div>
                  <div className="lq-tag-row" style={{ marginTop: 8 }}>
                    {node.tags.map((tag) => (
                      <span key={tag} className="lq-tag-pill">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Related Content Preview Panel */}
          <aside className="lq-graph-preview" aria-live="polite">
            <div>
              <div className="lq-card-badge">
                <Tag size={12} />
                <span>Selected Item</span>
              </div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.12rem' }}>
                {activeNode.title}
              </h3>
              <p className="lq-mock-sub">
                Tags: {activeNode.tags.map((t) => `#${t}`).join(', ')}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="lq-dash-section-label" style={{ padding: 0 }}>
                Connected by Shared Tags (Jaccard Similarity)
              </div>

              {relatedToActive.map((rel) => (
                <motion.div
                  key={rel.node.id}
                  className="lq-graph-rel-card"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: LINQORA_EASE }}
                >
                  <div className="lq-graph-rel-top">
                    <strong style={{ fontSize: '0.88rem' }}>
                      {rel.node.title}
                    </strong>
                    <span className="lq-sim-badge">{rel.percentLabel}</span>
                  </div>
                  <p className="lq-mock-sub">
                    Shared {rel.shared.length} of {rel.unionSize} unique tags:{' '}
                    {rel.shared.map((t) => `#${t}`).join(', ')}
                  </p>
                </motion.div>
              ))}
            </div>
          </aside>
        </motion.div>
      </div>
    </section>
  );
}
