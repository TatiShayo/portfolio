'use client';

import { useRef, useState, useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

export default function TiltCard({ children, className = '' }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rY = ((x - centerX) / centerX) * 5;
    const rX = ((centerY - y) / centerY) * 5;

    setRotateX(rX);
    setRotateY(rY);
    setSpot({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={reducedMotion ? undefined : { rotateX, rotateY }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      style={{ transformPerspective: 800 }}
      className={`relative ${className}`}
    >
      {children}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, color-mix(in srgb, var(--color-accent) 16%, transparent), transparent 72%)`,
          }}
        />
      )}
    </motion.div>
  );
}
