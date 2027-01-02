import type { NextConfig } from 'next';

/**
 * Security headers applied to every response.
 *
 * - HSTS forces HTTPS for 2 years (production only — Vercel handles TLS).
 * - CSP restricts where scripts, styles, fonts, images, and connections come from.
 *   `'unsafe-inline'` on style-src is required by Next/Tailwind's inlined critical CSS.
 *   `'unsafe-inline'` on script-src is required by Next's runtime <script> injection;
 *   moving to nonce-based CSP would need a custom middleware.
 * - X-Frame-Options + frame-ancestors prevent clickjacking. PDFs alone may be
 *   framed by this site, for the CV preview.
 * - Referrer-Policy leaks the bare origin to cross-origin requests, not the full URL.
 * - Permissions-Policy denies camera/microphone/geolocation by default.
 * - COOP/CORP isolate the document from cross-origin embedders (Spectre defense).
 * - X-XSS-Protection removed — deprecated and ignored by modern browsers.
 */
const ContentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
  // Fonts are self-hosted via next/font — no Google Fonts origins needed.
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "connect-src 'self' https://vitals.vercel-insights.com https://vitals.vercel-analytics.com",
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
];

/**
 * The CV preview frames our own PDF, which `DENY` / `frame-ancestors 'none'`
 * blocked. Listed after the catch-all so these two keys override it. The policy
 * is deliberately minimal: a stricter one can stop the browser's PDF viewer.
 */
const pdfHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
  },
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  reactStrictMode: true,
  poweredByHeader: false, // hide `X-Powered-By: Next.js`
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    if (process.env.NODE_ENV === 'development') {
      return [];
    }
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        source: '/:file(.*\\.pdf)',
        headers: pdfHeaders,
      },
    ];
  },
};

export default nextConfig;
