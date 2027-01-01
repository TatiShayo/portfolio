import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { projects } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  // `lastModified` reflects the content, not the build: stamping every URL on
  // each deploy teaches crawlers to ignore it. Omitted where unknown.
  const latestProject = projects.map((p) => p.dateModified).sort().at(-1);
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'monthly', priority: 1.0 },
    { url: `${SITE_URL}/projects`, lastModified: latestProject, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/now`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/uses`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/cv`, changeFrequency: 'monthly', priority: 0.6 },
  ];

  // One entry per project case-study page
  projects.forEach((p) => {
    entries.push({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: p.dateModified,
      changeFrequency: 'yearly',
      priority: 0.8,
    });
  });

  return entries;
}
