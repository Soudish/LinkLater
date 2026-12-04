import { Check, FolderKanban, Link2, Network, Star, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import {
  fadeUpVariant,
  slideInLeftVariant,
  slideInRightVariant,
  VIEWPORT_ONCE,
} from './motionPresets';

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="lq-section lq-section-alt">
      <div className="lq-container">
        <motion.div
          className="lq-section-header"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <h2 className="lq-h2">From discovery to connection.</h2>
          <p className="lq-lead">
            A calm three-step workflow designed to turn scattered links into an
            organized, connected personal library.
          </p>
        </motion.div>

        <div className="lq-steps-stack">
          {/* Step 01 — Capture */}
          <div className="lq-step-row">
            <motion.div
              className="lq-step-copy"
              variants={slideInLeftVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <div className="lq-step-num">01 — CAPTURE</div>
              <h3>Save from websites, videos, and shared links</h3>
              <p>
                Save websites, YouTube videos, articles and other shareable
                content. Edit the title and capture why you saved it before it gets
                lost in another tab.
              </p>
              <ul className="lq-step-points">
                <li>
                  <Check size={16} color="#35C8E8" />
                  <span>Auto-detects source platforms like YouTube and GitHub</span>
                </li>
                <li>
                  <Check size={16} color="#35C8E8" />
                  <span>Works with URLs or standalone personal notes</span>
                </li>
              </ul>
            </motion.div>

            <motion.div
              className="lq-step-visual lq-step-mockup"
              variants={slideInRightVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <div className="lq-card-badge">
                <Link2 size={12} />
                <span>Quick Save</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    background: '#080B14',
                    border: '1px solid rgba(255,255,255,0.08)',
                    fontSize: '0.82rem',
                    color: '#7ee4f8',
                  }}
                >
                  https://youtube.com/watch?v=react-architecture
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    background: '#080B14',
                    border: '1px solid rgba(255,255,255,0.08)',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                  }}
                >
                  React Architecture &amp; State Boundaries
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    background: '#080B14',
                    border: '1px solid rgba(255,255,255,0.08)',
                    fontSize: '0.8rem',
                    color: '#929BB0',
                  }}
                >
                  Note: Watch 12:30 section on separating domain services from UI.
                </div>
              </div>
            </motion.div>
          </div>

          {/* Step 02 — Organize */}
          <div className="lq-step-row reverse">
            <motion.div
              className="lq-step-copy"
              variants={slideInRightVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <div className="lq-step-num">02 — ORGANIZE</div>
              <h3>Give every discovery clear context</h3>
              <p>
                Organize your library with tags, notes, collections and favorites.
                Assign an item to multiple collections and filter your library in
                seconds.
              </p>
              <ul className="lq-step-points">
                <li>
                  <Check size={16} color="#35C8E8" />
                  <span>Multi-collection membership without duplicating links</span>
                </li>
                <li>
                  <Check size={16} color="#35C8E8" />
                  <span>Instant search across titles, notes, and tags</span>
                </li>
              </ul>
            </motion.div>

            <motion.div
              className="lq-step-visual lq-step-mockup"
              variants={slideInLeftVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <span className="lq-card-badge cyan" style={{ margin: 0 }}>
                  <FolderKanban size={12} />
                  <span>Collections &amp; Tags</span>
                </span>
                <Star size={16} color="#F59E0B" fill="#F59E0B" />
              </div>
              <div className="lq-tag-row" style={{ marginBottom: 14 }}>
                <span className="lq-tag-pill active">
                  <Tag size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                  react
                </span>
                <span className="lq-tag-pill active">#architecture</span>
                <span className="lq-tag-pill">#frontend</span>
                <span className="lq-tag-pill">#javascript</span>
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                <div className="lq-dash-col-item">
                  <span>Frontend Engineering</span>
                  <span className="lq-sim-badge">14 items</span>
                </div>
                <div className="lq-dash-col-item">
                  <span>UI Systems &amp; Craft</span>
                  <span className="lq-sim-badge">9 items</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Step 03 — Connect */}
          <div className="lq-step-row">
            <motion.div
              className="lq-step-copy"
              variants={slideInLeftVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <div className="lq-step-num">03 — CONNECT</div>
              <h3>Rediscover related ideas automatically</h3>
              <p>
                Discover related content based on shared tags and connections.
                Every suggestion explains why two items belong together using
                transparent tag-similarity scoring.
              </p>
              <ul className="lq-step-points">
                <li>
                  <Check size={16} color="#35C8E8" />
                  <span>Explainable Jaccard similarity with visible shared tags</span>
                </li>
                <li>
                  <Check size={16} color="#35C8E8" />
                  <span>Surfaces related items right on your dashboard &amp; detail view</span>
                </li>
              </ul>
            </motion.div>

            <motion.div
              className="lq-step-visual lq-step-mockup"
              variants={slideInRightVariant}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <div className="lq-card-badge">
                <Network size={12} />
                <span>Related Content · 66.7% Match</span>
              </div>
              <div className="lq-graph-rel-card" style={{ marginBottom: 10 }}>
                <div className="lq-graph-rel-top">
                  <strong style={{ fontSize: '0.88rem' }}>
                    Frontend Architecture Article
                  </strong>
                  <span className="lq-sim-badge">66.7%</span>
                </div>
                <span className="lq-mock-sub">
                  Shares 2 of 3 unique tags: #react, #frontend
                </span>
              </div>
              <div className="lq-graph-rel-card">
                <div className="lq-graph-rel-top">
                  <strong style={{ fontSize: '0.88rem' }}>
                    JavaScript Async Tutorial
                  </strong>
                  <span className="lq-sim-badge">50%</span>
                </div>
                <span className="lq-mock-sub">
                  Shares 2 of 4 unique tags: #react, #javascript
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
