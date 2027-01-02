'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { navLinks } from '@/lib/content';
import { useActiveSection } from '@/lib/use-active-section';

export default function StickySection() {
  const pathname = usePathname();
  const active = useActiveSection();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.6);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The label only makes sense for the sections of the home page.
  const currentSection =
    pathname === '/'
      ? navLinks.find((l) => l.name !== 'Home' && l.href === `#${active}`)?.name
      : undefined;

  // Decorative: repeats the section the visitor can already see.
  return (
    <div aria-hidden="true" className="fixed left-4 top-1/2 -translate-y-1/2 z-40 hidden xl:block">
      <AnimatePresence mode="wait">
        {pastHero && currentSection && (
          <motion.div
            key={currentSection}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex items-center gap-2"
          >
            <div className="w-6 h-px bg-border" />
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-text-tertiary whitespace-nowrap">
              {currentSection}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
