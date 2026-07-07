'use client';

import { useEffect } from 'react';
import { navLinks } from '@/lib/content';

export default function KeyboardShortcuts() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) {
        return;
      }

      // Leave browser/OS shortcuts alone (Ctrl+1 switches tabs, etc.)
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      // Number keys 1-6 to jump to sections
      const numKey = parseInt(e.key);
      if (numKey >= 1 && numKey <= navLinks.length) {
        e.preventDefault();
        const link = navLinks[numKey - 1];
        const el = document.querySelector(link.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      // / key to focus the contact form name field
      if (e.key === '/') {
        e.preventDefault();
        const nameInput = document.querySelector<HTMLInputElement>('#name');
        if (nameInput) {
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

      // End key to go to bottom
      if (e.key === 'End') {
        e.preventDefault();
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        return;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return null; // No UI — purely behavioral
}
