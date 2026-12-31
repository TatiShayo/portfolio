import type { Project, ProjectCategory, ProjectStatus } from './content';

export type SortOption = 'default' | 'title-asc' | 'title-desc' | 'featured';

export interface ProjectFilterOptions {
  category?: ProjectCategory | 'all';
  status?: ProjectStatus | 'all';
  tags?: string[];
  searchQuery?: string;
  sortBy?: SortOption;
}

/**
 * Searches projects by checking title, tagline, description, longDescription, tags, and stack.
 */
export function searchProjects(projects: Project[], query: string): Project[] {
  if (!query || !query.trim()) return [...projects];

  const terms = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (terms.length === 0) return [...projects];

  return projects.filter((project) => {
    const searchableContent = [
      project.title,
      project.tagline,
      project.description,
      project.longDescription,
      project.role,
      project.category,
      project.problem,
      ...project.tags,
      ...project.stack,
      ...project.lessons,
      ...project.outcomes.map((o) => `${o.metric} ${o.detail}`),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((term) => searchableContent.includes(term));
  });
}

/**
 * Filters projects based on category, status, tags, and search query.
 */
export function filterProjects(
  projects: Project[],
  options: ProjectFilterOptions = {},
): Project[] {
  const {
    category = 'all',
    status = 'all',
    tags = [],
    searchQuery = '',
    sortBy = 'default',
  } = options;

  let result = [...projects];

  // 1. Search Query filter
  if (searchQuery.trim()) {
    result = searchProjects(result, searchQuery);
  }

  // 2. Category filter
  if (category !== 'all') {
    result = result.filter((p) => p.category === category);
  }

  // 3. Status filter
  if (status !== 'all') {
    result = result.filter((p) => p.status === status);
  }

  // 4. Tags filter (AND combination: project must include all selected tags)
  if (tags.length > 0) {
    result = result.filter((p) => tags.every((t) => p.tags.includes(t)));
  }

  // 5. Sort
  return sortProjects(result, sortBy);
}

/**
 * Sorts a list of projects according to the requested SortOption.
 */
export function sortProjects(projects: Project[], sortBy: SortOption = 'default'): Project[] {
  const copy = [...projects];

  switch (sortBy) {
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'title-desc':
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    case 'featured':
      return copy.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
    case 'default':
    default:
      return copy;
  }
}

/**
 * Extracts and sorts all unique tags by frequency.
 */
export function getUniqueProjectTags(projects: Project[], limit = 20): { tag: string; count: number }[] {
  const tagCounts = new Map<string, number>();

  projects.forEach((p) => {
    p.tags.forEach((t) => {
      tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    });
  });

  return Array.from(tagCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit);
}

/**
 * Extracts unique categories present in the project collection.
 */
export function getAvailableCategories(projects: Project[]): ProjectCategory[] {
  const set = new Set<ProjectCategory>();
  projects.forEach((p) => set.add(p.category));
  return Array.from(set);
}

/**
 * Extracts unique statuses present in the project collection.
 */
export function getAvailableStatuses(projects: Project[]): ProjectStatus[] {
  const set = new Set<ProjectStatus>();
  projects.forEach((p) => set.add(p.status));
  return Array.from(set);
}
