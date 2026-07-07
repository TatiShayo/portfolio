'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Star } from 'lucide-react';
import type { Project, ProjectCategory, ProjectStatus } from '@/lib/content';
import { projectCategories } from '@/lib/content';
import TechBadge from './TechBadge';
import ProjectArt from './ProjectArt';

const statusBadge: Record<string, { label: string; tone: string }> = {
  live: { label: 'Live', tone: 'border-accent text-accent' },
  completed: { label: 'Completed', tone: 'border-text-primary text-text-primary' },
  archived: { label: 'Archived', tone: 'border-text-tertiary text-text-tertiary' },
  'in-progress': { label: 'In Progress', tone: 'border-accent text-accent' },
};

interface ProjectsBrowserProps {
  projects: Project[];
}

export default function ProjectsBrowser({ projects }: ProjectsBrowserProps) {
  const [filter, setFilter] = useState<ProjectCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Only show categories that actually have projects
  const availableCategories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return Array.from(set);
  }, [projects]);

  const availableStatuses = useMemo(() => {
    const set = new Set(projects.map((p) => p.status));
    return Array.from(set);
  }, [projects]);

  // Tags sorted by frequency so the most useful chips come first
  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([tag]) => tag);
  }, [projects]);

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );

  const hasActiveFilters = filter !== 'all' || statusFilter !== 'all' || selectedTags.length > 0;

  const resetFilters = () => {
    setFilter('all');
    setStatusFilter('all');
    setSelectedTags([]);
  };

  // AND-combined: category ∧ status ∧ every selected tag
  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (filter === 'all' || p.category === filter) &&
          (statusFilter === 'all' || p.status === statusFilter) &&
          selectedTags.every((t) => p.tags.includes(t)),
      ),
    [projects, filter, statusFilter, selectedTags],
  );

  const featured = filtered.find((p) => p.featured);
  const rest = filtered.filter((p) => !p.featured || (featured && p !== featured));

  return (
    <>
      {/* Filter chips */}
      <div className="space-y-3 mb-10 pb-6 border-b border-border">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary mr-2 w-14">
            Category
          </span>
          <FilterChip
            label="All"
            active={filter === 'all'}
            count={projects.length}
            onClick={() => setFilter('all')}
          />
          {availableCategories.map((cat) => (
            <FilterChip
              key={cat}
              label={projectCategories[cat]}
              active={filter === cat}
              count={projects.filter((p) => p.category === cat).length}
              onClick={() => setFilter(cat)}
            />
          ))}
        </div>

        {availableStatuses.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary mr-2 w-14">
              Status
            </span>
            <FilterChip
              label="Any"
              active={statusFilter === 'all'}
              count={projects.length}
              onClick={() => setStatusFilter('all')}
            />
            {availableStatuses.map((s) => (
              <FilterChip
                key={s}
                label={statusBadge[s]?.label ?? s}
                active={statusFilter === s}
                count={projects.filter((p) => p.status === s).length}
                onClick={() => setStatusFilter(s)}
              />
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary mr-2 w-14">
            Tags
          </span>
          {availableTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              aria-pressed={selectedTags.includes(tag)}
              className={`btn-press font-mono text-[9px] uppercase tracking-wider px-2 py-1 border transition-colors ${
                selectedTags.includes(tag)
                  ? 'bg-accent text-white border-accent'
                  : 'border-border/50 text-text-tertiary hover:border-text-primary hover:text-text-primary'
              }`}
            >
              #{tag}
            </button>
          ))}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-press font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-1 text-accent hover:underline underline-offset-2 ml-auto"
            >
              ✕ Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Featured project — full-width */}
      {featured && (
        <AnimatePresence mode="wait">
          <motion.div
            key={featured.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="mb-8"
          >
            <FeaturedCard project={featured} />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Grid of remaining projects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {rest.map((p, idx) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
            >
              <ProjectCard project={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center font-mono text-xs text-text-tertiary uppercase tracking-widest">
          No projects match those filters.{' '}
          <button
            type="button"
            onClick={resetFilters}
            className="text-accent font-bold hover:underline underline-offset-2"
          >
            Reset
          </button>
        </div>
      )}
    </>
  );
}

function FilterChip({
  label,
  active,
  count,
  onClick,
}: {
  label: string;
  active: boolean;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-press inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors ${
        active
          ? 'bg-text-primary text-bg-primary border-text-primary'
          : 'border-border text-text-secondary hover:border-text-primary hover:text-text-primary'
      }`}
    >
      {label}
      <span className={`text-[9px] ${active ? 'opacity-60' : 'text-text-tertiary'}`}>
        {count}
      </span>
    </button>
  );
}

function FeaturedCard({ project }: { project: Project }) {
  const status = statusBadge[project.status];
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="brutalist-card block p-6 md:p-8 group"
    >
      <div className="border border-border/40 mb-5 overflow-hidden max-h-28 group-hover:border-accent/50 transition-colors">
        <ProjectArt seed={project.slug} category={project.category} />
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Star className="h-3.5 w-3.5 text-accent" />
        <span className="font-mono text-[9px] uppercase tracking-widest text-accent font-bold">
          Featured
        </span>
        <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border ${status.tone}`}>
          {status.label}
        </span>
      </div>

      <h2 className="text-2xl sm:text-3xl font-black font-heading uppercase tracking-tight text-text-primary group-hover:text-accent transition-colors mb-2">
        {project.title}
      </h2>

      <p className="text-sm text-text-secondary leading-relaxed font-sans mb-5 max-w-2xl">
        {project.tagline}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {project.stack.slice(0, 6).map((t) => (
          <TechBadge key={t} label={t} />
        ))}
        {project.stack.length > 6 && (
          <span className="font-mono text-[9px] text-text-tertiary self-center">
            +{project.stack.length - 6} more
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
          Read case study
        </span>
        <ArrowUpRight className="h-5 w-5 text-text-primary group-hover:text-accent group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
      </div>
    </Link>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const status = statusBadge[project.status];
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="brutalist-card-sm block p-5 h-full group"
    >
      <div className="border border-border/40 mb-4 overflow-hidden max-h-20 group-hover:border-accent/50 transition-colors">
        <ProjectArt seed={project.slug} category={project.category} />
      </div>
      <div className="flex items-center justify-between mb-3">
        <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border ${status.tone}`}>
          {status.label}
        </span>
        <ArrowUpRight className="h-4 w-4 text-text-tertiary group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </div>

      <h3 className="text-base font-black font-heading uppercase text-text-primary group-hover:text-accent transition-colors mb-2">
        {project.title}
      </h3>

      <p className="text-xs text-text-secondary leading-relaxed font-sans mb-3 line-clamp-3">
        {project.tagline}
      </p>

      <div className="flex flex-wrap gap-1 pt-3 border-t border-border">
        {project.tags.slice(0, 3).map((t) => (
          <span key={t} className="font-mono text-[9px] text-text-tertiary">
            #{t}
          </span>
        ))}
      </div>
    </Link>
  );
}
