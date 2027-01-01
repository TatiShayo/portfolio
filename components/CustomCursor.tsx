'use client';

import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [label, setLabel] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const posRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Bail out if the user can't or doesn't want a custom cursor:
    //   - touch devices (no pointer)
    //   - coarse pointer (stylus, console)
    //   - hover not supported (mobile)
    //   - prefers-reduced-motion (custom cursors can be disorienting)
    const isTouchDevice =
      typeof window === 'undefined' ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouchDevice || !finePointer || !canHover || reducedMotion) return;

    setIsVisible(true);

    const updatePosition = () => {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px)`;
      }
      rafRef.current = requestAnimationFrame(updatePosition);
    };
    rafRef.current = requestAnimationFrame(updatePosition);

    const handleMouseMove = (e: MouseEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      // Over text fields, step aside so the I-beam stays usable.
      const overText = Boolean(target?.closest('input, textarea, [contenteditable="true"]'));
      if (dotRef.current) dotRef.current.style.opacity = overText ? '0' : '1';
      const interactive = target?.closest('a, button, [data-cursor]');
      if (interactive) {
        setIsHovering(true);
        setLabel(interactive.getAttribute('data-cursor') || '');
      } else {
        setIsHovering(false);
        setLabel('');
      }
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.documentElement.classList.add('cursor-active');

    return () => {
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.documentElement.classList.remove('cursor-active');
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      <style jsx global>{`
        @media (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference) {
          html.cursor-active *,
          html.cursor-active *::before,
          html.cursor-active *::after { cursor: none !important; }
          html.cursor-active input,
          html.cursor-active textarea { cursor: text !important; }
        }
      `}</style>

      <div
        ref={dotRef}
        className="no-print fixed top-0 left-0 z-[9999] pointer-events-none"
        style={{ willChange: 'transform' }}
      >
        <div
          className={`
            -translate-x-1/2 -translate-y-1/2 flex items-center justify-center
            border-2 border-text-primary bg-accent/90
            transition-all duration-200 ease-out
            ${isHovering ? 'w-14 h-14 rounded-none' : 'w-3 h-3 rounded-full'}
          `}
        >
          {/* text-accent-on, not text-white: the accent is light mint in dark
              mode, where white measured ~1.9:1 against it. */}
          {label && isHovering && (
            <span className="text-accent-on font-mono text-[7px] font-bold uppercase tracking-widest">
              {label}
            </span>
          )}
        </div>
      </div>
    </>
  );
}
