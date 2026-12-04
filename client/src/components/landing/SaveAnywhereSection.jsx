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
                          borderBottom: '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 999,
                            background: '#7775FF',
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.72rem',
                            color: '#929BB0',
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
                    <div
                      style={{
                        width: 146,
                        margin: '0 auto',
                        height: '100%',
                        borderRadius: 12,
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: '#080B14',
                        padding: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.68rem',
                          color: '#929BB0',
                          textAlign: 'center',
                        }}
                      >
                        Share to...
                      </div>
                      <div
                        style={{
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'rgba(119,117,255,0.18)',
                          border: '1px solid rgba(119,117,255,0.45)',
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
                          color: '#7ee4f8',
                          textAlign: 'center',
                        }}
                      >
                        Add notes &amp; tags
                      </div>
                    </div>
                  )}

                  {mockupType === 'extension' && (
                    <div
                      style={{
                        borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.12)',
                        background: '#080B14',
                        padding: 10,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      >
                        <span>Save to Linqora</span>
                        <span style={{ color: '#35C8E8' }}>MV3</span>
                      </div>
                      <div
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: '#121A2A',
                          fontSize: '0.7rem',
                          color: '#929BB0',
                        }}
                      >
                        Right-click link or selection
                      </div>
                      <div
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: '#7775FF',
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
                    <Icon size={18} color="#7775FF" />
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
                  </div>
                  <p
                    style={{
                      margin: '0 0 6px',
                      color: '#F5F7FF',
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
