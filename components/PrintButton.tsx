'use client';

import { Printer } from 'lucide-react';

interface PrintButtonProps {
  label?: string;
  className?: string;
}

/**
 * Tiny client-only wrapper around window.print().
 * Used on /cv so the rest of the page can stay a Server Component.
 */
export default function PrintButton({ label = 'Print this page', className }: PrintButtonProps) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={
        className ??
        'btn-press inline-flex items-center gap-1.5 px-4 py-2 bg-text-primary text-bg-primary font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-accent transition-colors'
      }
    >
      <Printer className="h-3 w-3" /> {label}
    </button>
  );
}
