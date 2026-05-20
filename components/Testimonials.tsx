'use client';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Quote } from 'lucide-react';
import SectionHeading from './SectionHeading';

const testimonials = [
  {
    quote:
      "Tati delivered exceptional work on our research project. His attention to detail and ability to meet tight deadlines made him an invaluable asset.",
    author: 'Client',
    role: 'Academic Writing',
  },
  {
    quote:
      "Professional, reliable, and technically proficient. Tati's IT support during our transition to new systems was seamless.",
    author: 'Supervisor',
    role: 'TWASCO',
  },
];

export default function Testimonials() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="testimonials" className="py-24 px-4 relative" ref={ref}>
      <SectionHeading title="What People Say" />
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{
              delay: i * 0.15,
              duration: 0.5,
              ease: [0.25, 0.4, 0.25, 1] as const,
            }}
            className="p-6 rounded-xl bg-bg-card border border-border"
          >
            <Quote className="h-6 w-6 text-accent/40 mb-3" />
            <p className="text-sm text-text-secondary leading-relaxed mb-4 italic">
              &ldquo;{t.quote}&rdquo;
            </p>
            <div>
              <p className="text-sm font-semibold text-text-primary">{t.author}</p>
              <p className="text-xs text-text-secondary/60">{t.role}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
