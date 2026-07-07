// Shared JSON-LD builders for structured data (schema.org).
// Rendered via <JsonLd data={...} /> — see components/JsonLd.tsx.

import { SITE_URL } from '@/lib/site';
import type { Project } from '@/lib/content';

const PERSON_REF = {
  '@type': 'Person',
  name: 'Tati Baraka Shayo',
  url: SITE_URL,
} as const;

/**
 * BreadcrumbList — Google shows breadcrumb paths in SERPs instead of raw
 * slugs when this is present. `path` is site-relative ('' for home).
 */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/** Article schema for a project case-study page. */
export function projectArticleJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: project.title,
    description: project.tagline,
    author: PERSON_REF,
    publisher: PERSON_REF,
    url: `${SITE_URL}/projects/${project.slug}`,
    mainEntityOfPage: `${SITE_URL}/projects/${project.slug}`,
    keywords: project.tags.join(', '),
    articleSection: project.category,
  };
}

/** CollectionPage schema for the /projects index. */
export function projectsCollectionJsonLd(projects: Project[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Projects — Tati Baraka Shayo',
    url: `${SITE_URL}/projects`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.title,
        url: `${SITE_URL}/projects/${p.slug}`,
      })),
    },
  };
}
