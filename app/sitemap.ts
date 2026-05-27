import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { projects } from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'monthly', priority: 1.0 },
    { url: `${SITE_URL}/projects`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/now`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/uses`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/cv`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];

  // One entry per project case-study page
  projects.forEach((p) => {
    entries.push({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.8,
    });
  });

  return entries;
}
