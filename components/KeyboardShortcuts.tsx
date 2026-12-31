'use client';

import { useEffect } from 'react';
import { navLinks } from '@/lib/content';

/**
 * Global, input-aware keyboard shortcuts. Every handler is careful to only
 * claim a key when it can actually do something — the previous version called
 * `preventDefault()` on `/` unconditionally, which killed the key on every
 * route except the homepage (where `#name` exists).
 */
export default function KeyboardShortcuts() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      // Leave browser/OS shortcuts alone (Ctrl+1 switches tabs, etc.)
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      // These shortcuts are for the single-page portfolio on `/` — running them
      // on /projects, /cv, /now, /uses would fight with page scrolling and do
      // nothing useful.
      if (!document.querySelector('#hero-main')) return;

      // Number keys 1-6 to jump to sections
      const numKey = parseInt(e.key, 10);
      if (numKey >= 1 && numKey <= navLinks.length) {
        e.preventDefault();
        const link = navLinks[numKey - 1];
        const el = document.querySelector(link.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      // / key to focus the contact form name field
      if (e.key === '/') {
        const nameInput = document.querySelector<HTMLInputElement>('#name');
        if (nameInput) {
          e.preventDefault();
          nameInput.focus();
          const contact = document.querySelector('#contact');
          if (contact) contact.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      // Home key to go to top
      if (e.key === 'Home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // End key to go to bottom — documentElement, not body: body.scrollHeight
      // omits content when body has margins/padding, so End stopped short.
      if (e.key === 'End') {
        e.preventDefault();
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return null; // No UI — purely behavioral
}
