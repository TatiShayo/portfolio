import type { Metadata } from 'next';
import { inter, spaceGrotesk } from './fonts';
import Providers from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tati Baraka Shayo | IT Professional & Academic Writer',
  description:
    'Portfolio of Tati Baraka Shayo — IT support specialist, academic writer, and aspiring IT Officer based in Nairobi, Kenya.',
  icons: { icon: '/favicon.svg' },
  metadataBase: new URL('https://portfolio-seven-gules-pj9sgrr48z.vercel.app'),
  openGraph: {
    title: 'Tati Baraka Shayo',
    description: 'IT Professional & Academic Writer',
    type: 'website',
    locale: 'en_US',
    url: 'https://portfolio-seven-gules-pj9sgrr48z.vercel.app',
    siteName: 'Tati Baraka Shayo',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tati Baraka Shayo',
    description: 'IT Professional & Academic Writer',
  },
  other: {
    'theme-color': '#10b981',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Tati Baraka Shayo',
  url: 'https://tatibaraka.vercel.app',
  email: 'tatibaraka@gmail.com',
  telephone: '0110018700',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Nairobi',
    addressCountry: 'KE',
  },
  knowsAbout: [
    'Information Technology',
    'Technical Support',
    'Academic Writing',
    'Network Administration',
  ],
  jobTitle: 'IT Professional & Academic Writer',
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
