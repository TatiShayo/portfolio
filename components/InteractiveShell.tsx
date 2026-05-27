'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import SectionHeading from './SectionHeading';
import Terminal from './Terminal';

/**
 * Section wrapper that hosts the interactive Terminal between Experience and Testimonials.
 * Conveys technical fluency without forcing the visitor to interact.
 */
export default function InteractiveShell() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, margin: '-80px' });

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="shell" className="py-20 px-4" ref={ref}>
        <SectionHeading title="Try the Shell" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
          className="max-w-3xl mx-auto"
        >
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-sans mb-6 text-center">
            An interactive playground in the same shell I live in daily. Type{' '}
            <code className="font-mono text-accent px-1.5 py-0.5 border border-border/40">help</code>{' '}
            to begin — or jump to{' '}
            <code className="font-mono text-accent px-1.5 py-0.5 border border-border/40">neofetch</code>,{' '}
            <code className="font-mono text-accent px-1.5 py-0.5 border border-border/40">tree</code>,{' '}
            <code className="font-mono text-accent px-1.5 py-0.5 border border-border/40">theme dark</code>,{' '}
            <code className="font-mono text-accent px-1.5 py-0.5 border border-border/40">cv</code>.
          </p>

          <Terminal />

          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-text-tertiary text-center">
            Tip · <kbd className="px-1 border border-border">Tab</kbd> autocompletes · <kbd className="px-1 border border-border">↑↓</kbd> history · <kbd className="px-1 border border-border">Ctrl+L</kbd> clears
          </p>
        </motion.div>
      </section>
    </>
  );
}
