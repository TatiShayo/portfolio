'use client';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';

interface Props {
  title: string;
}

export default function SectionHeading({ title }: Props) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: '-100px' });
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: [0.25, 0.4, 0.25, 1] as const }}
      className="max-w-6xl mx-auto mb-16"
    >
      <div className="editorial-rule-double mb-4" />
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight uppercase text-text-primary">
        {title}
      </h2>
      <div className="editorial-rule mt-4 w-16" />
    </motion.div>
  );
}
