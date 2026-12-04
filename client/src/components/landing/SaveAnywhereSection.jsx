import { Globe, Puzzle, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import {
  fadeUpVariant,
  LINQORA_EASE,
  staggerCardVariant,
  staggerContainerVariant,
  VIEWPORT_ONCE,
} from './motionPresets';

const PLATFORMS = [
  {
    title: 'Browser',
    description: 'Save websites and articles.',
    status: 'Available Now',
    statusClass: 'live',
    icon: Globe,
    mockupType: 'browser',
    detail: 'Full web library with offline sync, tags, collections, and search.',
  },
  {
    title: 'Mobile',
    description: 'Share supported content into Linqora.',
    status: 'Android PWA Live · iOS Share Sheet Coming Soon',
    statusClass: 'live',
    icon: Smartphone,
    mockupType: 'mobile',
    detail:
      'Installable PWA with Android Web Share Target support; native iOS app coming soon.',
  },
  {
    title: 'Chrome Extension',
    description: 'Quickly save from your browser.',
    status: 'Developer Mode Ready · Web Store Coming Soon',
    statusClass: 'soon',
    icon: Puzzle,
    mockupType: 'extension',
    detail:
      'Save the active tab, right-click links, or capture selected text as notes.',
  },
];

export default function SaveAnywhereSection() {
  return (
    <section className="lq-section lq-section-alt">
      <div className="lq-container">
        <motion.div
          className="lq-section-header"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <h2 className="lq-h2">
            Wherever you discover something, Linqora is ready.
          </h2>
          <p className="lq-lead">
            Capture insights from your desktop browser, mobile share sheet, or
            quick-save extension.
          </p>
        </motion.div>

        <motion.div
          className="lq-anywhere-grid"
          variants={staggerContainerVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {PLATFORMS.map(
            ({
              title,
              description,
              status,
              statusClass,
              icon: Icon,
              mockupType,
              detail,
            }) => (
              <motion.article
                key={title}
                className="lq-anywhere-card"
                variants={staggerCardVariant}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease: LINQORA_EASE }}
              >
                <div className="lq-device-mockup" aria-hidden="true">
                  {mockupType === 'browser' && (
                    <>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          paddingBottom: 8,
                          borderBottom: '1px solid var(--lq-border)',
                        }}
                      >
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 999,
                            background: 'var(--lq-accent)',
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.72rem',
                            color: 'var(--lq-muted)',
                          }}
                        >
                          linqora.app/saved
                        </span>
                      </div>
                      <div style={{ display: 'grid', gap: 6 }}>
                        <div className="lq-dash-col-item">
                          <span>React Architecture Guide</span>
                          <span className="lq-tag-pill active">#react</span>
                        </div>
                        <div className="lq-dash-col-item">
                          <span>Interface Design Notes</span>
                          <span className="lq-tag-pill">#ui</span>
                        </div>
                      </div>
                    </>
                  )}

                  {mockupType === 'mobile' && (
                    <div className="lq-mockup-phone">
                      <div
                        style={{
                          fontSize: '0.68rem',
                          color: 'var(--lq-muted)',
                          textAlign: 'center',
                        }}
                      >
                        Share to...
                      </div>
                      <div
                        style={{
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'var(--lq-pill-active-bg)',
                          border: '1px solid rgba(119,117,255,0.4)',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          textAlign: 'center',
                        }}
                      >
                        Linqora PWA
                      </div>
                      <div
                        style={{
                          fontSize: '0.66rem',
                          color: 'var(--lq-cyan-text)',
                          textAlign: 'center',
                        }}
                      >
                        Add notes &amp; tags
                      </div>
                    </div>
                  )}

                  {mockupType === 'extension' && (
                    <div className="lq-mockup-ext">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      >
                        <span>Save to Linqora</span>
                        <span style={{ color: 'var(--lq-cyan)' }}>MV3</span>
                      </div>
                      <div
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: 'var(--lq-mockup-subwell)',
                          fontSize: '0.7rem',
                          color: 'var(--lq-muted)',
                        }}
                      >
                        Right-click link or selection
                      </div>
                      <div
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: 'var(--lq-accent)',
                          color: '#fff',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          textAlign: 'center',
                        }}
                      >
                        Open Save Form
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <Icon size={18} color="var(--lq-accent)" />
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
                  </div>
                  <p
                    style={{
                      margin: '0 0 6px',
                      color: 'var(--lq-text)',
                      fontSize: '0.94rem',
                      fontWeight: 500,
                    }}
                  >
                    {description}
                  </p>
                  <p className="lq-mock-sub">{detail}</p>
                </div>

                <span className={`lq-status-pill ${statusClass}`}>{status}</span>
              </motion.article>
            )
          )}
        </motion.div>
      </div>
    </section>
  );
}
