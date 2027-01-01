'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

interface MarqueeTickerProps {
  items: string[];
  speed?: number;
  /** 'left' (default) scrolls RTL; 'right' scrolls LTR — pair two rows in opposite directions. */
  direction?: 'left' | 'right';
  className?: string;
}

export default function MarqueeTicker({ items, speed = 35, direction = 'left', className = '' }: MarqueeTickerProps) {
  const repeated = [...items, ...items];
  const prefersReducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  const animate = !prefersReducedMotion && !paused;
  const track = direction === 'left' ? ['0%', '-50%'] : ['-50%', '0%'];

  return (
    // `role="group"` makes the `aria-label` meaningful — a label on an
    // unlabelled <div> is ignored by assistive tech.
    <div
      role="group"
      aria-label="Profile keywords marquee"
      className={`w-full overflow-hidden border-y border-border py-2.5 select-none relative group ${className}`}
    >
      <motion.div
        className="flex whitespace-nowrap gap-0"
        animate={animate ? { x: track } : { x: track[0] }}
        transition={
          animate
            ? { x: { repeat: Infinity, repeatType: 'loop', duration: speed, ease: 'linear' } }
            : { duration: 0 }
        }
      >
        {repeated.map((item, idx) => (
          <span key={idx} className="flex items-center shrink-0" aria-hidden={idx >= items.length}>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary px-4">
              {item}
            </span>
            <span className="text-accent/40 text-xs px-2">✦</span>
          </span>
        ))}
      </motion.div>

      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume marquee' : 'Pause marquee'}
          className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 flex items-center justify-center border border-border bg-bg-primary/80 backdrop-blur-sm text-text-tertiary hover:text-accent opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity"
        >
          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
        </button>
      )}
    </div>
  );
}
