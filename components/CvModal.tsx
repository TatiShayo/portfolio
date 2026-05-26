'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink } from 'lucide-react';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CvModal({ isOpen, onClose }: CvModalProps) {
  const handleEsc = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEsc]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9997] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-text-primary/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative w-full max-w-4xl h-[85vh] bg-bg-primary border-2 border-border flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
                Curriculum Vitae — Preview
              </span>
              <div className="flex items-center gap-2">
                <a
                  href="/TATI%20BARAKA%20SHAYO%20CV.pdf"
                  download
                  className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[9px] font-bold uppercase tracking-wider"
                >
                  <Download className="h-3 w-3" />
                  Download
                </a>
                <a
                  href="/TATI%20BARAKA%20SHAYO%20CV.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[9px] font-bold uppercase tracking-wider"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open
                </a>
                <button
                  onClick={onClose}
                  className="btn-press h-8 w-8 flex items-center justify-center border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* PDF iframe */}
            <div className="flex-1 bg-bg-secondary">
              <iframe
                src="/TATI%20BARAKA%20SHAYO%20CV.pdf"
                className="w-full h-full border-none"
                title="Tati Baraka Shayo CV"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
