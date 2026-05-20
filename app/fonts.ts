import { Inter } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Inter serves as both body and heading font for consistency.
// The --font-heading CSS variable maps to Inter via the theme config.
export const spaceGrotesk = inter;
