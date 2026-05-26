'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw, Home, AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log in dev; Vercel captures via stderr in prod
    // eslint-disable-next-line no-console
    console.error('[runtime error]', error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <div className="text-center max-w-md">
        <div className="editorial-rule-double mb-8" />

        <AlertTriangle className="h-12 w-12 mx-auto text-accent mb-4" aria-hidden="true" />

        <h1 className="text-3xl sm:text-4xl font-black font-heading uppercase tracking-tighter text-text-primary mb-2">
          Something broke
        </h1>

        <p className="font-mono text-xs uppercase tracking-[0.3em] text-text-tertiary mb-6">
          Unexpected error
        </p>

        <p className="text-sm text-text-secondary font-sans leading-relaxed mb-8">
          The page hit an error it couldn&apos;t recover from. Try again — and if it
          keeps happening, drop me an email.
        </p>

        {error?.digest && (
          <div className="font-mono text-[10px] text-text-tertiary/60 mb-6">
            ref: <span className="text-accent">{error.digest}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={reset}
            className="btn-press inline-flex items-center gap-2 px-6 py-3 bg-text-primary text-bg-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors duration-200"
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/"
            className="btn-press inline-flex items-center gap-2 px-6 py-3 border border-border text-text-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-text-primary hover:text-bg-primary transition-colors duration-200"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
