'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { navLinks } from '@/lib/content';

/**
 * Which nav entry to highlight, shared by the top nav and the mobile bar.
 *
 * On `/` this follows the scroll position. It reads the DOM on each scroll
 * instead of holding IntersectionObserver targets, because the below-fold
 * sections are lazy loaded and may not exist yet when the nav mounts (for
 * example after a client-side navigation back from a sub-page).
 */
export function useActiveSection(): string {
  const pathname = usePathname();
  const [section, setSection] = useState('hero');

  useEffect(() => {
    if (pathname !== '/') return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current = 'hero';
      for (const { href } of navLinks) {
        const el = document.querySelector(href);
        if (el && (atBottom || el.getBoundingClientRect().top <= line)) {
          current = href.slice(1);
        }
      }
      setSection(current);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);

  if (pathname === '/') return section;
  return pathname?.startsWith('/projects') ? 'projects' : '';
}
