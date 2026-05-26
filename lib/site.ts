// Single source of truth for the public site URL.
// Override with NEXT_PUBLIC_SITE_URL in .env (and Vercel dashboard).
// Trailing slash is stripped so concatenation is safe.

const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://tatibaraka.vercel.app';

export const SITE_URL = raw.replace(/\/$/, '');
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');
