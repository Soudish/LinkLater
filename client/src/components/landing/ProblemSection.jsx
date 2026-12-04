import { Compass, Layers, SearchX } from 'lucide-react';
import { motion } from 'motion/react';
import {
  fadeUpVariant,
  LINQORA_EASE,
  staggerCardVariant,
  staggerContainerVariant,
  VIEWPORT_ONCE,
} from './motionPresets';

const PROBLEMS = [
  {
    title: 'Scattered',
    description: 'Interesting content lives everywhere.',
    detail:
      'YouTube watch-later lists, Instagram saves, browser tabs, and messaging threads never talk to each other.',
    icon: Compass,
  },
  {
    title: 'Forgotten',
    description: 'You save things but cannot find them again.',
    detail:
      'Without context or personal notes, great links disappear into endless feeds within days.',
    icon: SearchX,
  },
  {
    title: 'Disorganized',
    description: 'Bookmarks become another messy collection.',
    detail:
      'Nested browser folders hide relationships between topics you are actively learning.',
    icon: Layers,
  },
];

export default function ProblemSection() {
  return (
    <section id="why-linqora" className="lq-section lq-section-alt">
      <div className="lq-container">
        <motion.div
          className="lq-section-header"
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <h2 className="lq-h2">
            Your internet is full of things worth remembering.
          </h2>
          <p className="lq-lead">
            But your discoveries are scattered across dozens of places.
          </p>
        </motion.div>

        <motion.div
          className="lq-problem-grid"
          variants={staggerContainerVariant}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {PROBLEMS.map(({ title, description, detail, icon: Icon }) => (
            <motion.article
              key={title}
              className="lq-problem-card"
              variants={staggerCardVariant}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.25, ease: LINQORA_EASE }}
            >
              <div className="lq-icon-box">
                <Icon size={21} />
              </div>
              <h3>{title}</h3>
              <p style={{ color: 'var(--lq-text)', fontWeight: 500, marginBottom: 8 }}>
                {description}
              </p>
              <p>{detail}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
