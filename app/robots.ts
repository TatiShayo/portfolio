import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const aiAndSearchAgents = [
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'GPTBot',
    'ClaudeBot',
    'PerplexityBot',
    'Google-Extended',
    'Applebot-Extended',
  ];

  // resume.json is advertised in llms.txt and the footer, so it stays
  // crawlable; the longer `allow` rule wins over `disallow: /api/`.
  const allow = ['/', '/api/resume.json'];

  return {
    rules: [
      { userAgent: '*', allow, disallow: '/api/' },
      ...aiAndSearchAgents.map((userAgent) => ({
        userAgent,
        allow,
        disallow: '/api/',
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
