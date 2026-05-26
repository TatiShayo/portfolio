'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { navLinks } from '@/lib/content';

export default function StickySection() {
  const [currentSection, setCurrentSection] = useState('');
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    // Only track sections after Home
    const trackableLinks = navLinks.filter((l) => l.name !== 'Home');

    const sections: Element[] = trackableLinks
      .map((link) => document.querySelector(link.href))
      .filter((el): el is Element => el !== null);

    if (sections.length === 0) return;

    // Scroll listener to know when we're past hero
    const handleScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.6);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the most visible section
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.getAttribute('id');
          if (id) {
            const link = trackableLinks.find((l) => l.href === `#${id}`);
            setCurrentSection(link?.name || '');
          }
        }
      },
      { rootMargin: '-30% 0px -30% 0px', threshold: [0, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="fixed left-4 top-1/2 -translate-y-1/2 z-40 hidden xl:block">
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
