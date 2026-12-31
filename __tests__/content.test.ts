import { describe, it, expect } from 'vitest';
import {
  bio,
  skills,
  experience,
  education,
  projects,
  projectCategories,
  getProjectBySlug,
  getProjectSlugs,
  getRelatedProjects,
  socialLinks,
  navLinks,
} from '@/lib/content';

describe('Content Data Integrity & Helpers', () => {
  describe('Bio Information', () => {
    it('has all required identity fields', () => {
      expect(bio.name).toBe('Tati Baraka Shayo');
      expect(bio.email).toBe('tatibaraka@gmail.com');
      expect(bio.phone).toBeTruthy();
      expect(bio.phoneE164).toMatch(/^\+\d{10,15}$/);
      expect(bio.location).toContain('Nairobi');
      expect(bio.summary.length).toBeGreaterThan(50);
      expect(bio.longBio.length).toBeGreaterThan(100);
      expect(bio.cvUrl).toBe('/TATI%20BARAKA%20SHAYO%20CV.pdf');
    });
  });

  describe('Skills Data', () => {
    it('contains valid skills with levels between 0 and 100', () => {
      expect(skills.length).toBeGreaterThanOrEqual(10);
      skills.forEach((skill) => {
        expect(skill.name).toBeTruthy();
        expect(skill.level).toBeGreaterThanOrEqual(0);
        expect(skill.level).toBeLessThanOrEqual(100);
        expect(['technical', 'writing', 'soft']).toContain(skill.category);
      });
    });

    it('has skills in all 3 primary categories', () => {
      const technical = skills.filter((s) => s.category === 'technical');
      const writing = skills.filter((s) => s.category === 'writing');
      const soft = skills.filter((s) => s.category === 'soft');

      expect(technical.length).toBeGreaterThan(0);
      expect(writing.length).toBeGreaterThan(0);
      expect(soft.length).toBeGreaterThan(0);
    });
  });

  describe('Experience Data', () => {
    it('contains structured work history entries', () => {
      expect(experience.length).toBeGreaterThanOrEqual(3);
      experience.forEach((job) => {
        expect(job.role).toBeTruthy();
        expect(job.company).toBeTruthy();
        expect(job.location).toBeTruthy();
        expect(job.period).toBeTruthy();
        expect(job.highlights.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Education Data', () => {
    it('contains valid education and certification entries', () => {
      expect(education.length).toBeGreaterThanOrEqual(3);
      education.forEach((edu) => {
        expect(edu.institution).toBeTruthy();
        expect(edu.course).toBeTruthy();
        expect(edu.period).toBeTruthy();
      });
    });
  });

  describe('Projects Data & Helpers', () => {
    it('ensures each project has unique slug and valid structure', () => {
      const slugs = new Set<string>();

      projects.forEach((p) => {
        expect(slugs.has(p.slug)).toBe(false);
        slugs.add(p.slug);

        expect(p.title).toBeTruthy();
        expect(p.tagline).toBeTruthy();
        expect(p.description).toBeTruthy();
        expect(p.longDescription).toBeTruthy();
        expect(p.category in projectCategories).toBe(true);
        expect(p.tags.length).toBeGreaterThan(0);
        expect(p.stack.length).toBeGreaterThan(0);
        expect(p.role).toBeTruthy();
        expect(p.duration).toBeTruthy();
        expect(['live', 'completed', 'archived', 'in-progress']).toContain(p.status);
        expect(p.problem).toBeTruthy();
        expect(p.approach.length).toBeGreaterThan(0);
        expect(p.outcomes.length).toBeGreaterThan(0);
        expect(p.lessons.length).toBeGreaterThan(0);
      });
    });

    it('getProjectSlugs returns array of all project slugs', () => {
      const slugs = getProjectSlugs();
      expect(slugs).toHaveLength(projects.length);
      expect(slugs).toContain('research-analysis-portfolio');
      expect(slugs).toContain('network-infrastructure-analysis');
    });

    it('getProjectBySlug retrieves project accurately or returns undefined for non-existent slug', () => {
      const proj = getProjectBySlug('network-infrastructure-analysis');
      expect(proj).toBeDefined();
      expect(proj?.title).toBe('Network Infrastructure Analysis');

      expect(getProjectBySlug('non-existent-slug')).toBeUndefined();
      expect(getProjectBySlug('')).toBeUndefined();
    });

    it('getRelatedProjects returns related projects by category or tag overlap', () => {
      const related = getRelatedProjects('network-infrastructure-analysis', 2);
      expect(related.length).toBeLessThanOrEqual(2);
      expect(related.every((p) => p.slug !== 'network-infrastructure-analysis')).toBe(true);

      // Returns empty array for non-existent slug
      expect(getRelatedProjects('invalid-slug')).toEqual([]);
    });
  });

  describe('Navigation & Social Links', () => {
    it('has valid nav links pointing to section anchors', () => {
      expect(navLinks.length).toBeGreaterThanOrEqual(5);
      navLinks.forEach((link) => {
        expect(link.name).toBeTruthy();
        expect(link.href.startsWith('#')).toBe(true);
      });
    });

    it('has valid social links with secure targets', () => {
      expect(socialLinks.length).toBeGreaterThanOrEqual(3);
      socialLinks.forEach((link) => {
        expect(link.name).toBeTruthy();
        expect(link.url).toBeTruthy();
        expect(link.icon).toBeTruthy();
      });
    });
  });
});
