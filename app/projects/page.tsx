import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { projects } from '@/lib/content';
import { breadcrumbJsonLd, projectsCollectionJsonLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import ProjectsBrowser from '@/components/ProjectsBrowser';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Case studies of Tati Baraka Shayo\'s work in research, networking, IT support, and data management.',
  alternates: { canonical: '/projects' },
  openGraph: {
    title: 'Projects — Tati Baraka Shayo',
    description:
      'Case studies of work in research, networking, IT support, and data management.',
    url: `${SITE_URL}/projects`,
    type: 'website',
  },
};

export default function ProjectsIndexPage() {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '' },
          { name: 'Projects', path: '/projects' },
        ])}
      />
      <JsonLd data={projectsCollectionJsonLd(projects)} />
      <div className="max-w-5xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft className="h-3 w-3" /> Back to portfolio
        </Link>

        <div className="editorial-rule-double mb-8" />

        <header className="mb-12">
          <h1 className="text-5xl sm:text-7xl font-black font-heading uppercase tracking-tighter text-text-primary mb-3">
            Projects<span className="text-accent italic">.</span>
          </h1>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-tertiary mb-4">
            Case studies · {projects.length} engagements documented
          </p>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans max-w-2xl">
            Each entry below is a real engagement — what the problem was, how I approached it, and what the outcome was.
            Names of confidential clients have been withheld where appropriate.
          </p>
        </header>

        <ProjectsBrowser projects={projects} />
      </div>
    </main>
  );
}
