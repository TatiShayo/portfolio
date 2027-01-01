'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { bio } from '@/lib/content';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const headerButton =
  'btn-press inline-flex items-center gap-1.5 px-3 py-1.5 border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[9px] font-bold uppercase tracking-wider';

export default function CvModal({ isOpen, onClose }: CvModalProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Callers pass an inline arrow; keep it in a ref so the effect below runs
  // only when the dialog opens or closes, not on every parent render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => closeRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('button, a[href], iframe'),
      ).filter((el) => el.getClientRects().length > 0);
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
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  if (!mounted) return null;

  // Portalled to <body>: rendered inside <main> it sat in that element's
  // stacking context, so both nav bars painted over the dialog.
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9997] flex items-center justify-center p-4"
          data-lenis-prevent
        >
          {/* Backdrop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-text-primary/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-modal-title"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative w-full max-w-4xl h-[85vh] bg-bg-primary border-2 border-border flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
              <h2 id="cv-modal-title" className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
                Curriculum Vitae — Preview
              </h2>
              <div className="flex items-center gap-2">
                <a href={bio.cvUrl} download className={headerButton}>
                  <Download className="h-3 w-3" aria-hidden="true" />
                  Download
                </a>
                <a href={bio.cvUrl} target="_blank" rel="noopener noreferrer" className={headerButton}>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  Open
                </a>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="btn-press h-8 w-8 flex items-center justify-center border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 bg-bg-secondary">
              {/* Phone browsers do not render PDFs inside a frame. */}
              <div className="sm:hidden h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-xs text-text-secondary">
                  Phone browsers don&apos;t preview PDFs well. Read the web version, or open the file.
                </p>
                <Link href="/cv" onClick={onClose} className={headerButton}>
                  <FileText className="h-3 w-3" aria-hidden="true" />
                  Read web version
                </Link>
              </div>
              <iframe
                src={bio.cvUrl}
                className="hidden sm:block w-full h-full border-none"
                title="Tati Baraka Shayo CV"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
