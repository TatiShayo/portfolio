'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const SHORTCUTS: { keys: string[]; action: string }[] = [
  { keys: ['⌘K', 'Ctrl+K'], action: 'Open command palette' },
  { keys: ['1–6'], action: 'Jump to section' },
  { keys: ['/'], action: 'Focus contact form' },
  { keys: ['Home', 'End'], action: 'Top / bottom of page' },
  { keys: ['?'], action: 'Toggle this cheat sheet' },
  { keys: ['Shift', '+', 'Tab'], action: 'Leave the terminal input' },
  { keys: ['Tab'], action: 'Autocomplete (in terminal)' },
  { keys: ['↑ ↓'], action: 'Command history (in terminal)' },
  { keys: ['↑↑↓↓←→←→BA'], action: 'A little surprise' },
];

/**
 * Press `?` (Shift+/) anywhere outside an input to open a keyboard-shortcut
 * cheat sheet. Esc or backdrop click closes it.
 *
 * The dialog advertises `aria-modal="true"`, so it has to actually behave like
 * one: move focus in on open, keep Tab inside while open, and restore focus to
 * whatever was focused before on close.
 */
export default function ShortcutsHelp() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  // Global key handling for `?` and Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t?.tagName ?? '') || t?.isContentEditable) return;

      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Focus in on open, restore on close.
  useEffect(() => {
    if (open) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      closeRef.current?.focus();
      return;
    }
    restoreFocusRef.current?.focus?.({ preventScroll: true });
    restoreFocusRef.current = null;
  }, [open]);

  // Focus trap while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
          onClick={() => setOpen(false)}
          data-lenis-prevent
        >
          {/* Backdrop is decoration — hidden from AT so it isn't a focusable,
              announced sibling of the dialog it sits behind. */}
          <div aria-hidden="true" className="absolute inset-0" />

          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
            className="relative w-full max-w-md bg-bg-card border-2 border-border shadow-[6px_6px_0_0_var(--color-border)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b-2 border-border">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-text-primary">
                Keyboard shortcuts
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close shortcuts help"
                className="text-text-tertiary hover:text-accent transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="px-5 py-4 space-y-2.5">
              {SHORTCUTS.map((s) => (
                <li key={s.action} className="flex items-center justify-between gap-4">
                  <span className="text-xs text-text-secondary font-sans">{s.action}</span>
                  <span className="flex gap-1.5 shrink-0">
                    {s.keys.map((k) => (
                      <kbd
                        key={k}
                        className="px-1.5 py-0.5 border border-border font-mono text-[10px] text-text-primary bg-bg-secondary"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
