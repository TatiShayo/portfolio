import type { Metadata, Viewport } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import { inter, spaceGrotesk, jetbrainsMono, caveat } from './fonts';
import JsonLd from '@/components/JsonLd';
import Providers from './providers';
import { SITE_URL } from '@/lib/site';
import { SITE_TITLE, SITE_DESCRIPTION } from '@/lib/metadata';
import { webSiteJsonLd } from '@/lib/schema';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: '%s | Tati Baraka Shayo',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'Tati Baraka Shayo Portfolio',
  authors: [{ name: 'Tati Baraka Shayo', url: SITE_URL }],
  creator: 'Tati Baraka Shayo',
  publisher: 'Tati Baraka Shayo',
  keywords: [
    'Tati Baraka Shayo',
    'Tati Shayo',
    'Web Designer Nairobi',
    'Web Developer Kenya',
    'Cybersecurity Specialist Kenya',
    'AI Agent Automation',
    'Systems Engineer Nairobi',
    'Full-Stack Developer Kenya',
    'Rust Developer',
    'Go Developer',
    'Python AI Engineer',
    'Next.js TypeScript',
    'Cisco CCNA',
    'Independent Researcher',
  ],
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
  metadataBase: new URL(SITE_URL),
  // No canonical or og:url here: they are inherited, and made the 404 page and
  // any page without its own declare the home page as canonical.
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: 'website',
    locale: 'en_KE',
    siteName: 'Tati Baraka Shayo',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: '@tatibaraka',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf8f5' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c0c' },
  ],
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  // Other JSON-LD on the site references the person by this id.
  '@id': `${SITE_URL}/#person`,
  name: 'Tati Baraka Shayo',
  givenName: 'Tati',
  familyName: 'Shayo',
  additionalName: 'Baraka',
  url: SITE_URL,
  image: `${SITE_URL}/images/tati_portrait.jpg`,
  email: 'mailto:tatibaraka@gmail.com',
  telephone: '+254110018700',
  jobTitle: 'Web Designer, Cybersecurity & AI Agent Automation Specialist',
  description: SITE_DESCRIPTION,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Nairobi',
    addressRegion: 'Nairobi County',
    addressCountry: 'KE',
  },
  nationality: { '@type': 'Country', name: 'Kenya' },
  knowsAbout: [
    'Web Design',
    'UI/UX Engineering',
    'Cybersecurity',
    'OWASP Web Security',
    'AI & Agent Automation',
    'Rust',
    'Go',
    'Python',
    'TypeScript',
    'Next.js',
    'Distributed Systems',
    'Network Administration',
    'Cisco CCNA',
    'Technical Writing & Research',
  ],
  knowsLanguage: ['English', 'Swahili'],
  alumniOf: [
    {
      '@type': 'CollegeOrUniversity',
      name: 'KCA University',
      sameAs: 'https://www.kcau.ac.ke/',
    },
    {
      '@type': 'CollegeOrUniversity',
      name: 'Jomo Kenyatta University of Agriculture and Technology',
      sameAs: 'https://www.jkuat.ac.ke/',
    },
    {
      '@type': 'EducationalOrganization',
      name: 'Cisco Networking Academy',
      sameAs: 'https://www.netacad.com/',
    },
  ],
  sameAs: [
    'https://linkedin.com/in/tatibaraka',
    'https://github.com/TatiShayo',
    'https://wa.me/254110018700',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Fonts are self-hosted via next/font; the portrait is preloaded by
            next/image's `priority` — no manual preconnect/preload needed. */}
        <JsonLd data={jsonLd} />
        {/* WebSite node declared once at the root; pages and Articles
            reference it via @id instead of repeating the whole graph. */}
        <JsonLd data={webSiteJsonLd()} />
        {/* Scroll-reveal blocks are server-rendered at opacity 0. Without
            JavaScript nothing would ever reveal them. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html: '[style*="opacity:0"]{opacity:1!important;transform:none!important}',
            }}
          />
        </noscript>
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${caveat.variable} font-sans antialiased`}>
        {/* Skip-to-content for keyboard / screen-reader users. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:px-4 focus:py-2 focus:bg-accent focus:text-accent-on focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:font-bold"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
