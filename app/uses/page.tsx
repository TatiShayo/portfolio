import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft, Laptop, Monitor, Keyboard, Mouse, Headphones,
  Code, Terminal as TerminalIcon, Globe, Box, Wifi, Lock,
} from 'lucide-react';
import { SITE_URL } from '@/lib/site';
import { breadcrumbJsonLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: '/uses — gear, software, and daily-driver tools',
  description:
    'What I use day-to-day — hardware, software, services, and small habits that compound.',
  alternates: { canonical: '/uses' },
  openGraph: {
    title: '/uses — Tati Baraka Shayo',
    description: 'Hardware, software, and tools I rely on.',
    url: `${SITE_URL}/uses`,
    type: 'profile',
  },
};

const updated = '2026-05-27';

interface Item {
  name: string;
  note: string;
}

interface Group {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: Item[];
}

const groups: Group[] = [
  {
    title: 'Workstation',
    icon: Laptop,
    items: [
      { name: 'Personal laptop', note: 'My primary dev + research machine — Windows + WSL2 for Linux tooling.' },
      { name: 'External monitor', note: 'A second screen is the cheapest productivity upgrade ever invented.' },
      { name: 'Mechanical keyboard', note: 'Tactile switches. The clack is non-negotiable.' },
      { name: 'Wired headphones', note: 'No latency, no charging. Old-school still wins for focus.' },
    ],
  },
  {
    title: 'Editor & dev tools',
    icon: Code,
    items: [
      { name: 'VS Code', note: 'Daily driver. Minimal extensions — Prettier, ESLint, GitLens, Tailwind IntelliSense.' },
      { name: 'Windows Terminal', note: 'PowerShell + WSL Ubuntu tabs side by side.' },
      { name: 'Node.js (LTS)', note: 'For Next.js work and CLI scripts.' },
      { name: 'Git + GitHub', note: 'Tiny commits, clear messages. `git status` muscle memory.' },
    ],
  },
  {
    title: 'Networking & IT',
    icon: Wifi,
    items: [
      { name: 'Cisco Packet Tracer', note: 'For lab work — VLANs, OSPF, ACLs, the CCNA staples.' },
      { name: 'Wireshark', note: 'Ten minutes of capture beats hours of guessing.' },
      { name: 'Nmap', note: 'For network discovery and quick port audits.' },
      { name: 'draw.io', note: 'Network topology diagrams that don\'t require Visio.' },
    ],
  },
  {
    title: 'Research & writing',
    icon: Globe,
    items: [
      { name: 'Google Scholar', note: 'First stop for academic sources.' },
      { name: 'JSTOR + open repositories', note: 'For depth and primary sources.' },
      { name: 'Zotero', note: 'Reference management that doesn\'t fight me.' },
      { name: 'Markdown', note: 'Drafts in Markdown, polish in Word only when the client demands it.' },
      { name: 'Grammarly', note: 'Last-pass spell + grammar check, never a substitute for re-reading.' },
    ],
  },
  {
    title: 'Browser & productivity',
    icon: Monitor,
    items: [
      { name: 'Chromium-based browser', note: 'With uBlock Origin and the bare-minimum extensions.' },
      { name: 'Notion', note: 'For long-running projects that need a workspace.' },
      { name: 'OneDrive', note: 'Sync + collaborative docs at work.' },
      { name: 'Bitwarden', note: 'Password manager. Non-negotiable.' },
    ],
  },
  {
    title: 'Security & privacy hygiene',
    icon: Lock,
    items: [
      { name: '2FA everywhere', note: 'TOTP via an authenticator app, never SMS where avoidable.' },
      { name: 'Full-disk encryption', note: 'BitLocker on Windows, LUKS in Linux labs.' },
      { name: 'Regular backups', note: 'External drive + cloud sync. The 3-2-1 rule isn\'t old, it\'s right.' },
    ],
  },
  {
    title: 'Off the keyboard',
    icon: Headphones,
    items: [
      { name: 'Notebook + pen', note: 'For ticket triage notes and to-do lists. Paper still wins for thinking.' },
      { name: 'Tea, occasionally coffee', note: 'In that order.' },
      { name: 'Walks', note: 'The best debugger I own.' },
    ],
  },
];

export default function UsesPage() {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '' },
          { name: 'Uses', path: '/uses' },
        ])}
      />
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft className="h-3 w-3" /> Back to portfolio
        </Link>

        <div className="editorial-rule-double mb-8" />

        <h1 className="text-5xl sm:text-7xl font-black font-heading uppercase tracking-tighter text-text-primary mb-2">
          /<span className="text-accent italic">uses</span>
        </h1>

        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary mb-2">
          Daily-driver gear, software, and tools
        </p>

        <p className="font-mono text-[10px] text-text-tertiary mb-12">
          Updated <time dateTime={updated}>{updated}</time>
        </p>

        <p className="text-sm text-text-secondary leading-relaxed font-sans mb-10 max-w-2xl">
          Inspired by{' '}
          <a
            href="https://uses.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            uses.tech
          </a>
          . This is the actual stack — not an aspirational one. I update it when something
          genuinely earns its keep, not when I&apos;m chasing a trend.
        </p>

        <div className="space-y-12">
          {groups.map((g) => {
            const Icon = g.icon;
            return (
              <section key={g.title}>
                <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-5">
                  <Icon className="h-5 w-5 text-text-primary" />
                  <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
                    {g.title}
                  </h2>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary ml-auto">
                    {g.items.length} items
                  </span>
                </div>

                <dl className="space-y-3">
                  {g.items.map((item) => (
                    <div key={item.name} className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 sm:gap-4 py-2 border-b border-border/30 last:border-b-0">
                      <dt className="font-mono text-xs font-bold text-text-primary uppercase tracking-wider">
                        {item.name}
                      </dt>
                      <dd className="text-sm text-text-secondary leading-relaxed font-sans">
                        {item.note}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>

        <div className="editorial-rule mt-16 mb-6" />

        <p className="text-xs text-text-tertiary font-sans leading-relaxed">
          Something here you swear by too? Or a tool that would replace one of mine?
          {' '}
          <a
            href="mailto:tatibaraka@gmail.com?subject=/uses%20tip"
            className="text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            Let me know
          </a>.
        </p>
      </div>
    </main>
  );
}
