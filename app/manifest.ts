import type { MetadataRoute } from 'next';
import { SITE_DESCRIPTION } from '@/lib/metadata';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tati Baraka Shayo — Web Design, Cybersecurity & AI Automation',
    short_name: 'Tati Shayo',
    description: SITE_DESCRIPTION,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#0c0c0c',
    theme_color: '#047857',
    categories: ['portfolio', 'business', 'productivity'],
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      // Installers and iOS need raster icons.
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
