import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

export const SITE_TITLE = 'Tati Baraka Shayo | Web Design, Cybersecurity & AI Automation';

export const SITE_DESCRIPTION =
  'Portfolio of Tati Baraka Shayo: Web Designer, Systems & Full-Stack Software Engineer, Cybersecurity & AI Agent Automation Specialist based in Nairobi, Kenya.';

export const OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'Tati Baraka Shayo — Web Design, Cybersecurity & AI Automation · Nairobi, Kenya',
};

interface PageMetadataInput {
  /** Site-relative path, used for the canonical and `og:url`. */
  path: string;
  /** Title used on social cards. */
  socialTitle: string;
  description: string;
  type?: 'website' | 'profile';
}

/**
 * Canonical + social tags for one page.
 *
 * A page that sets `openGraph` replaces the parent's whole object, including
 * the generated share image, so every sub-page was shared without a picture.
 */
export function pageMetadata({
  path,
  socialTitle,
  description,
  type = 'website',
}: PageMetadataInput): Metadata {
  return {
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      type,
      url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
      siteName: 'Tati Baraka Shayo',
      locale: 'en_KE',
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      creator: '@tatibaraka',
      images: [OG_IMAGE.url],
    },
  };
}
