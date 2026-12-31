'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Quick splash — long enough to feel intentional, short enough not to gate visitors.
    // Skipped entirely for users who prefer reduced motion.
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 450ms + a 400ms exit fade meant ~850ms before the hero was even
    // readable, on top of the hero's own entrance delays.
    const ms = reduced ? 0 : 250;
    const timer = setTimeout(() => setIsLoading(false), ms);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="fixed inset-0 z-[9998] bg-text-primary flex items-center justify-center"
        >
          <div className="text-center">
            {/* Initials */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
              className="mb-4"
            >
              <span className="font-heading font-black text-5xl md:text-7xl text-bg-primary tracking-tighter">
                T.B.S
              </span>
            </motion.div>

            {/* Loading bar */}
            <motion.div className="w-32 h-0.5 bg-bg-primary/20 mx-auto overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1, ease: 'easeInOut' }}
              />
            </motion.div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              className="font-mono text-[9px] uppercase tracking-[0.3em] text-bg-primary/40 mt-3"
            >
              Portfolio
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
