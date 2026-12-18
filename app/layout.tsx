import type { Metadata, Viewport } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import { inter, spaceGrotesk, jetbrainsMono, caveat } from './fonts';
import JsonLd from '@/components/JsonLd';
import Providers from './providers';
import { SITE_URL } from '@/lib/site';
import { webSiteJsonLd } from '@/lib/schema';
import './globals.css';

const DESCRIPTION =
  'Portfolio of Tati Baraka Shayo — systems & full-stack software engineer (Rust, Go, Python, Next.js), IT specialist, and independent researcher based in Nairobi, Kenya.';

export const metadata: Metadata = {
  title: {
    default: 'Tati Baraka Shayo | Systems & Full-Stack Engineer',
    template: '%s | Tati Baraka Shayo',
  },
  description: DESCRIPTION,
  applicationName: 'Tati Baraka Shayo Portfolio',
  authors: [{ name: 'Tati Baraka Shayo', url: SITE_URL }],
  creator: 'Tati Baraka Shayo',
  publisher: 'Tati Baraka Shayo',
  keywords: [
    'Tati Baraka Shayo',
    'Systems Engineer Nairobi',
    'Full-Stack Developer Kenya',
    'Rust Developer',
    'Go Developer',
    'Python AI Engineer',
    'Next.js TypeScript',
    'IT Professional Nairobi',
    'Cisco CCNA',
    'Independent Researcher',
    'JKUAT IT',
  ],
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/favicon.svg',
  },
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Tati Baraka Shayo — Systems & Full-Stack Engineer',
    description: DESCRIPTION,
    type: 'website',
    locale: 'en_KE',
    url: SITE_URL,
    siteName: 'Tati Baraka Shayo',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tati Baraka Shayo — Systems & Full-Stack Engineer',
    description: DESCRIPTION,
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
  name: 'Tati Baraka Shayo',
  givenName: 'Tati',
  familyName: 'Shayo',
  additionalName: 'Baraka',
  url: SITE_URL,
  image: `${SITE_URL}/images/tati_portrait.jpg`,
  email: 'mailto:tatibaraka@gmail.com',
  telephone: '+254110018700',
  jobTitle: 'Systems & Full-Stack Software Engineer',
  description: DESCRIPTION,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Nairobi',
    addressRegion: 'Nairobi County',
    addressCountry: 'KE',
  },
  nationality: { '@type': 'Country', name: 'Kenya' },
  knowsAbout: [
    'Rust',
    'Go',
    'Python',
    'TypeScript',
    'Next.js',
    'Distributed Systems',
    'Information Technology',
    'Network Administration',
    'IT Security',
    'Technical Writing & Research',
    'Cisco CCNA',
  ],
  knowsLanguage: ['English', 'Swahili'],
  alumniOf: [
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
    'https://github.com/tatibaraka',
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
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${caveat.variable} font-sans antialiased`}>
        {/* Skip-to-content for keyboard / screen-reader users. */}
        <a
          href="#hero"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:px-4 focus:py-2 focus:bg-accent focus:text-white focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:font-bold"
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
