'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const KONAMI = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'b', 'a',
];

/**
 * Two easter eggs:
 *   1. Konami code (↑↑↓↓←→←→BA) → confetti burst + toast.
 *   2. Styled console.log greeting on mount, for devs who open DevTools.
 */
export default function EasterEggs() {
  const [pressed, setPressed] = useState<string[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [confetti, setConfetti] = useState<Array<{ id: number; x: number; rotate: number; color: string }>>([]);

  useEffect(() => {
    // ── Console hire message ───────────────────────────────────────────────
    if (typeof window !== 'undefined' && !sessionStorage.getItem('tbs-hello')) {
      sessionStorage.setItem('tbs-hello', '1');
      const css = [
        'background:#0c0c0c',
        'color:#34d399',
        'font-size:16px',
        'font-weight:900',
        'padding:8px 14px',
        'border:2px solid #34d399',
        'border-radius:0',
        'font-family:monospace',
      ].join(';');
      // eslint-disable-next-line no-console
      console.log('%cHey, friend 👋', css);
      // eslint-disable-next-line no-console
      console.log(
        '%cIf you opened DevTools you probably ship code. So do I.\n' +
        'Hiring? — tatibaraka@gmail.com\n' +
        'Source — https://github.com/tatibaraka',
        'color:#999;font-family:monospace;font-size:12px;line-height:1.6',
      );
    }

    // ── Konami sequence detector ───────────────────────────────────────────
    const onKey = (e: KeyboardEvent) => {
      // Ignore typing
      const t = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA'].includes(t.tagName) || t.isContentEditable) return;

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      setPressed((prev) => {
        const next = [...prev, key].slice(-KONAMI.length);
        if (next.length === KONAMI.length && next.every((k, i) => k === KONAMI[i])) {
          triggerConfetti();
          return [];
        }
        return next;
      });
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const triggerConfetti = () => {
    const colors = ['#10b981', '#34d399', '#e8e8e8', '#999', '#0c0c0c'];
    const burst = Array.from({ length: 60 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * window.innerWidth,
      rotate: Math.random() * 360,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    setConfetti(burst);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
    setTimeout(() => setConfetti([]), 4000);
  };

  return (
    <>
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            role="status"
            aria-live="polite"
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] px-5 py-3 bg-bg-card border-2 border-accent shadow-[4px_4px_0_0_var(--color-accent)] font-mono text-xs font-bold uppercase tracking-wider text-text-primary pointer-events-none"
          >
            <span className="text-accent">★</span> Konami unlocked — nice find!
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-[9998] overflow-hidden">
        {confetti.map((c) => (
          <motion.span
            key={c.id}
            initial={{ x: c.x, y: -20, rotate: 0, opacity: 1 }}
            animate={{
              y: window.innerHeight + 20,
              rotate: c.rotate * 4,
              opacity: 0,
            }}
            transition={{ duration: 2.5 + Math.random() * 1.5, ease: 'easeIn' }}
            style={{ background: c.color }}
            className="absolute h-2 w-3 inline-block"
          />
        ))}
      </div>
    </>
  );
}
