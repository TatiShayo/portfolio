import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Download, FileJson } from 'lucide-react';
import { bio, skills, experience, education } from '@/lib/content';
import { SITE_HOST } from '@/lib/site';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbJsonLd, cvProfileJsonLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import PrintButton from '@/components/PrintButton';

export const metadata: Metadata = {
  title: 'CV — text-only, ATS-friendly',
  ...pageMetadata({
    path: '/cv',
    socialTitle: 'CV — Tati Baraka Shayo',
    description:
      'A plain-text version of Tati Baraka Shayo\'s CV that ATS scanners and crawlers parse cleanly.',
    type: 'profile',
  }),
};

const techSkills = skills.filter((s) => s.category === 'technical');
const writingSkills = skills.filter((s) => s.category === 'writing');
const softSkills = skills.filter((s) => s.category === 'soft');

export default function CvPage() {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4 bg-bg-primary">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '' },
          { name: 'CV', path: '/cv' },
        ])}
      />
      <JsonLd data={cvProfileJsonLd()} />
      <div className="max-w-3xl mx-auto">
        {/* Tools row — hidden on print */}
        <div className="no-print flex items-center justify-between gap-3 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary hover:text-accent transition-colors"
          >
            <ArrowLeft className="h-3 w-3" /> Back to portfolio
          </Link>
          <div className="flex flex-wrap gap-2">
            <a
              href="/TATI%20BARAKA%20SHAYO%20CV.pdf"
              download
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[10px] font-bold uppercase tracking-wider"
            >
              <Download className="h-3 w-3" />
              PDF
            </a>
            <a
              href="/api/resume.json"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 border border-border text-text-secondary hover:bg-text-primary hover:text-bg-primary transition-colors font-mono text-[10px] font-bold uppercase tracking-wider"
            >
              <FileJson className="h-3 w-3" />
              JSON Resume
            </a>
          </div>
        </div>

        <div className="editorial-rule-double mb-6 no-print" />

        <p className="no-print font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary mb-8">
          Text-only · ATS-friendly · use <kbd className="px-1 border border-border">Ctrl+P</kbd> to print
        </p>

        {/* Header */}
        <header className="mb-8 pb-4 border-b-2 border-border">
          <h1 className="text-3xl sm:text-5xl font-black font-heading uppercase tracking-tighter text-text-primary">
            {bio.name}
          </h1>
          <p className="text-base text-text-secondary mt-1 font-sans">{bio.tagline}</p>
          <div className="mt-3 font-sans text-sm text-text-primary space-y-0.5">
            <div>{bio.location}</div>
            <div>
              <a href={`mailto:${bio.email}`} className="text-accent hover:underline">{bio.email}</a>
              {' · '}
              <a href={`tel:${bio.phoneE164}`} className="text-accent hover:underline">{bio.phone}</a>
            </div>
            <div className="text-text-tertiary text-xs">
              linkedin.com/in/tatibaraka · github.com/tatibaraka
            </div>
          </div>
        </header>

        {/* Summary */}
        <Section title="Professional Summary">
          <p className="text-sm text-text-secondary leading-relaxed font-sans">
            {bio.summary}
          </p>
        </Section>

        {/* Experience */}
        <Section title="Experience">
          <div className="space-y-6">
            {experience.map((e) => (
              <div key={e.role + e.company}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-text-primary font-sans">
                    {e.role} <span className="text-text-tertiary font-normal">— {e.company}</span>
                  </h3>
                  <span className="font-mono text-xs text-text-tertiary">
                    {e.period} · {e.location}
                  </span>
                </div>
                <ul className="mt-2 space-y-1 list-disc list-inside text-sm text-text-secondary font-sans leading-relaxed">
                  {e.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* Education */}
        <Section title="Education & Certifications">
          <div className="space-y-3">
            {education.map((ed, i) => (
              <div key={i}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-text-primary font-sans">
                    {ed.course}
                  </h3>
                  <span className="font-mono text-xs text-text-tertiary">{ed.period}</span>
                </div>
                <p className="text-sm text-text-secondary font-sans">{ed.institution}</p>
                {ed.details && (
                  <p className="text-xs text-text-tertiary italic font-sans mt-0.5">{ed.details}</p>
                )}
              </div>
            ))}
          </div>
        </Section>

        {/* Skills */}
        <Section title="Skills">
          <div className="space-y-3 text-sm font-sans">
            <SkillRow label="Technical & Systems" items={techSkills.map((s) => s.name)} />
            <SkillRow label="Writing & Research" items={writingSkills.map((s) => s.name)} />
            <SkillRow label="Communication" items={softSkills.map((s) => s.name)} />
          </div>
        </Section>

        {/* Footer */}
        <footer className="mt-12 pt-4 border-t border-border text-center font-mono text-[10px] text-text-tertiary uppercase tracking-widest">
          Current version of this CV — printed from {SITE_HOST}/cv
        </footer>

        <div className="no-print mt-8 flex justify-end">
          <PrintButton />
        </div>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xs font-black font-mono uppercase tracking-widest text-text-primary mb-3 pb-1 border-b border-border">
        {title}
      </h2>
      {children}
    </section>
  );
}

function SkillRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <span className="font-bold text-text-primary">{label}: </span>
      <span className="text-text-secondary">{items.join(' · ')}</span>
    </div>
  );
}
