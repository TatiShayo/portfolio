'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  // `theme` can be "system"; `resolvedTheme` is what is actually on screen.
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        aria-label="Toggle theme"
        role="button"
        className="btn-press relative h-9 w-9 flex items-center justify-center border border-border text-text-secondary transition-colors duration-200"
      >
        <span className="h-5 w-5" />
      </button>
    );
  }

  const isDark = resolvedTheme === 'dark';

  const toggle = () => setTheme(isDark ? 'light' : 'dark');

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      role="button"
      className="btn-press relative h-9 w-9 flex items-center justify-center border border-border text-text-secondary hover:text-text-primary hover:bg-text-primary hover:text-bg-primary transition-colors duration-200 overflow-hidden"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isDark ? 'moon' : 'sun'}
          initial={{ rotate: -180, opacity: 0, scale: 0.3, y: 20 }}
          animate={{ rotate: 0, opacity: 1, scale: 1, y: 0 }}
          exit={{ rotate: 180, opacity: 0, scale: 0.3, y: -20 }}
          transition={{ duration: 0.4, ease: [0.25, 0.4, 0.25, 1] }}
          className="absolute flex items-center justify-center"
        >
          {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </motion.div>
      </AnimatePresence>
    </button>
  );
}
