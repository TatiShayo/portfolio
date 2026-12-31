import { describe, it, expect } from 'vitest';
import { projects } from '@/lib/content';
import {
  searchProjects,
  filterProjects,
  sortProjects,
  getUniqueProjectTags,
  getAvailableCategories,
  getAvailableStatuses,
} from '@/lib/project-utils';

describe('Project Utils Module', () => {
  describe('searchProjects', () => {
    it('returns all projects when query is empty or whitespace', () => {
      expect(searchProjects(projects, '')).toHaveLength(projects.length);
      expect(searchProjects(projects, '   ')).toHaveLength(projects.length);
    });

    it('matches by title', () => {
      const results = searchProjects(projects, 'Network Infrastructure');
      expect(results).toHaveLength(1);
      expect(results[0].slug).toBe('network-infrastructure-analysis');
    });

    it('matches by tech stack item', () => {
      const results = searchProjects(projects, 'Wireshark');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].stack).toContain('Wireshark');
    });

    it('matches by tag', () => {
      const results = searchProjects(projects, 'Research');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some((p) => p.tags.includes('Research'))).toBe(true);
    });

    it('handles multiple search terms (AND logic across terms)', () => {
      const results = searchProjects(projects, 'Cisco VLAN');
      expect(results).toHaveLength(1);
      expect(results[0].slug).toBe('network-infrastructure-analysis');
    });

    it('is case-insensitive', () => {
      const lower = searchProjects(projects, 'knowledge base');
      const upper = searchProjects(projects, 'KNOWLEDGE BASE');
      expect(lower).toEqual(upper);
      expect(lower.length).toBeGreaterThan(0);
    });

    it('returns empty array when no projects match', () => {
      const results = searchProjects(projects, 'NonExistentTechnologyXYZ12345');
      expect(results).toHaveLength(0);
    });
  });

  describe('filterProjects', () => {
    it('filters by category', () => {
      const research = filterProjects(projects, { category: 'research' });
      expect(research.every((p) => p.category === 'research')).toBe(true);
      expect(research.length).toBeGreaterThan(0);

      const support = filterProjects(projects, { category: 'support' });
      expect(support.every((p) => p.category === 'support')).toBe(true);
    });

    it('filters by status', () => {
      const live = filterProjects(projects, { status: 'live' });
      expect(live.every((p) => p.status === 'live')).toBe(true);

      const completed = filterProjects(projects, { status: 'completed' });
      expect(completed.every((p) => p.status === 'completed')).toBe(true);
    });

    it('filters by tags', () => {
      const tagged = filterProjects(projects, { tags: ['Networking'] });
      expect(tagged.every((p) => p.tags.includes('Networking'))).toBe(true);
    });

    it('combines category, status, tags, and search query', () => {
      const result = filterProjects(projects, {
        category: 'networking',
        status: 'completed',
        tags: ['Security'],
        searchQuery: 'Topology',
      });

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe('network-infrastructure-analysis');
    });

    it('returns all projects when all filter options are "all" or empty', () => {
      const result = filterProjects(projects, {
        category: 'all',
        status: 'all',
        tags: [],
        searchQuery: '',
      });
      expect(result).toHaveLength(projects.length);
    });
  });

  describe('sortProjects', () => {
    it('sorts alphabetically by title ascending', () => {
      const sorted = sortProjects(projects, 'title-asc');
      for (let i = 0; i < sorted.length - 1; i++) {
        expect(sorted[i].title.localeCompare(sorted[i + 1].title)).toBeLessThanOrEqual(0);
      }
    });

    it('sorts alphabetically by title descending', () => {
      const sorted = sortProjects(projects, 'title-desc');
      for (let i = 0; i < sorted.length - 1; i++) {
        expect(sorted[i].title.localeCompare(sorted[i + 1].title)).toBeGreaterThanOrEqual(0);
      }
    });

    it('sorts featured projects first', () => {
      const sorted = sortProjects(projects, 'featured');
      const featuredCount = sorted.filter((p) => p.featured).length;
      for (let i = 0; i < featuredCount; i++) {
        expect(sorted[i].featured).toBe(true);
      }
    });

    it('preserves default ordering when sortBy is "default"', () => {
      const sorted = sortProjects(projects, 'default');
      expect(sorted.map((p) => p.slug)).toEqual(projects.map((p) => p.slug));
    });
  });

  describe('getUniqueProjectTags', () => {
    it('extracts unique tags sorted by frequency', () => {
      const tags = getUniqueProjectTags(projects);
      expect(tags.length).toBeGreaterThan(0);

      // Verify descending order of counts
      for (let i = 0; i < tags.length - 1; i++) {
        expect(tags[i].count).toBeGreaterThanOrEqual(tags[i + 1].count);
      }
    });

    it('respects the limit argument', () => {
      const limited = getUniqueProjectTags(projects, 3);
      expect(limited.length).toBeLessThanOrEqual(3);
    });
  });

  describe('getAvailableCategories and getAvailableStatuses', () => {
    it('extracts valid categories existing in projects dataset', () => {
      const categories = getAvailableCategories(projects);
      expect(categories).toContain('research');
      expect(categories).toContain('networking');
      expect(categories.length).toBeGreaterThan(0);
    });

    it('extracts valid statuses existing in projects dataset', () => {
      const statuses = getAvailableStatuses(projects);
      expect(statuses).toContain('completed');
      expect(statuses.length).toBeGreaterThan(0);
    });
  });
});
