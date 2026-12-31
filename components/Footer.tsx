'use client';

import Link from 'next/link';
import { socialLinks } from '@/lib/content';
import { iconMap } from '@/lib/social-icons';
import NairobiClock from '@/components/NairobiClock';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="font-mono select-none">
      <div className="max-w-6xl mx-auto editorial-rule" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* suppressHydrationWarning: the year is computed during SSR and can
              differ from the client's at a New Year boundary. */}
          <p className="text-[11px] text-text-tertiary uppercase tracking-widest" suppressHydrationWarning>
            &copy; {currentYear} Tati Baraka Shayo
          </p>

          {/* Social links */}
          <div className="flex items-center gap-2">
            {socialLinks.map((link) => {
              const Icon = iconMap[link.icon];
              if (!Icon) return null;
              return (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.name}
                  className="h-9 w-9 flex items-center justify-center border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary hover:border-text-primary transition-colors duration-200"
                >
                  <Icon />
                </a>
              );
            })}
          </div>

          {/* Download CV */}
          <a
            href="/TATI%20BARAKA%20SHAYO%20CV.pdf"
            download
            className="btn-press inline-flex items-center gap-2 px-4 py-2 border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary hover:border-text-primary transition-colors duration-200 text-[10px] font-bold uppercase tracking-wider"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download CV
          </a>
        </div>

        {/* Sub-page nav row */}
        <nav
          aria-label="Sub-pages"
          className="mt-8 pt-4 border-t border-border/20 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {[
            { href: '/projects', label: '/projects' },
            { href: '/now', label: '/now' },
            { href: '/uses', label: '/uses' },
            { href: '/cv', label: '/cv' },
            { href: '/api/resume.json', label: '/resume.json' },
            { href: '/humans.txt', label: '/humans.txt' },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-mono text-[10px] text-text-tertiary uppercase tracking-[0.2em] hover:text-accent transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Live clock + attribution */}
        <div className="mt-6 pt-4 border-t border-border/20 flex flex-wrap items-center justify-between gap-3">
          <NairobiClock />
          <p className="text-[10px] text-text-tertiary/60 font-mono uppercase tracking-[0.2em]">
            Designed &amp; built by Tati Baraka Shayo · Press <kbd className="px-1 border border-border">⌘K</kbd>
          </p>
        </div>
      </div>
    </footer>
  );
}
