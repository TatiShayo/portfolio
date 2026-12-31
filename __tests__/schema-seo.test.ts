import { describe, it, expect } from 'vitest';
import { projects, getStatusMeta, projectStatusMeta, bio } from '@/lib/content';
import type { ProjectStatus } from '@/lib/content';
import {
  breadcrumbJsonLd,
  projectArticleJsonLd,
  projectsCollectionJsonLd,
  cvProfileJsonLd,
  webSiteJsonLd,
  webPageJsonLd,
} from '@/lib/schema';
import { SITE_URL } from '@/lib/site';

/**
 * Regression tests for the audit-and-fix pass.
 *
 * Each `describe` block corresponds to a real defect that shipped at least once
 * — the assertions are deliberately written so a regression fails loudly.
 */

describe('Project content model', () => {
  it('every project carries the dates Article JSON-LD requires', () => {
    for (const p of projects) {
      expect(p.datePublished, `${p.slug} datePublished`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.dateModified, `${p.slug} dateModified`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      // dateModified must never predate datePublished.
      expect(
        new Date(p.dateModified).getTime(),
        `${p.slug} modified before published`,
      ).toBeGreaterThanOrEqual(new Date(p.datePublished).getTime());
    }
  });

  it('uses unique slugs', () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('declares furtherReading links as absolute https URLs', () => {
    for (const p of projects) {
      for (const link of p.furtherReading ?? []) {
        expect(link.url, `${p.slug}: ${link.title}`).toMatch(/^https:\/\//);
        expect(link.title.length).toBeGreaterThan(0);
        expect(link.source.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('Shared status metadata (was duplicated across 3 files)', () => {
  it('covers every ProjectStatus value', () => {
    const all: ProjectStatus[] = ['live', 'completed', 'archived', 'in-progress'];
    for (const s of all) {
      expect(projectStatusMeta[s], `missing ${s}`).toBeDefined();
      expect(projectStatusMeta[s].label).toBeTruthy();
      expect(projectStatusMeta[s].tone).toBeTruthy();
    }
  });

  it('getStatusMeta returns a tone even for an unmapped value', () => {
    // Typed access can't express this, but the guard exists so a future status
    // value can never ship `undefined` into a className and white-screen.
    const meta = getStatusMeta('not-a-status' as ProjectStatus);
    expect(meta.label).toBeTruthy();
    expect(meta.tone).toBeTruthy();
  });
});

describe('Article JSON-LD completeness', () => {
  const project = projects[0];

  it('includes the fields Google requires for Article rich results', () => {
    const ld = projectArticleJsonLd(project) as Record<string, unknown>;
    expect(ld['@type']).toBe('Article');
    expect(ld.datePublished).toBe(project.datePublished);
    expect(ld.dateModified).toBe(project.dateModified);
    expect(ld.image).toBeDefined();
    expect(ld.inLanguage).toBe('en-KE');
    expect(ld.wordCount).toBeGreaterThan(0);
  });

  it('publishes an Organization carrying a logo, not a bare Person', () => {
    const ld = projectArticleJsonLd(project) as { publisher: Record<string, unknown> };
    // A Person `publisher` is ignored for Article eligibility.
    expect(ld.publisher['@type']).toBe('Organization');
    expect(ld.publisher.logo).toMatchObject({ '@type': 'ImageObject' });
  });

  it('correlates the Article with its WebPage via @id rather than duplicating identity', () => {
    const article = projectArticleJsonLd(project) as { mainEntityOfPage: { '@id': string } };
    const page = webPageJsonLd(`/projects/${project.slug}`, project.title, project.tagline) as { '@id': string };
    expect(article.mainEntityOfPage['@id']).toBe(page['@id']);
  });

  it('emits absolute URLs', () => {
    const ld = JSON.stringify(projectArticleJsonLd(project));
    expect(ld).toContain(SITE_URL);
    expect(ld).not.toContain('"url":"/');
  });
});

describe('BreadcrumbList JSON-LD', () => {
  it('positions every item and resolves absolute URLs', () => {
    const ld = breadcrumbJsonLd([
      { name: 'Home', path: '' },
      { name: 'Projects', path: '/projects' },
      { name: 'A project', path: '/projects/a-project' },
    ]) as { itemListElement: Array<{ position: number; item: string }> };

    expect(ld.itemListElement).toHaveLength(3);
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(ld.itemListElement[0].item).toBe(`${SITE_URL}/`);
    expect(ld.itemListElement[2].item).toBe(`${SITE_URL}/projects/a-project`);
  });

  it('derives an @id from the last crumb so repeated renders are deduplicable', () => {
    const ld = breadcrumbJsonLd([
      { name: 'Home', path: '' },
      { name: 'CV', path: '/cv' },
    ]) as { '@id': string };
    expect(ld['@id']).toBe(`${SITE_URL}/cv#breadcrumb`);
  });
});

describe('Other structured data', () => {
  it('CollectionPage reports the item count', () => {
    const ld = projectsCollectionJsonLd(projects) as {
      mainEntity: { numberOfItems: number; itemListElement: unknown[] };
    };
    expect(ld.mainEntity.numberOfItems).toBe(projects.length);
    expect(ld.mainEntity.itemListElement).toHaveLength(projects.length);
  });

  it('ProfilePage points at the Person node', () => {
    const ld = cvProfileJsonLd() as { mainEntity: { '@id': string } };
    expect(ld.mainEntity['@id']).toBe(`${SITE_URL}/#person`);
  });

  it('WebSite declares a language and a publisher', () => {
    const ld = webSiteJsonLd() as { inLanguage: string; publisher: { '@type': string } };
    expect(ld.inLanguage).toBe('en-KE');
    expect(ld.publisher['@type']).toBe('Organization');
  });
});

describe('CV metadata is not hardcoded drift', () => {
  it('exposes a label next to the URL', () => {
    expect(bio.cvUrl).toMatch(/\.pdf$/);
    expect(bio.cvLabel).toMatch(/^PDF · \d+ KB$/);
  });
});
