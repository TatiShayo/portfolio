'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface Stat {
  value: number;
  suffix: string;
  label: string;
}

// Honest numbers — every figure is verifiable from CV/experience.
// "Files Organized" = Oxygène archive engagement (10,000+ docs).
// "Tickets Resolved" = TWASCO internship resolution rate.
const stats: Stat[] = [
  { value: 4, suffix: '+', label: 'Years in IT & Research' },
  { value: 10, suffix: 'K+', label: 'Files Digitized' },
  { value: 95, suffix: '%', label: 'Tickets Resolved' },
  { value: 100, suffix: '%', label: 'On-Time Delivery' },
];

function Counter({ target, suffix, inView }: { target: number; suffix: string; inView: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setCount(target);
      return;
    }
    if (!inView) {
      setCount(0);
      return;
    }

    let current = 0;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    const stepTime = duration / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [inView, target, prefersReducedMotion]);

  return (
    <span className="tabular-nums">
      {count}{suffix}
    </span>
  );
}

export default function StatsCounter() {
  const ref = useRef<HTMLDivElement>(null);
  // once: true — with once:false the counters reset to 0 every time the user
  // scrolled away, then re-counted from scratch on the way back.
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <div ref={ref} className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, delay: i * 0.1, ease: [0.25, 0.4, 0.25, 1] }}
            className="text-center py-6 border border-border-strong"
          >
            <div className="text-3xl md:text-4xl font-black font-heading text-text-primary mb-1">
              <Counter target={stat.value} suffix={stat.suffix} inView={isInView} />
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-text-tertiary">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
