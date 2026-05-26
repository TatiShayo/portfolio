'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Briefcase, Calendar, MapPin } from 'lucide-react';
import { experience } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

export default function Experience() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: '-100px' });

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="experience" className="py-20 px-4" ref={sectionRef}>
        <SectionHeading title="Work History" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="max-w-4xl mx-auto relative"
        >
          {/* Timeline rail */}
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />

          <div className="space-y-8">
            {experience.map((entry, index) => {
              const isCurrent = entry.period.toLowerCase().includes('present');

              return (
                <motion.div
                  key={entry.role + entry.company}
                  variants={itemVariants}
                  className="relative pl-10"
                >
                  {/* Timeline node */}
                  <div className={`absolute left-0 top-2 h-[14px] w-[14px] border-2 border-border bg-bg-primary ${isCurrent ? 'bg-accent border-accent' : ''}`} />

                  {/* Content card */}
                  <div className="brutalist-card p-6">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3">
                        <Briefcase className="h-5 w-5 text-text-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-sm font-black font-heading uppercase text-text-primary">
                            {entry.role}
                          </h3>
                          <p className="text-xs font-bold text-accent mt-0.5">
                            {entry.company}
                          </p>
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border border-accent text-accent">
                          Current
                        </span>
                      )}
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap items-center gap-4 mb-4 font-mono text-[10px] text-text-tertiary">
                      <span className="flex items-center gap-1.5 border border-border px-2 py-0.5">
                        <Calendar className="h-3 w-3" />
                        {entry.period}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3" />
                        {entry.location}
                      </span>
                    </div>

                    {/* Highlights */}
                    <ul className="space-y-2 font-sans">
                      {entry.highlights.map((highlight, hIdx) => (
                        <li
                          key={hIdx}
                          className="flex items-start gap-3 text-xs text-text-secondary leading-relaxed"
                        >
                          <span className="flex-shrink-0 text-text-primary font-bold mt-0.5 select-none">—</span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>
    </>
  );
}
