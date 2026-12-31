// Shared JSON-LD builders for structured data (schema.org).
// Rendered via <JsonLd data={...} /> — see components/JsonLd.tsx.

import { SITE_URL, SITE_HOST } from '@/lib/site';
import type { Project } from '@/lib/content';

const PERSON_REF = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: 'Tati Baraka Shayo',
  url: SITE_URL,
} as const;

/**
 * Publisher must be an Organization carrying a logo for Google's Article
 * rich-result eligibility — a bare Person node is ignored for that check.
 */
const PUBLISHER_REF = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#publisher`,
  name: 'Tati Baraka Shayo',
  url: SITE_URL,
  logo: {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}/#logo`,
    url: `${SITE_URL}/favicon.svg`,
    width: 512,
    height: 512,
  },
} as const;

/**
 * Join a site-relative path onto SITE_URL.
 * Guarantees exactly one trailing slash on the bare origin so the breadcrumb's
 * "Home" crumb is a true canonical URL (`https://host/`, not `https://host`).
 */
function absoluteUrl(path: string): string {
  const suffix = path === '' ? '/' : path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${suffix}`;
}

/**
 * BreadcrumbList — Google shows breadcrumb paths in SERPs instead of raw
 * slugs when this is present. `path` is site-relative ('' for home).
 */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(items[items.length - 1]?.path ?? '')}#breadcrumb`,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Article schema for a project case-study page.
 *
 * `datePublished` / `dateModified` / `image` / `inLanguage` are all required
 * by Google for Article rich results; without them the markup is decorative.
 * `mainEntityOfPage` carries `@id` so the Article node can be correlated with
 * the WebPage node rather than duplicating its identity.
 */
export function projectArticleJsonLd(project: Project) {
  const url = `${SITE_URL}/projects/${project.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    isPartOf: { '@id': `${url}#webpage` },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    headline: project.title,
    alternativeHeadline: project.tagline,
    description: project.tagline,
    url,
    image: [`${SITE_URL}/opengraph-image`],
    inLanguage: 'en-KE',
    datePublished: project.datePublished,
    dateModified: project.dateModified,
    copyrightHolder: PERSON_REF,
    author: PERSON_REF,
    publisher: PUBLISHER_REF,
    keywords: project.tags.join(', '),
    articleSection: project.category,
    wordCount: countWords(project.longDescription),
  };
}

/** WebPage node an Article attaches to. */
export function webPageJsonLd(path: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    inLanguage: 'en-KE',
  };
}

/** WebSite node — declared once in the root layout. */
export function webSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'Tati Baraka Shayo',
    description:
      'Portfolio of Tati Baraka Shayo — IT support specialist, independent researcher, and aspiring IT Officer based in Nairobi, Kenya.',
    publisher: PUBLISHER_REF,
    inLanguage: 'en-KE',
  };
}

/** CollectionPage schema for the /projects index. */
export function projectsCollectionJsonLd(projects: Project[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/projects#collectionpage`,
    name: 'Projects — Tati Baraka Shayo',
    url: `${SITE_URL}/projects`,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.title,
        url: `${SITE_URL}/projects/${p.slug}`,
      })),
    },
  };
}

/** ProfilePage schema for /cv — a resume is a profile page, not an article. */
export function cvProfileJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${SITE_URL}/cv#profilepage`,
    url: `${SITE_URL}/cv`,
    name: 'CV — Tati Baraka Shayo',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: { '@id': `${SITE_URL}/#person` },
  };
}

/** Exposed for tests / sitemap de-duplication. */
export const personJsonLdId = `${SITE_URL}/#person`;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export { PERSON_REF, PUBLISHER_REF, SITE_HOST };
