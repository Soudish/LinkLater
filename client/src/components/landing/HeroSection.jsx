import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  FileText,
  FolderKanban,
  Play,
  Sparkles,
  Youtube,
} from 'lucide-react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { LINQORA_EASE } from './motionPresets';

const LINE_ONE_WORDS = ['Everything', 'you', 'save.'];

export default function HeroSection() {
  const stageRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24 });

  const stageTranslateX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const stageTranslateY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const cardCounterX = useTransform(smoothX, [-0.5, 0.5], [6, -6]);
  const cardCounterY = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  const handleMouseMove = (event) => {
    if (shouldReduceMotion || !stageRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const scrollToFeatures = (event) => {
    event.preventDefault();
    const el = document.querySelector('#features');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="top" className="lq-hero">
      <motion.div
        className="lq-ambient-orb lq-ambient-orb-1"
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, 24, -12, 0], y: [0, 18, -10, 0] }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="lq-ambient-orb lq-ambient-orb-2"
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, -20, 14, 0], y: [0, -16, 12, 0] }
        }
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="lq-container lq-hero-grid">
        <div>
          <motion.div
            className="lq-eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: LINQORA_EASE }}
          >
            <Sparkles size={13} />
            <span>YOUR PERSONAL KNOWLEDGE SPACE</span>
          </motion.div>

          <h1 className="lq-hero-title">
            <span>
              {LINE_ONE_WORDS.map((word, index) => (
                <motion.span
                  key={word}
                  className="lq-word-span"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.08 + index * 0.09,
                    ease: LINQORA_EASE,
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </span>
            <br />
            <motion.span
              className="lq-word-span lq-hero-title-accent"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.4,
                ease: LINQORA_EASE,
              }}
            >
              Connected.
            </motion.span>
          </h1>

          <motion.p
            className="lq-lead"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.48, ease: LINQORA_EASE }}
          >
            Save videos, articles, websites and ideas. Bring all your discoveries
            together in one intelligent space.
          </motion.p>

          <motion.div
            className="lq-hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.58, ease: LINQORA_EASE }}
          >
            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: LINQORA_EASE }}
            >
              <Link to="/login" className="lq-btn lq-btn-primary">
                <span>Get Started Free</span>
                <ArrowRight size={16} />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: LINQORA_EASE }}
            >
              <a
                href="#features"
                onClick={scrollToFeatures}
                className="lq-btn lq-btn-secondary"
              >
                Explore Features
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            className="lq-hero-meta"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.7, ease: LINQORA_EASE }}
          >
            <span>Cross-platform library</span>
            <span>•</span>
            <span>Explainable tag connections</span>
            <span>•</span>
            <span>Offline-ready sync</span>
          </motion.div>
        </div>

        {/* Hero Realistic Visual Stage */}
        <motion.div
          ref={stageRef}
          className="lq-hero-stage"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: LINQORA_EASE }}
          aria-label="Linqora workspace preview"
        >
          <svg
            className="lq-hero-lines"
            viewBox="0 0 600 440"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hero-line-1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7775FF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#35C8E8" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <motion.path
              d="M 180 135 C 280 135, 310 155, 420 140"
              stroke="url(#hero-line-1)"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              fill="none"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.85 }}
              transition={{ duration: 1.2, delay: 0.55, ease: LINQORA_EASE }}
            />
            <motion.path
              d="M 175 180 C 220 250, 340 250, 415 295"
              stroke="#7775FF"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              fill="none"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.7 }}
              transition={{ duration: 1.3, delay: 0.7, ease: LINQORA_EASE }}
            />
            <motion.path
              d="M 185 315 C 285 310, 325 300, 410 305"
              stroke="#35C8E8"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              fill="none"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.75 }}
              transition={{ duration: 1.2, delay: 0.85, ease: LINQORA_EASE }}
            />
          </svg>

          <motion.div
            className="lq-hero-cards-grid"
            style={
              shouldReduceMotion
                ? undefined
                : { x: stageTranslateX, y: stageTranslateY }
            }
          >
            {/* Card 1: YouTube Video */}
            <motion.div
              className="lq-floating-card"
              animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="lq-card-badge">
                <Youtube size={12} />
                <span>YouTube</span>
              </div>
              <div className="lq-yt-thumb">
                <Play size={22} fill="currentColor" />
                <span className="lq-yt-duration">18:42</span>
              </div>
              <h2 className="lq-mock-title">React Concurrency &amp; State Patterns</h2>
              <p className="lq-mock-sub">Saved with note on useTransition</p>
              <div className="lq-tag-row">
                <span className="lq-tag-pill active">#react</span>
                <span className="lq-tag-pill active">#javascript</span>
              </div>
            </motion.div>

            {/* Card 2: Article Preview */}
            <motion.div
              className="lq-floating-card"
              style={
                shouldReduceMotion
                  ? undefined
                  : { x: cardCounterX, y: cardCounterY }
              }
              animate={shouldReduceMotion ? undefined : { y: [0, 7, 0] }}
              transition={{
                duration: 6.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.4,
              }}
            >
              <div className="lq-card-badge cyan">
                <FileText size={12} />
                <span>Article</span>
              </div>
              <h2 className="lq-mock-title">Frontend Architecture at Scale</h2>
              <p className="lq-mock-sub">
                Feature boundaries, data flow, and modular state layers for growing apps.
              </p>
              <div className="lq-tag-row">
                <span className="lq-tag-pill active">#react</span>
                <span className="lq-tag-pill">#architecture</span>
              </div>
            </motion.div>

            {/* Card 3: Website Bookmark */}
            <motion.div
              className="lq-floating-card"
              style={
                shouldReduceMotion
                  ? undefined
                  : { x: cardCounterX, y: cardCounterY }
              }
              animate={shouldReduceMotion ? undefined : { y: [0, 6, 0] }}
              transition={{
                duration: 6.1,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.8,
              }}
            >
              <div className="lq-card-badge">
                <Bookmark size={12} />
                <span>Website</span>
              </div>
              <h2 className="lq-mock-title">Modern UI Systems Reference</h2>
              <p className="lq-mock-sub">
                Typography hierarchy, dark surfaces, and crisp spacing guidelines.
              </p>
              <div className="lq-tag-row">
                <span className="lq-tag-pill">#ui-design</span>
                <span className="lq-tag-pill active">#frontend</span>
              </div>
            </motion.div>

            {/* Card 4: Collection + Shared Connection */}
            <motion.div
              className="lq-floating-card"
              animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
              transition={{
                duration: 5.8,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 1.1,
              }}
            >
              <div className="lq-card-badge cyan">
                <FolderKanban size={12} />
                <span>Collection</span>
              </div>
              <h2 className="lq-mock-title">Frontend Engineering</h2>
              <p className="lq-mock-sub">
                14 saved items · 66.7% tag overlap between React &amp; Architecture notes.
              </p>
              <div className="lq-tag-row">
                <span className="lq-tag-pill active">2 shared tags</span>
                <span className="lq-tag-pill">Connected</span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
