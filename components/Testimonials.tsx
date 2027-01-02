'use client';

import { useRef } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import { Quote } from 'lucide-react';
import SectionHeading from './SectionHeading';
import TiltCard from './TiltCard';

// Anonymized feedback paraphrased from research-platform reviews and the
// TWASCO internship review form. Names withheld out of professional respect —
// LinkedIn recommendations available on request.
const testimonials = [
  {
    quote:
      'Tati delivered exceptional work on our research project. Attention to detail and ability to meet tight deadlines made him an invaluable asset.',
    author: 'Research client (anonymized)',
    role: 'Independent research engagement',
  },
  {
    quote:
      "Professional, reliable, and technically proficient. Tati's IT support during our transition to new systems was seamless and well documented.",
    author: 'Internship supervisor (anonymized)',
    role: 'Thika Water & Sewerage Company',
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.2 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.4, 0.25, 1],
    },
  },
};

export default function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  // once: true — see About/Skills/Experience.
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="testimonials" className="py-20 px-4" ref={ref}>
        <SectionHeading title="Testimonials" slug="testimonials-title" />
        <p className="max-w-4xl mx-auto -mt-4 mb-8 font-mono text-[10px] uppercase tracking-widest text-text-tertiary text-center">
          Paraphrased from client &amp; supervisor reviews · names available on request
        </p>
        <motion.div
          className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
        >
          {testimonials.map((t) => (
            <motion.div key={t.quote} variants={cardVariants}>
              <TiltCard>
                {/* figure + blockquote + figcaption: quotable content with
                    programmatically linked attribution. */}
                <figure className="brutalist-card p-8 h-full relative group m-0">
                  <Quote className="absolute top-4 left-4 h-16 w-16 text-border/10 group-hover:text-accent/10 transition-colors duration-300 pointer-events-none" aria-hidden="true" />

                  <blockquote className="relative z-10 pt-8 mb-6 m-0">
                    <p className="text-sm text-text-secondary leading-relaxed italic font-sans">
                      {t.quote}
                    </p>
                  </blockquote>

                  <figcaption className="relative z-10 pt-4 border-t border-border">
                    <p className="font-bold text-text-primary font-mono text-xs uppercase tracking-wider">{t.author}</p>
                    <p className="text-[10px] text-accent font-mono mt-0.5 uppercase tracking-wider">{t.role}</p>
                  </figcaption>
                </figure>
              </TiltCard>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </>
  );
}
