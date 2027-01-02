import { Fragment } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft, ArrowUpRight, Calendar, ExternalLink, GitBranch,
  Target, Workflow, TrendingUp, BookOpen, MapPin, User, Layers,
} from 'lucide-react';
import { getProjectBySlug, getProjectSlugs, getRelatedProjects, projectCategories, getStatusMeta } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { breadcrumbJsonLd, projectArticleJsonLd, webPageJsonLd } from '@/lib/schema';
import JsonLd from '@/components/JsonLd';
import ProjectArt from '@/components/ProjectArt';
import TechBadge from '@/components/TechBadge';

type Params = Promise<{ slug: string }>;

// generateStaticParams only pre-renders known slugs. Without this, any unknown
// /projects/<anything> renders on demand — and generateMetadata returned a
// valid 200 titled "Project not found", i.e. an indexable soft-404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Params }): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  // Call notFound() here as well, so the metadata request 404s instead of
  // serving a crawlable "Project not found" title.
  if (!project) notFound();
  const socialTitle = `${project.title} — Tati Baraka Shayo`;
  const base = pageMetadata({
    path: `/projects/${slug}`,
    socialTitle,
    description: project.tagline,
  });
  return {
    ...base,
    title: project.title,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: project.datePublished,
      modifiedTime: project.dateModified,
      authors: ['Tati Baraka Shayo'],
      tags: project.tags,
    },
  };
}

export default async function ProjectPage(props: { params: Params }) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(slug, 2);
  const status = getStatusMeta(project.status);
  const url = `/projects/${slug}`;

  return (
    <main className="min-h-screen pt-24 pb-16 px-4">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '' },
          { name: 'Projects', path: '/projects' },
          { name: project.title, path: url },
        ])}
      />
      <JsonLd data={webPageJsonLd(url, project.title, project.tagline)} />
      <JsonLd data={projectArticleJsonLd(project)} />
      <article className="max-w-3xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/projects" className="hover:text-accent transition-colors">Projects</Link>
          <span aria-hidden="true">/</span>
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

          <h1 className="[overflow-wrap:anywhere] text-[clamp(1.6rem,8vw,2.25rem)] sm:text-5xl md:text-6xl font-black font-heading uppercase tracking-tighter leading-[0.95] text-text-primary mb-4">
            {/* Let a domain in the title break before its dot, not mid-word. */}
            {project.title.split(/(?=\.)/).map((part, i) => (
              <Fragment key={i}>
                {i > 0 && <wbr />}
                {part}
              </Fragment>
            ))}
          </h1>

          <p className="text-base sm:text-lg text-text-secondary font-sans leading-relaxed max-w-2xl">
            {project.tagline}
          </p>

          {/* Meta strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-border">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-tertiary mb-1">
                <User className="h-3 w-3" aria-hidden="true" /> Role
              </dt>
              <dd className="font-mono text-xs text-text-primary font-bold">{project.role}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-tertiary mb-1">
                <Calendar className="h-3 w-3" aria-hidden="true" /> Duration
              </dt>
              <dd className="font-mono text-xs text-text-primary font-bold">{project.duration}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-text-tertiary mb-1">
                <MapPin className="h-3 w-3" aria-hidden="true" /> Tags
              </dt>
              <dd className="flex flex-wrap gap-1">
                {project.tags.map((t) => (
                  <span key={t} className="font-mono text-[9px] text-text-secondary">#{t}</span>
                ))}
              </dd>
            </div>
          </dl>

          {/* Last updated — surfaced for readers and used as dateModified */}
          <p className="mt-4 font-mono text-[9px] uppercase tracking-widest text-text-tertiary">
            Case study last updated{' '}
            <time dateTime={project.dateModified}>
              {new Date(project.dateModified).toLocaleDateString('en-KE', {
                year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
              })}
            </time>
          </p>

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
                  <ExternalLink className="h-3 w-3" aria-hidden="true" /> Live
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {project.github && project.github !== '#' && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-2 px-4 py-2 border border-border text-text-primary font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-text-primary hover:text-bg-primary transition-colors"
                >
                  <GitBranch className="h-3 w-3" aria-hidden="true" /> Source
                  <span className="sr-only"> (opens in a new tab)</span>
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

          {/* The node is positioned from the <li>, which starts 26px in (2px
              border + pl-6). Rail centre (1px) minus half the node (7px) minus
              that inset = -32px. */}
          <ol className="relative pl-6 border-l-2 border-border space-y-6">
            {project.approach.map((step, i) => (
              <li key={step.label} className="relative">
                <div className="absolute -left-[32px] top-1 h-3.5 w-3.5 bg-bg-primary border-2 border-text-primary flex items-center justify-center">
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
            {project.outcomes.map((o) => (
              <div key={o.metric} className="brutalist-card-sm p-4">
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
            {project.lessons.map((lesson) => (
              <li key={lesson} className="flex items-start gap-3 text-sm text-text-secondary leading-relaxed font-sans">
                <span className="text-accent font-bold mt-0.5 select-none" aria-hidden="true">—</span>
                <span>{lesson}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Stack */}
        <section className="mb-12">
          <h2 className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary mb-3">
            Tools &amp; Stack
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((t) => (
              <TechBadge key={t} label={t} />
            ))}
          </div>
        </section>

        {/* Further reading — honest attribution and external context. */}
        {project.furtherReading && project.furtherReading.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-3 pb-3 border-b-2 border-border mb-5">
              <Layers className="h-5 w-5 text-text-primary" aria-hidden="true" />
              <h2 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
                Further reading
              </h2>
            </div>
            <ul className="space-y-3">
              {project.furtherReading.map((item) => (
                <li key={item.url} className="flex items-start gap-3">
                  <span className="text-accent font-bold mt-0.5 select-none" aria-hidden="true">—</span>
                  <div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-text-primary font-bold hover:text-accent transition-colors font-sans underline-offset-4 hover:underline"
                    >
                      {item.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <p className="font-mono text-[10px] text-text-tertiary uppercase tracking-wider mt-0.5">
                      {item.source}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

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
