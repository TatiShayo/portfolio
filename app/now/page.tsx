import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Calendar, MapPin, Coffee, BookOpen, Wrench } from 'lucide-react';
import { SITE_URL } from '@/lib/site';
import { breadcrumbJsonLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: '/now — Tati Baraka Shayo',
  description: "What Tati is focused on right now — current work, study, and reading.",
  alternates: { canonical: '/now' },
  openGraph: {
    title: '/now — Tati Baraka Shayo',
    description: "What Tati is focused on right now — current work, study, and reading.",
    url: `${SITE_URL}/now`,
    type: 'profile',
  },
};

// Hardcoded for now — bump the `updated` date when you change anything.
// Convention: https://nownownow.com/about
const updated = '2026-05-26';

const sections = [
  {
    icon: Wrench,
    title: 'Currently working on',
    items: [
      'Finishing my B.Sc. IT internship requirement at JKUAT.',
      'Polishing this portfolio — security headers, accessibility, Cmd+K.',
      'Open to part-time IT support and research-writing engagements.',
    ],
  },
  {
    icon: BookOpen,
    title: 'Studying / reading',
    items: [
      'CCNA refresh — VLANs, OSPF, ACLs.',
      'Practical security: writing CSP, hardening Linux servers.',
      'Long-form technical writing — readability, structure, source verification.',
    ],
  },
  {
    icon: Coffee,
    title: 'Off the screen',
    items: [
      'Sketching, music, and Drama Club throwbacks.',
      'Long walks in Kasarani.',
      'Trying to drink less coffee. Losing.',
    ],
  },
];

export default function NowPage() {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '' },
          { name: 'Now', path: '/now' },
        ])}
      />
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to portfolio
        </Link>

        <div className="editorial-rule-double mb-8" />

        <h1 className="text-5xl sm:text-7xl font-black font-heading uppercase tracking-tighter text-text-primary mb-2">
          /<span className="text-accent italic">now</span>
        </h1>

        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary mb-2">
          What I&apos;m focused on right now
        </p>

        <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] text-text-tertiary mb-12">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3 w-3" />
            Updated <time dateTime={updated}>{updated}</time>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3" />
            Nairobi, Kenya
          </span>
        </div>

        <div className="space-y-10">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <section key={s.title}>
                <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-5">
                  <Icon className="h-5 w-5 text-text-primary" />
                  <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
                    {s.title}
                  </h2>
                </div>
                <ul className="space-y-3">
                  {s.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-text-secondary leading-relaxed font-sans">
                      <span className="text-accent font-bold mt-0.5 select-none">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="editorial-rule mt-16 mb-6" />

        <p className="text-xs text-text-tertiary font-sans leading-relaxed">
          This is a{' '}
          <a
            href="https://nownownow.com/about"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            /now page
          </a>
          {' '}— a snapshot of where my attention is, not a backlog. If you&apos;re reading this and want to chat,{' '}
          <a
            href="mailto:tatibaraka@gmail.com"
            className="text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            reach out
          </a>.
        </p>
      </div>
    </main>
  );
}
