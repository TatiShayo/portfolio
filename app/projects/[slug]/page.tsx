import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft, ArrowUpRight, Calendar, ExternalLink, GitBranch,
  Target, Workflow, TrendingUp, BookOpen, MapPin, User,
} from 'lucide-react';
import { getProjectBySlug, getProjectSlugs, getRelatedProjects, projectCategories } from '@/lib/content';
import { SITE_URL } from '@/lib/site';
import { breadcrumbJsonLd, projectArticleJsonLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import ProjectArt from '@/components/ProjectArt';
import TechBadge from '@/components/TechBadge';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Params }): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project not found' };
  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: `${project.title} — Tati Baraka Shayo`,
      description: project.tagline,
      url: `${SITE_URL}/projects/${slug}`,
      type: 'article',
    },
  };
}

const statusLabel: Record<string, { label: string; tone: string }> = {
  live: { label: 'Live', tone: 'border-accent text-accent' },
  completed: { label: 'Completed', tone: 'border-text-primary text-text-primary' },
  archived: { label: 'Archived', tone: 'border-text-tertiary text-text-tertiary' },
  'in-progress': { label: 'In Progress', tone: 'border-accent text-accent' },
};

export default async function ProjectPage(props: { params: Params }) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(slug, 2);
  const status = statusLabel[project.status];

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '' },
          { name: 'Projects', path: '/projects' },
          { name: project.title, path: `/projects/${slug}` },
        ])}
      />
      <JsonLd data={projectArticleJsonLd(project)} />
      <article className="max-w-3xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span>/</span>
          <Link href="/projects" className="hover:text-accent transition-colors">Projects</Link>
          <span>/</span>
          <span className="text-text-secondary">{project.title}</span>
        </nav>

        <div className="editorial-rule-double mb-8" />

        {/* Generative hero art — deterministic per slug */}
        <div className="border border-border mb-8 overflow-hidden bg-bg-card">
          <ProjectArt seed={project.slug} category={project.category} />
        </div>

        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
              {projectCategories[project.category]}
            </span>
            <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border ${status.tone}`}>
              {status.label}
            </span>
            {project.featured && (
              <span className="font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border border-accent text-accent">
                ★ Featured
              </span>
            )}
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black font-heading uppercase tracking-tighter leading-[0.95] text-text-primary mb-4">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-text-secondary font-sans leading-relaxed max-w-2xl">
            {project.tagline}
          </p>

          {/* Meta strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-border">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-tertiary mb-1">
                <User className="h-3 w-3" /> Role
              </dt>
              <dd className="font-mono text-xs text-text-primary font-bold">{project.role}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-tertiary mb-1">
                <Calendar className="h-3 w-3" /> Duration
              </dt>
              <dd className="font-mono text-xs text-text-primary font-bold">{project.duration}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-tertiary mb-1">
                <MapPin className="h-3 w-3" /> Tags
              </dt>
              <dd className="flex flex-wrap gap-1">
                {project.tags.map((t) => (
                  <span key={t} className="font-mono text-[9px] text-text-secondary">#{t}</span>
                ))}
              </dd>
            </div>
          </dl>

          {/* Live / source links */}
          {(project.link || project.github) && (
            <div className="flex flex-wrap gap-3 mt-6">
              {project.link && project.link !== '#' && (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-2 px-4 py-2 bg-text-primary text-bg-primary font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-accent transition-colors"
                >
                  <ExternalLink className="h-3 w-3" /> Live
                </a>
              )}
              {project.github && project.github !== '#' && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-2 px-4 py-2 border border-border text-text-primary font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-text-primary hover:text-bg-primary transition-colors"
                >
                  <GitBranch className="h-3 w-3" /> Source
                </a>
              )}
            </div>
          )}
        </header>

        {/* Intro */}
        <section className="mb-12">
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
            {project.longDescription}
          </p>
        </section>

        {/* Problem */}
        <section className="mb-12">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-5">
            <Target className="h-5 w-5 text-text-primary" />
            <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
              The Problem
            </h2>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed font-sans">
            {project.problem}
          </p>
        </section>

        {/* Approach timeline */}
        <section className="mb-12">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-6">
            <Workflow className="h-5 w-5 text-text-primary" />
            <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
              Approach
            </h2>
          </div>

          <ol className="relative pl-6 border-l-2 border-border space-y-6">
            {project.approach.map((step, i) => (
              <li key={i} className="relative">
                <div className="absolute -left-[27px] top-1 h-3.5 w-3.5 bg-bg-primary border-2 border-text-primary flex items-center justify-center">
                  <span className="font-mono text-[7px] font-bold text-text-primary">{i + 1}</span>
                </div>
                <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-text-primary mb-1.5">
                  {step.label}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed font-sans">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Outcomes */}
        <section className="mb-12">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-6">
            <TrendingUp className="h-5 w-5 text-text-primary" />
            <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
              Outcomes
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {project.outcomes.map((o, i) => (
              <div key={i} className="brutalist-card-sm p-4">
                <div className="font-heading font-black text-lg text-accent mb-1">
                  {o.metric}
                </div>
                <p className="text-xs text-text-secondary leading-relaxed font-sans">
                  {o.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Lessons */}
        <section className="mb-12">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-5">
            <BookOpen className="h-5 w-5 text-text-primary" />
            <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
              What I Learned
            </h2>
          </div>
          <ul className="space-y-2.5">
            {project.lessons.map((lesson, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-text-secondary leading-relaxed font-sans">
                <span className="text-accent font-bold mt-0.5 select-none">—</span>
                <span>{lesson}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Stack */}
        <section className="mb-12">
          <h2 className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary mb-3">
            Tools & Stack
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((t) => (
              <TechBadge key={t} label={t} />
            ))}
          </div>
        </section>

        <div className="editorial-rule my-12" />

        {/* Related */}
        {related.length > 0 && (
          <section className="mb-8">
            <h2 className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary mb-4">
              Related projects
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/projects/${r.slug}`}
                  className="brutalist-card-sm p-4 group block"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-xs font-bold font-heading uppercase text-text-primary group-hover:text-accent transition-colors">
                      {r.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-text-tertiary group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0" />
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed font-sans line-clamp-2">
                    {r.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Back nav */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary hover:text-accent transition-colors"
          >
            <ArrowLeft className="h-3 w-3" /> All projects
          </Link>
          <a
            href={`mailto:tatibaraka@gmail.com?subject=${encodeURIComponent(`About: ${project.title}`)}`}
            className="btn-press inline-flex items-center gap-2 px-4 py-2 border border-border text-text-primary font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-text-primary hover:text-bg-primary transition-colors"
          >
            Talk about this project →
          </a>
        </div>
      </article>
    </main>
  );
}
