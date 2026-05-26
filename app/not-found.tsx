import Link from 'next/link';
import { ArrowLeft, Mail, Home } from 'lucide-react';

export const metadata = {
  title: '404 — page not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-bg-primary">
      <div className="text-center max-w-lg">
        <div className="editorial-rule-double mb-8" />

        <h1 className="text-8xl sm:text-9xl font-black font-heading text-text-primary tracking-tighter leading-none mb-4">
          4<span className="text-accent italic">0</span>4
        </h1>

        <p className="font-mono text-xs uppercase tracking-[0.3em] text-text-tertiary mb-2">
          Page not found
        </p>

        <p className="text-sm text-text-secondary font-sans leading-relaxed mb-8 max-w-sm mx-auto">
          The page you&apos;re looking for doesn&apos;t exist — yet. It may have
          moved, or you may have typed the URL wrong. Either way, let&apos;s get you
          somewhere useful.
        </p>

        {/* Terminal-style suggestion block */}
        <div className="brutalist-card-sm font-mono text-[11px] text-left max-w-sm mx-auto mb-8 p-4 space-y-1">
          <div className="text-text-tertiary">guest@tati:~$ ls /known-routes</div>
          <div className="text-accent">
            <Link href="/" className="hover:underline">/</Link> — portfolio home
          </div>
          <div className="text-accent">
            <Link href="/now" className="hover:underline">/now</Link> — current focus
          </div>
          <div className="text-text-tertiary">guest@tati:~$ _</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="btn-press inline-flex items-center gap-2 px-6 py-3 bg-text-primary text-bg-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors duration-200"
          >
            <Home className="h-4 w-4" />
            Back home
          </Link>
          <a
            href="mailto:tatibaraka@gmail.com?subject=Broken link"
            className="btn-press inline-flex items-center gap-2 px-6 py-3 border border-border text-text-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-text-primary hover:text-bg-primary transition-colors duration-200"
          >
            <Mail className="h-4 w-4" />
            Report it
          </a>
        </div>

        <div className="editorial-rule mt-8" />

        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-text-tertiary/40 mt-4">
          Tati Baraka Shayo · Portfolio
        </p>
      </div>
    </main>
  );
}
