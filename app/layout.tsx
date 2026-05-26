import type { Metadata, Viewport } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import { inter, spaceGrotesk, jetbrainsMono, caveat } from './fonts';
import Providers from './providers';
import { SITE_URL } from '@/lib/site';
import './globals.css';

const DESCRIPTION =
  'Portfolio of Tati Baraka Shayo — IT support specialist, independent researcher, and aspiring IT Officer based in Nairobi, Kenya.';

export const metadata: Metadata = {
  title: {
    default: 'Tati Baraka Shayo | IT Professional & Researcher',
    template: '%s | Tati Baraka Shayo',
  },
  description: DESCRIPTION,
  applicationName: 'Tati Baraka Shayo Portfolio',
  authors: [{ name: 'Tati Baraka Shayo', url: SITE_URL }],
  creator: 'Tati Baraka Shayo',
  publisher: 'Tati Baraka Shayo',
  keywords: [
    'Tati Baraka Shayo',
    'IT Professional Nairobi',
    'Technical Support Kenya',
    'Cisco CCNA',
    'Independent Researcher',
    'IT Officer',
    'JKUAT IT',
    'Network Administration',
    'Technical Writing',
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
    title: 'Tati Baraka Shayo — IT Professional & Researcher',
    description: DESCRIPTION,
    type: 'website',
    locale: 'en_KE',
    url: SITE_URL,
    siteName: 'Tati Baraka Shayo',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tati Baraka Shayo — IT Professional & Researcher',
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
  jobTitle: 'IT Professional & Researcher',
  description: DESCRIPTION,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Nairobi',
    addressRegion: 'Nairobi County',
    addressCountry: 'KE',
  },
  nationality: { '@type': 'Country', name: 'Kenya' },
  knowsAbout: [
    'Information Technology',
    'Technical Support',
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" as="image" href="/images/tati_portrait.jpg" fetchPriority="high" />
        <script
          id="jsonld-data"
          suppressHydrationWarning
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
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
