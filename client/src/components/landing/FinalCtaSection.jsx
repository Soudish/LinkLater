import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { fadeUpVariant, LINQORA_EASE, VIEWPORT_ONCE } from './motionPresets';

export default function FinalCtaSection() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToFeatures = (event) => {
    event.preventDefault();
    const el = document.querySelector('#features');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="lq-section">
      <div className="lq-container">
        <motion.div
          className="lq-cta-box"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <motion.div
            className="lq-cta-glow"
            animate={
              shouldReduceMotion
                ? undefined
                : { scale: [0.95, 1.08, 0.95], opacity: [0.7, 1, 0.7] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="lq-cta-content">
            <h2 className="lq-h2">
              Stop collecting links. Start connecting ideas.
            </h2>
            <p className="lq-lead">
              Create a personal space for everything you discover, learn and want
              to remember.
            </p>

            <div
              className="lq-hero-actions"
              style={{ justifyContent: 'center', marginTop: 32 }}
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
                  Explore Linqora
                </a>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
