'use client';

import { motion, useReducedMotion } from 'framer-motion';
import SectionHeading from './SectionHeading';
import Terminal from './Terminal';
import ErrorBoundary from './ErrorBoundary';

/**
 * Section wrapper that hosts the interactive Terminal between Experience and Testimonials.
 * Conveys technical fluency without forcing the visitor to interact.
 */
export default function InteractiveShell() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="shell" className="py-20 px-4">
        <SectionHeading title="Try the Shell" />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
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

          {/* The terminal renders arbitrary command output. An error boundary
              keeps a render failure from bubbling up and replacing the entire
              homepage. */}
          <ErrorBoundary componentName="Terminal">
            <Terminal />
          </ErrorBoundary>

          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-text-tertiary text-center">
            Tip · <kbd className="px-1 border border-border">Tab</kbd> autocompletes ·{' '}
            <kbd className="px-1 border border-border">Shift</kbd>+<kbd className="px-1 border border-border">Tab</kbd> leaves the input ·{' '}
            <kbd className="px-1 border border-border">↑↓</kbd> history · <kbd className="px-1 border border-border">Ctrl+L</kbd> clears
          </p>
        </motion.div>
      </section>
    </>
  );
}
