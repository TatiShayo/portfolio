'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Star, Search, X } from 'lucide-react';
import type { Project, ProjectCategory, ProjectStatus } from '@/lib/content';
import { projectCategories, getStatusMeta } from '@/lib/content';
import {
  filterProjects,
  getUniqueProjectTags,
  getAvailableCategories,
  getAvailableStatuses,
  type SortOption,
} from '@/lib/project-utils';
import TechBadge from './TechBadge';
import ProjectArt from './ProjectArt';
import ErrorBoundary from './ErrorBoundary';

interface ProjectsBrowserProps {
  projects: Project[];
}

function ProjectsBrowserContent({ projects }: ProjectsBrowserProps) {
  const [filter, setFilter] = useState<ProjectCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const availableCategories = useMemo(() => getAvailableCategories(projects), [projects]);
  const availableStatuses = useMemo(() => getAvailableStatuses(projects), [projects]);
  const availableTags = useMemo(
    () => getUniqueProjectTags(projects, 36).map((t) => t.tag),
    [projects],
  );

  // The results live region must stay mounted so assistive tech also works.
  const resultsRef = useRef<HTMLDivElement>(null);

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );

  const filtersAreActive =
    filter !== 'all' ||
    statusFilter !== 'all' ||
    selectedTags.length > 0 ||
    searchQuery.trim().length > 0;

  // Sort is a display preference, not a filter. Conflating the two made a
  // "✕ Reset filters" button appear while nothing was actually filtered, and
  // made clicking it silently discard the user's sort choice.
  const hasModifications = filtersAreActive || sortBy !== 'default';

  const resetFilters = () => {
    setFilter('all');
    setStatusFilter('all');
    setSelectedTags([]);
    setSearchQuery('');
    setSortBy('default');
    // The reset button unmounts itself, so focus must be moved explicitly or
    // it drops to <body> and keyboard users restart their whole journey.
    requestAnimationFrame(() => resultsRef.current?.focus());
  };

  const filtered = useMemo(
    () =>
      filterProjects(projects, {
        category: filter,
        status: statusFilter,
        tags: selectedTags,
        searchQuery,
        sortBy,
      }),
    [projects, filter, statusFilter, selectedTags, searchQuery, sortBy],
  );

  const featured = filtered.find((p) => p.featured);
  const rest = filtered.filter((p) => p !== featured);

  const trimmedQuery = searchQuery.trim();

  return (
    <div className="space-y-8">
      {/* Search and Sort controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-border">
        {/* Search input */}
        <div className="md:col-span-8 relative">
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 h-4 w-4 text-text-tertiary pointer-events-none" />
            <input
              id="project-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, stack, role, or keywords (e.g. Rust, Go, Python, Next.js, Cisco, research)..."
              className="w-full pl-10 pr-10 py-2.5 bg-bg-card border border-border text-xs font-mono text-text-primary placeholder:text-text-tertiary outline-none focus:border-accent transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-3 text-text-tertiary hover:text-accent transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sort selector */}
        <div className="md:col-span-4 flex items-center gap-2">
          <label htmlFor="project-sort" className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary whitespace-nowrap">
            Sort
          </label>
          <select
            id="project-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full py-2.5 px-3 bg-bg-card border border-border text-xs font-mono text-text-primary outline-none focus:border-accent transition-colors cursor-pointer"
          >
            <option value="default">Default Order</option>
            <option value="featured">Featured First</option>
            <option value="title-asc">Title (A → Z)</option>
            <option value="title-desc">Title (Z → A)</option>
          </select>
        </div>
      </div>

      {/* Filter chips */}
      <div className="space-y-3 pb-6 border-b border-border">
        {/* Category row — a radiogroup, because exactly one can be active. */}
        <div
          role="group"
          aria-labelledby="projects-filter-category"
          className="flex flex-wrap items-center gap-2"
        >
          <span id="projects-filter-category" className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary mr-2 w-14">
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

        {/* Status row */}
        {availableStatuses.length > 1 && (
          <div
            role="group"
            aria-labelledby="projects-filter-status"
            className="flex flex-wrap items-center gap-2"
          >
            <span id="projects-filter-status" className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary mr-2 w-14">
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
                label={getStatusMeta(s).label}
                active={statusFilter === s}
                count={projects.filter((p) => p.status === s).length}
                onClick={() => setStatusFilter(s)}
              />
            ))}
          </div>
        )}

        {/* Tags row — multi-select, so aria-pressed rather than radio. */}
        <div
          role="group"
          aria-labelledby="projects-filter-tags"
          className="flex flex-wrap items-center gap-2"
        >
          <span id="projects-filter-tags" className="font-mono text-[9px] uppercase tracking-widest text-text-tertiary mr-2 w-14">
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
                  ? 'bg-accent text-accent-on border-accent'
                  : 'border-border-strong text-text-tertiary hover:border-text-primary hover:text-text-primary'
              }`}
            >
              #{tag}
            </button>
          ))}
          {/* Kept permanently mounted — conditional rendering dropped focus to
              <body> the instant the user activated it. */}
          <button
            type="button"
            onClick={resetFilters}
            hidden={!hasModifications}
            className={`btn-press font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-1 text-accent hover:underline underline-offset-2 ml-auto ${hasModifications ? '' : 'pointer-events-none'}`}
          >
            ✕ Reset all
          </button>
        </div>
      </div>

      {/* Results counter — the live region for every filter interaction. */}
      <div
        ref={resultsRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        tabIndex={-1}
        className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-text-tertiary"
      >
        <span>
          Showing {filtered.length} of {projects.length} projects
        </span>
        {trimmedQuery && (
          <span className="text-accent font-bold">
            Matching &ldquo;{trimmedQuery}&rdquo;
          </span>
        )}
      </div>

      {/* Featured project — full-width. AnimatePresence must stay mounted and
          the conditional live on the child, otherwise React unmounts it in the
          same commit the child would exit and the exit animation never runs. */}
      <AnimatePresence mode="wait">
        {featured && (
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
        )}
      </AnimatePresence>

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

      <div aria-live="polite">
        {filtered.length === 0 && (
          <div className="py-16 text-center font-mono border border-border-strong bg-bg-card/50 p-8 space-y-3">
            <p className="text-xs text-text-secondary uppercase tracking-wider">
              No projects match your current filters or search terms.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2 bg-accent text-accent-on font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-accent-hover transition-colors"
            >
              <X className="h-3 w-3" /> Reset all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectsBrowser(props: ProjectsBrowserProps) {
  return (
    <ErrorBoundary componentName="ProjectsBrowser">
      <ProjectsBrowserContent {...props} />
    </ErrorBoundary>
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
      // Single-select filter group — expose the state, and give it a
      // non-colour cue (the check glyph) alongside the colour swap.
      aria-pressed={active}
      className={`btn-press inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors ${
        active
          ? 'bg-text-primary text-bg-primary border-text-primary'
          : 'border-border-strong text-text-secondary hover:border-text-primary hover:text-text-primary'
      }`}
    >
      {active && <span aria-hidden="true">✓</span>}
      {label}
      <span className={active ? 'opacity-60' : 'text-text-tertiary'}>{count}</span>
    </button>
  );
}

function FeaturedCard({ project }: { project: Project }) {
  const status = getStatusMeta(project.status);
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="brutalist-card block p-6 md:p-8 group"
    >
      <div className="border border-border-strong mb-5 overflow-hidden max-h-28 group-hover:border-accent/50 transition-colors">
        <ProjectArt seed={project.slug} category={project.category} />
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Star className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        <span className="font-mono text-[9px] uppercase tracking-widest text-accent font-bold">
          Featured
        </span>
        <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border ${status.tone}`}>
          {status.label}
        </span>
      </div>

      <h2 className="text-xl sm:text-3xl [overflow-wrap:anywhere] font-black font-heading uppercase tracking-tight text-text-primary group-hover:text-accent transition-colors mb-2">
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
  const status = getStatusMeta(project.status);
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="brutalist-card-sm block p-5 h-full group"
    >
      <div className="border border-border-strong mb-4 overflow-hidden max-h-20 group-hover:border-accent/50 transition-colors">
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
