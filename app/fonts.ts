import { Inter } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Space Grotesk may fail to fetch in some environments (WSL),
// so Inter does double duty for both body and headings.
export const spaceGrotesk = inter;
