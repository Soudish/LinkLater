import { useRef, useState } from 'react';
import {
  Archive,
  Bookmark,
  FolderKanban,
  Search,
  Star,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { fadeUpVariant, LINQORA_EASE, VIEWPORT_ONCE } from './motionPresets';

const SIDEBAR_TABS = [
  { id: 'all', label: 'All Saves', count: 24, icon: Bookmark },
  { id: 'favorites', label: 'Favorites', count: 8, icon: Star },
  { id: 'collections', label: 'Collections', count: 5, icon: FolderKanban },
  { id: 'archived', label: 'Archived', count: 4, icon: Archive },
];

const MOCK_ITEMS = [
  {
    id: '1',
    tab: 'all',
    favorite: true,
    source: 'YouTube · 18:42',
    thumbLabel: 'Video Guide',
    thumbClass: 'lq-thumb-indigo',
    title: 'React Concurrent Rendering Deep Dive',
    note: 'Great breakdown of transitions and non-blocking UI updates.',
    tags: ['react', 'javascript'],
    collection: 'Frontend Craft',
  },
  {
    id: '2',
    tab: 'all',
    favorite: true,
    source: 'Article · 6 min read',
    thumbLabel: 'Architecture',
    thumbClass: 'lq-thumb-cyan',
    title: 'Frontend Architecture for Modular Apps',
    note: 'Keep domain services decoupled from React presentation components.',
    tags: ['react', 'architecture'],
    collection: 'Frontend Craft',
  },
  {
    id: '3',
    tab: 'all',
    favorite: false,
    source: 'Website · Reference',
    thumbLabel: 'UI Design',
    thumbClass: 'lq-thumb-slate',
    title: 'Dark Mode Elevation & Spacing Rules',
    note: 'Use subtle hairline borders instead of heavy shadows on navy surfaces.',
    tags: ['ui-design', 'css'],
    collection: 'Design Systems',
  },
  {
    id: '4',
    tab: 'archived',
    favorite: false,
    source: 'Blog · Tutorial',
    thumbLabel: 'JavaScript',
    thumbClass: 'lq-thumb-indigo',
    title: 'Async Iterators & Streams in JS',
    note: 'Useful pattern for processing large payloads incrementally.',
    tags: ['javascript', 'web'],
    collection: 'Core JS',
  },
];

export default function ProductRevealSection() {
  const [activeTab, setActiveTab] = useState('all');
  const frameRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'center center'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [0.55, 1]);

  const visibleItems = MOCK_ITEMS.filter((item) => {
    if (activeTab === 'favorites') return item.favorite;
    if (activeTab === 'archived') return item.tab === 'archived';
    if (activeTab === 'collections') return Boolean(item.collection);
    return item.tab !== 'archived';
  });

  return (
    <section id="features" className="lq-section">
      <div className="lq-container">
        <motion.div
          className="lq-section-header"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <h2 className="lq-h2">Meet your new home for discoveries.</h2>
          <p className="lq-lead">
            Linqora brings your saved content together, making it easier to
            organize, revisit and connect everything you find interesting.
          </p>
        </motion.div>

        <motion.div
          ref={frameRef}
          className="lq-dashboard-frame"
          style={shouldReduceMotion ? undefined : { scale, opacity }}
        >
          <div className="lq-window-bar">
            <div className="lq-window-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="lq-window-url">app.linqora.space / library</div>
            <div style={{ width: 42 }} />
          </div>

          <div className="lq-dash-body">
            <aside className="lq-dash-sidebar" aria-label="Mockup navigation">
              {SIDEBAR_TABS.map(({ id, label, count, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`lq-dash-nav-btn ${activeTab === id ? 'active' : ''}`}
                  onClick={() => setActiveTab(id)}
                >
                  <span className="lq-dash-nav-left">
                    <Icon size={15} />
                    <span>{label}</span>
                  </span>
                  <span className="lq-dash-count">{count}</span>
                </button>
              ))}

              <div className="lq-dash-collections-preview">
                <div className="lq-dash-section-label">Collections</div>
                <div className="lq-dash-col-item">
                  <span>Frontend Craft</span>
                  <span>14</span>
                </div>
                <div className="lq-dash-col-item">
                  <span>Design Systems</span>
                  <span>6</span>
                </div>
                <div className="lq-dash-col-item">
                  <span>Core JS</span>
                  <span>4</span>
                </div>
              </div>
            </aside>

            <div className="lq-dash-main">
              <div className="lq-dash-toolbar">
                <div className="lq-dash-search">
                  <Search size={14} />
                  <span>Search titles, personal notes, or tags...</span>
                </div>
                <span className="lq-tag-pill active">
                  {visibleItems.length} items shown
                </span>
              </div>

              <div className="lq-dash-cards">
                {visibleItems.map((item) => (
                  <motion.div
                    key={item.id}
                    className="lq-dash-item"
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2, ease: LINQORA_EASE }}
                  >
                    <div className={`lq-dash-thumb ${item.thumbClass}`}>
                      <span>{item.thumbLabel}</span>
                      <span>{item.source}</span>
                    </div>
                    <div>
                      <div className="lq-mock-title">{item.title}</div>
                      <p className="lq-mock-sub">{item.note}</p>
                    </div>
                    <div className="lq-tag-row" style={{ marginTop: 'auto' }}>
                      {item.tags.map((t) => (
                        <span key={t} className="lq-tag-pill">
                          #{t}
                        </span>
                      ))}
                      <span className="lq-tag-pill active">{item.collection}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
