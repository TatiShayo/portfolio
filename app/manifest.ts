import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tati Baraka Shayo — IT Professional & Researcher',
    short_name: 'Tati Shayo',
    description: 'Portfolio of Tati Baraka Shayo — IT support, research, technical writing.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#0c0c0c',
    theme_color: '#10b981',
    categories: ['portfolio', 'business', 'productivity'],
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
