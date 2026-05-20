'use client';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

interface Props {
  title: string;
}

export default function SectionHeading({ title }: Props) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const }}
      className="max-w-6xl mx-auto mb-16 text-center"
    >
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-heading tracking-tight gradient-text">
        {title}
      </h2>
      <div className="mt-4 mx-auto w-16 h-0.5 rounded-full bg-accent/30" />
    </motion.div>
  );
}
